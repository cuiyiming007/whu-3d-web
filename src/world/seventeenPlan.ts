import { lerp } from './math.ts'

// No. 17. Datum is the flagstone forecourt. South and east openings were
// estimated together from two front photos and both views up the stairs.
export const half=4.546,front=5.37,projection=2.268,wall=front-projection
export const span=4.638,edge=span/2,cx=half-edge,pier=.836,lowPier=1.059
export const toe=.646,heel=.304,lowHeel=.342,base=.081
export const sill=.244,plinthTop=.654,first=2.855,under=2.707,belt=3.783
export const upper=5.781,second=6.014,high=6.926,head=8.572
export const west={x:-6.827,front:-1.119,stop:-5.439,w:1.401,back:-6.941,
  right:-6.149,door:-2.334,turn:-1.397}
export const annex={x:.563,z:-13.153,w:7.723,d:5.41,recess:1.247,level:3.426}
export const link={west:-2.876,east:.52,foot:-8.47,tread:.305,front:annex.z+annex.d/2}
export const path={start:.466,back:-8.341,front:-6.838,end:12.288,steps:4.572,tread:.334,grade:2.534}
export const post={x:6.682,z:-10.529}

export function passageLevel(i:number){
  return lerp(first,annex.level,i/4)
}
export function pathLevel(i:number){
  return lerp(first,path.grade,i/2)
}
export const garden={x:6.571,z:-5.202}

export function floor17(x:number,z:number){
  const {right,turn,stop,back,front:foot,w,x:u}=west
  if(x>u-w/2&&x<u+w/2&&z<=foot&&z>stop)
    return lerp(base,first,(1+Math.floor((foot-z)*17/(foot-stop)))/17)
  if(z>=back&&z<=stop&&x>u-w/2&&x<=-half)return first
  if(x>=right&&x<=-half&&z<=turn&&z>=stop)return first
  if(z>=back&&z<=foot+.681&&x>u-w/2-.75&&x<right)return base
  if(z>=foot&&z<wall+.271&&x< -half&&x>u-w/2-.75)return base
  if(z>=path.back&&z<=path.front&&x>=path.start&&x<=path.end){
    if(x<path.steps)return first
    if(x<path.steps+path.tread)return pathLevel(1)
    if(x<path.end-1.421)return path.grade
    return lerp(path.grade,2.166,(x-path.end+1.421)/1.421)
  }
  if(x>link.west&&x<link.east&&z<=-front&&z>=link.front-annex.recess){
    return z>=link.foot?first:passageLevel(Math.min(4,1+Math.floor((link.foot-z)/link.tread)))
  }
  if(x> -2.59&&x<3.431&&z<link.front&&z>link.front-annex.recess)return annex.level
  if(x>cx-edge&&x<cx+edge&&z>=wall&&z<=front)return sill
  if(z>=wall-.068&&z<front+3.991&&x> -8.42&&x<half+.942)return base
}

type Block=(x:number,z:number,w:number,d:number)=>void
export function walls17(block:Block){
  for(const a of [-1,1]){
    block(cx+a*(span-lowPier)/2,front-toe/2,lowPier,toe)
    block(cx+a*(span-pier)/2,wall+lowHeel/2,pier,lowHeel)
  }
  const {right,turn,stop,front:foot,x,w,back}=west
  const outside=x-w/2+.049
  block(outside,(foot+back)/2,.068,foot-back)
  block((outside-half)/2,back,-half-outside,.107)
  block(right,(turn+stop)/2,.203,turn-stop)
  block((right-half)/2,turn,-half-right,.203)
  block(garden.x,garden.z,.381,.369)
  const {x:c,z,w:b,d,recess}=annex
  const f=link.front
  block(post.x,post.z,.181,.181)
  block(c,z-recess/2,b,d-recess)
  for(const [l,r] of [[c-b/2,-2.59],[3.431,c+b/2]])
    block((l+r)/2,f-recess/2,r-l,recess)
  block(1.976,f-.071,2.971,.145)
  const rail=(u:number,a:number,b:number)=>block(u,(a+b)/2,.125,b-a)
  rail(link.west,f,-front)
  rail(link.east,f,path.back-.063)
  rail(link.east,path.front+.063,-front)
}
