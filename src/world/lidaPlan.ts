// 李达故居. Relative coordinates in the house frame. The three shallow
// rooms of the front range project different distances into the court.
import { clamp, lerp, smooth } from './math.ts'
import { Site } from './sites.ts'

export const lida=new Site('103747551',-132.8,826,-.666,18.19,[-19.16,28,-10,24],11)
export const left=-8.352,right=8.419,recess=5.181,east=6.648
export const bay=.426,half=2.407,westJamb=bay-half,eastJamb=bay+half,front=8.614
export const porch=westJamb-.864,porchTop=7.227,porchRise=.541,porchRun=.951,post=porch-.864
export const yardLeft=-18.317, yardRight=27.218, yardFront=24.01
export const upper=.091,drop=1.548,lower=upper-drop,edge=9.886
export const gardenStairs=[-11.812,20.973],run=3.459,steps=11,stairHalf=1.964,foot=edge+run
export const bench=[-12.557,1.372] as const
export const tablet=[-16.451,6.85] as const
// The two oblique views down the forecourt show both windows in the
// east gable before the first pier of the guardhouse. Keep the passage
// between the two detached buildings open all the way to the back.
export const guardX=16.561,gateX=23.632
export const gardenWall=[[yardLeft,gardenStairs[0]-1.873],
  [gardenStairs[0]+1.873,gardenStairs[1]-1.874],[gardenStairs[1]+1.874,yardRight]]
export const gardenBeds=[[yardLeft+.181,gardenStairs[0]-stairHalf],
  [gardenStairs[0]+stairHalf,gardenStairs[1]-stairHalf],[gardenStairs[1]+stairHalf,yardRight-.18]]

export function gradeLida(x:number,z:number,y:number){
  const [u,v]=lida.local(x,z),[l,r,b,f]=lida.pad
  // Sink the five-metre ground mesh a cell ahead of the retaining wall.
  const level=lida.base-drop*smooth(.14,foot-7.05,v)
  return lerp(level,y,smooth(0,lida.margin,Math.max(l-u,u-r,b-v,v-f)))
}

export function lidaWalls(house:(l:number,r:number,n:number,s:number)=>void){
  house(left,right,-.12,recess)
  house(westJamb,eastJamb,recess,front)
  house(eastJamb,right,recess,east)
  house(left,left+.471,recess,porchTop)
  house(left,post,porchTop-.379,porchTop)
  house(post-.176,post,porchTop,porchTop+porchRun)
  house(-.614,3.378,-4.03,-.11)
  house(-8.382,10.975,-8.58,-3.85)
  house(8.115,10.975,-3.85,.451)
  house(gateX-2.61,gateX+2.61,-6.739,.425)
  house(gateX-2.61,gateX+1.048,.419,1.75)
  house(gateX+2.266,gateX+2.61,.419,1.75)
  house(guardX-3.266,guardX+3.266,-5.78,2.013)
  house(guardX-.734,guardX-.511,1.991,2.525)
  for(const sign of [-1,1]){
    const u=guardX+sign*2.11
    house(u-1.158,u+1.158,3.761,4.063)
    const x=guardX+sign*3.086
    house(x-.166,x+.166,1.946,3.843)
    house(guardX+sign*2.53-1.685,guardX+sign*2.53+1.685,4.692,7.685)
  }
  house(-4.754,-3.759,recess,recess+.607)
  house(-2.483,-2.117,recess,recess+.526)
  house(tablet[0]-.586,tablet[0]+.586,tablet[1]-1.091,tablet[1]+1.091)
  house(8.941,10.23,8.261,9.591)
  house(yardLeft,yardLeft+.21,-9.28,yardFront)
  house(yardLeft,yardRight,-9.36,-9.145)
  house(yardRight-.21,yardRight,-9.28,yardFront)
  for(const [l,r] of gardenWall)house(l,r,yardFront-.23,yardFront)
  for(const [l,r] of gardenBeds){
    house(l,r,foot-.22,foot+.052)
    for(const x of [l,r])house(x-.122,x+.122,edge+.067,foot)
  }
  house(-6.961,17.367,foot,foot+1.308)
  house(bench[0]-1.551,bench[0]+1.551,bench[1]-1.603,bench[1]+1.603)
}

export function lidaFloor(u:number,v:number){
  if(u<yardLeft||u>yardRight||v< -9.286||v>yardFront)return
  if(v>=recess&&v<=porchTop+porchRun&&u>=left&&u<=westJamb){
    if(v<=porchTop)return upper+porchRise
    if(u>post)return upper+porchRise*Math.ceil(3*(porchTop+porchRun-v)/porchRun)/4
  }
  if(Math.abs(u-guardX)<3.266&&v>=1.937&&v<=4.619){
    if(v<=4.064)return upper+.292
    if(Math.abs(u-guardX)<.95)return upper+.146*Math.ceil(2*(4.619-v)/.555)
  }
  if(Math.abs(u-gateX-1.657)<=.634&&v>=.411&&v<2.392)
    return upper+.151*Math.min(2,Math.ceil(2*(2.392-v)/.642))
  if(v<=edge)return upper
  if(v<foot){
    if(!gardenStairs.some(x=>Math.abs(u-x)<stairHalf))return upper
    return upper-drop*clamp(Math.floor((v-edge)*steps/run)/steps)
  }
  return lower
}
