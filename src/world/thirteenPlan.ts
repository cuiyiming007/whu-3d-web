import { lerp } from './math.ts'

// No. 13. Both wings are set back from the little parapeted gable.
// The east and west photos also show a narrow pier beyond each side arch.
export const half=4.797,front=5.36,projection=2.465,wall=front-projection
export const span=5.858,pier=.952,toe=.728,heel=.257
export const edge=span*.5,post=.71,postCentre=edge+post*.5-.031
// The band above the arch is symmetrical. Below it the wider western
// pier accommodates the metal plaque, shifting the clear opening east.
export const left=1.874,right=.952,clear=span-left-right,inset=(left-right)/2
export const lowPier=(s:number)=>s<0?left:right
export const level=.326,under=2.948,first=3.093,belt=3.986
export const upper=5.919,second=6.218,high=7.244,head=8.646
export const postZ=front-.152,sign={x:-postCentre-.118,z:front+.687}
export const approach={x:6.382,z:1.776}
export const fore={half:5.881,near:2.239,far:7.717}
export const west={side:-6.312,corner:-1.106,back:-4.584,end:-6.306,low:2.132,steps:6}

export function ground13(x:number,z:number){
  const {side,corner,back,end,low,steps}=west
  if(x>=side&&x<=-half&&z<=corner&&z>end){
    const n=Math.floor(Math.max(0,back-z)*steps/(back-end))
    return lerp(first,low,n/steps)
  }
  const u=Math.abs(x)
  if(u>fore.half||z<fore.near||z>fore.far)return
  if(u<edge&&z>wall&&z<front)return level
  if(Math.abs(x-inset)<clear*.5+.018&&z>=front&&z<=front+.309)return .204
  return .081
}
