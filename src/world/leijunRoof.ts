import { Model } from './mesh.ts'
import { lerp, type V3 } from './math.ts'
import { tiledSlope } from './heritageRoof.ts'
import { mathEave } from './leijunPlan.ts'

// Each eave corner and the point where its hip or valley arrives at the
// ridge. The two offsets along the court and the last, short hip were
// visible in the south-east aerial photograph.
const corners=[
  [43.935,30.052,53.697,20.714],[69.24,30.052,58.969,20.714],
  [69.24,-26.934,58.969,-17.583],[45.545,-26.934,36.37,-17.583],
  [45.545,-38.287,36.37,-27.62],[-31.283,-38.287,-21.003,-27.62],
  [-31.283,-17.134,-21.003,-27.62],[25.59,-17.134,36.37,-27.62],
  [25.59,-7.423,36.37,-17.583],[50.026,-7.423,58.969,-17.583],
  [50.026,9.984,58.969,20.714],[43.935,9.984,53.697,20.714],
]
const paint=0x239b91,rise=2.951

export function mathRoof(m:Model){
  corners.forEach(([x,z,u,v],i)=>{
    const [a,b,c,d]=corners[(i+1)%corners.length]
    const w=Math.hypot(a-x,b-z),cos=(a-x)/w,sin=(b-z)/w
    const l=cos*(u-x)+sin*(v-z),r=cos*(c-x)+sin*(d-z)
    const depth=sin*(u-x)-cos*(v-z)
    m.at(x,mathEave,z,Math.atan2(-sin,cos),()=>{
      const pt=(t:number,k:number):V3=>{
        const p=(k+1)*.5
        return [lerp(w*p,lerp(l,r,p),t),rise*t*(.867+t*.133),-depth*t]
      }
      tiledSlope(m,pt,[0,.211,.632,1],paint,Math.max(3,Math.ceil(w/4)),0xcacac4,false,false,true)
      m.beam([0,.048,0],[l,rise+.056,-depth],.113,0x4aa195,6)
      m.beam([0,.037,0],[w,.037,0],.086,0x257d77,6)
      // Opposite slopes meet on the same ridge. Only cap one of them.
      if(r>l+.1&&i<5)m.beam([l,rise+.023,-depth],[r,rise+.023,-depth],.181,0x7eaba0,6)
    })
  })
}
