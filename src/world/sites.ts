import { clamp, distToSegment, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'
import { urbanId, urbanWalls } from './urbanPlan.ts'
import { gradeThird, thirdFloor, thirdWalls } from './thirdPlan.ts'
import { fourthFloor, fourthGate, fourthWalls } from './fourthPlan.ts'
import { fifthFloor, fifthWalls, fifthBridge, bridgeWidth, bridgeFoot, gradeFifth, fanBeds } from './fifthPlan.ts'
import { labFloor, labWalls } from './biologyPlan.ts'
import { centralFloor, centralWalls } from './centralPlan.ts'
import { hallWalls, hallFloor } from './stadiumPlan.ts'
import { collegeStep } from './collegeSites.ts'
import { desk, doorPitch, museumBenches, museumWalls, museumBase, museumPits, museumApron, museumEntry, museumSign, museumSteps,
  museumRails, museumRun, museumLevel } from './museumPlan.ts'
export { museumBase, museumPits, museumApron, museumEntry, museumSign, museumSteps, museumRails,
  museumRun, museumLevel }
import { stairFloor } from './museumStairPlan.ts'

/** All dimensions below are in local metres. The front of each building is +v.
 * Renderers, planting, cameras and the pedestrian surface share these frames. */
type Rect = [left:number, right:number, back:number, front:number]
export class Site extends Frame {
  constructor(readonly id:string, x:number, z:number, yaw:number, readonly base:number,
    readonly pad:Rect, readonly margin=24) { super(x,z,yaw) }
  point(u:number,h:number,v:number):V3 {
    const [x,z]=this.world(u,v)
    return [x,this.base+h,z]
  }
  region([l,r,n,s]:Rect):V2[] {
    return [this.world(l,n),this.world(r,n),this.world(r,s),this.world(l,s)]
  }
  grade(x:number,z:number,y:number) {
    const [l,r,n,s]=this.pad
    const [u,v]=this.local(x,z)
    return lerp(this.base,y,smooth(0,this.margin,Math.max(l-u,u-r,n-v,v-s)))
  }
}
export const CENTRAL=new Site('r19725659-0',-182.2,495.9,-Math.PI/2-.431,9,[-87,99,-67,82],37)
export const BIO=new Site('r19728510-0',-451.9,659.5,-Math.PI/2-.444,4.6,[-44,52,-41,71])
export const MUSEUM=new Site('103752732',-139,314,Math.PI,10,[-26,44,-95,12],26)
export const STADIUM=new Site('869323037',-670,196.1,-.045,1.5,[-65,65,-68,129])
export const ANNEX=new Site('869323038',-692.2,96.9,-.04,1.5,[-21,21,-23,23])
export const T1=new Site('103752729',86,340.5,Math.PI+.042,28,[-24,24,-22,12],15)
export const T2=new Site('103753743',-213.8,78.8,-.322,16.2,[-26,26,-11,20],15)
export const T3=new Site('103948541',-352.9,-13.3,-.068,7.2,[-32,32,-14,19],19)
export const T4=new Site('103752730',-248.9,301.6,.57,10.3,[-41,37,-20,20],19)
export const T5=new Site('103751588',-308.9,370.5,-.45,6,[-55,55,-15,54],24)
export const T6=new Site('103948538',-353.9,38.7,-.062,5.8,[-27,27,-9,18],14)
export const CONSERVATORY=new Site('306232319',-379.75,423.65,-.45,5.64,[-32,21,-20,28],15)

// Coordinates of the stone thresholds double as walking surfaces.
export const firstDoor={x:.35,y:1.761,width:5.702,top:9.154,foot:13.071,base:.112,count:11,
  upper:3,throat:2.312,landing:10.524,turn:1.538}
export const secondDoor={y:.436,width:3.394,ramp:.724,bedEnd:13.963,top:13.542,foot:14.398,base:-.109,count:3}
export const secondPlan={wing:19.36,wingHalf:4.946,center:.298,wingEnd:8.793,front:5.052}
export const sixthCompressors=[4.44,8.552,12.229,16.579,20.609,24.191]
export const sixthDoor={x:.13,y:.397,width:5.782,top:12.093,foot:12.814,base:.109,
  post:2.119,depths:[.493,3.154],side:.538,edge:4.529,
  jamb:.785,inside:1.71,inner:6.114}

const sites=[CENTRAL,BIO,MUSEUM,STADIUM,ANNEX,T1,T2,T3,T4,T5,T6,CONSERVATORY]
export const modernIds = new Set([...sites.map(p=>p.id),urbanId,'1408203764'])

// One island on the axis. The cedar is at opposite edges of the
// east and west oblique photos, in front of the same door.
export const thirdBed={x:1.1,z:20.585,r:4.147}
export const cycleRacks=[[-26.25,-18.29,20.25],[-12.69,-4.36,21.04],[6.56,14.77,21.52]] as const
export const curbPosts=Array.from({length:22},(_,i)=>[-28.635+i*2.419,29.197] as V2)
  .filter(([x])=>Math.abs(x-1.1)>3.593)

export function gradeCampus(x:number,z:number,y:number) {
  if(x< -800 || x>138 || z< -76 || z>795)return y
  // Smooth canopy elevations out of the open ground. Keep the long rise
  // from the gate, with a shallow hollow in the middle of the great lawn.
  if(x< -240&&x> -630&&z>310&&z<655){
    const east=smooth(-512,-293,x)
    const high=1-smooth(336,582,z)
    const grade=3+high*(2.84-.66*east)+.68*east
    const distance=Math.max(-573-x,x+312,368-z,z-600)
    y=lerp(grade,y,smooth(0,50,distance))
  }
  for(const site of sites) {
    if(Math.abs(x-site.x)<166&&Math.abs(z-site.z)<166)y=site.grade(x,z,y)
  }
  if(x> -408&&x< -345&&z>299&&z<379) {
    const [u,v]=T5.local(x,z)
    y=T5.base+gradeFifth(u,v,y-T5.base)
  }
  // The yellow two-storey wing of No. 3 stands on rubble. Keep the
  // rising lane below its low stone parapet, including the terrain
  // samples just outside the east corner and the return at the back.
  if(x> -361&&x< -221&&z> -73&&z<85){
    const [u,v]=T3.local(x,z)
    y=T3.base+gradeThird(u,v,y-T3.base)
  }
  // Flat water bed and promenade, with a shallow transition to the museum.
  if(z>185&&z<330&&x< -31&&x> -194){
    const d=Math.max(-171-x,x+54,206-z,z-302)
    y=lerp(10,y,smooth(0,20,d))
  }
  if(x> -203&&x< -96&&z>287&&z<430){
    const [u,v]=MUSEUM.local(x,z)
    const [a,b]=museumSteps.local(u,v)
    let d=0
    if(!inside(museumApron,u,v)) {
      d=Infinity
      for(let i=0;i<museumApron.length;i++)
        d=Math.min(d,distToSegment(u,v,museumApron[i],museumApron[(i+1)%museumApron.length]))
    }
    // Keep the terrain below every tread. The side path rises naturally.
    const side=Math.max(-7.49+.1336*b-a,a-34.57+.824*b)
    const high=(museumLevel-.104)*(1-smooth(-1,18,b))
    const low=Math.max(0,museumLevel-.106-.394*smooth(-6,1,b)-Math.max(0,b)*.183)
    const h=lerp(low,high,smooth(-2,2.2,side))
    y=lerp(y,MUSEUM.base+h,1-smooth(0,13.2,d))
  }
  return y
}

export function gradeFourth(x:number,z:number,y:number) {
  if(Math.abs(x-T4.x)>47||Math.abs(z-T4.z)>27)return y
  const [u,v]=fourthGate.local(...T4.local(x,z))
  // Join the memorial garden without burying the feet of the lateral ramps.
  const f=smooth(0,3.985,Math.max(-v-1.821,v-11.649-smooth(6,12,Math.abs(u))*1.332,Math.abs(u)-14.971))
  return lerp(T4.base+.212+smooth(6.23,9.94,v)*.117,y,f)
}

/** Fill only enclosed space so that open porches and deep overhangs stay walkable. */
export function newBuildingWalls(mark:(pts:V2[])=>void) {
  const walls=(site:Site,rects:Rect[])=>rects.forEach(rect=>mark(site.region(rect)))
  urbanWalls(mark)
  centralWalls(span=>mark(CENTRAL.region(span)))
  labWalls(outline=>mark(outline.map(p=>BIO.world(...p))))
  const {wing,wingHalf,center,wingEnd,front}=secondPlan
  const inner=wing-wingHalf,outer=wing+wingHalf
  for(const sign of [-1,1]) {
    mark(T2.region([secondDoor.width/2*sign,inner*sign,front,secondDoor.bedEnd]))
    mark(T2.region([inner*sign,outer*sign,center+wingEnd,secondDoor.bedEnd]))
    mark(T2.region([inner*sign,outer*sign,center-wingEnd,center+wingEnd]))
    mark(T1.region([firstDoor.x+sign*firstDoor.throat/2,firstDoor.x+sign*firstDoor.width/2,8.4,firstDoor.landing-.409]))
    mark(T1.region([firstDoor.x+sign*firstDoor.width/2,firstDoor.x+sign*16.77,8.41,9.71]))
    const column=sixthDoor.x+sign*sixthDoor.post,d=sixthDoor.side/2
    for(const v of sixthDoor.depths)mark(T6.region([column-d,column+d,8.2+v-d,8.2+v+d]))
    mark(T6.region([sixthDoor.x+sign*1.631,sixthDoor.x+sign*1.967,8.24,9.569]))
    for(const p of sixthCompressors){
      const x=sixthDoor.x+p*sign
      mark(T6.region([x-.585,x+.585,8.2,8.901]))
    }
  }
  museumWalls(points=>mark(points.map(p=>MUSEUM.world(...p))))
  for(const [x,z,r] of museumPits){
    mark(Array.from({length:24},(_,i)=>MUSEUM.world(x+r*Math.cos(i*Math.PI/12),z+r*Math.sin(i*Math.PI/12))))
  }
  const fixture=(frame:Frame,w:number,back:number,front:number)=>{
    mark([[-w/2,back],[w/2,back],[w/2,front],[-w/2,front]].map(([u,v])=>MUSEUM.world(...frame.world(u,v))))
  }
  fixture(museumEntry,4*doorPitch,-.32,.052)
  fixture(new Frame(...museumEntry.world(...desk),museumEntry.yaw),1.537,-.323,.324)
  fixture(museumSign,17.22,-.99,-.189)
  fixture(new Frame(...museumSign.world(-1.83,.303),museumSign.yaw),17.764,-.81,.81)
  for(const frame of museumBenches)fixture(frame,2.09,-.322,.287)
  for(const [[x,z],[u,v]] of museumRails){
    fixture(new Frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),Math.hypot(u-x,v-z),-.05,.05)
  }
  hallWalls(span=>mark(STADIUM.region(span)),ring=>mark(ring.map(([x,z])=>STADIUM.world(x,z))))
  walls(ANNEX,[[-19.24,19.24,-21.828,21.828]])
  walls(T1,[[-21.1,21.1,-8.4,8.4],[4.024,4.2,11.58,11.746]])
  walls(T2,[[-inner,inner,center*2-front,front],[-1.91,1.91,front,front+.287]])
  thirdWalls(span=>mark(T3.region(span)))
  const {x:cx,z:cz,r}=thirdBed
  mark(Array.from({length:32},(_,k)=>T3.world(cx+r*Math.sin(k*Math.PI/16),cz+r*Math.cos(k*Math.PI/16))))
  for(const [l,r,z] of cycleRacks)mark(T3.region([l,r,z-.956,z+.956]))
  for(const [u,v] of curbPosts)mark(T3.region([u-.11,u+.11,v-.11,v+.11]))
  fourthWalls(poly=>mark(poly.map(p=>T4.world(...p))))
  fifthWalls((l,r,n,s)=>mark(T5.region([l,r,n,s])))
  for(const bed of fanBeds)mark([[-3.7,-1.24],[-3.7,1.24],[3.7,1.24],[3.7,-1.24]]
    .map(([x,z])=>T5.world(...bed.world(x,z))))
  for(const s of [-1,1]) {
    const x=s*(bridgeWidth/2-.029)
    mark([[x-.20,0],[x+.20,0],[x+.20,bridgeFoot],[x-.20,bridgeFoot]]
      .map(([u,v])=>T5.world(...fifthBridge.world(u,v))))
  }
  const fan:V2[]=[]
  for(let i=0;i<=32;i++){
    const a=Math.PI*(i/32-.5)
    fan.push(CONSERVATORY.world(16.813*Math.sin(a),16.813*Math.cos(a)))
  }
  for(let i=0;i<=24;i++){
    const a=Math.PI*(i/24+.5)
    fan.push(CONSERVATORY.world(10.76*Math.sin(a),12.019*Math.cos(a)))
  }
  mark(fan)
  const {inner:back,inside:half,x:axis,jamb}=sixthDoor
  walls(T6,[[-26,26,-8.2,back+.07],[-26,axis-half,back,8.2],[axis+half,26,back,8.2],
    [axis+.593,axis+1.594,back,back+.193]])
  for(const side of [-1,1]){
    mark(T6.region([axis+side*(jamb-.094),axis+side*1.83,8.157,8.584]))
  }
}

