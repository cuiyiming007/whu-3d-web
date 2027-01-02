import { doors } from './collegeSites.ts'
import { specimenFoot } from './specimenPlan.ts'
import { Model, Skin } from './mesh.ts'
import type { V2 } from './math.ts'
import { planting, surfaceArea } from './planting.ts'
import { bicycle } from './grounds.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

// Looking out from the portico, the dark drive opens onto the fork
// in front of 湖滨路. A separate paved bay lies to the west.
export function specimenCourt(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.specimen,f=specimenFoot
  const points=(ps:V2[])=>ps.map(([u,v])=>d.world(u,v))
  const pad=(ps:V2[],h:number,tint:number,skin:number)=>surfaceArea(m,r,points(ps),h,tint,skin)
  pad([[-24.753,.055],[15.916,.055],[15.916,13.095],[6.8,25.21],[-19.952,25.21],
    [-22.83,22.75],[-24.753,10.739]],.046,0xbcb8ae,Skin.paving)
  // The drive meets the ends of the low planter walls. Flare its
  // east side into the bend, then join the road below the crossing.
  pad([[-5.788,f-.09],[5.237,f-.09],[4.832,7.717],[4.624,16.827],
    [5.38,18.146],[6.936,19.118],[8.612,19.491],[10.14,19.311],[11.53,18.864],
    [13.03,17.873],[15.71,14.919],[19.242,18.534],[14.608,23.62],[7.39,32.8],[1.56,42.741],[-2.341,40.419],
    [-4.353,31.886],[-5.627,20.847]],.084,0x8c8983,Skin.road)
  pad([[-6.879,f],[-5.788,f],[-5.627,20.847],[-4.353,31.886],[-2.341,40.419],
    [-3.952,39.174],[-5.632,32.014],[-6.914,20.93]],.08,0xc9c0b1,Skin.paving)
  pad([[5.237,f],[5.529,f],[5.124,7.711],[4.918,16.778],[4.624,16.827],
    [4.832,7.717]],.104,0xd2c9ba,Skin.granite)
  planting(m,r,points([[-9.473,6.013],[-7.377,6.013],[-7.298,20.324],
    [-7.782,21.164],[-8.987,21.164],[-9.412,20.577]]),.496,0x5a7241)
  for(let i=0;i<15;i++)surface.obstacle(...d.world(-8.376,6.696+.981*i),1.155)
  for(let i=0;i<5;i++){
    const [x,z]=d.world(7.432+i*.812,6.532+.18*Math.sin(i))
    m.detail(()=>m.at(x,r.meshHeight(x,z)+.056,z,d.yaw+.24+.124*Math.sin(i*3),()=>{
      bicycle(m,[0x718f98,0x336fac,0x9a9c88,0x618a99][i%4],i%3!==0)
    }))
    surface.obstacle(x,z,.554)
  }
}
