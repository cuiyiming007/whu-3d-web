import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// Floor at the top of the garden. The two long flights line up with
// the two paths from No. 1. A shorter flight enters the portico.
export const arms8=[{x:-31.209,w:17.443},{x:32.861,w:17.806}]
export const left8=arms8[0].x+arms8[0].w/2,right8=arms8[1].x-arms8[1].w/2,depth8=20.371
export const north8=14.651,south8=-40.167,edge8=13.004,hall8=3.179,pier8=3.341
export const height8=.697,steps8=5,toe8=4.598,going8=(toe8-hall8)/steps8
export const garden8=9.392,lower8=14.284,slope8=2.512,flights8=16
export const tread8=(lower8-garden8)/flights8,stop8=15.194,stair8=9.407

export function gradeEight(x:number,z:number,level:number,y:number){
  const d=Math.max(Math.abs(x)-39.144,z-19.231,-38.293-z)
  const deck=smooth(7.354,13.806,z)
  const h=level-.173-deck*slope8
  return lerp(h,y,smooth(0,7.324,d))
}

export function barriersEight(add:Rectangle){
  for(const {x,w} of arms8)add(x-w/2,x+w/2,south8,north8)
  add(left8,right8,-depth8,0)
  add(-stair8,stair8,garden8-.697,lower8-.071)
  for(const s of [-1,1]){
    const x=s*pier8
    add(x-.358,x+.358,hall8-.671,hall8)
    add(s*3.201-.211,s*3.201+.211,hall8,toe8)
    add(s*11.792-8.41,s*11.792+8.41,0,5.236)
    add(s*stop8-.156,s*stop8+.156,garden8,lower8)
    add(s*stair8-.116,s*stair8+.116,garden8,lower8)
    add(s*18.116-2.812,s*18.116+2.812,garden8-.08,garden8+.143)
  }
}

export function floorEight(x:number,z:number){
  const a=Math.abs(x)
  if(x<left8||x>right8||z<0||z>=lower8)return
  if(z<hall8&&a<3.307)return height8
  if(z<toe8&&a<3.033)return height8*(steps8-Math.floor((z-hall8)/going8))/steps8
  if(z<garden8)return 0
  if(a>stair8&&a<stop8)return -slope8*Math.floor((z-garden8)/tread8)/flights8
}
