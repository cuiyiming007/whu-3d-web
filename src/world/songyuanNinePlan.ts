import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// The three paths from the first teaching building, Songyuan North Road
// and the turbine court use the same axes as No. 1. The west door is
// nearly a storey above the lawn, with a landing between two flights.
export const level9=1.873,west=74.727,east=91.846,north=-105.584,bend=-55.432
export const back=-100.239,face=-84.022,returnX=163.439,edge=175.883
export const side=-67.612,south=-50.324,short=127.016,spur=133.856,stub=117.553
export const gate9=-91.265,main9=152.026,lane9=90.937
export const rotor9=143.645,axis9=-62.843
export type Porch={
  axis:number,wall:number,base:number,rise:number,count:number,tread:number,
  depth:number,half:number,upper:number,landing:number,spread:number,width:number,
  height:number,cap:number,posts:number[],west?:boolean
}
export const lawnGate:Porch={
  axis:gate9,wall:west,base:0,rise:3.218,count:21,tread:.304,depth:4.181,half:6.484,
  upper:15,landing:1.045,spread:1.039,width:13.685,height:3.841,cap:1.96,posts:[-5.805,-1.91,1.91,5.805],west:true
}
export const southGate:Porch={
  axis:lane9,wall:south,base:1.196,rise:1.836,count:12,tread:.316,depth:3.984,half:4.344,
  upper:12,landing:0,spread:0,width:9.635,height:3.221,cap:1.027,posts:[-3.892,0,3.892]
}
export const courtGate:Porch={
  axis:main9,wall:face,base:0,rise:1.51,count:10,tread:.304,depth:3.107,half:4.891,
  upper:10,landing:0,spread:0,width:9.124,height:3.227,cap:1.288,posts:[-3.667,-1.379,1.379,3.667]
}
export const entrances=[lawnGate,southGate,courtGate]
export const toe=(g:Porch)=>g.depth+g.count*g.tread+g.landing
export const landing9=lawnGate.depth+lawnGate.upper*lawnGate.tread

export function gradeNine(u:number,v:number,y:number){
  const d=Math.max(57-u,u-171,-106-v,v+40)
  const bank=smooth(-68.852,-49.883,v)*smooth(68,78,u)*smooth(140,125,u)
  const pad=level9-.102+bank*southGate.base
  return lerp(pad,y,smooth(0,8.397,d))
}

export function barriersNine(add:Rectangle){
  add(west,east,north,bend)
  add(east,edge,back,face)
  add(returnX,edge,face,-76.37)
  add(85.024,short,side,south)
  add(stub,spur,-78.362,-59.77)
  add(157.879,returnX,face,face+3.871)
  add(rotor9-1.502,rotor9+1.481,axis9-8.431,axis9+8.438)
  add(rotor9+1.752,rotor9+2.738,axis9-1.223,axis9+1.201)
  for(const g of entrances){
    const mark:Rectangle=(l,r,a,b)=>g.west?add(g.wall-b,g.wall-a,g.axis+l,g.axis+r):
      add(g.axis+l,g.axis+r,g.wall+a,g.wall+b)
    for(const x of g.posts)mark(x-.262,x+.262,0,.798)
    for(const sign of [-1,1]){
      const x=g.half*sign
      mark(x-.133,x+.133,g.depth-.32,g.depth+g.upper*g.tread)
      if(g.west)mark(x-.559,x+.559,landing9-.044,landing9+1.048)
    }
  }
}

export function floorNine(u:number,v:number){
  for(const g of entrances){
    const x=Math.abs((g.west?v:u)-g.axis),z=g.west?g.wall-u:v-g.wall
    if(x>g.half+g.spread||z<0||z>toe(g)+.57)continue
    const a=g.depth+g.tread*g.upper
    if(x>g.half&&z<a)continue
    const run=(z<a?z:Math.max(a,z-g.landing))-g.depth
    const i=z>=a&&z<=a+g.landing?g.upper:Math.min(g.count,Math.max(0,Math.floor(run/g.tread)))
    return g.base+g.rise*(1-i/g.count)
  }
  if(v>=-81.182&&v<=-41.962&&u>140&&u<158)return 0
  if(u>=58&&u<=west&&Math.abs(v-gate9)<7.51)return 0
  if(v>=south&&v<=-40&&Math.abs(u-lane9)<5.186)return southGate.base
}
