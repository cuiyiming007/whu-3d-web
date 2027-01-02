import * as twins from './pairedPlan.ts'
import * as row18 from './eighteenPlan.ts'
import { specimenEntry as sp, specimenFloor, specimenGrade, specimenBase } from './specimenPlan.ts'
import { domeOffset, labCourt } from './scienceTerrace.ts'
import { bs } from './banshanPlan.ts'
import { studyDoor, hubinFloor, rise as hubinRise } from './hubinPlan.ts'
import { sieDoor, sieFloor } from './internationalPlan.ts'
import { simEast, simGlass, simGrade, simGround, simLanding, stairFoot, stairHalf, stepRise } from './informationPlan.ts'
import { lobby, emsFloor } from './liangshengPlan.ts'
import { lawEntry, languageEntry, threshold, landing, rise, run, courtyardGround, porchFloor } from './fengyuanPlan.ts'
import { entranceFloor, main as soc, streetDoor as se } from './sociologyPlan.ts'
import { peisong as ps, peisongFloor, peisongGrade } from './peisongPlan.ts'
import { westPortal as facultyWest } from './marxismPlan.ts'
import { clockAxis, hallEntry as he, humanitiesFloor, humanitiesGrade } from './humanitiesPlan.ts'
import { officeDoor, southOfficeFloor } from './hongyiPlan.ts'
import { hall } from './leijunPlan.ts'
import { yupeng, yupengEntry as ye, studyFloor } from './advancedPlan.ts'
import { entry as pe, infillLevel, oldPhysicsFloor, westPhysics } from './physicsPlan.ts'
import { chinese, history, philosophy, southThreshold, squareLevel, zhenhuaGrade } from './zhenhuaPlan.ts'
import { east as eastLab, west, westFloor, eastFloor, chemistryGrade } from './chemistryPlan.ts'
import { donorHall, eastDoor as e, eastRamp, eastRise } from './yugangPlan.ts'
import { approachBeds, computerEntry, computerFloor, lobbyHeight } from './computerPlan.ts'
import { clamp, Frame, lerp, smooth, type V3 } from './math.ts'

// Each frame faces the principal facade of a cluster. Several institutes
// share the same walls, but some have their own doors on different wings.
type Pad=[left:number,right:number,back:number,front:number]
export class College extends Frame {
  constructor(readonly blocks:string[], x:number,z:number,yaw:number, readonly base:number,
    readonly pad:Pad, readonly feather=17) {super(x,z,yaw)}
  point(u:number,h:number,v:number):V3 {
    const [x,z]=this.world(u,v)
    return [x,h+this.base,z]
  }
}
export const faculties={
  leijun:new College(['r20242739-0'],-738.2,447.2,1.17,1.7,[-69,70,-39,38]),
  hongyi:new College(['103752735'],-687.7,500.1,Math.PI-.216,1.84,[-26,25,-54,5],11),
  computer:new College(['r19172631-0'],-623.5,-12.4,-.055,1.52,[-75,81,-71,70]),
  zhenhua:new College(['1337114127','1444619751','1444619752'],-550,440,-.318,4.38,[-42,53,-55,65],12),
  yugang:new College(['1472505869'],donorHall.x,donorHall.z,donorHall.yaw,2.34,[-57,57,-39,39]),
  chemistry:new College(['r19078055-0'],-510.8,299.1,1.25,6.12,[-68,67,-84,64],15),
  physics:new College(['103751580','358205726','1477342114','1443265128','1443265131'],-247,633,-.43,9.53,[-89,64,-57,54],24),
  advanced:new College(['953298303','953298302','1476723182'],-549,707,.703,2.47,[-34,41,-92,93]),
  marxism:new College(['103753736','1477325036'],334.4,287.4,-1.743,22.24,[-41,40,-33,31],26),
  humanities:new College(['103940632'],367.2,196.1,-1.679,22.1,[-39,39,-36,45],17),
  journalism:new College(['r9602997-0'],371.9,106.3,-1.676,25.64,[-32,32,-32,33],21),
  sociology:new College(['103940871'],416.6,49.9,-1.69,28.9,[-22,22,-20,25],10),
  specimen:new College(['103940636'],317.7,45.6,-.101,specimenBase,[-28,29,-14,17],14),
  banshan:new College(['1382740439'],171.8,548.3,Math.PI-.073,58,[-16,16,-8,15],12),
  lawschool:new College(['r19078053-0'],658.4,301.3,-.126,5.773,[-72,73,-34,35]),
  languages:new College(['r19078052-0'],652,208.4,-.132,5.181,[-55,60,-43,43]),
  economics:new College(['r19078054-0'],851,339.2,-.127,4.1,[-85,84,-52,47]),
  international:new College(['307265583','103944708'],942.439,539.249,-.1065,7.83,[-74,46,-62,29],13),
  information:new College(['103746730'],992.2,613,.604,10.776,[-44,43,-44,36],31),
  socialresearch:new College(['1337114129','1369415053'],851.9,61.9,-.012,1.82,[-74,88,-33,35],14),
} as const
export type CollegeId=keyof typeof faculties
export const collegeIds=new Set(Object.values(faculties).flatMap(c=>c.blocks))

