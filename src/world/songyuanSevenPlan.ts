import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

export const front7=9.171,wing7=28.349,arm7=13.118,back7=-28.661
export const entry7=-4.084,landing7=front7+2.846,tread7=.349,rise7=.164
export const stair7=landing7+2*tread7,walk7=24.397,street7=-3.369
export const hallW=11.984,hallD=21.199

/** The old high-voltage laboratory has its long entrance facade facing
 * the planted court, set uphill from the street under the footbridge. */
export function forecourt7(z:number){
  return z<stair7?0:lerp(0,street7+.319,(z-stair7)/(walk7-stair7))-.247*smooth(14.301,19.173,z)+.095*smooth(21.379,walk7,z)
}

export function gradeSeven(x:number,z:number,level:number,y:number){
  const d=Math.max(Math.abs(x)-30.098,z-24.786,-(x>11?29.373:12.163)-z)
  return lerp(level+smooth(stair7,walk7,z)*street7-.276,y,smooth(0,8.621,d))
}

export function barriersSeven(add:Rectangle){
  add(-wing7,wing7,-front7,front7)
  add(arm7,wing7,back7,-front7)
  for(const s of [-1,1])add(entry7+s*2.246-.23,entry7+s*2.246+.23,landing7-.521,landing7)
}

export function floorSeven(x:number,z:number){
  if(z<front7||z>walk7||Math.abs(x-entry7)>2.861)return
  if(z<=landing7)return 2*rise7
  if(z<stair7)return z<landing7+tread7?2*rise7:rise7
  return forecourt7(z)
}
