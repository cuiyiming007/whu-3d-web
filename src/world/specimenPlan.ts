import { clamp, lerp, smooth } from './math.ts'

// Door-local metres. The western strip of the old landing has a smooth
// incline. It takes the place of part of the stairs, leaving them off axis.
// The third balcony and the two laboratory eaves are visible in the
// same view looking east. The rise from here to the terrace is an
// estimate, independent of the 4.931 m pitch between balcony floors.
export const specimenBase=24.493
export const specimenEntry={
  left:-4.288, right:5.064, ramp:-5.45, landing:3.051,
  count:5, tread:.316, rise:.834, glass:.687, pitch:2.86,
}
const {left,right,ramp,landing,count,tread,rise,glass,pitch}=specimenEntry
export const specimenFoot=landing+count*tread
export const specimenLevel=.087+rise
export const borderBeds=[
  {left:-11.622,right:ramp}, {left:right,right:11.622},
]

export function specimenFloor(x:number,z:number) {
  if(z<0||z>specimenFoot||Math.abs(x)>borderBeds[1].right)return
  if(x<ramp||x>right)return null
  // Deep reveals and the two outer supports project beyond the glass.
  const a=Math.abs(x)
  if(z<=glass||z<1.877&&a>3.663||z<1.452&&Math.abs(a-pitch/2)<.53)return null
  const n=clamp((specimenFoot-z)/(count*tread))*count
  return .087+rise*(x<left?n:Math.ceil(n))/count
}

// The southwest branch of 湖滨路 falls towards the avenue. Interpolate
// between those levels along the drive, leaving a slight crossfall for
// drainage instead of the high transverse ridge in the elevation grid.
export const hubinTurn=30.18
export function specimenGrade(x:number,z:number,y:number){
  if(x< -22||x>23||z<0||z>47)return y
  const bias=6.371*smooth(3.6,18.45,x)-2.442*smooth(5.772,18.21,-x)
  const t=clamp((z-7.815+bias)/32.24),rise=(22.564-specimenBase)*lerp(t,smooth(0,1,t),.197)
  const blend=smooth(-22,-7,x)*smooth(-23,-8,-x)*(1-smooth(35.8,47,z))
  return lerp(y,rise,blend)
}