// These historic buildings already have full models. Share their frames
// with the current schools and keep them out of the generic building pass.
export const scienceHallSite=new College(['1444076092'],220.773,43.01,-.0835,31,[23,63.38,labCourt.rear+domeOffset,-7],5)
export const house6=new College(['1037341278'],733.4,841.65,Math.atan(5.6/18),45.7,[-12,12,-9.014,9],14)
export const house18=new College(['1460728030'],607.35,779.75,Math.atan(-3.4/17.1),79.66,[-11,10,-10,11],17)
const all=[...Object.values(faculties),scienceHallSite,house6,house18]

export function gradeColleges(x:number,z:number,y:number){
  const nearby=grades.get(gradeCell(x,z))
  if(!nearby)return y
  for(const site of nearby.sites){
    if(Math.abs(x-site.x)>136||Math.abs(z-site.z)>136)continue
    const [l,r,b,f]=site.pad,[u,v]=site.local(x,z)
    const d=Math.max(l-u,u-r,b-v,v-f)
    if(d<site.feather){
      const grade=site===house6?twins.bank(v):site===faculties.chemistry?chemistryGrade(v):site===faculties.zhenhua?zhenhuaGrade(u,v):
        site===faculties.humanities?humanitiesGrade(v):site===faculties.information?simGrade(u,v):0
      y=lerp(site.base+grade,y,smooth(0,site.feather,d))
    }
  }
  // Keep the threshold, stair treads and their landing clear of ground
  // triangles. The approach then blends into the slope of the neighbouring
  // road. The natural DEM includes the crowns of the trees around Luojia.
  for(const d of nearby.portals){
    if(Math.abs(x-d.x)>80||Math.abs(z-d.z)>80)continue
    const [u,v]=d.local(x,z)
    if(d===doors.information||d===doors.socialresearch||d===doors.guoxue)continue
    if(d===doors.specimen&&v>0){
      y=d.base+specimenGrade(u,v,y-d.base)
      continue
    }
    if(d===doors.journalism){
      y=d.base+peisongGrade(u+ps.x,v+ps.z,y-d.base)
      continue
    }
    const distance=Math.max(Math.abs(u)-d.width*.5-4.1,Math.min(0,d.glass)-v-1.3,v-d.distance)
    if(distance>=16)continue
    const limit=.091*Math.max(0,v-(d===doors.humanities?20.341:d.front+6.2))
    const hillside=d===doors.marxism||d===doors.humanities
    const floor=d.base+(hillside?-limit*.84:clamp(y-d.base,-limit,limit))
    y=lerp(floor,y,smooth(0,16,distance))
  }
  const sie=faculties.international
  // Blend the courtyard into the lane which rises towards Information
  // Management. Do not let that slope enter the diagonal lecture wing.
  if(Math.abs(x-sie.x)<72&&Math.abs(z-sie.z)<77){
    const [u,v]=sie.local(x,z)
    const edge=Math.max(u-51,-47-u,-23.11-v,v-lerp(34.24,16.866,smooth(-16,13,u)))
    if(edge<16)y=lerp(sie.base,y,smooth(0,16,edge))
    // The two short aisles in front of the red-lettered corner are a
    // single paved car park. Hold this terrace until its diagonal edge,
    // letting the ground rise in the trees before the next building.
    const lot=Math.max(-39-u,u-4.82,25-v,v-52.349,v+u*.827-46.34)
    if(lot<12.246)y=lerp(sie.base,y,smooth(0,12.246,lot))
  }
  const law=doors.lawschool
  if(Math.abs(law.x-x)<63&&Math.abs(law.z-z)<89){
    const [u,v]=law.local(x,z)
    y=courtyardGround(u,v,y,law.base,doors.languages.base)
  }
  return y
}

