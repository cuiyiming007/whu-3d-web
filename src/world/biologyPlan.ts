import { clamp, lerp, type V2 } from './math.ts'

/** The northwestern theatre is centred on the link between the two end
 * towers. The glazing in its central recess is a window, not an entrance. */
export const drum={x:-8.04,z:44.026,rx:14.788,rz:12.324,recess:54.294,landing:.864}
export const frontArc=(a:number,d=0):V2=>[drum.x+(drum.rx+d)*Math.sin(a),drum.z+(drum.rz+d)*Math.cos(a)]
export const labDoor={x:33.349,z:-18.32,high:1.318,sill:-14.617,left:-4.881,right:3.501}

// The footprint here turns through a semicircle. The arc, its drum and
// the oblique courtyard elevation all share the same axis.
export const wingAngle=63.155*Math.PI/180,wingEnd=25.486
export const tower={x:45.942,z:-17.137,r:3.587}
export const turnBays=12
export const labTurn:V2[]=Array.from({length:turnBays+1},(_,i)=>{
  const a=wingAngle+(i/turnBays-1)*Math.PI
  return [tower.x-tower.r*Math.sin(a),tower.z-tower.r*Math.cos(a)]
})
export const wingCorner=labTurn[turnBays]
export const wingDepth=(wingCorner[0]-wingEnd)/Math.cos(wingAngle)
export const wingFoot:V2=[wingEnd,wingCorner[1]+wingDepth*Math.sin(wingAngle)]
export const wingRoof=14.172,wingTop=17.251,lowLip=16.079,slopeRun=21.382

// The curved terrace meets the head of the lower flight. The second,
// straight flight leads to the recessed glass doors of the Yifu building.
export const lip=2.042,turn=Math.PI/4
export const [stepLeft,stepHead]=frontArc(turn,lip)
export const stepRight=17.587
export const run=1.402
export const frontSteps=(x:number)=>{
  const t=x-stepLeft
  return stepHead+run+Math.min(1,t/4.97)*(2.525-.825*Math.cos(t*.555))-.34*Math.sin(t*.848)
}
export const innerSteps=()=>51.237
export const innerLeft=7.741,yifuLevel=1.539
export const eastDoor={x:-6.812,z:-30.378,rise:.916,half:4.636,run:2.226,recess:1.536,opening:3.483}
export const eastFoot=(x:number)=>5.842-.433*(x/eastDoor.half)**2
export const rampHeight=(x:number)=>lerp(eastDoor.rise,.087,clamp((Math.abs(x)-eastDoor.half)/(10.777-eastDoor.half)))
export const rearSteps=(x:number)=>-26.355+.676*Math.sin((x-31.029)*.593)
export const bioGarden=(x:number)=>63.416+.79*Math.sin(x*.38)+.19*x-.0036*x*x
export const garden=[-37.583,19.386] as const

export function labWalls(mark:(pts:V2[])=>void) {
  const block=(l:number,r:number,b:number,f:number)=>mark([[l,b],[r,b],[r,f],[l,f]])
  block(-40.219,-23.304,-37.62,43.08)
  block(7.173,25.486,-37.452,39.957)
  block(-23.304,7.173,27.578,43.08)
  const door=eastDoor,inner=door.z+door.recess
  block(-23.304,7.173,inner,-4.162)
  block(-23.304,door.x-door.opening,door.z,inner)
  block(door.x+door.opening,7.173,door.z,inner)
  for(const [l,r] of [[-23.304,-19.147],[5.563,7.173]])block(l,r,-37.46,-30)
  block(7,16.673,39,43.756)
  block(3.13,6.676,44.823,49.746)
  block(16.673,24.649,39,43.676)
  for(const side of [-1,1]){
    const u=eastDoor.x+side*3.944
    block(u-.462,u+.462,eastDoor.z-1.141,eastDoor.z+.056)
    const v=eastDoor.x+side*10.816,t=eastDoor.x+side*eastDoor.half
    for(const d of [1.086,2.674])block(Math.min(t,v),Math.max(t,v),eastDoor.z-d-.033,eastDoor.z-d+.033)
  }
  const arc=Array.from({length:49},(_,j)=>frontArc((j-24)*Math.PI/48))
  mark([...arc.slice(0,21),[arc[20][0],drum.recess],[arc[28][0],drum.recess],...arc.slice(28)])
  for(const i of [-12,-4,4,12]){
    const [x,z]=arc[i+24]
    block(x-.323,x+.323,z-.315,z+.341)
  }
  for(const s of [-1,1]){
    const a=.371*s
    const [x,z]=frontArc(a)
    const c=Math.cos(a),q=Math.sin(a)
    mark([[-.588,.012],[.588,.012],[.588,.724],[-.588,.724]].map(([u,v])=>[x+c*u+q*v,z-q*u+c*v]))
    const near=drum.x+1.921*s
    block(near-.516,near+.516,drum.recess,drum.recess+.515)
  }
  const rails=(d:number)=>Array.from({length:37},(_,j)=>frontArc((j-24)*Math.PI/48,d))
  mark([...rails(lip-.192),...rails(lip-.058).reverse()])
  const {x,z,sill,left,right}=labDoor
  const a=x-left,b=x-right
  mark([[24.649,43.676],...labTurn,[a,z-.237],[a,sill],
    [b,sill],[b,z-.237],[wingEnd,z-.237]])
  // Display stands are in front of glass blocks. Keep clear of the
  // side doors, between those stands and the underside of the canopy.
  block(b,a,sill-1.038,sill+.161)
  const p=Array.from({length:41},(_,i)=>lerp(...garden,i/40))
  mark([...p.map((x):V2=>[x,bioGarden(x)]),...p.reverse().map((x):V2=>[x,bioGarden(x)+3.78])])
}

export function labFloor(x:number,z:number) {
  if(x>=25.428&&x<=40.064&&z<=labDoor.sill&&z>=rearSteps(x)-.022)
    return lerp(.087,labDoor.high,clamp((z-rearSteps(x))/2.744))
  const u=Math.abs(x-eastDoor.x),v=eastDoor.z-z
  if(u<eastDoor.opening&&v>=-eastDoor.recess&&v<=0)return eastDoor.rise
  if(u<=10.831&&v>0&&v<5.866){
    if(u<=eastDoor.half&&v<=eastFoot(u)+.019)
      return lerp(.087,eastDoor.rise,clamp((eastFoot(u)-v)/eastDoor.run))
    if(u>eastDoor.half&&v>=1.054&&v<=2.72)return rampHeight(u)
  }
  if(z<39.826||z>59.681)return
  if(x>=innerLeft&&x<=stepRight&&z<innerSteps()+run/8)
    return lerp(drum.landing,yifuLevel,clamp((innerSteps()-z)/run+.125))
  if(x>=stepLeft&&x<=stepRight&&z<=frontSteps(x)+run/8)
    return lerp(.087,drum.landing,clamp((frontSteps(x)-z)/run+.125))
  if(x<stepLeft&&z>=43.032&&((x-drum.x)/(drum.rx+lip))**2+((z-drum.z)/(drum.rz+lip))**2<=1)
    return drum.landing
}
