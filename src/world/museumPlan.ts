import { Frame, lerp, type V2, type V3 } from './math.ts'

import { museumLevel, stairHead, stairWalls } from './museumStairPlan.ts'
export { museumLevel, museumSteps, museumRun } from './museumStairPlan.ts'

export const museumEntry=new Frame(.333,-18.864,.35633)
export const doorPitch=.9914,doorHeight=2.952,doorDepth=.168
export const transom=2.988,desk=[-5.209,.962] as const
export const museumSign=new Frame(15.772,-29.976,1.219)
export const museumApron:V2[]=[
  ...stairHead,
  [38.91,-21.207],[40.511,-33.814],[48.596,-61.847],[49.58,-71.76],[45.382,-77.7],[1.5,-98.1],
  [-15.4,-92.7],[-27.4,-59],[-27.34,-39.8],[-16.04,5.4],[-9.21,9.617],[-1.23,11.777],
]
// The two trees in front of the gallery and the planting well beside
// the west rail are surrounded by circular black pickets.
export const museumPits:V3[]=[[5.013,6.442,2.062],[5.542,.761,1.638],[40.136,-42.687,2.036]]
// The west railing stops short of the path from the plaza to Keji Road.
export const museumRails=[1,3,4,5,6,8,9,10].map((i):[V2,V2]=>{
  const [x,z]=museumApron[i],[u,v]=museumApron[i+1]
  const t=i===3?.087:0
  return [[lerp(x,u,t),lerp(z,v,t)],[u,v]]
})
// Paired seats just inside the west side. The long planter and its
// diagonal path meet the paving about halfway along this line.
export const museumBenches:Array<Frame>=[]
for(const [start,stations] of [[1,[.26,.444]],[3,[.117,.57,.666]],[6,[.294,.351]]] as const){
  const [x,z]=museumApron[start],[u,v]=museumApron[start+1],yaw=Math.atan2(v-z,x-u)
  for(const t of stations){
    const a=lerp(x,u,t),b=lerp(z,v,t)
    museumBenches.push(new Frame(a+.868*Math.sin(yaw),b+.868*Math.cos(yaw),yaw))
  }
}
// The entrance flares from eight units at the sill to twelve at the
// soffit. Four lights span the recessed doorway. The inclined end wedges
// meet the ground outside the last full bay, at the ends of the sill.
export function lobbyBase(i:number):V3{
  return [i*doorPitch,0,0]
}
export function lobbyHead(i:number):V3{
  return [i*.9774-.057,4.2564+.00856*i,1.7555-.00062*i]
}
export function lobbyJamb(i:number):V3{
  const [x,y,z]=lobbyHead(i)
  return [lerp(i*doorPitch,x,transom/y),transom,z*transom/y]
}
const lobbyPoint=([x,y,z]:V3):V3=>{
  const [u,v]=museumEntry.world(x,z)
  return [u,y+museumLevel,v]
}
export const foot=[lobbyPoint(lobbyBase(-4)),lobbyPoint(lobbyBase(4))]
export const soffit=[lobbyPoint(lobbyHead(-6)),lobbyPoint(lobbyHead(6))]
// Each return is a triangle. On the right the thirteen sloping lights
// can be counted. The tip behind the screen on the left is approximate.
export const tips:V3[]=[[-8.354,museumLevel,-27.688],[9.275,museumLevel,-34.797]]
export const rim:V3[]=[[-9.741,21.839,4.156],[11.793,21.205,-3.733],[24.175,18.761,-51.557],
  [32.38,12.105,-59.734],[36.206,11.111,-73.923],[5.439,25.363,-94.589],
  [-13.32,27.75,-80.468],[-21.891,22.842,-63.707]]
export const shell:V3[]=[[-7.662,10.978,-1.458],[10.064,11.294,-7.573],
  [17.137,museumLevel,-41.935],[27.982,museumLevel,-53.818],[31.912,museumLevel,-67.35],
  [-4.143,museumLevel,-75.87],[-6.194,museumLevel,-74.199],[-15.589,museumLevel,-59.606]]
// The southwest elevation in the WJ03 panorama has two edges below
// the high tip. The lower one cuts across the notional corner of the
// two walls. The dimensions of its hidden return are estimates.
const onEdge=(a:V3,b:V3,t:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
const south=onEdge(shell[4],shell[5],.62644),turn=onEdge(shell[5],rim[5],.2824)
const back=onEdge(shell[6],rim[6],.14234),east=onEdge(shell[6],shell[7],.394)
export const museumBase:V2[]=[...foot,tips[1],...shell.slice(2,5),south,east,shell[7],tips[0]]
  .map(([x,,z])=>[x,z])

// Follow each lower edge from left to right, then return along the rim.
export const cladding=rim.map((p,i):V3[]=>{
  const j=(i+1)%rim.length
  const base=i===4?[shell[i],south,turn]:i===5?[turn,back]:i===6?[back,east,shell[j]]:[shell[i],shell[j]]
  return [...base,rim[j],p]
})

export const underside:V3[][]=[
  [shell[1],shell[0],...soffit],
  [shell[1],soffit[1],tips[1]],
  [shell[1],tips[1],shell[2]],
  [soffit[0],shell[0],tips[0]],
  [tips[0],shell[0],shell[7]],
  [south,east,back,turn],
]

/** The footprint at head height grows beyond the sill. Clip each inclined
 * return and the two low soffits at the required clearance. Projecting the
 * entire roof here would close off the public passage to the entrance. */
export function museumWalls(mark:(p:V2[])=>void) {
  stairWalls(mark)
  mark(museumBase)
  const limit=museumLevel+1.94
  const band=(points:V3[])=>{
    const outline:V2[]=[]
    let previous=points.at(-1)!
    for(const p of points){
      if((p[1]<limit)!==(previous[1]<limit)){
        const t=(limit-previous[1])/(p[1]-previous[1])
        outline.push([lerp(previous[0],p[0],t),lerp(previous[2],p[2],t)])
      }
      if(p[1]<limit)outline.push([p[0],p[2]])
      previous=p
    }
    if(outline.length>2)mark(outline)
  }
  for(const wall of cladding.slice(1))band(wall)
  for(const panel of underside)band(panel)
  for(let i=0;i<2;i++){
    band([foot[i],soffit[i],tips[i]])
    const s=i===0?-1:1
    // Keep the actual four-door recess open up to the vertical leaves.
    band([foot[i],lobbyPoint(lobbyBase(s*2)),lobbyPoint(lobbyJamb(s*2)),soffit[i]])
  }
}