export class Portal extends Frame {
  readonly localFrame:Frame
  readonly glass:number
  readonly landing:number
  readonly front:number
  constructor(readonly site:College, u:number,v:number,angle:number,
    readonly width:number,readonly run:number,readonly rise:number,readonly distance:number,offset=0,
    readonly startX=0,apron=1.059,readonly level=0,readonly doorX=0) {
    super(...site.world(u,v),site.yaw+angle)
    this.localFrame=new Frame(u,v,angle)
    this.glass=.651+offset
    this.landing=this.glass+apron
    this.front=run+this.landing
  }
  get base(){return this.site.base+this.level}
  point(u:number,h:number,v:number):V3 {
    const [x,z]=this.world(u,v)
    return [x,h+this.base,z]
  }
}

// Distances are in local metres. A door frame is also the origin for its
// steps, its walking camera and the matching gap through the vegetation.
const c=faculties
export const doors={
  leijun:new Portal(c.leijun,hall.u,hall.v,0,hall.width,hall.run,hall.rise,19.66,hall.glass-.651,-14.084,hall.apron),
  hongyi:new Portal(c.hongyi,0,0,0,officeDoor.width,officeDoor.run,officeDoor.rise,
    16.836,officeDoor.glass-.651,-1.569,officeDoor.apron),
  computer:new Portal(c.computer,computerEntry.u,computerEntry.v,0,computerEntry.width,computerEntry.run,
    computerEntry.rise,52.71,computerEntry.offset,-12.917,computerEntry.apron),
  zhenhua:new Portal(c.zhenhua,chinese.x,chinese.z,0,chinese.w,chinese.run,chinese.rise,39.39,
    chinese.glass-.651,0,chinese.apron),
  history:new Portal(c.zhenhua,history.x,history.z,Math.PI,history.w,.721,0,10.89,history.glass-.651,history.leaf,2.126,0,history.leaf),
  philosophy:new Portal(c.zhenhua,philosophy.x,philosophy.z,Math.PI*.5,philosophy.w,philosophy.run,
    philosophy.rise,18.251,philosophy.glass-.651,0,philosophy.apron,philosophy.level),
  yugang:new Portal(c.yugang,e.x,e.z,0,e.w,e.run,e.rise,29.21,e.offset,-8.884,e.apron),
  chemistry:new Portal(c.chemistry,eastLab.x,eastLab.z,0,eastLab.width,eastLab.run,eastLab.rise,24.17,
    eastLab.offset,7.052,eastLab.apron),
  physics:new Portal(c.physics,pe.u,pe.v,0,pe.w,pe.run,pe.rise,17.56,pe.glass-.651,-1.85,pe.apron),
  advanced:new Portal(c.advanced,...yupeng.world(0,ye.edge),yupeng.yaw,ye.width,ye.run,ye.rise,19.728,ye.glass-.651,0,ye.apron),
  marxism:new Portal(c.marxism,facultyWest.u,facultyWest.v,0,facultyWest.width,facultyWest.run,
    facultyWest.rise,21.373,facultyWest.glass-.651,1.052,facultyWest.apron),
  humanities:new Portal(c.humanities,he.u,he.v,0,he.width,he.run,he.rise,38.355,he.glass-.651,1.267,he.apron),
  journalism:new Portal(c.journalism,ps.x,ps.z,0,ps.width,ps.run,ps.rise,32.415,ps.glass-.651,-5.061,ps.apron),
  sociology:new Portal(c.sociology,soc.x,soc.z,soc.yaw,se.width,se.run,se.rise,12.711,se.glass-.651,.627,se.apron),
  // The mapped path arrives slightly right of the three central openings.
  specimen:new Portal(c.specimen,.227,9.65,0,sp.right-sp.ramp,sp.count*sp.tread,sp.rise,
    14.618,sp.glass-.651,1.742,sp.landing-sp.glass),
  banshan:new Portal(c.banshan,0,bs.front,0,bs.tread*2,bs.run,bs.rise,14.8,bs.glass-.651,0,bs.landing-bs.glass),
  lawschool:new Portal(c.lawschool,lawEntry.x,lawEntry.z,Math.PI,lawEntry.width,run,rise,38,
    threshold-.651,0,landing-threshold),
  languages:new Portal(c.languages,languageEntry.x,languageEntry.z,0,languageEntry.width,run,rise,37,
    threshold-.651,0,landing-threshold),
  economics:new Portal(c.economics,lobby.x,lobby.z,0,lobby.width,lobby.run,lobby.rise,21.708,lobby.glass-.651,-7.51,lobby.apron),
  international:new Portal(c.international,sieDoor.x,sieDoor.z,0,sieDoor.width,sieDoor.run,
    sieDoor.rise,22.861,sieDoor.glass-.651,-.687,sieDoor.apron),
  information:new Portal(c.information,simEast.x,simEast.z,simEast.yaw,2*stairHalf,stairFoot-simLanding,
    27*stepRise,37.63,simGlass-.651,4.684,simLanding-simGlass),
  socialresearch:new Portal(c.socialresearch,studyDoor.x,studyDoor.z,Math.PI/2,studyDoor.width,studyDoor.run,
    studyDoor.rise,23.861,studyDoor.glass-.651,-1.776,0,hubinRise),
  durham:new Portal(scienceHallSite,52.81,labCourt.rear+domeOffset,Math.PI,4.32,1.54,.61,17.8,0,4.1),
  aais:new Portal(house18,row18.doorX,row18.wall-.51,0,1.406,.168,row18.sill-.087,13.6,-.067,-4.379,row18.arcade-.117),
  guoxue:new Portal(house6,-twins.door,twins.wall,0,twins.opening,twins.lip,twins.threshold-twins.apron,9.058,-.651,3.023,twins.projection),
} as const
export type EntranceId=keyof typeof doors
const portals=Object.values(doors)

