import { clamp, Frame, type V2 } from './math.ts'

// Both the concert hall and the entrance to the research building face
// east. The upper court between them is one level above the lakeside road.
export const studyDoor={x:-11.739,z:-3.02,glass:.118,width:5.191,run:1.125,rise:.069}
export const music=new Frame(66.856,13.963,Math.PI/2)
export const ground=.087,flight=8,step=.169,rise=2*flight*step,podium=rise+ground
// There are nine individual risers either side of the wide landing in
// the centre. The flanking seats have their own four rows on each side
// of this landing. The side stairs are not part of the seating.
export const hallFlight=9,hallSteps=2*hallFlight,hallStep=rise/hallSteps
export const tread=.314,mid=1.237,landing=4.634,foot=landing+hallSteps*tread+mid
export const towerL=12.811,towerR=16.781,front=2.412
export const towerHeight=18.614,towerEnd=-10.037
export const musicEnd=22.366,mainN=-19.65,mainS=13.61,studyTop=18.872
export const classrooms={l:11.119,r:55.039,b:-28.884,f:-13.418,roof:17.489}
export const annex={l:55.039,r:69.012,b:-28.876,f:-13.199,roof:13.27}
export const stepsAtLake={x:1.226,left:-2.731,right:5.164,z:16.242,depth:5.814}
export const slope={left:5.126,right:9.466,top:-22.136,bottom:-29.736}
export const balcony={left:29.406,right:56.342,inner:26.38,outer:29.624,cols:8,pier:.796,end:59.873}
export const canopy=[-15.133,-11.967,-8.801,-5.635],canopyFront=3.664,canopyDepth=.829
export const hallPillars=[-9.647,-5.708,-1.769,2.17,6.109,10.048],pilasterDepth=.529,pilasterWidth=.859
export const porticoBack=-4.113,porticoEdge=-15.133
export const studyCols=[-9.755,-7.671,-4.109,4.109,7.671,9.755]
export const wingCols=[-27.672,-25.341,-18.101,-15.351]

export const rearExit={x:55.025,z:classrooms.b,w:3.173,landing:1.181,run:4.806}
export const lightSlot={l:24.931,r:57.939,b:-13.41,f:-10.973}
export const terraces=[
  [studyDoor.x,10.127,slope.top,stepsAtLake.z],
  [10.127,classrooms.l,slope.top,classrooms.f],
  [10.127,20.727,classrooms.f,19.941],
  [20.727,musicEnd,classrooms.f,23.41],
  [musicEnd,lightSlot.l,lightSlot.b,-2.788],
  [lightSlot.l,lightSlot.r,lightSlot.f,-2.788],
  [lightSlot.r,music.x+front,lightSlot.b,-2.788],
  [-17.615,studyDoor.x,mainS,stepsAtLake.z],
] as const

// Left and right edges wander in and out with the ashlar blocks. The
// wooden seats sit within the blocks, not across the walking route.
export const leftEdges=[-3.841,-4.186,-3.474,-3.944,-4.467,-5.409,-4.634,-6.371]
export const rightEdges=[8.006,7.517,6.927,7.536,8.262,7.987,8.282,10.344]
export const limits=[-16.133,towerL] as const
export const stepZ=(i:number)=>landing+tread*i+(i>hallFlight?mid:0)
export const seatZ=(j:number)=>stepZ(hallSteps*j/leftEdges.length)

export function frontStairIndex(v:number){
  if(v<landing||v>=foot)return
  let i=0
  while(i+1<hallSteps&&stepZ(i+1)<=v)i++
  let row=0
  while(row+1<leftEdges.length&&seatZ(row+1)<=v)row++
  return {i,row}
}

