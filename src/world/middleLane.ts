import { type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { HOUSE_10 as h } from './villaPlan.ts'
import { middle, type Profile } from './middleLanePlan.ts'

/** The road and the walk surface share a piecewise linear section.
 * No. 12 already has a stone path and timber decking over this strip. */
export function middleDrive(m:Model){
  m.at(h.x,0,h.z,h.yaw,()=>{
    for(let i=1;i<middle.length;i++){
      const a=middle[i-1],b=middle[i]
      const v=(p:Profile,k:1|2,offset:number,dy=0):V3=>[p[0],p[3]+dy,p[k]+offset]
      const length=b[0]-a[0]
      m.quad(v(a,2,0),v(b,2,0),v(b,1,0),v(a,1,0),0x988e82,Skin.road,length,b[2]-b[1])
      for(const k of [1,2] as const){
        const s=k===1?-1:1
        const p=v(a,k,-s*.033,.008),q=v(b,k,-s*.033,.008)
        const r=v(a,k,s*.117,.008),t=v(b,k,s*.117,.008)
        m.quad(r,t,q,p,0xbdb19e,Skin.stone)
        m.quad(r,t,v(b,k,s*.117,-1.132),v(a,k,s*.117,-1.132),0x978976,Skin.rubble)
        m.quad(v(a,k,s*.164,-.067),v(b,k,s*.164,-.067),t,r,0x817565,Skin.stone)
      }
    }
  })
}
