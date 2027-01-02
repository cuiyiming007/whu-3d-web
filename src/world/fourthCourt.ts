import { type Model, Skin } from './mesh.ts'
import type { V2 } from './math.ts'
import { type Relief } from './terrain.ts'
import { sides } from './details.ts'
import { pave } from './pavement.ts'
import { bicycle } from './grounds.ts'
import { T4 } from './sites.ts'
import { fourthGate, fourthRacks, rampAxis, cycleBay } from './fourthPlan.ts'

export function fourthCourt(m:Model,r:Relief){
  const p=(u:number,v:number)=>T4.world(...fourthGate.world(u,v))
  // The court slopes towards both ends. Cut the markings into the same
  // terrain triangles as the asphalt, leaving the fronts of the steps free.
  const road=0x858482
  pave(m,r,[p(-15.332,11.374),p(-3.023,5.543),p(3.023,5.543),p(15.332,11.374),
    p(15.332,14.337),p(11.312,16.829),p(-11.312,16.829),p(-15.332,14.337)],.079,road,Skin.road)
  const bay=(s:number,u:number,v:number)=>{
    const [x,z]=rampAxis.world(-cycleBay+v,u)
    return p(s*x,z)
  }
  m.detail(()=>{
    for(const s of sides){
      const mark=(l:number,a:number,w:number,b:number)=>{
        const strip:V2[]=[[l,a],[w,a],[w,b],[l,b]]
        pave(m,r,strip.map(([x,z])=>bay(s,x,z)),.101,0xe5ddc9,0)
      }
      for(const x of [2.85,9.859])mark(x,-1.17,x+.115,.992)
      for(let j=0;j<10;j++){
        const x=2.85+j*.746
        mark(x,-1.209,x+.397,-1.107)
      }
    }
    for(const [s,l,t] of fourthRacks){
      const n=s>0?2:3
      for(let i=0;i<n;i++){
        const [x,z]=bay(s,l+.423+(t-l-.846)*i/(n-1),.089*Math.cos(i*7.823))
        m.at(x,r.meshHeight(x,z)+.073,z,T4.yaw+fourthGate.yaw+s*(rampAxis.yaw-1.576+.114*i),()=>{
          bicycle(m,(s>0?[0x3089a3,0xd89b21]:[0x486682,0x388499,0x745c43])[i],i!==1)
        })
      }
    }
  })
}
