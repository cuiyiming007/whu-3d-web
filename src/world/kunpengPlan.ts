import { clamp, Frame, inside, lerp, smooth, type V2 } from './math.ts'

// Origin at the carving (OSM 13246670884). Look towards the stone from
// positive v: Classroom Building 2 is on the left, Guiyuan Road on the right.
export const KUNPENG=new Frame(-202.4,110.5,-Math.PI/2-.322)
export const SQUARE_PAVING=.102
const base=15.06
export const levels=[0,.45,1.05,1.8,2.4].map(h=>h+base+SQUARE_PAVING)
export const nearSquare=(x:number,z:number)=>x> -244&&x< -180&&z>82&&z<140
export const groundPoint=(u:number,v:number):V2=>KUNPENG.world(u,v)
export const atSquare=(u:number,y:number,v:number):[number,number,number]=>{
  const [x,z]=groundPoint(u,v)
  return [x,y,z]
}

// Keep the coarse terrain beneath the lowest treads, feathering back into
// the existing slopes at the classroom, woods and outer street.
export function gradeSquare(x:number,z:number,y:number) {
  if(!nearSquare(x,z))return y
  const [u,v]=KUNPENG.local(x,z)
  const d=Math.max(-8.2-u,u-11,-10-v,v-19)
  return lerp(base,y,smooth(0,6,d))
}

export type Landing={level:number, outline:V2[]}
// The retaining walls turn with the site. Only the middle flight is centred
// in the gap by the long planted strip. The first two come in from the right.
export const landings:Landing[]=[
  {level:1,outline:[[-2.6,14.75],[-2.48,14.75],[-2.48,15.8],[-.72,15.8],[-.72,14.75],[4.7,14.75],[4.7,12.48],[6.58,12.48],
    [8.39,5.26],[9.62,5.52],[10.79,.85],[4.35,-.56],[2.2,8.71],[-2.6,8.71]]},
  {level:2,outline:[[-2.57,8.79],[4.68,8.79],[4.68,7.92],[5.83,7.92],
    [7.61,1.23],[4.49,.47],[3.11,5.87],[-2.57,5.87]]},
  {level:3,outline:[[-5.51,5.92],[3.82,5.92],[6.16,-3.72],[3.37,-4.64],[.13,-4.64],
    [-2.46,-5.87],[-7.97,-5.87],[-7.97,-3.98],[-3.51,-3.98],[-3.51,1.66],[-5.51,1.66]]},
  {level:4,outline:[[-3.54,1.45],[2.03,1.45],[2.03,-3.71],[-.74,-4.32],[-3.54,-4.32]]},
]

export type Flight={level:number, left:number, right:number, foot:number, head:number, count:number}
export const flights:Flight[]=[
  {level:1,left:-.72,right:4.7,foot:15.8,head:14.75,count:3},
  {level:2,left:1.1,right:4.6,foot:10.15,head:8.79,count:4},
  {level:3,left:-2.43,right:1.1,foot:7.62,head:5.92,count:5},
  {level:4,left:-3.47,right:2.12,foot:2.81,head:1.45,count:4},
]

// As seen from the wooded path, four more steps flank the small island.
// The uninterrupted side walk then rejoins the path to Sakura Avenue.
export const returnSteps={left:2.03,right:3.39,back:-3.64,front:-1.72,count:4}
export const links=[
  // [back v, front v, left at back, left at front, right at back, right at front, level]
  [-10.42,-4.64,1.87,.13,4.12,3.37,3],
  [-10.59,-5.35,-12.01,-11.96,-7.67,-7.74,3],
  [-5.35,12.1,-11.96,-11.96,-7.74,-7.72,3],
  [-3.49,.99,6.14,5.01,9.78,9.54,1],
] as const

// The two coarse inner rings in the map cut through the stair runs. Keep
// the surveyed roadside corners, and fit the inner kerbs to the landings
// seen in the front and overhead photographs. Never mutate the source data.
export function squareBeds(rings:V2[][]):V2[][] {
  const beds=rings.slice()
  const near=flights[2],far=flights[3]
  beds[1]=[[far.right+.06,far.foot],[3.63,far.foot],[4.52,-1.67],[2.44,-1.67]]
    .map(([u,v])=>groundPoint(u,v))
  beds[2]=[groundPoint(near.right,near.foot),groundPoint(5.78,near.foot),
    ...rings[2].slice(2,6),groundPoint(4.93,5.27),groundPoint(near.right,5.27)]
  beds[5]=[...rings[5].slice(0,2),groundPoint(-2.46,near.head),groundPoint(-5.4,near.head),...rings[5].slice(4)]
  return beds
}

export const extraBeds:V2[][]=[
  // Low box planting in the notch between the name wall and the lower stair.
  [[-1.43,8.82],[1.1,8.82],[1.1,10.15],[-1.43,10.15]],
]
// Wall and inscribed slab edges, shared with the pedestrian collision index.
export const walls:V2[][]=[
  [[-8,9.57],[-1.4,9.57],[-1.4,10.04],[-8,10.04]],
  [[-2.75,5.8],[-2.43,5.8],[-2.43,8.98],[-2.75,8.98]],
  [[-3.77,-4.25],[-3.43,-4.25],[-3.43,2.67],[-3.77,2.67]],
  [[-3.24,-3.82],[-.38,-3.82],[-.38,-3.55],[-3.24,-3.55]],
]

// Stair pitches along the narrowing rear approach, separated by short
// landings. Distances are fractions of the first link, from the woods up.
export const rearTreads=Array.from({length:12},(_,i)=>{
  const from=(Math.floor(i/4)+.126+.187*(i%4))/3
  return {from,to:from+.187/3}
})

/** Use the same plan and rise for the mesh and the smooth walking height. */
export function linkPoint(i:number,t:number,r:number) {
  const [a,b,l,m,u,w,level]=links[i]
  let y=i===2?1-t:t
  if(i===0)y=rearTreads.reduce((h,s)=>h+clamp((t-s.from)/(s.to-s.from)),0)/rearTreads.length
  return [lerp(lerp(l,m,t),lerp(u,w,t),r),lerp(levels[0],levels[level],y),lerp(a,b,t)] as const
}

export function squareHeight(u:number,v:number,ground:number) {
  let y=ground
  for(const {level,outline} of landings)if(inside(outline,u,v))y=Math.max(y,levels[level])
  for(const {level,left,right,foot,head} of flights) {
    if(u>=left&&u<=right&&v>=head&&v<=foot)
      y=Math.max(y,lerp(levels[level],levels[level-1],(v-head)/(foot-head)))
  }
  const a=returnSteps
  if(u>=a.left&&u<=a.right&&v>=a.back&&v<=a.front)
    y=Math.max(y,lerp(levels[4],levels[3],(u-a.left)/(a.right-a.left)))
  for(let i=0;i<links.length;i++) {
    const [back,front,l,m,p,q]=links[i]
    if(v<back||v>front)continue
    const t=clamp((v-back)/(front-back))
    if(u>=lerp(l,m,t)&&u<=lerp(p,q,t))y=Math.max(y,linkPoint(i,t,0)[1])
  }
  return y
}
