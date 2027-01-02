import { clamp, type V2 } from './math.ts'

// The entrance pin is between the two front columns. The actual sliding
// doors are set further back under the glazed canopy.
export const lobby={x:-44.383,z:6.302,width:15.487,glass:.227,apron:6.521,
  rise:.911,run:2.839,count:6,frontPier:6.057,backPier:5.897}
export const stairCore={x:23.381,z:29.442,w:5.93,d:7.735,h:19.738}
export const rearCol=.763,frontCol=5.877,stage=lobby.rise+.087
export const ramp={inside:-7.941,outside:-9.201,top:2.25,end:11.596}
export const rampHeight=(z:number)=>.087+lobby.rise*clamp((ramp.end-z)/(ramp.end-ramp.top))
export const lecture={x:-53.697,z:-11.704,r:29.484,angle:Math.PI/2,groups:6}
export const wingL=-34.792,wingR=5.733,wingB=-10.779
export const tower={x:12.193,z:7.131,w:16.719,deck:27.041,eave:31.379,rise:3.753}
export const fascia=5.879,towerBay=4.128

// Use the visible rectangular edges as walking boundaries. A grid of
// circular blockers spills into the narrow path in front of the tower.
export const courtHedges=[
  [4.038,10.145,16.734,22.171,.993],
  [14.93,20.342,16.137,40.486,1.029],
  [1.839,7.919,31.118,41.821,1.032],
]

export function arcPoint(a:number,r=lecture.r):V2 {
  return [lecture.x-r*Math.sin(a),lecture.z+r*Math.cos(a)]
}

export function emsWalls(mark:(p:V2[])=>void) {
  const plane=(l:number,r:number,b:number,f:number)=>mark([[l,b],[l,f],[r,f],[r,b]])
  for(const [l,r,b,f] of courtHedges)plane(l,r,b,f)
  const left=stairCore.x-stairCore.w/2-.244
  const front=stairCore.z+stairCore.d/2+.244,back=stairCore.z-stairCore.d/2-.244
  // The rear foundation follows the changes in direction of all three
  // smaller hipped towers. At the front, step round the square stairwell.
  mark([[lecture.x,lecture.z],[-75.31,-11.704],[-75.31,-23.223],[-81.8,-23.223],
    [-81.8,-29.95],[-75.31,-29.95],[-75.31,-39.214],[-35.897,-39.214],[-35.897,-48.72],
    [-17.388,-48.72],[-17.388,-42.032],[-5.832,-42.032],[-5.832,-49.215],[36.895,-49.215],
    [36.895,-41.61],[40.836,-41.61],[40.836,-45.659],[60.424,-45.659],[60.424,-37.712],
    [68.341,-37.712],[68.341,-30.026],[76.279,-30.026],[76.279,-10.212],[70.44,-10.212],
    [70.44,-4.537],[81.173,-4.537],[81.173,20.556],[75.19,20.556],[75.19,43.574],
    [26.31,43.574],[26.31,front],[left,front],[left,back],[26.31,back],
    [26.31,11.231],[20.55,11.231],[20.55,15.623],[3.834,15.623],[3.834,8.145],
    [wingL,8.145],[wingL,lobby.z+lobby.glass],[lecture.x,lobby.z+lobby.glass]])
  mark([[lecture.x,lecture.z],...Array.from({length:41},(_,i)=>arcPoint(i*lecture.angle/40))])
  plane(lobby.x+lobby.width/2,wingL,lobby.z,lobby.z+lobby.glass+lobby.apron+lobby.run)
  plane(lobby.x-7.944,lobby.x-7.648,lobby.z+ramp.top,lobby.z+lobby.glass+lobby.apron+lobby.run)
  for(const s of [-1,1])for(const [x,z,b] of [[lobby.frontPier,frontCol,.511],[lobby.backPier,rearCol,.439]]){
    const u=lobby.x+s*x,v=lobby.z+z
    plane(u-b,u+b,v-b,v+b)
  }
}

export function emsFloor(u:number,v:number){
  if(v>0&&v<=ramp.top&&u>ramp.outside&&u<=-lobby.width/2)return stage
  if(u<ramp.inside&&u>ramp.outside&&v>0&&v<ramp.end){
    if(v>ramp.top&&(u>ramp.inside-.177||u<ramp.outside+.203))return null
    return rampHeight(v)
  }
}
