import * as T from 'three'
import { type CampusData, type Relief, ARCHES, GATE, ADMIN, ADMIN_BASE, SCIENCE, AVENUE, HOUSE_19, LIBRARY, MEMORIAL, avenueZ } from './terrain.ts'
import { centre,nearMarket } from './gongxuePlan.ts'
import { canteen,byCanteen } from './songDiningPlan.ts'
import { blueMoon,nearMoon,treesFront,treeZ,door as moonDoor } from './blueMoonPlan.ts'
import { nearStadium,stadium } from './songyuanStadiumPlan.ts'
import { songyuan, nearSongyuan } from './songyuanPlan.ts'
import { nearRows, engineeringLibrary, song3, song4, song5, song6, song7, song8, song9, song10, workshop, waterLab, song11, monitoring } from './songyuanRows.ts'
import { urban, urbanTree, nearUrban } from './urbanPlan.ts'
import { lane } from './residencePlan.ts'
import { coffee, nearCoffee } from './coffeePlan.ts'
import { clinic } from './clinicPlan.ts'
import { inMapleCourt, mapleThreeFace } from './mapleDormPlan.ts'
import { maple, maples, court as mapleCourt } from './mapleDiningPlan.ts'
import { fourteenNorth } from './lakeDormPlan.ts'
import { lakeHall } from './lakeDiningPlan.ts'
import { auditorium, courtLevel } from './clubPlan.ts'
import { engineering } from './engineeringPlan.ts'
import { artsPlan, artsTree, courtTrees, courtSaplings, lawPlan, poetCourt } from './lionPlan.ts'
import { upper as fieldDeck } from './fieldStairPlan.ts'
import { courts as dormCourts, home9, home16, home17, nearCourts } from './songCourtsPlan.ts'
import { northDorms, dorm7, pathAxis } from './songDormPlan.ts'
import { song14 } from './songFourteenPlan.ts'
import { hydraulic } from './hydraulicPlan.ts'
import { practice, cedars } from './practicePlan.ts'
import { express, expressTrees } from './meiExpressPlan.ts'
import { tianyuan, health } from './westServicesPlan.ts'
import { fieldBelts } from './fieldPlan.ts'
import { GYM, gymTrees, nearGym } from './gymPlan.ts'
import { TOWER, TOWER_BASE, STAIR_FRONT, approachEdge, approachLevel } from './terrain.ts'
import { KUNPENG, nearSquare, levels } from './kunpengPlan.ts'
import { Model, Skin } from './mesh.ts'
import { boundsOf, clamp, inside, random, shade, TAU, type V2, type V3 } from './math.ts'
import { inPlot } from './trialPlots.ts'
import { moonAnnex, shortTunnel, sideHouse, sideW, sideD } from './outbuildingPlan.ts'
import { Road, campusRoads } from './streets.ts'
import type { WalkingSurface } from './walking.ts'
import { planters as hubin } from './sociologyPlan.ts'
import { planters } from './zhenhuaPlan.ts'
import { simNorth } from './informationPlan.ts'
import { blocksEntrance, doors as schoolDoors } from './collegeSites.ts'
import { lida, upper, lower, foot } from './lidaPlan.ts'
import { nearHistoricGardens, hydraulics, yage } from './heritageSites.ts'
import { scienceDrive } from './scienceDrives.ts'
import { inDrive } from './starCourt.ts'
import { underBalcony } from './swanPlan.ts'
import { atArcade } from './enterprisePlan.ts'
import { fusion } from './fusionPlan.ts'
import { garden as nursery, atNursery, playSpace } from './nurseryPlan.ts'
import { arch as schoolArch, nearSchool, field as schoolField } from './primaryPlan.ts'
import { schoolhouse } from './gengziPlan.ts'
import { nearTuan, tuan, doorways, tuanTrees, walkLevel } from './butterflyPlan.ts'
import { ENLAI, nearEnlai, shoulder, topWalk, lip, crest } from './enlaiPlan.ts'
import { byVillas, laneGap } from './villaLanePlan.ts'
import { trunk as museumTree } from './tenPlan.ts'
import { HOUSE_1, HOUSE_2, HOUSE_3, HOUSE_8, HOUSE_10, HOUSE_11, HOUSE_13, HOUSE_14, HOUSE_16, HOUSE_17, HOUSE_18, villas, HOUSE_12, HOUSE_20, HOUSE_21 } from './villaPlan.ts'
import { villaViews } from '../villaViews.ts'
import { cornerTrees, studyTrees } from './studyGarden.ts'
import { hall, eastPlane, eastRuns, pit, pitLevel, shadeRow, staffPlanting, plinth, terrace, shops as shopPaving } from './meiDiningPlan.ts'
import { curb, treeLine, dining, diningTrees, lowPaving } from './diningPlan.ts'
import { windHall, windBase, windTrees, walkEdge } from './guiWestPlan.ts'
import { lodge, parking, hillOffice } from './lodgePlan.ts'
import { COURTS, sportsFloor } from './meiCourtsPlan.ts'
import { bankLocation, byMei, MEI, rear, mainBank, treeRow, shadeTrees as meiTrees, run, tier, meiBase } from './meicaoPlan.ts'
import { summitRock } from './summitPlan.ts'
import { GroundPlan, villaPath } from './grounds.ts'
import { approachEnd, bankApproach, bankAt, LAKE_GATE, nearLingbo, PIER, PROMENADE, span } from './lingboPlan.ts'
import { fifthBridge, bridgeWidth, bridgeFoot } from './fifthPlan.ts'
import { quadTree } from './quadTrees.ts'
import { fourthGate } from './fourthPlan.ts'
import { BIO, CENTRAL, MUSEUM, museumPits, museumLevel, STADIUM, T1, T2, T3, T4, T5, T6, type Site } from './sites.ts'

type Kind = 'cherry' | 'green' | 'cedar' | 'deodar' | 'plane'
type Tree = {x:number,y:number,z:number,h:number,w:number,kind:Kind,tone:number,rotation:number}
const kinds:Kind[]=['cherry','green','cedar','deodar','plane']
const palettes = {
  cherry:[0xffc6cd,0xf8b2bf,0xffd5d4,0xffc5cf,0xffe2da,0xf7aab7],
  green:[0x658743,0x739447,0x9eb351,0x7f9e41,0x618850,0x497451,0xafba58,0x63894c,0x436e4e],
  plane:[0x7f9644,0x92a647,0x759448,0x879f4b,0x72864a,0x9ca953],
  deodar:[0x395845,0x446954,0x4c654f,0x345c4e],
  cedar:[0x375f49,0x4c754f,0x537758,0x366a57,0x47704a],
}

/** The closer variant adds a branching trunk and many irregular lobes.
 * The far variant shares the same size and palette to avoid a change of silhouette. */
function treeGeometry(kind:Kind,quality:number,material:T.Material) {
  const m=new Model(), rand=random(539+quality)
  const cedar=kind==='cedar'||kind==='deodar'
  const skin=kind==='cherry'?Skin.cherry:cedar?Skin.pine:Skin.foliage
  const cherry=kind==='cherry'
  const branches=random(4928+quality)
  function tuft(x:number,y:number,z:number,rx:number,ry:number,rz:number,brightness:number) {
    const c=shade(0xffffff,clamp(brightness,.48,1))
    const slices=quality===2?7:5
    const rings=quality===2?5:3
    const head=m.index()
    const phase=rand()*6.28
    for(let j=0;j<=rings;j++) {
      const a=(j/rings-.5)*Math.PI
      const lat=Math.sin(a),rr=Math.cos(a)
      for(let i=0;i<slices;i++) {
        const theta=i*TAU/slices+phase+j*.43
        const nx=rr*Math.cos(theta),nz=rr*Math.sin(theta)
        const jagged=1+rr*(rand()-.5)*(quality?.39:.28)
        const offset=rr*(rand()-.5)*.22
        const tint=shade(c,.87+lat*.125+offset*.53)
        const scale=quality===2&&cherry?.81:quality===0?1.13:.94
        m.vertex([x+nx*rx*jagged*scale,y+(lat+offset)*ry*scale,z+nz*rz*jagged*scale],[nx,lat,nz],tint,skin)
        if(j>0) {
          const left=head+slices*j+i, right=head+slices*j+(i+1)%slices
          if(j>1)m.face(left-slices,left,right-slices)
          if(j<rings)m.face(left,right,right-slices)
        }
      }
    }
    if(quality>0) {
      // Small cutouts wrap individual parts of the crown in world space.
      // Their orientations are fixed, so the branches look solid when orbiting.
      const count=quality===2?(cherry?26:cedar?7:14):(cherry?6:cedar?2:3)
      const u0=cherry?.5:0,v0=cedar?.5:0
      for(let i=0;i<count;i++) {
        const angle=i*2.399963+phase,ny=2*(i+.5)/count-1,r=Math.sqrt(1-ny*ny)
        const nx=r*Math.sin(angle),nz=r*Math.cos(angle)
        const j=.84+branches()*.25
        const p:V3=[x+nx*rx*j,y+ny*ry*j,z+nz*rz*j]
        const size=(.32+branches()*.35)*(quality===1?1.17:1)
        const k=m.index()
        const tilt=clamp(ny+(branches()-.5)*.82,-.94,.94)
        const lift=Math.sqrt(1-tilt*tilt)
        const a=angle+(branches()-.5)*2.4,si=Math.sin(a),co=Math.cos(a)
        const n:V3=[nx,ny,nz],color=shade(c,.91+.091*ny+branches()*.093)
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          m.vertex([p[0]+size*rx*(u*co-v*si*tilt),p[1]+v*size*ry*lift,p[2]+size*rz*(-u*si-v*co*tilt)],n,color,
            skin+5,u0+.25+u*.249,v0+.25+v*.249)
        }
        m.face(k,k+1,k+2)
        m.face(k,k+2,k+3)
      }
    }
  }
  if(kind==='deodar'){
    // The old cedars along the laboratory have a long exposed bole.
    // Keep the low, almost horizontal boughs open between the needles.
    const bark=0x624e43,mid:V3=[-.013,.462,.017],fork:V3=[.034,.713,.026]
    if(!quality)tuft(0,.78,0,.426,.241,.421,1)
    else{
      m.beam([0,-.032,0],mid,.027,bark,8,.021,Skin.bark)
      m.beam(mid,fork,.022,bark,7,.014,Skin.bark)
      m.beam(fork,[.012,.943,.013],.014,bark,6,.006,Skin.bark)
      for(let i=0;i<19;i++){
        const t=i*2.398,u=Math.sin(t),v=Math.cos(t)
        const level=.461+.0211*i
        const dx=i<13?-.013+.047*clamp((level-.46)/.251):.027
        const reach=(.47-.012*i)*(.834+branches()*.177)
        const p=(f:number,y:number,s=0):V3=>[dx+f*reach*u-s*v,y,.018+f*reach*v+s*u]
        const a=p(0,level),b=p(.55,level+.053),c=p(.991,level+.048)
        m.beam(a,b,.011,bark,5,.006,Skin.bark)
        m.beam(b,c,.006,bark,5,.002,Skin.bark)
        const radius=.104+.044*branches()
        tuft(...c,radius,.029,radius,.921+i*.005)
        if(quality===2||i>6){
          for(const s of [-1,1]){
            const j=p(.692,level+.039+branches()*.043,s*.136)
            m.beam(b,j,.005,bark,4,.002,Skin.bark)
            tuft(...j,radius*.79,.024,radius*.85,.918+.007*i)
          }
        }
      }
      tuft(.014,.889,.015,.261,.106,.244,1)
    }
  }else if(kind==='plane'){
    // London planes by Guiyuan have pale, exposed forks rising above
    // the second row of windows before opening into a wide crown.
    if(quality===0){
      tuft(0,.764,0,.509,.238,.488,1)
    }else{
      const bark=0xb8af94, foot:V3=[.012,.194,.006], fork:V3=[-.021,.322,.017]
      m.beam([-.006,-.03,0],[0,.079,0],.034,0xe1dbc5,9,.027,Skin.bark)
      // Overlap the open ends at the elbows. The two rings have different
      // facet counts and normals, visible at eye height beside the stairs.
      m.beam([-.0005,.073,0],[.013,.206,.0065],.027,bark,9,.024,Skin.bark)
      m.beam([.015,.182,.005],[-.023,.331,.018],.024,bark,8,.022,Skin.bark)
      for(let i=0;i<6;i++){
        const t=i*2.4,a=Math.sin(t),b=Math.cos(t),f=.75+rand()*.46
        const knee:V3=[.148*a*f,.464+.054*rand(),.166*b*f],head:V3=[.336*a*f,.708+rand()*.091,.326*b*f]
        const joint:V3=[knee[0]*.984,knee[1]-.006,knee[2]*.984]
        m.beam(i===2?foot:fork,knee,.0135,bark,6,.0092,Skin.bark)
        m.beam(joint,head,.0093,bark,5,.0042,Skin.bark)
        tuft(...head,.215,.146,.184,.931+rand()*.105)
        if(quality===2){
          const tip:V3=[.274*a-.122*b,.653+rand()*.073,.274*b+.119*a]
          m.beam(knee,tip,.006,bark,5,.002,Skin.bark)
          m.beam(knee,[a*.117,.736,b*.123],.007,bark,5,.004,Skin.bark)
          tuft(...tip,.164,.117,.153,.898+rand()*.092)
        }
        if(i%2===0)tuft(.146*a,.84+rand()*.03,.157*b,.257,.155,.237,1)
      }
    }
  }else if(quality===0) {
    tuft(0,.61,0,.49,kind==='cedar'?.43:.39,.49,1)
  } else {
    const trunk=0x71503e
    m.beam([0,-.08,0],[-.011,.223,.012],cherry?.029:.036,trunk,7,.021,Skin.bark)
    m.beam([-.011,.221,.012],[.024,.59,-.022],.021,trunk,6,.008,Skin.bark)
    if(kind==='cedar') {
      for(let i=0;i<6;i++){
        const radius=(.55-i*.072)*(.92+branches()*.15)
        const h=.25+i*.123
        tuft(Math.cos(i*3.2)*.04,h+.063,Math.sin(i*2.08)*.04,radius,.176,radius,.88+i*.024)
        if(quality>1)for(let j=0;j<4;j++) {
          const t=j*Math.PI/2+i*1.21
          tuft(Math.cos(t)*radius*.8,h,Math.sin(t)*radius*.8,radius*.34,.086,radius*.37,.9+i*.018)
        }
      }
    } else {
      const count=quality===2 ? (cherry?16:12) : 6
      for(let i=0;i<count;i++) {
        const t=i*2.399
        const f=i/count, radius=(.32-.21*f)*(.84+rand()*.32)
        const x=Math.cos(t)*radius,z=Math.sin(t)*radius
        const y=(cherry?.465:.42)+f*(cherry?.376:.41)+rand()*.055
        const r=(.175+.074*rand())*(quality===1?1.23:1)
        const fork:V3=[x*.48+(branches()-.5)*.061,.32+.23*f,z*.48+(branches()-.5)*.061]
        if(i<(cherry?11:8)&&quality>1) {
          m.beam([-.011+.021*f,.21+.123*f,.009-.016*f],fork,.0133,trunk,5,.0078,Skin.bark)
          m.beam(fork,[x,y,z],.0084,trunk,5,.002,Skin.bark)
          m.beam(fork,[x-z*.41,y-.048,z+x*.41],.006,trunk,5,.0015,Skin.bark)
        }
        tuft(x,y,z,r,cherry?r*.64:r*.86,r*.93,.91+rand()*.14)
        if(quality===2&&i<7)tuft(x*1.39,y-.023,z*1.39,r*.52,r*.48,r*.55,.94+rand()*.075)
      }
      tuft(.014,.842,0,.237,.163,.237,1.04)
    }
  }
  return m.chunks(material,kind)[0].mesh.geometry
}

