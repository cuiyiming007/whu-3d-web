import { clamp, lerp, smooth } from './math.ts'

// The two flights have different runs, with the black name stone on the
// upper flight only. Distances are in the building frame, toward Hubin Road.
export const peisong={x:1.654,z:21.34,width:11.08,rise:.457,run:.917,apron:2.792,glass:.176,pitch:3.108,post:2.593}
export const highStair={x:1.539,half:6.391,landing:39.047,topRun:3.467,bottomRun:3.869,
  foot:48.525,tread:.159,n:10,stone:2.382}
export const plaza=.087
const {x,half,landing,topRun,bottomRun,foot,tread,n,stone}=highStair
export const lowerPlaza=plaza-2*n*tread
export const corner:[number,number][]=[[-32.116,32.084],[-24.42,39.088],[-19.21,43.258],
  [-12.882,47.092],[-9.103,foot],[x-half,foot]]

export function peisongGrade(u:number,v:number,y:number){
  const edge=Math.max(-19.57-u,u-37.37,12-v,v-54)
  if(edge>15)return y
  // Sink one row of terrain vertices below each change in level. The
  // retaining walls and the sloping section of the stairs fill this cut.
  const grade=-2*n*tread*smooth(31.95,45.662,v)
  return lerp(grade,y,smooth(0,15,edge))
}

export function peisongFloor(u:number,v:number){
  if(v<peisong.z||v>foot+.02)return
  const a=Math.abs(u-peisong.x)
  if(Math.abs(v-peisong.z-peisong.post)<.503&&
    (Math.abs(a-.5*peisong.pitch)<.615||Math.abs(a-1.5*peisong.pitch)<.62))return null
  const open=u-peisong.x-peisong.pitch
  if(open<1.132&&open>.381&&v<peisong.z+1.234)return null
  if(v<peisong.z+1.641&&Math.abs(a-1.5*peisong.pitch)<.528)return null
  if(v<peisong.z+peisong.glass+peisong.apron+peisong.run&&a<=peisong.width/2)
    return plaza+peisong.rise*Math.ceil(3*clamp((peisong.z+peisong.glass+peisong.apron+peisong.run-v)/peisong.run))/3
  const d=Math.abs(u-x)
  if(v>landing-.173&&d<half+.21) {
    if(d>half-.32||d<stone+.176&&v<landing+topRun*.841)return null
    if(v<=landing)return plaza
    if(v<landing+topRun)return plaza-Math.floor(n*(v-landing)/topRun)*tread
    if(v<foot-bottomRun)return plaza-n*tread
    return lowerPlaza+tread*Math.ceil(n*(foot-v)/bottomRun)
  }
  if(v<=landing&&d<=half)return plaza
  if(u>=x+half&&u<=39.045&&v>=30&&v<foot)return plaza+.116
  if(u>=-30&&u<x-half&&v>=30){
    for(let i=1;i<corner.length;i++){
      const [l,b]=corner[i-1],[r,f]=corner[i]
      if(u>=l&&u<=r&&v<=lerp(b,f,(u-l)/(r-l)))return plaza+.116
    }
  }
}
