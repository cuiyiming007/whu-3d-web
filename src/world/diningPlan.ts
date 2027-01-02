import { Frame, lerp, smooth, type V2, type V3 } from './math.ts'

// The two signs name different floors of one footprint. Local Z points
// downhill to Guiyuan First Road. The narrow lane behind is one storey up.
export const diningId='103948549',dining=new Frame(-470.9,86.85,-1.619538178)
export const diningBase=1.521,upperBase=3.813
export const restaurant=-23.3,canteen=-21.27
export const front=28.49,west=30.637,east=-20.49,side=-8.29
export const lowRise=.145,highRise=.158,lowPaving=.186,highPaving=.124
export const lowDoor=lowPaving+6*lowRise,highDoor=upperBase-diningBase+highPaving+7*highRise
export const frontLanding=32.08,backLanding=22.79,run=.322
export function atDining(u:number,y:number,v:number):V3{
  const [x,z]=dining.world(u,v)
  return [x,diningBase+y,z]
}

// The glass is set back from four projecting stone piers at each door.
export const westPosts=[-4.232,-1.966,1.966,4.232]
export const eastPosts=[-4.497,-1.822,1.822,4.497]
export const stall=[canteen-11.396,canteen-5.399]
export const stairX=canteen+5.119,stairRun=.293,stairRise=.178,stairs=19
export const sideFloor=(u:number)=>highDoor+Math.min(stairs,Math.ceil(Math.max(0,u-stairX)/stairRun))*stairRise

// The road bends slightly at the junction opposite the door.
export const curb=(x:number)=>44.21-(x+19)*(x> -19?.36244:.3112)
export const diningTrees=[-31.86,-12.624,-4.731,2.769,9.418,16.592,23.313,31.587]
export const treeLine=(x:number)=>curb(x)-.861-1.633*smooth(-26,-12,x)*(1-smooth(-4,14,x))
export const planters:[number,number][]=[[-31.834,2.5],[-13.884,4.926],[-8.36,4.112],
  [-3.335,4.071],[1.768,4.272],[6.992,4.211],[10.969,2.176]]
export function gradeDining(x:number,z:number,y:number){
  if(x< -529||x> -425||z<36||z>137)return y
  const [u,v]=dining.local(x,z)
  if(v>0){
    const d=Math.max(-38.388-u,u+9.612,19.472-v,v-39.539)
    return lerp(diningBase,y,smooth(0,13,d))
  }
  const d=Math.max(-29.763-u,u+7.32,v+15.831,-30.27-v)
  return lerp(upperBase,y,smooth(0,11,d))
}
export function diningWalls(mark:(p:V2[])=>void) {
  const rect=(l:number,r:number,b:number,f:number)=>mark([
    dining.world(l,b),dining.world(r,b),dining.world(r,f),dining.world(l,f)])
  rect(-32.69,12.36,east,front)
  rect(side,32.713,-30.33,20.62)
  rect(restaurant-4.536,restaurant+4.536,front-.1,west+.308)
  for(const u of westPosts)rect(restaurant+u-.28,restaurant+u+.28,west,west+.357)
  // The outward-swinging leaves on the right project past the piers.
  rect(restaurant+2.231,restaurant+3.968,west,west+.747)
  for(const [u,w] of planters)rect(u-w/2,u+w/2,front,front+1.461)
  // Exterior stair side wall and the returns of the east porch.
  rect(stairX,side+.082,-23.13,-22.891)
  rect(stall[0],stall[1],east-1.091,east+.054)
  rect(canteen-4.864,canteen+4.864,east-.388,east+.043)
  for(const u of eastPosts)rect(canteen+u-.324,canteen+u+.324,east-1.132,east+.217)
  rect(canteen-5.499,canteen-5.194,-25.164,east+.203)
  rect(stairX,stairX+.319,-25.164,-22.819)
}

export function diningFloor(x:number,z:number,terrain:number){
  const [u,v]=dining.local(x,z)
  if(v>front-.3&&v<curb(u)&&u> -35.41&&u<13.3){
    const t=Math.max(0,v-frontLanding,Math.abs(u-restaurant)-6.045)
    const steps=Math.max(0,6-Math.ceil(t/run))
    if(steps>0)return diningBase+lowPaving+steps*lowRise
    return terrain+lowPaving
  }
  if(v<east&&v>=-25.317&&u> -30.07&&u<side){
    if(u>stairX&&v>=-22.891)return diningBase+sideFloor(u)
    if(u>canteen-5.194&&u<=stairX){
      return upperBase+highPaving+Math.max(0,7-Math.ceil(Math.max(0,-v-backLanding)/run))*highRise
    }
    return terrain+highPaving
  }
  if(u>=13.3&&u<35.63&&v>=20.573&&v<curb(u))return terrain+lowPaving
}
