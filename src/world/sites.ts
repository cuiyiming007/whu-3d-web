import { clamp, distToSegment, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'
import { collegeStep } from './collegeSites.ts'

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
// Local to Wanlin. The lakeside flight runs perpendicular to the bevelled
// glass end. The paved apron wraps around to meet the path on the west.
export const museumSteps=new Frame(2.28,2.2,.414)
export const museumEntry=new Frame(-.88,-24.78,-.417)
export const museumSign=new Frame(15.41,-28.83,1.287)
export const museumLevel=3.04, museumRun=9.74, museumHalf=14.72
export const museumApron:V2[]=[
  museumSteps.world(-museumHalf,0),museumSteps.world(museumHalf,0),
  [22.42,-.5],[28.26,-14.71],[44.4,-76.8],[1.5,-98.1],
  [-15.4,-92.7],[-27.4,-59],[-27.34,-39.8],[-16.04,5.4],
]
// The west railing stops short of the path from the plaza to Keji Road.
export const museumRails=[3,4,6,7,8].map((i):[V2,V2]=>{
  const [x,z]=museumApron[i],[u,v]=museumApron[i+1]
  const t=i===3?.174:0
  return [[lerp(x,u,t),lerp(z,v,t)],[u,v]]
})
// Only the low, tapered glass lobby and the grounded tail touch the plaza.
export const museumBase:V2[]=[
  [-6.65,-27.6],[4.9,-22.48],[8.17,-26.24],[9.83,-38.5],
  [12,-47.9],[22.91,-62.4],[24.54,-76.2],[3.27,-86.8],
  [-9.63,-76.9],[-15.55,-61.5],[-11.36,-35.1],
]
export const STADIUM=new Site('869323037',-670,196.1,-.045,1.5,[-65,65,-68,129])
export const ANNEX=new Site('869323038',-692.2,96.9,-.04,1.5,[-21,21,-23,23])
export const T1=new Site('103752729',86,340.5,.042,28,[-24,24,-12,22],15)
export const T2=new Site('103753743',-213.8,78.8,-.322,16.2,[-26,26,-11,20],15)
export const T3=new Site('103948541',-352.9,-13.3,-.068,7.2,[-32,32,-14,19],19)
export const T4=new Site('103752730',-248.9,301.6,.57,10.3,[-41,37,-20,20],19)
export const T5=new Site('103751588',-308.9,370.5,-.45,6,[-55,55,-15,54],24)
export const T6=new Site('103948538',-353.9,38.7,-.062,5.8,[-27,27,-9,18],14)
export const CONSERVATORY=new Site('306232319',-379.75,423.65,-.45,5.64,[-32,21,-20,28],15)

const sites=[CENTRAL,BIO,MUSEUM,STADIUM,ANNEX,T1,T2,T3,T4,T5,T6,CONSERVATORY]
export const modernIds = new Set(sites.map(p=>p.id))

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
    const cut=(1-smooth(-8,5,b))+(smooth(museumHalf-2,museumHalf+5,Math.abs(a)))
    y=lerp(y,MUSEUM.base+(museumLevel-.22)*Math.min(cut,1),1-smooth(0,13.2,d))
  }
  return y
}

// The low western wings surround two open reading courts. The last number
// counts the window bands, excluding the little room under the roof.
export const libraryWings:[...Rect,number][]=[
  [-76,-34,0,44.8,10],[-82.6,-4,44.8,58.6,3],[-4,32,46.2,58.6,3],
  [32,69,33,58.6,5],[-4,69,-16.3,33,3],[-4,32,33,46.2,3],
  [13,69,-29,-16.3,4],[35.4,95.6,-30.4,6,5],[-16,35.4,-66,-29,6],
  [-51.7,-33.9,-29.6,0,4],[-83.5,-33.4,-51.9,-15.1,4],
  [-33.9,-15.9,-38,-29.6,3],[-34,-3,-9.5,-2.7,2],
]
export const bioWings:[...Rect,number][]=[
  [-40,-23.3,-37.6,43,6],[7.2,25.5,-37.4,43.5,6],
  [-23.3,7.2,-30.4,-4.1,5],[-23.3,7.2,27.6,43,5],
]
export const bioLab:V2[]=[[23.5,43],[51.3,-16.8],[50.6,-21.1],[47.3,-23.5],[23.5,-23.9]]
export const labDrum={u:-4.4,v:39.7,r:16.3}
export const colonnades=[{x:-40.6,w:30,cols:7},{x:13.7,w:36,cols:8}]

