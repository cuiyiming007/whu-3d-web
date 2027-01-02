import { nurseryBlocks } from './nurseryPlan.ts'
import { clamp, Frame, lerp, smooth } from './math.ts'

export const primaryHall='103747780',primaryGate='103747786'
export const primaryWing='1472505849',primaryAnnex='103747782'
export const secondSchool='103948550'
export const schools:Record<string,{floors:number,pitch:number,wall:number,cap:number}>={
  ...nurseryBlocks,
  [primaryHall]: {floors:4,pitch:4.054,wall:0xc6cecd,cap:0xa7a39a},
  [primaryGate]: {floors:4,pitch:4.031,wall:0xdbd8cc,cap:0xada99d},
  [primaryWing]: {floors:4,pitch:4.054,wall:0xb9c9cb,cap:0xa85f46},
  [primaryAnnex]:{floors:2,pitch:3.493,wall:0xd8d9cd,cap:0xd0ccbe},
  [secondSchool]:{floors:4,pitch:3.714,wall:0xe3e2d8,cap:0x9c9b91},
}

// Court-facing edge of the arch, independent of the angle of the newer
// school gate on 八一路. The opposite face is very slightly out of square.
export const front=new Frame(-374.32028,872.12989,-.59599867)
export const field=new Frame(...front.world(-88.826,-21.087),front.yaw)
export const fieldLevel=4.285
export const entryLevel=5.526
export const arch=new Frame(-345.5,827.65,-2.12724232935979)
export const inner=(x:number)=>-6.64405-x*.002493
export const passage=3.041,threshold=11.563
export const tread=.407,riser=.158,steps=16,landing=.956
export const end=landing+tread*steps
export const court=new Frame(-366.25,813.85,Math.atan2(-15.7,23.1))
export const courtBase=threshold-(steps+1)*riser
export const stairWidth=(n:number)=>9.65+.147*n
export function nearSchool(x:number,z:number){
  return Math.abs(x-arch.x)<59&&Math.abs(z-arch.z)<47
}

// The red tiled schoolhouse meets the court at grade. The newer arch
// on the opposite side stands at the top of the broad flight.
export function gradePrimary(x:number,z:number,y:number){
  if(Math.abs(x-field.x)<76&&Math.abs(z-field.z)<68){
    const [a,b]=field.local(x,z)
    const boundary=Math.max(Math.abs(a)-45.898,Math.abs(b)-26.312)
    y=lerp(fieldLevel,y,smooth(0,9.627,boundary))
  }
  if(Math.abs(x-front.x)<25&&Math.abs(z-front.z)<25){
    const [a,b]=front.local(x,z)
    const edge=Math.max(Math.abs(a)-13.917,Math.abs(b-5)-7.115)
    y=lerp(entryLevel-.118,y,smooth(0,7.101,edge))
  }
  if(!nearSchool(x,z))return y
  const [u,v]=arch.local(x,z)
  const high=Math.max(Math.abs(u-.57)-7.895,v+4.038,-v-18.225)
  const low=Math.max(-u-7.349,u-11.474,2.131-v,v-28.93)
  const top=lerp(threshold-.083,y,smooth(0,6.5,high))
  const [a,b]=court.local(x,z)
  const surface=Math.max(Math.abs(a)-13.264,Math.abs(b)-19.995)
  const level=lerp(courtBase,top,Math.min(smooth(0,5.3,low),smooth(0,4.3,surface)))
  const [l,n]=field.local(x,z)
  if(l<33||l>61)return level
  // Do not let the uphill court push a diagonal ridge out through the
  // windowless plinth on the end facing the playing field.
  const retaining=smooth(-6.7,-13.04,n)
  return lerp(top,level,lerp(smooth(50.12,59.224,l),smooth(32,43,l),retaining))
}

export const upper=9.002
export const crossing={x:44.367,r:54.445,n:-30.227,s:-16.517,depth:.343,count:27,z:-20.544,half:2.54}
export function primaryFloor(x:number,z:number,ground:number){
  const [l,n]=field.local(x,z),flight=crossing
  if(l>=flight.x&&l<flight.r&&n>=flight.n&&n<=flight.s)return upper
  if(l>=flight.x&&l<47.318&&n>flight.s&&n< -8.647)return upper
  if(l<flight.x&&l>flight.x-1.501&&n>=flight.n&&n< -8.647&&Math.abs(n-flight.z)>flight.half)return null
  const t=Math.ceil((flight.x-l)/flight.depth)
  if(t>0&&t<=flight.count&&Math.abs(n-flight.z)<flight.half)return upper-t*((upper-fieldLevel-.165)/flight.count)
  const [u,v]=arch.local(x,z)
  const [a,b]=court.local(x,z)
  if(Math.abs(a)<=8.255&&Math.abs(b)<=15.09){
    if(Math.hypot(a,Math.abs(b)-14.768)<.435)return null
    return courtBase+.128
  }
  const w=Math.abs(u)
  if(v<inner(u)-.338||v>end+.3||w>6.5)return
  if(v<=.345){
    if(w>passage-.369)return null
    return threshold
  }
  const i=clamp(Math.ceil((v-landing)/tread),0,steps)
  if(w<=stairWidth(i)/2&&v<=end)return Math.max(ground+.015,threshold-riser*i)
}

// The school entrance, with a folding gate above the street stairs.
export function gateApron(x:number,z:number){
  if(Math.abs(x-front.x)>17||Math.abs(z-front.z)>17)return
  const [u,v]=front.local(x,z)
  if(v<.019||Math.abs(u)>9.625||v>6.93)return
  if(v<5.021||Math.abs(u-1.888)<2.616)return null
  return entryLevel+.155*(6-Math.min(6,Math.ceil((v-5.021)/.318)))
}
