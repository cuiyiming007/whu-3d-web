import { internationalDorms, suites } from './residencePlan.ts'
import { residenceApproach, residenceWall } from './internationalDorms.ts'
import { boguanId } from './boguanPlan.ts'
import { boguanEntry, boguanCourt, boguanWall } from './boguan.ts'
import { marketFront, westMarketDoor } from './westMarket.ts'
import { localCanopy, localWall } from './localWalls.ts'
import { healthId, tianyuanId, healthLevel, hallLevel, health, tianyuan } from './westServicesPlan.ts'
import { serviceCourt } from './westServiceCourt.ts'
import { healthEntry, diningEntry } from './westServiceWalls.ts'
import { practiceId } from './practicePlan.ts'
import { modelHallId, serviceSheds, modelPaths, hydraulicPaving } from './hydraulicPlan.ts'
import { modelHall, northShed } from './hydraulicHall.ts'
import { practiceCentre } from './practiceCentre.ts'
import { practiceCourt } from './practiceCourt.ts'
import { expressId, walks as expressWalks, paving as expressPaving } from './meiExpressPlan.ts'
import { meiExpress } from './meiExpress.ts'
import { clinicId } from './clinicPlan.ts'
import { clinicCourt, clinicEntry, clinicWall } from './clinic.ts'
import { Model, Skin } from './mesh.ts'
import { sideHouse } from './outbuildingPlan.ts'
import { serviceWall } from './yardRoofs.ts'
import { lightWall, sideGlass } from './outbuildings.ts'
import { hotelWalk } from './swan.ts'
import { skywalk } from './enterprise.ts'
import { aSite } from './enterprisePlan.ts'
import { podiumWall } from './skyline.ts'
import { estateWall } from './estate.ts'
import { balconyPairs } from './edgeRoofs.ts'
import { windowBays } from './hillsideWalls.ts'
import { guiWall, guiFiveEntry, guiSevenEntry } from './guiDorms.ts'
import { mapleDoor, mapleFourteen, mapleThree, mapleTwo, mapleTwelve } from './mapleDormPlan.ts'
import { mapleWall, mapleApproach } from './mapleDorms.ts'
import { towerEntry, towerWall } from './mapleCourt.ts'
import { meiWall } from './meiDorms.ts'
import { apartmentWall } from './lidaApartments.ts'
import { first, fourth, fifth, thirteen, fourteen, paired, blueEaves } from './lakeDormPlan.ts'
import { lakesideWall } from './lakesideDorms.ts'
import { trialPlots } from './trialPlots.ts'
import { exitA } from './xiaohongshanPlan.ts'
import { firstTower } from './districtPlan.ts'
import { zhongkeWall, zhongkeShops } from './zhongke.ts'
import { scienceGround } from './scienceDrives.ts'
import { bankHomes } from './scienceLanePlan.ts'
import { courtyardId, starCourt } from './starCourt.ts'
import { districtWall } from './districtWalls.ts'
import { xinghuEntry } from './xinghuDoor.ts'
import { stationSide, stationShafts } from './xiaohongshan.ts'
import { pave } from './pavement.ts'
import { shade } from './math.ts'
import type { CampusData, Relief } from './terrain.ts'
import { blockPlan, hasModel, type Block } from './contextPlan.ts'
import { earlyWall, northWall, southernWall } from './songCourtWalls.ts'
import { courtRoof } from './songCourtRoofs.ts'
import { courtApproach } from './songCourtEntries.ts'
import { primaryGate, primaryHall } from './primaryPlan.ts'
import { primaryEntrance, schoolWall } from './primary.ts'
import { nursery } from './nurseryPlan.ts'
import { nurseryGround } from './nurseryGround.ts'
import { primaryGround } from './primaryGround.ts'
import { contextRoof, isGlasshouse } from './contextRoof.ts'

