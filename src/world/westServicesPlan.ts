import { Frame, lerp, smooth, type V3 } from './math.ts'

// Outward axes on the two street elevations. The first origin is the
// mapped southern door. The second is offset from the left corner by
// the first two bays visible on either side of the entrance canopy.
export const tianyuanId='1037155686',healthId='306379133',mingzhuId='306379132'
export const tianyuan=new Frame(-538.594269,-347.949334,-.115643329)
export const health=new Frame(-359.188338,-281.193583,-.169624923)
export const hallLevel=4.789,healthLevel=7.503

export function servicePoint(f:Frame,u:number,h:number,v:number):V3{
  const [x,z]=f.world(u,v)
  return [x,(f===tianyuan?hallLevel:healthLevel)+h,z]
}

export function gradeWest(x:number,z:number,y:number){
  if(x< -610||x> -297||z< -412||z> -236)return y
  if(x< -471){
    const [u,v]=tianyuan.local(x,z)
    return lerp(hallLevel,y,smooth(0,19.73,Math.max(Math.abs(u)-35.233,v-8.628,-38.012-v)))
  }
  const [u,v]=health.local(x,z)
  return lerp(healthLevel,y,smooth(0,14.214,Math.max(Math.abs(u-7.233)-20.3,v-8.145,-v-4.791)))
}

export const lobby=.531,landing=.563
export const slopeStart=2.69,slopeEnd=9.11
export const rampHeight=(x:number)=>lerp(lobby,.087,(x-slopeStart)/(slopeEnd-slopeStart))
const stair=(v:number,top:number)=>top-.148*(1+Math.floor(v/.33))

export function westServiceFloor(x:number,z:number){
  if(x< -559||x> -333||z< -353||z> -265)return
  if(x< -492){
    const [u,v]=tianyuan.local(x,z)
    if(v<0||v>6.033||Math.abs(u)>17.392)return
    if(v<(u> -16.19&&u<14.756?.747:.4))return null
    if(Math.abs(u)<3.642&&v<3.963){
      if(Math.abs(u)>2.117&&Math.abs(u)<3.327&&v<2.71)return null
      if(v<2.977)return hallLevel+landing
      return hallLevel+stair(v-2.977,landing)
    }
    return hallLevel+.089
  }
  const [u,v]=health.local(x,z)
  if(v<0||v>=6.63||u< -7.49||u>15.701)return
  if(v<.453)return null
  if(Math.abs(v-4.192)<.386&&(Math.abs(u+6.973)<1.441||Math.abs(u-9.646)<1.804))return null
  if(Math.abs(Math.abs(u)-2.344)<.427&&Math.abs(v-2.294)<.43)return null
  if(u>=slopeStart&&u<slopeEnd){
    if(v>=.681&&v<=2.304)return healthLevel+rampHeight(u)
    if(v<2.838)return null
  }
  if(u>=-2.69&&u<slopeStart){
    if(v<2.746)return healthLevel+lobby
    if(v<3.736)return healthLevel+stair(v-2.746,lobby)
  }
  return healthLevel+.087
}
