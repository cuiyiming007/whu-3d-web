import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { bayWidth, bayReturn, projection, sill } from './twoPlan.ts'
import { villaOpenings, type Light } from './villaOpenings.ts'
import { pressedPitch, pressedEave } from './villaTiles.ts'
import { type V3, lerp, shade } from './math.ts'

const wood=0x68362a
const eave=3.591,run=.902,rise=.846,wallTop=3.615
const tip=1.288,heel=1.743,top=.481

/** Three pitches against the wall, with four courses on the front.
 * The two diagonal hips are capped with overlapping half-round tiles. */
function hood(m:Model,tile:number){
  const k=eave+rise,dx=rise/(heel-top),dz=(heel-tip)*dx/run
  pressedPitch(m,0,rise/run,k,[[-tip,run],[tip,run],[top,0],[-top,0]],eave,tile,wood)
  const fascia=(x:number,z:number,yaw:number,w:number,slope:number)=>{
    m.at(x,eave,z,yaw,()=>{
      pressedEave(m,w,slope,tile,x*Math.cos(yaw)-z*Math.sin(yaw))
      m.box(0,-.181,-.013,w,.136,.081,wood)
    })
  }
  fascia(0,run,0,2*tip,rise/run)
  for(const s of sides){
    pressedPitch(m,s*dx,dz,eave+heel*dx,[[s*tip,run],[s*heel,0],[s*top,0]],eave,tile,wood)
    fascia(s*(tip+heel)/2,run/2,s*Math.atan2(dx,dz),Math.hypot(run,heel-tip),Math.hypot(dx,dz))
    const at=(f:number):V3=>[s*lerp(tip,top,f),eave+.015+rise*f,run*(1-f)]
    for(let j=0;j<5;j++){
      const a=at(j*.2-.009),b=at((j+1)*.2)
      m.beam(a,b,.103,shade(tile,1.22-.031*(j%3)),8,.081)
      m.detail(()=>m.beam(a,at(j*.2+.018),.107,0xbf8264,8,.104))
    }
    m.beam([s*top,k,.012],[s*heel,eave,.012],.066,0xc8bba7,6)
  }
  m.beam([-top,k,.018],[top,k,.018],.048,0xbda694,6)
}

export function cantedBay(m:Model,brick:number,tile:number,foot:number,window:Light){
  const a=bayWidth/2,b=a+bayReturn
  for(const s of sides){
    const cheek=(low:number,high:number,c:number,skin:number)=>{
      const A:V3=[s*a,low,projection],B:V3=[s*b,low,0]
      const [l,r]=s>0?[A,B]:[B,A]
      m.quad(l,r,[r[0],high,r[2]],[l[0],high,l[2]],c,skin)
    }
    cheek(-.856,sill,foot,Skin.ashlar)
    cheek(sill,wallTop,brick,Skin.bond)
  }
  m.at(0,0,projection,0,()=>{
    villaOpenings(m,-a,a,wallTop,brick,[window])
    m.box(0,-.856,-.012,bayWidth,sill+.856,.048,foot,Skin.ashlar)
    m.wall(0,.216,.022,.249,.118,0x38342d,Skin.grille,4,1)
  })
  hood(m,tile)
}
