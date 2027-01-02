import { Frame,lerp,smooth,type V2 } from './math.ts'

// The canteen east of the student centre. The west doors serve the
// lower level. The stair on Songyuan Middle Road turns through 90°.
export const canteen=new Frame(280.771191,-294.37442,-.115134803)
export const canteenId='173419312',level=12.238,axis=-1.429
export const north=-25.496,south=25.071,west=-29.587,east=29.248
export const lower=14,upper=12,rise=.1768,run=.326,going=.334
export const mid=lower*rise,floor=mid+upper*rise
export const wide=5.305,lowEnd=wide+(lower-1)*run
export const landing=south+4.391,lip=landing+4.014,top=landing-(upper-1)*going
export const canopy=-31.709,apron=-1.082,side=apron+.308
export const uprights=[11.145,18.189,22.758]
export const socialId='1383217575',hallWest=-62.513,passage=-37.741,hallFront=4.476
export const rear=-31.174,exit=-3.081,soffit=3.47
export function lane(z:number){
  return lerp(exit,apron,smooth(rear,hallFront,z))
}
export const summit=10.274,doorHeight=8.655

export function byCanteen(x:number,z:number){
  return x>203&&x<336&&z> -347&&z< -231
}

// Keep the covered footpath along the foot of the upper stair usable
// from the sides. The landing, outer cheeks and handrails are solid.
export function underDining(x:number,z:number){
  return Math.abs(x-axis)<wide+.691&&z>south+.518&&z<landing-.548
}

export function canteenFloor(x:number,z:number){
  const t=Math.abs(x-axis)
  if(t<wide&&z<=lip&&z>south-1.51){
    if(z<top)return level+floor
    if(z<landing)return level+floor-(1+Math.floor((z-top)/going))*rise
    return level+mid
  }
  if(t>=wide&&t<lowEnd&&z>landing&&z<lip)
    return level+mid-(1+Math.floor((t-wide)/run))*rise
  if(z>south-.14&&z<33.873&&t<15.548)return level
  if(z>=rear&&z<hallFront&&x>passage&&x<west)return level+lane(z)
  if(z>=hallFront&&z<7.527&&x>=hallWest&&x<=passage)return level+apron
  if(x<west+.09&&x> -38.117&&z>=hallFront&&z<24.509){
    if(z>10.402&&z<24.245&&x>=canopy)return level+side
    if(z>10.049&&z<24.507&&x> -32.068)return level+apron+.154
    return level+apron
  }
}

export function canteenGrade(x:number,z:number,y:number){
  const d=Math.max(Math.abs(x-axis)-16.25,south-1.99-z,z-35.14)
  if(d<9.418)y=lerp(level-.158,y,smooth(0,9.418,d))
  const t=Math.max(Math.abs(x+33.664)-6.813,rear-.908-z,z-26.472)
  if(t<9.172)y=lerp(level+lane(z)-.196,y,smooth(0,9.172,t))
  const e=Math.max(hallWest-.732-x,x-passage,-.411-z,z-8.119)
  if(e<9.318)y=lerp(level+apron-.155,y,smooth(0,9.318,e))
  return y
}

export function canteenWalls(mark:(p:V2[])=>void){
  const rect=(l:number,r:number,a:number,b:number)=>mark(
    [canteen.world(l,a),canteen.world(r,a),canteen.world(r,b),canteen.world(l,b)])
  rect(west,east,north,south-1.357)
  for(const s of [-1,1]){
    const [l,r]=s<0?[west,axis-wide]:[axis+wide,east]
    rect(l,r,south-1.421,south)
    const x=axis+s*wide
    rect(x-.089,x+.089,south-1.372,landing+.041)
    const a=axis+s*lowEnd
    rect(Math.min(x,a),Math.max(x,a),landing-.107,landing+.105)
  }
  rect(axis-lowEnd-.347,axis+lowEnd+.347,lip-.094,lip+.17)
  rect(east,30.788,14.124,21.941)
  rect(west-.699,west,23.143,24.734)
  for(const z of uprights)rect(canopy,canopy+.616,z-.434,z+.434)
}

export function activityWalls(mark:(p:V2[])=>void){
  mark([canteen.world(hallWest,north),canteen.world(passage,north),
    canteen.world(passage,hallFront),canteen.world(hallWest,hallFront)])
}
