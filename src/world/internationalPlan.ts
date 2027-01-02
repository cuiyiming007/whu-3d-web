import { clamp, type V2 } from './math.ts'

// The public entrance is on the long leg facing the courtyard. The red
// classroom sign faces the two approaches to the opposite leg of the L.
export const sieDoor={x:2.3975,z:-5.91,glass:.113,apron:1.89,width:16.394,run:.981,rise:.459}
export const blueAwning={width:16.118,lower:4.226,height:2.067,front:1.726}
export const schoolCorner={x:-20.478,z:27.08,inside:-25.068,back:20.491,
  pierW:1.241,pierD:1.384,side:1.119,inset:.468,apron:2.628,depth:1.153,rise:.602,
  edge:.674,returnRun:1.024,soffit:3.946,lip:.323}
export const teachingLevel=.087+schoolCorner.rise
export const slant:V2[]=[[25.273,-5.91],[42.276,13.818],[50.768,6.794],[40.291,-5.816],
  [43.453,-8.588],[30.005,-23.838],[25.273,-23.838]]
export const tower:V2[]=[[-45.089,25.69],[-41.146,25.69],[-41.146,30],[-32.675,30],
  [-32.675,16.962],[-45.089,16.962]]
export const wingWest=-41.178, rear=-23.838, top=16.518
export const classroomTop=16.858,raised=21.038

export function sieWalls(mark:(poly:V2[])=>void){
  const r=(l:number,x:number,b:number,z:number)=>mark([[l,b],[x,b],[x,z],[l,z]])
  const {inside,x,z,back,pierW,pierD}=schoolCorner
  r(wingWest,slant[0][0],rear,sieDoor.z)
  r(wingWest,x,sieDoor.z,back)
  r(wingWest,inside,back,z)
  r(x-pierW,x,z-pierD,z)
  mark(tower)
  mark(slant)
}

export function sieFloor(u:number,v:number){
  const g=sieDoor
  const landing=g.z+g.glass+g.apron
  if(Math.abs(u-g.x)<g.width*.5&&v>g.z&&v<landing+g.run){
    return .087+g.rise*(3-Math.floor(clamp((v-landing)/g.run)*3))/3
  }
  const {x,z,inside,back,rise,side,apron,depth,inset,pierD}=schoolCorner
  if(u<inside-.251||u>x+side-inset||v<back||v>z+apron+depth)return
  if(v<=z){
    if(u<=x-inset)return teachingLevel
    if(v>z-pierD)return
    return teachingLevel-rise*Math.floor(clamp((u-x+inset)/side)*4)/4
  }
  // The southern flight turns the corner beside the hydrant. Each
  // projecting tread wraps the exposed end of the landing in an L.
  const end=(u-x+schoolCorner.edge)/schoolCorner.returnRun
  if(end>=1)return
  return teachingLevel-rise*Math.floor(clamp(Math.max((v-z-apron)/depth,end))*4)/4
}
