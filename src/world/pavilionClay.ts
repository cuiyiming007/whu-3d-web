import { Model, Skin, unit } from './mesh.ts'
import { clamp, shade, type V3 } from './math.ts'
import { roofPanel, shift, type Slope } from './heritageRoof.ts'
import { tileEnd, tileDrip, sealDrip } from './roofOrnaments.ts'

// Short grey pan tiles lie in the intervals between the glazed runs.
// The raised front of one section laps over the lip of the one below.
function panTiles(m:Model,at:Slope,x:number,stop:number,width:number){
  const steps=Math.ceil(stop*44)
  const v=(i:number,u:number,h:number):V3=>{
    const t=stop*i/steps
    return shift(at(t,x+width*u),.013+h+.021*(1-Math.sqrt(1-.927*u*u)))
  }
  for(let i=0;i<steps;i++){
    const tint=shade(0x51555b,.93+.14*Math.sin(i*12.87+17*x))
    // Follow the same UV phase as the roof and the convex tiles. In
    // winter the wash must cover the inside of the channel too.
    const base=m.index()
    for(let j=-2;j<=2;j++){
      const s=j/2,a=v(i,s,.008),b=v(i+1,s,0)
      const slope=(b[1]-a[1])/(a[2]-b[2])
      const nx=(v(i,s-.001,0)[1]-v(i,s+.001,0)[1])/(.002*width)
      const u=(.5+.313*s)/3.24,normal=unit(nx,1,slope)
      m.vertex(a,normal,tint,Skin.roof,u,i/9.44)
      m.vertex(b,normal,tint,Skin.roof,u,(i+1)/9.44)
      if(j>-2){
        const q=base+2*(j+2)
        m.face(q-2,q,q+1)
        m.face(q-2,q+1,q-1)
      }
    }
    for(let j=-2;j<2;j++){
      const l=j/2,r=(j+1)/2
      m.quad(v(i,l,i?0:-.014),v(i,r,i?0:-.014),v(i,r,.008),v(i,l,.008),i?0xa0a3a6:0x72aead)
    }
  }
}

// On the tank, even the strip directly below the windows shows about
// the same spacing of tiles as the row above the fascia. On the hexagon
// one long roll reaches the peak. The adjacent two stop short of it.
export function pavilionClay(m:Model,p:Slope,rows:number[],n:number,color:number,flower:boolean){
  const half=p(0,1)[0],end=p(1,1)[0],pitch=2*half/n,size=pitch*.298
  const glaze=flower?0x60acaf:color
  roofPanel(m,p,rows,flower?0x43646a:color,n,{origin:-half+pitch/2,scale:1/(3.24*pitch),run:0})
  m.detail(()=>{
    // The widths of the bays shrink with height. Intersect each cover
    // tile with the canted hip instead of squeezing all n into the neck.
    const at=(t:number,x:number)=>p(t,x/(half-(half-end)*t))
    const cap=shade(glaze,1.086)
    for(let j=0;j<n;j++){
      const u=j*2/n-1,x=half*u
      const a=p(0,u),b=p(0,u+2/n)
      const tilt=Math.atan2(b[1]-a[1],pitch)
      if(flower){
        const centre=x+pitch*.5
        panTiles(m,at,centre,clamp((half-Math.abs(centre)-.036)/(half-end)),pitch*.313)
        sealDrip(m,p(0,u+1/n),pitch*.337,tilt)
      }else tileDrip(m,shift(p(0,u+1/n),.014,.032),size*1.24,cap,tilt)
      if(j===0)continue
      const stop=clamp((half-Math.abs(x)-.043)/(half-end))
      const tint=shade(glaze,1+Math.sin(x*9.198)*.056)
      const samples=flower?10:6
      let prev:V3=a,d=0
      for(let i=-1;i<rows.length;i++){
        const t=i<=0?0:Math.min(stop,rows[i])
        const q=at(t,x),z=i<0?q[2]+.047:q[2]
        const lo=at(clamp(t-.001),x),hi=at(clamp(t+.001),x)
        const slope=(hi[1]-lo[1])/(lo[2]-hi[2])
        const radius=size*(i<0?.998:.913)
        if(i>0)d+=Math.hypot(q[2]-prev[2],q[1]-prev[1])
        for(let k=0;k<=samples;k++){
          const angle=(k/samples-.5)*Math.PI
          const h=Math.sin(angle),v=Math.cos(angle)
          const point:V3=[x+radius*h,q[1]+.018+radius*v,z]
          const g=m.index()
          m.vertex(point,unit(h,v,v*slope),tint,Skin.roof,(j+h*.266)/3.24,d)
          if(i>=0&&k>0){
            m.face(g-samples-2,g-samples-1,g)
            m.face(g-samples-2,g,g-1)
          }
        }
        if(t===stop)break
        prev=q
      }
      tileEnd(m,shift(a,.018,.031),null,null,size,cap,flower)
    }
  })
}