// Use the final kerbs after sampling the woodland. Changing the original
// random mask here would also move unrelated trees all over the mountain.
export function clearTrunks(trees:Tree[],roads:Road[],surface:WalkingSurface,relief:Relief) {
  const bands=roads.map(road=>({road,...boundsOf(road.pts)}))
  const clear=(x:number,z:number,radius:number)=>{
    for(const b of bands){
      if(x<b.l-7||x>b.r+7||z<b.n-7||z>b.s+7)continue
      const {s,distance}=b.road.near(x,z)
      if(distance<b.road.halfAt(s)+radius)return {road:b.road,s}
    }
  }
  return trees.filter(t=>{
    const margin=.884+.031*t.w
    const hit=clear(t.x,t.z,margin)
    if(!hit)return true
    const {road,s}=hit
    const [x,z]=road.point(s),[a,b]=road.point(s,1)
    // At the fork west of the dormitories keep the cherries on the
    // uphill side, out of both alleys and in front of the low hedge.
    const west=t.kind==='cherry'&&road.name==='樱园西路'&&t.z>74
    const side=west||(t.x-x)*(a-x)+(t.z-z)*(b-z)<0?-1:1
    for(const offset of [0,-2.857,2.857,-5.421,5.421])for(const gap of [1.972,2.886,4.113]){
      const at=s+offset
      if(at<0||at>road.length)continue
      const [u,v]=road.point(at,side*(road.halfAt(at)+gap))
      if(clear(u,v,margin+.16))continue
      const h=surface.floor(u,v)
      if(h==null||Math.abs(h-relief.meshHeight(u,v))>.299)continue
      if(trees.some(q=>q!==t&&Math.abs(q.x-u)<2.2&&Math.abs(q.z-v)<2.2&&q.h>2.5))continue
      t.x=u
      t.z=v
      t.y=h-.27
      return true
    }
    // Clipped hedges on the administrative building's raised forecourt
    // already sit behind a kerb. Keep these where there is no farther
    // planting strip as long as the trunk clears the carriageway.
    return !clear(t.x,t.z,.319+.031*t.w)
  })
}

