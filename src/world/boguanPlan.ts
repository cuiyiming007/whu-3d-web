import { Frame, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'

export const boguanId='103749311'
// Centre of the west wall. The mapped door is to the left of the
// centreline of the broader canopy spanning the adjoining entrance.
export const boguan=new Frame(-402.7,701.2,-1.99085282728)
export const porch=21.73, sill=7.212, landing=5.481, half=6.436
export const steps=9, tread=.304, rise=.165, pier=2.701, columnDepth=4.814

export function atBoguan(x:number,y:number,z:number):V3{
  const [u,v]=boguan.world(x,z)
  return [u,sill+y,v]
}

export function boguanFloor(x:number,z:number,ground:number){
  const [u,v]=boguan.local(x,z)
  const dx=Math.abs(u-porch)
  if(v<0||dx>half+steps*tread||v>landing+steps*tread)return
  if(Math.abs(dx-pier)<.489&&Math.abs(v-columnDepth)<.558)return null
  const k=Math.max(0,Math.ceil(Math.max(dx-half,v-landing)/tread))
  return Math.max(ground+.068,sill-k*rise)
}

/** Continue the inside face of the south wing across to the east wall.
 * Only the equipment terrace extends north from that corner. */
export function boguanDecks(b:Block){
  const {pts,edges}=b,outer=edges[3]
  const [at]=outer.frame.local(...pts[3])
  const corner=outer.frame.world(at,0)
  const upper=[...pts.slice(0,4),corner,...pts.slice(6)]
  const lower=[...pts.slice(3,6),corner]
  return {upper,lower,at,corner,height:b.y+8.034}
}
