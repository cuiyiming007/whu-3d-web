import { lerp, smooth } from './math.ts'

// No. 8. The dark square piers on the terraces are narrower than the
// western springing of the entrance below. All z distances run downhill.
export const half=4.282,front=6.176,projection=2.658,wall=front-projection
export const span=6.012,cx=half-span/2,left=1.967,right=.941,pier=.987
export const toe=.846,heel=.296,inset=(left-right)/2,opening=span-left-right
export const sill=.128,under=2.946,first=3.081,belt=3.998,upper=6.007,top=6.25,high=7.247
export const doorZ=-front+4.041
export const side={west:-8.407,x:-7.376,turn:doorZ-1.006,edge:doorZ+1.006,
  steps:8,back:-5.536,foot:-8.261,low:2.047}
export const yard={half:5.143,top:.061,start:2.787,end:8.643,low:-1.77,
  x:-3.213,w:2.408,steps:10,foot:11.499}

export function terrace8(z:number){
  return 2.29*smooth(3.074,-10.018,z)-1.647*smooth(2.872,10.261,z)
}
export function floor8(x:number,z:number){
  const s=side
  if(x>=s.west&&x<-half&&z>=s.turn&&z<=s.edge)return first
  if(x>=s.west&&x<=2*s.x-s.west&&z<s.turn&&z>s.foot){
    const n=Math.floor(Math.max(0,s.back-z)*s.steps/(s.back-s.foot))
    return lerp(first,s.low,n/s.steps)
  }
  const y=yard
  if(Math.abs(x)>y.half||z<y.start||z>y.foot)return
  if(z>y.end){
    if(Math.abs(x-y.x)>y.w/2)return
    const n=Math.floor((z-y.end)*y.steps/(y.foot-y.end))
    return lerp(y.top,y.low,n/y.steps)
  }
  return Math.abs(x-cx)<span/2&&z>=wall&&z<=front?sill:y.top
}

export function walls8(box:(x:number,z:number,w:number,d:number)=>void){
  for(const k of [-1,1]){
    const t=k<0?left:right
    box(cx+k*(span-t)/2,front-toe/2,t,toe)
    box(cx+k*(span-pier)/2,wall+heel/2,pier,heel)
  }
  box(4.377,front+.362,.652,.612)
  box(cx-span/2+.522,front+.302,1.117,.408)
  const s=side,east=2*s.x-s.west
  box(s.west+.029,(s.foot+s.edge)/2,.062,s.edge-s.foot)
  box((s.west-half)/2,s.edge-.032,-half-s.west,.062)
  box((east-half)/2,s.turn+.032,-half-east,.062)
  box(east-.029,(s.foot+s.turn)/2,.062,s.turn-s.foot)
  const {half:a,end,x,w,start}=yard
  for(const k of [-1,1]){
    const outer=k*a,inner=x+k*w/2
    box((outer+inner)/2,end-.142,Math.abs(outer-inner),.286)
    box(k*(a-.102),(end+start)/2,.204,end-start)
  }
}
