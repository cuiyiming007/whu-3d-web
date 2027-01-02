import { Model, Skin } from './mesh.ts'
import { band, sides } from './details.ts'
import { AVENUE, LIBRARY, ARCHES, DORM, stepFront, RISER, TREAD, dormFlights } from './terrain.ts'
import { roofVents } from './lionPlan.ts'
import { dormWorld, westJoint, westVentYaw, westBack } from './dormPlan.ts'
import { dormDeck, stairCanopies, WesternDeck } from './dormDeck.ts'
import { roundel, sakuraGate } from './sakuraGate.ts'
import { archRoom, archFront, archBack, archHalf, aisle } from './dormArch.ts'
import { gatePier } from './dormStreet.ts'
import { dormWindow, gallery } from './dormHall.ts'
import { shade, type V3 } from './math.ts'
import { approachLevel,approachEdge,STAIR_FRONT,STAIR_BACK } from './terrain.ts'

const plinth=0xafa18f, stone=0xcebfaa, cap=0xdccfbc

// Narrow inclined stone margins climb beside the treads. Landings have
// full-width paving so the side entrances meet the stairs without a lip.
function stairs(m:Model) {
  for(const [j,{first,z,steps}] of dormFlights.entries()){
    const y=first*RISER, top=(first+steps)*RISER, back=z-steps*TREAD
    const half=j===0?2.826:j===1?archHalf+.024:DORM.stairHalf, inside=j===0?2.321:j===1?2.093:1.916
    const color=[0x988d7e,0x8d8170,0x998a74,0xab9b86,0xb9aa94,0xbcae99][j]
    for(let i=first;i<first+steps;i++) {
      const start=stepFront(i), end=start-TREAD
      const c=shade(color,1+.035*Math.sin(i*41.65))
      m.box(0,i*RISER-.274,(start+end)/2,inside*2+.012,RISER+.274,TREAD+.005,c,Skin.granite,.709,true)
      m.detail(()=>m.box(0,(i+1)*RISER-.028,start,inside*2,.027,.035,shade(c,1.168),Skin.granite))
    }
    for(const s of sides){
      const p=(u:number,h:number,d:number):V3=>[s*u,h,d]
      const a=p(inside,y+.067,z), b=p(half,y+.067,z)
      const c=p(half,top+.016,back),d=p(inside,top+.016,back)
      const [l,r,h,k]=s>0?[a,b,c,d]:[b,a,d,c]
      m.quad(l,r,h,k,0xbeb29d,Skin.granite,half-inside,z-back)
      for(const [u,v,w] of [[a,d,inside],[b,c,half]] as const) {
        const low=p(w,y-.281,z),high=p(w,j===0?-.115:top-.302,back)
        m.quad(low,u,v,high,plinth,Skin.granite)
      }
    }
    for(const s of sides){
      const x=s*(half+inside)*.5
      m.box(x,y-.151,z-.003,half-inside,.226,.023,plinth,Skin.granite)
      if(j===1)m.box(s*(aisle+half)*.5,1.84,(z+back)/2,aisle-half,y-1.84,z-back+.009,color,Skin.paving)
    }
    if(j===dormFlights.length-1)continue
    const next=dormFlights[j+1].z,reach=j===0?5.648:j===1?aisle*2:DORM.stairHalf*2
    // Tight rows of small square units on the landings between the
    // four open flights. The treads and their borders are cut stone.
    m.platform(0,top-.372,(back+next)/2,reach,.372,back-next+.005,color,Skin.granite,
      j===0?shade(color,.856):0xcebfaa,j===0?Skin.paving:Skin.squarePaver,.79)
    if(j===0){
      m.box(0,top-.033,back,5.696,.061,.082,0xd3c5af)
      for(const s of sides)m.box(s*(archHalf+aisle)/2,1.84,64.487,aisle-archHalf,top-1.84,4.748,color,Skin.paving)
    }
    if(j===1||j===2)for(const s of sides)m.slab(s*2.261,top+.007,back-.709,.47,.47,plinth,Skin.granite)
  }
}

