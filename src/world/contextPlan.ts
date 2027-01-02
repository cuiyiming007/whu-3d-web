import { Frame, boundsOf, clamp, lerp, type V2 } from './math.ts'
import type { BuildingInfo, CampusData, Relief } from './terrain.ts'
import { customFootprints, villaIds } from './terrain.ts'
import { modernIds } from './sites.ts'
import { collegeIds } from './collegeSites.ts'
import { mapleFourteen, mapleEntry } from './mapleDormPlan.ts'
import { residenceDoors, suites, internationalDorms } from './residencePlan.ts'
import { buildingOutline } from './wingPlan.ts'
import { guiyuan } from './guiDormPlan.ts'
import { first, fourteen, lakeEntrance, orientLake, paired } from './lakeDormPlan.ts'
import { windId } from './guiWestPlan.ts'
import { hillOfficeId } from './lodgePlan.ts'
import { songCourts } from './songCourtsPlan.ts'
import { northDormIds } from './songDormPlan.ts'
import { formerEight, formerEleven } from './songFourteenPlan.ts'
import { modelHallId, serviceSheds, spring } from './hydraulicPlan.ts'
import { clinicId } from './clinicPlan.ts'
import { boguanId } from './boguanPlan.ts'
import { expressId } from './meiExpressPlan.ts'
import { tianyuanId,healthId } from './westServicesPlan.ts'
import { practiceId } from './practicePlan.ts'
import { podium, towers } from './skylinePlan.ts'
import { nursery, playRoom, base as nurseryBase } from './nurseryPlan.ts'
import { schools, primaryHall, primaryWing, threshold } from './primaryPlan.ts'
import { oldRow } from './junctionPlan.ts'
import { district, firstTower, upperOutline } from './districtPlan.ts'
import { estates } from './estatePlan.ts'
import { edgeRoofs } from './edgeRoofPlan.ts'
import { outbuildings } from './outbuildingPlan.ts'
import { isAnnex } from './annexPlan.ts'
import { localBuildings, sense } from './localPlan.ts'
import { songyuanId } from './songyuanPlan.ts'
import { marketId } from './gongxuePlan.ts'
import { canteenId,socialId } from './songDiningPlan.ts'
import { moonId } from './blueMoonPlan.ts'
import { stadiumId } from './songyuanStadiumPlan.ts'
import { songBlocks } from './songyuanRows.ts'
import { coffeeId } from './coffeePlan.ts'
import { station } from './stationPlan.ts'
import { fusionId } from './fusionPlan.ts'
import { sifangId } from './sifangPlan.ts'

// A footprint replaced by a dedicated building must never also receive a
// background shell. In particular, several single landmarks span many IDs.
export function hasModel(id:string){
  return customFootprints.has(id)||villaIds.has(id)||modernIds.has(id)||collegeIds.has(id)
    ||id===formerEight||id===formerEleven||northDormIds.has(id)
    ||id===songyuanId||songBlocks.has(id)||id===stadiumId||id===moonId||id===canteenId||id===socialId||id===marketId||id===windId||id===hillOfficeId||id===coffeeId||id===station.id||id===sifangId||id===fusionId||id==='1445854278'
}

// Shared map key. Small annexes, custom roofs and towers still use
// the surveyed walls, even though they have individual details.
export function buildingModel(id:string,name=''){
  if(hasModel(id))return 'custom'
  if(id===practiceId||id===modelHallId||serviceSheds.has(id)||id===clinicId||id===boguanId
    ||id===expressId||id===tianyuanId||id===healthId||paired.has(id)
    ||internationalDorms.has(id)||name.startsWith('留学生宿舍')||name==='枫园六舍、七舍'
    ||/^(梅园|桂园|湖滨|枫园)[一二三四五六七八九十0-9]+舍$/.test(name)
    ||songCourts[id]||localBuildings[id]||outbuildings[id]||towers[id]||edgeRoofs[id]||estates[id]||schools[id]||district[id])return 'detailed'
  return 'context'
}

function area2(p:V2[]) {
  let a=0
  for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1]
  return a
}

/** The long axis is parallel to a wall, even when the block is oblique
 * to the map axes. Only a close-fitting envelope can carry a simple hip. */
