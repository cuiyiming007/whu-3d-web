import { lerp, smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// Street landing at the doorway under the north gallery. The long
// laboratory block continues eastwards behind the short return.
export const pier6=1.632,aperture6=1.019,wall6=-.741,recess6=2.318
export const east6=-61.168,west6=11.325,near6=-15.077,far6=-33.221
export const turn6=-29.82,stair6=-4.636
export const pitch6=3.762,deck6=5.193,bridge6=14.472
export const yard6=2.226
export const posts6=[-7.976,-5.912,-3.848,-1.784,1.784,3.848,5.912,7.976,10.04]

export function gradeSix(x:number,z:number,level:number,y:number){
  const d=Math.max(-57.271-x,x-14.197,-32.345-z,z-7.346)
  const h=level-.128+2.049*smooth(-9.8,-63,x)+.713*smooth(3.956,12.268,z)
  return lerp(h,y,smooth(0,9.53,d))
}

export function barriersSix(add:Rectangle){
  add(east6,-pier6,far6,near6)
  add(-pier6,west6,turn6,-recess6)
  add(-13.491,-1.676,-1.264,-.347)
  for(const x of posts6)add(x-.084,x+.084,2.054,2.224)
  add(stair6,-pier6,near6,-6.148)
  add(pier6,west6,-recess6,wall6)
  for(const sign of [-1,1]){
    const x=sign*(aperture6+pier6)/2,w=(pier6-aperture6)/2
    add(x-w,x+w,-recess6,0)
  }
}

export function floorSix(x:number,z:number){
  if(x>=-pier6&&x<=west6&&z<yard6&&z>=0)return 0
  if(z<0&&z>=-recess6&&Math.abs(x)<aperture6)return 0
  if(z<0&&z>=wall6&&x>=pier6&&x<west6)return 0
}
