import { Frame, lerp, smooth, type V3 } from './math.ts'
import { level9 } from './songyuanNinePlan.ts'

// The former irrigation building faces the road west of the hydraulic
// laboratory. The two short wings share a stair and a raised gallery.
export const practiceId='306407472'
export const practice=new Frame(131.65,-469.65,-1.670696)
export const pad=level9-.102,apron=.102,deck=apron+2.646,pitch=3.353
export const recess=5.218,centre=-.384,entrance=centre-.42
export const windowHalf=9.697,opening=3.645,forecourt=19.42
export const start=recess+2.952,count=17,tread=6.142/(count-1),end=start+(count-1)*tread
export const landing=(i:number)=>deck-(deck-apron)*i/count
export const cedars=[[-12.844,14.41],[-9.594,11.748],[-7.174,13.951],[7.096,12.993],[16.047,14.16]]

export function atPractice(x:number,y:number,z:number):V3{
  const [a,b]=practice.world(x,z)
  return [a,pad+y,b]
}

export function gradePractice(x:number,z:number,y:number){
  if(x<93||x>161||z< -509||z> -430)return y
  const [u,v]=practice.local(x,z)
  // Stop just before the side road and the entrance of No. 9.
  const d=Math.max(Math.abs(u)-17.831,-v-5.827,v-19.51,(v-21.4)*2.6)
  return lerp(pad,y,smooth(0,11.67,d))
}

export function practiceFloor(x:number,z:number){
  if(x<108||x>132||z< -490||z> -450)return
  const [u,v]=practice.local(x,z),a=Math.abs(u-entrance)
  if(v<3.01||v>forecourt||Math.abs(u)>11.241)return
  if(v<start){
    if(Math.abs(u-centre)>windowHalf-.31||v<recess+.355)return null
    if(v>start-.297&&a>opening-.126)return null
    return pad+deck
  }
  if(v<end+.228){
    if(Math.abs(a-opening)<.281)return null
    if(a<opening&&v<end)return pad+landing(1+Math.floor((v-start)/tread))
  }
  if(Math.abs(u)>6.165&&v>10.855&&v<16.684)return null
  return pad+apron
}
