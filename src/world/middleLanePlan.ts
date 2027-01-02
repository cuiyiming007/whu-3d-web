import { HOUSE_10 as frame, HOUSE_12, villas } from './villaPlan.ts'
import { lerp, smooth, type V2 } from './math.ts'
import { floor14 } from './fourteenPlan.ts'
import { ground13 } from './thirteenPlan.ts'
import * as eleven from './elevenPlan.ts'
import { approach10, edge, far, hz, near, paving } from './tenPlan.ts'

// The OSM centreline has one very long chord across the sloping plots.
// Break it at the forecourts and at the bottom of the Enlai path. Heights
// and offsets are approximate. Rows use metres in the frame of No. 10.
export type Profile=[x:number,uphill:number,downhill:number,y:number]
const visit=frame.base+paving-.023
const lower=HOUSE_12.base+.058
export const middle:Profile[]=[
  [-130.452,9.614,11.714,60.599],[-126.62,10.424,13.651,61.313],
  [-123.882,11.393,14.782,61.812],[-122.341,11.827,15.272,61.854],
  [-111.231,12.621,15.672,61.854],[-108.176,12.42,15.585,61.711],
  [-106.228,11.65,14.856,61.661],[-105.729,11.539,14.735,61.597],
  [-101.737,11.904,15.021,61.534],[-98.156,12.241,15.669,lower],
  [-97.23,13.288,16.156,lower],[-78.811,12.758,15.773,lower],
  [-77.79,12.063,15.462,61.463],[-72.727,10.793,14.137,61.51],
  [-65.195,9.33,12.713,61.971],[-61.781,8.752,12.308,62.447],
  [-53.557,6.47,10.369,64.002],[-50.169,6.254,10.194,64.252],
  [-49.114,6.177,10.131,64.253],[-38.713,5.537,9.491,64.253],
  [-36.43,5.619,9.573,64.213],[-28.22,6.739,10.684,62.561],
  [-26.297,6.791,10.706,62.245],[-22.512,6.755,10.602,61.765],
  [-19.556,6.443,10.418,61.541],[-16.07,5.957,10.213,61.534],
  [-13.03,5.648,9.942,visit],[-edge,near,far,visit],[edge,near,far,visit],
  [12.375,5.658,10.009,61.519],[16.378,6.354,10.741,60.977],
  [19.131,7.23,11.494,60.274],[23.493,9.019,12.918,59.041],
  [25.091,9.978,13.577,58.853],[26.335,10.151,13.66,58.853],
  [40.521,8.53,12.039,58.853],[42.133,8.268,10.367,58.853],
]
export const nearMiddle=(x:number,z:number)=>x>621&&x<842&&z>774&&z<848

export function middleRoad(pts:V2[]){
  if(pts.length!==9)return pts
  const [x,z]=frame.local(...pts[2])
  if(Math.abs(x-17.393)>.02||Math.abs(z-9.696)>.02)return pts
  return [pts[0],...middle.map(([x,a,b])=>frame.world(x,(a+b)/2)).reverse(),...pts.slice(-3)]
}

export function crossfall(x:number):[number,number,number]|undefined{
  if(x<middle[0][0]-.001||x>middle[middle.length-1][0]+.001)return
  for(let i=1;i<middle.length;i++){
    const [u,v,w,y]=middle[i]
    if(x>u+.001)continue
    const [a,b,c,l]=middle[i-1],t=(x-a)/(u-a)
    return [lerp(b,v,t),lerp(c,w,t),lerp(l,y,t)]
  }
}

export function middleFloor(x:number,z:number){
  if(!nearMiddle(x,z))return
  const [u,v]=frame.local(x,z)
  if(Math.abs(u)<edge&&v>=hz&&v<near)return frame.base+approach10(u,v)
  for(const h of yards){
    if(h.no===14){
      const y=floor14(...h.local(x,z))
      if(y!==undefined)return h.base+y
      continue
    }
    if(Math.abs(x-h.x)>13||Math.abs(z-h.z)>13)continue
    const [a,b]=h.local(x,z)
    if(h.no===13){
      const y=ground13(a,b)
      if(y!==undefined)return h.base+y
      continue
    }
    if(h.no===11){
      const y=eleven.floor11(a,b)
      if(y!==undefined)return h.base+y
      continue
    }
    if(Math.abs(a)<(h.w+.546)/2&&b>h.front-.201&&b<h.d/2+h.porch+.836)
      return h.base+.081
  }
  const span=crossfall(u)
  if(span&&v>span[0]-.127&&v<span[1]+.127)return span[2]
}
const yards=villas.filter(h=>h.no===11||h.no===13||h.no===14)

export function gradeMiddle(x:number,z:number,y:number){
  if(!nearMiddle(x,z))return y
  const [u,v]=frame.local(x,z)
  const span=crossfall(Math.max(middle[0][0],u))
  if(!span)return y
  const [a,b,k]=span,d=Math.max(a-v,v-b)
  if(d>=7.166)return y
  const approach=smooth(-5,0,u+130.452)*smooth(0,6.37,42.134-u)
  // Keep the transverse slope on the downhill side of the street.
  const hollow=.365*(1-smooth(2.443,6.436,Math.abs(u-24.032)))
  const fall=1-smooth(-131,-126,u)
  const cut=k-.146-.238*smooth(0,1.74,Math.abs(k-y))*(1-fall)-hollow
    +fall*(.047+.094*Math.min(0,u+130.452))
  const t=(1-smooth(2.519,7.166,d))*approach
  return lerp(y,cut,t)
}