export function hubinWalls(mark:(p:V2[])=>void){
  const rect=(l:number,r:number,b:number,f:number,frame?:Frame)=>{
    const p:V2[]=[[l,b],[l,f],[r,f],[r,b]]
    mark(frame?p.map(a=>frame.world(...a)):p)
  }
  const a=classrooms,b=annex
  rect(-67.417,studyDoor.x+studyDoor.glass,-29.803,mainS)
  rect(-71.059,-56.038,-22.36,9.83)
  rect(-62.165,-47.077,9.831,17.309)
  rect(-47.091,-17.536,9.831,21.71)
  for(const u of [studyCols[0],studyCols[5]]){
    const l=u>0?u: -16.574,r=u<0?u:16.574
    rect(studyDoor.x,studyDoor.x+.755,studyDoor.z-r,studyDoor.z-l)
  }
  rect(studyDoor.x+.746,studyDoor.x+2.713,studyDoor.z-16.527,studyDoor.z-12.447)
  for(const u of studyCols.slice(1,-1))
    rect(studyDoor.x,studyDoor.x+.754,studyDoor.z-u-.298,studyDoor.z-u+.298)
  rect(a.l,a.r,a.b,a.f)
  rect(rearExit.x-1.127,rearExit.x+1.127,rearExit.z-.218,rearExit.z+.016)
  rect(lightSlot.l,lightSlot.r,lightSlot.b,lightSlot.f)
  rect(b.l,b.r,b.b,b.f)
  for(const z of wingCols)rect(b.r,b.r+1.955,z-.302,z+.302)
  rect(musicEnd,music.x+.059,-2.85,balcony.inner)
  rect(22.284,balcony.left,balcony.inner-.55,balcony.outer)
  rect(balcony.end,music.x+porticoBack,balcony.inner-.55,balcony.outer)
  rect(-12.416,-11.776,porticoBack,0,music)
  rect(porticoEdge-.403,porticoEdge+.403,0,canopyFront,music)
  // The upper balcony carries its own columns on a continuous beam.
  // Below it only the two notice boards project into the walking area.
  for(const i of [0,3]){
    const x=balcony.left+(i+.5)*(balcony.right-balcony.left)/(balcony.cols-1)
    rect(x-1.791,x+1.791,balcony.outer,balcony.outer+.197)
  }
  for(const u of hallPillars)rect(u-pilasterWidth/2,u+pilasterWidth/2,0,pilasterDepth,music)
  for(const u of canopy)rect(u-.403,u+.403,canopyFront-canopyDepth,canopyFront,music)
  rect(-12.416,hallPillars[0]+pilasterWidth/2,0,1.676,music)
  rect(towerL,towerR,towerEnd,front,music)
}

export function hubinFloor(x:number,z:number){
  const [u,v]=music.local(x,z)
  if(x>=balcony.left&&x<=balcony.end&&z>=balcony.inner&&z<=balcony.outer)return .107
  if(u>=limits[0]&&u<towerL&&v>0&&v<=foot){
    const on=frontStairIndex(v)
    if(!on)return v<landing?podium:ground
    const {i,row}=on
    if(u<leftEdges[row]+.174||u>rightEdges[row]-.174)return null
    return podium-hallStep*i
  }
  if(u>=porticoEdge&&u< -12.416&&v>=porticoBack&&v<=0)return podium
  if(u>=towerR&&u<=23.182&&v>=front&&v<=foot){
    if(u<towerR+1.341)return null
    return podium-step*clamp(Math.floor((v-front)*16/(foot-front)),0,15)
  }
  const exit=rearExit
  if(Math.abs(x-exit.x)<=exit.w*.5&&z<exit.z&&z>=exit.z-exit.landing-exit.run){
    if(Math.abs(x-exit.x)>exit.w*.5-.165)return null
    return podium-step*clamp(Math.floor((exit.z-z-exit.landing)*16/exit.run),0,15)
  }
  const s=stepsAtLake
  if(x>=s.left&&x<=s.right&&z>=s.z&&z<=s.z+s.depth){
    return podium-step*clamp(Math.floor((z-s.z)*16/s.depth),0,15)
  }
  if(x>slope.left&&x<slope.right&&z<=slope.top&&z>=slope.bottom)
    return podium-step*clamp(Math.floor((slope.top-z)*16/(slope.top-slope.bottom)),0,15)
  const g=studyDoor
  if(Math.abs(z-g.z)<g.width/2&&x>=g.x&&x<g.x+g.glass+g.run)
    return podium+g.rise
  if(terraces.some(([l,r,b,f])=>l<=x&&x<=r&&b<=z&&z<=f))return podium
  if(x>annex.r&&x<annex.r+5.629&&z>-28.419&&z< -14.848)
    return podium-step*(2+clamp(Math.floor((x-annex.r-2.143)*14/3.486),0,13))
}
