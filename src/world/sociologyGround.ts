import { Model, Skin } from './mesh.ts'
import { notices } from './sociologyPlan.ts'
import { doors } from './collegeSites.ts'
import { bicycle } from './grounds.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'

export function hubinYard(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.sociology
  pave(m,r,[d.world(-13.76,-6.82),d.world(14.186,-6.821),d.world(13.867,5.348),
    d.world(-13.821,3.847)],.063,0x99968b,Skin.road)
  for(const {x,z} of notices)surface.obstacle(...d.world(x,z),.333)
  for(const s of [-1,1]){
    const first=s<0?4.92:8.649,end=s<0?14.84:18.53
    const at=(x:number,t:number)=>d.world(s*x,t+.061*s*x)
    planting(m,r,[at(first,3.913),at(first+.09,3.18),at(first+.554,2.867),
      at(first+1.784,2.303),at(end,1.767),at(end,3.981)],.463,0x698051,0x8e8a80)
    for(let a=first+.257;a<end;a+=.763)surface.obstacle(...at(a,3.437),.594)
    for(let i=s>0?1:0;i<6;i++){
      const u=s*(4.003+.808*i),v=1.589-.56*i
      const p=d.world(u,v+Math.cos(i)*.141)
      m.detail(()=>m.at(p[0],r.meshHeight(...p)+.071,p[1],d.yaw-.47+i*.127,()=>{
        bicycle(m,[0xffb847,0x325050,0x406ea8,0xcac4a4][i%4],i%2!==1)
      }))
      surface.obstacle(...p,.396)
    }
  }
}
