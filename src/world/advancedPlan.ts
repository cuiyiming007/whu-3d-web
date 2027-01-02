import { Frame, type V2, clamp, inside } from './math.ts'

// The two wings of Yupeng run parallel to the service road. The public
// porch faces Xuefu East Road between them. The small south door is in
// the side of the left wing.
export const yupeng=new Frame(9.886,62.65,Math.PI/2+.1261)
// The upper floor bridges the entrance. The main glass doors, flanking
// recesses and column line are all set back behind its face.
export const yupengEntry={edge:21.319,width:10.039,rise:.309,run:.816,glass:-4.186,apron:4.702}
export const yupengPiers=4.229
export const yupengWing={half:21.946,depth:21.709,tower:11.994,recess:3.167,bay:2.384}
export const yupengLevels={ground:4.063,pitch:4.155,ninth:3.681,rise:2.188}
export const studyRise=5.55
export const stairs={l:-1.828,r:9.757,n:-42.386,s:-29.231}
export const screenX=[-.328,6.976,14.28]
export const screenFace=-72.967
export const opening=[-70.679,-67.468] as const
export const screenBack=-50.624
export const porchCentre=(screenX[0]+screenX[1])/2
export const eaveHeight=23.419,ridgeHeight=29.285
export const deckHeight=21.368,soffit=8.676
export const floors=[.075,5.496,9.445,13.42,17.392,deckHeight]
export const northEnd=36.14
export const studyCourt:V2[]=[
  [-22.558,-6.933],[-4.838,-10.184],[-7.714,-42.381],
  [12.861,-42.381],[13.239,-.084],[-24.346,6.634],
]
export const studyWing:V2[]=[
  [-23.136,26.335],[36.386,17.579],[36.386,-33.965],[18.178,-34.165],[18.788,.98],[-25.565,6.901],
]
export const studyNorth:V2[]=[
  [-24.058,-8.058],[-5.147,-10.943],[-11.158,-49.304],[northEnd,-47.529],[northEnd,-66.437],[-32.735,-67.562],
]
// In plan, the front glass room has a rounded nose, followed by a separate
// stair projecting towards the inner court. Their radii differ considerably.
export const glassHall:V2[]=[
  [32.161,-64.422],[30.881,-64.863],[26.984,-66.227],[25.435,-66.496],
  [24.242,-66.445],[23.081,-66.188],[21.924,-65.644],[20.923,-64.802],
  [20.071,-63.597],[19.542,-62.269],[19.304,-60.953],[19.294,-57.403],[32.136,-57.205],
]
export const stairDrum:V2[]=[
  [18.502,-55.125],[18.417,-49.669],[18.526,-48.858],[18.83,-48.156],
  [19.235,-47.619],[19.821,-47.149],[20.579,-46.84],[21.452,-46.743],
  [22.226,-46.846],[22.948,-47.124],[23.571,-47.615],[24.019,-48.246],
  [24.273,-48.987],[24.334,-50.136],[24.389,-55.096],
]
// Upper floors wrap across the ground-floor passage. The end walls of
// the passage follow the same grid as the front and inner elevations.
export const studyFacades:V2[][]=[
  [[14.993,-63.571],[-29.668,-64.23],[-21.928,-11.652],[-6.873,-14.027],[-11.939,-50.839],[14.993,-50.174]],
  [[-20.508,22.697],[33.337,14.588],[33.678,-31.063],[20.047,-31.114],[20.578,2.536],[-22.993,9.47]],
]
export const studyPassage={left:16.627,right:30.27}
export const serviceDoor={x:26.493,z:-52.341,width:4.178,depth:3.239}
export const studyEntry:V2[]=[[-4.064,20.22],[-6.055,6.915],[7.424,4.813],[9.427,18.189]]
export const stairGap=1.361
export const stairFlight=(stairs.s-stairs.n-stairGap)/2
export function studyFloor(u:number,v:number) {
  if(u>=stairs.l&&u<=stairs.r&&v>=stairs.n&&v<=stairs.s){
    const t=clamp((v-stairs.n)/stairFlight)+clamp((v-stairs.n-stairFlight-stairGap)/stairFlight)
    return .087+(studyRise-.087)*.5*t
  }
  if(inside(studyCourt,u,v))return studyRise
  const d=serviceDoor
  if(Math.abs(u-d.x)<d.width/2&&v>d.z&&v<d.z+d.depth)
    return .087+.325*clamp((d.z+d.depth-v)/1.044)
}

export function instituteWalls(mark:(p:V2[])=>void){
  const rect=(l:number,r:number,n:number,s:number,f?:Frame)=>{
    const corners:V2[]=[[l,n],[r,n],[r,s],[l,s]]
    mark(f?corners.map(p=>f.world(...p)):corners)
  }
  const e=yupengEntry,{tower,half,depth,bay,recess}=yupengWing
  const setback=e.edge+e.glass
  rect(-tower,tower,-setback,setback,yupeng)
  for(const s of [-1,1]){
    const x=s*(half+tower)/2,w=(half-tower)/2
    rect(x-w,x+w,-depth+recess,depth-recess,yupeng)
    for(const t of [-1,1])rect(x+t*(w-bay/2)-bay/2,x+t*(w-bay/2)+bay/2,-depth,depth,yupeng)
    for(const end of [-1,1]){
      const a=s*yupengPiers,z=end*(e.edge-1.996)
      rect(a-.511,a+.511,z-.511,z+.511,yupeng)
    }
  }
  // High windows behind the doorways are not extra passages.
  for(const x of screenX){
    rect(x-.478,x+.478,screenFace,opening[0])
    rect(x-.478,x+.478,opening[1],screenBack)
  }
  mark([[-30.961,-66.036],[-7.461,-65.618],[-7.194,-50.172],[-9.284,-50.204],
    [-5.724,-11.518],[-23.682,-8.458],[-24.042,-8.071],[-32.38,-65.875]])
  mark(glassHall)
  mark(stairDrum)
  rect(32.052,35.89,-62.142,-57.147)
  rect(24.372,28.732,-55.279,-52.369)
  rect(28.621,northEnd,-57.388,-48.323)
  rect(northEnd-.418,northEnd,-66.637,-47.463)
  const [a,b,c,d,h,f]=studyFacades[1]
  const [l,p,q,t]=studyEntry
  mark([a,l,p,f])
  mark([t,b,c,d,h,q])
  for(const u of [-4.771,12.624])rect(u-.543,u+.543,-21.417,-10.005)
  for(let i=0;i<studyCourt.length;i++){
    if(i===2)continue
    const a=studyCourt[i],b=studyCourt[(i+1)%studyCourt.length]
    const dx=b[0]-a[0],dz=b[1]-a[1],q=.196/Math.hypot(dx,dz)
    mark([[a[0]-q*dz,a[1]+q*dx],[b[0]-q*dz,b[1]+q*dx],[b[0]+q*dz,b[1]-q*dx],[a[0]+q*dz,a[1]-q*dx]])
  }
  // Retaining walls around the raised court. The cross passage in front
  // of the stairs must remain at street level.
  rect(-8.217,stairs.l,-42.381,-41.92)
  rect(stairs.r,studyCourt[3][0],-42.381,-41.92)
  for(const u of [stairs.l,stairs.r])rect(u-.219,u+.219,-42.329,-29.105)
}
