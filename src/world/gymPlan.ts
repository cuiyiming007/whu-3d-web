import { clamp, Frame, lerp, smooth, type V3 } from './math.ts'

// Origin at the centre of the court. +x is towards Kunpeng Square,
// +z towards Guiyuan Road. The arcade faces the playing field (-z).
export const GYM=new Frame(-231.79,149.53,Math.PI/2-.1)
// Clear hall dimensions from the university. The section of the three
// eaves and both clerestories is fitted to the west and end elevations.
export const gymSection={
  half:17.525,span:10.67,bay:4.886,lantern:12.339,deck:3.523,
  ridge:14.774,spring:7.856,eaves:[13.318,10.321,7.302],levels:[6.813,9.716,11.921],
  lowerLight:10.061,upperLight:6.948,waist:11.035,
}
export const gymWall={
  north:20.587,south:20.587,end:6.386,bridge:23.873,halfWidth:2.314,
  east:13.974,west:13.581,width:17.481,rail:15.534,
  // Cut the ends back from the survey rectangle to keep the two
  // corner rooms on either side of the east door and the west stairs.
  eastTip:24.487,westTip:25.195,eastHall:12.563,westHall:14.771,
}
// These jambs are inboard of the face of the pilasters. The right leaf
// opens over the north bridge, so the walking test uses the same hinge.
export const gymDoor={
  pitch:4.729,width:3.586,head:2.38,lintel:.447,step:.194,gate:.096,
  side:2.285,pivot:1.067,depth:1.44,
  eastFirst:.077,eastSill:.176,eastLower:.936,eastUpper:.597,
}
// The two piers flanking the broad centre light continue the jambs of
// the door below. The next two bays are much narrower. The outer pair
// of short windows are partly obscured by the parapet in a frontal view.
const endHalf=gymDoor.pitch*.5,flank=gymDoor.pitch-gymDoor.width+gymDoor.side
const edge=endHalf+flank
export const endPiers=[-10.503,-edge,-endHalf,endHalf,edge,10.503]
export const endBays=endPiers.slice(1).map((right,j)=>{
  const left=endPiers[j],middle=j===2,corner=j===0||j===4
  return {centre:(right+left)*.5,span:right-left,corner,middle,
    opening:corner?2.484:middle?gymDoor.width:gymDoor.side}
})
export const protectionMarker={x:5.347,z:21.426}
export const hallFloor=15.164, forecourt=11.733, pitchLevel=6.21
export const stair={foot:19.124,head:25.948,mid:-19.5,width:2.139,count:20}
export function atGym(x:number,y:number,z:number):V3 {
  const [u,v]=GYM.world(x,z)
  return [u,hallFloor+y,v]
}
export const nearGym=(x:number,z:number)=>x> -290&&x< -189&&z>100&&z<201
const stepHeight=(x:number)=>lerp(forecourt,hallFloor,clamp((x-stair.foot)/(stair.head-stair.foot)))

export function gradeGym(x:number,z:number,y:number){
  if(x< -446||x> -180||z<40||z>277)return y
  const [u,v]=GYM.local(x,z)
  const field=Math.max(-180-v,v+42,-128-u,u-75,-(u+101)-(-v-41)*.317)
  y=lerp(pitchLevel,y,smooth(0,14,field))
  const at=Math.max(-34.88-v,v-29.21,Math.abs(u)-28.3)
  if(at>14&&v> -30)return y
  const h=lerp(forecourt-.099,hallFloor-.147,Math.max(smooth(-10.29,-2.3,v),
    smooth(19.1,26.5,u),smooth(20.5,28.7,-u)))
  // The exterior stair runs alongside the end wall. Cut back the
  // coarse terrain beneath the narrow stair and the lower landing.
  const stairCut=stepHeight(u-4.7)-.198
  const cut=lerp(Math.min(stairCut,h),h,smooth(0,4.69,
    Math.max(Math.abs(v-stair.mid)-3.71,12-u,u-29)))
  // The two entry bridges cross open wells. Lower just the inner
  // column of terrain samples under each crossing, leaving the walk
  // outside the corner pavilions at the height of the hall.
  const well=Math.max(16.84-Math.abs(u),Math.abs(u)-23.561,Math.abs(v)-6.36)
  const inner=lerp(Math.min(cut,hallFloor-3.647),cut,smooth(0,.89,well))
  const ground=lerp(inner,y,smooth(0,13,at))
  const side=Math.max(-99-u,u-46,v+24,-48-v)
  const below=lerp(pitchLevel-.22,forecourt-.246,smooth(-39,-32,v))
  return lerp(below,ground,smooth(0,8,side))
}

