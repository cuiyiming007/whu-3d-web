import { Frame, clamp, lerp, smooth, type V2, type V3 } from './math.ts'

// Stage 103753738. The grandstand (1443347843) turns at the eastern
// corner of the apron. Both banks meet along their angle bisector.
export const MEI=new Frame(57.784,174.432,.249)
export const meiBase=20,paving=.119
export const mainBank=new Frame(22.615,49.089,-.0181)
export const eastBank=new Frame(mainBank.x,mainBank.z,.4981)
export const bankJoint=Math.tan((eastBank.yaw-mainBank.yaw)*.5)
export const westEdge=-60.873,eastEdge=17.39,stairEast=11.82
export const frontRows=10,backRows=13,rows=frontRows+backRows
export const run=.816,rise=.183,aisle=2.427
export const midway=run*frontRows,upper=midway+aisle,rear=run*rows+aisle
export const shadeTrees=[-37.548,-30.357]
export const treeRow=frontRows+2
export const booth={u:-20.448,v:9.617,w:8.486,d:7.43,front:.785,baseHalf:2.894,bow:3.755}
export const boothFloor=paving+frontRows*rise
export const upperLanding=paving+rows*rise
export const exitPass={width:2.226,level:upperLanding,edge:23.527,steps:11,run:.379,rise:.171}
export const exitEnd=exitPass.edge+exitPass.run*exitPass.steps
// The apron widens towards the plaza. Only the centre of the upper
// landing is clear all the way to the curtain.
export const meiStage={top:1.219,steps:6,edge:9.176,run:.307,half:10.351,
  outer:11.428,cheek:15.617,shell:19.571,curtain:5.655,wing:5.407,back:-4.887}
export const stageWidthAt=(z:number)=>lerp(meiStage.half,meiStage.outer,
  clamp((z-meiStage.edge)/(stageFoot-meiStage.edge),0,1))
export const stageFoot=meiStage.edge+meiStage.steps*meiStage.run
export const stageRise=(meiStage.top-paving)/meiStage.steps
export const pole:V2=[-8.494,14.64]
export const meiIds=['103753738','1443347849','1443347850']

export function atMei(x:number,y:number,z:number):V3 {
  const [u,v]=MEI.world(x,z)
  return [u,y+meiBase,v]
}

export function byMei(x:number,z:number) {
  return x>1&&x<142&&z>137&&z<282
}

export function gradeMei(x:number,z:number,y:number){
  if(!byMei(x,z))return y
  const [u,v]=MEI.local(x,z)
  // Keep the terrain below the lowest front risers and the undercroft
  // of the projection booth. Feather up to the wooded path behind the seats.
  const edge=Math.max(-39-u,u-48,-10.86-v,v-70)
  const grade=meiBase+clamp((v-55)*.184,0,2.84)
  return lerp(grade,y,smooth(0,6,edge))
}

export function tier(i:number){
  const v=i*run+(i<frontRows?0:aisle)
  return {v,y:paving+(i+1)*rise}
}

// Gaps left clear for the two longitudinal aisles flanking the booth.
// On the folded wing keep the mapped staircase 358205731 clear.
export function benchLimits(i:number,east:boolean,v:number):V2[]{
  const corner=bankJoint*v
  if(east)return [[-corner,stairEast-1.162],[stairEast+1.162,eastEdge-.382]]
  const runs:V2[]=[[westEdge+.739,-43.889],[-41.903,booth.u-6.673],[booth.u+6.673,corner]]
  if(Math.abs(i-treeRow)<=1){
    const [a,b]=shadeTrees
    runs.splice(1,1,[-41.903,a-1.398],[a+1.398,b-1.398],[b+1.398,booth.u-6.673])
  }
  if(i<frontRows)runs.push([booth.u-4.752,booth.u+4.752])
  return runs
}

export function bankLocation(x:number,z:number){
  const [a,b]=mainBank.local(x,z)
  const east=a>b*bankJoint
  const [u,v]=east?eastBank.local(x,z):[a,b]
  return {u,v,east}
}

export function meiFloor(x:number,z:number) {
  const s=meiStage,a=Math.abs(x)
  if(Math.hypot(x-pole[0],z-pole[1])<.388)return null
  if(x< -34.108&&x> -38.45&&z>30.964&&z<37.485)return null
  if(a<=s.shell+.287&&z>=-11.059&&z<s.edge){
    if(z<s.back+.746||a>s.half-.28)return null
    if((z<s.back+2.034&&a<1.854)||(z<s.curtain+.552&&a>8.307))return null
    return meiBase+s.top
  }
  if(z>=s.edge&&z<=stageFoot){
    if(a<=s.cheek+.28){
      if(a>stageWidthAt(z)-.28)return null
      return meiBase+s.top-stageRise*clamp(Math.floor((z-s.edge)/s.run),0,s.steps-1)
    }
    if(z<s.edge+.273&&a<s.shell+.28)return null
  }
  if(x>=37.01&&x<55.69&&z>=-11.052&&z< -2.702)return null
  if(x>=45.087&&x<56.083&&z>=-3.361&&z<=40.914)return null
  if(z<-10.73||x< -38.871||x>54.43||z>71.35)return
  const {u,v,east}=bankLocation(x,z)
  if(east&&Math.abs(u-stairEast)<exitPass.width/2-.097&&v>=rear&&v<exitEnd){
    const e=exitPass
    return meiBase+e.level-e.rise*clamp(Math.floor((v-e.edge)/e.run),0,e.steps-1)
  }
  if(u>=westEdge&&(!east||u<=eastEdge)&&v>=0&&v<=rear+.517){
    if(!east&&Math.abs(v-tier(treeRow).v-run*.5)<1.369&&shadeTrees.some(s=>Math.abs(s-u)<1.405))return null
    if(!east){
      if(v>upper-.457&&v<upper+10.65*run+.23&&Math.abs(Math.abs(u-booth.u)-booth.w/2-.52)<.209)return null
      const dx=Math.abs(u-booth.u),dz=v-booth.v
      if(dz<booth.d+.343&&((dx<booth.baseHalf+.287&&dz>booth.front-.283)
        ||(dx<booth.w/2+.31&&dz>booth.bow-.284)))return null
    }
    if(v>midway&&v<upper)return meiBase+boothFloor
    if(v>=rear)return null
    const i=clamp(Math.floor((v-(v>=upper?aisle:0))/run),0,rows-1)
    const t=tier(i)
    if(Math.abs(v-t.v-run*.605)<.279&&benchLimits(i,east,v).some(([l,r])=>u>l-.2&&u<r+.2))return null
    return meiBase+t.y
  }
  if(u>=westEdge&&(!east||u<=eastEdge)&&v<0&&x<45.5)return meiBase+paving
}