export function envelope(plan:V2[]) {
  let w=Infinity,d=Infinity,frame=new Frame()
  for(let i=0,j=plan.length-1;i<plan.length;j=i++){
    const [a,b]=plan[j],[u,v]=plan[i]
    const axis=new Frame(a,b,Math.atan2(b-v,u-a))
    const {x,z,width,depth}=boundsOf(plan.map(p=>axis.local(...p)))
    if(width*depth>=w*d)continue
    w=Math.max(width,depth);d=Math.min(width,depth)
    frame=new Frame(...axis.world(x,z),axis.yaw+(width>=depth?0:Math.PI/2))
  }
  const fill=Math.abs(area2(plan))/(2*w*d)
  return {frame,w,d,fill}
}

// Local +Z points outwards, including into a light well.
export function facing(outline:V2[],inner:boolean){
  return (area2(outline)>0)===inner?outline:outline.slice().reverse()
}

function walls(outline:V2[],inner:boolean,id=''){
  const pts=orientLake(id,facing(outline,inner))
  return pts.map(([x,z],i)=>{
    const [u,v]=pts[(i+1)%pts.length]
    const width=Math.hypot(u-x,v-z)
    const frame=new Frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    return {width,frame,inner}
  })
}

type Edge=ReturnType<typeof walls>[number]
function onWall([x,z,role]:[number,number,string],edges:Edge[],r:Relief,service:boolean){
  let nearest=Infinity,wall=edges[0],u=0
  for(const e of edges){
    if(e.inner)continue
    const [a,b]=e.frame.local(x,z)
    const limit=e.width*.5
    const error=Math.hypot(Math.max(0,Math.abs(a)-limit),b)
    if(error<nearest){
      nearest=error
      wall=e
      u=clamp(a,-limit,limit)
    }
  }
  const level=r.meshHeight(...wall.frame.world(u,.16))
  const width=Math.min(wall.width-.28,role==='main'?service?4.821:3.47:role==='emergency'?1.61:2.52)
  const limit=Math.max(0,(wall.width-width-.221)*.5)
  const center=clamp(u,-limit,limit)
  // Keep the mapped point as the building datum. Where a broad door
  // stands across a gradient, lift only its sill above the uphill corner.
  const ground=(x:number)=>r.meshHeight(...wall.frame.world(center+x,.095))
  const sill=Math.max(level,ground(0)-.084,ground(-width/2)-.084,ground(width/2)-.084)
  return {role,u,wall,level,error:nearest,width,center,sill}
}

function proportions(id:string,info:BuildingInfo,x:number,z:number,w:number,d:number){
  const use=info.use,name=info.name??''
  const hostel=use==='dormitory'
  const housing=use==='apartments'||use==='residential'
  const hall=use==='sports_hall'||use==='sports_centre'
  const service=use==='canteen'||use==='marketplace'||use==='supermarket'
  const single=use==='greenhouse'||use==='bandstand'||use==='carport'||use==='toilets'
  const classroom=use==='university'||use==='school'||use==='hospital'||use==='office'
  const hillside=x>175&&z>481&&z<990&&x<815
  const mei=hostel&&name.startsWith('梅园'),gui=hostel&&name.startsWith('桂园')
  const hu=hostel&&name.startsWith('湖滨'),feng=hostel&&name.startsWith('枫园')
  const meiOld=mei&&/^梅园[一二三]舍$/.test(name),meiPair=mei&&/^梅园[四五]舍$/.test(name)
  const modest=w<24&&d<16
  const modernGui=gui&&guiyuan(name).modern
  const pitch=id==='103749311'?3.966:hall?9.86:single?3.72:service?4.54:classroom?3.87:meiOld?3.512:modernGui?3.271:id==='103948544'?3.126:id===first?3.181:id===mapleFourteen?3.238:feng?3.137:hostel?3.34:housing?3.04:3.39
  // Estimates used only in the absence of a level count. Avoid differences
  // between otherwise identical buildings in a row of residences.
  let floors=modest?2:w+d<53?3:4
  if(housing)floors=info.roof?6:modest?4:w>52?7:6
  if(classroom)floors=modest?2:use==='school'?4:w>52?5:4
  if(hostel)floors=meiOld?3:gui&&!modernGui?5:6
  if(feng&&/^枫园([一二三四五]|十一)舍$/.test(name))floors=5
  if(id===mapleFourteen||id==='103944696')floors=7
  if(hillside&&!housing&&!hostel&&!classroom)floors=w<38?2:3
  if(use==='kindergarten')floors=3
  if(service)floors=w>85?3:2
  if(hall||single)floors=1
  if(id===suites)floors=7
  if(id==='103642342')floors=4 // 校医院两翼，入口上方另起一层
  if(id===practiceId)floors=5
  if(id==='1445906649')floors=1 // 梅园快递服务中心
  const local=localBuildings[id],outbuilding=outbuildings[id],edgeRoof=edgeRoofs[id],estate=estates[id]
  const song=songCourts[id],outer=district[id]
  const shedPitch=id===modelHallId?spring-.34:serviceSheds.has(id)?4.413:0
  if(shedPitch)floors=1
  const skyline=towers[id],school=schools[id]
  return {local,song,outer,outbuilding,edgeRoof,estate,skyline,school,
    floors:outer?.floors??school?.floors??skyline?.courses.length??edgeRoof?.floors??estate?.floors??outbuilding?.floors??local?.floors??song?.floors??floors,
    pitch:outer?.pitch??school?.pitch??edgeRoof?.pitch??estate?.pitch??outbuilding?.pitch??local?.pitch??(song?3.129:shedPitch||pitch),
    housing,hostel,hall,single,classroom,service,hillside,mei,meiOld,meiPair,gui,hu,feng}
}

