// No. 18, Luojia Hill. South facade and western return scaled together
// using the brick courses in the March 2024 views. Retain the map centre.
export const width=11.608,depth=14.526,half=width/2
export const front=depth/2,arcade=2.372,wall=front-arcade
export const sill=.282,second=2.744,third=5.952,soffit=9.133,eaves=9.573
export const landingZ=-1.092
export const lantern={x:-6.323,z:1.965}
export const pierDepth=.493,rearDepth=.441
// The right-hand interior pier is nearly twice as wide at the base.
// Above the first arch spandrel the last bay opens out to the east.
export const ground=[[-half,-4.926],[-2.548,-1.731],[.622,2.236],[4.746,half]]
export const upper=[ground[0],ground[1],[.622,1.573],[5.021,half]]
export const passages=ground.slice(1).map(([r],i)=>(ground[i][1]+r)*.5)
export const doorX=.348

// The October 2024 view looks east along the treads, across the wall
// of the first landing. Only the south side of the stair has a handrail.
// The stone terrace north of it is already at the upper level.
export const west={
  foot:-12.592,head:-7.836,low:.193,level:2.567,count:15,
  north:-.096,south:1.437,rim:-19.207,turn:-3.437,back:-7.542,exit:-16.882,
}
export const verge={z:13.871,fences:[[-10.417,-5.027],[-1.37,11.354]]}
export const tread=(west.head-west.foot)/(west.count-1)
export const treadHeight=(i:number)=>west.low+(west.level-west.low)*i/west.count

export function floor18(x:number,z:number){
  if(Math.abs(x)<=half&&z>=wall&&z<=front)return sill
  const {foot,head,level,low,count,north,south,back,rim}=west
  if(x> -half||x<rim||z<back||z>south)return
  if(z<=north||x>=head)return level
  if(x>=foot)return treadHeight(Math.min(count,1+Math.floor((x-foot)/tread)))
  if(x>foot-1.033)return low
}

export function walls18(box:(x:number,z:number,w:number,d:number)=>void){
  const {foot,head,north,south,back,rim,turn,exit}=west
  box(lantern.x,lantern.z,.227,.227)
  for(const [a,b] of verge.fences)box((a+b)/2,verge.z,b-a,.109)
  box((foot-half)/2,south-.031,-half-foot,.103)
  box((rim+head)/2,north-.089,head-rim,.179)
  box(rim+.048,(north+turn)/2,.101,north-turn)
  box((exit-half)/2,back+.054,-half-exit,.104)
}
