import { clamp, lerp, smooth } from './math.ts'
import { specimenBase } from './specimenPlan.ts'

// Local metres from the centre of the dome. The steps from Yinghua
// Avenue stop below the retaining wall. Two transverse flights (OSM
// 1444076103/04) connect that lower walk to the doors of the hall.
export const domeOffset=6.543
export const stairCourt={
  high:.084,low:-4.108,foot:-7.819,
  corner:16.968,curve:1.783,lab:9.23,side:18.701,wall:21.66,
  upper:9.384,bottom:16.871,risers:24,
  edge:21.236,leftPath:-19.208,halfWidth:3.957,
  rim:24.899,break:27.576,landing:29.361,toe:34.373,end:35.103,
  level:-5.418,first:14,second:8,
}
// The laboratory courts are one level BELOW the terrace. Coordinates of
// the notches on the gallery side follow the outline of OSM 1444076093.
export const labCourt={
  // The aerial view gives a depth of about 20 m over the two eaves.
  // Keep the passages open on both the sunken and the street sides.
  rail:-7.774,lip:-7.978,end:63.338,back:-17.178,rear:-36.201,level:-3.524,
  slot:14.878,slotEdge:-10.442,edge:24.119,link:55.354,
}
export const northCourt={
  edge:13.791,wall:-32.014,top:-27.714,break:-31.919,landing:-32.858,bottom:-35.736,
  first:13,last:9,half:1.569,middle:-2.061,road:-3.546,
}
export const westBend={
  x:-66.419,start:8.406,end:9.926,inner:63.35,west:67.852,rise:.691,steps:4,
}
// Local centreline, from the original western tie-in around the
// corner of the northeast wing. The short path leaves at the bend.
export const labBend:[number,number]=[68.224,labCourt.rear-5.338]
export const labStreet:[number,number][]=[
  [39.718,labCourt.rear-10.282],[52.117,labCourt.rear-8.272],labBend,[80.862,labCourt.rear-2.545],
]

const northRoad=[[-19,-74],[3.8,-60.538],[24,-50.5],...labStreet,[123.991,-27.18]]

// The gate is on a shoulder between the two branches of 樱园北路.
// Blend it into the surrounding terrain at either end. A flat pad
// under the door alone creates two abrupt ramps in the roadway.
function gradeLabStreet(y:number,base:number,x:number,z:number){
  if(x< -21||x>123||z>45||z< -91)return y
  let axis=0
  for(let i=1;i<northRoad.length;i++){
    const [a,b]=northRoad[i-1],[c,d]=northRoad[i]
    if(x>c)continue
    axis=lerp(b,d,(x-a)/(c-a))
    break
  }
  const cross=z-axis,blend=smooth(-21,3,x)*(1-smooth(93,123,x))
    *smooth(-21,-7.371,cross)*(1-smooth(6.429,13.117,cross))
  const west=clamp((x-4.682)/43.901),east=clamp((x-56.623)/40.328)
  const bank=base-7.265*lerp(1-west,1-smooth(0,1,west),.324)
    -(base-specimenBase)*lerp(east,smooth(0,1,east),.359)
  const road=lerp(y,bank,blend)
  if(x<53||x>78||cross<0)return road

  // Continue the downhill grade from the kerb all the way to the
  // specimen building. Allow one grid interval under the podium
  // to prevent the terrain triangles from rising at the wall.
  const north=clamp((-z-12.823)/(-axis-17.227))
  const south=clamp((z-2.37)/37.894)
  const lane=specimenBase+(bank-specimenBase)*lerp(north,smooth(0,1,north),.146)
    +(22.561-specimenBase)*lerp(south,smooth(0,1,south),.243)
  const k=smooth(53.342,58.224,x)*(1-smooth(73.936,78,x))*(1-smooth(38.243,45,z))
  return lerp(road,lane,k)
}

const p=stairCourt
export const frontEdges=[
  [0,p.wall,p.upper,p.wall],[p.upper,p.side,p.corner,p.side],
  [p.corner,p.side,p.corner,p.lab+p.curve],[p.corner+p.curve,p.lab,63.348,p.lab],
  [63.348,p.lab,63.348,8.641],
] as const
export const lowerEntry={z:p.side-1.048,width:1.86,bottom:p.corner+2.194,run:1.503,height:1.037,count:6}