export function blockPlan([id,count,original]:CampusData['buildings'][number],data:CampusData,r:Relief) {
  const pts=id===firstTower?upperOutline:buildingOutline(id,original)
  const holes=data.courts[id]??[],info=data.buildingInfo[id]??{}
  const {frame,w,d,fill}=envelope(pts)
  const {x,z}=frame
  const edges=[...walls(pts,false,id),...holes.flatMap(p=>walls(p,true))]
  const style=proportions(id,info,x,z,w,d)
  const entries=(info.entrances??[]).map(p=>onWall(p,edges,r,style.service))
  // Keep projected entrances distinct from doors surveyed on the map.
  let doors=entries
  if(style.gui&&!doors.length){
    const front=edges.reduce((a,e)=>e.frame.c*e.width>a.frame.c*a.width?e:a)
    doors=[onWall([front.frame.x,front.frame.z,'main'],edges,r,false)]
  }
  if(style.hu&&!doors.length){
    const wall=lakeEntrance(id,edges)
    if(wall)doors=[onWall([wall.frame.x,wall.frame.z,'main'],edges,r,false)]
  }
  if(style.feng&&!doors.length){
    const p=mapleEntry(id)
    if(p)doors=[onWall([p[0],p[1],'main'],edges,r,false)]
  }
  if(internationalDorms.has(id)&&!doors.length)
    doors=residenceDoors(id,frame).map(p=>onWall([p[0],p[1],'yes'],edges,r,false))
  const projected=style.local?.entry??style.estate?.entry??style.outer?.entry
  if(projected&&!doors.length){
    const [u,v]=projected,s=sense(frame)
    doors=[onWall([...frame.world(u*s,v*s),'main'],edges,r,style.service)]
  }
  const floors=id===oldRow?style.floors:count||style.floors
  let low=Infinity,high=-Infinity
  // Sample each wall along the *rendered* terrain triangles. The east end
  // of 湖滨一舍 and the west end can differ by more than four storeys.
  for(const {frame:f,width} of edges) {
    const n=Math.ceil(width/2)
    for(let i=0;i<=n;i++){
      const y=r.meshHeight(...f.world(width*(i/n-.5),0))
      low=Math.min(low,y)
      high=Math.max(high,y)
    }
  }
  const entrance=doors.find(e=>e.role==='main')??doors[0]
  const datum=entrance?.level??lerp(low,high,.35)
  const height=(id===oldRow?undefined:info.height)??(style.skyline?podium(style.skyline):(floors>15?2.88:style.pitch)*floors+.62)
  // In the four-wing block the door opens onto the first landing,
  // half a storey above the lowest wing. Give each wing its own plinth.
  const pitch=style.song?style.pitch:(height-.51)/floors
  const landing=id===first?.5:id===fourteen||style.local?.upperDoor?1:0
  // Narrow buildings along a contour can have three fully buried rear
  // floors. Anchor the front to its landing and keep the rear parapet clear.
  const minimum=high-height*(isAnnex(id)?.8:.51)
  const y=style.estate?.base??(id===nursery||id===playRoom?nurseryBase:id===primaryHall||id===primaryWing?threshold:style.song?style.song.base:landing?datum+.23-pitch*landing:Math.max(datum+.23,minimum))
  const h=y+pitch*floors
  return {id,info,pts,holes,edges,entries,doors,y,h,low,high,floors,pitch,frame,w,d,fill,style,relief:r}
}
export type Block=ReturnType<typeof blockPlan>