/** Fill only enclosed space so that open porches and deep overhangs stay walkable. */
export function newBuildingWalls(mark:(pts:V2[])=>void) {
  const walls=(site:Site,rects:Rect[])=>rects.forEach(rect=>mark(site.region(rect)))
  for(const [l,r,n,s] of libraryWings)mark(CENTRAL.region([l,r,n,s]))
  for(const [l,r,n,s] of bioWings)mark(BIO.region([l,r,n,s]))
  for(const sign of [-1,1]) {
    for(const u of [13.7+22*sign,-40.6+18.4*sign])mark(CENTRAL.region([u-2,u+2,69.25,74.75]))
    const u=labDrum.u+sign*7.4
    mark(BIO.region([u-6,u+6,58.2,60.8]))
    const edge=sign*(museumHalf+.334)
    mark([[edge-.34,-.08],[edge+.34,-.08],[edge+.34,museumRun+.25],[edge-.34,museumRun+.25]]
      .map(([a,b])=>MUSEUM.world(...museumSteps.world(a,b))))
    for(const [site,center,v,w] of [[T1,13.56,14.11,10.47],[T2,15.79,12.11,5.85],
      [T6,12.99,12.97,9.7]] as const)
      mark(site.region([sign*center-w/2,sign*center+w/2,v-1.1,v+1.1]))
  }
  mark(bioLab.map(p=>BIO.world(...p)))
  mark(museumBase.map(p=>MUSEUM.world(...p)))
  const fixture=(frame:Frame,w:number,back:number,front:number)=>{
    mark([[-w/2,back],[w/2,back],[w/2,front],[-w/2,front]].map(([u,v])=>MUSEUM.world(...frame.world(u,v))))
  }
  fixture(museumEntry,6.41,-.32,1.31)
  fixture(museumSign,15.68,-.64,.64)
  for(const [[x,z],[u,v]] of museumRails){
    fixture(new Frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),Math.hypot(u-x,v-z),-.05,.05)
  }
  walls(STADIUM,[[-45.8,45.8,-46,46],[-24,24,-51.4,51.4],[-33,33,-48.9,48.9]])
  walls(ANNEX,[[-20,20,-22,22]])
  walls(T1,[[-21.1,21.1,-8.4,8.4]])
  for(let i=0;i<10;i++) {
    const u=(i/9-.5)*40.4
    mark(T1.region([u-.46,u+.46,10.12,11.03]))
  }
  walls(T2,[[-25,-13.3,-9.4,9.4],[13.3,25,-9.4,9.4],[-13.3,13.3,-4.4,5.1]])
  walls(T3,[[-30.5,30.5,-8.3,1.2],[-19,18.3,-12.2,-8.3],[-30.5,-12,1.2,3.4],
    [18,30.5,1.2,3.4],[17,21,1.2,12.1],[-6.7,8.9,1.2,6.33],[-22,-12,7.9,10.1]])
  for(let i=-6;i<=6;i++)mark(T3.region([4.8*i-.31,4.8*i+.31,4.78,5.32]))
  walls(T5,[[-53.6,53.6,-10.8,10.8],[-9,11.2,-42.5,-10.8],[-11,11,10.8,11.7]])
  for(const s of [-1,1]){
    const rack=1.2+s*13.85
    walls(T5,[[s*25.5-14,s*25.5+14,10.7,17.25],[rack-9.12,rack+9.12,21.88,23.59]])
  }
  const fan:V2[]=[]
  for(let i=0;i<=32;i++){
    const a=Math.PI*(i/32-.5)
    fan.push(CONSERVATORY.world(17.12*Math.sin(a),17.12*Math.cos(a)))
  }
  for(let i=0;i<=24;i++){
    const a=Math.PI*(i/24+.5)
    fan.push(CONSERVATORY.world(9.29*Math.sin(a),10.15*Math.cos(a)))
  }
  mark(fan)
  walls(T6,[[-26,26,-8.2,8.2],[-6.2,6.2,-9.5,9.5]])
}

export function approachHeight(x:number,z:number):number|null|undefined {
  const entry=collegeStep(x,z)
  if(entry!==undefined)return entry
  if(Math.abs(x-T5.x)<23&&Math.abs(z-T5.z)<27) {
    const [u,v]=T5.local(x,z)
    if(Math.abs(u)<8.7&&v>=11.65&&v<=18.74)return T5.base+.078+.91*clamp((18.74-v)/2.87)
  }
  if(Math.abs(x+225)<91&&Math.abs(z-456)<92) {
    const [u,v]=CENTRAL.local(x,z)
    for(const {x:cx,w,cols} of colonnades)if(Math.abs(u-cx)<w/2+.15&&v>=58.6&&v<=69.4){
      if(Math.abs(v-64.25)<.9) {
        const pitch=(w-2)/(cols-1),a=u-cx+(w-2)/2
        if(Math.abs(a-pitch*Math.round(a/pitch))<.97)return null
      }
      return CENTRAL.base+.085+clamp((69.4-v)/4.1)*1.54
    }
  }
  if(Math.abs(x+490)<44&&Math.abs(z-638)<43) {
    const [u,v]=BIO.local(x,z)
    if(Math.hypot(u-labDrum.u,v-labDrum.v)<labDrum.r+.3)return null
  }
  if(Math.abs(x+139)<50&&z>290&&z<414) {
    const [u,v]=MUSEUM.local(x,z)
    const [a,b]=museumSteps.local(u,v)
    if(Math.abs(a)<museumHalf&&b>=0&&b<=museumRun)
      return MUSEUM.base+lerp(museumLevel,.115,b/museumRun)
    if(inside(museumApron,u,v))return MUSEUM.base+museumLevel
  }
  if(Math.abs(x+670)<65&&Math.abs(z-196)<116) {
    const [u,v]=STADIUM.local(x,z)
    if(Math.abs(u)<46&&Math.abs(v)>45&&Math.abs(v)<=67)
      return STADIUM.base+.09+clamp((67-Math.abs(v))/10)*1.5
  }
  if(Math.abs(x-T3.x)<14&&Math.abs(z-T3.z)<15) {
    const [u,v]=T3.local(x,z)
    if(Math.abs(u-1.1)<8&&v>6.2&&v<9.56)return T3.base+.084+.85*clamp((9.55-v)/2.2)
  }
  if(Math.abs(x-T2.x)<14&&Math.abs(z-T2.z)<15) {
    const [u,v]=T2.local(x,z)
    if(Math.abs(u)<4.73&&v>=5.1&&v<8.6){
      if(Math.abs(u)>3.62&&Math.abs(v-6.48)<.84)return null
      return T2.base+.074+.58*clamp((8.59-v)/1.62)
    }
  }
}
