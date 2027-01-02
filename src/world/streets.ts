import { Model, Skin } from './mesh.ts'
import { clamp, distToSegment, lerp, type V2 } from './math.ts'
import type { Relief, CampusData } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'
import { ADMIN } from './terrain.ts'
import { accessWay, atSquareBend, squareWidths, streetPlan } from './streetPlan.ts'
import { roadEnd } from './fieldStairPlan.ts'
import { station } from './stationPlan.ts'
import { windDoor, windHall } from './guiWestPlan.ts'
import { club } from './clubPlan.ts'
import { hall, treeFlight } from './meiDiningPlan.ts'
import { hydraulics, hydroDoor, hydroHalf, hydroRun, hydroTop } from './heritageSites.ts'
import { pave } from './pavement.ts'
import { sides } from './details.ts'
import { BIO, CENTRAL } from './sites.ts'
import { tuan, doorways, stepToe } from './butterflyPlan.ts'
import { colonnades } from './centralPlan.ts'
import { villas } from './villaPlan.ts'
import { centre } from './gongxuePlan.ts'
import { canteen } from './songDiningPlan.ts'
import { blueMoon } from './blueMoonPlan.ts'
import { stadium } from './songyuanStadiumPlan.ts'
import { engineeringLibrary, song3, song5, song9, song10, labs } from './songyuanRows.ts'
import { urban, nearUrban } from './urbanPlan.ts'
import { hubinTurn } from './specimenPlan.ts'
import { blocksEntrance, doors as collegeDoors } from './collegeSites.ts'
import { bankAt, nearLingbo, PIER, span, LAKE_GATE } from './lingboPlan.ts'

/** A road centreline with lengths in metres. The shared transverse vectors
 * give adjoining strips the same corners, even on a curved section. */
export class Road {
  readonly along=[0]
  readonly normal:V2[]=[]
  readonly length:number
  readonly junctions:number[]=[]
  readonly crossings:number[]=[]
  constructor(readonly name:string,readonly pts:V2[],readonly width:number,readonly divided:boolean) {
    const edges:V2[]=[]
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=Math.hypot(dx,dz)
      this.along.push(this.along[i-1]+len)
      edges.push([-dz/len,dx/len])
    }
    this.length=this.along[this.along.length-1]
    for(let i=0;i<pts.length;i++) {
      const [a,b]=edges[Math.max(0,i-1)],[c,d]=edges[Math.min(i,edges.length-1)]
      const m=Math.max(1+a*c+b*d,.71)
      this.normal.push([(a+c)/m,(b+d)/m])
    }
  }
  locate(s:number) {
    let i=0
    while(i<this.pts.length-2&&this.along[i+1]<s)i++
    return i
  }
  point(s:number,v=0,i=this.locate(s)):V2 {
    return this.interpolate(s,i,v,v)
  }
  private interpolate(s:number,i:number,l:number,h:number):V2 {
    const t=(s-this.along[i])/(this.along[i+1]-this.along[i])
    const [a,b]=this.normal[i],[c,d]=this.normal[i+1]
    return [lerp(this.pts[i][0]+a*l,this.pts[i+1][0]+c*h,t),
      lerp(this.pts[i][1]+b*l,this.pts[i+1][1]+d*h,t)]
  }
  // The lane tapers between the gym and the square. Scale at the
  // vertices so every band and crossing meets the same straight edge.
  halfAt(s:number,i=this.locate(s)) {
    const h=this.width*.5
    if(!atSquareBend(this.pts)||i>=squareWidths.length-1)return h
    return lerp(squareWidths[i],squareWidths[i+1],(s-this.along[i])/(this.along[i+1]-this.along[i]))
  }
  strip(s:number,v:number,i=this.locate(s)){
    if(!atSquareBend(this.pts)||i>=squareWidths.length-1)return this.point(s,v,i)
    const ratio=2*v/this.width
    return this.interpolate(s,i,ratio*squareWidths[i],ratio*squareWidths[i+1])
  }
  near(x:number,z:number) {
    let start=0,distance=Infinity
    for(let i=1;i<this.pts.length;i++) {
      const a=this.pts[i-1],b=this.pts[i]
      const dist=distToSegment(x,z,a,b)
      if(dist<distance) {
        distance=dist
        const dx=b[0]-a[0],dz=b[1]-a[1]
        start=this.along[i-1]+clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))*Math.hypot(dx,dz)
      }
    }
    return {s:start,distance}
  }
}