export function plantTrees(data:CampusData,relief:Relief,plan:GroundPlan,surface:WalkingSurface) {
  const trees:Tree[]=[],rand=random(39287)
  const mask=document.createElement('canvas')
  mask.width=2700
  mask.height=2250
  const ctx=mask.getContext('2d',{willReadFrequently:true})!
  ctx.translate(1200,810)
  ctx.fillStyle=ctx.strokeStyle='#fff'
  function path(pts:V2[],width:number,fill=false) {
    ctx.beginPath()
    for(const [x,z] of pts) ctx.lineTo(x,z)
    if(fill) {ctx.closePath();ctx.fill()}
    ctx.lineWidth=width
    ctx.stroke()
  }
  // Sample the original mask first so new streets across the northern
  // cutoff don't reroll the woodland around the historic campus.
  const {roadStart,blocks}=data.songyuan
  const additions=new Set(blocks)
  // Filter the new lakeside house with the beds, after random sampling.
  for(const [id,,pts] of data.buildings)if(!additions.has(id)&&id!==shortTunnel&&id!==moonAnnex)path(data.woodlandMask?.[id]??pts,5,true)
  for(let i=0;i<roadStart;i++){
    const [w,pts]=data.roads[i]
    path(pts,w+3.9)
  }
  for(const [,pts] of data.grounds) path(pts,3,true)
  for(const pts of data.lake) path(pts,3,true)
  path(data.moon.bank,2.34,true)
  // Retain a narrow break in the canopy along the north ridge. The main
  // footpath farther south already has its clearance in data.roads.
  path([[454,739],[468,721],[492,701],[533,692],[555,698],[586,711],[609,708],
    [650,714],[666,725],[679,733],[706,731],[731,754]],7)
  path(villaPath,7)
  path([[661,774],[663,801]],24)
  path([[665,780],[684,811]],15)
  path([[-286,289],[-286,309]],13)
  for(const [x,z,r] of [[679,721,17],[468,721,19],[-286,289,11]]) {
    ctx.beginPath()
    ctx.arc(x,z,r,0,TAU)
    ctx.fill()
  }
  ctx.fillRect(-110,-44,220,140)
  ctx.fillRect(-108,89,216,15)
  ctx.fillRect(-204,-31,115,54)
  ctx.fillRect(151,7,138,96)
  ctx.fillRect(330,152,80,92)
  path([[675,746],[680,718]],23)
  path([[684,724],[700,764]],15)
  path([[-192,160],[-232,149]],15)
  ctx.fillRect(-260,120,60,62)
  ctx.fillRect(147,533,57,34)
  path([[-110,82],[102,79],[275,95]],22)
  path([ADMIN.world(0,0),ADMIN.world(0,232)],119)
  path([GATE.world(0,-74),GATE.world(0,49)],46)
  const pixels=ctx.getImageData(0,0,mask.width,mask.height).data
  ctx.clearRect(-255,-648,781,471)
  for(const [id,,pts] of data.buildings)if(additions.has(id))path(pts,6.543,true)
  for(const [w,pts] of data.roads.slice(roadStart))path(pts,w+3.9)
  const northMask=ctx.getImageData(1200-255,810-648,781,471).data
  const inExtension=(x:number,z:number)=>{
    const i=Math.round(x)+255,j=Math.round(z)+648
    return i>=0&&i<781&&j>=0&&j<471&&northMask[(j*781+i)*4+3]>0
  }
  // Taper the clearing from each front wall towards both camera positions.
  // This preserves the woods between the three rows and avoids placing an
  // eye inside a tree crown when a second house is close behind the viewer.
  const yards=villas.map((v,i)=>{
    const view=villaViews[i],photo=view.portrait?.eye??view.eye
    const [a,b]=v.local(view.eye[0],view.eye[2]),[c,d]=v.local(photo[0],photo[2])
    return {v,a,b,c,d}
  })
  const clear=(x:number,z:number)=>!pixels[((Math.round(z)+810)*mask.width+Math.round(x)+1200)*4+3]
  // Thin only the approaches. Preserve the original random sequence for
  // the flowering trees and the mountain woodland on the far side of campus.
  const approaches:[Site,number,number,number,number][]=[
    [CENTRAL,-84,76,37,83],[CENTRAL,-12,38,75,119],[BIO,-43,35,30,91],[BIO,19,55,-54,-17],
    [MUSEUM,-28,51,-96,22],[STADIUM,-60,60,-102,127],
    [T1,-24,24,6,35],[T2,-28,27,4,37],[T3,-33,33,0,31],[T4,-40,26,-42,-7],
    [T5,-78,-49,-7.624,6.639],[T5,-55,55,6,27],[T5,-39,39,22,53],[T6,-28,28,5,30],
  ]
  const g=data.garden
  const roads=campusRoads(data)
  const avenue=roads.filter(r=>r.name==='自强大道'&&r.pts.some(p=>p[0]< -450))
  const inPlaza=(x:number,z:number)=>{
    if(x < -800||x>137||z< -43||z>775)return false
    if(x>102&&z<17&&z>-11)return true // east side of the old literature school
    if(x> -212&&x< -93&&z> -34&&z<37)return true
    if(x< -234&&x> -630&&z>300&&z<660) {
      if(inside(g.lawn,x,z)||inside(g.yard,x,z))return true
      if(avenue.some(road=>road.near(x,z).distance<12.4))return true
    }
    if(x> -171&&x< -53&&z>205&&z<308)return true
    for(const [f,l,r,n,s] of approaches) {
      if(Math.abs(x-f.x)>152||Math.abs(z-f.z)>152)continue
      const [u,v]=f.local(x,z)
      if(u>l&&u<r&&v>n&&v<s)return true
    }
    return false
  }
  function add(x:number,z:number,h:number,w:number,kind:Kind,y=relief.height(x,z)) {
    // Keep the approach to the gatehouses and the view from the summit clear.
    if(z>94&&z<143&&Math.abs(x+(z-67)*.354)<11)h=Math.min(h,6.8)
    if(z>94&&z<127&&Math.abs(x-214)<11)return
    if(x>283&&x<510&&z>556&&z<721) {
      const distance=(468-x)*.532+(721-z)*.847
      const offset=(468-x)*.847-(721-z)*.532
      if(distance>0&&Math.abs(offset)<distance*.59+4) {
        h=Math.min(h,99-y-.16*distance+Math.abs(offset)*.085)
        if(h<1.2)return
        w=Math.min(h*1.16,w)
      }
    }
    const palette=palettes[kind]
    trees.push({x,y:y-.27,z,w,h,kind,tone:palette[Math.floor(rand()*palette.length)],rotation:rand()*TAU})
  }
  // Staggered two-sided alley. Keep gaps on the three stairway sight lines.
  for(let i=-17;i<=39;i++) {
    for(const s of [-1,1]) {
      const x=i*6.83+(s>0?3:0)+1.4*rand()
      if (ARCHES.some(v=>Math.abs(x-v)<(s>0?6.1:5.2))||Math.abs(x-217)<7)continue
      const z=avenueZ(x)+s*(6.65+rand()*1.68)
      const uphill=s<0&&Math.abs(x)<105
      const t=clamp((STAIR_FRONT-z)/(STAIR_FRONT-approachEdge))
      const raised=uphill&&t>0?.41+t*(approachLevel-.538):0
      // The trees on the sloping bank are spaced just far enough for
      // glimpses of the masonry. The southern crowns reach over the walk.
      const h=6.34+rand()*2.81,w=8.8+rand()*3.17
      if(s<0&&x>182&&x<252){
        // Leave the narrow western stair from the avenue open.
        const [u,v]=SCIENCE.local(x,z)
        const step=Math.abs(u+19.208)<3.9?(u< -19.208?-23.27:-14.9):u
        const pt=SCIENCE.world(step,v)
        add(...pt,h+.712,w*.811,'cherry',relief.meshHeight(...pt)+.051)
      }else add(x,z,uphill?h*.911:h,uphill?w*.692:w,'cherry',AVENUE+.08+raised)
    }
  }
  for(let i=-13;i<=13;i++) {
    const x=i*8.14+rand()*1.98
    if(ARCHES.some(v=>Math.abs(x-v)<8.8)) continue
    add(x,94+rand()*6,8+rand()*5.3,7+rand()*6,rand()<.5?'cherry':'green')
  }
  for(const side of [-1,1]) {
    add(side*12.24,5.75,6.54,5.64,'green',LIBRARY+.17)
    for(const x of [26.4,32,37.9])
      add(side*x,22.56,x===32?11:7.6+rand()*2,x===32?5.2:7.1,x===32?'cedar':'cherry',LIBRARY+.96)
    for(const x of [23.5,29,34,54,61.3]) {
      for(const z of [-9,-19.85,-36,-46]) {
        if(x<33.5 && (z<-14||x<25)||side<0&&x>53&&z>-25)continue
        // Leave both side approaches to the library open up to the stone
        // balconies. Retain the pair of trees on the northern margin.
        const approach=x===34&&z===-19.85
        add(side*(approach?29.66:x),approach?-42.47:z,10+rand()*7,5+rand()*4,rand()<.67?'cedar':'green',LIBRARY)
      }
    }
    for(const z of [30,43,57,69]) add(111.4*side,z+(side<0&&z===30?7:0),10+rand()*5,7.4+rand()*3.5,'cedar')
    for(let i=0;i<11;i++){
      const [x,z]=GATE.world(16.43*side+1.12,i*10.61-71)
      add(x,z,12.68+rand()*3.75,13.5,'green')
    }
    for(let i=0;i<13;i++){
      // There are two levels. Trees on the terrace stand behind the
      // railing and are distinct from the clipped row on Xuefu Road.
      const row=i<4?-11.847+i*2.224:i<10?4.08+(i-4)*2.217:23.227
      const col=i<10?19.49+rand()*4.32:17.551+(i-10)*3.958+rand()*.383
      const z=row+rand()*.697
      const h=10.21+rand()*6.51,w=4.012+rand()*2.433
      add(...ADMIN.world(side*col,z),i<10?h:(side>0?.448:.257)*h,i<10?w:w*.836,
        i<10&&i%3?'cedar':'green',ADMIN_BASE+engineering.deck+(i<10?.2:.028))
    }
    for(let i=0;i<8;i++){
      const [x,z]=ADMIN.world(side*(24.378+3.11*i),42.326+rand()*4.179)
      add(x,z,8.3+rand()*6.2,9.6,'green',i<7?Math.max(relief.meshHeight(x,z),ADMIN_BASE+fieldDeck):undefined)
    }
  }
  for(let i=0;i<130;i++) {
    const x=rand()*398-80,z=rand()*33+104
    if(!clear(x,z)|| Math.abs(x)<10 || x>142)continue
    const kind=rand()<.28?'cherry':'green'
    add(x,z,5+rand()*5,5+rand()*5,kind)
  }
  // Woodland gets denser on Luojia Hill. Jitter suppresses any obvious grid.
  for(let i=-1180;i<1460;i+=8)for(let j=-790;j<1400;j+=8) {
    const x=i+8*rand(),z=j+8*rand(),y=relief.height(x,z)
    if(y<.39||!clear(x,z))continue
    const near=x>-900&&x<1100&&z>-590&&z<1040
    const mountain=y>46 && x>100 && z>410
    if(!mountain && rand()>(near?.58:.28))continue
    const cedar=rand()<(mountain?.32:.2)
    const cherry=!cedar&&!mountain&&rand()<(Math.abs(x)<350&&Math.abs(z)<280?.085:.012)
    const h=(cedar?10:6.3)+rand()*(mountain?12:9)
    const w=cedar?h*.45:h*(.79+rand()*.32)
    if(inPlaza(x,z)||byVillas(x,z)&&laneGap(...HOUSE_19.local(x,z))<2.02){rand();rand();continue}
    // Clear the loggias and their little forecourts, preserving the
    // woodland between houses. Keep the same random sequence downstream.
    if(x>421&&x<886&&z>730&&z<915){
      let canopy=w
      for(const {v,a:u,b:s,c:t,d} of yards){
        if(Math.abs(x-v.x)>48||Math.abs(z-v.z)>48)continue
        const [a,b]=v.local(x,z)
        const yard=v.no<=3||v.no===12||v.no===17
        const depth=v.no===19?46:yard?33:18
        const half=v.w/2
        const plan=Math.max(Math.abs(a)-half,-b-v.d/2-(v.no===16||v.no===17?7:1),b-v.d/2-3)
        const sight=Math.max(Math.abs(a+(v.no===3?-.56:v.no===12?.45:yard?-.25:.15)*b)-Math.max(yard?6:4,half-.23*b),-b,b-depth)
        const cross=v.form==='cross'?Math.max(Math.abs(a)-3.283-b*.751,2-b,b-18):Infinity
        const verge=v.form==='pair'||v.form==='fanlight'?Math.max(Math.abs(a)-half-1-b*.54,-b-1,b-18):Infinity
        const annex=v.no===8?Math.max(Math.abs(a+6.003)-3.231,-b-10.233,b-.948):v.no===16||v.no===17||v.no===18?
          Math.max(Math.abs(a)-(v.no===18?13.334:11.267),-b-14.061,b-5.75):Infinity
        if(v.no===19)canopy=Math.min(canopy,1.56*Math.max(Math.abs(a)-13.326,-b-12.483,b-9.216))
        const k=clamp((b-v.front)/(s-v.front)),l=clamp((b-v.front)/(d-v.front))
        const front=Math.max(Math.abs(a-u*k)-(1-k)*(half+1.483),-b,b-s)
        const photo=Math.max(Math.abs(a-t*l)-(1-l)*(half+1.483),-b,b-d)
        canopy=Math.min(canopy,1.91*Math.min(plan,sight,cross,verge,annex),1.55*(Math.min(front,photo)-.88))
      }
      if(canopy<2.18){rand();rand();continue}
      add(x,z,Math.min(h,canopy*2.06),canopy,cedar?'cedar':'green',y)
      continue
    }
    add(x,z,h,w,cedar?'cedar':cherry?'cherry':'green',y)
  }
  // Courtyard shade, the wooded edge of Lion Hill and the two return stairs.
  for(let i=0;i<28;i++){
    const x=-108+8*i+rand()*3
    const z=-48-rand()*15
    if(clear(x,z))add(x,z,14+rand()*10,10+rand()*7,i%4?'green':'cedar')
  }
  for(const side of [-1,1])add(...artsPlan.frame.world(22.344,side*10.171),15.673,7.242,'plane',LIBRARY+.07)
  for(const {frame} of [artsPlan,lawPlan]){
    const arts=frame===artsPlan.frame
    for(const {root,id} of (arts?courtTrees.arts:courtTrees.law)){
      // The old cypresses have their own trunks, leaders and braces in
      // hallCypress.ts. Retain the seed sequence for the surrounding hill.
      plan.contact(...frame.world(...root),4.377)
      for(let i=0;i<4;i++)rand()
      plan.contact(...frame.world(...courtSaplings[id]),1.631)
      rand();rand()
    }
  }
  for(const side of [-1,1]) {
    for(let j=0;j<4;j++) {
      add(side*(44.74+rand()*2.3),[-14,-5,.3,26.7][j],9.55+rand()*4,7.7+rand()*1.3,j%2?'green':'cedar',LIBRARY+.27)
    }
    for(const u of [26,32,39]) {
      const [x,z]=ADMIN.world(side*u,41.774)
      add(x,z,5+rand()*5,5.6,'cedar',Math.max(relief.meshHeight(x,z),ADMIN_BASE+fieldDeck))
    }
  }
  // Evergreen shrubs frame the two walks without blocking either entrance.
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      const a=side*(.48+i*.21)
      add(...MEMORIAL.world(6.12*Math.sin(a),6.12*Math.cos(a)),1.25+rand()*.76,2.1,'green')
    }
    for(let j=0;j<4;j++)add(...HOUSE_19.world(side*(3.4+j*1.41),13.375),.76+rand()*.19,1.58,'green')
    add(...HOUSE_19.world(side*16.211,1.738),6.32,3.52,'cedar')
  }
  // Rows of cypress, broad-leaved trees and flowering courtyard trees.
  for(const side of [-1,1]){
    for(const u of side<0?[-16.8,-57.95]:[-6.862,-25.87])
      add(...CENTRAL.world(u,71.66+side*.91),13+rand()*3,7.1,'cedar',CENTRAL.base+.353)
    for(let j=0;j<3;j++)add(...CENTRAL.world(-18.3+side*9.45,27+j*7.12),9,7,j%2?'green':'cherry')
    add(...BIO.world(-8+side*9,10),10,9,'cherry')
    add(...T1.world(side*15.71,11.72),12.37,8.94,'green')
    add(...T1.world(side*13.164,side>0?11.811:17.253),9.37,6.41,'green')
    // The main stair opens between a dark upright crown on the left
    // and a much wider canopy spreading over the turn on the right.
    if(side<0)add(...T1.world(-5.307,11.486),13.123,9.815,'deodar')
    else add(...T1.world(6.384,13.937),13.837,11.314,'green')
    // Keep the apron and both oblique ramps outside the tree pits.
    const tree=side<0?fourthGate.world(-7.446,2.639):fourthGate.world(10.947,3.926)
    add(...T4.world(...tree),side<0?9.336:11.783,side<0?7.844:6.891,'green',T4.base+.147)
    add(...T4.world(...fourthGate.world(side*13.732,3.594)),10.08,7.07,'green')
    add(...T6.world(side*20,12.877),9.3,8,'green')
    add(...T6.world(.13+side*(side<0?6.354:6.139),15.617),side<0?10.503:10.719,8.181,'green')
    if(side<0)add(...T3.world(-24.73,14.157),18.38,13.691,'plane',T3.base+.141)
    // The central cedar now belongs to the same model as its braces
    // and bed. Keep the remaining tree tones and angles unchanged.
    rand();rand()
    add(...T2.world(side*16.019,11.739),side<0?11.46:7.19,side<0?6.42:4.514,'green',T2.base+.44)
    add(...T2.world(side<0?-8.253:7.884,side<0?9.745:11.883),side<0?9.745:10.763,6.754,'green',T2.base+.44)
    add(...T2.world(side<0?-5.159:6.321,side<0?9.76:10.384),side<0?12.8:9.419,side<0?5.174:4.651,side<0?'cedar':'green',T2.base+.44)
    // Keep the long hedge and the side-door stairs free of tall trunks.
    add(...T5.world(side*(side<0?25.991:33.294),30.42),13.83,11.947,'green')
    add(...T5.world(side*(side<0?52.244:51.76),side<0?16.517:32.786),12.53,8.69,'green')
    for(let i=0;i<6;i++)add(...STADIUM.world(side*55,70+9.3*i),9,7.4,'green')
    for(const t of [0,1,2])add(...MUSEUM.world(side<0?-21-t*4.7:37+t*4.7,-10-18.2*t),10.1,7.9,t===2?'cherry':'green')
  }
  const [ax,az]=museumPits[0]
  add(...MUSEUM.world(ax-.681,az+.124),18.45,10.736,'plane',MUSEUM.base+museumLevel)
  for(let i=0;i<6;i++)add(...MUSEUM.world(-25-i*.6,-10-i*8.7),15,12.5,'green')
  // The hedge follows the stone edge, leaving grass behind it. Retain
  // the same random sequence for the rest of the campus planting.
  const hedge=random(9522)
  for(let j=0;j<3;j++)for(let x=-103;x<104;x+=1.758) {
    if(ARCHES.some(c=>Math.abs(c-x)<3.98))continue
    const t=.114+.332*j+.077*hedge(),h=hedge()
    if(j>0&&h>.13){rand();rand();continue}
    add(x+(j?.341:0),STAIR_FRONT-t*(STAIR_FRONT-approachEdge),j?.752+h:.86+h*.225,j?1.168:2.135,'green',
      AVENUE+.383+t*(approachLevel-.538))
  }
  // Use the mapped trees in the quad. The line of young trees on the
  // south edge is narrow enough to see the entire lawn between their trunks.
  const extra=random(9684)
  const avoid=(x:number,z:number)=>Math.hypot(x+432,z-476)<2||
    Math.hypot(x+377,z-452)<2.5||Math.hypot(x+334,z-425)<4.4
  for(const [x,z] of g.trees) {
    if(avoid(x,z)||T5.local(x,z)[1]<19&&z<410)continue
    const young=z>565&&x> -458||Math.hypot(x+343,z-431)<23||Math.hypot(x+305,z-458)<20
    const rounded=Math.hypot(x+374,z-427)<34||Math.hypot(x+348,z-471)<26
    const h=young?4.2+extra()*2.4:rounded?5.6+extra()*1.7:8.9+extra()*4.3
    const w=h*(young?.52:rounded?.87:.91+extra()*.16)
    // The ground model draws the clipped shrubs and the two young
    // rows. Preserve colour and rotation draws for the rest of the forest.
    if(quadTree(x,z)){rand();rand();continue}
    add(x,z,h,w,'green',relief.meshHeight(x,z))
  }
  // Place the two avenue rows separately, leaving each opening free.
  const row=(r:Road,step:number,offset:number,h:number,kind:Kind)=>{
    const n=Math.max(1,Math.round(r.length/step))
    for(let j=0;j<n;j++){
      const [x,z]=r.point((j+.5)*r.length/n,offset)
      if(avoid(x,z)||inside(g.yard,x,z)||Math.hypot(x+393,z-332)<6.5)continue
      if(g.trees.some(p=>Math.hypot(x-p[0],z-p[1])<4.8))continue
      if(g.paths.some(([index])=>{
        const path=data.roads[index][1]
        return path.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.83)
      }))continue
      const height=h*(.87+extra()*.2)
      // Leave a break in the sapling row opposite the six raised letters
      // on the theatre. The mapped line runs diagonally across the lawn.
      const [a,b]=BIO.local(x,z)
      const shift=b>70&&b<79&&a> -12&&a< -1?Math.sign(a+6)*2.545:0
      const [u,v]=shift?r.point((j+.5)*r.length/n+shift,offset):[x,z]
      const width=height*(kind==='cedar'?.41:.83+extra()*.1)
      add(u,v,height,shift?width*.782:width,kind,relief.meshHeight(u,v))
    }
  }
  g.rows.forEach((p,i)=>{
    const trees=new Road('',p,0,false)
    row(trees,i<5?7.9:9.3,0,i<5?11.6:i===5||i===8?9.8:10.1,i>=11&&i<15?'cedar':'green')
  })
  for(const west of avenue)if(west.pts[0][0]>-480){
    const n=Math.floor(west.length/8.1)
    for(let j=1;j<n;j++) {
      const s=j*8.1
      if(west.junctions.some(t=>Math.abs(s-t)<9.4)||west.crossings.some(t=>Math.abs(s-t)<4.5))continue
      const [x,z]=west.point(s,6.8)
      add(x,z,10.6+extra()*2,10.4,'green',relief.meshHeight(x,z))
    }
  }
  // Replace the scattered trees on the former beach with two plane-tree
  // rows. Do this after campus planting to preserve its random sequence.
  const original=trees.length
  for(let i=-17;i<=17;i++) {
    const u=i*8.21+.75*extra(),{wall,road}=bankAt(u)
    if(Math.abs(u+65)>10&&Math.abs(u+80)>2.5)
      add(...PIER.world(u,road+6.36),11.6+extra()*4,10.6+extra()*3,'green',PROMENADE)
    if(Math.abs(u)>9&&Math.abs(u+71)>5.1&&road-wall>9.68)
      add(...PIER.world(u,wall+.53),10.4+extra()*3.63,9.2+extra()*3,'green',PROMENADE)
  }
  // Mature crowns behind the tiers. The entrance between the two short
  // flights and the axis between the domes remain open to pedestrians.
  for(const {outer,points} of fieldBelts) {
    for(let i=1;i<outer.length;i++){
      const [x,z]=outer[i-1],[bx,bz]=outer[i],len=Math.hypot(bx-x,bz-z)
      const n=Math.floor(len/7.32+extra())
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        const u=x+t*(bx-x)+.419*(x-points[i-1][0]),v=z+t*(bz-z)+.419*(z-points[i-1][1])
        if(Math.abs(u)<26&&v<58||v>217||u< -61&&v>129&&v<175)continue
        const onBank=v<55.67&&Math.abs(u)<41.626
        const [a,b]=ADMIN.world(u,onBank?v-2.137:v)
        add(a,b,12.42+extra()*6.57,10.93+extra()*4.45,j%4===2?'cedar':'green',
          onBank?Math.max(relief.meshHeight(a,b),ADMIN_BASE+fieldDeck):undefined)
      }
    }
  }
  for(const s of [-1,1])for(let j=0;j<8;j++)
    add(...ADMIN.world(s*(49.814+extra()*1.641),j===6?5.45:-57+j*9.718),11.17+extra()*6.88,10.23+extra()*3.71,'green')
  // Frame the science entrance as seen from the field. Leave the centre
  // open for the two approaches and for the view from the landing.
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const x=s*(10.532+j*7.589)
      const z=(j<2?34.112:24.917)+extra()*(j<2?1.182:3.534)
      const pos=SCIENCE.world(j===0?s*8.821:j===1?s*13.677:x,z)
      add(...pos,j<2?10.218+extra()*3.58:8.421+extra()*4.12,
        j<2?5.619:9.694,j===0||j%3===1?'cedar':'green',relief.meshHeight(...pos))
      add(...SCIENCE.world(x+s*.59,55.761+extra()*2.483),7.351+extra()*2.688,9.18,'green')
    }
    for(let j=0;j<4;j++){
      const z=-22.406+2.776*j+extra()*1.527
      const tree=s>0?9.481+extra()*3.42:j===0?6.817+extra():1.124+extra()*.451
      add(...SCIENCE.world(s*(16.364+(j%2)*2.982),z),tree,tree<2?2.319:5.841,'green',SCIENCE.base+.036)
    }
  }
  // Evergreen planting along the sides of the path from Ziqiang Avenue.
  for(const s of [-1,1]){
    for(const z of [4.56,6.23,8.28,10.17,12.13]){
      add(...MEMORIAL.world(s*2.89,z),1.416+extra()*.419,2.547,'green')
    }
    for(const z of [2.773,6.542,10.11]){
      add(...MEMORIAL.world(s*5.842,z),8.03+extra()*2.64,3.684+extra()*.824,'cedar')
    }
  }
  // The tank stands in woodland with a bare-earth approach.
  for(let i=0;i<33;i++){
    const angle=(.221+i*.028)*TAU
    if(angle>5.83)continue
    const [a,b]=TOWER.world(9.72*Math.sin(angle),9.72*Math.cos(angle))
    add(a,b,1.48+extra()*1.087,2.62,'green',TOWER_BASE)
    if(i%3===0){
      const radius=12.51+extra()*3.84
      const [x,z]=TOWER.world(radius*Math.sin(angle),radius*Math.cos(angle))
      add(x,z,11.327+extra()*7.216,7.027+extra()*4.137,i%2?'green':'cedar',relief.meshHeight(x,z))
    }
  }
  const beforeGym=trees.length
  for(let i=-10;i<=5;i++){
    const x=7.96*i
    if(x> -20&&x<14)continue
    add(...GYM.world(x,-36.472-x*.0176),8.856+extra()*3.974,9.442+extra()*2.481,'green',11.711)
  }
  for(const [u,v,h,w,kind] of gymTrees) {
    const [x,z]=GYM.world(u,v)
    add(x,z,h,w,kind??(v<0||u<7?'cedar':'green'),relief.meshHeight(x,z))
  }
  const beforeSquare=trees.length
  const squareTrees:[number,number,number,number,number][]=[
    [-5.12,8.38,5.92,5.98,levels[2]+.3],[-6.61,3.9,7.1,6.53,levels[3]+.26],
    [-6.28,-2.64,6.87,6.62,levels[3]+.26],[-5.12,-8.09,7.62,8.1,levels[3]],
    [.03,-7.45,6.3,6.42,levels[3]],
    [4.14,6.39,5.55,4.53,levels[3]+.1],[7.22,2.34,6.21,5.81,levels[3]+.1],
    [6.12,13.34,5.61,5.48,levels[1]],[8.08,8.63,6.11,6.04,levels[1]],
    [6.46,-6.18,6.82,6.23,levels[2]],[11.18,-4.81,7.62,7.19,levels[2]],
  ]
  for(const [u,v,h,w,y] of squareTrees) {
    const [x,z]=KUNPENG.world(u,v)
    add(x,z,h,w,'cherry',y)
  }
  // Deep shade behind the former single staff quarters and along the
  // sides of the institute, without obscuring the inscribed door heads.
  const shadeTrees=random(378006)
  for(const s of [-1,1]){
    for(const i of [0,1,2,3]){
      const d=schoolDoors.banshan
      const [x,z]=d.world(s*(2.54+6.92*i),-17-shadeTrees()*4)
      add(x,z,12+shadeTrees()*7.26,9.88+shadeTrees()*3.18,'green')
    }
    add(...schoolDoors.banshan.world(s>0?22.56:-18.67,s>0?-8.78:-.197),11.483,7.647,'cedar')
    add(...schoolDoors.specimen.world(s*17.53,3.62),10.364,4.634,'cedar')
    add(...schoolDoors.specimen.world(s*20.37,7.66),13.526,11.039,'green')
  }
  const beforeTuan=trees.length
  for(let j=-6;j<=6;j++){
    const x=7.46*j+shadeTrees()*1.22
    add(...tuan.world(x,-19.38-Math.abs(x)*.44),13.761+shadeTrees()*4.623,11.283,'green')
  }
  for(const [u,v] of [[-39.83,4.792],[-34.37,6.752],[-6,9.8],[5,13.45],[39,-1.4],[48,-12.56]]){
    add(...tuan.world(u,v),9.983+shadeTrees()*4.245,8.29+shadeTrees()*2.632,'green')
  }
  const beforeGardens=trees.length
  for(const [x,z,h] of [[-16.425,3.621,10.7],[-15.977,-3.296,6.635],[-15.073,12.105,14.712],[24.917,18,14],[24.379,10,9],[10.426,5.496,7.811]]){
    add(...lida.world(x,z),h,z<foot&&x>0?3.476:h*.68,'green',lida.base+(z>foot?lower:upper))
  }
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(10.46+5.868*j)
      const front=j===0?s*9.398-1.054:x
      add(...yage.world(front,j%2===0?23.731:21.131),13.064+shadeTrees()*3.173,10.572,'green',yage.base+.101)
      add(...yage.world(x,-23.178),11.031+shadeTrees()*2.918,10.381,'green')
    }
    for(let j=0;j<4;j++){
      const x=s*(20.34+7.26*j)
      const west=s>0&&j===2
      const z=west?33.582:(s<0?30.21:32.56)-x*.109
      add(...hydraulics.world(x,z),10.532+shadeTrees()*2.991,west?6.312:s<0?6.683:9.162,j%2?'green':'cedar')
    }
    for(let j=0;j<6;j++){
      add(...yage.world(s*(15.4+j%2*5.2)-1,53.636+j*12.86),6.414+shadeTrees()*1.7,6.47,'green')
      add(...yage.world(s*(33.06+j%2*5.2)-1,51.687+j*13.13),9.425+shadeTrees()*3,8.923,j%2?'green':'cedar')
    }
    for(let j=0;j<5;j++)
      add(...hydraulics.world(s*(6.321+8*j),-16.46),14.121+shadeTrees()*3.628,10.715,'green')
  }
  for(let i=0;i<6;i++)
    add(...schoolDoors.computer.site.world(19.1+Math.cos(i),87.254+i*6.286),10.472+shadeTrees()*1.34,9.7,'green')
  // Seen above the metal guard from the level landing at the archives.
  for(const [x,z,h,w,kind] of [
    [27.367,18.074,17.843,5.716,'green'],[20.113,18.872,16.84,6.051,'green'],
    [14.736,19.333,19.678,3.821,'green'],[42.879,17.401,14.312,4.993,'cedar'],
  ] as const)add(...hydraulics.world(x,z),h,w,kind)
  const beforeZhenhua=trees.length
  for(const [u,v] of planters){
    const p=schoolDoors.zhenhua.world(u,v)
    add(...p,7.24+shadeTrees()*2.589,4.992+shadeTrees()*2.192,'green',relief.meshHeight(...p)+.425)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const p=schoolDoors.philosophy.world(s*(11.21+1.901*i),5.97+i*3.94)
      add(...p,8.42+shadeTrees()*2.23,8.024,'green',relief.meshHeight(...p))
    }
    const q=schoolDoors.history.world(9.613*s,6.661)
    add(...q,6.892,5.117,'green',relief.meshHeight(...q))
  }
  const study=schoolDoors.advanced.site
  for(const [u,v] of studyTrees){
    const p=study.world(u,v)
    add(...p,4.115+shadeTrees()*1.627,1.705+shadeTrees()*.842,'green',relief.meshHeight(...p)+.442)
  }
  for(let i=0;i<14;i++){
    const p=study.world(-43.341+i*1.426,-61.627+10.111*i)
    add(...p,14.215+shadeTrees()*4.89,6.784+shadeTrees()*2.315,'cedar',relief.meshHeight(...p))
  }
  const phys=schoolDoors.physics.site
  for(const v of [-56.538,-45.25,-25.531]){
    const p=phys.world(-78.546,v)
    add(...p,7.812+shadeTrees()*1.286,3.679,'cedar',relief.meshHeight(...p)+.322)
  }
  for(const [u,v,w,h] of [[-66.781,-18.59,10.142,17.651],[-65.77,-2.341,9.682,15.58],
    [-64.186,8.244,10.837,15.732],[-65.93,19.06,12.126,16.131],[-85.318,7.339,10.491,13.31],
    [65.421,39.018,8.45,15.961],[65.864,29.63,8.583,14.89],[64.317,47.271,9.381,11.112]]){
    const p=phys.world(u,v)
    add(...p,h,w,u<0?'cedar':'green',relief.meshHeight(...p))
  }
  for(const [u,v,w,h] of [[-15.1,8.371,12.337,15.41],[-19.47,11.816,10.21,12.23],
      [-10.4,9.142,9.371,14.123],[-7.46,6.018,5.683,11.834],[13.544,9.661,8.474,11.256],
      [9.153,4.491,5.601,8.209],[16.683,14.659,7.848,10.5],[-13.479,15.168,8.312,12.388]]){
    const p=schoolDoors.languages.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p)+(Math.abs(u)<9?1.61:.373))
  }
  for(const [u,v] of hubin){
    const p=schoolDoors.sociology.world(u,v)
    add(...p,u<0?10.215:14.328,u<0?3.358:5.347,u<0?'cedar':'green',relief.meshHeight(...p)+.317)
  }
  const ec=schoolDoors.economics.site,beforeEms=trees.length
  for(const [x,z,h,w] of [[-31.275,13.572,6.663,5.039],[-21.514,15.041,6.667,4.124],
      [-9.164,15.683,5.185,3.786],[-.553,15.172,5.852,3.962],[3.526,18.942,8.907,3.864],
      [3.586,31.746,10.711,3.519],[3.143,36.114,8.152,3.97],[17.279,37.887,4.879,4.31],
      [-69.563,14.517,7.989,1.946],[-79.714,4.331,8.684,3.776],[-82.484,-1.74,8.436,3.074]]){
    add(...ec.world(x,z),h,w,x<-50?'cedar':'green',ec.base+.224)
  }
  const ps=schoolDoors.journalism.site
  for(const s of [-1,1]){
    for(const [x,z,h,w] of [[7.51,25.383,10.683,8.45],[7.136,31.092,10.996,8.843],
      [7.091,37.4,11.739,7.15],[9.706,42.756,11.645,9.634],[14.611,38.76,11.41,9.32],
      [17.399,34.448,13.764,9.354],[23.085,33.62,10.471,7.911],
      [7.083,-3.675,11.98,9.544],[3.354,-2.729,8.184,5.364]]){
      add(...ps.world(1.539+s*x,z),h+(s>0?.44:0),w,'green',ps.base+.157)
    }
    if(s>0)for(let i=0;i<4;i++)add(...ps.world(14+6.772*i,43.78-i%2*4),11.57+i*.628,9.301,'green',ps.base+.168)
  }
  const marx=schoolDoors.marxism.site
  const blossom=marx.world(19.541,31.19)
  add(...blossom,8.355,5.348,'cherry',relief.meshHeight(...blossom))
  for(const [x,z,w,h] of [[34.463,25.27,3.14,10.83],[32.831,24.357,2.083,7.331],
    [15.535,30.422,3.231,9.751],[-15.571,33.613,6.221,10.641],
    [-17.633,-6.577,6.051,8.891],[6.811,-2.63,4.682,7.761],[-20.219,-16.49,6.432,11.829],
    [-5.679,31.896,5.882,8.784]]){
    const p=marx.world(x,z)
    add(...p,h,w,x>15?'cedar':'green',relief.meshHeight(...p))
  }
  const beforeMei=trees.length
  for(const [a,b,h,w] of [[-34,70,17,13],[-20,72,14,12],[-4,72,18,14],[5,70,17,12],
    [13,74,16,11],[25,73,16,14],[36,70,17,15],[47,69,14,13],[-41,56,12,8],[-41,39,15,13],
    [-41,26,14,9],[-42,17,15,9],[-14,-18,18,13],[4,-18,16,12],[23,-19,16,12],
    [-30,-16,21,13],[-21,-25,23,17],[13,-24,20,16],[28,-16,21,13],[38,-23,23,15],[-35,-28,23,18]]){
    const p=MEI.world(a,b)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const u of meiTrees) {
    const {v,y}=tier(treeRow)
    add(...MEI.world(...mainBank.world(u,v+run*.5)),u< -35?17.611:14.838,11.942,'green',meiBase+y+.324)
  }
  const beforeSteps=trees.length
  const undergrowth=random(12319)
  for(const s of [-1,1])for(let i=0;i<17;i++){
    const v=1.721+i*1.962+undergrowth(),u=s*(2.517+undergrowth()*1.555)
    const p=ENLAI.world(u,v)
    add(...p,1.33+undergrowth()*1.974,2.863+undergrowth()*.551,'green',
      Math.max(shoulder(relief,u,v),relief.meshHeight(...p)))
    if(i%3!==1)continue
    const x=s*(3.207+undergrowth()*1.261),z=v+undergrowth()*1.732
    const height=11.936+undergrowth()*4.883,width=8.311+undergrowth()*2.74
    if(x<0&&z>33.174)continue
    const closeToPorch=x>0&&z>32.5
    add(...ENLAI.world(x,z),height,closeToPorch?4.352:width,'green',shoulder(relief,x,z))
  }
  for(const x of [-8.01,-6.774,-5.257,-3.469,-2.325]){
    add(...ENLAI.world(x,topWalk(x)-lip-1.025),2.416,2.825,'green',crest+.781)
  }
  for(const [u,v,h,w] of [[-5.808,-5.512,16.4,7.45],[-3.766,-4.774,18,8.5],[-2.935,4.872,10,7],
    [-3.757,30.774,17.771,8.32],[-2.549,38.694,19,11],[-1.765,42.581,15,10],
    [2.428,41.445,16,7.5],[3.229,31.589,17.639,5.775],[5.267,35.445,2.611,2.586],[3.403,35.723,2.337,2.752]]){
    const p=ENLAI.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [u,v,h,w] of [[14.31,-1.575,16.987,7.381],[14.743,8.733,15.343,9.625],[10.497,14.447,17,11.931],
    [5.746,16.884,15,9.489],[-.818,21.76,14,9.67],[-12.969,2.368,15.51,5.643]]){
    const p=HOUSE_12.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // From the lake the tall cedar rises directly above the ironwork. The
  // opposite row of plane trees shelters the path to the pedestrian bay.
  for(const [u,v,h,w] of [[-10.979,-14.753,16.86,12.27],[7.431,-4.792,15.51,13.02],
    [9.631,-13.657,17.221,12.2],[14.712,-3.471,16.531,12.34],[6.67,-23.41,15.08,10.72],
    [6.03,-31.41,15.86,11.33],[4.28,-41.447,12.157,8.236]]){
    const p=LAKE_GATE.world(u,v)
    add(...p,h,w,u<0?'cedar':'green',relief.meshHeight(...p))
  }
  // A wooded lip frames the natural gap above Lion Hill. Keep both the
  // engraved boulder and the turn onto the eastbound path unobstructed.
  for(const [u,v,h,w] of [[-1.46,-1.18,9.56,6.95],[.76,-2.68,14.61,8.73],[2.56,-.82,10.1,8.1],
    [-3.55,-1.64,14.15,10.5],[-5.14,2.52,12,9.5],[4.5,2.89,9.61,7.74],[9.51,3.6,15,10.31],
    [6.3,11.83,13.87,9.38],[-4.5,10.89,17.3,9.72],[-7.99,14.42,12.41,7.24],
    [10.1,16.64,14.37,9.84],[-11.5,5.12,13.8,10.17],[-10.44,-3.18,12.81,9.34],
    [5.46,-8.82,14.18,10.13],[-.87,-10.78,16.57,10.52],[13.22,1.84,10.81,8.72]]){
    const p=summitRock.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // Trace the high redwood/plane canopy along Wenti Road, the tree row
  // between the water and the courts, and the bank near the museum.
  const lakeShade=random(9881)
  for(const [x,z,h,w] of [[-155.6,221.3,16,12.5],[-148.25,218.91,14.8,11.56],
    [-138.1,215.97,16.77,12.944],[-130.57,213.64,15.4,11.26],[-120.68,210.14,17.538,10.81],
    [-112.63,208.387,15.1,11.33],[-104.06,205.97,18.58,11.72],[-96.126,203.896,16.01,12.395],
    [-86.23,201.185,16.5,11.1],[-77.34,198.91,15.437,11.93],[-160.423,229.209,18.125,13.31],
    [-160.411,249.005,14.78,11.592],[-153.17,256.37,14.568,10.684],[-146.482,263.282,13.38,10.882],
    [-119.914,291.72,16.841,12.367],[-103.329,297.354,13.57,11.111],
    [-96.86,292.9,14.6,11.247],[-90.47,289.78,15.91,12.9],[-82.66,285.1,14.99,12.36],
    [-74.84,280.84,15.543,10.589],[-67.09,275.3,17.548,11.474],[-61.185,269.59,16.83,10.711]]){
    add(x,z,h,w,'green',relief.meshHeight(x,z))
  }
  for(let j=0;j<9;j++){
    const x=-72.8+14.5*j/8,z=202.2+61.2*j/8
    add(x,z,13.88+4.53*lakeShade(),8.64+2.37*lakeShade(),'green',relief.meshHeight(x,z))
  }
  // Rows outside the lower courts. Keep the two gates in the upper
  // enclosure free of trunks where the tree line crosses the path.
  const beforeCourts=trees.length
  for(let j=0;j<7;j++){
    const [x,z]=COURTS.world(14.269,-31.532+j*7.34)
    add(x,z,16.56+3.42*lakeShade(),7.452+1.78*lakeShade(),'green',relief.meshHeight(x,z))
  }
  for(let j=0;j<10;j++){
    const [x,z]=COURTS.world(-63.119+8.54*j,-36.084-j*.116)
    add(x,z,16.72+3.119*lakeShade(),10.214+3.782*lakeShade(),'green',relief.meshHeight(x,z))
  }
  const beforeWind=trees.length
  windTrees.forEach((x,j)=>add(...windHall.world(x,walkEdge(x)-.689),
    15.383+3.171*lakeShade(),10.172+1.17*Math.sin(j*1.72),'plane',windBase+.192))
  const beforeDining=trees.length
  diningTrees.forEach((u,j)=>{
    const p=dining.world(u,treeLine(u))
    add(...p,16.042+3.799*lakeShade(),10.751+2.017*Math.sin(.792*j),'plane',relief.meshHeight(...p)+lowPaving+.073)
  })
  for(const [u,v,h,w] of [[-4.004,-7.551,11.9,7.318],[2.463,-6.238,14.114,8.097],
    [7.885,-5.879,11.197,8.938],[-1.073,-4.936,5.778,4.936],[4.518,-4.175,6.338,5.867]])
    add(...poetCourt.world(u,v),h,w,'green',LIBRARY+.084)
  // These crowns frame the lower stairs of the old science building.
  // Keep both the flight centre and the narrow western ascent clear.
  for(const side of [-1,1]){
    const step=SCIENCE.world(5.737*side,37.579+side*.418)
    add(...step,8.612+.416*side,8.963,'cherry',relief.meshHeight(...step))
    const upper=SCIENCE.world(6.412*side,32.252+side*.296)
    add(...upper,15.673+.661*side,8.093,'cedar',relief.meshHeight(...upper))
    const lawn=SCIENCE.world(25.884*side,19.536+side*.322)
    add(...lawn,9.387,7.261,'green',relief.meshHeight(...lawn))
  }
  // Tall canopy beyond the cafe rail, just clear of the umbrellas.
  for(const [u,v,h,w] of [[-17.56,24,11.32,7.018],[-9.332,25.21,14.181,9.51],
    [-4.411,25.876,9.416,6.75],[3.622,25.603,12.73,8.71],[10.39,25.029,10.357,6.051],
    [17.937,25.333,11.146,6.672]])add(...auditorium.world(u,v),h,w,'plane',courtLevel)
  const terraceTree=(u:number,v:number,i:number)=>{
    const flank=u>9&&u<32
    add(...tuan.world(u,v),(flank?6.357:5.368)+.649*Math.sin(i*5.245),
      (flank?4.711:3.85)+.368*Math.sin(i*1.663),'green',walkLevel)
    if(flank)trees[trees.length-1].tone=[0x547042,0x446039,0x507742][i%3]
  }
  tuanTrees.slice(0,9).forEach(([u,v],i)=>terraceTree(u,v,i))
  for(const [u,v,h,w] of [[-8.041,14.413,14.579,7.441],[-8.003,20.88,12.427,7.113],
    [-10.181,-2.632,4.578,2.07],[-13.722,-2.962,4.899,2.079],[10.768,12.274,13.164,5.946],
    [18.134,14.914,15.46,9.91],[8.144,22.871,9.264,7.986]]){
    add(...lida.world(u,v),h,w,'green',lida.base+(v>foot?lower:upper))
  }
  const eastCourt=ADMIN.world(-21.13,-74.153)
  add(...eastCourt,11.53,10.187,'green',relief.meshHeight(...eastCourt)+.067)
  const [bx,bz]=museumPits[1],[cx,cz]=museumPits[2]
  add(...MUSEUM.world(ax+.747,az-.093),16.92,8.56,'plane',MUSEUM.base+museumLevel)
  add(...MUSEUM.world(bx,bz),11.163,6.635,'plane',MUSEUM.base+museumLevel)
  add(...MUSEUM.world(cx,cz),5.218,3.416,'green',MUSEUM.base+museumLevel)
  // The row on the E side shades one edge of the open-air reading terrace.
  for(let j=0;j<5;j++)add(...CENTRAL.world(-28.926,1.541+4.591*j),10.55,7.01,'green',CENTRAL.base+.11)
  add(...CENTRAL.world(-15.043,32.911),6.822,6.546,'green',CENTRAL.base+.11)
  for(const [x,z,h,w] of [[-27.398,88.286,14.763,9.374],[-23.863,83.166,15.643,8.955],
    [-12.075,85.253,13.863,8.394],[34.472,85.372,12.184,8.751],[51.748,85.19,15.11,12.454]]){
    add(...CENTRAL.world(x,z),h,w,'plane')
  }
  // Low trees flank the projecting awning of the laboratories.
  for(const z of [-29.161,-8.703,.711,8.562,18.164,27.214]){
    const p=BIO.world(-45.557,z)
    add(...p,8.216+1.274*Math.sin(z),7.732,'green',relief.meshHeight(...p))
  }
  for(const [u,v] of cornerTrees){
    const p=study.world(u,v)
    add(...p,4.426+shadeTrees()*1.572,1.568+shadeTrees()*.71,'green',relief.meshHeight(...p)+.442)
  }
  for(const u of [-17.302,15.864,24.484,32.79,39.79,46.524,54.07,61.488,68.526,74.346]){
    const p=schoolDoors.leijun.world(u,2.142)
    add(...p,2.965+shadeTrees()*1.172,1.931+shadeTrees()*.717,'green',relief.meshHeight(...p)+.511)
  }
  for(const [j,[u,v]] of staffPlanting.entries()){
    add(...hall.world(u,v),j<5?12.31+1.568*Math.cos(j):9.167,j<5?9.273:5.217,j%2?'green':'plane',terrace+.023)
  }
  add(...hall.world(...eastPlane),14.173,10.68,'plane',terrace+eastRuns[0].high)
  add(...hall.world(...pit),13.716,10.334,'plane',terrace+pitLevel(0))
  for(const [x,z] of shadeRow)add(...hall.world(x,z),9.067+.635*Math.cos(x),6.17,'green',terrace)
  for(const [x,z] of [[-27.46,-18.137],[-26.776,-17.61],[-28.536,-18.291]])
    add(...hall.world(x,z),5.742,2.553,'green',terrace+plinth+.827)
  for(const u of [-48.221,-34.964,-19.841,-4.784,7.812,22.762,39.01])
    add(...hall.world(u,22.766),14.237,8.319,'plane',terrace+shopPaving)
  // The canopies stand on either side of the ironwork above the bend.
  for(const [a,b,h,w] of [[-20.461,7.835,13.7,9.2],[-18.015,10.945,12.248,7.148],
    [-15.053,13.591,13.756,8.807],[-7.091,19.713,13.621,8.517],[7.286,21.339,11.49,8.57],
    [13.661,20.448,15.027,11.464],[19.89,17.314,12.164,8.664],[-20.761,-8.268,10.948,6.561]]){
    const p=schoolhouse.world(a,b)
    add(...p,h,w,'plane',relief.meshHeight(...p))
  }
  const beforeMaple=trees.length
  for(const [x,z] of maples)add(...maple.world(x,z),10.723+Math.cos(z)*1.04,6.411+Math.sin(x),'green',mapleCourt+.23)
  for(const [u,v,h,w,cedar] of [[-10.637,9.927,19.194,7.928,1],[10.329,8.075,17.302,7.632,1],
    [-8.214,11.412,5.838,4.721,0],[8.253,10.217,6.137,4.782,0],[-11.713,4.261,7.32,6.139,0]]){
    const p=clinic.world(u,v)
    add(...p,h,w,cedar?'cedar':'green',relief.meshHeight(...p))
  }
  const beforeUrban=trees.length
  add(...urban.world(...urbanTree),14.251,8.838,'plane',relief.meshHeight(...urban.world(...urbanTree))+.061)
  const beforeCoffee=trees.length
  for(const [u,v,h,w] of [[-5.961,5.19,17.914,9.484],[5.437,5.473,17.873,8.924],
    [-9.766,-1.312,14.861,7.853],[8.753,-5.947,15.365,7.293],[7.131,10.132,15.432,6.941],
    [8.593,-1.904,8.419,6.117],[-9.163,-2.525,9.597,5.147],[-3.931,-13.142,15.714,10.46],
    [4.391,-12.757,16.738,10.325],[-5.244,11.874,15.341,11.091],[5.872,14.333,17.749,10.445]]){
    const p=coffee.world(u,v)
    add(...p,h,w,h>17?'plane':'green',relief.meshHeight(...p))
  }
  // The back of the avenue is wooded. Stagger the higher crowns behind
  // the cherries, keeping both diagonal paths and the street view open.
  for(const [x,z,h,w] of [
    [-63.1,106.8,14.4,10.7],[-58.7,112.8,11.1,9.6],[-49.6,102.6,12.7,9.8],
    [-45.9,108.7,14.6,11.4],[-36.3,111.1,12.2,9.7],[-28.7,104.6,14.7,11.5],
    [-17.5,112.3,7.2,10.8],[-8.1,106.3,11.7,10.9],[-1.9,99.4,10.98,10.6],
    [2.5,103.7,14.15,11.3],[6.4,110.5,15.7,11.61],[-3.8,113.3,12.6,10.4],
    [11.2,97.4,11.3,10.2],[15.7,107.2,12.7,11.58],[25.8,102.4,14.2,10.3],
    [37.1,115.3,13.4,12.9],[49.6,96.6,12.7,10.9],[54.5,105.1,14.4,11.4],
    [63.9,101.1,10.87,9.54],[64.1,115.8,15.8,10.41],
  ])add(x,z,h,w,h>14.3?'plane':'green',relief.meshHeight(x,z)+.053)
  plan.contact(...artsPlan.frame.world(...artsTree),1.918)
  rand();rand()
  add(...lawPlan.frame.world(-17.941,-22.795),13.624,5.628,'plane',LIBRARY+.19)
  tuanTrees.slice(9).forEach(([u,v],i)=>terraceTree(u,v,i+9))
  // The tall crowns continue across the drive opposite the original
  // entrance. Leave the stair axis open between the two nearest forks.
  for(const [u,v,h,w] of [[-14.26,9.86,16.28,11.845],[-6.152,14.785,17.892,13.485],
    [5.879,14.512,17.54,12.831],[12.854,9.653,16.573,10.849],[2.314,17.247,20.414,12.509]]){
    const [x,z]=tuan.world(...doorways[1].world(u,v))
    add(x,z,h,w,'plane',relief.meshHeight(x,z))
  }
  // Two raised beds in front of the former specimen hall, within the
  // clearance normally reserved for the entrance to the institute.
  const border=schoolDoors.specimen
  add(...border.world(-6.979,2.664),11.37,5.084,'cedar',border.base+.884)
  add(...border.world(6.681,3.167),13.412,5.339,'green',border.base+.884)
  const beforeRidge=trees.length
  for(const [x,z,h,w] of [
    [-14.485,-4.747,13.755,6.53],[-16.107,-8.166,16.832,8.481],[-7.424,-8.752,16.746,7.315],
    [2.772,-9.178,13.583,8.923],[10.564,-9.659,17.642,8.155],[14.771,-4.854,16.633,7.336],
    [14.016,1.087,12.885,6.662],[19.25,4.319,15.238,9.135],[14.786,15.915,18.58,12.442],
    [-13.65,-1.53,1.864,2.914],[-12.84,1.33,1.152,1.354],[13.106,-.63,2.644,2.134],
  ]){
    const p=HOUSE_20.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [
    [-8.86,-1.464,19.566,8.195],[-11.632,-5.134,15.381,6.315],
    [-18.669,-6.157,15.119,9.259],[-8.265,-9.893,17.06,9.992],
    [8.271,-7.718,17.553,8.184],[13.765,-6.971,19.39,8.235],
    [-9.939,.572,1.627,1.787],[-11.794,1.148,2.219,2.453],[-13.672,-.946,3.518,4.134],
  ]){
    const p=HOUSE_21.world(x,z)
    const low=h<4
    add(...p,h,w,low?'green':'plane',low?HOUSE_21.base+.659:relief.meshHeight(...p))
  }
  for(const [x,z,y,h,w] of [[7.864,3.87,1.061,17.61,8.765],[12.87,1.447,1.037,18.605,8.916],
    [9.763,2.879,1.083,1.721,2.173],[11.65,2.474,.927,2.183,2.361],[15.481,1.618,.322,2.65,3.219]]){
    add(...HOUSE_21.world(x,z),h,w,h>8?'plane':'green',HOUSE_21.base+y)
  }
  add(...HOUSE_10.world(museumTree.x,museumTree.z),17.823,10.753,'plane',HOUSE_10.base+.03)
  for(const [u,v,h,w] of [
    [11.052,2.886,1.667,2.551],[12.828,3.43,1.046,1.378],[12.438,1.38,2.419,3.024],
    [13.964,.445,3.571,3.794],[15.472,-.581,4.399,4.549],[16.379,-.246,16.776,11.91],
    [13.037,-6.295,17.531,12.428],[-14.591,-2.578,15.283,8.462],[-9.321,-8.355,15.593,9.584],
    [-3.216,-8.906,11.848,9.667],[4.144,-7.949,14.734,9.776],
    [-22.597,1.167,15.709,11.468],[18.784,16.942,17.628,11.992],
  ]){
    const p=HOUSE_10.world(u,v)
    add(...p,h,w,h>16?'plane':'green',relief.meshHeight(...p))
  }
  for(const [u,v,h,w] of [
    [-8.421,1.444,13.041,5.323],[-7.611,1.634,1.955,1.701],[-9.473,1.254,2.673,2.469],
    [-11.096,-5.672,17.456,10.743],[-3.704,-8.395,15.687,8.347],
    [8.584,.498,14.245,8.377],[7.973,1.655,2.438,3.776],[9.265,-3.731,18.434,9.351],
  ]){
    const p=HOUSE_11.world(u,v)
    add(...p,h,w,h>12?'plane':'green',relief.meshHeight(...p))
  }
  for(const [u,v,h,w] of [
    [-9.355,-1.658,14.73,7.815],[-12.342,-.772,17.528,10.243],[-6.917,-8.418,15.145,9.924],
    [-9.113,-7.061,18.326,12.243],[1.467,-9.912,15.592,11.924],
    [-6.136,.658,1.346,1.767],[-6.725,-.548,2.172,1.638],[-7.65,-1.385,2.92,2.781],
    [-7.491,-3.278,1.985,2.172],[5.79,1.913,1.812,1.654],[6.928,1.89,1.493,1.376],
  ]){
    const p=HOUSE_13.world(u,v)
    add(...p,h,w,h>16?'plane':'green',relief.meshHeight(...p))
  }
  for(const [u,v,h,w] of [
    [-9.482,3.788,16.426,9.773],[-10.811,-4.057,18.314,9.133],
    [-2.904,-9.184,16.038,9.942],[4.161,-10.492,17.894,11.85],
    [8.223,4.775,17.412,10.471],[5.842,7.481,13.781,7.417],
    [-6.333,5.275,3.976,3.483],[-6.293,7.317,3.613,3.621],[-5.915,9.018,2.463,2.595],
    [5.799,2.419,4.175,2.716],[1.77,9.421,2.324,2.155],[3.83,9.144,2.137,2.778],
  ]){
    const p=HOUSE_8.world(u,v)
    add(...p,h,w,h>13?'plane':'green',relief.meshHeight(...p))
  }
  for(const [u,v,h,w] of [
    [-17.819,-4.982,16.82,9.381],[-7.815,-11.976,18.329,10.563],
    [-2.841,-11.122,15.56,8.493],[5.791,-12.211,18.388,10.681],
    [12.147,-11.233,15.773,9.173],[17.981,-4.781,16.592,9.736],
    [-18.492,1.128,16.581,9.793],[15.846,7.995,18.387,10.917],
    [16.191,.531,2.651,2.384],[15.248,1.193,1.436,1.554],[15.602,5.916,1.167,1.481],
    [-15.386,-.611,2.453,2.415],[-16.093,.873,2.162,2.673],[-16.541,2.13,2.671,1.897],
    [12.482,9.822,1.192,1.626],[-13.987,9.948,1.734,1.843],
  ]){
    const p=HOUSE_2.world(u,v)
    add(...p,h,w,h>13?'plane':'green',relief.meshHeight(...p))
  }
  // Leave room for the new north eaves and keep the west arcade
  // clear of the spreading crowns above the path.
  for(const h of [HOUSE_1,HOUSE_3]){
    const one=h.no===1
    for(const [u,v,r,w] of [
      [one?-16.866:-14.766,-.337,18.641,9.141],[one?-15.721:-14.131,-5.193,16.719,8.479],
      [-8.628,-11.277,18.89,9.311],[-2.734,-11.821,16.783,8.803],
      [5.073,-11.811,18.48,8.723],[13.141,-4.758,16.956,8.613],
      [one?10.953:12.612,3.028,15.471,9.787],[one?7.864:8.189,-1.295,2.56,2.107],
      [10.462,1.273,3.562,2.655],[8.771,-3.835,3.062,2.984],
      [-12.669,-1.187,3.217,3.116],[-12.357,.654,2.364,2.687],
      [one?-14.046:-10.814,12.91,17.846,10.811],[one?12.138:14.483,10.394,17.46,8.274],
    ]){
      const t=h.world(u,v)
      add(...t,r,w,r>11?'plane':'green',relief.meshHeight(...t))
    }
  }
  // Keep the blue plate and casements visible down the west approach.
  for(const [x,z,h,w] of [
    [-12.844,1.547,17.68,8.334],[-18.553,-9.938,16.174,10.831],
    [-8.549,-13.989,16.094,8.294],[-.115,-15.978,18.976,12.167],
    [6.093,-11.769,16.77,8.627],[13.22,-9.038,14.821,9.136],
    [10.132,4.485,17.942,11.738],[16.791,6.63,14.875,7.923],
    [6.052,1.573,1.793,2.031],[6.279,.482,2.674,2.58],[6.574,3.095,2.131,1.962],
    [-6.243,.314,1.842,1.873],[-5.917,1.403,1.439,1.588],[-5.944,2.318,1.101,1.315],
    [-9.973,2.193,3.104,2.823],[-10.624,3.615,2.435,2.901],
  ]){
    const p=HOUSE_14.world(x,z)
    add(...p,h,w,h>15?'plane':'green',relief.meshHeight(...p))
  }
  // Keep the small path between the west stairs and the porch open.
  for(const [x,z,h,w] of [
    [-10.31,3.882,14.688,7.118],[-9.849,-10.072,16.558,9.064],[8.943,-12.389,16.896,8.157],
    [11.459,-13.486,18.513,9.764],[-1.95,-15.263,17.073,10.939],
    [8.756,9.945,16.287,7.956],[11.363,6.295,17.526,9.611],[16.839,6.968,17.933,10.423],
    [7.35,3.688,1.378,1.417],[7.281,2.493,1.842,1.676],
    [6.841,-3.096,.935,.987],[8.226,-7.986,1.667,2.727],[5.368,-8.982,1.776,2.611],
    [18.161,-8.898,1.734,2.518],[-8.663,-1.436,2.061,2.005],[-9.071,-3.111,2.527,2.406],
  ]){
    const p=HOUSE_16.world(x,z)
    add(...p,h,w,h>11?'plane':'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [
    [-11.532,-4.975,16.2,9.313],[-8.91,-9.782,18.41,10.36],[2.591,-18.153,17.62,11.81],
    [8.813,-12.834,14.48,7.85],[10.36,6.151,17.48,8.315],[-9.761,9.831,15.42,7.51],
    [5.477,-5.177,1.148,2.4],[7.64,-4.39,1.426,2.748],[6.835,-2.929,1.683,2.128],
    [-8.537,-2.095,1.587,2.236],[-9.477,.241,2.241,3.151],[-8.481,-3.266,2.659,2.779],
    [-8.674,-4.293,3.471,2.415],[-8.613,-5.867,3.861,2.258],
  ]){
    const p=HOUSE_17.world(x,z)
    add(...p,h,w,h>11?'plane':'green',relief.meshHeight(...p))
  }
  // Frame the south court while keeping the open views along the upper lane.
  for(const [x,z,h,w] of [
    [-14.453,16.591,16.473,6.181],[-15.173,8.54,14.494,7.271],
    [9.774,14.271,17.429,9.714],[16.583,11.592,7.345,5.663],
    [10.693,-1.273,17.462,9.18],[8.892,-10.711,15.716,8.614],
    [-4.228,-12.157,17.271,9.832],[-10.419,-11.771,15.631,8.287],
  ]){
    const p=HOUSE_18.world(x,z)
    add(...p,h,w,h>11?'plane':'green',relief.meshHeight(...p))
  }
  // Canopy behind the stepped rear entrances. Keep a gap for the side
  // paths and for the crowns that are already part of the gardens.
  for(const h of villas){
    if(h.form!=='gables')continue
    const place=(u:number,v:number,height:number,w:number)=>{
      const p=h.world(u,v)
      add(...p,height,w,height>14?'plane':'green',relief.meshHeight(...p))
    }
    const n=h.no
    for(const s of [-1,1]){
      const d=Math.sin(n*27.376+s)
      const stairs=n===4&&s>0
      place(s*(stairs?12.709:10.756+.757*d),1.415+1.616*d,16.975+1.537*d,9.342+.738*d)
      place(s*(8.87+.591*d),-9.728-.395*d,16.288+d,10.721+d)
      place(s*(5.763+d),-8.473-.351*d,1.545+.251*d,2.113)
      place(s*(stairs?11.989:10.731+.219*d),-.665,1.531,2.246+.3*d)
      if(n!==9)place(s*(stairs?14.466:11.634),7.66+d,1.872,3.294)
    }
    place(3.52*Math.sin(n*7.653),-11.235,17.837,10.164)
    if(n===6){
      place(-10.167,7.385,18.746,7.514)
      place(10.212,9.837,17.894,9.863)
      for(let i=-4;i<=4;i++)if(i<=-3||i>1)place(i*1.922,10.925,1.043+.082*Math.cos(i*2.57),2.424)
    }
  }
  const beforeSong=trees.length
  for(const x of [-25.762,-20.191,-14.649,-9.104,-3.67,15.977,20.168,24.277]){
    const p=song11.world(x,x<0?8.973-.399*Math.max(0,-15.027-x):7.564-.475*(x-15.977))
    add(...p,18.32+1.242*Math.cos(x),5.072+.453*Math.sin(x),'cedar',song11.level+3.904)
  }
  for(const [u,v,h,w] of [[18.952,2.635,12.533,6.323],[18.935,-4.457,13.771,6.541],[18.844,-9.471,9.69,4.31],[-9.138,-8.818,12.313,5.716]]){
    const p=monitoring.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const x of [-69.71,-61.937,-48.259,-39.91,-31.95,-23.83,-15.719,-9.683,9.877,15.833,23.798,31.515]){
    const p=waterLab.world(x,12.697+.186*Math.cos(x*1.77))
    const tall=Math.abs(x)<10
    add(...p,(tall?18.481:15.163)+.914*Math.cos(x),(tall?6.835:8.757)+.652*Math.sin(x),'green',waterLab.level)
  }
  for(const [u,v,h,w] of [[-40.532,6.932,15.43,9.25],[-34.431,6.876,15.831,8.975],[-13.143,6.34,14.641,9.551],
    [11.108,2.736,17.213,8.672],[11.989,-6.247,16.32,9.885],[11.45,-19.51,15.43,8.047]]){
    const p=workshop.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[8.781,-18.742,11.986,7.938],[3.148,-15.091,6.96,7.841],
    [-3.327,-16.329,5.191,6.96],[-10.766,-14.231,3.541,5.339],[-10.775,-24.633,7.747,5.724]]){
    const p=song4.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-14.129,16.566,10.615,8.116],[-8.225,20.204,7.173,6.349],[-26.518,22.568,7.633,5.351],
    [17.478,23.226,8.222,8.371],[12.575,16.197,8.427,6.78],[19.016,25.189,4.425,5.182],[36.818,-13.691,13.448,11.566],
    [1.281,-17.89,7.787,8.529],[-12.314,-16.739,9.516,11.123],[-35.754,-11.766,12.995,12.021],
    [34.146,20.775,3.552,5.312],[13.672,21.251,3.124,4.917],[2.785,23.464,2.438,3.244]]){
    const p=song5.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-4.833,-3.867,9.791,7.066],[-7.332,-2.229,6.499,5.257],[-10.141,-4.739,11.318,7.831],
    [-14.656,-6.853,10.337,8.455],[-22.395,-6.377,13.352,10.351],[-17.862,-.877,12.226,8.179],
    [13.382,.059,11.926,9.474],[15.556,12.599,10.303,9.868],[19.843,.783,13.463,10.849],
    [-17.767,13.082,11.731,9.842],[-23.691,10.896,10.264,7.182]]){
    const p=song6.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-10.362,12.972,11.134,6.915],[2.824,13.342,12.894,8.532],[5.816,18.041,10.593,7.411],
    [-16.939,16.352,13.244,10.271],[14.613,19.803,14.527,12.057],[22.935,19.844,10.541,7.612],
    [-12.448,18.741,2.143,3.824],[1.637,21.546,1.637,4.116],[-15.348,12.272,1.563,3.053],
    [-22.521,11.102,12.648,8.314],[-19.826,21.442,15.107,11.584]]){
    const p=song7.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-16.241,11.067,18.768,10.635],[-8.924,10.114,13.671,6.646],[-10.678,4.721,15.667,8.424],
    [-15.812,5.79,11.445,8.887],[15.965,11.803,18.861,11.427],[9.041,10.682,15.364,7.553],
    [16.893,6.052,15.198,8.941],[10.655,4.512,14.226,8.852],[-13.611,-31.111,14.29,9.784],
    [-10.585,-26.782,11.99,9.211],[13.117,-28.262,10.759,8.386],[5.267,-33.284,8.142,9.334]]){
    const p=song8.world(x,z)
    const y=z>10?-.334-(z-9.392)*.438:z>0?.131:relief.meshHeight(...p)-song8.level
    add(...p,h,w,'green',song8.level+y)
  }
  // A low, spreading tree beside the library doors and taller trees
  // set back from the kerb in front of the long reading room.
  for(const [x,z,h,w] of [[9.85,6.774,6.976,6.483],[10.998,6.984,5.471,4.461],
    [17.534,7.429,8.159,4.952],[23.186,7.172,9.863,5.057],[26.828,7.758,7.811,5.597],
    [34.834,8.019,10.533,7.127],[40.317,6.69,10.296,7.193],[-13.494,-1.621,7.772,4.438],
    [-14.762,-10.315,10.687,5.846],[-12.26,-19.431,7.816,5.419]]){
    const p=engineeringLibrary.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-14.726,8.197,8.729,5.423],[-19.281,8.673,10.281,6.461],
    [-23.033,8.434,6.273,5.558],[-29.726,8.691,8.34,6.992],[-38.104,7.291,10.924,8.531],
    [-45.204,7.002,11.193,7.018],[-53.361,9.418,10.227,8.052],[-61.349,12.271,11.597,7.382]]){
    const p=song3.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[71.42,-103.986,4.917,2.887],[70.718,-80.253,9.851,5.514],[70.493,-73.952,8.182,4.593],
    [70.766,-69.229,8.616,5.091],[70.561,-63.079,10.132,5.382],[135.993,-60.362,12.497,8.487],
    [136.48,-72.468,13.764,9.913],[140.316,-79.664,7.715,5.833],[164.548,-66.798,9.619,6.45]]){
    const p=song9.world(x,z)
    add(...p,h,w,x<75?'cedar':'green',relief.meshHeight(...p))
  }
  // Two large cedars flank the stairs. The smaller street trees stand
  // outside the foot of the stair, between the path and the field.
  for(const [x,z,h,w] of [[37.87,21.928,19.711,11.593],[37.234,-10.284,19.308,10.803],[36.993,-25.613,11.312,7.316],
    [38.915,38.063,17.935,14.125],[39.311,15.69,8.473,6.823]]){
    add(...song10.world(x,z),h,w,'cedar',song10.level+1.924)
  }
  for(const z of [-26.436,-18.894,-10.781,18.131,24.943,32.621,40.981]){
    const p=song10.world(59.697,z)
    add(...p,7.943,4.911,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [
    [-65.415,-20.321,9.127,5.393],[-65.813,-1.367,7.899,5.611],
    [-41.195,15.717,7.816,4.176],[-54.668,14.512,8.714,6.587],
    [-24.989,33.527,10.873,7.493],[24.916,33.443,11.676,7.953],
  ]){
    const p=canteen.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [
    [-29.423,11.372,8.163,6.023],[-31.781,19.557,12.379,8.627],[-40.715,16.237,11.237,8.137],
    [31.614,25.734,10.531,9.211],[33.416,17.138,9.824,6.487],[38.161,21.775,9.376,7.387],
    [28.838,-35.827,11.487,9.413],[3.868,-35.215,13.121,8.392],[-26.152,-34.393,9.585,6.651],
  ]){
    const p=centre.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  const beforeBlue=trees.length
  for(const [i,x] of treesFront.entries()){
    add(...blueMoon.world(x,treeZ),3.216+i%3*.275,1.916+i%2*.137,'green',moonDoor)
  }
  for(const [l,n,r,s,count,h,w] of [[-48.37,-27.5,-48.324,8.82,7,7.912,4.026],
    [-33.66,-55.85,52.94,14.65,16,11.611,8.142],[-8.8,-11.75,27.63,18.2,8,7.361,4.871]]){
    for(let j=0;j<count;j++){
      const t=j/(count-1),p=blueMoon.world(l+(r-l)*t,n+(s-n)*t)
      const y=relief.meshHeight(...p),scale=(j%4)*.081+.871
      if(y>1)add(...p,h*scale,w*scale,'green',y)
    }
  }
  const beforeWest=trees.length
  for(const u of [-18.817,-7.187,8.752,19.211,27.694]){
    const p=health.world(u,8.489)
    add(...p,15.514+Math.abs(u)*.04,9.061,'green',relief.meshHeight(...p))
  }
  for(const u of [-24.131,11.421,19.903,28.109]){
    const p=tianyuan.world(u,5.063)
    add(...p,13.874,8.93,'green',relief.meshHeight(...p))
  }
  for(const [u,v] of expressTrees){
    const p=express.world(u,v)
    add(...p,12.373+v*.561,8.275+.114*Math.abs(u),'green',relief.meshHeight(...p))
  }
  const beforeFirstDorm=trees.length
  for(const u of [-34.852,-26.117,-15.262,-8.662,12.63,21.742,29.996,36.256]){
    const p=northDorms.world(u,14.014+1.459*Math.cos(u))
    add(...p,7.884+1.293*Math.sin(u),5.772+.761*Math.cos(u),'green',relief.meshHeight(...p))
  }
  const beforeFourteen=trees.length
  for(const [u,v] of [[-25,8.641],[-17.317,7.644],[23.11,13.413],[17.748,15.39],[-44,24.128],[-33,24.252],[39,25.649],[52,24.724]]){
    const p=song14.world(u,v)
    add(...p,Math.abs(u)<26?4.011:6.715,Math.abs(u)<26?2.663:4.725,'green',relief.meshHeight(...p))
  }
  const beforeHydraulic=trees.length
  for(const u of [-31.371,-14.661,-8.387,-2.321,5.419,14.529,29.834]){
    const p=hydraulic.world(u,26.662+Math.cos(u)*.75)
    add(...p,7.21+Math.sin(u)*1.476,5.26+.74*Math.cos(u),'green',relief.meshHeight(...p))
  }
  const beforePractice=trees.length
  for(const [u,v] of cedars){
    const p=practice.world(u,v)
    add(...p,17.328+.115*Math.abs(u),8.211+.106*Math.abs(u),'deodar',relief.meshHeight(...p))
  }
  // The south shore of Moon Lake reads as a continuous curved row of
  // deciduous trees. Leave openings at the field path and the bridge.
  const shore=data.roads.find(([,p])=>p.some(([x,z])=>Math.hypot(x-841.1,z-143.2)<.3))
  if(shore){
    const bank=new Road('',shore[1],shore[0],false)
    const start=bank.near(761,193).s
    for(let j=0;j<18;j++){
      const at=start+(bank.length-4-start)*(j+.227)/18
      const [x,z]=bank.point(at,2.564+.181*Math.sin(j*1.9))
      if(Math.abs(x-826)<3||trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.713))continue
      const h=9.345+1.287*Math.cos(j*1.671)
      add(x,z,h,h*.857,'plane',relief.meshHeight(x,z))
    }
  }
  for(const [u,v,h,w] of [[-7.624,3.285,8.204,5.13],[8.94,5.204,10.367,7.763],[-7.228,6.114,3.178,2.61],[6.918,6.874,3.352,2.76]]){
    const p=schoolArch.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // Twin trunks in front of the gold inscription, with the crowns
  // above the top row of windows. Keep the athletic loop clear.
  const beforeNursery=trees.length
  for(const [u,v,h,w]of [[17.877,-17.651,18.164,9.153],[16.617,-17.971,16.834,6.329],
    [30.691,-41.257,12.393,8.76],[-2.889,-41.879,13.732,9.861],[5.582,-42.7,14.264,8.953]]){
    const p=nursery.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // The tall trees behind the glass stair follow its outer wall,
  // leaving the paved apron between the two entrances clear.
  for(const [u,v,h,w] of [[54.92,-14.018,15.25,8.274],[54.221,-6.027,18.265,10.163],
    [49.447,1.368,14.835,9.407],[45.822,9.129,12.86,7.342],[42.793,16.929,13.687,6.445]]){
    const p=BIO.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // Shrubs and slender trees along the computer school wing. Keep a
  // clear return around the side door at the foot of the lettered tower.
  const beforeEastWing=trees.length
  const computing=schoolDoors.computer.site
  for(const [u,v,h,w] of [[79.944,61.451,4.812,3.889],[81.773,54.626,5.133,2.651],
    [83.449,47.949,7.841,4.87],[80.772,42.67,6.153,5.431],[74.283,38.769,7.274,5.054],
    [76.642,32.072,6.471,5.933],[81.445,30.973,7.256,6.761],[73.583,25.146,8.045,6.367],
    [76.754,19.947,8.276,7.176],[80.182,15.906,5.217,4.775],[78.291,8.361,7.553,7.432]]){
    const p=computing.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // Leave the southern through-drive clear where it bends out to
  // Siyuan Road. Keep the trees either side of the mouth of the lane.
  const yugang=schoolDoors.yugang.site
  for(const [u,v,h,w] of [[-28.302,-42.446,10.585,7.883],[-12.922,-47.422,8.311,6.596]]){
    const p=yugang.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // The two small groves in front of the Law School stand behind the
  // ramp rails. Keep the aisle to the Han Depei memorial unobstructed.
  for(const [u,v,h,w] of [[-22.483,9.771,8.342,7.693],[-20.91,14.143,7.02,5.771],
      [23.109,10.822,8.575,6.953],[21.819,14.544,7.106,5.255]]){
    const p=schoolDoors.lawschool.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p)+.489)
  }

  // Frame the two lower roofs while leaving the central stair and
  // the pavement along the east face of the annex open.
  const sim=schoolDoors.information,beforeSim=trees.length
  for(const [u,v,h,w] of [[24.511,5.473,9.682,7.778],[30.447,7.619,11.028,8.889],
      [35.106,5.242,8.432,7.425],[39.871,9.824,9.081,9.015],[42.533,3.799,10.764,7.971],
      [41.352,-4.634,9.254,7.468],[.368,48.056,7.638,6.588],[3.614,45.179,6.849,6.746],
      [1.606,39.781,8.563,7.635],[-7.376,50.851,5.447,4.618]]){
    const p=sim.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p)+.216)
  }
  const sie=schoolDoors.international.site,beforeSie=trees.length
  for(const [u,v,h,w] of [[-48.477,18.258,7.76,5.537],[-48.325,25.891,5.036,3.995],
      [-52.343,29.907,5.98,4.733],[13.174,11.089,6.368,4.026],[21.569,12.381,5.477,4.16]]){
    const p=sie.world(u,v)
    add(...p,h,w,'green',relief.meshHeight(...p)+.169)
  }
  // The tree line on the east slope ends before the handrail at Five.
  // At Seven the crowns flank the green surface by the entrance.
  for(const [x,z,h,w] of [[-406.732,9.638,11.426,6.853],[-400.822,9.414,9.842,5.172],
      [-403.824,9.749,12.381,6.323],[-412.432,-67.992,9.719,8.014],
      [-434.559,-68.782,9.343,6.132],[-451.871,-69.024,8.243,4.826]])
    add(x,z,h,w,'green',relief.meshHeight(x,z)+.04)
  // Spring photographs show smaller flowering trees opposite the
  // green window strips of 湖滨十四舍. Keep the passage to 二舍 open.
  const beforeLakeRow=trees.length
  for(const [u,v,h,w] of [[-23.519,4.746,7.821,6.091],[-16.832,4.664,8.078,6.71],
    [-8.117,4.39,7.212,6.128],[-1.857,4.873,8.19,6.491],[6.259,4.697,7.272,6.244],
    [14.912,4.986,6.836,5.82],[21.811,4.174,7.237,5.758]]){
    const pt=fourteenNorth.world(u,v)
    add(...pt,h,w,'cherry',relief.meshHeight(...pt))
  }
  // A pair of plane trees frame the entrance by the dogleg rail. The
  // mature row on the far side follows the bend behind the museum.
  for(const [x,z,h,w] of [[1.36,19.46,16.78,13.153],[6.53,24.24,12.75,9.81],
    [-18.47,-86.832,14.46,11.517],[-21.955,-79.35,11.75,9.81],[-25.812,-69.623,16.43,13.405],
    [-28.954,-61.32,13.46,10.683],[-30.1,-52.677,12.393,10.5]]){
    const pt=MUSEUM.world(x,z)
    add(...pt,h,w,'plane',relief.meshHeight(...pt)+.137)
  }
  // The west wings sit behind a continuous stand of tall plane trees.
  // Across the podium the two beds are separated by smaller, paired
  // crowns. Leave the actual flights and the path to the rear door clear.
  for(const [x,z,h,w] of [[48.79,-22.42,20.87,15.41],[53.71,-14.113,23.659,17.173],
    [48.377,-5.39,21.49,15.21],[54.988,8.21,22.48,16.72],[48.342,15.402,20.87,15.127],
    [54.892,19.469,17.64,12.747],[58.293,-5.842,18.232,13.991],
    [13.39,-32.582,17.664,13.966],[21.347,-32.539,20.313,15.88],[30.111,-32.587,19.487,16.159],
    [-14.204,-32.105,10.681,9.328],[-24.837,-32.101,12.199,11.031],
    [-31.827,-32.513,11.441,9.682],[-39.253,-32.615,11.219,9.403]]){
    const p=ADMIN.world(x,z)
    add(...p,h,w,'plane',relief.meshHeight(...p))
  }
  for(const [x,z,h,w] of [[-56.291,-4.639,7.476,6.698],[-62.34,-4.816,7.251,7.427],
    [-55.381,2.647,7.545,6.184],[-61.902,2.168,8.79,6.24],[-66.331,2.414,7.318,5.23],
    [-52.711,-12.714,11.341,8.083],[-57.922,-18.316,12.571,10.693],
    [-61.874,-23.622,8.897,7.367],[-50.813,19.272,11.547,6.38]]){
    const p=ADMIN.world(x,z)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // Mature broadleaf crowns just outside the two curved returns of
  // the science terrace. They rise from the lower walk, below the railing.
  for(const s of [-1,1])for(const [x,z,h,w] of [[30.226,18.866,10.338,8.234],
    [35.177,20.775,10.274,8.861],[40.214,19.353,10.393,8.411],[48.163,19.837,9.839,9.122],
    [53.781,20.127,10.743,8.822],[59.103,18.97,9.264,7.612]]){
    const p=SCIENCE.world(s*x,z-.402*s)
    add(...p,h,w,'green',relief.meshHeight(...p))
  }
  // At the west end, the two large crowns seen from above are the
  // cypresses in front of the law school, already modelled with its
  // courtyard. Start the rest of this row east of the fourth house.
  for(let i=0;i<4;i++)rand()
  for(const [x,z,h,w] of [
    [-58.906,29.584,7.106,6.722],
    [-48.823,29.691,8.325,6.404],[-39.641,29.816,6.643,6.591],[-28.13,29.577,6.204,5.802],
    [-19.472,29.86,6.989,6.194],[-14.183,29.59,5.882,5.163],[8.683,29.624,7.385,6.47],
    [18.243,29.538,7.71,6.861],[29.328,29.758,5.912,5.933],[40.19,29.705,7.991,6.973],
    [58.378,29.657,7.062,6.412],[60.856,29.131,6.477,4.911],
    [-49.176,19.921,9.163,7.438],[-40.967,19.766,8.115,7.852],[-23.811,19.859,9.217,7.907],
    [-10.347,19.682,7.834,7.819],[12.014,19.588,7.867,6.386],[16.976,19.702,9.414,7.45],
    [43.118,19.594,9.906,8.12]
  ])add(x,z,h,w,'green',LIBRARY+.072)
  // In the long axial views the crowns on the eastern bank rise above
  // the coping. They stand on the slope and do not grow out of the roof.
  for(const [x,z,h,w] of [
    [117.45,35.16,17.083,12.762],[115.93,47.782,19.651,14.066],
    [117.11,58.329,21.527,15.14],[125.63,49.932,20.315,13.287],
    [123.941,63.67,21.683,15.891],[138.094,62.417,20.942,13.22],
    [144.557,55.967,18.319,14.822],[133.34,44.67,19.43,13.392]
  ])add(x,z,h,w,'green',relief.meshHeight(x,z)+.04)
  const visible=trees.filter(({x,z},i)=>{
    if(i<beforeLakeRow&&x>628&&x<692&&z>46&&z<72){
      const [u,v]=fourteenNorth.local(x,z)
      if(Math.abs(u)<28&&v>0&&v<9.987)return false
    }
    if(i<beforeSie&&Math.abs(x-sie.x)<73&&Math.abs(z-sie.z)<51){
      const [u,v]=sie.local(x,z)
      if(u> -58.32&&u< -44.369&&v>12.431&&v<31.414)return false
      if(u> -20.84&&u<21.174&&v> -5.962&&v<25.618)return false
      if(u> -29.612&&u< -1.532&&v>25.731&&v<39.213)return false
    }
    if(i<beforeSim&&Math.abs(x-sim.x)<48&&Math.abs(z-sim.z)<48){
      const [u,v]=sim.local(x,z)
      if(u>simNorth.left-1.6&&u<simNorth.right+3.6&&v>simNorth.back-2.1&&v<simNorth.front+2.1)return false
    }
    if(i<beforeEms&&Math.abs(x-ec.x)<37&&Math.abs(z-ec.z)<59){
      // Keep the ends of the two hedges and the straight approach to the
      // economics stair window clear of randomly seeded broad canopies.
      const [a,b]=ec.local(x,z)
      if(b>28&&b<56&&a>1.4&&a<21.61)return false
    }
    if(x> -605&&x< -577&&z>142&&z<164){
      const [u,v]=yugang.local(x,z)
      if(v< -32.32&&v> -50.3&&Math.abs(u+19.375-Math.min(0,v+38.187)*.416)<5.01)return false
    }
    if(i<beforeEastWing&&x> -562&&x< -509&&z> -17&&z<69){
      const [u,v]=computing.local(x,z)
      if(u>67&&u<114&&v>3&&v<73)return false
    }
    if(inPlot(data.plots,x,z))return false
    if(atArcade(x,z)||underBalcony(x,z)||inDrive(x,z)||scienceDrive(x,z))return false
    // The fusion centre has a paved south approach and an open lawn
    // facing the campus. Keep the nearby trees beyond their boundaries.
    if(Math.abs(x-fusion.x)<84&&Math.abs(z-fusion.z)<82){
      const [u,v]=fusion.local(x,z)
      if(u> -42&&u<57&&v> -38&&v<52||Math.abs(u)<14&&v>51.9&&v<62)return false
    }
    if(i<beforeNursery&&atNursery(x,z)&&playSpace(...nursery.local(x,z)))return false
    if(Math.abs(x-schoolField.x)<70&&Math.abs(z-schoolField.z)<70){
      const [u,v]=schoolField.local(x,z)
      if((Math.abs(u)<44.712&&v> -30.62||u>40&&u<54.541&&v> -35.625)&&v<24.957||u>42&&u<63&&v>7&&v<22)return false
    }
    if(nearSchool(x,z)){
      const [u,v]=schoolArch.local(x,z)
      if(v< -6.235&&v> -38.91&&Math.abs(u)<7.917||Math.abs(u)<7.8&&v>7.44&&v<32.14)return false
    }
    if(x>835&&x<878&&z>154&&z<186){
      const [u,v]=sideHouse.local(x,z)
      if(Math.abs(u)<sideW/2+2.82&&Math.abs(v)<sideD/2+2.82)return false
      if(x>839&&x<852&&z>157&&z<167)return false
    }
    if(nearCourts(x,z))for(const p of dormCourts){
      const [u,v]=p.frame.local(x,z)
      const south=p===home16||p===home17
      if(v> -1.11&&v<(south?25.881:p===home9?23.672:18.217)&&Math.abs(u)<p.width/2+(south?5.618:3.743))return false
    }
    if(i<beforeFirstDorm&&x>93&&x<314&&z> -288&&z< -175){
      const [u,v]=northDorms.local(x,z)
      if(Math.abs(u)<41.778&&v>4.27&&v<18.83||Math.abs(u-pathAxis)<10.262&&v>15&&v<31.791)return false
      if(Math.abs(Math.abs(u)-78)<11.531&&v>5.987&&v<24.456)return false
    }
    if(i<beforeFirstDorm&&x>108&&x<213&&z> -343&&z< -272){
      const [u,v]=dorm7.local(x,z)
      if(Math.abs(u)<31.569&&v> -16.415&&v<23.139||Math.abs(u)<6.202&&v> -23.78&&v<31.077)return false
    }
    if(i<beforeFourteen&&x>99&&x<231&&z> -438&&z< -329){
      const [u,v]=song14.local(x,z)
      if(Math.abs(u)<59.214&&v> -24.45&&v<28.669||Math.abs(u)<33.71&&v>27.6&&v<62.958)return false
    }
    if(i<beforeHydraulic&&x>138&&x<219&&z< -426&&z> -449){
      const [u,v]=hydraulic.local(x,z)
      if(Math.abs(u)<35.647&&v>20.41&&v<30.135)return false
    }
    if(i<beforePractice&&x>103&&x<145&&z< -446&&z> -500){
      const [u,v]=practice.local(x,z)
      if(Math.abs(u)<21&&v>0&&v<21.417)return false
    }
    if(i<beforeWest&&z< -251&&z> -368&&x< -318&&x> -584){
      const [a,b]=tianyuan.local(x,z)
      if(a> -22&&a<34&&b> -2&&b<10.467||a>29&&a<41&&b> -13.792&&b<=-2)return false
      const [c,d]=health.local(x,z)
      if(c> -11&&c<28&&d> -2&&d<9.614)return false
    }
    // Leave the opening alongside the retaining wall. The four arches
    // of No. 12 line up when viewed across this gap from the east.
    if(i<beforeRidge&&Math.abs(x-HOUSE_12.x)<20&&Math.abs(z-HOUSE_12.z)<18){
      const [u,v]=HOUSE_12.local(x,z)
      if(u>10.3&&u<18.7&&v>.2&&v<6.6)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_3.x)<22&&Math.abs(z-HOUSE_3.z)<20){
      const [u,v]=HOUSE_3.local(x,z)
      if(u< -7.2&&u> -15.6&&v>4.13&&v<11.221)return false
    }
    if(i<beforeRidge&&Math.abs(x-villas[5].x)<13&&Math.abs(z-villas[5].z)<14){
      const [u,v]=villas[5].local(x,z)
      if(Math.abs(u)<6.166&&v> -11.017&&v< -5.327)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_14.x)<28&&Math.abs(z-HOUSE_14.z)<17){
      const [u,v]=HOUSE_14.local(x,z)
      if(u> -26&&u<15&&v> -14.38&&v<4.853)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_17.x)<16&&Math.abs(z-HOUSE_17.z)<16){
      const [u,v]=HOUSE_17.local(x,z)
      if(Math.abs(u)<14&&v> -10.51&&v<11.264)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_11.x)<16&&Math.abs(z-HOUSE_11.z)<13){
      const [u,v]=HOUSE_11.local(x,z)
      if(Math.abs(u)<13.715&&v> -5.721&&v<10.164)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_21.x)<29&&Math.abs(z-HOUSE_21.z)<15){
      const [u,v]=HOUSE_21.local(x,z)
      if(u> -25&&u<25.868&&v> -7.788&&v<10.475)return false
    }
    if(i<beforeRidge&&Math.abs(x-HOUSE_20.x)<19&&Math.abs(z-HOUSE_20.z)<13){
      const [u,v]=HOUSE_20.local(x,z)
      if(Math.abs(u)<13.435&&v> -7.845&&v<11.82)return false
      // Preserve the open verge on the west approach to the stairs.
      if(u> -17.119&&u< -12.311&&v>1.906&&v<6.632)return false
    }
    if(i<beforeSong&&inExtension(x,z))return false
    if(i<beforeSong&&x> -324&&x< -207&&z> -160&&z< -103){
      const [a,b]=monitoring.local(x,z)
      if(a> -16.584&&a<19.749&&b> -8.748&&b<15.186)return false
      const [u,v]=song11.local(x,z)
      if(Math.abs(u)<30.113&&v> -14&&v<18.396)return false
    }
    if(i<beforeSong&&x> -323&&x< -174&&z> -275&&z< -136){
      const [a,b]=waterLab.local(x,z)
      if(a> -77&&a<35&&b> -76.983&&b<17.512)return false
    }
    if(i<beforeSong&&x> -191&&x< -101&&z> -255&&z< -144){
      const [a,b]=workshop.local(x,z)
      if(a> -43.384&&a<13.71&&b> -66.162&&b<9.141)return false
    }
    if(i<beforeSong&&nearMarket(x,z)){
      const [a,b]=centre.local(x,z)
      if(a> -40&&a<44.7&&b> -31&&b<36)return false
    }
    if(i<beforeSong&&byCanteen(x,z)){
      const [a,b]=canteen.local(x,z)
      if(a> -65&&a<35&&b> -33&&b<36)return false
    }
    if(i<beforeSong&&nearMoon(x,z)){
      const [a,b]=blueMoon.local(x,z)
      if(a> -50&&a<58&&b> -60&&b<56)return false
    }
    if(i<beforeBlue&&nearStadium(x,z)){
      const [a,b]=stadium.local(x,z)
      if(a> -36&&a<43&&b>31&&b<76||Math.abs(b-12)<13&&a>28&&a<48)return false
    }
    if(i<beforeSong&&nearRows(x,z)){
      const [u0,v0]=songyuan.local(x,z)
      if(u0>40&&u0<54&&v0>117&&v0<206)return false
      const [a10,b10]=song10.local(x,z)
      if(a10> -37&&a10<62&&b10> -53&&b10<54)return false
      const [a9,b9]=song9.local(x,z)
      if(a9>56&&a9<163&&b9> -109&&b9< -38)return false
      const [e,h]=song3.local(x,z)
      if(e> -64&&e<14&&h> -1&&h<22)return false
      const [a,b]=song4.local(x,z)
      if(Math.abs(a)<18.48&&b> -27.36&&b<37.79)return false
      const [c,d]=song5.local(x,z)
      if(c> -46&&c<63&&d> -25&&d<37)return false
      const [p,q]=song6.local(x,z)
      if(p> -25&&p<22&&q> -14&&q<15)return false
      const [u,v]=song7.local(x,z)
      if(Math.abs(u)<29&&v>9&&v<27)return false
      const [t,g]=song8.local(x,z)
      if(Math.abs(t)<41&&g> -41&&g<32)return false
    }
    if(nearSongyuan(x,z)||z> -586&&z< -540&&x> -102&&x<19){
      const [u,v]=songyuan.local(x,z)
      if(v> -113+u*.194&&(v<99||v<116&&Math.abs(u)<17.624)&&Math.abs(u)<(v>36?75:45))return false
    }
    if(i<beforeCoffee&&nearCoffee(x,z))return false
    if(i<beforeUrban&&nearUrban(x,z)){
      const [u,v]=urban.local(x,z)
      if(u> -39&&u<7&&v> -18&&v<29||u>65&&u<79&&v> -14&&v<13||u>14&&u<60&&v< -9&&v> -36)return false
    }
    if(inMapleCourt(x,z))return false
    if(x>568&&x<596&&z>458&&z<480){
      const [u,v]=mapleThreeFace.local(x,z)
      if(u> -10.819&&u<10.412&&v> -.72&&v<13.143)return false
    }
    // The approach from Cechuanshan Road to 枫园十二舍.
    if(z>435&&z<455&&Math.abs(x-717+(z-444)*.13)<1.714)return false
    // 桂园七舍. Keep the paved drying strip and the rising approach
    // to the door clear, leaving trees on the verge along the road.
    if(x> -451&&x< -397&&z> -75.67&&z< -69.962)return false
    if(x> -433&&x< -416&&z> -72&&z< -66.48)return false
    // Low trimmed hedges at the west corner of 桂园二舍.
    if(x> -530&&x< -508&&z> -28&&z<12)return false
    if(x>908&&x<1003&&z>456&&z<508){
      const [u,v]=lane.local(x,z)
      if((v<14&&v> -5.912&&Math.abs(u-5.672)<3.53)||
         (v<13.4&&v>4.81&&Math.abs(u-41.771)<3.58))return false
    }
    if(i<beforeMaple&&x>624&&x<762&&z>435&&z<553){
      const [u,v]=maple.local(x,z)
      if(u> -52&&u<36&&v> -1&&v<44||u> -60&&u< -41&&Math.abs(v+5.21)<6.44)return false
    }
    if(x>638&&x<667&&z> -54&&z<4){
      const [u,v]=lakeHall.local(x,z)
      if(u> -16.43&&u<21.821&&v> -1.211&&v<12.69)return false
    }
    if(x>-478&&x< -379&&z>602&&z<669){
      const [u,v]=BIO.local(x,z)
      if(u>-49&&u< -40&&v> -23.368&&v< -11.811)return false
    }
    if(i<beforeDining&&x> -525&&x< -438&&z>40&&z<130){
      const [u,v]=dining.local(x,z)
      if(u> -36.735&&u<37&&v> -28.8&&v<curb(u)+1.81)return false
    }
    if(i<beforeWind&&x> -429&&x< -392&&z>52&&z<170){
      const [u,v]=windHall.local(x,z)
      if(Math.abs(u)<44.1&&v>7.145&&v<23.8)return false
    }
    if(x>198&&x<263&&z>518&&z<560){
      const [u,v]=hillOffice.local(x,z)
      if(v>10&&v<29&&Math.abs(u+5.1)<4.328)return false
    }
    if(x>252&&x<386&&z>457&&z<583){
      const [u,v]=lodge.local(x,z)
      if(inside(parking,u,v))return false
    }
    if(sportsFloor(x,z)!==undefined)return false
    if(i<beforeCourts&&x> -33&&x<3&&z>164&&z<247){
      const [u,v]=COURTS.local(x,z)
      if(u>11.345&&u<18&&v> -34.85&&v<15.78)return false
    }
    if(i<beforeSteps&&nearEnlai(x,z)){
      const [u,v]=ENLAI.local(x,z)
      if(Math.abs(u)<4.283&&v>-4&&v<41)return false
      if(v<2&&v> -5.888&&u> -10.314&&u<1)return false
      if(v<42&&v>32&&u>1&&u<11)return false
    }
    if(i<beforeMei&&byMei(x,z)){
      const [a,b]=MEI.local(x,z),{v}=bankLocation(a,b)
      if(a> -40.5&&a<54&&v<rear+1.3&&b> -14)return false
    }
    // A low hedge and an open lawn face the glazed bridge. Keep the
    // trees planted against the facade and the trees beyond the path.
    if(x>-710&&x< -633&&z>385&&z<485){
      const [u,v]=schoolDoors.leijun.local(x,z)
      if(u>15&&u<87&&v>9.5&&v<41.7)return false
    }
    if(i>=beforeZhenhua)return true
    const chem=schoolDoors.chemistry.site
    if(Math.abs(x-chem.x)<97&&Math.abs(z-chem.z)<104){
      const [u,v]=chem.local(x,z)
      if(u> -16.28&&u<33.849&&v< -42&&v> -101)return false
    }
    if(i<beforeGardens&&nearHistoricGardens(x,z))return false
    if(i<beforeTuan&&nearTuan(x,z)){
      const [u,v]=tuan.local(x,z)
      if(Math.abs(u)<48&&v>-31&&v<19)return false
      if(doorways.some(f=>{
        const [x,z]=f.local(u,v)
        return Math.abs(x)<8&&z>0&&z<33
      }))return false
    }
    if(i<beforeGym&&nearGym(x,z)){
      const [u,v]=GYM.local(x,z)
      if(Math.abs(u)<32.4&&v>=-37.21&&v<=29.24)return false
    }
    if(i<beforeSquare&&nearSquare(x,z)&&inside(data.kunpeng.paving,x,z))return false
    if(nearLingbo(x,z)){
      const [a,b]=LAKE_GATE.local(x,z)
      if(a> -15.94&&a<6.57&&b> -7.62&&b<8.81)return false
    }
    if(i<original&&nearLingbo(x,z)){
      const [u,v]=PIER.local(x,z)
      if(Math.abs(u)<=span&&v<bankAt(u).road+13)return false
      if(Math.abs(u)>span&&Math.abs(u)<approachEnd&&v<bankApproach(u).rear+1)return false
    }
    return !blocksEntrance(x,z)
  })
  const forest=clearTrunks(visible,roads,surface,relief)
  // 湖滨二舍 faces the road across a narrow strip beside the bay windows.
  // Keep the tree in that strip below the first canopy, also after trunks
  // are shifted away from the carriageway.
  for(const t of forest){
    // The canopy on the west side of the nursery rises well above the
    // flue. The two rows of young trees on the lawn are much lower.
    if(t.kind==='green'&&t.x> -428&&t.x< -386&&t.z>376&&t.z<418&&t.h>8.7){
      t.h=Math.min(19.315,t.h*1.717)
      t.w=Math.min(17.674,t.w*1.626)
    }
    // The strip between the Wanlin steps and the lakeside path is
    // open. Keep the crowns along the path clear of the sloping lawn.
    if(t.x< -174&&t.x> -185&&t.z>277&&t.z<290){
      t.h=Math.min(t.h,5.25)
      t.w=Math.min(t.w,4.09)
    }
    // The drive north of the Aiping hall runs below the treed bank.
    if(t.x>905&&t.x<951&&t.z>8&&t.z<35){
      const [u,v]=schoolDoors.socialresearch.site.local(t.x,t.z)
      if(u>59&&u<91&&v>-44.1&&v< -30.9){
        t.h=Math.min(t.h,3.271)
        t.w=Math.min(t.w,1.937)
      }
    }
    // The two flights by 教五 run through the canopy halfway up the bank.
    if(t.x> -390&&t.x< -333&&t.z>318&&t.z<367){
      const [u,v]=fifthBridge.local(...T5.local(t.x,t.z))
      const gap=Math.hypot(Math.max(0,Math.abs(u)-bridgeWidth/2),Math.max(0,-v,v-bridgeFoot))
      t.w=Math.min(t.w,Math.max(1.5,gap*1.456))
    }
    if(t.kind==='green'&&t.x>642&&t.x<650.7&&t.z>39.9&&t.z<46.5){
      t.h=Math.min(t.h,4.61)
      t.w=Math.min(t.w,3.02)
    }
  }
  for(const {x,z,w} of forest)if(w>2.6)plan.contact(x,z,w*.66)
  return forest
}

