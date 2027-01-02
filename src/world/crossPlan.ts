// The origins of No. 1 and No. 3 are on their gable axes, not the
// midpoint of the whole footprint including the low west service wing.
const first={
  enclosed:true,half:3.964,inner:.912,post:.467,offset:.124,depth:3.232,front:5.443,
  level:.588,upper:3.536,eave:6.502,ridge:10.354,lip:.471,
  west:7.095,recess:3.091,porch:1.471,east:3.577,sideLight:.968,
  x:1.465,low:1.521,top:4.457,high:1.111,span:1.411,win:1.553,
  attic:7.614,small:.536,corner:1.607,entry:2.49,leaf:1.306,ledge:1.454,
}
const third={
  enclosed:false,half:3.759,inner:.932,post:.596,offset:.268,depth:3.394,front:5.38,
  level:.573,upper:3.355,eave:6.536,ridge:10.148,lip:.553,
  west:5.053,recess:3.561,porch:1.327,east:3.065,sideLight:1.184,
  x:1.427,low:1.513,top:4.428,high:1.095,span:1.403,win:1.467,
  attic:7.48,small:.598,corner:1.421,entry:1.828,leaf:1.074,ledge:1.351,
}
export const path=.093,run=.859,stepRun=.871,walkway=8.151
export const pier=.431,pitch=2.74,glassInset=.212,glassWidth=.759
export const thirdPlaque={x:.205,y:2.106}
function crossPlan(no:number){
  const p=no===1?first:third
  const {half:a,enclosed,offset,post,front,inner}=p
  const side=front-p.recess,outer=a-offset,right=outer-post,wall=front-p.depth
  const l=-a-p.west,left=enclosed?-a-pitch*2-.45:l+1.704
  const end=enclosed?-a:-a-.912
  const land=enclosed?[inner-.018,right+.047]:[inner+.294,right-.197]
  const stairs=[
    {l:land[0],r:land[1],z:front,d:run},
    {l:left,r:end,z:side,d:stepRun},
  ]
  if(enclosed)stairs.push({l:l+.032,r:left,z:side,d:stepRun})
  const board={x:enclosed?4.847:left-.519,z:enclosed?front-.066:side+1.598}
  const wingBack=side-(enclosed?6.347:5.107)
  return {...p,wall,side,wingBack,outer,right,left,end,l,stairs,board}
}
export type Cross=ReturnType<typeof crossPlan>
export const house1=crossPlan(1),house3=crossPlan(3)
export const cross=(no:number)=>no===1?house1:house3
type Box=(x:number,z:number,w:number,d:number)=>void

export function walls13(p:Cross,box:Box){
  const {front:b,wall,half:a,east:e,side,inner,right,post,l,left,end,porch,board}=p
  const block=(l:number,r:number,z:number,v:number)=>box((l+r)/2,(z+v)/2,r-l,v-z)
  block(-a,a+e,-b,wall)
  block(-a,inner,wall,b)
  block(right,right+post,wall,b)
  block(l,-a,p.wingBack,side-porch)
  if(p.enclosed){
    const x=(l+left)/2
    block(l,left,side-porch,side-glassInset)
    block(l,x-glassWidth/2,side-glassInset,side)
    block(x+glassWidth/2,left,side-glassInset,side)
    for(const x of [-a-pitch-.225,-a-.225])box(x,side-.207,pier,.418)
  }else{
    block(l,left,side-porch,side)
    block(end,-a,side-porch,side)
    block(inner-.061,p.stairs[0].l,b,b+run)
    block(p.stairs[0].r,p.outer+.028,b,b+run)
  }
  box(board.x,board.z,.726,.376)
}

export function floor13(p:Cross,x:number,z:number){
  const {front,wall,inner,right,stairs,level,side,left,end,porch,l,half,east}=p
  for(const a of stairs)if(x>=a.l&&x<=a.r&&z>=a.z&&z<a.z+a.d)
    return level-(level-path)*Math.floor((z-a.z)*3/a.d)/3
  if(x>inner&&x<right&&z<=front&&z>wall)return level
  if(x>left&&x<end&&z<=side&&z>side-porch)return level
  if(p.enclosed&&Math.abs(x-(l+left)/2)<glassWidth/2&&z<=side&&z>side-glassInset)return level
  if(x>l-1.312&&x<half+east+2.331&&z>side-.03&&z<walkway)return path
}
