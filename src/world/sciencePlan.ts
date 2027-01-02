import { domeOffset, frontEdges, terraceFloor, labCourt as q, northCourt as n, stairCourt, westBend as t } from './scienceTerrace.ts'
import { SCIENCE } from './terrain.ts'
import { type V3, clamp } from './math.ts'

// Local origin under the circular light, with Z towards the field. The
// first three halls and the two later laboratories have different depths.
export const science={
  offset:domeOffset,front:16.334,half:6.219,flank:16.37,cut:16.851,turret:16.799,round:3.693,
  first:26.673,last:60.022,wall:-5.387,side:5.343,
  rear:q.rear,rearFront:q.back,end:63.31,entry:[23.337,24.119],
  doorZ:-23.87,pavilion:9.424,ledge:8.65,dome:10,
}
const {offset,front,half,flank,cut,turret,round,first,last,wall,side,rear,rearFront,end,entry,doorZ,pavilion}=science
// On the south face the cheeks project as far as the top landing.
// Only two treads extend beyond the line of the inscribed brass plates.
export const hallEntry={
  projection:.489,jamb:1.202,end:3.781,tread:.367,rise:.156,level:stairCourt.high,
  widths:[3.964,3.185,2.396],
}
export const hallLanding=hallEntry.level+hallEntry.widths.length*hallEntry.rise
export const atScience=(x:number,y:number,z:number):V3=>{
  const [u,v]=SCIENCE.world(x,z+offset)
  return [u,SCIENCE.base+y,v]
}
export const onScience=(x:number,z:number)=>SCIENCE.world(x,z+offset)
export const canopy=[20.906,23.673,26.441]
export const porchAxis=1.219
// The seating stays on the walls, leaving an unobstructed line past
// the casements along both long elevations of each laboratory.
export const labFurniture=[
  [32.481,wall-.061,1.061,'ac'],[37.549,wall-.061,3.142,'wood'],[45.528,wall-.061,3.465,'wood'],
  [52.889,wall-.061,3.048,'wood'],[56.98,wall-.061,1.061,'ac'],[32.248,side+.096,2.524,'screen'],
  [36.602,side+.096,1.884,'wood'],[42.74,side+.096,3.742,'wood'],[51.277,side+.096,1.088,'ac'],
  [54.077,side+.096,3.224,'wood'],
] as const
export const gallery=[9.399,17.222,21.035]
export const galleryZ=[q.slotEdge,-13.896,-17.683,-23.86]
const [a,b,c]=gallery,[f,g,h,j]=galleryZ

export function northFloor(x:number,z:number){
  const {high}=stairCourt
  if(x<n.half+.248&&z<=n.top){
    if(x>n.half-.259)return null
    // Use the mid-tread height of the smooth camera ramp. The raised
    // nosings project 34 mm past the risers on the two north flights.
    if(z>n.break)return high+(n.middle-high)*clamp((n.top-z-.034)/(n.top-n.break)-.5/n.first)
    if(z>n.landing)return n.middle
    return n.middle+(n.road-n.middle)*clamp((n.landing-z-.034)/(n.landing-n.bottom)-.5/n.last)
  }
  if(z<n.wall+.247)return x<21.064&&z>n.bottom-.061?null:undefined
  if(x>n.edge&&z< -23.857)return high-.041
  return high
}

export function scienceFloor(u:number,v:number):number|null|undefined{
  const z=v-offset,x=Math.abs(u),edge=entry[+(u>0)]
  if(x>68.24||z<rear-.316||z>35.724)return
  if(u< -q.end&&x<t.west&&z>=5.968&&z<t.end+.723){
    if(z<t.start)return SCIENCE.base+stairCourt.high
    if(u>t.x+1.369)return
    return SCIENCE.base+stairCourt.high-t.rise*clamp((z-t.start)/(t.end-t.start))
  }
  // Solid arms of the auditorium. A walker can stand in both diagonal
  // recesses and walk right round the two projecting stair turrets.
  if(x<half+.327&&z> -flank-.214&&z<front+.314||
    x<flank+.254&&Math.abs(z)<half+.327||
    x>half&&Math.abs(z)>half&&x+Math.abs(z)<cut+.39||Math.hypot(x-turret,z)<round+.602||
    x<pavilion+.31&&z< -15.75&&z>doorZ-.331)return null
  if(x>first-.31&&x<last+.31&&z>wall-.262&&z<side+.338)return null
  if(x>first-.31&&x<last+.31)for(const [cx,cz,w] of labFurniture)
    if(Math.abs(x-cx)<w*.5+.233&&Math.abs(z-cz)<.822)return null
  if(u>30.771&&u<58.311&&z>=stairCourt.lab&&z<stairCourt.lab+.821){
    if([32.144,34.09,49.026,50.227,57.502].some(x=>Math.abs(u-x)<.742))return null
  }
  if(x>edge-.27&&x<end+.31&&z<rearFront+.297&&z>rear-.287)return null
  if(z>front&&z<front+1.37){
    const {projection,jamb,end,widths,rise,tread,level}=hallEntry
    const d=z-front-projection
    if(x>jamb-.208&&x<end+.226&&d<.253)return null
    if(x<widths[0]/2&&d<=2*tread){
      const top=x<widths[2]/2?3:x<widths[1]/2?2:1
      const climbed=clamp((2*tread-d)/.105)+clamp((tread-d)/.105+.5)+clamp(.5-d/.105)
      return SCIENCE.base+level+rise*Math.min(top,climbed)
    }
  }
  const court=terraceFloor(u,z,SCIENCE.base)
  if(court!==undefined)return court
  for(const [ax,az,bx,bz] of frontEdges){
    if(x>Math.min(ax,bx)-.248&&x<Math.max(ax,bx)+.248&&
      z>Math.min(az,bz)-.243&&z<Math.max(az,bz)+.243)return null
  }
  if(x>turret+round-.253&&x<canopy[1]+.271&&Math.abs(z)<porchAxis+.23)return null
  if(canopy.some(a=>Math.abs(a-x)<.424)&&Math.abs(Math.abs(z)-porchAxis)<.417)return null
  if(x>a-.27&&x<edge+.221&&z<f+.294&&(z>g-.242||x>b-.244&&z>h-.261||x>c-.228&&z>j-.26))return null
  if(x>q.slot-.244&&x<q.end+.237&&z<q.rail+.314&&z>f-.082)return null
  if(x>q.end-.478&&x<q.end+.215&&z>=q.rail&&z<10.962&&(u>0||z<6.255||z>8.305))return null
  if(x>edge&&x<q.end+.213&&z<f&&z>rearFront)return null
  if(x<edge&&z<doorZ){
    const y=northFloor(x,z)
    if(y===null||y===undefined)return y
    return SCIENCE.base+y
  }
  if(x<q.end&&z>=q.rail&&z<stairCourt.lab||x<edge&&z>=doorZ&&z<q.rail)return SCIENCE.base+stairCourt.high
}
