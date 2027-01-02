import { clamp, inside, lerp, type V2 } from './math.ts'

// The main concourse is the roof of the lower storey. The three stairs
// (OSM 1472505856 / 859 / 862) descend towards the computing school.
export const hallLevel=5.52, stairFoot=.166, bay=8.4
export const doorLine=(i:number)=>53.667-2.061*Math.abs(i)
// Each successive head is one bay farther back. The centre lines in
// the map extend across the landings. Only the runs beneath the three
// banks of flowers slope down to the forecourt.
export const stairsNorth=[
  {x:16.155,top:79.312,foot:96.048},
  {x:32.955,top:70.699,foot:87.435},
  {x:49.755,top:62.086,foot:78.822},
]
type Stair=typeof stairsNorth[number]
export const landing=2.182
export function stairHalf({top,foot}:Stair,t:number){
  return lerp(4.129,3.217,clamp((t-top)/(foot-top)))
}
const [west,middle,east]=stairsNorth
export const apron:V2[]=[
  [-47.7,53.8],[-39.32,53.8],[-39.32,82],[45.41,82],[45.41,51.21],
  [53.884,51.21],[53.884,-east.top],[37.19,-east.top],[37.19,-middle.top],
  [20.38,-middle.top],[20.38,-west.top],[-4.63,-west.top],
  [-4.63,-72.12],[-45.72,-72.12],[-45.72,-66.9],[-47.7,-66.9],
]
// The letters face a visitor approaching the test centre from the north.
export const letterBed={l:31.733,r:36.046,stair:middle}
export const northBeds=[
  [4.362,12.026,-west.foot,-west.top], // planted bank
  [20.378,28.826,-middle.foot,-middle.top], // equipment court
  [37.185,45.626,-east.foot,-east.top],
] as const
// The pink ring and its two low borders project past the equipment
// terrace onto the forecourt. Leave both stair approaches open.
export const flowerIsland:V2[]=[
  [19.54,-95.958],[21.18,-95.527],[23.897,-93.176],[26.722,-92.954],
  [27.61,-92.167],[27.832,-90.37],[27.32,-89.412],[29.327,-87.794],
  [28.615,-85.51],[20.41,-83.42],[20.064,-87.417],
]
export const gradeSouth=(z:number)=>lerp(hallLevel,.202,clamp((z-82)/44))

export function northStair(stair:Stair) {
  const {top,foot}=stair
  const dz=(foot-top-2*landing)/3,dy=(hallLevel-stairFoot)/3
  return [0,1,2].map(i=>({
    start:top+(dz+landing)*i,end:top+(dz+landing)*i+dz,
    high:hallLevel-dy*i,low:hallLevel-dy*(i+1),n:12,
  }))
}
const flights=stairsNorth.map(northStair)

type Bounds=[l:number,r:number,n:number,s:number]
export const courts:Bounds[]=[]
// Four separate wells at the south end. At the north the glass rails
// enclose a *continuous* well around each set of three stepped bays.
for(const s of [-1,1]){
  const bounds=(u:number,v:number):[number,number]=>s<0?[-v,-u]:[u,v]
  courts.push([...bounds(4.977,11.817),doorLine(1)+.09,57.82],
    [...bounds(25.059,28.442),doorLine(3)+.09,54.74],
    [...bounds(4.981,28.714),-56.307,-doorLine(1)-.089])
}
export function courtRing([l,r,n,s]:Bounds):V2[]{
  if(n>0)return [[l,s],[r,s],[r,n],[l,n]]
  const b=-doorLine(2)-.093,c=-doorLine(3)-.094
  const ring:V2[]=[[4.981,s],[13.24,s],[13.24,b],[21.648,b],[21.648,c],[28.714,c],[28.714,n],[4.981,n]]
  return l<0?ring.map(([x,z]):V2=>[-x,z]).reverse():ring
}

export function hallWalls(mark:(b:Bounds)=>void,fence:(p:V2[])=>void) {
  mark([-38.843,38.843,-37.98,37.98])
  mark([-40.317,40.317,-29.61,29.61])
  for(let i=-4;i<=4;i++){
    const v=doorLine(i),x=bay*i
    mark([x-bay/2,x+bay/2,-v,v])
    for(const sign of [-1,1])for(const y of [-1,1]){
      const u=x+sign*bay/2
      mark([u-.597,u+.597,y<0?-v-1.375:v,y<0?-v:v+1.375])
    }
  }
  for(const s of [-1,1]){
    for(let i=-7;i<=7;i++){
      const half=Math.abs(i)===7?.917:.782
      mark([s*41.12-1.166,s*41.12+1.166,4.2*i-half,4.2*i+half])
    }
    for(const y of [-1,1])mark([s*38.42-1.904,s*38.42+1.904,y*37.917-1.02,y*37.917+1.02])
  }
  for(const [l,r,n,s] of courts)mark([l-.074,r+.074,n-.074,n<0?-46.91:s+.074])
  for(const bed of northBeds)mark([...bed])
  fence(flowerIsland)
  mark([-4.25,9.713,-78.711,-71.238])
  const {l,r,stair}=letterBed
  mark([l,r,-stair.foot,-stair.top])
  for(const stair of stairsNorth){
    const {x,top,foot}=stair
    for(const sign of [-1,1]){
      const u=x+stairHalf(stair,top)*sign,v=x+stairHalf(stair,foot)*sign
      fence([[v-.114,-foot],[v+.114,-foot],[u+.114,-top],[u-.114,-top]])
    }
  }
}

export function hallFloor(x:number,z:number) {
  if(z>=82&&z<126&&x>=-39.32&&x<=45.41)return gradeSouth(z)
  if(inside(apron,x,z))return hallLevel
  for(let i=0;i<stairsNorth.length;i++){
    const {x:u,top,foot}=stairsNorth[i]
    if(-z<top||-z>foot||Math.abs(x-u)>stairHalf(stairsNorth[i],-z))continue
    for(const {start,end,high,low} of flights[i]){
      if(-z<end)return lerp(high,low,clamp((-z-start)/(end-start)))
    }
    return stairFoot
  }
}