// Cut back the ground under the raised terrace. Leave the upper walk
// at the entrances and the lower windows exposed even between mesh rows.
export function gradeScience(y:number,base:number,u:number,v:number){
  return gradeLabStreet(terraceGrade(y,base,u,v),base,u,v-domeOffset)
}

function terraceGrade(y:number,base:number,u:number,v:number){
  const z=v-domeOffset,x=Math.abs(u)
  if(z<1){
    const q=labCourt,n=northCourt
    // The ground grid is coarser than a window. Cut into the footprint
    // of each adjoining building to expose both rows facing the court.
    if(z> -25&&x>7&&x<73){
      const dist=Math.max(q.slot-x,x-q.end,z-q.lip,q.back-z)
      const a=1-smooth(4.94,7.578,dist)
      return lerp(y,base+q.level-.578,a*(u<0?1-smooth(63.51,68.727,x):1))
    }
    if(x<31&&z< -23&&z> -56){
      const a=smooth(23,30,-z)*(1-smooth(43,56,-z))*(1-smooth(15,31,x))
      return lerp(y,base+n.road-.135,a)
    }
    return y
  }
  if(z>38.836||x>78.8)return y
  const ground=lerp(base+p.low-.212,base+p.foot-.185,clamp((z-22.702)/10.491))
  const k=smooth(2.242,8.344,z)*(1-smooth(34.419,38.717,z))*(1-smooth(63.38,74.4,x))
  let h=lerp(y,ground,k)
  if(u< -21.218&&z<27){
    // The western path slopes gently all the way from the fourth step
    // towards the two return flights. The east wing has no such approach.
    const side=lerp(base+p.low-.147,base-.841,clamp((x-21.281)/42.525))
    const bank=lerp(side,base+p.foot-.167,clamp((z-14.151)/19.421))
    const f=smooth(21.218,24.19,x)*(1-smooth(69.162,78.8,x))*(1-smooth(14.144,27,z))
    h=lerp(h,bank,f*smooth(4.442,7.298,z))
    const landing=base-.118-.91*smooth(6.456,9.728,z)
    return lerp(h,landing,f*smooth(61.941,63.747,x)*(1-smooth(9.949,12.824,z)))
  }
  return h
}

export function terraceFloor(u:number,z:number,base:number):number|null|undefined{
  if(z<p.lab-.302||z>p.end+.08)return
  const x=Math.abs(u),lo=base+p.low,hi=base+p.high
  if(z>p.rim){
    const west=Math.abs(u-p.leftPath)
    if(west<1.329&&z<=p.toe){
      if(west>1.032)return null
      return base+lerp(p.foot,p.low,clamp((p.toe-z)/(p.toe-p.rim)))
    }
    if(x>p.halfWidth+.203)return
    if(x>p.halfWidth-.334&&z<p.toe+.218)return null
    if(z<p.break)return base+lerp(p.level,p.low,(p.break-z)/(p.break-p.rim))
    if(z<p.landing)return base+p.level
    return base+lerp(p.foot,p.level,clamp((p.toe-z)/(p.toe-p.landing)))
  }
  if(z>p.wall+.299){
    if(x<p.edge){
      if(Math.abs(z-p.rim)<.287&&x>p.halfWidth-.316&&Math.abs(u-p.leftPath)>1.022)return null
      if(Math.abs(x-4.517)<.396&&Math.abs(z-23.954)<.423)return null
      return lo
    }
    return
  }
  if(x>p.corner-.24&&z>p.lab-.24&&Math.hypot(x-p.corner,z-p.lab)<p.curve+.354)return null
  if(x>p.corner+.321){
    if(z<p.lab+.302&&x<63.573)return null
    const a=Math.abs(z-lowerEntry.z)
    if(a<lowerEntry.width/2+.241&&x<lowerEntry.bottom+.081){
      if(a>lowerEntry.width/2-.154)return null
      return lo+lowerEntry.height*clamp((lowerEntry.bottom-x)/lowerEntry.run)
    }
    if(x<p.edge)return lo
    return
  }
  if(z>=p.wall-.298)return x>p.bottom+.236?lo:null
  if(x>p.corner-.294&&z<p.side+.293)return null
  if(x>p.upper-.308&&Math.abs(z-p.side)<.295)return null
  if(z>p.side&&x>p.upper)return base+lerp(p.high,p.low,clamp((x-p.upper)/(p.bottom-p.upper)))
  return hi
}
