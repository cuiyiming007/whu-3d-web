import { clamp, lerp, smooth, type V2 } from './math.ts'
import { HOUSE_19, HOUSE_20 } from './villaPlan.ts'
import { ENLAI, west, landingWidth, topWalk } from './enlaiPlan.ts'

// Offsets from the centre of No. 19 along and across the upper road.
// The two halves meet the existing stone walk at the head of Enlai Path.
// Each cross-section lists its left-to-right station and two road edges.
export type Section=[x:number,near:number,far:number]
const walk=(u:number,v:number)=>HOUSE_19.local(...ENLAI.world(u,v))
const [w,z]=walk(west,topWalk(west))
const [e,b]=walk(landingWidth,-.856)
export const westLane:Section[]=[
  [-67.682,8.558,10.668],[-65.342,8.285,10.95],[-62.836,8.16,11.31],
  [-49.126,11.977,15.237],[-46.63,12.071,15.822],[-44.381,11.865,15.801],
  [-35.362,8.608,12.825],[-31.261,8.109,12.292],[-12,8.328,12.528],
  [5.732,8.328,12.528],[7.291,8.189,12.216],[8.513,7.81,11.544],
  [9.783,7.287,10.197],[w+.22,z-1.036,z+1.133],
]
export const eastLane:Section[]=[
  [e-.256,b-1.899,b+1.889],[22.365,7.302,11.292],[24.273,6.615,10.815],[27.468,4.892,9.092],
  [29.51,3.81,8.01],[32.276,3.402,7.602],[37.971,3.027,7.227],[48.532,2.331,6.531],
  [51.057,2.733,6.933],[61.132,6.217,10.417],[65.29,7.211,11.411],
  [70.171,7.298,11.498],[101.183,5.328,9.528],
  [115.091,2.651,6.851],[133.684,-.746,3.454],[145.8445,-3.192,1.008],
]
export const lanes=[westLane,eastLane]
export const laneSurface=.093
const road=(section:Section[]):V2[]=>section.map(([u,v,b])=>HOUSE_19.world(u,(v+b)/2))
const visibleRing=[...road(eastLane).reverse(),...road(westLane).reverse()]

// Ground paint is also used at a distance. Suppress the old straight
// chord through No. 18's new portico and the triangular patches at bends.
export function upperRoad(pts:V2[]){
  for(const s of [0,pts.length-1]){
    const [x,z]=HOUSE_19.local(...pts[s])
    if(Math.abs(x+41.116)>.13||Math.abs(z-9.92)>.13)continue
    if(pts.length===2)return []
    const list=s===0?pts.slice().reverse():pts
    const start=list.findIndex(p=>Math.abs(HOUSE_19.local(...p)[0]-145.8445)<.185)
    if(start>0)return list.slice(0,start).concat(visibleRing)
  }
  return pts
}

function limits(x:number):V2|undefined{
  if(x<westLane[0][0]-.001||x>eastLane[eastLane.length-1][0]+.001)return
  const lane=x<=12?westLane:eastLane
  for(let i=1;i<lane.length;i++){
    const [a,l,r]=lane[i-1],[b,s,t]=lane[i]
    if(x>=a-.001&&x<=b+.001){
      const f=(x-a)/(b-a)
      return [lerp(l,s,f),lerp(r,t,f)]
    }
  }
}
export function laneGap(x:number,z:number){
  const pair=limits(x)
  return pair?Math.max(pair[0]-z,z-pair[1]):Infinity
}
export function byVillas(x:number,z:number){
  return x>586&&x<818&&z>743&&z<813
}

export const rampEnd=37.971
const level20=HOUSE_20.base+laneSurface
// The raised landing carries the path around the head of the stairs.
// Blend the downhill end back to the crossfall of the terrain.
export function driveLevel(x:number,y:number){
  if(x>=-11.999&&x<=westLane[westLane.length-1][0])return HOUSE_19.base+.094
  if(x>=eastLane[0][0]-.001&&x<=rampEnd+.001){
    if(x<=24.273)return HOUSE_19.base+lerp(.092,.041,clamp((x-22.365)/1.908))
    if(x<=27.468)return HOUSE_19.base+lerp(.041,-.267,(x-24.273)/3.195)
    if(x<=29.51)return lerp(HOUSE_19.base-.267,level20+.035,(x-27.468)/2.042)
    if(x<=32.276)return level20+.035*(32.276-x)/2.766
    return level20
  }
  return y+laneSurface
}

// A single crossfall on this narrow contour road. The approach to the
// stair is shaped by gradeEnlai; that part has its own surveyed alignment.
export function gradeLane(x:number,z:number,height:number){
  if(!byVillas(x,z))return height
  const [u,v]=HOUSE_19.local(x,z)
  const k=laneGap(u,v)
  if(k>13)return height
  const offset=.16*(1-smooth(-43,-17,u))+(HOUSE_20.base-HOUSE_19.base)*smooth(22.699,28.831,u)
    -(HOUSE_20.base-69.1)*clamp((u-53.238)/63.259)-.203*Math.max(0,u-133.418)
  const slope=HOUSE_19.base+offset
  const influence=Math.max(k-4.317,-64-u,u-145.31)
  return lerp(slope,height,smooth(0,8.641,influence))
}

export function gradeWestFlight(x:number,z:number,y:number){
  if(x<681||x>722||z<753||z>788)return y
  const [a,b]=HOUSE_20.local(x,z)
  // The west stair climbs from the yard against a sloping stone base.
  // A hollow under its first treads keeps the hillside below the nosings.
  const bound=Math.max(Math.abs(a)-12.095,-b-6.408,b-10.048)
  const yard=HOUSE_20.base+2.302*smooth(-.941,-5.283,b)-.774*smooth(4.017,1.584,b)
  return lerp(yard,y,smooth(0,3.971,bound))
}