// Sight lines at museum, library, teaching buildings and sports entrances.
const gates:[string,number,number][]=[
  ['湖滨路',400.2,31.197],
  ['学府路',-141,279],['文体路',-111,202],['科技路',-284,473],['科技路',-249,399],
  ['科技路',-212,322],['桂园路',-353,22],['桂园路',-215.8,116.8],['思源路',-600,213],['梅园一路',84,379],
  ['学府东路',-528,660],['人文路',303,205],['珞珈山路',-107,390],
  ['自强大道',-441,410],['自强大道',-549,544],['自强大道',-270,259],
]
const essential=new Set(['自强大道','科技路','学府路','文体路','桂园路','珞珈山路','学府东路','人文路','思源路','弘毅路'])
export function campusRoads(data:CampusData) {
  const roads:Road[]=[],named=new Set(data.avenues.map(([i])=>i))
  for(const [i,name,divided] of data.avenues) {
    const [initial,points]=data.roads[i]
    // Keep the original flower avenue aligned to the three stairways.
    let pts=streetPlan(points)
    if(name==='樱花大道'){
      if(pts[0][0]>260)pts=[...pts.filter(p=>p[0]>264),[264,93.08]]
      else pts=[[-112,89.62],...pts.filter(p=>p[0]<-112)]
    }
    if(name==='凌波路'&&divided&&pts.length===5){
      // OSM traces the short pair of lanes at the lake gate in a single
      // hairpin. Offset it only once, otherwise four kerbs cross the apex.
      const middle=(i:number,j:number):V2=>[(pts[i][0]+pts[j][0])/2,(pts[i][1]+pts[j][1])/2]
      pts=[pts[2],middle(1,3),LAKE_GATE.world(-3.57,-.55)]
    }
    pts=pts.filter((p,j)=>!j||Math.hypot(p[0]-pts[j-1][0],p[1]-pts[j-1][1])>.01)
    if(pts.length<2)continue
    const narrow=divided&&name==='自强大道'&&pts.every(p=>p[0]>-395)
    const w=divided?(narrow?4.06:name==='自强大道'?6.67:4.88):initial>6?(essential.has(name)?7.54:6.76):initial
    roads.push(new Road(name,pts,divided&&name==='凌波路'?7.78:w,divided))
  }
  for(const r of roads) {
    for(const q of roads)if(r.name!==q.name)for(const pt of [q.pts[0],q.pts[q.pts.length-1]]) {
      const {s,distance}=r.near(...pt)
      if(distance<5.9&&!r.junctions.some(t=>Math.abs(t-s)<7))r.junctions.push(s)
    }
    if(r.name==='松园北路'){
      // The north road turns into two unnamed lanes beside No. 1.
      // The ends of its marked carriageway must not kerb those lanes off.
      for(let i=data.songyuan.roadStart;i<data.roads.length;i++){
        const [w,pts]=data.roads[i]
        if(w<6||pts.length<2||named.has(i))continue
        for(const p of [pts[0],pts[pts.length-1]]){
          const {s,distance}=r.near(...p)
          if(distance<.1&&!r.junctions.some(t=>Math.abs(t-s)<7))r.junctions.push(s)
        }
      }
    }
    const crossing=(s:number)=>{
      if(s<2||s>r.length-2||r.crossings.some(t=>Math.abs(t-s)<19))return
      r.crossings.push(s)
    }
    for(const [name,x,z] of gates)if(r.name===name){
      const {s,distance}=r.near(x,z)
      if(distance<14&&r.junctions.every(t=>Math.abs(s-t)>7))crossing(s)
    }
    if(essential.has(r.name))for(const t of r.junctions){
      if(t>23)crossing(t-9.6)
      if(t<r.length-23)crossing(t+9.6)
    }
    if(r.name==='学府路'&&r.near(...ADMIN.world(0,32)).distance<4){
      crossing(r.near(...ADMIN.world(-61.96,32)).s)
    }
    if(r.name==='自强大道'&&r.length>300){
      // The two carriageways wind independently. Project each crossing
      // onto its own centre line to align with the gaps between flower beds.
      const inbound=r.pts[0][0]< -520
      const marked:V2[]=inbound?[[-540.5,544.3],[-457.9,448.1],[-391.4,335.7]]:
        [[-546.3,533.9],[-469.3,442.2],[-400.2,328.6]]
      r.crossings.length=0
      for(const p of marked)crossing(r.near(...p).s)
    }
    // At a T junction the short arm also needs a gap. Otherwise its
    // raised kerbs and paving run across the through lane (e.g. 文体路).
    // Leave crossing placement to the road that continues through.
    for(const end of [0,r.length]){
      if(r.junctions.some(t=>Math.abs(t-end)<3.1))continue
      const p=r.point(end)
      for(const q of roads)if(q.name!==r.name){
        const {s,distance}=q.near(...p)
        if(distance<q.width*.5&&s>2&&s<q.length-2){
          r.junctions.push(end)
          break
        }
      }
    }
  }
  return roads
}

