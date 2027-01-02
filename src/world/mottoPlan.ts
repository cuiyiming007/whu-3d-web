import { Frame, type V2, type V3 } from './math.ts'
import { GATE } from './terrain.ts'

// Stone lamps and transverse brick bands share the paving axis. The
// outer edges of the mapped pedestrian area continue into the side paths.
export const plaza=new Frame(GATE.x,GATE.z,GATE.yaw-.0042)
export const lampOffset=11.696
export const lampRows=Array.from({length:12},(_,i)=>{
  const k=i-8
  return 2.866+k*(k<0?8.02:8.417)
})

// Local zero is the middle of the short kerb nearest the gate. Both
// aerial views put the planting on the axis of the centre bay. The line
// through the middle of the wider pedestrian square is slightly offset.
export const mottoFrame=new Frame(...GATE.world(.078,-17.196),GATE.yaw-.0038)
export const mottoLevel=3.111
export const border={half:3.543,depth:38.282,top:.393,side:.603,start:1.315}
export const inscription={
  half:1.939,toe:1.335,tail:-2.074,bottom:.296,top:.846,
  panel:1.75,near:1.033,far:-.563,lip:.084,lamp:1.027,lightZ:1.875,
}

function rect(w:number,front:number,back:number):V2[]{
  return [[-w,front],[w,front],[w,back],[-w,back]].map(([x,z])=>mottoFrame.world(x,z))
}
export const mottoBed=rect(border.half,0,-border.depth)
export const mottoPlinth=rect(inscription.half,inscription.toe,-.074)
export function atMotto(x:number,y:number,z:number):V3{
  const [u,v]=mottoFrame.world(x,z)
  return [u,mottoLevel+y,v]
}
