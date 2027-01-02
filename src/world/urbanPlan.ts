import { Frame, lerp, smooth, type V2, type V3 } from './math.ts'

export const urbanId='1167474534'
export const urban=new Frame(141.0604,-124.854,-.09966865)
export const urbanBase=20.68
export const urbanTree:V2=[-14.41,7.831]
export const passage=-19.038,aisle=2.136
export const bay=8.494,firstBay=-7.887
export const joint=(i:number)=>firstBay+bay*i
export const west=-69.052,panel=-26.108,wing=-21.91,east=joint(9)
export const north=-10.664,front=9.986

// Longitudinal section. A value occurs at each slab, from the first
// raised studio to its roof. In the middle of the range a new studio
// enters from below. Several desks share a single, six-metre-high room.
export const levels=[
  [6,10.5,15.18],[4.5,9,15.18],[4.5,10.5,15.18],
  [6,12,16.68],[1.5,7.5,12,16.68],
  [1.5,7.5,13.5,18.18],[-1.5,3,9,13.5,19.7],
  [0,6,10.5,15,19.7],[0,6,10.5,15,19.7],
] as const

export function atUrban(x:number,y:number,z:number):V3{
  const [a,b]=urban.world(x,z)
  return [a,urbanBase+y,b]
}

export function nearUrban(x:number,z:number){
  return x>49&&x<233&&z> -169&&z< -78
}

// The passage rises from the north street towards the court. At the
// opposite end the auditorium has a daylight basement below the studios.
export function gradeUrban(x:number,z:number,y:number){
  if(!nearUrban(x,z))return y
  const [u,v]=urban.local(x,z)
  const d=Math.max(west-u-1,u-east-4,-16.9-v,v-17.8)
  if(d>12)return y
  const slope=smooth(16,66,u)
  const back=1.741+2.694*slope+1.266*smooth(37,64,-u)
  const south=1.788*smooth(36,76,-u)+4.597*slope
  const drop=lerp(back,south,smooth(-14.685,6.422,v))
  return lerp(urbanBase-drop,y,smooth(0,12,d))
}

type Rect=readonly [number,number,number,number]
export function urbanWalls(mark:(polygon:V2[])=>void){
  const rect=([l,r,n,s]:Rect)=>mark([urban.world(l,n),urban.world(r,n),urban.world(r,s),urban.world(l,s)])
  rect([west,wing,north,6.38])
  rect([west,-33.39,6.38,9.25])
  rect([firstBay,east,north,5.07])
  rect([joint(4),east,4.83,8.43])
  rect([east-2.358,east+1.833,-9.763,-3.62])
  // Piers and garden walls stop at the sides of the ramp. The upper
  // three galleries are bridges, never a solid footprint at street level.
  for(const s of [-1,1]){
    const x=passage+s*(aisle+.167)
    rect([x-.145,x+.145,-11.923,s===1?12.211:11.83])
  }
  rect([passage+aisle+.167,firstBay,-9.737,-6.372])
  rect([-32.857,-32.076,7.11,9.92])
  for(let j=0;j<=4;j++){
    const x=joint(j)
    rect([x-.441,x+.441,9.08,10.366])
  }
  const [x,z]=urbanTree
  rect([x-.702,x+.702,z-.702,z+.702])
}
