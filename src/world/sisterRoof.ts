import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { cement, highlight, reveal } from './heritage.ts'
import { hallAngle } from './hallEaves.ts'
import { periodRoof, tiledSlope } from './heritageRoof.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { lawRidge } from './lawRidge.ts'
import { artsRidge } from './artsRidge.ts'
import { panel } from './stoneRelief.ts'

export const eave=11.412
const artsTop=17.536,lawTop=17.66

// Stepped volutes recur on the four corner piers, hips and main ridges.
// The lower lip continues almost all the way under the smaller turn.
export function scroll(m:Model,x:number,y:number,z:number,r:number,s:number) {
  const shape:V2[]=[[-.57,0],[.535,0],[.535,.675],[.427,.675],[.427,.84],[.318,.84],
    [.318,.934],[.206,.934],[.206,1],[-.238,1],[-.238,.921],[-.413,.921],
    [-.413,.774],[-.489,.774],[-.489,.622],[-.57,.622]]
  const at=([u,v]:V2):V2=>[x+s*r*u,y+r*v]
  panel(m,shape.map(at),z-.159,z,highlight,cement)
  m.detail(()=>{
    const path:V2[]=[[-.542,.109],[.39,.109],[.39,.583],[.314,.583],[.314,.753],[.18,.753],
      [.18,.849],[-.189,.849],[-.189,.762],[-.324,.762],[-.324,.319],[.129,.319],
      [.129,.553],[-.048,.553],[-.048,.467]]
    for(let i=1;i<path.length;i++){
      const [u,v]=at(path[i-1]),[a,b]=at(path[i])
      m.wall((u+a)/2,Math.min(v,b)-.036*r,z+.009,Math.abs(a-u)+.073*r,Math.abs(b-v)+.073*r,0x837663)
      m.wall((u+a)/2,Math.min(v,b)-.012*r,z+.016,Math.abs(a-u)+.038*r,Math.abs(b-v)+.035*r,0xb0a289)
    }
  })
}

function artsReturn(m:Model,width:number,l:number,f:number,n:number) {
  // The windows along the inside of the old literature roof sit BETWEEN
  // two tiled slopes, not in the classroom beneath them.
  const band=(width+l)/2
  const panel=(t:number,u:number):V3=>[u*.5*lerp(band,width,t),1.832*t,f*(1-t)]
  m.at(0,artsTop-1.832,0,0,()=>{
    tiledSlope(m,panel,[0,.25,.62,1],0x36868b,10)
    m.wall(0,-1.83,f-.087,band,1.815,0xac9e8b,Skin.render)
    const bay=band/n
    line(n,band-bay,x=>{
      m.wall(x,-1.584,f-.068,bay*.758,1.052,reveal)
      m.wall(x,-1.517,f-.053,bay*.758-.105,.921,0x536267,Skin.glass,4,1,.771)
      m.detail(()=>m.box(x,-1.616,f-.044,bay*.77,.097,.173,cement))
    })
    m.at(0,-3.854,f,0,()=>tiledSlope(m,(t,u)=>[u*.5*lerp(l-.644,band,t),2.121*t,(f+.322)*(1-t)],
      [0,.313,.596,1],0x368589,10))
  })
}

// The law roof falls continuously to the well. Its dark rectangular
// lights are set almost flush with the slope. No raised clerestory.
function lawReturn(m:Model,width:number,l:number,depth:number,n:number){
  const span=depth+.314
  const at=(t:number,u:number):V3=>[u*lerp(l-.628,width,t)/2,lerp(11.557,lawTop,t),span*(1-t)]
  m.at(0,11.557,0,0,()=>tiledSlope(m,(t,u)=>{
    const [x,y,z]=at(t,u)
    return [x,y-11.557,z]
  },[0,.25,.5,.75,1],0x3b777a,12))
  const s=(u:number,t:number,h:number):V3=>[u,at(t,0)[1]+h,span*(1-t)]
  const run=(width+l)/2
  line(n,run-run/n,x=>{
    const a=run/n*.281
    m.quad(s(x-a,.498,.062),s(x+a,.498,.062),s(x+a,.825,.062),s(x-a,.825,.062),0x474d52,Skin.metal)
    m.quad(s(x-a+.085,.516,.091),s(x+a-.085,.516,.091),
      s(x+a-.085,.809,.091),s(x-a+.085,.809,.091),0x54646b,Skin.glass,6,3)
  })
}

export function sisterRoof(m:Model,w:number,d:number,well:V2,arts:boolean){
  const [a,b]=well,peak:V2=arts?[22.62,27.924]:[22.117,28.463]
  const foot=arts?eave:11.476,top=arts?artsTop:lawTop,rise=top-foot
  const over=arts?3.129:2.131,lift=arts?1.782:.762,color=arts?0x3d8b90:0x317f82
  // The south and west views of the law school show a long level
  // eave. Only the last few tile runs turn up sharply at each corner.
  const profile=(t:number,u:number)=>arts
    ?rise*t*(.494+.506*t)-.561*(1-t)**2+lift*Math.abs(u)**6.346*(1-t)**4.78
    :rise*t*(.628+.372*t)+lift*Math.abs(u)**11.832*(1-t)**5.9
  m.at(0,foot,0,0,()=>periodRoof(m,w+2*over,d+2*over,rise,{
    // Spacing taken across the straight central runs in the south
    // photographs. The rolls are more closely set over the arts hall.
    profile,well:peak,color,tiles:{pitch:arts?.2413:.2835,rising:!arts},figures:'scroll',
  }))
  // Four square cloud heads on the hips in lieu of the line of figures
  // used on the old library. Fit the inner beam to the lifted corner.
  const dx=(w-peak[0])/2+over,dz=(d-peak[1])/2+over
  for(const s of sides)for(const t of sides){
    const at=(p:number):V3=>[s*(w/2+over-p*dx),foot+profile(p,1),t*(d/2+over-p*dz)]
    const start=at(0)
    const yaw=Math.atan2(s*dx,t*dz)
    m.detail(()=>{
      m.at(...start,yaw,()=>hallAngle(m,Math.hypot(dx,dz),profile(0,1),arts))
      m.at(...at(arts?.233:.347),yaw,()=>{
        for(const side of sides)m.at(.129*side,.123,0,side*Math.PI/2,()=>{
          scroll(m,0,0,.034,.672,side)
          scroll(m,-.54*side,-.089,.057,.459,-side)
        })
      })
    })
  }
  facade(m,...peak,(width,i)=>{
    if(arts)artsRidge(m,width,top)
    else lawRidge(m,width,top)
    m.at(0,0,0,Math.PI,()=>{
      const l=i%2?b:a,depth=i%2?(peak[0]-a)/2:(peak[1]-b)/2
      if(arts)artsReturn(m,width,l,depth/2,i%2?6:5)
      else lawReturn(m,width,l,depth,i%2?4:3)
    })
  })
}