const limestone=[0xded6c3,0xe3dfce,0xe9e1cf,0xcfc8b4,0xd4cbbb]
function palette({id,style:s,info}:Block) {
  // Buildings on the same street have similar finishes. Use a stable tint
  // per ID so adding a new footprint cannot recolour every subsequent row.
  const i=Number(id.replace(/\D/g,''))%limestone.length
  let wall=limestone[i],roof=0xbebcae
  if(s.housing)roof=0xb1b1a8
  if(s.hillside)roof=0x988b77
  if(s.classroom)roof=0xa8b4ad
  if(s.gui){wall=0xe6dfcd;roof=id==='153743130'?0x7a7a71:0xdad7c6}
  if(s.mei){wall=0xe7e3d8;roof=s.meiOld?0x66686a:0x81817b}
  if(s.hu||paired.has(id)){
    wall=0xdad5c7
    roof=id===fourth||id===fifth?0xc67c5b:blueEaves.has(id)?0xb9b9b0:0x96958a
    if(['103947045','306379145','103947063'].includes(id))roof=0x585752
    if(id===thirteen||id===fourteen)roof=0xd4d2c6
  }
  if(s.feng){wall=id===mapleTwo||id===mapleTwelve?0xc7cbce:0xe0e0dc;roof=0xbdbab0}
  if(s.hall){wall=0xe2e2d7;roof=0x709793}
  if(internationalDorms.has(id)){wall=0xe5ded0;roof=id===suites?0x9b9a93:0x7e7f79}
  if(info.use==='hospital')wall=0xeee9dd
  return {wall:info.wall??s.outer?.wall??s.school?.wall??s.skyline?.wall??s.outbuilding?.wall??s.estate?.wall??wall,roof:info.roof??s.outer?.deck??s.school?.cap??s.outbuilding?.cap??s.estate?.deck??roof}
}

function entry(m:Model,e:Block['entries'][number],b:Block,wall:number){
  const outer=b.style.outer?.kind
  if(outer==='youth'||outer==='guest')return xinghuEntry(m,b,e,outer==='guest')
  if(b.id===primaryGate)return primaryEntrance(m,e)
  if(b.id===boguanId)return boguanEntry(m,b)
  if(b.id===clinicId)return clinicEntry(m)
  if(b.id===healthId)return m.at(health.x,healthLevel,health.z,health.yaw,()=>healthEntry(m))
  if(b.id===tianyuanId&&e.role==='yes')
    return m.at(tianyuan.x,hallLevel,tianyuan.z,tianyuan.yaw,()=>diningEntry(m))
  if(b.id===mapleThree)return
  if(b.id===mapleFourteen)return towerEntry(m,b)
  const {frame}=e.wall
  const main=e.role==='main',exit=e.role==='emergency'
  const {width:w,center:u,sill}=e
  const h=Math.min(main?3.24:2.802,b.h-sill-.436)
  const [x,z]=frame.world(u,0)
  const door=exit?0x6c746d:0x405358
  const trim=shade(wall,.859)
  const wing=b.id==='103948546'
  if(b.id===first)return // Both entrances and their paving are modelled in firstWall.
  const v=wing?7.932:main?3.711:2.343
  const a=wing?11.329:w/2+(main?.985:.384)
  const corner=(j:number,k:number)=>frame.world(u+a*j,k)
  pave(m,b.relief,[corner(-1,-.068),corner(-1,v),corner(1,v),corner(1,-.068)],.069,0xbeb6a8,Skin.paving)
  m.at(x,sill,z,frame.yaw,()=>{
    if(b.style.local?.kind==='westMarket')return westMarketDoor(m,marketFront(e.wall))
    if(wing)return guiFiveEntry(m)
    if(b.id==='103948544')return guiSevenEntry(m)
    // The entrance follows its own street level, including secondary doors
    // a floor up or down from the building's nominal ground floor.
    m.box(0,-.714,.298,w+.26,.873,.655,0xada89c,Skin.granite,.76,true)
    if(sill-e.level>.056)m.box(0,-.489,.714,w+.38,.514,.358,0xb6ae9f,Skin.granite,.71)
    m.wall(0,-.423,.062,w,h+.424,trim,Skin.panel)
    m.wall(0,.146,.095,w-.254,h-.302,door,exit?Skin.metal:Skin.glass,main?4:2,1)
    m.wall(0,h-.57,.118,w-.249,.052,0x424738)
    if((b.style.mei||b.style.gui||b.style.feng||b.style.hu)&&b.info.name){
      const z=exit?.147:1.501
      m.box(0,h-.164,z,2.141,.433,.087,0x4d6359)
      m.label(0,h+.052,z+.049,1.882,.347,mapleDoor(b.id,b.info.name,e.u),'#fbf4df','transparent')
    }
    if(b.style.skyline?.kind==='fengyi')return
    if(b.style.local)localCanopy(m,b,e,h)
    else if(!exit)m.box(0,h-.066,.726,w+.327,.215,1.5,0xc1bcae)
    m.detail(()=>{
      for(const sign of [-1,1]){
        m.box(sign*(w/2-.068),-.31,.094,.156,h+.31,.29,trim,Skin.panel)
        m.wall(sign*.112,.828,.134,.034,.667,0xd4c8aa)
      }
      m.wall(0,.153,.117,.05,h-.715,0x54524e)
      if(!exit&&!b.style.local){
        m.box(0,h+.141,.701,w+.414,.052,1.677,0x657474)
        m.box(0,h-.107,.898,w-.21,.039,.828,0x8b745b)
      }
    })
  })
}

