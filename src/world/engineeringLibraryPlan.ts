import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// Looking in through the north door. West is positive X, towards
// the lower book stacks on the far side of the central garden.
export const east=-21.831,returnWall=-10.794,neck=-7.411,end=-22.612
export const back=-38.812,tower=6.177,northFace=3.876,mainWall=43.046,inner=-13.019
export const stacks=38.018,outer=58.398,stackEnd=-34.808,wing=53.186,corner=-3.326
export const door=3.081,glassFront=1.286,glassSide=-7.044
export const west=tower-.072,side=-7.809,sideEnd=-6.869
export const landing=.594,step=3.596,tread=.302,steps=4,toe=step+steps*tread
export const path=-12.073,forecourt=9.564,plaza=13.917
export const walkHalf=1.586,bedAxis=11.244,bedR=1.335,bedRise=.102
export const lawns=[[path+1.027,-walkHalf-.121],[walkHalf+.121,west-.073]] as const
export const liftX=10.723,liftW=3.845,liftDepth=3.364
export const link=39.834,linkDeck=9.056,linkEnd=-48.181
export const baseLevel=6.236

export function gradeLibrary(x:number,z:number,y:number){
  // The north terrace is below the path to No. 4. Keep the lower
  // paving flat across the glazed entrance and around its east return.
  // The service lane is still near the entrance level at the bend.
  // Most of the fall towards No. 1 is beyond the far side of the lane.
  const l=-18.822-2.83*smooth(13,22,-z)
  const d=Math.max(l-x,x-57.583,-38.429-z,z-14.961)
  const h=baseLevel-.152-.31*smooth(11.993,21.422,-x)+4.182*smooth(14.749,41.414,-z)*smooth(-6,19,x)
    +.535*smooth(9.311,45,x)
  return lerp(h,y,smooth(0,11.417,d))
}

export function libraryBarriers(add:Rectangle){
  add(-tower,tower,inner,0)
  add(returnWall,-tower,end,neck)
  add(-tower,tower,end,inner)
  add(east,tower,back,end)
  add(tower,mainWall,inner,northFace)
  add(liftX-liftW/2,liftX+liftW/2,inner-liftDepth,inner)
  add(mainWall,outer,inner,corner)
  add(stacks,wing,stackEnd,inner)
  add(glassSide,tower,sideEnd,glassFront)
  add(-2.524,2.524,glassFront,door)
}

export function libraryFloor(x:number,z:number){
  if(x<path||x>west||z<sideEnd||z>plaza)return
  if(z>forecourt){
    for(const [l,r] of lawns){
      const u=Math.max(l+bedR-x,0,x+bedR-r)
      if((bedAxis-z)**2+u*u<bedR**2)return bedRise
    }
    return 0
  }
  const n=Math.max((z-step)/tread,(side-x)/tread)
  return n<0?landing:n>=steps?0:landing*(steps-Math.floor(n))/steps
}
