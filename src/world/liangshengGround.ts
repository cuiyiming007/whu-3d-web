import { Model, Skin } from './mesh.ts'
import { zhangPeigang } from './zhangPeigang.ts'
import { faculties } from './collegeSites.ts'
import { arcPoint, courtHedges, lecture } from './liangshengPlan.ts'
import type { WalkingSurface } from './walking.ts'

export function emsSquare(m:Model,surface:WalkingSurface){
  const site=faculties.economics
  const barrier=(x:number,z:number,r:number)=>surface.obstacle(...site.world(x,z),r)
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    m.slab(-41.85,.06,15.423,29.979,15.952,0xb9b4a8,Skin.paving)
    m.slab(-6.765,.059,15.95,58.17,16.273,0xbab6ac,Skin.paving)
    m.slab(15.921,.068,27.143,20.796,25.961,0xaaa89c,Skin.paving)
    for(const [l,r,n,s,h] of [[-34.166,3.229,8.231,19.655,.261],...courtHedges]){
      const x=(l+r)/2,z=(n+s)/2
      m.box(x,.037,z,r-l,.221,s-n,0xb4aba0,Skin.granite)
      m.box(x,.219,z,r-l-.208,h-.158,s-n-.219,h>.3?0x456135:0x859a4d,h>.3?Skin.foliage:Skin.lawn)
    }
    m.detail(()=>{
      // A pair of slightly darker stone strips runs along the centre
      // pavement. They stop where the drive bends towards the entrance.
      for(const x of [10.913,12.41])m.slab(x,.084,27.601,.119,23.448,0x908675,Skin.granite)
    })
    m.at(-5.47,0,17.94,0,()=>zhangPeigang(m))
    barrier(-5.47,17.94,1.299)
    for(const [x,z] of [[-31.437,13.09],[-8.14,15.993],[-.859,15.736]]){
      m.ellipsoid(x,.217,z,2.154,1.102,2.162,0x5d7637,11,6,true,Skin.foliage)
      barrier(x,z,2.193)
    }
    // Follow the curve out to the hedge. Leave the narrow passage between
    // the hedge and the office at the end of the ramp unobstructed.
    const r=lecture.r
    for(let i=0;i<32;i++){
      const a=.025+1.498*i/32,b=a+1.498/32
      const [u,v]=arcPoint((a+b)/2,r+1.154)
      m.at(u,0,v,-(a+b)/2,()=>{
        m.box(0,.01,0,1.481,.205,1.86,0xb5aea1,Skin.granite)
        m.box(0,.182,0,1.478,.651,1.539,0x557438,Skin.foliage)
      })
      barrier(u,v,1.035)
      // The parking bay lines fan out around the drum. Their inner edge
      // follows the kerb. Fade the strip into the existing rising drive.
      if(a<1.324){
        const w=a<1.054?7.1:7.1-8*(a-1.054)
        const p=(t:number,d:number,y=.045):[number,number,number]=>{
          const [x,z]=arcPoint(t,r+d)
          return [x,y,z]
        }
        m.quad(p(b,w),p(a,w),p(a,2.029),p(b,2.029),0x99978f,Skin.road,1.62,w-2)
        m.detail(()=>{
          if(i%2===0&&a<1.169){
            const [x,z]=arcPoint(a,r+4.617)
            m.at(x,.07,z,-a,()=>m.slab(0,0,0,.081,4.769,0xe0dfce))
          }
          if(a<1.171)m.quad(p(b,2.454,.068),p(a,2.454,.068),
            p(a,2.369,.068),p(b,2.369,.068),0xe0dfce)
        })
      }
    }
    for(const x of [-61.993,-77.557]){
      const [u,v]=arcPoint(Math.asin((lecture.x-x)/(r+1.881)),r+1.89)
      m.column(u,.196,v,.051,3.399,0x444f4e,7)
      m.column(u,3.393,v,.103,.516,0xe6dfd0,9,.221)
      m.column(u,3.894,v,.275,.079,0x66675c,10)
    }
    m.detail(()=>{
      for(let i=0;i<12;i++){
        const x=-32.926+i*2.913
        m.slab(x,.085,21.327,.083,2.984,0xf4f1dc)
      }
    })
  })
}