export function approachHeight(x:number,z:number):number|null|undefined {
  const entry=collegeStep(x,z)
  if(entry!==undefined)return entry
  if(Math.abs(x-T1.x)<5&&Math.abs(z-T1.z)<15||Math.abs(x-T6.x)<5&&Math.abs(z-T6.z)<14) {
    const site=x>0?T1:T6
    const [u,v]=site.local(x,z),door=site===T1?firstDoor:sixthDoor
    if(site===T6&&Math.abs(u-door.x)<sixthDoor.inside&&v>=sixthDoor.inner&&v<=8.2)
      return T6.base+sixthDoor.y
    if(Math.abs(u-door.x)<door.width/2&&v>8&&v<door.foot){
      if(site===T1){
        const {landing,turn}=firstDoor
        return site.base+(v>landing?lerp(door.base,turn,(door.foot-v)/(door.foot-landing)):
          lerp(turn,door.y,clamp((landing-v)/(landing-door.top))))
      }
      return site.base+lerp(door.base,door.y,clamp((door.foot-v)/(door.foot-door.top)))
    }
  }
  if(Math.abs(x-T4.x)<47&&Math.abs(z-T4.z)<26) {
    const h=fourthFloor(...T4.local(x,z))
    if(h!==undefined)return T4.base+h
  }
  if(Math.abs(x-T5.x)<66&&Math.abs(z-T5.z)<42) {
    const h=fifthFloor(...T5.local(x,z))
    if(h!==undefined)return T5.base+h
  }
  if(Math.abs(x-CENTRAL.x)<85&&Math.abs(z-CENTRAL.z)<85) {
    const level=centralFloor(...CENTRAL.local(x,z))
    if(level!==undefined)return CENTRAL.base+level
  }
  if(Math.abs(x-BIO.x)<78&&Math.abs(z-BIO.z)<72) {
    const level=labFloor(...BIO.local(x,z))
    if(level!==undefined)return BIO.base+level
  }
  if(Math.abs(x+139)<50&&z>266&&z<414) {
    const [u,v]=MUSEUM.local(x,z)
    const [a,b]=museumSteps.local(u,v)
    const stair=stairFloor(a,b)
    if(stair!==undefined)return MUSEUM.base+stair
    if(inside(museumApron,u,v))return MUSEUM.base+museumLevel
  }
  if(Math.abs(x+670)<65&&Math.abs(z-196)<131) {
    const h=hallFloor(...STADIUM.local(x,z))
    if(h!==undefined)return STADIUM.base+h
  }
  if(Math.abs(x-T3.x)<23&&Math.abs(z-T3.z)<21) {
    const h=thirdFloor(...T3.local(x,z))
    if(h!==undefined)return T3.base+h
  }
  if(Math.abs(x-T2.x)<14&&Math.abs(z-T2.z)<15) {
    const [u,v]=T2.local(x,z)
    const {y,top,foot,base,width}=secondDoor
    if(Math.abs(u)<width/2&&v>5.1&&v<foot)return T2.base+lerp(base,y,clamp((foot-v)/(foot-top)))
  }
}
