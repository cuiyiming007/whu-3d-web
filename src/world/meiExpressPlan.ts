import { Frame, inside, lerp, smooth, type V3 } from './math.ts'

// The delivery centre stands across the lane from dormitories 4 and 5.
// The survey marks two doors serving the same long, single-storey unit.
export const expressId='1445906649'
export const express=new Frame(55.85,374.4,.20464181)
export const ground=25.137,apron=.111,front=4.247,edge=6.129
export const expressTrees=[
  [-20.7,5.8],[-14.2,10.8],[3.931,5.322],[6.6,10],[12.3,9],[18.6,7.6],
]

export function expressPoint(u:number,h:number,v:number):V3{
  const [x,z]=express.world(u,v)
  return [x,ground+h,z]
}

export function gradeExpress(x:number,z:number,y:number){
  if(x<10||x>102||z<344||z>408)return y
  const [u,v]=express.local(x,z)
  // Keep the lane sloping downhill but put both thresholds on one pad.
  return lerp(ground,y,smooth(0,13.427,Math.max(Math.abs(u)-24.126,-v-5.131,v-11.478)))
}

// Stone footways from the two surveyed entrances. Split at the bend
// west of the station so the joints and floor use exactly the same edge.
export const walks=[
  [[-1.931,edge],[.016,13.47],[2.616,13.47],[2.617,edge]],
  [[-18.251,edge],[-20.169,10.879],[-18.395,12.247],[-15.936,edge]],
  [[-20.169,10.879],[-26.116,16.221],[-24.618,17.771],[-18.395,12.247]],
].map(poly=>poly.map(([a,b])=>express.world(a,b)))
export const paving=.051

export function expressFloor(x:number,z:number,y:number){
  if(walks.some(p=>inside(p,x,z)))return y+paving
  const [u,v]=express.local(x,z)
  if(Math.abs(u)>19.042||v<front||v>edge)return
  if(v<front+.28)return null
  return ground+apron
}