function wallFace(m:Model,b:Block,edge:Block['edges'][number],col:number){
  if(b.id===exitA)return stationSide(m,b,edge)
  if(b.style.outer?.kind==='zhongke')return zhongkeWall(m,b,edge,b.style.outer)
  if(b.style.outer)return districtWall(m,b,edge,b.style.outer)
  if(b.style.school)return schoolWall(m,b,edge,col)
  if(b.style.skyline)return podiumWall(m,b,edge,b.style.skyline)
  if(b.id==='103747576'&&edge.width>50&&edge.frame.c>0)return apartmentWall(m,b,edge.width)
  if(b.style.estate)return estateWall(m,b,edge,b.style.estate,col)
  if(b.style.local)return localWall(m,b,edge)
  if(b.style.outbuilding?.roof==='deck'&&serviceWall(m,b,edge,col))return
  if(b.style.outbuilding&&lightWall(m,b,edge,b.style.outbuilding))return
  if(b.id===boguanId)return boguanWall(m,b,edge)
  if(b.id===clinicId)return clinicWall(m,b,edge)
  if(internationalDorms.has(b.id))return residenceWall(m,b,edge)
  if(b.id===mapleFourteen)return towerWall(m,b,edge)
  if(b.style.feng)return mapleWall(m,b,edge,col)
  if(b.style.gui)return guiWall(m,b,edge)
  if(b.style.mei)return meiWall(m,b,edge)
  if(lakesideWall(m,b,edge))return
  const {style:s,y,h,low,floors,pitch}=b
  const {width,inner,frame}=edge
  const glass=isGlasshouse(b)
  const end=s.hostel&&b.fill>.89&&width<b.d*1.149
  const broad=!inner&&!end&&width>16
  const balcony=broad&&s.housing&&frame.c>.112
  const bay=end?7.63:s.classroom||s.service?3.18:s.housing?3.91:3.513
  const n=Math.max(1,Math.round(width/bay))
  const trim=shade(col,.878),base=shade(col,.741)
  const skin=width<1.926||b.info.use==='toilets'?Skin.render:balcony?Skin.loggia:
    (s.classroom||s.service)&&b.floors>1?Skin.academic:Skin.facade
  m.wall(0,low-1.47,0,width,y-low+1.47,base,Skin.ashlar,width,y-low+1.47,.73)
  if(glass){
    m.wall(0,y,0,width,h-y,0x759492,Skin.greenhouse,Math.ceil(width/1.78),3)
  }else if(s.hall){
    m.wall(0,y,0,width,h-y-3.331,col,Skin.render,width,h-y,.83)
    m.wall(0,h-3.331,0,width,2.164,0x658085,Skin.curtain,Math.ceil(width/1.9),2)
    m.wall(0,h-1.167,0,width,1.167,col,Skin.panel)
  }else if(skin===Skin.render)m.wall(0,y,0,width,h-y,col,skin,width,h-y,.818)
  else windowBays(m,b,edge,n,skin,col)
  m.wall(0,h,0,width,.51,glass?0xd4dfd4:shade(col,.891),Skin.render)
  if(balcony&&s.edgeRoof?.kind==='loggia')return balconyPairs(m,b,width)
  m.detail(()=>{
    if(!broad||glass||s.hall||s.single)return
    if(balcony){
      for(let j=1;j<floors;j++)m.box(0,y+j*pitch-.014,.096,width,.144,.22,trim)
    }
  })
}