export const gymTrees:[number,number,number,number,('cedar'|'green')?][]=[
  [-9.52,18.89,10.86,5.1],[6.58,18.94,11.7,4.82],[10.24,22.75,10.26,4.75],
  [15.18,22.62,8.71,3.48],[19.6,21.35,8.26,3.52],
  [-17.88,22.17,9.3,4.52],[-21.32,21.31,9.82,4.18],[-24.3,20.68,7.81,4.17],
  [-27.62,-4.491,11.38,5.08],[-27.72,4.32,10.44,5.39],
  // The tall conical crown is visible left of the bridge from Kunpeng.
  [26.31,7.812,14.026,4.693,'cedar'],[28.01,10.24,8.15,5.19],[27.08,14.17,7.89,4.92],
]

export function gymFloor(u:number,v:number) {
  const x=Math.abs(u),z=Math.abs(v)
  const {north,south,bridge,halfWidth:b,end,east,west,width,eastTip,westTip,eastHall,westHall}=gymWall
  const wall=u<0?south:north
  if(v>0&&x<eastTip+.243&&x>=eastHall-.217&&z>=end-.227&&z<width+.331)return null
  if(v<0&&x<westTip+.237&&x>=westHall-.235&&z>=end-.237&&z<width+.344)return null
  if(x<(v<0?westHall:eastHall)+.113&&v>=-west-.34&&v<=east+.421)return null
  if(z<end+.321&&x<wall+.398)return null
  if(x>=wall+.392&&x<bridge+.283&&z<end+.283){
    if(x<bridge+.24&&z>b-.273)return null
    if(u<0&&x<wall+.786)return hallFloor+gymDoor.step*clamp((wall+.789-x)/.431)
    if(u>0&&x<wall+1.244){
      const {width,gate,pivot}=gymDoor,hinge=width*.25
      const a=-v-hinge,b=x-wall-gate
      const d=clamp((b*Math.sin(pivot)-a*Math.cos(pivot))/hinge)*hinge
      if(Math.hypot(a+d*Math.cos(pivot),b-d*Math.sin(pivot))<.296)return null
    }
    return hallFloor
  }
  if(v<-west-.231&&v> -15.396&&Math.min(Math.abs(x-7.114),Math.abs(x-10.863))<.766)return null
  if(x<westHall-.144&&v> -28.678&&v< -west-.304)return forecourt
  if(u>stair.foot&&u<stair.head&&Math.abs(v-stair.mid)<stair.width*.5+.19)return stepHeight(u)
  if(u>=stair.head&&u<=27.31&&v>=-20.744&&v< -18.01)return hallFloor
  if(u>=25.386&&u<=27.619&&v> -18.413&&v<2.191)return hallFloor
  if(x>=bridge+.23&&x<28.224&&z<6.636)return hallFloor
  if(u>=27.62&&u<=34.011&&Math.abs(v-.149)<2.044)return hallFloor
  if(x<20.43&&v> -34.78&&v<=-18.51&&u<19.147)return forecourt
  if(Math.abs(u-protectionMarker.x)<1.253&&Math.abs(v-protectionMarker.z)<.657)return null
  if(x<eastHall-.046&&v>east+.372&&v<17.44){
    const {eastFirst,eastSill,eastLower,eastUpper}=gymDoor
    if(x<1.933&&v<=east+eastUpper)return hallFloor+eastSill
    if(x<2.519&&v<=east+eastLower)return hallFloor+eastFirst
    return hallFloor
  }
  if(u>=-19.163&&u<=14.203&&v>17.524&&v<24.073)return hallFloor-.056
  if(Math.abs(u)<2.8&&v>23.97&&v<28.261)return hallFloor-.056
}

export const bleacherEnds=[[-100.31,-20.64],[19.06,46.679]]
export const stepAxis=(x:number)=>-46.431-.0176*x
export const platform=9.121
export const pitchFloor=pitchLevel+.154
export const byPitch=(x:number,z:number)=>x> -438&&x< -243&&z>45&&z<281
export function guiyuanFloor(u:number,v:number){
  if(v> -31.7||u< -132||u>78)return
  const d=v-stepAxis(u)
  if(u>=-100.291&&u<=46.671&&d>=-1.21&&d<14.51){
    if(u>=-20.648&&u<=19.068){
      if(v> -37.563)return forecourt
      if(v>=-42.412){
        if(Math.abs(u+18.49)>1.077)return null
        return lerp(forecourt,platform,(-37.563-v)/4.849)
      }
      return platform
    }
    if((u<0?u>=-26.394:u<=24.536)&&d<1.312){
      const t=u<0?(u+26.394)/5.746:(24.536-u)/5.468
      return lerp(pitchFloor,platform,t)
    }
    return lerp(pitchFloor,forecourt,clamp((d-1.357)/5.257))
  }
  if(v<=-46&&v>=-175&&u>=-105&&u<=68)return pitchFloor
}
