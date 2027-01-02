import type { V3 } from './math.ts'
import { lobby } from './museumLobby.ts'
import { monogram } from './museumMark.ts'
import { Model, Skin } from './mesh.ts'
import { MUSEUM } from './sites.ts'
import { cladding as walls, underside, museumApron, museumLevel as court,
  museumSign, museumRails, museumPits, museumBenches, museumSteps } from './museumPlan.ts'
import { museumStairs } from './museumStairs.ts'
import { bench, visitor } from './grounds.ts'

import { rearWall } from './museumRear.ts'
import { lakeWindow } from './museumWindow.ts'
import { silver, plate, rail } from './museumMetal.ts'
import { roofTerrace } from './museumRoof.ts'

function cladding(m:Model) {
  for(const [i,wall] of walls.entries()){
    if(i===0)lakeWindow(m)
    else{
      const tone=i%3===1?silver:0xb7b5b2
      if(i===4)rearWall(m,wall,tone)
      else plate(m,wall,tone,i===7?'east':'wall')
      for(let k=0;k<wall.length-3;k++)m.beam(wall[k],wall[k+1],.071,0xa4a097,5)
    }
    m.beam(wall[wall.length-1],wall[wall.length-2],.089,0xe1e0d9,4)
  }
  monogram(m)
  // A folded, continuous soffit ends at the flared lobby glazing. There is
  // daylight under the front span and no rectangular podium through the side.
  for(const [i,panel] of underside.entries()){
    const front=i===0||i===1||i===3
    plate(m,panel,front?0x9f968b:0x8d8379,'soffit',front?underside[0]:panel)
  }
}

function forecourt(m:Model) {
  const p=museumApron
  const {x,z,yaw}=museumSteps
  m.at(x,0,z,yaw,()=>m.polygon(p.map(([a,b])=>museumSteps.local(a,b)),court,0xb0ada7,Skin.longPaver))
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    m.quad([x,-.06,z],[u,-.06,v],[u,court,v],[x,court,z],0x776e61,Skin.stone)
  }
  museumStairs(m)
  for(const [i,x,z,a] of [[0,-4.18,-11.02,.68],[1,-2.92,-10.58,-1],[2,15.71,-19.5,1.4],[3,19.86,-38.2,-2.43]])
    visitor(m,x,court+.01,z,a,[0xb6854c,0x456a71,0x415365,0x8d4c46][i])
  for(const [x,z,r] of museumPits) {
    m.column(x,court,z,r+.103,.097,0x989184,24)
    m.column(x,court+.097,z,r,.026,0x67503c,24)
    const point=(t:number,y:number):V3=>[x+r*Math.cos(t),court+y,z+r*Math.sin(t)]
    const iron=0x383635
    for(let i=0;i<24;i++)m.beam(point(i*Math.PI/12,.931),point((i+1)*Math.PI/12,.931),.046,iron,5)
    m.detail(()=>{
      for(let i=0;i<96;i++)m.beam(point(i*Math.PI/48,.088),point(i*Math.PI/48,.932),.026,iron,4)
    })
  }
  m.at(museumSign.x,court,museumSign.z,museumSign.yaw,()=>{
    // The changing exhibition banner has a cut-back leading corner. Keep
    // the permanent timber platform but use a neutral museum caption.
    m.box(-1.83,.011,.303,17.764,.144,1.59,0x926739)
    m.box(-1.83,.153,.303,17.751,.057,1.597,0xb78751,Skin.decking)
    for(let i=0;i<5;i++)m.box(-9.98+i*3.6,.21,.303,.033,.01,1.57,0x80583a)
    const a:V3=[-8.585,.211,-.273],b:V3=[8.57,.211,-.273]
    const c:V3=[8.57,3.12,-.273],d:V3=[-4.867,2.941,-.273]
    m.quad(a,b,c,d,0x36566a)
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])m.beam(p,q,.044,0xd5cfbe,5)
    m.label(1.375,1.967,-.211,8.517,.922,'万 林 艺 术 博 物 馆','#f3eee4','transparent')
    m.label(1.375,1.164,-.211,6.162,.534,'WANLIN ART MUSEUM','#d1d4be','transparent')
    m.detail(()=>{
      for(let i=0;i<=8;i++){
        const x=-8.55+i*2.134,h=Math.min(3.056,.232+i*1.55)
        m.box(x,0,-.395,.052,h,.055,0x787775)
        m.beam([x,0,-.976],[x,h*.79,-.418],.035,0x737472,4)
      }
    })
  })
  for(const {x,z,yaw} of museumBenches)m.at(x,court,z,yaw,()=>bench(m,0,0,0))
  // Low railing at the edge of the embankment.
  for(const [[x,z],[u,v]] of museumRails)rail(m,[x,court,z],[u,court,v],true)
}

export function wanlin(m:Model) {
  m.at(MUSEUM.x,MUSEUM.base,MUSEUM.z,MUSEUM.yaw,()=>{
    forecourt(m)
    cladding(m)
    lobby(m)
    roofTerrace(m)
  })
}
