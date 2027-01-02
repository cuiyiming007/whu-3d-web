import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// Structure building. The taller east range runs along the lawn. Its
// southern entrance and the long stairs from the east meet on one floor.
export const level10=1.617,flightRise=.148,top10=flightRise*16
export const east=31.071,centre=4.879,span=75.972,south=centre+span/2,north=centre-span/2
export const front=45.914,innerZ=28.731,west=-29.174,rear=-7.664,inset=12.251,innerX=15.467
export const garden=-14.873,stem=5.687,neck=-11.173,court=14.267,head=17.707
export const lab=-13.676,lake=-47.963,corner=-31.979,far=21.782
export const end=48.407,low=26.835,outer=-50.783
export const side=22.017,sideY=top10-.623,depth=2.183,sideStep=.325
export const porch=2.694,stairs=4.534,tread=.316,upper=3,middle=10
export const lawn=top10-upper*flightRise,half=9.511
export const first=stairs+upper*tread,second=11.695,third=second+tread*middle+1.32
export const walk=third+3*tread,wall=east+second+.619,drive=52.718
export const bed=40.428

export function gradeTen(x:number,z:number,y:number){
  const d=Math.max(-49.926-z,z-51.346,-36.14-x,x-52.195)
  if(d>12)return y
  // A stone retaining wall carries the lawn. Cut a little past the
  // stairs so that terrain interpolation cannot poke through a flight.
  const yard=smooth(-33,-4,z)*smooth(39.315,22.63,x)
  const southSide=smooth(33.652,47.011,z)*smooth(41.795,26.212,x)
  const hill=smooth(14.415,-30,x)*smooth(-19.95,51.272,z)
  const grade=level10-.127+sideY*Math.max(southSide,yard)+2.419*hill
  return lerp(grade,y,smooth(0,10.683,d))
}

export function barriersTen(add:Rectangle){
  add(innerX,east,north,south)
  add(west,inset,innerZ,front)
  add(inset,innerX,innerZ,south)
  add(west,garden,rear,innerZ)
  add(garden,neck,rear,court)
  add(neck,stem,rear,head)
  add(corner,far,lake,lab)
  add(low,end,outer,north)
  for(const s of [-1,1]){
    const v=centre+s*half
    add(east,east+porch,s*6.204+centre-.454,s*6.204+centre+.454)
    add(east+second-.085,east+third,v-.15,v+.15)
    add(east+third-1.252,east+third-.112,v-.606,v+.606)
  }
  add(wall-.19,wall+.103,north,centre-half)
  add(wall-.19,wall+.103,centre+half,south-.417)
}

export function floorTen(x:number,z:number){
  if(Math.abs(x-side)<4.427&&z>=south&&z<=south+7.192){
    const d=z-south-depth,r=Math.abs(x-side)
    if(d<=0&&r<3.648)return top10
    if(d>=0&&d<4*sideStep&&r<3.985)return top10-(top10-sideY)*Math.floor(d/sideStep)/4
    return sideY
  }
  const d=x-east,a=Math.abs(z-centre)
  if(z>south||z<north||d<0||x>=drive)return
  if(a>half){
    if(z>south-.417)return
    if(a<half+.624&&d>=third-1.32&&d<walk)
      return flightRise*(3-Math.max(0,Math.floor((d-third)/tread)))
    return x<wall?lawn:0
  }
  if(a>7.51&&d<first)return lawn
  if(d<stairs)return top10
  if(d<first)return top10-flightRise*Math.floor((d-stairs)/tread)
  if(d<second)return lawn
  if(d<third)return lawn-flightRise*Math.min(middle,Math.floor((d-second)/tread))
  if(d<walk)return flightRise*(3-Math.floor((d-third)/tread))
  return 0
}