// The terrain grid and the forest both sample the same terraces. Index
// their bounds once, preserving the order where two graded areas overlap.
const grades=new Map<number,{sites:College[],portals:Portal[]}>()
const block=96
const gradeCell=(x:number,z:number)=>Math.floor(x/block)+Math.floor(z/block)*1024
function eachCell(f:Frame,r:number,add:(batch:{sites:College[],portals:Portal[]})=>void){
  for(let i=Math.floor((f.x-r)/block);i<=Math.floor((f.x+r)/block);i++){
    for(let j=Math.floor((f.z-r)/block);j<=Math.floor((f.z+r)/block);j++){
      const key=gradeCell(i*block,j*block)
      const group=grades.get(key)??{sites:[],portals:[]}
      add(group)
      grades.set(key,group)
    }
  }
}
for(const site of all)eachCell(site,136,g=>g.sites.push(site))
// Include the strip at the foot of the Law School courtyard (89 m).
for(const d of portals)eachCell(d,d===doors.lawschool?89:80,g=>g.portals.push(d))

// Approximate paved area in front of each portico (half width, depth).
// Ground cover and scenery use the same clearances as the pavement.
export const courts:Record<EntranceId,[number,number]>={
  leijun:[16,24],computer:[22.57,19.83],zhenhua:[26,31],history:[12,9],philosophy:[18,17],
  yugang:[15.82,13],chemistry:[12.8,12.137],physics:[15,14],advanced:[8.5,7.38],
  marxism:[12,20],humanities:[25.1,24],journalism:[13.5,27],sociology:[7.5,5.1],
  banshan:[15.8,9.1],specimen:[15.3,25.2],lawschool:[22.3,22.9],languages:[21,25.7],
  economics:[25.9,19.42],international:[7.6,8.3],information:[18.98,25.367],socialresearch:[16.3,11.9],
  durham:[8.34,7.25],aais:[8.321,8.621],guoxue:[3.12,6.64],hongyi:[11.3,8.8],
}
const openings=Object.entries(doors).map(([id,door])=>({door,bounds:courts[id as EntranceId]}))