export class Forest {
  private entries: {pos:T.Vector3, transform:T.Matrix4, color:T.Color,kind:Kind}[]
  private meshes:Record<Kind,T.InstancedMesh[]>
  private origin=new T.Vector3(1e6,0,0)
  private forward=new T.Vector3()
  private previousFov=0
  private previousFast=false
  private frustum=new T.Frustum()
  private clipSpace=new T.Matrix4()
  private sphere=new T.Sphere()
  constructor(scene:T.Scene,material:T.Material,trees:Tree[]) {
    this.meshes={green:[],cherry:[],cedar:[],deodar:[],plane:[]}
    this.entries=trees.map(t=>{
      const transform=new T.Matrix4().makeRotationY(t.rotation)
      transform.scale(new T.Vector3(t.w,t.h,t.w))
      transform.setPosition(t.x,t.y,t.z)
      const color=new T.Color().setRGB((t.tone>>16)/255,((t.tone>>8)&255)/255,(t.tone&255)/255)
      return {transform,color,pos:new T.Vector3(t.x,t.y+t.h/2,t.z),kind:t.kind}
    })
    for (const kind of kinds) {
      const count=trees.filter(t=>t.kind===kind).length
      for(let l=0;l<3;l++) {
        const mesh=new T.InstancedMesh(treeGeometry(kind,l,material),material,count)
        mesh.name=kind+' / '+l
        mesh.frustumCulled=false
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        this.meshes[kind].push(mesh)
        scene.add(mesh)
      }
    }
  }
  update(camera:T.PerspectiveCamera,light?:T.OrthographicCamera,fast=false) {
    const direction=camera.getWorldDirection(new T.Vector3())
    const fov=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.hypot(camera.aspect,1))
    if(!light&&this.previousFast===fast && this.origin.distanceToSquared(camera.position)<36 && this.forward.dot(direction)>.998 && Math.abs(fov-this.previousFov)<.027)return
    this.origin.copy(camera.position)
    if(light)this.origin.x+=1e6
    this.forward.copy(direction)
    this.previousFov=fov
    this.previousFast=fast
    const view=light??camera
    this.frustum.setFromProjectionMatrix(this.clipSpace.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
    const delta=new T.Vector3()
    const far=fast?Math.max(665,camera.position.y*2.2+480):Math.max(1120,camera.position.y*2.2+680)
    for(const kind of kinds) for(const mesh of this.meshes[kind])mesh.count=0
    for (const {pos,transform,color,kind} of this.entries) {
      delta.subVectors(pos,camera.position)
      if(!light&&delta.lengthSq()>far*far)continue
      const distance=delta.length()
      this.sphere.center.copy(pos)
      this.sphere.radius=light?19:20+distance*.098
      if(!this.frustum.intersectsSphere(this.sphere))continue
      const close=kind==='cherry'?(fast?33:104):(fast?22:75)
      const mid=kind==='cherry'?(fast?313:440):(fast?181:306)
      const level=light ? (distance<mid ? 1 : 0) : distance<close?2:distance<mid?1:0
      const mesh=this.meshes[kind][level]
      mesh.setMatrixAt(mesh.count,transform)
      mesh.setColorAt(mesh.count,color)
      mesh.count++
    }
    for(const kind of kinds) for(const mesh of this.meshes[kind]) {
      mesh.visible=mesh.count>0
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
    }
  }
}
