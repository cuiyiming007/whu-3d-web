import { lerp, smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// The north parking aisle and the wooded slope behind it differ by
// one storey. Each building has its own frame on the strip.
export const labLevel=3.396,half=14.877,depth=6.187,entry=10.679,lip=7.666
export const porch=.504,post=2.2,postWidth=.449,step=.307,base=lip+.413,door=lip-2.607
export const left=entry-2.513,right=entry+3.411
export const side=15.026,outer=17.816,sideFirst=5.473
export const sideRun=.348,sideRise=.164,sideCount=16,top=sideFirst-sideRun*sideCount
export const upper=sideCount*sideRise,landing=-8.527

export function gradeMonitor(x:number,z:number,y:number){
  const d=Math.max(-half-x,x-outer-1.542,-6.428-z,z-13.212)
  if(d>6.6)return y
  const elevation=labLevel-.198+upper*smooth(sideFirst-.481,-5.818,z)
  return lerp(elevation,y,smooth(0,6.512,d))
}
export function monitorBarriers(add:Rectangle){
  add(-half,half,-depth,door)
  add(-half,left,door,depth)
  add(right,half,door,depth)
  for(const x of [entry-post,entry+post])
    add(x-postWidth/2,x+postWidth/2,lip-.344,lip+.132)
  add(outer-.086,outer+.131,top-.523,sideFirst+.087)
  add(half,side+.057,top,sideFirst)
}
export function monitorFloor(x:number,z:number){
  if(x>=side&&x<=outer&&z>=landing&&z<sideFirst)
    return sideRise*Math.min(sideCount,1+Math.floor((sideFirst-z)/sideRun))
  if(x>=left&&x<=right&&z>=door&&z<base+4*step){
    if(z<base)return porch
    return porch*(3-Math.floor((z-base)/step))/4
  }
  if(z>=sideFirst&&z<=13.178&&x>=-half&&x<=outer)return 0
}

export const lower11=4.345,deck=3.904,end=28.36,front=1.589,rear=-9.278
export const stairL=.053,stairR=11.952,tower=(stairL+stairR)/2,far=9.274
export const stairDepth=.318,stairRise=.137,stairCount=3,stairWidth=2.949
export const stepEnd=far+1.334
export const pavement=12.86,corner=11.328,westCorner=-14.039
export const edgeAt=(x:number)=>pavement-.569*Math.max(0,x-corner)-.505*Math.max(0,westCorner-x)

export function gradeEleven(x:number,z:number,y:number){
  const d=Math.max(Math.abs(x)-end-2.473,rear-3.132-z,z-edgeAt(x)-2.576)
  if(d>7.7)return y
  const hill=lower11-.217+deck*smooth(-8.044,6.694-4.975*smooth(14,28,x),z)
  return lerp(hill,y,smooth(0,7.61,d))
}
export function elevenBarriers(add:Rectangle){
  add(-end,end,rear,front)
  add(stairL,stairR,front,far)
  for(const x of [-end,end])add(x-.094,x+.094,front,Math.min(edgeAt(x)-.203,front+5.287))
}
export function elevenFloor(x:number,z:number){
  if(Math.abs(x)>end)return
  if(z<rear&&z>=rear-2.635)return 0
  if(z<front||z>edgeAt(x))return
  if(Math.abs(x-tower)<stairWidth&&z>=far&&z<stepEnd+stairCount*stairDepth)
    return deck+stairRise*(stairCount-Math.max(0,1+Math.floor((z-stepEnd)/stairDepth)))
  return deck
}
