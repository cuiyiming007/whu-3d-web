import { Frame, clamp } from './math.ts'

// The tall wing of the old laboratory runs along Technology Road. Place
// the entrance in the lower hall, at OSM node 13238436635.
export const westPhysics=new Frame(-71.642,-34.581,-Math.PI/2)
export const entry={u:48.526,v:42.437,w:5.67,glass:-.433,rise:.146,run:.421,apron:1.416}
// The infill is wider at the south face than on the footprint map.
// The mapped pedestrian route passes through the infill. Its west end
// turns around the closed window bay seen in the completion photo.
export const expansion={l:-.951,r:38.61,n:16.34,s:42.537,h:22.2}
export const additionDoor={u:6.057,start:-3.716,top:2.812,edge:4.432,steps:7.923,back:42.754,
  front:44.352,run:1.218,level:.717,paving:.074}
export const gap=2.654,rightGap=26.846
export const throughRows=[16.893,23.12,29.629,35.826,41.88]
export const throughColumns=[2.952,27.131,32.738,38.304]
export const frontPier={x:32.425,v:42.077,width:.891}
// Seven spans in the lower hall. The high wing continues behind this hall
// as far as the north return. Its window rhythm is independent of the piers.
export const westPitch=5.701
export const labWing={l:-61.83,r:-50.456,n:-43.475,s:34.062,top:25.563}
export const lastPier=westPitch*1.5
export const firstPier=-westPitch*5.5
export const westGlass=-2.778,westRun=1.612,westTop=.808,westRise=.709
export const westFoot=westTop+westRun
export const bust=[-89.781,-17.952] as const

export function physicsWalls(mark:(l:number,r:number,n:number,s:number)=>void) {
  mark(labWing.l,labWing.r,labWing.n,labWing.s)
  mark(-50.702,-11.05,-42.873,-26.982)
  mark(-53.966,expansion.l,22.511,38.989)
  mark(-22.767,expansion.l,10.944,22.545)
  mark(-18.191,-.612,-26.976,-12.413)
  mark(-11.09,-.543,-32.121,-26.954)
  mark(westPhysics.x-westGlass,-52.118,westPhysics.z+firstPier-.542,westPhysics.z+lastPier+.534)
  for(let i=0;i<=7;i++){
    const v=westPhysics.z+firstPier+i*westPitch
    mark(westPhysics.x-.494,i===0||i===7?westPhysics.x-westGlass+.082:westPhysics.x+.629,v-.42,v+.42)
  }
  const e=expansion
  mark(gap,rightGap,e.n,e.s)
  mark(e.l,gap,e.s-.731,e.s)
  const a=additionDoor
  for(const v of [a.back,a.front])mark(a.start,a.edge,v-.041,v+.041)
  mark(a.steps-.049,a.steps+.042,a.back,a.front)
  for(const v of throughRows)
    for(const u of throughColumns){
      if(v===throughRows[4]&&u===throughColumns[2])continue
      mark(u-.321,u+.321,v-.409,v+.409)
    }
  mark(frontPier.x-frontPier.width/2,frontPier.x+frontPier.width/2,frontPier.v-.376,frontPier.v+.376)
  mark(2.102,54.731,-17.334,-2.163)
  mark(42.283,61.414,-2.285,23.097)
  mark(e.r,61.414,23.053,entry.v+entry.glass)
  mark(e.r,entry.u-2.258,entry.v+entry.glass,entry.v)
  mark(entry.u+2.258,61.414,entry.v+entry.glass,entry.v)
}
export function oldPhysicsFloor(u:number,v:number) {
  if(u<firstPier-.403||u>lastPier+.401||v<westGlass||v>westFoot)return
  if(v<-.817&&Math.abs(Math.abs(u)-westPitch)<.894)return null
  return .087+westRise*clamp((westFoot-v)/westRun)
}

export function infillLevel(u:number,v:number) {
  const a=additionDoor
  if(v<expansion.s||v>a.front+a.run||u<a.start||u>a.steps)return
  if(u<a.edge){
    if(v<a.back||v>a.front)return
    return a.paving+(a.level-a.paving)*clamp((u-a.start)/(a.top-a.start))
  }
  return a.level-(a.level-a.paving)*clamp((v-a.front)/a.run)
}
