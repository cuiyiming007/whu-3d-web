import { Frame } from './math.ts'
import type { District } from './districtPlan.ts'
import type { Skyline } from './skylinePlan.ts'

// Opposite the campus on Tian'e Road, at the narrow end of the block.
export const hotel='1480987163'
export const roadside='1480987162'
export const kiosk='128247499'
export const swan:Skyline={kind:'swan',courses:[5.182],floors:6,height:24.8,wall:0xd9cab7,window:0x63817f}
export const swanRow:Record<string,District>={
  [roadside]:{kind:'roadside',wall:0xd5cbba,deck:0xad9b87,pitch:3.739,floors:3},
  [kiosk]:{kind:'kiosk',wall:0xd1c3af,deck:0x87847c,pitch:3.485,floors:2},
}

export const swanFront=new Frame(-779.8609,242.1629,.99442111)
export function underBalcony(x:number,z:number){
  if(Math.abs(x-swanFront.x)>42||Math.abs(z-swanFront.z)>42)return false
  const [u,v]=swanFront.local(x,z)
  return u>-19.616&&u<23.71&&v>3.942&&v<17.649
}