const indexByCampus=new WeakMap<CampusData,[string,number,V2[]][]>()
export function streetAt(data:CampusData,x:number,z:number) {
  if(nearLingbo(x,z)){
    const [u,v]=PIER.local(x,z)
    if(Math.abs(u)<span) {
      const {wall,road}=bankAt(u)
      if(Math.abs(v-road)<4.08)return '东湖南路'
      if(v>wall&&v<road-4.08)return '书香道'
    }
  }
  let best=Infinity,street=''
  let lines=indexByCampus.get(data)
  if(!lines){
    lines=data.avenues.map(([i,name])=>[name,data.roads[i][0],streetPlan(data.roads[i][1])])
    indexByCampus.set(data,lines)
  }
  for(const [name,width,pts] of lines) {
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      if(Math.abs(x-a[0])>Math.abs(a[0]-b[0])+10||Math.abs(z-a[1])>Math.abs(a[1]-b[1])+10)continue
      const d=distToSegment(x,z,a,b)
      if(d<best&&d<width*.5+3.8){best=d;street=name}
    }
  }
  return street
}

function lampPost(m:Model,name?:string) {
  const iron=0x385451
  m.column(0,-.24,0,.18,.72,iron,6,.131)
  m.column(0,.42,0,.108,5.9,iron,6,.064)
  m.column(0,4.88,0,.122,.111,0xd3b57e,6)
  m.beam([0,5.86,0],[0,6.53,1.64],.067,iron,5)
  m.beam([0,6.22,0],[0,6.53,1.64],.051,iron,5)
  m.box(0,6.44,1.85,.39,.17,1.21,iron)
  m.box(0,6.39,1.85,.32,.055,1.11,0xffecc1)
  if(name)m.box(0,3.14,.12,2.76,.82,.14,0xe0e7d6)
}

/** A low-detail continuous surface, with near-only road markings, curbs and lamps.
 * Group by location so a short walk does not draw the entire road network. */