export function collegeStep(x:number,z:number){
  if(Math.abs(x-house6.x)<15&&Math.abs(z-house6.z)<15){
    const v=twins.pairedFloor(6,...house6.local(x,z))
    if(v!==undefined)return house6.base+v
  }
  const group=c.socialresearch
  if(Math.abs(x-group.x)<92&&Math.abs(z-group.z)<42){
    const h=hubinFloor(...group.local(x,z))
    if(h!==undefined)return h===null?null:group.base+h
  }
  const sie=c.international
  if(Math.abs(x-sie.x)<63&&Math.abs(z-sie.z)<55){
    const h=sieFloor(...sie.local(x,z))
    if(h!==undefined)return sie.base+h
  }
  const sim=c.information
  if(Math.abs(x-sim.x)<73&&Math.abs(z-sim.z)<70){
    const h=simGround(...sim.local(x,z))
    if(h!==undefined)return h===null?null:sim.base+h
  }
  const j=c.journalism
  if(Math.abs(x-j.x)<57&&Math.abs(z-j.z)<48){
    const h=peisongFloor(...j.local(x,z))
    if(h!==undefined)return h===null?null:j.base+h
  }
  const hall=c.humanities
  if(Math.abs(x-hall.x)<48&&Math.abs(z-hall.z)<43){
    const [u,v]=hall.local(x,z)
    const h=humanitiesFloor(u-clockAxis,v)
    if(h!==undefined)return hall.base+h
  }
  const hy=c.hongyi
  if(Math.abs(x-hy.x)<24&&z-hy.z>39&&z-hy.z<67){
    const h=southOfficeFloor(...hy.local(x,z))
    if(h!==undefined)return hy.base+h
  }
  const ad=c.advanced
  if(Math.abs(x-ad.x)<86&&Math.abs(z-ad.z)<91){
    const [u,v]=ad.local(x,z)
    if(u>-31&&u<29&&v>-53&&v<9){
      const h=studyFloor(u,v)
      if(h!==undefined)return ad.base+h
    }
  }
  const phys=c.physics
  if(Math.abs(x-phys.x)<105&&Math.abs(z-phys.z)<114){
    const [u,v]=phys.local(x,z)
    const h=infillLevel(u,v)??oldPhysicsFloor(...westPhysics.local(u,v))
    if(h!==undefined)return h===null?null:phys.base+h
  }
  const literature=c.zhenhua
  if(Math.abs(x-literature.x)<68&&Math.abs(z-literature.z)<75){
    const h=squareLevel(...literature.local(x,z))
    if(h!==undefined)return h===null?null:literature.base+h
  }
  const chem=c.chemistry
  if(Math.abs(x-chem.x)<92&&Math.abs(z-chem.z)<83){
    const h=westFloor(...west.local(...chem.local(x,z)))
    if(h!==undefined)return h===null?null:chem.base+h
  }
  for(const door of portals){
    if(door===doors.computer&&Math.abs(x-door.x)<78&&Math.abs(z-door.z)<18){
      const y=lobbyHeight(...door.site.local(x,z))
      if(y!==undefined)return y===null?null:door.site.base+y
    }
    if(door===doors.computer&&Math.abs(x-door.x)<41&&z-door.z>25&&z-door.z<77){
      const [u,v]=door.site.local(x,z)
      for(const [l,r,end] of approachBeds){
        if(v<83.851||v>end+.237||u<l-.218||u>r+.218)continue
        if(Math.abs(v-end+.271)<.372&&(Math.abs(u-l)<.404||Math.abs(u-r)<.404))return null
        const edge=Math.min(u-l,r-u,v-84.086,end-v)
        return door.site.base+(edge<.204?.318:.213)
      }
    }
    const reach=door===doors.languages?34:23
    if(Math.abs(x-door.x)>reach||Math.abs(z-door.z)>reach)continue
    const [u,v]=door.local(x,z)
    if(door===doors.specimen){
      const h=specimenFloor(u,v)
      if(h!==undefined)return h===null?null:door.base+h
      continue
    }
    if(door===doors.banshan&&Math.abs(u)<bs.tread&&v>=bs.glass&&v<door.front){
      const n=Math.min(bs.count,Math.ceil((door.front-v)*bs.count/bs.run))
      return door.base+.087+n*bs.rise/bs.count
    }
    if(door===doors.economics){
      const h=emsFloor(u,v)
      if(h!==undefined)return h===null?null:door.base+h
    }
    if(door===doors.lawschool||door===doors.languages){
      const h=porchFloor(u,v,door===doors.lawschool)
      if(h!==undefined)return h===null?null:door.base+h
    }
    if(door===doors.sociology){
      const h=entranceFloor(u,v)
      if(h!==undefined)return h===null?null:door.base+h
    }
    if(door===doors.chemistry){
      const h=eastFloor(u,v)
      if(h!==undefined)return door.site.base+h
    }
    if(door===doors.yugang&&Math.abs(u)<door.width/2&&v>=door.glass&&v<=door.front){
      const t=clamp((door.front-v)/door.run)
      return door.site.base+.087+door.rise*Math.ceil(t*2)/2
    }
    if(door===doors.yugang&&u>=eastRamp.l&&u<=eastRamp.r&&v>eastRamp.n&&v<eastRamp.s)
      return door.site.base+eastRise(u)
    if(door===doors.computer){
      const h=computerFloor(u,v)
      if(h!==undefined)return h===null?null:door.site.base+h
    }
    if(door===doors.philosophy&&Math.abs(u)<9&&v>door.glass&&v<.44){
      const i=Math.ceil(4*clamp((door.front-v)/door.run))
      return door.base+.087+door.rise*i/4
    }
    if(door===doors.zhenhua){
      const h=southThreshold(u,v)
      if(h!==undefined)return h===null?null:door.base+h
    }
    if(Math.abs(u)<door.width/2&&v>=Math.min(door.glass,0)&&v<door.front){
      return door.base+.087+door.rise*clamp((door.front-v)/door.run)
    }
  }
}

