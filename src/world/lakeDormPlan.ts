import { Frame, lerp, type V2 } from './math.ts'

export const first='103940879',second='103940873',third='103945444'
export const fourth='103947040',fifth='103947038',sixth='103947044'
export const seventh='r8126469-0',eight='r20205018-0'
export const thirteen='1337114130',fourteen='953298298'

// The narrow east leg closes the gap between Nos. 9 and 10. Include
// it in the same building family even though it has no separate name.
export const paired=new Set(['103947045','103947049','953298296','306379145','306379146'])
export const blueEaves=new Set([...paired,thirteen,fourteen])

// The blue eaves stop at the two raised stairs. The metal skirt, the
// fascia and the windows must all follow the same pair of openings.
export function stairBays(id:string,i:number,w:number){
  if(!(id==='306379145'&&i===3||id==='306379146'&&i===2))return
  const n=16,p=(w-.743)/n,a=p*(n-3)*.5,d=p*.476
  const spans:V2[]=[[-w/2,-a-d],[-a+d,a-d],[a+d,w/2]]
  return {n,p,a,d,spans}
}

// Vertex numbers used by the roof plan, return walls and stair heads
// start at a physical corner. Map edits may rotate a way's first node.
const start:Record<string,V2>={
  [first]:[537.1,1.5],[thirteen]:[601.6,-112.3],[fourteen]:[625.5,77],
  '103947045':[644.6,-178],'103947049':[659.9,-132.4],'953298296':[677.2,-126.1],
  '306379145':[590.7,-225.3],'306379146':[585.6,-206.4],
}
export function orientLake(id:string,p:V2[]){
  const anchor=start[id]
  if(!anchor)return p
  const d=([x,z]:V2)=>Math.hypot(x-anchor[0],z-anchor[1])
  const i=p.reduce((best,v,j)=>d(v)<d(p[best])?j:best,0)
  return i?[...p.slice(i),...p.slice(0,i)]:p
}

// Nos. 1, 13 and 14 have no entrance nodes. Place the door of No. 1 in
// the recess on the path from the dining hall. This is a reconstruction,
// like the ends of the two new blocks, not a surveyed location.
export function lakeEntrance(id:string,edges:{width:number,frame:Frame}[]){
  if(id===first)return edges.find(e=>e.frame.c<-.9&&e.width>6&&e.width<8&&e.frame.x>590)
  if(id===thirteen||id===fourteen)
    return edges.find(e=>e.frame.s<-.87&&e.width>16&&e.frame.x<630)
}

// Four sleeping wings and the three intervening stair bays, ordered
// uphill to downhill. Each ring follows the OUTWARD-facing edges, then
// crosses to the opposite wall at the re-entrant corner. Rises are in
// storeys relative to the eastern block. Landings can span a half flight.
export const levels=[
  {rise:4,ring:[0,1,2,3,24]},
  {rise:3.5,ring:[3,4,22,23,24]},
  {rise:3,ring:[4,5,6,20,21,22]},
  {rise:2,ring:[6,7,18,19,20]},
  {rise:1.5,ring:[7,8,9,16,17,18]},
  {rise:.5,ring:[9,10,14,15,16]},
  {rise:0,ring:[10,11,12,13,14]},
]
export function riseFor(i:number){
  return levels.find(({ring})=>ring.some((k,j)=>k===i&&ring[(j+1)%ring.length]===(i+1)%25))!.rise
}

export const fourteenNorth=new Frame(657.9,64.25,2.95186105565)
export const twelveSouth=new Frame(576.3,-162.55,-.742707796427)

// The circular sign in the west return reads 1、2单元. The blue board at
// the low end reads 四单元. Register both in the gaps between sleeping
// wings. No door nodes fix the exact locations on this footprint.
export const jointDoor=new Frame(540.7,3.95,3.1243529824)
export const fourthDoor=new Frame(597.25,13.1,2.9976672042)
export const jointLevel=22.535,fourthLevel=11.983
export const jointSteps={x:.226,half:2.572,edge:2.078,n:10,rise:.151,run:3.689,toe:1.328}
const foot=jointSteps.edge+jointSteps.run
// The landing is level. A short splay at the foot picks up the crossfall
// of the street. Use the same grade at its outer edge in drawing and walking.
export function jointApron(u:number,t:number){
  const {x,half,rise,n}=jointSteps,a=x-half
  return lerp(jointLevel-n*rise,20.671+.109*a,t)+.109*Math.max(0,u-a-2*half*(1-t))
}
// Below unit 4 the street falls away to the left. The two columns
// stand on a level threshold. Continue the brickwork to street grade
// with a splayed fan, using its rendered diagonals for walking as well.
export const apronX=[-4.58,-1.22,2.62,4.06],apronZ=[0,.96,3.84,6.24]
export function apronCorner(i:number,j:number){
  const u=apronX[i],v=apronZ[j],street=11.562+.157*u-.021*v
  if(i===0||i===3||j===3)return street
  return lerp(fourthLevel,street,j===2?.56:0)
}
function fourthFloor(x:number,z:number){
  const [u,v]=fourthDoor.local(x,z)
  if(u<apronX[0]||v<0)return
  const i=apronX.findIndex((a,k)=>k>0&&u<=a)-1
  const j=apronZ.findIndex((a,k)=>k>0&&v<=a)-1
  if(i<0||j<0)return
  const s=(u-apronX[i])/(apronX[i+1]-apronX[i]),t=(v-apronZ[j])/(apronZ[j+1]-apronZ[j])
  return Math.min(1-s,t)*apronCorner(i,j+1)+Math.min(s,1-t)*apronCorner(i+1,j)+
    (s+t<=1?(1-s-t)*apronCorner(i,j):(s+t-1)*apronCorner(i+1,j+1))
}
export function jointFloor(x:number,z:number){
  if(x>592&&x<604&&z>5.8&&z<14)return fourthFloor(x,z)
  if(x<535||x>546||z< -4||z>4.243)return
  const [u,v]=jointDoor.local(x,z),s=jointSteps
  if(Math.abs(u-s.x)>s.half||v<0||v>foot+s.toe)return
  if(v<=s.edge)return jointLevel
  if(v>foot)return jointApron(u,(v-foot)/s.toe)
  return jointLevel-Math.floor((v-s.edge)*s.n/s.run)*s.rise
}
export function jointWalls(mark:(p:V2[])=>void){
  const s=jointSteps
  for(const side of [-1,1]){
    const u=s.x+s.half*side
    mark([jointDoor.world(u,0),jointDoor.world(u,foot+.104)])
  }
  // The west post projects in front of the entrance. The east door
  // has two narrower posts flanking the glazing.
  for(const [u,v,r] of [[-2.068,.291,.163],[2.649,.291,.163]]){
    mark([jointDoor.world(u-r,v),jointDoor.world(u+r,v)])
  }
  for(const u of [-1.109,2.636])mark([fourthDoor.world(u-.176,.44),fourthDoor.world(u+.176,.44)])
}
