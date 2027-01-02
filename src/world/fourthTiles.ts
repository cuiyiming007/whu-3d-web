import { type Model, Skin, unit } from './mesh.ts'
import { roofPanel, shift, type Slope } from './heritageRoof.ts'
import { tileEnd } from './roofOrnaments.ts'
import { clamp, shade, type V3 } from './math.ts'

// On the central porch the drip, not the round cap, is on axis. The
// pointed ends are in front of a pale backing. The ends at both corners
// lie between the outermost round cap and the tip of the solid hip.
const pale=0xd5cdbf, glaze=0x548e80

function drip(m:Model,edge:V3,half:number,tilt:number) {
  const [x,y,z]=edge
  const k=m.index()
  for(let i=-3;i<=3;i++){
    const t=i/3,w=Math.abs(t),h=.031+.099*(1-w**1.45)
    const at=(v:number,d:number):V3=>[x+t*half,y+tilt*t-v,z+d]
    m.vertex(at(.006,.024),unit(-t*.187,.689,.774),0x618f83,Skin.tileEnd,3+t,1)
    m.vertex(at(h,.057),unit(-t*.285,-.224,1),0x4d897c,Skin.tileEnd,3+t,-1)
    if(i===-3)continue
    const j=k+2*(i+3)
    m.face(j-2,j-1,j)
    m.face(j,j-1,j+1)
  }
  // Shaded underside of the projecting point.
  for(let i=-3;i<3;i++){
    const point=(t:number):V3=>[x+t*half,y+tilt*t-.031-.099*(1-Math.abs(t)**1.45),z+.057]
    m.quad(point(i/3),point((i+1)/3),shift(point((i+1)/3),-.001,-.071),shift(point(i/3),-.001,-.071),0x345b53)
  }
}

export function fourthTiles(m:Model,p:Slope,segments:number,count:number){
  const a=p(0,-1),b=p(0,1),width=b[0]-a[0],step=width/(count+1)
  const rows=[0,.094,.186,.302,.47,.694,1]
  roofPanel(m,p,rows,glaze,segments,{origin:a[0]+step/2,scale:1/(step*3.24),run:0})
  const ledge=(u:number):V3=>{
    const [x,y,z]=p(.139,u)
    return [x,.507*y-.268,z]
  }
  const back=(u:number):V3=>{
    const [x,,z]=p(1,u)
    return [x,-.412,z]
  }
  for(let i=0;i<segments;i++){
    const u=i*2/segments-1,v=(i+1)*2/segments-1
    const l=p(0,u),r=p(0,v)
    m.quad(shift(l,-.216),shift(r,-.216),r,l,pale,Skin.washed)
    m.quad(ledge(u),ledge(v),shift(r,-.216),shift(l,-.216),0xb1a79a,Skin.boardForm)
    m.quad(back(u),back(v),ledge(v),ledge(u),0xa59b90,Skin.boardForm,1,1,.747)
    m.beam(shift(l,-.195,.004),shift(r,-.195,.004),.023,0x91897a,4)
    m.beam(shift(l,-.003),shift(r,-.003),.031,0x36584e,5)
  }

  // Trace the centre of each roll straight uphill until it reaches the
  // diagonal hip. The two rows on either side use the same roof section.
  const left=p(1,-1)[0]-a[0],right=b[0]-p(1,1)[0]
  m.detail(()=>{
    for(let i=0;i<=count;i++){
      const u=(i+.5)*2/(count+1)-1,du=.819/(count+1)
      drip(m,p(0,u),step*.424,(p(0,u+du)[1]-p(0,u-du)[1])*.5)
    }
    for(let i=1;i<=count;i++){
      const x=a[0]+step*i
      const end=clamp(Math.min(left>0?(x-a[0]-.033)/left:1,right>0?(b[0]-x-.033)/right:1))
      const centre=(t:number)=>p(t,2*(x-a[0]-t*left)/(width-(left+right)*t)-1)
      const start=centre(0),radius=step*.259
      tileEnd(m,shift(start,-.014,.057),null,null,radius,0x4a8276)
      const n=6
      // A new piece overlaps the preceding one at each cross joint.
      // The pitch is carried through the relief, so the shader's seams
      // and the raised rolls register even at the swept corners.
      function ring(t:number,r:number,dz:number,paint:number){
        const [,y,z]=centre(t),q=centre(t<.5?t+.001:t-.001)
        const grade=(q[1]-y)/(z-q[2])
        for(let j=0;j<=n;j++){
          const u=Math.cos(Math.PI*j/n),v=Math.sin(Math.PI*j/n)
          const r0=t<0?-.014:.006
          m.vertex([x+r*u,y+r0+v*r,z+dz],unit(u,v,v*grade),shade(paint,.714+.317*v),
            Skin.roof,(i+.231*u)/3.24,Math.max(0,t)*1.56+.012)
        }
      }
      function join(){
        const k=m.index()-2*(n+1)
        for(let j=k;j<k+n;j++){
          m.face(j,j+n+1,j+1)
          m.face(j+1,j+n+1,j+n+2)
        }
      }
      ring(-.001,radius,.071,0x67a495)
      ring(.007,radius,.006,0x83b6a8)
      join()
      for(const t of [.274,.543,.806]){
        if(t+.015>=end)break
        ring(t,radius*.884,0,0x58987f)
        join()
        ring(t,radius*1.031,.005,0x366f64)
        join()
        ring(t+.011,radius,0,0x7fb2a5)
        join()
      }
      ring(end,radius*.862,0,0x619582)
      join()
    }
  })
}
