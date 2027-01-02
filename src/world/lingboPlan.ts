import { clamp, distToSegment, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'

// Local u runs along the long crosswalk. Negative v points out into East Lake.
// Origin is the junction of the central access and the inner crosswalk.
export const PIER=new Frame(809,-221.6,-.537)
export const EAST_LAKE=-.18, DECK=.89, PROMENADE=2.42
export function onPier(u:number,y:number,v:number):V3 {
  const [x,z]=PIER.world(u,v)
  return [x,y,z]
}

// Viewed from East Lake. The pedestrian entrance runs through the gatehouse
// at the right, on the axis of the western zebra crossing.
export const LAKE_GATE=new Frame(...PIER.world(-66.54,56.2),PIER.yaw+Math.PI+.067)
export const gateGrade=PROMENADE+.045
export function atLakeGate(u:number,y:number,v:number):V3 {
  const [x,z]=LAKE_GATE.world(u,v)
  return [x,y+gateGrade,z]
}
// The tiled passage is level under the flat roof. Beyond the guard room it
// slopes down to the mapped path, which is lower than the built-up bank.
export function passageHeight(v:number) {
  return -Math.max(0,-6.23-v)*.084
}
export function forecourtHeight(v:number) {
  return -.019-Math.max(0,-v-.71)*.038
}
export function gateCourt(x:number,z:number) {
  if(Math.abs(x-LAKE_GATE.x)>34||Math.abs(z-LAKE_GATE.z)>25)return
  const [u,v]=LAKE_GATE.local(x,z)
  if(v< -11.28||v>6.92||u< -29||u>22)return
  if((u< -6.37||u>5.82)&&Math.abs(v)<(u< -6.37&&u> -15.8?.66:.43))return null
  if(u>=-6.37&&u<=5.82){
    if(v>=-1.02&&v<.89&&u<2.07)return null
    if(u>=-.42&&v>=-6.95&&v<.59&&(u<2.07||u>3.421))return null
  }
  if(u>=1.705&&u<=3.766)return gateGrade+passageHeight(v)
  if(u>=-8.085&&u<1.705&&v>=-9.38)return gateGrade+forecourtHeight(v)
}

export const stairs=[
  {u:-71.48,half:2.57,foot:29.22,top:33.44},
  {u:.28,half:3.46,foot:27.2,top:30.46},
]
export const stepCount=9

// Transverse sections through the embankment. Each row locates the waterside
// edge of the lower walk, the step up to Shuxiang Path and Donghu South Road.
// The lower walkway widens at the western stairs and narrows to the east.
export const bank: [number,number,number,number][]=[
  [-145,23,29.5,39.55],[-114,24.7,32.3,42.8],[-94.3,25.65,32.5,43.7],
  [-83.65,25.93,32.6,43.92],[-74.05,25.43,33.44,44.22],[-68.91,25.18,33.44,44.3],
  [-54,24.6,32.35,43.91],[-39.9,23.85,31.7,43.63],[-3.18,23.84,30.46,42.9],
  [3.74,23.84,30.46,42.68],[13,24.51,30.95,42.94],[24,25.15,31.88,43.37],
  [35.65,26.78,33.12,43.96],[47,28.46,35.01,45.05],[64,32.15,38.04,46.49],
  [82.05,36.19,41.55,48.53],[96.7,39.47,44.63,51.69],[118,45.7,50.76,58.45],
  [145,53.59,59.23,66.8],
]
export const span=145
export const approachEnd=181
export function bankAt(u:number) {
  let i=0
  while(i<bank.length-2&&bank[i+1][0]<u)i++
  const a=bank[i],b=bank[i+1],t=clamp((u-a[0])/(b[0]-a[0]))
  return {edge:lerp(a[1],b[1],t),wall:lerp(a[2],b[2],t),road:lerp(a[3],b[3],t)}
}

/** The greenway continues beyond the swimming area. Lower it gradually
 * to the existing terrain at both ends of the road. */
export function bankApproach(u:number) {
  const dx=Math.abs(u)-span,t=clamp(dx/(approachEnd-span))
  const road=u<0?39.55-.187*dx:66.8+.34*dx
  return {
    road, y:lerp(PROMENADE,1.58,smooth(0,1,t)),
    wall:road-lerp(u<0?10.05:7.57,8.84,t),rear:road+lerp(12,6.25,t),
  }
}

export const nearLingbo=(x:number,z:number)=>x>611&&x<998&&z> -361&&z< -31

/** Cut away the old, coarsely sampled beach below the two hard terrace
 * levels. Only mesh samples are edited, preserving the woodland seed. */
export function gradeBank(x:number,z:number,height:number) {
  if(!nearLingbo(x,z))return height
  const [u,v]=PIER.local(x,z)
  if(Math.abs(u)>207||v<0)return height
  if(Math.abs(u)>span){
    const {road,y}=bankApproach(u)
    const d=v-road
    const lift=smooth(156,173,Math.abs(u))*12
    const ground=lerp(-2.8,y-.15,smooth(-11-lift,-5-lift,d))
    return lerp(height,ground,(1-smooth(190,206,Math.abs(u)))*(1-smooth(14,24,d)))
  }
  const {road}=bankAt(u)
  const d=v-road
  const ground=lerp(-3,PROMENADE-.18,smooth(-7,-2,d))
  return lerp(height,ground,1-smooth(21,30,d))
}

function overDeck(rings:V2[][],x:number,z:number) {
  if(!inside(rings[0],x,z))return false
  for(const ring of rings){
    if(ring!==rings[0]&&inside(ring,x,z))return false
    for(let i=0;i<ring.length;i++)
      if(distToSegment(x,z,ring[i],ring[(i+1)%ring.length])<.15)return false
  }
  return true
}

// Project the intended step onto the *mapped* edge. The long paths differ
// from a true rectangle by a few centimetres, enough to snag an axis slide.
export function slideOnPier(rings:V2[][],x:number,z:number,dx:number,dz:number):V2|undefined {
  let closest=.35,tangent:V2|undefined
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    const distance=distToSegment(x,z,a,b)
    if(distance>=closest)continue
    closest=distance
    const u=b[0]-a[0],v=b[1]-a[1]
    const dot=(dx*u+dz*v)/(u*u+v*v)
    tangent=[u*dot,v*dot]
  }
  return tangent
}

/** null blocks movement, undefined delegates to the normal campus mesh.
 * Bridges must be resolved before East Lake's otherwise solid water mask. */
export function lingboFloor(rings:V2[][],x:number,z:number) {
  const [u,v]=PIER.local(x,z)
  if(Math.abs(u)>span){
    if(Math.abs(u)>approachEnd)return
    const {y,wall,rear}=bankApproach(u)
    if(v>rear)return
    return v<wall+.19?null:y
  }
  const {edge,wall,road}=bankAt(u)
  if(v>road+12)return
  if(v<edge+.13){
    // Keep the three joints open across the edge inset and the small
    // rounding differences between the mapped abutments and the quay.
    if(v>edge-.55&&(
      Math.abs(u+83.6)<.58||Math.abs(u-.2)<1.39||Math.abs(u-82)<.78))return DECK
    return v>=-37&&Math.abs(u)<85&&overDeck(rings,x,z)?DECK:null
  }
  for(const a of stairs)if(Math.abs(u-a.u)<a.half-.18&&v>=a.foot&&v<=a.top+.21)
    return lerp(DECK,PROMENADE,clamp((v-a.foot)/(a.top-a.foot)))
  if(Math.abs(v-wall)<.2)return null
  return v<wall?DECK:PROMENADE
}
