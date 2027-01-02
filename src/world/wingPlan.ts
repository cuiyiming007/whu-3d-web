import { starOutline } from './starPlan.ts'
import { shops, shopsOutline } from './junctionPlan.ts'
import { exitA, subwayOutline } from './xiaohongshanPlan.ts'
import { estateOutline } from './dongzhongPlan.ts'
import { guiOutline } from './guiDormPlan.ts'
import { Frame, type V2 } from './math.ts'

// Two small, unnamed annexes have recessed courts in the vertical imagery.
// Use the long wall axes of the original map rectangles for the roof,
// plan view and collision outline. Keep the reference outlines unchanged.
export const besideHall='1493545715', besideBoguan='1472505840'
export const eastFrame=new Frame(224.605073,463.111321,1.440393019)
export const westFrame=new Frame(-408.867578,740.846519,1.145669208)

const small:V2[]=[
  [-9.133,-3.53],[-8.311,-4.352],[8.265,-4.352],[9.133,-3.484],
  [9.133,2.327],[8.077,3.383],[3.966,3.383],[2.991,2.408],
  [2.991,-.408],[-2.976,-.408],[-2.976,2.529],[-3.83,3.383],
  [-8.232,3.383],[-9.133,2.482],
]
const octagon:V2[]=[
  [-10.445,-3.187],[-6.82,-6.812],[.118,-6.812],[3.703,-3.227],
  [3.703,3.33],[.118,6.915],[-6.82,6.915],[-10.445,3.29],
]
export const westHall=octagon
const shoulder:V2[]=[...octagon.slice(0,3),[10.93,-6.812],[10.93,1.387],[3.703,1.387],...octagon.slice(4)]
const courts:Record<string,V2[]>={
  [exitA]:subwayOutline,
  [shops]:shopsOutline,
  [besideHall]:small.map(p=>eastFrame.world(...p)),
  [besideBoguan]:shoulder.map(p=>westFrame.world(...p)),
}
export function buildingOutline(id:string,p:V2[]){
  return courts[id]??starOutline(id,p)??estateOutline(id)??guiOutline(id,p)
}
