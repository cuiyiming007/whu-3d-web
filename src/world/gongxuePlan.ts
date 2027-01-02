import { Frame,inside,lerp,smooth,type V2 } from './math.ts'

// 三食堂 and 珞珈·工学天地. The north wing runs across the slope.
// The high street at +z opens directly onto the second floor.
export const centre=new Frame(288.052984,-360.351331,-.108406143)
export const marketId='380915237'
export const low=4.473,court=10.893,storey=court-low
export const west=-31.688,east=31.612,north=-25.337
export const left=-23.849,right=28.764,front=25.398,inset=23.326
export const entry=-12.356,porch=36.461,lo=-17.677,hi=-7.415
export const westDoor=-11.049,westPorch=west-2.657
export const patio=41.913,walkEnd=11.438
export const rise=storey/38,flights=21,step=.396,run=.366
export const pivot=32.754,turn=lo-flights*step
export const start=pivot-(38-flights)*run,end=turn-2.545,outer=pivot+2.545
export const ramp=37.136,edge=39.087,head=hi,foot=4.271
export const lip=28.426,curb=33.824,eave=31.264
export const posts=[-22.721,-17.424,-12.127,-6.83,-1.533,3.764,9.061,16.235,21.534,24.704]
export const postZ=29.006

// The three small bridges widen as they meet the upper street. Each
// planter occupies the space between two splays, with a seat on the rim.
export const gardens:V2[][]=[
  [[-24.45,front],[-21.921,front],[-24.45,lip]],
  [[-19.106,front],[-5.112,front],[-8.326,lip],[-16.941,lip]],
  [[-1.814,front],[10.428,21.185],[10.428,inset],[.821,lip]],
  [[16.349,inset],[26.307,inset],[26.307,lip],[20.161,lip]],
]
export const bridges:V2[][]=[
  [[-21.921,front],[-19.106,front],[-16.941,lip],[-24.45,lip]],
  [[-5.112,front],[-1.814,front],[.821,lip],[-8.326,lip]],
  [[10.428,inset],[16.349,inset],[20.161,lip],[.821,lip]],
]
export const seats:V2[][]=[ [gardens[0][2],gardens[0][1]],
  [gardens[1][0],gardens[1][3],gardens[1][2],gardens[1][1]],
  [gardens[2][0],gardens[2][3],gardens[2][2]],
  [gardens[3][0],gardens[3][3],gardens[3][2]],
]
export const doors=[
  {x:-20.558,z:front,w:2.461},
  {x:-3.398,z:front,w:2.131},
  {x:13.294,z:inset,w:5.118},
]
// Outer pair of glass doors at the wide opening. Both swing towards the bridge.
export const hinges=1.284,leafWidth=1.246,swing=1.027
export function nearMarket(x:number,z:number){
  return x>222&&x<349&&z> -407&&z< -311
}

export function marketGrade(x:number,z:number,y:number){
  const d=Math.max(west-9.286-x,x-patio-1.814,-33.283-z,z-14.929)
  const base=lerp(low-.164,low-.416,smooth(12,-24,x))
  if(d<11.336)y=lerp(base,y,smooth(0,11.336,d))
  // Sink the cut below the light wells. Recover the grade behind the
  // retaining wall and join the existing lane beside the next building.
  const g=Math.max(-25.706-x,x-27.413,19.336-z,z-35.631)
  if(g<6.051){
    const level=lerp(base,court-.194,smooth(18.915,30.639,z))
    // Keep clear of the lower ramp between the first canteen and the activity centre.
    y=lerp(y,level,(1-smooth(0,6.051,g))*smooth(-29.314,-25.706,x))
  }
  return y
}

export function stair(x:number,z:number){
  if(x<pivot)return rise*Math.floor((x-start)/run)
  if(z<turn)return rise*(38-flights)
  return storey-rise*Math.ceil((lo-z)/step)
}

export function marketFloor(x:number,z:number,previous?:number|null){
  // The stair landing is directly over the lower entrance court.
  // Keep both levels reachable without sending a pedestrian upstairs.
  if(x>porch&&x<edge&&z>=lo&&z<head&&
    (previous!=null?previous>court-.771:z>head-1.693)){
    if(x<porch+.162||x>edge-.164||z<lo+.259)return null
    return court
  }
  if(x>=22.356&&x<=start&&z>=end-.433&&z<turn+.363)return low
  if(z>=end&&z<lo&&x>start&&x<outer&&(x>pivot||z<turn))
    return low+stair(x,z)
  if(x>=ramp&&x<=edge&&z>=head&&z<foot)return court-rise*Math.ceil((z-head)*38/(foot-head))
  if(z> -26.122&&z<walkEnd&&x>east-.112&&x<patio){
    if(z>entry-3.863&&z<entry+3.863&&x<35.201)return low+.119
    return low
  }
  if(z>westDoor-7.218&&z<westDoor+6.577&&x<west+.126&&x>westPorch-1.913){
    if(x>=westPorch)return low+.018
    if(x>=westPorch-.361)return low-.131
    return low-.28
  }
  if(x>=-24.45&&x<=27.543&&z>21.158&&z<curb){
    if(z>=lip||bridges.some(p=>inside(p,x,z)))return court
    if(x< -23.825&&z<front&&z>21.16)return
    return null
  }
}

export function marketBarriers(mark:(p:V2[])=>void){
  const poly=(p:V2[])=>mark(p.map(([x,z])=>centre.world(x,z)))
  const rect=(l:number,r:number,b:number,f:number)=>poly([[l,b],[r,b],[r,f],[l,f]])
  rect(west,east,north,-.427)
  rect(west,-4.115,-.6,.438)
  rect(-26.731,-5,.254,6.283)
  rect(left,-2.063,6.041,front)
  rect(-2.252,12.483,-.62,21.245)
  rect(10.428,right,-.612,inset)
  for(const p of gardens)poly(p)
  const door=doors[2]
  for(const s of [-1,1]){
    const x=door.x+s*hinges,z=door.z+.46
    const u=x-s*leafWidth*Math.cos(swing),v=z+leafWidth*Math.sin(swing)
    poly([[x-.068,z],[x+.068,z],[u+.068,v],[u-.068,v]])
  }
  for(const line of seats)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(x-u,z-v)
    const a=(z-v)*.441/d,b=(u-x)*.441/d
    poly([[x,z],[u,v],[u+a,v+b],[x+a,z+b]])
  }
  rect(17.848,18.679,26.424,27.415)
  rect(-24.49,-24.26,24.91,31.949)
  rect(26.284,27.563,22.975,32.726)
  for(const x of posts)rect(x-.143,x+.143,postZ-.127,postZ+.127)
  for(const s of [-1,1])rect(34.349,34.835,entry+3.018*s-.273,entry+3.018*s+.273)
  rect(east,32.441,-7.632,-5.583)
  rect(west-.748,west,westDoor-2.905,westDoor-1.293)
  for(const z of [westDoor-2.78,westDoor+2.563])rect(westPorch,westPorch+.417,z-.204,z+.204)
  rect(start,outer,end-.071,end+.085)
  rect(start,pivot+.062,turn-.057,turn+.088)
  rect(pivot-.065,pivot+.071,turn,lo+.046)
  rect(outer-.068,outer+.072,end,lo+.023)
  rect(pivot,outer,lo-.019,lo+.115)
  rect(ramp-.068,ramp+.084,head-.082,foot)
  rect(edge-.074,edge+.022,head,foot)
}