function gateway(m:Model,x:number,index:number) {
  m.at(x,AVENUE,0,0,()=>{
    const h=LIBRARY-AVENUE
    archRoom(m,x===0)
    for(const s of sides){
      gatePier(m,s,index)
      gallery(m,s,index+(s>0?1:0))
      dormWindow(m,s*1.767,13.676,archFront+.026,.552,1.416,index===1,false)
      const opened=s<0?(index===1?'drape':index===0):index===2?'right':false
      m.at(0,0,archBack,Math.PI,()=>dormWindow(m,s*1.365,13.811,.026,1.117,1.527,opened,false))
    }
    m.box(0,15.704,archFront,aisle*2+.059,.295,.318,0xc1b5a0,Skin.granite)
    // Only the opening on the library axis has a round light.
    if(x===0)roundel(m,0,14.374,archFront+.014,.512,0x647a82,cap)
    stairs(m)
    const edge=DORM.towerZ+DORM.baseDepth/2
    m.box(0,h,(edge+archBack)/2,DORM.baseWidth,DORM.step,edge-archBack,band,Skin.paving)
    // The narrow returns end against the two parapets. Nothing
    // projects above the arch between them.
    const stepBack=edge-DORM.baseDepth,half=DORM.baseWidth/2
    for(const s of sides)m.box(s*(half+DORM.stairHalf)/2,h,(stepBack+archBack)/2,
      half-DORM.stairHalf,DORM.step,archBack-stepBack,band,Skin.paving)
    m.at(0,h+DORM.step,DORM.towerZ,0,()=>sakuraGate(m,index))
  })
}
// Path 1443844085 passes above the planted embankment and through all
// three entrance landings. Break the slope itself for each outer flight.
function approach(m:Model) {
  m.at(0,AVENUE,0,0,()=>{
    for(const [a,b] of [[-109.26,-56.82],[-51.18,-2.82],[2.82,51.18],[56.82,105.13]]){
      const w=b-a,x=(a+b)/2,y=approachLevel
      if(a<westJoint){
        // A wider path beneath the oblique street front. The planted
        // embankment and both ends of the stairs are still straight.
        const back=dormWorld(-105.175,66.56)[1]-.18
        m.polygon([[a,back],[westJoint,64.707],[b,64.707],[b,approachEdge],[a,approachEdge]],y,0xc2b59d,Skin.paving)
        m.quad([a,-.53,back],[a,-.53,approachEdge],[a,y,approachEdge],[a,y,back],plinth,Skin.granite)
        m.quad([a,-.53,approachEdge],[b,-.53,approachEdge],[b,y,approachEdge],[a,y,approachEdge],plinth,Skin.rubble)
      }else m.box(x,-.53,(approachEdge+64.707)/2,w,y+.53,approachEdge-64.707,0xc2b59d,Skin.paving,.684,true)
      m.box(x,y-.243,approachEdge,w,.254,.166,cap,Skin.granite,.717)
      const h=y-.128
      m.quad([a,.41,STAIR_FRONT],[b,.41,STAIR_FRONT],[b,h,approachEdge],[a,h,approachEdge],
        0x778b48,Skin.lawn,w,4.156)
      for(const t of [a,b])m.quad([t,-.027,STAIR_FRONT],[t,.41,STAIR_FRONT],[t,h,approachEdge],[t,.014,approachEdge],0x907c60,Skin.rubble,3.71,2.437)
      m.box(x,-.28,STAIR_FRONT,w,.685,.217,0x8f765b,Skin.rubble)
      m.box(x,.378,STAIR_FRONT,w,.064,.263,0xb2a189,Skin.granite)
    }
  })
}

// Cull each wing and tower independently, so the ornamental work is
// only drawn near the visitor. The four courts span more than 200 m.
// Four recessed louvres below a square cornice. The small pyramid
// rises from a wide flat ledge, well inside the cornice.
// These sit on the paving, independently of the parapets of the wells.
function roofVent(m:Model) {
  m.box(0,-.015,0,1.772,.731,1.772,0xc9bfae,Skin.washed,.824)
  m.box(0,.653,0,1.837,.051,1.837,0x837562,Skin.granite)
  m.box(0,.692,0,1.958,.134,1.958,0xb6ac99,Skin.weathered,.833)
  for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
    m.tri([-.527,.825,.527],[.527,.825,.527],[0,1.214,0],0xb9ad98,Skin.weathered)
    m.wall(0,.121,.887,1.368,.481,0x484441,Skin.louver)
    m.detail(()=>{
      for(const s of sides)m.box(s*.69,.118,.891,.024,.488,.036,0x968877,Skin.granite)
      m.box(0,.578,.902,1.382,.019,.044,0x685b4c)
      m.box(0,.109,.908,1.399,.021,.057,stone,Skin.weathered)
      for(let j=0;j<8;j++){
        const y=.131+j*.056
        m.quad([-.677,y,.917],[.677,y,.917],[.677,y+.037,.891],[-.677,y+.037,.891],0xabaa9e)
        m.box(0,y-.011,.914,1.354,.011,.009,0x594e44)
      }
    })
  })
}

export function* dormitories() {
  for(const [i,x] of DORM.bays.entries()) {
    const deck=i?new Model('deferred'):new WesternDeck('deferred')
    dormDeck(deck,x,i)
    yield deck
  }
  // All three stairways are accessible from both the roof terrace and the avenue.
  for(const [index,x] of ARCHES.entries()){
    const tower=new Model('deferred')
    gateway(tower,x,index)
    tower.at(x,0,0,0,()=>stairCanopies(tower))
    yield tower
  }
  const m=new Model('deferred')
  approach(m)
  for(const [x,z] of roofVents)m.at(x,LIBRARY+.05,z,x<westJoint?westVentYaw:0,()=>roofVent(m))
  // Keep a level route between the side stair, law school and western
  // roof. Set the paving just below the existing two abutting aprons.
  m.polygon([[-101.232,30.471],[westJoint+.07,30.471],[westJoint+.07,westBack+.07],
    dormWorld(-105.175,westBack+.07)],LIBRARY+.027,0xe6d8bc,Skin.paving)
  m.box(13.75,LIBRARY-.84,(STAIR_BACK-8.525)*.5,187.5,.87,STAIR_BACK+8.525,0xe6d8bc,Skin.paving)
  for(const x of ARCHES) {
    m.slab(x,LIBRARY+.056,17.2,6.3,26.8,0xf2e4cb,Skin.paving)
    for(const s of sides) m.slab(x+s*3.14,LIBRARY+.06,17.2,.16,26.8,band)
  }
  yield m
}

export { oldLibrary } from './library.ts'