export function blocksEntrance(x:number,z:number) {
  const site=c.socialresearch
  if(Math.abs(x-site.x)<112&&Math.abs(z-site.z)<53){
    const [u,v]=site.local(x,z)
    if(u> -71&&u<101&&v> -34&&v<36)return true
  }
  const a=c.advanced
  if(Math.abs(x-a.x)<113&&Math.abs(z-a.z)<118){
    const [u,v]=a.local(x,z)
    if(u>-36&&u<40&&v>-98&&v<94)return true
  }
  const f=c.physics
  if(Math.abs(x-f.x)<149&&Math.abs(z-f.z)<135){
    const [u,v]=f.local(x,z)
    if(u>-108&&u< -56&&v<25&&v> -68||u>-6&&u<61&&v>35&&v<78)return true
    // The paved lane continues beyond the open ground floor.
    if(u>26.561&&u<38.813&&v>7.867&&v<35.096)return true
  }
  for(const {door:d,bounds} of openings){
    if(Math.abs(x-d.x)>74||Math.abs(z-d.z)>74)continue
    const [u,v]=d.local(x,z)
    if(d===doors.international&&u> -67&&u<35&&v> -31&&v<42)return true
    if(d===doors.information&&u> -20&&u<32&&v> -44&&v<46)return true
    if(d===doors.economics&&u> -47&&u<70&&v> -18&&v<27)return true
    if((d===doors.lawschool||d===doors.languages)&&v>-1&&v<41&&Math.abs(u)<28)return true
    if(d===doors.sociology&&v>-6&&v<22&&u>-15&&u<21)return true
    if(d===doors.journalism&&v>-18&&v<39&&u>-32&&u<39)return true
    if(d===doors.marxism&&v>-48&&v<24&&u>-72&&u<17)return true
    if(d===doors.humanities&&v>-51&&v<41&&Math.abs(u)<38)return true
    if(d===doors.hongyi&&v>-5.15&&v<28.11&&u>-16.7&&u<35)return true
    if(d===doors.leijun&&v>21&&v<53&&u>-15&&u<18)return true
    if(d===doors.leijun&&v>-2&&v<28&&u>-40&&u<81)return true
    if(d===doors.philosophy&&v>0&&v<28&&Math.abs(u)<15.284)return true
    if(d===doors.zhenhua&&(v>-9&&v<47&&u>-24&&u<42||v> -40&&v<0&&u>20&&u<71))return true
    if(d===doors.chemistry&&v>2&&v<18&&Math.abs(u)<26)return true
    if(d===doors.yugang&&v>-50&&v<31&&u>-45&&u<24)return true
    if(d===doors.computer&&v>24&&v<72&&u>-41&&u<13)return true
    if(d===doors.banshan&&v>1&&v<42&&Math.abs(u+v*.22)<18)return true
    if(d===doors.aais&&v>0&&v<36&&u>-17.2&&u<14)return true
    if(d===doors.guoxue&&v>0&&v<40&&Math.abs(u-6.6)<15.9)return true
    if(d===doors.durham&&v>0&&v<25&&Math.abs(u)<12.2)return true
    if(v>-.73&&v<bounds[1]+.75&&Math.abs(u)<bounds[0]+.94)return true
    if(v<Math.min(-1.4,d.glass-.8)||v>d.distance+3.4)continue
    const side=Math.abs(u-d.doorX-(d.startX-d.doorX)*clamp(v/d.distance))
    if(side<(v<=d.front+5?d.width*.57+3.3:6.42))return true
  }
  return false
}