export function streets(data:CampusData,relief:Relief,surface:WalkingSurface) {
  const groups=new Map<string,Model>(),signed=new Set<string>()
  const size=185
  const local=(x:number,z:number)=>{
    const key=Math.floor(x/size)+','+Math.floor(z/size)
    // A lamp in the opposite corner may belong to another street. Let
    // the initial bound span the cell until its exact extent is known.
    if(!groups.has(key))groups.set(key,new Model('deferred',Math.SQRT2*size+32))
    return groups.get(key)!
  }
  const roads=campusRoads(data)
  // Return the footways all the way to the steps and shopfronts. These
  // four small aprons follow the terrain triangles right up to the kerb.
  const apron=(line:V2[])=>pave(local(...line[0]),relief,line,.096,0xbdb7a9,Skin.paving)
  apron(station.region([-17.27,17.394,7.863,10.993]))
  apron([[-83.682,-12.839],[-31.128,-16.144],[-31.128,-10.954],[-83.682,-10.954]]
    .map(([x,z])=>club.world(x,z)))
  const step=hydroTop+hydroRun,side=hydroHalf+.682
  apron(hydraulics.region([hydroDoor-side,hydroDoor+side,step-.447,step+1.352]))
  const w=treeFlight.w/2+.371
  apron([[-w,-2.458],[w,-2.458],[w,.268],[-w,.268]]
    .map(([x,z])=>hall.world(...treeFlight.f.world(x,z))))
  // At 蝶楼 the mapped centreline cuts across the retaining walls.
  // Bring the drive around the foot of the broad steps, then rejoin
  // the two existing branches on the west and the lane to the lake.
  const east=doorways[1],atToe=stepToe+1.813
  const drive=new Road('',([
    [-18.01,9.27],[-12.63,7.327],[-8.095,6.621],[3.624,6.642],
    [12.845,10.273],[16.192,11.367],east.world(-4.604,atToe),
    east.world(4.712,atToe),[30.728,4.832],[33.547,1.973],[36.061,-2.203],
    [40.912,-10.583],[44.18,-14.46],[48.96,-20.063],
  ] as V2[]).map(([u,v])=>tuan.world(u,v)),4.2,false)
  for(let i=1;i<drive.pts.length;i++){
    const a=drive.along[i-1],b=drive.along[i],m=local(...drive.pts[i])
    function lane(l:number,h:number,y:number,tint:number,skin:number){
      pave(m,relief,[drive.point(a,l),drive.point(b,l),drive.point(b,h),drive.point(a,h)],y,tint,skin)
    }
    lane(-2.1,2.1,.122,0x948e82,Skin.road)
    lane(-4.23,-2.1,.151,0xbbb2a3,Skin.paving)
    lane(-2.177,-2.022,.162,0xc5bcac,Skin.granite)
    if(i>1&&i<9)lane(2.066,2.592,.108,0xb7ab98,Skin.paving)
  }
  // Narrow lanes through 枫园 and 松园. Project the paving on the terrain triangles
  // so door paths meet the two different street levels on either side.
  const avenues=new Set(data.avenues.map(([i])=>i))
  for(const [id,[w,pts]] of data.roads.entries()){
    if(pts.length<2||avenues.has(id))continue
    const northAccess=id>=data.songyuan.roadStart&&w>6&&pts.every(([x,z])=>x> -102&&x<19&&z< -432&&z> -600)
    const atLibrary=id>=data.songyuan.roadStart&&w<=4.25&&pts.every(p=>{
      const [x,z]=engineeringLibrary.local(...p)
      return x> -39&&x<51&&z> -44&&z<21
    })
    const atStructure=id>=data.songyuan.roadStart&&w>=4&&w<=4.25&&pts.every(p=>{
      const [x,z]=song10.local(...p)
      return x> -46&&x<56&&z> -39&&z<53&&(x<41.221||z>49)
    })
    const atLabs=id>=data.songyuan.roadStart&&pts.every(p=>{
      const [x,z]=labs.local(...p)
      return x> -131&&x<144&&z> -70&&z<36&&(
        (w>4&&w<4.3&&(z>14.187||z< -21.502&&x< -77))||
        (w<2.2&&Math.abs(x)>38.619&&Math.abs(x)<52.491))
    })
    // The passage and its inclined approaches are part of the model.
    // The generalised lakeside polyline omits the bend at each end.
    const atShore=id>=data.songyuan.roadStart&&w===4.2&&pts.every(p=>{
      const [x,z]=blueMoon.local(...p)
      return x> -55&&x<52&&z> -25&&z<56
    })
    if(atShore&&pts.every(p=>Math.abs(blueMoon.local(...p)[0]+17.61)<.178))continue
    const atMarket=id>=data.songyuan.roadStart&&(w===4.2||w===2.1)&&pts.every(p=>{
      const [x,z]=centre.local(...p)
      return x> -51&&x<58&&z> -30.456&&z<14.17&&(w>4||x>31)
    })
    const atDining=id>=data.songyuan.roadStart&&w<=4.25&&pts.every(p=>{
      const [x,z]=canteen.local(...p)
      return x> -74&&x<43.81&&z> -38&&z<39&&(
        w>=4&&(z< -26.74||z>.022||x>31)||w<2.45&&(x< -41.73||x>30))
    })
    const atStadium=id>=data.songyuan.roadStart&&w<=4.25&&pts.every(p=>{
      const [x,z]=stadium.local(...p)
      return x> -42&&x<52&&z> -72&&z<82
    })
    const byDorms=pts.every(([x,z])=>x>93&&x<357&&z> -152&&z< -63)&&w>4||
      w===4.2&&pts.every(([x,z])=>x>=266&&x<353&&z> -474&&z< -455)
    const access=accessWay(pts)
    if(!access&&!byDorms&&!atMarket&&!atDining&&!atShore&&!atStadium&&!atLabs&&!atStructure&&!atLibrary&&!northAccess&&(w>4.25||!pts.every(([x,z])=>x>575&&x<900&&z>369&&z<557)))continue
    // At the east end of the garden the walk bends around the lift.
    // Leave space for the return flight on the north edge of 三食堂.
    const marketLane=atMarket&&w>4&&centre.local(...pts[0])[0]<0&&centre.local(...pts.at(-1)!)[0]>20
    const path=access??(marketLane?[pts[0],...[[-6.87,-28.725],[11.882,-29.463],[23.767,-31.321],[34.219,-31.424],
      [37.521,-31.103],[40.116,-29.661]].map(([x,z])=>centre.world(x,z)),pts.at(-1)!]:
      atShore&&blueMoon.local(...pts[0])[1]< -21?
      [[-53.71,-47.02],[-49.54,-44.88],[-42.16,-41.11],[-17.59,-21.26],[51.12,31.9],
        [53.25,34.25],[54.27,36.37],[55.03,40.44],[55.18,43.79],[54.95,46.53],[53.32,55.12]]
        .map(([x,z])=>blueMoon.world(x,z)):atLibrary?pts.map(p=>{
      const [x,z]=engineeringLibrary.local(...p)
      return z> -16.5&&z< -15&&x>7&&x<37?engineeringLibrary.world(x,-17.738):p
    }):byDorms?streetPlan(pts):pts)
    const r=new Road('',path,w,false)
    for(let i=0;i+1<path.length;i++){
      const m=local(...path[i]),a=r.along[i],b=r.along[i+1]
      const strip=(l:number,h:number,dy:number,color:number)=>{
        const quad=[r.point(a,l,i),r.point(b,l,i),r.point(b,h,i),r.point(a,h,i)]
        pave(m,relief,quad,dy,color,Skin.paving)
      }
      if(w>6){
        for(const s of sides)strip(3.48*s,4.953*s,.065,0xcec2ac)
        pave(m,relief,[r.point(a,-3.516,i),r.point(b,-3.516,i),r.point(b,3.516,i),r.point(a,3.516,i)],
          .108,0x9d9d91,Skin.road)
        continue
      }
      const half=w/2
      if(access){
        // Keep the two ends at their mapped junctions. The return lane
        // at 校友之家 runs underneath the asphalt at their intersection.
        const drive=pts.length>2
        const face=[r.point(a,-half,i),r.point(b,-half,i),r.point(b,half,i),r.point(a,half,i)]
        pave(m,relief,face,drive?.094:.082,drive?0x595a60:0x8c8a84,Skin.road)
      }else if((atDining||atMarket)&&w>4){
        pave(m,relief,[r.point(a,-half,i),r.point(b,-half,i),r.point(b,half,i),r.point(a,half,i)],
          .088,0x85837e,Skin.road)
      }else strip(-half,half,w<3?.057:.079,w<3?0xcbbfae:0xb5aea3)
      if(w>=3)for(const side of sides)strip(side*(half-.03),side*(half+.214),.048,0xd6cabc)
    }
  }
  for(const [l,r,b,f] of [[-40.107,-31.684,-18.553,-4.446],[21.971,32.228,-31.246,-25.438],
    [32.307,41.918,-29.773,-25.892],[-24.418,27.544,33.339,36.625]]){
    const path=[[l,b],[r,b],[r,f],[l,f]].map(([x,z])=>centre.world(x,z))
    pave(local(...path[0]),relief,path,.113,b<0?0x878582:0x827f79,Skin.road)
  }
  // Both entrances and the lane under the link open on the same court.
  // The north and south ends slope in opposite directions.
  for(const poly of [
    [[-39.114,6.887],[-37.121,6.887],[-37.121,16.52],[-39.113,16.52]],
    [[-39.113,16.52],[-32.012,16.52],[-30.106,20.816],[-30.116,28.497],[-41.555,28.493],[-44.581,24.206]],
    [[-31.817,21.864],[-28.814,21.868],[-28.558,25.769],[-30.088,25.769]],
    [[-30.088,25.769],[-28.558,25.769],[-28.415,28.497],[-30.114,28.497]],
    [[-37.922,-31.849],[-29.488,-31.89],[-29.419,-25.494],[-37.92,-25.489]],
  ]){
    const path=poly.map(([x,z])=>canteen.world(x,z))
    pave(local(...path[0]),relief,path,.112,0x73716f,Skin.road)
  }
  for(const [a,b] of [[-28.539,-14.213],[12.342,29.157]]){
    const path=[[a,24.972],[b,24.972],[b,29.172],[a,29.172]].map(([x,z])=>canteen.world(x,z))
    pave(local(...path[0]),relief,path,.071,0xb9b2a5,Skin.paving)
  }
  // Tie the three raised door aprons at No. 9 into the road network.
  // Continue the asphalt around the bend in the north road, with the
  // pedestrian strips just beneath the roadside paving.
  for(const [l,r,n,s] of [[90.937-5.229,90.937+5.229,-42.382,-36.15],[60.046,62.916,-56,-37],
    [51.922,58.649,-98.78,-83.81],[146.349,157.924,-43.817,-33.716],[157.92,181.518,-72.097,-67.912]]){
    const road=l>140
    pave(local(...song9.world(l,n)),relief,song9.region(l,r,n,s),road?.106:.079,road?0xa6a39a:0xbcbcb1,road?Skin.road:Skin.paving)
  }
  for(const {x:u} of colonnades) {
    const m=local(...CENTRAL.world(u,88))
    pave(m,relief,CENTRAL.region([u-12,u+12,79,101]),.081,0xd8cbb8,Skin.paving)
    for(const sign of sides){
      const x=u+sign*10.13
      pave(m,relief,CENTRAL.region([x-.32,x+.32,79,101]),.09,0xa69780,Skin.paving)
    }
  }
  pave(local(-147,300),relief,[[-168,297],[-154,292],[-120,303],[-121,308],[-168,308]],.076,0xcac3af,Skin.paving)
  for(const r of roads) {
    const half=r.width/2,main=essential.has(r.name),wide=r.width>=6
    const divided=r.divided&&['自强大道','学府东路'].includes(r.name)
    const offsets=divided?[1]:sides
    const square=atSquareBend(r.pts)
    const plazaEnd=square?r.along[11]:0
    const lakeEntrance=r.name==='凌波路'&&r.divided
    const junction=collegeDoors.specimen.world(1.56,42.74),last=r.pts[r.pts.length-1]
    const fork=r.name==='湖滨路'&&Math.hypot(last[0]-junction[0],last[1]-junction[1])<.73
    const boulevard=r.name==='自强大道'&&r.length>300
    const deck=r.name==='学府路'&&r.near(...ADMIN.world(0,32)).distance<4
    const thickness=boulevard?5.43:main?2.25:1.54
    const band=(start:number,end:number,left:number,right:number,y:number,color:number,skin:number,fine=false)=>{
      let d=Math.max(0,start)
      end=Math.min(r.length,end)
      if(end-d<.018)return
      let i=r.locate(d)
      while(i<r.pts.length-1&&d<end-.001){
        const stop=Math.min(r.along[i+1],end)
        if(stop>d+.001) {
          // The southern edge of the stadium is a level stone deck.
          // Its own strip includes both kerbs, markings and crossings.
          if(deck&&Math.abs(ADMIN.local(...r.point((d+stop)/2))[0])<roadEnd-.002){
            d=stop
            i++
            continue
          }
          const patch=[r.strip(d,left,i),r.strip(stop,left,i),r.strip(stop,right,i),r.strip(d,right,i)]
          const m=local(...r.point((d+stop)/2,0,i))
          if(fine)m.detail(()=>pave(m,relief,patch,y,color,skin))
          else pave(m,relief,patch,y,color,skin)
        }
        d=stop
        i++
      }
    }
    const gaps=[...r.junctions.map(t=>[t-6.57,t+6.57]),...r.crossings.map(t=>[t-2.48,t+2.48])]
      .sort((a,b)=>a[0]-b[0])
    const pieces:number[][]=[]
    let lo=0
    for(const [a,b] of gaps) {
      if(a>lo)pieces.push([lo,a])
      lo=Math.max(lo,b)
    }
    if(lo<r.length)pieces.push([lo,r.length])
    // At junctions the asphalt lies above the underlying paved shoulder.
    for(const s of offsets)band(0,r.length,s*(half-.08),s*(half+thickness),.074,main?0xdcccb0:0xcec2ac,Skin.paving)
    // At Kunpeng the pale paving continues round the corner room.
    // Leave a shared, unlined stretch either side of the crossing.
    if(square)band(0,plazaEnd,-half,half,.118,0xaba99e,Skin.paving)
    band(plazaEnd,r.length,-half,half,.118,main?0x858982:0x9d9d91,Skin.road)
    if(boulevard) {
      band(0,r.length,-half-.28,-half+.046,.144,0xd1cbb8,Skin.paving)
      band(0,r.length,half+3.67,half+3.8,.171,0xb8a993,Skin.paving,true)
    }
    for(const [a,b] of pieces) {
      for(const s of offsets) {
        // Leave the inside of the fork open to the specimen hall.
        const stop=fork&&s>0?Math.min(b,r.length-hubinTurn):b
        band(a,stop,s*(half+.31),s*(half+thickness),.147,main?0xdcccb0:0xcec2ac,Skin.paving,true)
        band(a,stop,s*(half-.05),s*(half+.32),.171,0xeaddc2,Skin.paving,true)
        band(Math.max(a,plazaEnd),lakeEntrance?b-8.9:stop,s*(half-.41),s*(half-.29),.139,0xeee9d9,Skin.plain,true)
      }
      if(boulevard)band(a,b,-half+.185,-half+.289,.144,0xf3e8ca,Skin.plain,true)
      if(lakeEntrance){
        band(3,r.length-9.24,-.32,.32,.165,0xd3c8ae,Skin.paving,true)
        for(const s of sides)band(3,r.length-9.24,s*.26,s*.341,.183,0xeee6d5,Skin.plain,true)
      }else if(wide) {
        const color=r.divided?0xf4ecda:0xe7bd74
        for(let at=Math.ceil((Math.max(a,plazaEnd)+.2)/6.4)*6.4;at<b-.44;at+=6.4)
          band(at,Math.min(at+3.25,b),-.087,.087,.147,color,Skin.plain,true)
      }
    }
    for(const t of r.crossings){
      const count=Math.floor(r.width/.78)
      for(let i=0;i<count;i++){
        const v=(i-(count-1)/2)*.78
        band(t-1.74,t+1.74,v-.215,v+.215,.168,0xf3edda,Skin.plain,true)
      }
      band(t-3.09,t-2.78,r.divided?-half+.26:.1,half-.29,.15,0xf1ebda,Skin.plain,true)
      if(!r.divided)band(t+2.78,t+3.09,-half+.29,-.1,.15,0xf1ebda,Skin.plain,true)
    }
    for(let s=14,i=0;s<r.length-7;s+=main?31:48,i++){
      if(gaps.some(([a,b])=>s>a-1.5&&s<b+1.5))continue
      // The west approach to No. 5 has a light on the low side,
      // across from the high-voltage hall and clear of the bridge.
      const along=r.name==='松园中路'?song5.local(...r.point(s))[1]:Infinity
      const atFive=Math.abs(along)<19
      const nearCourt=along>33&&along<42
      const side=atFive||nearCourt?-1:divided||i%2===0?1:-1
      // No. 3 has a light on the lawn, clear of the central doors.
      const third=r.name==='松园北路'&&Math.abs(song3.local(...r.point(s))[0])<7.083
      // Keep a continuous passage along the kerb. At the square the
      // pedestrian margin tapers with the carriageway.
      const inset=atFive?1.266:(boulevard||divided||lakeEntrance)?.77:thickness-.184
      // Step along the same kerb past the projecting fascia of the
      // fifth campus shop and the entrance canopy on 梅园二路.
      const offset=side*(half+inset)
      const [px,pz]=r.strip(s,offset)
      const shop=r.name==='珞珈山路'&&Math.hypot(px-221.1,pz-972.1)<7.632
      const bank=r.name==='梅园二路'&&Math.hypot(px-19.882,pz-490.886)<8.233
      const at=nearCourt?s-8.861:shop?s-6.654:bank?s+7.103:s
      const [x,z]=third?song3.world(-11.317,13.471):r.strip(at,offset)
      if(nearLingbo(x,z)){
        const [u,v]=LAKE_GATE.local(x,z)
        if(Math.abs(u)<11&&Math.abs(v)<12)continue
      }
      if(nearUrban(x,z)){
        const [u,v]=urban.local(x,z)
        if(u> -78&&u<75&&v>=-15.7&&v<15.3||u> -36&&u<8&&v>14&&v<38)continue
      }
      if(surface.floor(x,z)===null||x>125&&x<275&&z>113&&z<340||blocksEntrance(x,z))continue
      // The plane trees flank the wide green mat at the sports hall.
      if(x> -418&&x< -398&&z>77&&z<109){
        const [u,v]=windHall.local(x,z)
        if(Math.abs(u-windDoor)<6.01&&v<23)continue
      }
      // The low hedges at 桂园二舍 already have a tall corner lamp.
      if(x> -537&&x< -510&&z>1&&z<18)continue
      // The steps at Life Sciences open onto a broad paved forecourt.
      if(x> -438&&x< -395&&z>688&&z<737){
        const [u,v]=BIO.local(x,z)
        if(u>24.2&&u<46.6&&v> -56.367&&v< -28.473)continue
      }
      // Keep the light poles out of the short spurs to the villa porches.
      if(x>437&&x<894&&z>737&&z<916&&villas.some(h=>{
        const [u,v]=h.local(x,z)
        return Math.abs(u)<h.w/2+2&&v>=h.front&&v<h.d/2+18
      }))continue
      if(r.name==='科技路'){
        const [u,v]=CENTRAL.local(x,z)
        // Do not plant a pole in either of the library's two foot crossings.
        if(v>80&&v<102&&colonnades.some(p=>Math.abs(p.x-u)<10.13))continue
      }
      const [ax,az]=r.point(at-.34),[bx,bz]=r.point(at+.34)
      if(roads.some(q=>r!==q&&q.name!==r.name&&q.near(x,z).distance<q.width*.5+.85))continue
      const facing=Math.atan2(az-bz,bx-ax)+(side===1?Math.PI:0)
      const name=!signed.has(r.name)&&r.length>47&&!boulevard?r.name:undefined
      if(name)signed.add(name)
      const m=local(x,z)
      m.at(x,relief.meshHeight(x,z)+.117,z,facing,()=>{
        // Register all names before reserving the sign texture table.
        // The lamp and its backing can wait until the road is in view.
        if(name)m.label(0,3.56,.209,2.62,.71,name,'#fffbea','#205a56')
        m.detail(()=>lampPost(m,name))
        if(boulevard&&i%4===0)m.at(0,2.72,1.09,Math.PI/2,()=>{
          m.detail(()=>m.box(0,0,0,2.4,.76,.128,0xe1e8dd))
          for(const angle of [0,Math.PI])m.at(0,0,0,angle,()=>{
            m.detail(()=>m.wall(0,.037,.075,2.32,.69,0x1c6059))
            m.label(0,.49,.086,2.21,.378,'自 强 大 道','#fffaf1','transparent')
            m.label(0,.172,.086,1.61,.176,'ZIQIANG AVE.','#f6ebcd','transparent')
          })
        })
      })
      surface.obstacle(x,z,.16)
    }
  }
  return groups.values()
}
