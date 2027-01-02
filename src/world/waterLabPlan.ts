import { lerp, smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// Centre of the covered entrance facing Hongyi Avenue. The two
// passages look similar from above but have different heights.
export const waterBase=5.317
export const portal=12.821,edge=34.049,inner=-53.381,east=-74.571
export const hall=-35.568,back=-75.547
export const pillar=4.359,pier=1.227,rows=[-1.481,-12.357]
export const parapet=14.237,soffit=8.134
export const stage=.503,risers=3,tread=.358,stairs=10.729
export const bed=9.518,apron=13.324,sidewalk=13.161
export const wallStep=3,wallRun=.393,wallLip=hall+1.074,wallW=5.361
export const gardenPaths=[[-2.087,-29.033,12.622],[0,-23.565,16.971],[2.459,-18.59,11.068]] as const
export const turn=-.592
export const bridge=-2.796,bridgeBack=-9.581,posts=10
export const spine=Array.from({length:posts},(_,i)=>inner+2.891+i*1.487)

export function gradeWaterLab(x:number,z:number,y:number){
  const d=Math.max(east-x,x-edge,-43-z,z-15.493)
  if(d>11.31)return y
  // Carry the street level under both bridges. The rear service
  // court is down a storey on the original slope.
  const h=waterBase-.132-.785*smooth(-8,-41,z)*smooth(-21,-61,x)
  return lerp(h,y,smooth(0,11.307,d))
}

export function waterLabBarriers(add:Rectangle){
  add(east+.977,edge-2.264,back,hall)
  add(east,inner,hall,-.639)
  add(-edge,-portal,hall,0)
  add(portal,edge,hall,0)
  for(const x of spine)add(x-.421,x+.421,bridgeBack,bridge-.502)
  for(const s of [-1,1]){
    const x=s*pillar
    for(const z of rows)add(x-pier/2,x+pier/2,z-.741,z+.741)
    add(s*apron-.089,s*apron+.089,.071,stairs-.559)
  }
  add(-bed,bed,6.929,stairs+tread*risers)
  add(-wallW,wallW,hall,wallLip-.183)
  add(east,-apron,10.531,10.851)
  add(apron,edge,10.531,10.851)
}

export function waterLabFloor(x:number,z:number){
  const a=Math.abs(x)
  if(x<east||x>edge||z<hall||z>sidewalk)return
  if(z>stairs+tread*risers)return 0
  if(z>stairs&&a<apron)return stage*(risers-1-Math.floor((z-stairs)/tread))/risers
  if(z>=0&&a>=apron)return 0
  if(a<wallW&&z<wallLip+wallRun*wallStep)
    return stage+.126*(wallStep-Math.max(0,Math.floor((z-wallLip)/wallRun)))
  if(x>=inner&&x<=-edge&&z<0){
    const u=x-(inner-edge)/2
    if(z> -12||z< -34)return 0
    const c=Math.cos(turn),s=Math.sin(turn)
    for(const [a,b,k] of gardenPaths){
      if(Math.abs(c*(u-a)-s*(z-b))<=k/2&&Math.abs(s*(u-a)+c*(z-b))<=.707)return .152
    }
    return Math.abs(u)<=(-edge-inner-3.469)/2&&Math.abs(z+22.847)<=9.9355?.098:0
  }
  return stage
}