export function contextBlock(m:Model,b:Block){
  if(b.style.song){
    const n=b.style.song.n,side=n<9?earlyWall:n>12?southernWall:northWall
    for(const e of b.edges){
      const {x,z,yaw}=e.frame
      m.at(x,0,z,yaw,()=>side(m,b,e))
    }
    return courtRoof(m,b)
  }
  if(b.id===expressId)return meiExpress(m,b)
  if(b.id===practiceId)return practiceCentre(m,b)
  if(b.id===modelHallId)return modelHall(m)
  if(serviceSheds.has(b.id))return northShed(m,b)
  const {wall,roof}=palette(b)
  for(const edge of b.edges){
    const {x,z,yaw}=edge.frame
    m.at(x,0,z,yaw,()=>wallFace(m,b,edge,wall))
  }
  for(const e of b.doors)entry(m,e,b,wall)
  contextRoof(m,b,wall,roof)
}

export function contextBuildings(data:CampusData,relief:Relief) {
  const regions=new Map<string,Model>()
  function zone(x:number,z:number){
    const key=Math.floor(x/153)+','+Math.floor(z/153)
    if(!regions.has(key))regions.set(key,new Model())
    return regions.get(key)!
  }
  for(const block of data.buildings){
    if(hasModel(block[0])||block[2].length<3)continue
    const b=blockPlan(block,data,relief)
    const m=zone(b.frame.x,b.frame.z)
    contextBlock(m,b)
    if(b.style.skyline?.kind==='swan')hotelWalk(m,b)
    if(b.id===bankHomes)scienceGround(m,relief)
    if(b.id===courtyardId)starCourt(m,relief)
    if(b.id===aSite)skywalk(m,b)
    if(b.id===exitA)stationShafts(m,b)
    if(b.id===firstTower)zhongkeShops(m,b)
    if(b.id===primaryHall)primaryGround(m,b)
    if(b.id===nursery)nurseryGround(m,b)
    if(b.style.song)courtApproach(m,b)
    if(b.id===practiceId)practiceCourt(m)
    if(b.id===modelHallId)for(const p of modelPaths)pave(m,relief,p,hydraulicPaving,0xc0b9a8,Skin.paving)
    if(b.id===expressId)for(const p of expressWalks)pave(m,relief,p,expressPaving,0xc3b89f,Skin.paving)
    if(b.id===clinicId)clinicCourt(m)
    if(b.id===healthId||b.id===tianyuanId)serviceCourt(m,b)
    if(b.id===boguanId)boguanCourt(m,b)
    if(internationalDorms.has(b.id)&&b.id!==suites)residenceApproach(m,b)
    if(b.style.feng)mapleApproach(m,b)
  }
  sideGlass(zone(sideHouse.x,sideHouse.z),relief)
  trialPlots(zone,relief,data.plots)
  return regions
}
