import { clamp, Frame, lerp, smooth } from './math.ts'

export const fifthDoor={back:10.12,top:15.653,foot:18.385,base:.082,h:1.35,l:-5.521,r:6.931,count:8}
export const fifthPost={x:4.95,w:.807,front:14.89,rear:10.604,backX:4.521}
export const fifthParking={left:-21.27,right:43.4,z:25.55,gap:3.85}
// The mapped path (1442863283) ends against a high bank. Both oblique
// views put the flat span at the second complete storey above the lobby.
// Only the upper run is clear. Repeat its pitch below the landing.
export const fifthBridge=new Frame(-53.84,-.073,-Math.PI/2-.0814)
export const bridgeWidth=5.964,bridgeDoor=fifthDoor.h+2*4.166
export const bridgeBank=bridgeDoor-4.145,bridgeFoot=14.786
const mid=bridgeDoor-2.153
export const bridgeStages=[
  [0,5.687,bridgeDoor,bridgeDoor,0],
  [5.687,9.662,bridgeDoor,mid,13],
  [9.662,11.107,mid,mid,0],
  [11.107,bridgeFoot,mid,bridgeBank,12],
]

export function gradeFifth(u:number,v:number,y:number) {
  // The garden strip below the bridge and the path on the west bank are
  // on different levels. Carry the bank past the last row of terrain cells.
  if(u> -56||u< -96||Math.abs(v)>25)return y
  const [x,z]=fifthBridge.local(u,v)
  const rise=smooth(3.7,10.562,z)*(1-smooth(22,40,z))
  const edge=1-smooth(7.63,18.4,Math.abs(x))
  return lerp(y,bridgeBank-.086,rise*edge)
}

export const fifthSides=[-41.219,41.219]
export const sideStep={door:10.846,top:11.906,foot:14.802,half:1.692}
// A level return runs between the west flowerbed and the first column.
export const westRamp={foot:-21.344,stop:-7.392,inner:20.469,outer:22.226}
export const rampRise=(u:number)=>lerp(fifthDoor.base,fifthDoor.h,
  clamp((u-westRamp.foot)/(westRamp.stop-westRamp.foot)))

export const fanCenter={x:.557,z:26.94}
export const fanBeds=[-1,1].flatMap(s=>[.826,1.347].map(a=>
  new Frame(fanCenter.x+s*22.203*Math.sin(a),fanCenter.z+22.203*Math.cos(a),s*a)))

export const fifthHedges=[
  [-53.39,-43.377,15.732,2],[-39.072,-7.657,19.974,4],
  [7.437,39.132,19.425,4],[43.411,53.344,19.31,2],
]

export function fifthWalls(mark:(left:number,right:number,back:number,front:number)=>void) {
  const {l,r,back,top,foot}=fifthDoor,{stop,inner,outer,foot:base}=westRamp
  mark(-53.98,53.998,-10.86,back)
  mark(-8.86,11.23,-42.58,-10.86)
  const {left,right,z,gap}=fifthParking
  mark(left,-gap,z-.934,z+.934)
  mark(gap,right,z-.934,z+.934)
  for(const s of [-1,1]){
    const {x,w,front,rear,backX}=fifthPost
    for(const [u,v] of [[x,front],[backX,rear]])
      mark(s*u-w/2,s*u+w/2,v-w/2,v+w/2)
    mark(s*7.188,s*12.358,back,11.637)
    mark(s*6.991,s*7.188,back,11.213)
  }
  for(const x of fifthSides){
    const {half,door,foot}=sideStep
    for(const s of [-1,1])mark(x+half*s,x+(half+.345)*s,back,foot)
    mark(x-half,x+half,back,door)
  }
  for(const [a,b,v] of fifthHedges)mark(a,b,back,v)
  mark(r,r+.439,back,foot)
  mark(stop-.305,stop+.083,back,inner)
  mark(stop,7.19,back,10.279)
  mark(base,stop,inner-.105,inner+.105)
  mark(base,l,outer-.107,outer+.091)
  mark(l-.104,l+.111,top,outer)
}

export function fifthFloor(x:number,z:number) {
  const {back,top,l,r,h,foot,base}=fifthDoor
  if(x<-53.54&&Math.abs(z)<4.565) {
    const [u,v]=fifthBridge.local(x,z)
    if(Math.abs(u)<bridgeWidth/2)for(const [a,b,y,h] of bridgeStages)
      if(v>=a&&v<=b)return lerp(y,h,(v-a)/(b-a))
  }
  if(z<back||z>westRamp.outer)return
  if(x>=l&&x<=r&&z<=foot)return lerp(h,base,clamp((z-top)/(foot-top)))
  if(x>=westRamp.stop&&x<l)return h
  if(x>=westRamp.foot&&x<westRamp.stop&&z>=westRamp.inner)return rampRise(x)
  if(z<=sideStep.foot&&fifthSides.some(u=>Math.abs(u-x)<sideStep.half))
    return lerp(h,base,clamp((z-sideStep.top)/(sideStep.foot-sideStep.top)))
}
