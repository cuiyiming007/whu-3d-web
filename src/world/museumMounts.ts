import { Vector3 } from 'three'
import type { V3 } from './math.ts'
import { rim, shell } from './museumPlan.ts'

// Keep both lines of type and all the ribs in the *inclined* plane of the
// triangular wall. Its leading edge is not perpendicular to the roof line.
function mounting(i:number,j:number,u:number,v:number) {
  const origin=new Vector3(...rim[i])
  const right=new Vector3(...rim[j]).sub(origin).normalize().multiplyScalar(i===0?-1:1)
  const outward=right.clone().cross(origin.clone().sub(new Vector3(...shell[i]))).normalize()
  const up=outward.clone().cross(right)
  const at=(x:number,y:number,z=0):V3=>origin.clone()
    .addScaledVector(right,u+x).addScaledVector(up,v+y).addScaledVector(outward,z).toArray()
  const axes:[V3,V3]=[right.toArray(),up.toArray()]
  return {at,axes,outward}
}
export const west=mounting(1,2,7.82,-2.901),east=mounting(0,7,-8.237,-2.512)
export const markPoint=west.at,eastMark=east.at
