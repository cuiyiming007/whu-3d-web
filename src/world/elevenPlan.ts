// The first floor at No. 11 has three different piers. The wide western
// jamb stops at the first balcony. The opening above is centred again.
export const half=4.615,front=5.555,projection=2.605,wall=front-projection
export const span=5.21,cx=span*.5-half,left=1.872,right=.826
export const width=span-left-right,inset=(left-right)/2
export const toe=.711,returnDepth=.331,sideOpening=projection-toe-returnDepth
export const step=.309,base=.826,ceiling=2.899,belt=4.028,high=7.217
export const arch=2.632,sideSpring=1.85,spring=1.452
export const board={x:cx+span/2+.851,z:wall+1.973,width:.926,depth:.457}

export const court={west:-7.13,east:4.888,near:7.042,base:.081}
export const guard={x:-.45,z:11.675,w:12.711}
export function floor11(u:number,v:number){
  if(v>wall&&v<front&&Math.abs(u-cx)<span/2)return step
  if(u>court.west&&u<court.east&&v>=(u< -half?2.337:wall)&&v<=court.near)return court.base
  if(Math.abs(u-guard.x)<guard.w/2&&v>guard.z-.541&&v<guard.z+.073)return .046
}
