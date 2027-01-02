import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// From the north, the entrance is on the right and slightly behind
// the long facade. The link to No. 5 meets the rear of the east wing.
export const level3=4.376,half3=7.364,first3=-44.282,face3=2.976
export const west3=17.493,return3=-24.697,back3=-40.879
export const inner3=-15.262,east3=-61.847,far3=-51.423,out3=-1.418
export const inset3=-40.548,link3=-34.507,linkAxis=-42.335
export const hallLeft=inset3,hallRight=-12.062,hallRear=-31.084
export const hallCorner=-18.478,hallFront=-17.275,hallEnd=-19.973
export const steps3=5,tread3=.319,landing3=.763,porch3=3.537,stair3=3.916
export const left3=-7.615,right3=10.146,pier3=.831
export const kerb3=16.953,carriage3=12.417,side3=-8.643,sideStep=10.357
export const boulderX=-10.239,boulderZ=6.473

export function gradeThree(x:number,z:number,y:number){
  // Keep the landing clear of the sloping lane to the west. The
  // little courtyard behind the hall rises to the walk under No. 5.
  const d=Math.max(-62.36-x,x-14.1-4.91*smooth(18.1,26,-z),z-17.176,-40.1-z)
  const bank=1.754+8.954*smooth(-7.8,5.24,x)
  const h=level3-.132+3.404*smooth(bank,41.514,-z)
    -.432*smooth(9.118,19.584,x)-.147*smooth(4.533,22.97,z)
  return lerp(h,y,smooth(0,9.55,d))
}

export function barriersThree(add:Rectangle){
  add(-half3,half3,return3,0)
  add(-half3,west3,back3,return3)
  add(half3,half3+.818,return3,-8.704)
  add(first3,-half3,inner3,face3)
  add(east3,first3,inner3,out3)
  add(far3,inset3,link3,inner3)
  add(left3,left3+.324,0,porch3)
  add(right3-pier3,right3,porch3-pier3,porch3)
  add(half3,right3,side3,side3+.334)
  add(boulderX-.799,boulderX+.763,boulderZ-.595,boulderZ+.604)
}

export function hallBarriers(add:Rectangle){
  add(hallLeft,hallCorner,hallRear,hallFront)
  add(hallCorner,hallRight,hallRear,hallEnd)
}

export function floorThree(x:number,z:number){
  if(x<left3||x>carriage3||z<side3||z>kerb3)return
  if(z<0&&x<half3)return
  const n=Math.max((z-stair3)/tread3,(x-sideStep)/tread3)
  if(n<0)return landing3
  return n>=steps3?0:landing3*(steps3-Math.floor(n))/steps3
}
