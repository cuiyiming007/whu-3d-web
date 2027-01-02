import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { close, probe } from './measure.mjs'
import { place, villaWalks } from '../src/places.ts'
import { west as flight18, tread as tread18, treadHeight } from '../src/world/eighteenPlan.ts'
import { eighteenth } from '../src/world/eighteen.ts'
import { villas, table16, upperStairs } from '../src/world/villaPlan.ts'
import { residences } from '../src/world/residences.ts'
import { skyStation } from '../src/world/skyStation.ts'
import { station } from '../src/world/stationPlan.ts'
import { doors } from '../src/world/collegeSites.ts'
import {bs} from '../src/world/banshanPlan.ts'
import { specimen, banshan } from '../src/world/hillSchools.ts'
import { casements } from '../src/world/heritage.ts'
import { periodRoof } from '../src/world/heritageRoof.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { gate } from '../src/world/paifang.ts'
import { GATE, gatePiers } from '../src/world/terrain.ts'
import { alumniHouse } from '../src/world/alumni.ts'
import { lida, guardX, gateX, porch, porchTop, porchRun, gardenStairs, run as yardRun, steps as yardSteps, edge as yardEdge } from '../src/world/lidaPlan.ts'
import { alumni, alumniEntry, yage, agAnnex, hydraulics, hydroDoor, hydroTop, hydroRun, hydroSteps, hydroEdge, waterPots, waterTablet, agDoor, agTop,
  agRun, agStairs, agCourt, agLionX, agLionZ, agTreads } from '../src/world/heritageSites.ts'
import { lidaHouse } from '../src/world/lida.ts'
import { yageHall } from '../src/world/yage.ts'
import { centralWall, entry } from '../src/world/yageEntry.ts'
import { wingFront } from '../src/world/yageBays.ts'
import { agricultureAnnex } from '../src/world/yageAnnex.ts'
import { donghuSchool } from '../src/world/gengzi.ts'
import { schoolhouse, front as gableFront } from '../src/world/gengziPlan.ts'
import { hydraulicHall } from '../src/world/hydraulics.ts'
import { butterflyArch } from '../src/world/butterflyArch.ts'
import { butterfly } from '../src/world/butterfly.ts'
import { tuan, doorways, walkLevel, threshold, wallDepth, stepToe, sillEnd, stairEnd, tuanTrees, tuanPalms, wideSteps, stairWidth, stairFront, lane, railEnd, bottomRail, wallToe, terraceEdge } from '../src/world/butterflyPlan.ts'
import { campusRoads } from '../src/world/streets.ts'
import { studentClub } from '../src/world/club.ts'
import { clubUpperDoor } from '../src/world/clubDoor.ts'
import { auditorium, club, clubStone, clubTables, terrace, courtLevel, hillLevel, landing,
  westBridge, stairNorth, stairSouth, wallPath, rampHeight,
  northStair, northRun, northRisers, northHalf } from '../src/world/clubPlan.ts'
import { libraryDate } from '../src/world/libraryInscription.ts'
import { tabletTilt } from '../src/world/libraryArts.ts'
import { oldLibrary } from '../src/world/library.ts'
import { sisterHall } from '../src/world/sisters.ts'
import { poetMemorial } from '../src/world/wenYiduo.ts'
import { libraryPlan, artsPlan, artsMarker, lawPlan, lawMarker, lawSteps, annex, poetCourt } from '../src/world/lionPlan.ts'
import { engineeringRear } from '../src/world/engineeringRear.ts'
import { observatory } from '../src/world/engineeringTowers.ts'
import { stairRail } from '../src/world/engineeringStairs.ts'
import { administration, engineeringWings } from '../src/world/engineering.ts'
import { schoolName } from '../src/world/campusLettering.ts'
import { MeshBasicMaterial, PerspectiveCamera, Raycaster } from 'three'
import { Navigation } from '../src/navigation.ts'
import { scienceWalk } from '../src/world/trails.ts'
import { stairCourt, labCourt, lowerEntry, northCourt, westBend } from '../src/world/scienceTerrace.ts'
import { engineering, engineeringRoof, eastBeds } from '../src/world/engineeringPlan.ts'
import { athleticField, retainingWall } from '../src/world/field.ts'
import { courts } from '../src/world/fieldPlan.ts'
import * as stair from '../src/world/fieldStairPlan.ts'
import { sifang } from '../src/world/sifang.ts'
import { lowerWall } from '../src/world/scienceLower.ts'
import { earlyLab } from '../src/world/scienceLab.ts'
import { stairTurret } from '../src/world/scienceTurret.ts'
import { scienceHall, laboratories } from '../src/world/science.ts'
import { science } from '../src/world/sciencePlan.ts'
import { gableBeast } from '../src/world/gymCarving.ts'
import { songqing } from '../src/world/gym.ts'
import { GYM, forecourt, gymDoor, gymWall, gymSection, hallFloor, pitchFloor } from '../src/world/gymPlan.ts'
import { guiyuan, guiCourts } from '../src/world/guiyuan.ts'
import { doorTip, hinge } from '../src/world/towerPlan.ts'
import { mountainTower } from '../src/world/tower.ts'
import { memorialPavilion } from '../src/world/memorial.ts'
import { ADMIN, ADMIN_BASE, SCIENCE, LIBRARY, Relief, TOWER, TOWER_BASE, MEMORIAL, PAVILION_BASE } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const relief=new Relief(read('relief.bin')),data=JSON.parse(read('campus.json'))
const surface=new WalkingSurface(relief,data)
const library=probe(oldLibrary)

test('老图书馆两翼围合侧梯，八角屋面在八角处起翘，正脊宝顶在最高处',()=>{
  const z=libraryPlan.roofZ
  const cap=library.y(0,z)
  close(cap-LIBRARY,31.994,.065)
  close(place('library').pin[1]-cap,1.257,.082)
  close(place('library').pin[2],z)
  assert.ok(cap>library.y(1.97,z)+2.5)
  const r=libraryPlan.roofRadius-.23,c=libraryPlan.corner-.16
  const mid=library.y(0,z+r)
  assert.equal(library.top(0,z+9),Skin.roof)
  for(const s of [-1,1])for(const t of [-1,1]) {
    assert.ok(library.y(c*s,z+r*t)>mid+1)
    assert.ok(library.y(r*s,z+c*t)>mid+1)
    assert.equal(library.top(s*18,t<0?-33:-9),Skin.roof)
    assert.equal(library.y(21*s,libraryPlan.entryZ),undefined)
  }
})

test('老图书馆的竖匾、透花格、角脊、瓦当和滴水在加载近景后仍各就其位',()=>{
  const m=new Model('deferred')
  oldLibrary(m)
  const door=m.labels.filter(l=>l.words==='花窗')
  assert.equal(door.length,2)
  close(door[0].pos[0]+door[1].pos[0],0)
  const seal=m.labels.find(l=>l.words==='圖\n書\n館')
  const scholar=m.labels.find(l=>l.words==='人物纹饰')
  assert.ok(seal?.draw&&scholar?.draw&&door.every(l=>l.draw))
  assert.ok(seal.pos[1]>scholar.pos[1]+3.4&&seal.pos[2]>scholar.pos[2]+4.7)
  assert.equal(scholar.pos[0],0)
  close(seal.basis[1][2],Math.sin(tabletTilt))
  close(seal.basis[1][1],Math.cos(tabletTilt))
  assert.ok(seal.basis[1][2]>.35&&seal.basis[1][2]<.45)
  const marks=m.labels.find(l=>l.words===libraryDate)
  const number=m.labels.find(l=>l.words==='101')
  assert.ok(marks?.draw&&number)
  const [a,b]=libraryPlan.piers
  close(marks.pos[0],(a+b)/2)
  close(marks.pos[2],libraryPlan.mainDoor+.102)
  assert.ok(marks.pos[1]<scholar.pos[1]-1.2)
  close(number.pos[0],libraryPlan.porchEnd-.167)
  close(number.pos[2],libraryPlan.archivesZ)
  assert.ok(m.labels.some(l=>l.words==='档案馆  校史馆'&&l.pos[0]>9))
  assert.equal(m.labels.filter(l=>l.words==='101').length,1)
  const labelCount=m.labels.length
  const [,near]=m.chunks(new MeshBasicMaterial(),'老图书馆',630,175,true)
  assert.ok(near.load)
  near.load()
  assert.equal(m.labels.length,labelCount)
  const {position:p,surface:s}=near.mesh.geometry.attributes
  const heads=[0,0,0],drips=[0,0,0]
  for(let j=0;j<s.count;j++){
    if(s.getZ(j)!==Skin.tileEnd)continue
    const y=p.getY(j),z=p.getZ(j)
    const tier=y>59?2:z< -19?1:0
    if(s.getX(j)>1.5)drips[tier]++
    else heads[tier]++
  }
  assert.ok(heads.every(n=>n>500)&&drips.every(n=>n>500))
  const entry=place('library').detail.parts.find(t=>t.slug==='side').start
  close(surface.floor(...entry.walk),LIBRARY+.06)
  const [x,z]=surface.move(entry.walk,15-entry.walk[0],libraryPlan.entryZ-entry.walk[1])
  close(x,15)
  close(z,libraryPlan.entryZ)
  close(surface.floor(x,z),LIBRARY+libraryPlan.step)
})

test('原书库长墙七列三排窗与砖柱相间，靠主楼的坡面让出两扇方窗',()=>{
  const p=libraryPlan,y=LIBRARY,z=p.stackZ+11.454/2
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const x=s*(18.712+1.568*(j-3))
      for(const level of [0,1,2]){
        const h=y+2.814+level*2.4
        const pane=library.z(x+.216,h,-23.8,3.5)
        close(pane,z+.038,.018)
        if(j<6){
          const brick=library.z(x+s*.784,h,-23.8,3.5)
          assert.ok(brick>pane+.118)
        }
      }
    }
    const glass=library.z(s*10.424,12.648+y,-42,12,1)
    close(glass,-34.679)
    assert.ok(library.y(s*10.424,-36.666,52)<51.028)
    assert.ok(library.y(s*10.424,-36.666,52)>48.87)
  }
  const rail=p.stackRail
  assert.equal(surface.floor(rail.a+.182,rail.z),null)
  assert.equal(surface.floor(rail.b-.074,rail.z),null)
  const [x,t]=place('library').detail.parts.find(v=>v.slug==='stacks').start.walk
  const [u,v]=surface.move([x,t],-21-x,-23.762-t)
  close(u,-21)
  close(v,-23.762)
})

test('正门退入石框，右侧落款与档案馆门沿同一条铺地相通',()=>{
  const p=libraryPlan,y=LIBRARY+p.step
  const edge=library.z(1.71,y+1.279,-3)
  close(edge,p.mainDoor+.059)
  const panel=library.z(.399,y+1.279,-3)
  assert.ok(panel<edge-.148&&panel>edge-.334)
  const {parts}=place('library').detail
  const near=slug=>parts.find(v=>v.slug===slug).start.walk
  const route=[near('door'),near('date'),near('archive'),[9.386,p.archivesZ]]
  for(let j=0;j<route.length;j++){
    const [x,z]=route[j]
    close(surface.floor(x,z),y)
    close(library.y(x,z,y+.145),y)
    if(!j)continue
    const from=route[j-1]
    const [u,v]=surface.move(from,x-from[0],z-from[1])
    close(u,x)
    close(v,z)
  }
  for(const s of [-1,1]){
    assert.equal(surface.floor(s*(p.porchEnd-.282),p.archivesZ),null)
    assert.equal(surface.floor(s*7.134,p.mainDoor+.764),null)
  }
  const [east,z]=near('wing')
  const [x,end]=near('side')
  close(surface.floor(east,z),LIBRARY+.06,.19)
  const [u,v]=surface.move([east,z],x-east,end-z)
  close(u,x)
  close(v,end)
})

test('老图书馆三个开间可由正面进入并横穿，两侧台阶与门槛高度相符',()=>{
  for(const x of [-6.34,0,6.34]){
    const p=surface.move([x,9],0,-13)
    close(p[1],-4)
    close(library.y(...p,LIBRARY+2),surface.floor(...p))
    assert.equal(library.y(x,-.49,LIBRARY+1.5,1,2),undefined)
    assert.equal(surface.floor(x,-5.1),null)
  }
  close(surface.move([-8,-2],16,0)[0],8)
  for(const s of [-1,1]){
    for(const x of libraryPlan.piers)assert.equal(surface.floor(x*s,libraryPlan.pierZ),null)
    for(const [x,z] of libraryPlan.hedge)assert.equal(surface.floor(s*x,z),null)
    const z=libraryPlan.entryZ
    close(surface.move([s*22,z],-7*s,0)[0],s*15)
    for(const x of [15,16.56,18.53])close(library.y(s*x,z,LIBRARY+2),surface.floor(s*x,z),.17)
    assert.equal(surface.floor(s*13.8,z),null)
    // The stone rail runs along the edge of the whole landing, leaving
    // a path between the doors that used to be blocked by both wings.
    for(const a of [-5.104,-2.021,2.022,5.201]){
      const p=[s*15,z+a]
      close(surface.floor(...p),library.y(...p,LIBRARY+2))
      assert.equal(surface.floor(s*15.832,z+a),null)
    }
    const end=surface.move([s*15,z-6.02],0,12.04)
    close(end[1],z+6.02)
    for(let i=0;i<libraryPlan.sideSteps;i++){
      const a=libraryPlan.side+libraryPlan.landing+(i+.5)*libraryPlan.sideRun/libraryPlan.sideSteps
      close(surface.floor(s*a,z),library.y(s*a,z,LIBRARY+2))
    }
  }
})

test('老文学院南立面有六柱、三扇铁花窗、两块独立的文保说明牌',()=>{
  const m=new Model('deferred'),f=artsPlan.frame
  sisterHall(m,true)
  const sign=m.labels.find(l=>l.words==='数学与统计学院')
  const marker=m.labels.find(l=>l.words.startsWith('文学院简介'))
  const plaque=m.labels.find(l=>l.words.includes('文　学　院'))
  assert.ok(sign?.draw&&marker?.draw&&plaque?.draw)
  const uv=l=>f.local(l.pos[0],l.pos[2])
  close(uv(sign)[0],0)
  close(uv(plaque)[0],2.315)
  close(uv(marker)[0],artsMarker[0])
  assert.ok(uv(marker)[1]>uv(plaque)[1]+3.51)
  const h=probe(null,[m])
  const depth=(u,y)=>{
    const [x,z]=f.world(u,artsPlan.depth/2)
    return h.z(x,LIBRARY+y,z+.889,1.1)-z
  }
  for(const u of [-9.036,-6.024,-1.506,1.506,6.024,9.036]){
    assert.ok(depth(u,9.327)>.289&&depth(u,10.374)<.287)
  }
  for(const u of [-.814,0,.814]){
    close(depth(u,9.318),.219,.006)
    close(depth(u+.069,9.312),.116,.006)
  }
  close(h.y(...f.world(...artsMarker),LIBRARY+3),LIBRARY+1.759)
  assert.equal(surface.floor(...f.world(...artsMarker)),null)
  close(surface.floor(...f.world(artsMarker[0],artsMarker[1]+1)),LIBRARY+.06)
})

test('老法学院南面八列方窗，上层五间，面南四条窄窗，面北三条',()=>{
  const f=lawPlan.frame,d=lawPlan.depth/2,h=probe(m=>sisterHall(m,false))
  const depth=(x,y,front=1)=>{
    const [u,z]=f.world(x,front*d)
    return front*(h.z(u,LIBRARY+y,z+front,.999,-front)-z)
  }
  for(const s of [-1,1]){
    for(const u of [.906,2.72,4.532,6.345]){
      assert.ok(depth(u*s,6.109)<.102)
      if(u>1)close(depth(u*s,2.42),.033,.008)
      close(depth((u-.906)*s,6.109),.159)
    }
    for(const u of [1.819,5.459,9.098]){
      assert.ok(depth(s*u,9.301)>.244)
      assert.ok(depth(s*(u-.629),9.301)<.123)
    }
    for(const j of [-1.5,-.5,.5,1.5]){
      const x=s*(12.353+j*.997)
      close(depth(x,2.42),.046)
      close(depth(x,4.61),.171)
    }
    for(const j of [-1,0,1])close(depth(s*(12.353+j*1.162),2.42,-1),.046)
    close(depth(s*12.353,2.42),.166)
  }
  close(depth(12.353,8.213),.239)
  close(depth(12.353,7.498),.165)
})

test('老法学院踏步外宽内窄，竖牌、门扇和树下碑各自落位',()=>{
  const f=lawPlan.frame,d=lawPlan.depth/2,m=new Model('deferred')
  sisterHall(m,false)
  const h=probe(null,[m])
  const left=m.labels.find(l=>l.words==='湖北省刘道玉教育基金会')
  const right=m.labels.find(l=>l.words==='武汉大学数学与统计学院')
  assert.ok(left?.draw&&right?.draw)
  const [u,front]=f.local(left.pos[0],left.pos[2])
  close(u,-1.366)
  close(f.local(right.pos[0],right.pos[2])[0],1.366)
  const [x,z]=f.world(.221,d)
  assert.ok(front-d>.423&&h.z(x,LIBRARY+.962,z+1,1)-z<.123)
  for(const [a,b,j] of [[.147,.414,2],[1.938,.966,1],[-1.867,.927,1],[0,.817,1]]){
    const p=f.world(a,d+b)
    close(surface.floor(...p),LIBRARY+lawSteps.height*j)
    close(surface.floor(...p),h.y(...p,LIBRARY+.852))
  }
  assert.equal(surface.floor(...f.world(1.37,d+.453)),null)
  assert.equal(surface.floor(...f.world(...lawMarker)),null)
  assert.ok(m.labels.find(l=>l.words.startsWith('法学院简介'))?.draw)
})

test('狮子山两座院楼的中庭、北翼、檐角和入口各依其形',()=>{
  let lift=Infinity
  for(const plan of [artsPlan,lawPlan]){
    const {frame:f,width:w,depth:d}=plan,arts=plan===artsPlan
    const h=probe(m=>sisterHall(m,arts))
    const court=h.y(...f.world(0,0))
    const low=h.y(...f.world(-4.9,-6.79))
    if(arts){
      close(court,LIBRARY+9.385)
      assert.ok(low>LIBRARY+5.3&&low<LIBRARY+6.7)
      assert.equal(h.top(...f.world(-4.9,-6.79)),Skin.membrane)
    }else{
      assert.ok(court>LIBRARY+7&&court<LIBRARY+14)
      close(low,LIBRARY+.067)
    }
    const wing=h.y(...f.world(annex.x,annex.z))
    if(arts)assert.equal(wing,undefined)
    else {
      assert.equal(h.top(...f.world(annex.x,annex.z)),Skin.membrane)
      close(wing,LIBRARY+11.489)
      for(const s of [-1,1]){
        const t=annex.tower/2
        const x=annex.x+s*(annex.width/2-t),z=annex.z-annex.depth/2+t
        assert.ok(h.y(...f.world(x,z))>wing+1.62)
        // A ray below the cap must miss both corners of the flat roof.
        const corner=f.world(x+s*(t-.013),z-t+.011)
        close(h.y(...corner,LIBRARY+11.753),LIBRARY+8.895)
        close(h.y(...f.world(x,z),LIBRARY+11.753),LIBRARY+11.588)
        assert.equal(surface.floor(...f.world(x,z-t-.824)),null)
        assert.equal(surface.floor(...f.world(x,z-t-1.625)),LIBRARY+.06)
      }
    }
    const center=h.y(...f.world(0,d/2+1.93)),corner=h.y(...f.world(w/2+1.95,d/2+1.93))
    assert.ok(corner>center+.61&&corner-center<lift)
    lift=corner-center
    const a=f.world(0,d/2+4),b=f.world(0,d/2+.752)
    const dest=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(dest[0],b[0])
    close(dest[1],b[1])
    close(h.y(...b,LIBRARY+1),surface.floor(...b),.11)
    assert.equal(surface.floor(...f.world(0,d/2)),null)
    for(const s of [-1,1]){
      const pt=(offset)=>f.world(s*(w/2+offset),0)
      for(const dist of [.617,.765,1.154]){
        const p=pt(dist)
        close(surface.floor(...p),h.y(...p,LIBRARY+1))
      }
      assert.equal(surface.floor(...pt(.471)),null)
    }
    assert.equal(surface.floor(...f.world(annex.x,annex.z))===null,!arts)
  }
})

test('文院东门外的闻一多像向南，石座斜切，草带以外可绕行',()=>{
  const m=new Model('deferred')
  poetMemorial(m)
  const f=poetCourt,pt=(x,z)=>f.world(x,z)
  const title=m.labels.find(l=>l.words==='闻一多')
  assert.ok(title.draw)
  const [u,v]=f.local(title.pos[0],title.pos[2])
  assert.ok(u<0&&v>.41)
  close(title.yaw,f.yaw)
  assert.ok(m.labels.some(l=>l.words==='李先念'&&l.pos[1]<title.pos[1]))
  const h=probe(null,[m])
  const top=(x,z=0)=>h.y(...pt(x,z))-LIBRARY
  close(top(-1.41),2.482)
  assert.ok(top(-.531)>3.627)
  assert.ok(top(.9)>top(-1.41)&&top(1.8)<top(-1.41)-.51)
  assert.equal(surface.floor(...pt(1,0)),null)
  for(const s of [-1,1]){
    for(const [x,z] of [[4.42*s,0],[.21,s*3.111],[4.55*s,-3.291]]){
      const p=pt(x,z)
      close(surface.floor(...p),h.y(...p))
    }
  }
  for(const id of ['arts','law'])for(const view of place(id).detail.parts){
    assert.ok(Number.isFinite(surface.floor(...view.start.walk)),view.slug)
  }
})

const hall=probe(null,studentClub())
test('老学生俱乐部三层瓦面均露出，檐底和椽子不穿出翘角',()=>{
  assert.equal(place('club').subtitle,'作涛文化空间')
  const h=[12.14,7.97,3.68].map(z=>{
    const p=auditorium.world(-2.17,z)
    assert.equal(hall.top(...p),z===12.14?Skin.glazedRoll:Skin.roof)
    return hall.y(...p)
  })
  assert.ok(h[0]>40.62&&h[1]>h[0]+2.4&&h[2]>h[1]+2.41)
  for(const s of [-1,1])for(const t of [-1,1]){
    for(const [u,v] of [[24.25,11.91],[25.1,11.91],[14.284,8.23],[21.794,7.898],[18.226,7.898]])
      assert.equal(hall.top(...auditorium.world(u*s,v*t)),u===24.25?Skin.glazedRoll:Skin.roof)
  }
  assert.ok(hall.y(...club.world(0,0))>h[2]+1.6)
  assert.ok(hall.y(...club.world(-51,0))<h[1])
})

test('俱乐部门匾向外倾斜，朱门圆窗有透空的十字和四个折钩',()=>{
  const door=probe(m=>clubUpperDoor(m,true))
  const depth=door.z(-.991,2.67)-door.z(-.991,2.45)
  close(depth,.062,.005)
  for(const u of [-.433,.433]){
    const opening=door.z(u,1.762)
    for(const s of [-1,1]){
      close(door.z(u+s*.183,1.762),opening,.003)
      for(const t of [-1,1]){
        const face=door.z(u+s*.029,1.762+t*.03)
        assert.ok(face>opening+.065)
        close(door.z(u+s*.112,1.762+t*.114),face,.013)
      }
    }
  }
})

test('俱乐部东桥可上下分层通行，饭厅檐下留出完整净高',()=>{
  const p=(x,z)=>auditorium.world(x,z)
  for(const x of [25.43,26,27.89,28.49,29.33]){
    const mid=p(x,0)
    close(surface.floor(...mid,courtLevel),courtLevel)
    const above=surface.floor(...mid,landing)
    assert.ok(above>hillLevel)
    close(hall.y(...mid,42.5),above,.182)
    assert.ok(hall.y(...mid,courtLevel+1.84,1,6)>courtLevel+2.65)
    // The retaining wall bends inwards north of the bridge. Keep the
    // last crossing at the outer soffit and follow the wall on exit.
    const path=[p(Math.min(x,28.49),-6.5),mid,p(x,6.5)]
    for(const route of [path,[...path].reverse()]){
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i]
        const [u,v]=surface.move(a,b[0]-a[0],b[1]-a[1],courtLevel)
        close(u,b[0])
        close(v,b[1])
      }
    }
  }
  assert.equal(surface.floor(...p(24.33,0),courtLevel),null)
  assert.equal(surface.floor(...p(32.116,0),courtLevel),null)
  assert.equal(surface.floor(...p(28.2,1.277),landing),null)
})

test('礼堂可经东侧桥梯接樱顶，由南侧下到一楼，沿西侧连桥下方穿行',()=>{
  const pt=(u,v)=>club.world(u,v),t=(x,z)=>terrace.world(x,z)
  const path=[pt(20.33,0),pt(24.11,0),pt(30.19,0),t(.64,10),t(4.8,11.15),t(4.8,14.25),t(-4.3,14.25),
    pt(15.32,14.7),pt(westBridge.gate,14.23),pt(westBridge.gate,-14.2),pt(-9.11,-14.28),pt(15.63,-21.15),pt(19.45,-29)]
  for(const route of [path,[...path].reverse()]){
    for(let i=1;i<route.length;i++){
      const p=route[i-1],[x,z]=route[i]
      const dest=surface.move(p,x-p[0],z-p[1])
      close(dest[0],x)
      close(dest[1],z)
    }
  }
  close(surface.floor(...path[0]),landing)
  close(surface.floor(...path[1]),landing)
  close(surface.floor(...path[2]),hillLevel)
  close(surface.floor(...path.at(-1)),courtLevel)
  for(const u of [21.56,23.1,24.83,25.84,27.13,28.26,29.78]){
    const p=pt(u,0)
    close(hall.y(...p,42.5),surface.floor(...p),.182)
  }
  for(const u of [-3.98,-2.468,-.18,1.54,3.52]){
    const p=t(u,14.25)
    close(hall.y(...p,40.09),surface.floor(...p),.17)
  }
  const passage=pt(westBridge.gate,.1)
  close(hall.y(...passage,38),courtLevel)
  const underside=u=>hall.y(...pt(u,.1),38,1,6)-courtLevel
  close(underside(-33.07),3.789,.027)
  close(underside(-31.21),4.549,.029)
  close(underside(-28.106),5.334,.029)
  for(const v of [-westBridge.exit,westBridge.exit]){
    assert.ok(hall.y(...pt(westBridge.gate,v),38,1,6)>courtLevel+3.1)
    for(const k of [-1,1]){
      close(surface.floor(...pt(westBridge.gate+k*.567,v)),courtLevel)
      assert.equal(surface.floor(...pt(westBridge.gate+k*.943,v)),null)
    }
  }
  for(const [u,v] of [[29,1.46],[19.83,0],[-22,10.24],[-35.646,-6],[-28.4,-10.695]])
    assert.equal(surface.floor(...pt(u,v)),null)
})

test('西桥上层从横楼穿过短梯和平桥，桥下走旧食堂南北院',()=>{
  const p=(u,v=0)=>club.world(u,v)
  const a=p(-34.91),b=p(-25.83)
  for(const [from,to] of [[a,b],[b,a]]){
    const q=surface.move(from,to[0]-from[0],to[1]-from[1],surface.floor(...from))
    close(q[0],to[0])
    close(q[1],to[1])
  }
  for(const u of [-33.51,-32.496,-31.477,-30.632,-29.909,-29.324,-28.405]){
    const mid=p(u),above=surface.floor(...mid,landing)
    close(surface.floor(...mid,courtLevel),courtLevel)
    close(hall.y(...mid,courtLevel+6.015),above,.176)
    assert.equal(surface.floor(...p(u,1.153),landing),null)
  }
  close(surface.floor(...a),40.033)
  close(surface.floor(...b),landing)
})

test('东桥南侧两堵矮墙的压顶等高延伸，阶面向下展开，开口可从樱顶走入',()=>{
  const p=(t,s)=>terrace.world(t,s)
  for(const t of [-1.453,.181,1.567]){
    const n=p(t,stairNorth(t)),s=p(t,stairSouth(t))
    close(hall.y(...n,hillLevel+.986),hillLevel+.466,.008)
    close(hall.y(...s,hillLevel+.986),hillLevel+.733,.008)
    for(const pt of [s,n])assert.equal(surface.floor(...pt),null)
  }
  const a=p(4.346,16.839),b=p(4.346,14.809),c=p(-4.32,14.129)
  for(const [u,v] of [[a,b],[b,c],[c,b],[b,a]]){
    const pt=surface.move(u,v[0]-u[0],v[1]-u[1])
    close(pt[0],v[0]);close(pt[1],v[1])
  }
  assert.equal(surface.floor(...p(2.747,15.708)),null)
  assert.equal(surface.floor(...p(-1.874,17.74)),null)
})

test('老食堂北院花窗旁的石阶双向衔接老法学院，砖墙在梯口断开',()=>{
  const q=(x,z=0)=>northStair.world(x,z)
  for(const s of [-1,0,1]){
    const z=s*.516
    const a=q(-northRun-3.128,z),b=q(1.286,z)
    close(surface.floor(...a),courtLevel)
    close(surface.floor(...b),hillLevel)
    for(const [l,r] of [[a,b],[b,a]]){
      const dest=surface.move(l,r[0]-l[0],r[1]-l[1])
      close(dest[0],r[0]);close(dest[1],r[1])
    }
  }
  const rise=(hillLevel-courtLevel)/northRisers
  for(let i=0;i<northRisers;i++){
    const x=northRun*((i+.5)/northRisers-1),p=q(x)
    close(hall.y(...p,40),courtLevel+(i+1)*rise,.006)
    close(surface.floor(...p),hall.y(...p,40)-rise*.5,.007)
    for(const k of [-1,1]){
      const wall=q(x,k*northHalf)
      close(hall.y(...wall,40),surface.floor(...p)+.497)
      assert.equal(surface.floor(...wall),null)
    }
  }
})

test('沿老法学院西墙走过桥头，向北绕过树池，回到樱园西路',()=>{
  const f=lawPlan.frame
  const path=[[0,24.86],[-17.76,23.611],[-18.162,20.85],[-18.167,11.67],
    [-18.926,5.771],[-19.247,-3.08],[-19.477,-16.928],[-20.045,-22.47],
    [-20.238,-26.953],[-12.83,-29.7]].map(([x,z])=>f.world(x,z))
  for(const route of [path,[...path].reverse()]){
    for(let i=1;i<route.length;i++){
      const p=route[i-1],[x,z]=route[i],dest=surface.move(p,x-p[0],z-p[1])
      close(dest[0],x)
      close(dest[1],z)
      close(surface.floor(x,z),hillLevel,.034)
    }
  }
  for(const p of path.slice(1,7))close(hall.y(...p,40.62),hillLevel)
  for(const p of wallPath.slice(1,-3)){
    close(hall.y(...p,41),hillLevel+.517)
    assert.equal(surface.floor(...p),null)
  }
  for(const x of [-112.4,-109,-106.5,-101.67,-99]){
    close(hall.y(x,-22.3,40.13),rampHeight(x))
    close(surface.floor(x,-22.3),rampHeight(x))
  }
  const road=campusRoads(data).find(r=>r.name==='樱园西路')
  for(let t=51;t<97;t+=.5){
    const p=road.point(t)
    close(surface.floor(...p),relief.meshHeight(...p),.154)
    const left=relief.meshHeight(...road.point(t,-road.width/2))
    const right=relief.meshHeight(...road.point(t,road.width/2))
    close(left,right,.278)
  }
})

test('北院题名石、南院桌椅和栏杆可绕行，东西门与地图的通道相对',()=>{
  const p=(u,v)=>auditorium.world(u,v)
  const stone=(x,z)=>p(...clubStone.world(x,z))
  for(const x of [-6.32,-1.575,0,1.284])assert.equal(surface.floor(...stone(x,0)),null)
  assert.ok(hall.y(...stone(-.877,0))>hall.y(...stone(-1.613,0))+.439)
  for(const [x,z] of clubTables){
    assert.equal(surface.floor(...p(x,z)),null)
    assert.equal(surface.floor(...p(x,24.19)),null)
    assert.ok(hall.y(...p(x,z+.337))>courtLevel+2.44)
  }
  for(const [a,b] of [[p(-16.317,15.43),p(18.346,15.43)],[stone(-3.613,-1.11),stone(3.4,-1.11)],
    [p(-5.216,-15.13),p(16.15,-15.13)],[p(-2.853,14.3),p(-2.853,23.486)]]){
    const [x,z]=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(x,b[0])
    close(z,b[1])
  }
  for(const [x,z] of data.buildingInfo['1443847861'].entrances){
    const [u,v]=auditorium.local(x,z)
    close(u,0,.076)
    close(Math.abs(v),10.606,.076)
  }
  const main=place('club')
  for(const v of [main.detail,...main.detail.parts]){
    if(v.start)assert.ok(Number.isFinite(surface.floor(...v.start.walk)),v.slug)
  }
})

test('行政楼横额与凌波门竖题的笔画有侧面，第三字比左右两字小',()=>{
  for(const vertical of [false,true]){
    const m=new Model()
    schoolName(m,vertical)
    const {position:p}=m.chunks(new MeshBasicMaterial(),'校名')[0].mesh.geometry.attributes
    assert.equal(m.labels.length,0)
    const groups=Array.from({length:4},()=>[])
    for(let i=0;i<p.count;i++){
      const pos=vertical?-p.getY(i):p.getX(i)
      const edges=vertical?[-2.99,-2.36,-1.99]:[-1.35,0,1.38]
      groups[edges.filter(a=>a<pos).length].push(i)
    }
    const height=groups.map(ids=>{
      const y=ids.map(i=>p.getY(i)),z=ids.map(i=>p.getZ(i))
      close(Math.max(...z)-Math.min(...z),vertical?.041:.071,.001)
      return Math.max(...y)-Math.min(...y)
    })
    for(const i of [0,1,3])assert.ok(height[2]<height[i]*.62)
  }
})

const admin=probe(administration,engineeringWings())
test('原工学院的琉璃瓦、采光顶、四角配楼和一对圆顶各自成形',()=>{
  const p=(x,z)=>ADMIN.world(x,z)
  const {tower,towerZ,wing,pair,deck,center}=engineering
  for(const s of [-1,1]) {
    assert.equal(admin.top(...p(2.26,center+s*(engineeringRoof.outer-1.13))),Skin.roof)
    assert.equal(admin.top(...p(.77,center+s*6.071)),Skin.skylight)
    assert.equal(admin.top(...p(s*(engineeringRoof.outer-1.03),center+.17)),Skin.roof)
    assert.equal(admin.top(...p(s*6.071,center+.67)),Skin.skylight)
  }
  const cap=admin.y(...p(0,center))
  assert.ok(cap>58.9&&cap<place('admin').pin[1])
  for(const s of [-1,1]){
    assert.equal(admin.top(...p(s*tower+.82,towerZ+.4)),Skin.sheet)
    close(admin.y(...p(s*tower,towerZ)),ADMIN_BASE+11.569)
    for(const {z} of pair)assert.equal(admin.top(...p(s*wing+4,z+4)),Skin.roof)
    close(admin.y(...p(s*wing,-1.2)),ADMIN_BASE+deck)
  }
})

test('小塔的双狭窗嵌入方座，石阳台挑出墙面，金属圆顶落在石檐内侧',()=>{
  const tower=probe(m=>observatory(m,1))
  close(tower.y(0,0),11.569)
  assert.equal(tower.top(0,0),Skin.sheet)
  close(tower.z(0,1.602),3.453)
  close(tower.z(0,9.19),2.871)
  close(tower.z(0,9.711),2.724)
  for(const s of [-1,1]){
    close(tower.z(s*.356,1.602),3.325)
    close(tower.z(s*1.105,3.56),4.525)
    close(tower.y(s*1.1,4.399),5.235)
    close(tower.y(s*2.786,2.764),8.724)
  }
})

test('主入口的石鼓和灯柱互不相交，石栏中部有五个开间',()=>{
  const railing=probe(stairRail)
  for(const s of [-1,1]){
    close(railing.y(4.6185*s,27.495),1.305)
    close(railing.y(4.6185*s,26.97),1.99)
    assert.equal(railing.y(4.178*s,27.731),undefined)
    assert.equal(surface.floor(...ADMIN.world(4.178*s,27.731)),null)
    for(const i of [1,3,5])close(railing.y(.9237*i*s,21.042),5.468)
    close(railing.y(.377*s,21.01),4.769)
  }
})

test('南门的八角窗内有五扇方窗，斜石条在玻璃和窗棂前面',()=>{
  const q=probe(engineeringRear),{gate,glass}=engineering.rear
  const depth=(x,y)=>q.z(x,glass+y,34)-gate
  close(depth(0,0),.132,.006)
  for(const s of [-1,1])for(const t of [-1,1]){
    close(depth(s*.767,t*.767),.132,.006)
    close(depth(s*.125,t*.125),.116,.006)
    close(depth(s*.328,t*.438),.183,.006)
    close(depth(0,t*1.616),.195)
    close(depth(0,t*2),0)
  }
})

test('从南门拱前可以绕过两翼，沿两端台阶折返到北面',()=>{
  const {flight}=engineering.rear
  for(const s of [-1,1]){
    const p=(x,z)=>ADMIN.world(s*x,z)
    const route=[[0,-39.46],[0,-31.27],[0,-33.44],[flight,-33.44],[flight,-28.556],
      [flight,-23.156],[flight,2],[flight,27.97],[flight,29.121],[15.53,29.121]].map(a=>p(...a))
    for(let i=1;i<route.length;i++){
      const [x,z]=route[i],a=route[i-1]
      const q=surface.move(a,x-a[0],z-a[1])
      close(q[0],x)
      close(q[1],z)
    }
    assert.equal(surface.floor(...p(1,-30.61)),null)
    for(const i of [1,2,4,5,6]){
      const q=route[i]
      close(admin.y(...q,32.52),surface.floor(...q),.187)
    }
  }
})

test('从双塔之间登上左右侧梯，可沿侧门通道穿过前后配楼并回到正门',()=>{
  const {tower,towerZ,stair}=engineering
  for(const s of [-1,1]){
    const p=(x,z)=>ADMIN.world(s*x,z)
    const route=[[stair,29],[stair,19.47],[0,19.47],[16.26,19.47],[16.26,-1.2],
      [43.986,-1.2],[43.986,29.124],[0,29.124],[2.741,28.911],
      [2.741,24.121],[0,24.121],[0,21.3]].map(a=>p(...a))
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i]
      const q=surface.move(a,b[0]-a[0],b[1]-a[1])
      close(q[0],b[0])
      close(q[1],b[1])
    }
    for(const x of [stair,engineering.path])for(const z of [27.027,25.17,22.54,20.213]){
      const a=p(x,z)
      close(admin.y(...a,33),surface.floor(...a),.21)
    }
    assert.equal(surface.floor(...p(tower,towerZ)),null)
    assert.equal(surface.floor(...p(0,engineering.entry+.261)),null)
    for(const depth of [14.619,15.827,17,18.179,19.714]){
      const q=p(0,depth)
      close(surface.floor(...q),ADMIN_BASE+engineering.deck)
      close(admin.y(...q,ADMIN_BASE+engineering.deck+.599),surface.floor(...q))
    }
    assert.equal(surface.floor(...p(0,engineering.front-.292)),null)
    close(surface.floor(...p(0,engineering.front+.851)),ADMIN_BASE+.103)
  }
})

test('两条侧廊沿排水沟可走至主楼，花坛和石栏在配楼门前断开',()=>{
  const {center,wing,alley,deck}=engineering
  const z=center-.31
  for(const s of [-1,1]) {
    const p=(x,v)=>ADMIN.world(s*x,v)
    const a=p(43.637,z),b=p(15.264,z)
    const dest=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(dest[0],b[0])
    close(dest[1],b[1])
    for(const x of [19,24,28,39]){
      const v=p(x,z)
      assert.equal(admin.top(...v,ADMIN_BASE+deck+.493),Skin.grille)
      close(surface.floor(...v),ADMIN_BASE+deck)
      close(admin.y(...v,ADMIN_BASE+deck+.493),surface.floor(...v),.023)
    }
    for(const v of [alley.left-.166,alley.right]){
      close(surface.floor(...p(wing,v)),ADMIN_BASE+deck)
      for(const k of [-1,1])assert.equal(surface.floor(...p(wing+k*2.006,v)),null)
    }
  }
  for(const s of [-1,1]){
    const p=(x,v=z)=>ADMIN.world(s*x,v)
    const {edge,foot,half,steps}=engineering.cross
    for(const [a,b] of [[p(53.174),p(15.312)],[p(15.312),p(53.174)]]){
      const d=surface.move(a,b[0]-a[0],b[1]-a[1])
      close(d[0],b[0])
      close(d[1],b[1])
    }
    for(let i=0;i<steps;i++){
      const x=foot-(i+.5)*(foot-edge)/steps
      close(admin.y(...p(x)),surface.floor(...p(x)))
      assert.equal(surface.floor(...p(x,z+half-.113)),null)
    }
  }
  for(const b of eastBeds)assert.equal(surface.floor(...ADMIN.world(b.x,b.z)),null)
  for(const slug of ['side','door']) {
    const entry=place('admin').detail.parts.find(v=>v.slug===slug).start
    close(surface.floor(...entry.walk),ADMIN_BASE+deck)
  }
})

test('四方楼上空可见两个独立天井和五处不同的屋顶轮廓',()=>{
  const m=probe(sifang)
  for(const [x,z] of [[-18,-72],[-23,-66],[16,-68],[3,-71]])assert.equal(m.y(...ADMIN.world(x,z)),undefined)
  for(const [x,z] of [[-18,-52],[-17,-85],[16,-52],[16,-85],[-9,-71]])assert.ok(m.y(...ADMIN.world(x,z))>40)
})

test('四方楼前后门厅相差约一层，台阶和平台可从路面走到门前再返回',()=>{
  const m=probe(p=>sifang(p,relief)),at=(u,v)=>ADMIN.world(u,v)
  const check=(p,q)=>{
    const [x,z]=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(x,q[0]);close(z,q[1])
  }
  for(const [u,v,end,y] of [[-.46,-41,-52.24,30.596],[-.31,-99.4,-89.89,33.684]]){
    const p=at(u,v),q=at(u,end)
    check(p,q);check(q,p)
    close(m.y(...q,y+.82),y)
    close(surface.floor(...q),y)
    assert.equal(surface.floor(...at(u,end+Math.sign(end-v))),null)
  }
  for(let i=0;i<10;i++){
    const p=at(-.46,-46.241-(i+.5)*.3176)
    close(m.y(...p,31.76),surface.floor(...p))
  }
  assert.ok(m.y(...at(-9,-71))>m.y(...at(31,-71))+3.04)
  assert.equal(m.top(...at(18,-70)),Skin.lawn)
  assert.equal(m.top(...at(1,-73)),Skin.paving)
})

test('九一二操场的环道和投掷区均有表面，通往南北两座楼的出口保持畅通',()=>{
  const h=probe(m=>athleticField(m,data)),p=(x,z)=>ADMIN.world(x,z)
  const blocks=courts(data)
  assert.equal(blocks.filter(x=>x.kind==='basketball').length,2)
  assert.equal(blocks.filter(x=>x.kind==='volleyball').length,2)
  assert.equal(blocks.filter(x=>x.kind==='athletics').length,3)
  for(const [x,z] of [[0,140],[-14,75],[14,75]])assert.equal(h.top(...p(x,z)),Skin.court)
  for(const [x,z] of [[0,58],[0,222],[39.5,140],[-39.5,140]])assert.equal(h.top(...p(x,z)),Skin.track)
  for(const c of blocks.filter(x=>x.kind==='basketball')){
    for(const s of [-1,1])assert.equal(surface.floor(...p(c.x,c.z+s*14.768)),null)
  }
  const terrace=probe(retainingWall)
  for(const s of [-1,1]){
    for(const b of [...stair.flights,stair.access])for(let i=0;i<b.count;i++){
      const [x,z]=b.f.world(0,(i+.5)*b.tread),a=p(s*x,z)
      const y=ADMIN_BASE+stair.treadHeight(b,i)
      close(terrace.y(...a),y)
      close(surface.floor(...a),y)
    }
    for(const [x,z] of [[4.025,39.087],[6.744,47.245],[16.61,46.855],[28.63,52.283],[18.641,49.847]]){
      const a=p(s*x,z)
      close(terrace.y(...a),surface.floor(...a))
    }
    for(const [x,z] of [[10.71,38.31],[3.5,44.31],[15.91,39.75],stair.turn]){
      assert.equal(surface.floor(...p(s*x,z)),null)
    }
  }
  const above=ADMIN_BASE+stair.upper,below=ADMIN_BASE+stair.ground
  const under=p(0,44.29)
  close(terrace.y(...p(0,43)),above)
  close(surface.floor(...under,below),below)
  close(terrace.y(...under,20),below)
  assert.ok(terrace.y(...under,19,1,4.4)>22.53)
})

test('开扇窗会在创建几何前拦截参数顺序错误',()=>{
  const m=new Model('deferred')
  assert.throws(()=>casements(m,0,0,0,1.13,2.25,0x74392e,2),RangeError)
  assert.equal(m.index(),0)
})
const mainScience=probe(scienceHall,laboratories())
test('理学院直径二十米的穹顶上开采光口，两翼前后屋顶形制各异',()=>{
  const point=(x,z)=>SCIENCE.world(x,z+science.offset)
  const y=(x,z)=>mainScience.y(...point(x,z))
  const top=(x,z)=>mainScience.top(...point(x,z))
  assert.equal(science.dome,10)
  assert.ok(y(0,2.01)>y(0,0)+1.52)
  close(y(0,2.01)-SCIENCE.base,17.27,.082)
  for(const s of [-1,1])for(const t of [-1,1]){
    assert.equal(top(8.509*s,8.214*t),Skin.skylight)
    assert.equal(top(17.821*s,.251*t),Skin.skylight)
    assert.equal(top(14.379*s,2.543*t),Skin.skylight)
  }
  assert.equal(top(2.32,14.348),Skin.skylight)
  assert.equal(top(0,10.25),Skin.skylight)
  assert.ok(y(0,2.01)<place('science').pin[1])
  for(const s of [-1,1]){
    close(y(s*9.912,0),y(0,s*9.912),.023)
    assert.ok(y(0,s*9.912)>43.9&&y(0,s*10.469)<42)
    assert.equal(top(43*s,4),Skin.roof)
    assert.notEqual(top(43*s,-22),Skin.roof)
    assert.equal(top(43*s,science.rearFront+.768),Skin.roof)
    assert.equal(top(22*s,.686),Skin.roof)
    assert.ok(y(17*s,0)>38.621)
    assert.equal(top(14.429*s,2.513),Skin.skylight)
    assert.ok(y(14*s,9)<31.19)
  }
})

test('理学院半圆楼梯间的窗台高于墙脚，顶光沿圆弧向外降低',()=>{
  const t=probe(stairTurret)
  assert.ok(t.z(.03,1.311)<t.z(.03,2.143))
  assert.ok(t.z(.03,5.574)-t.z(.03,4.181)>.38)
  for(const x of [-.29,.29]){
    let h=t.y(x,.012)
    for(const z of [.691,1.312,2.013]){
      assert.equal(t.top(x,z),Skin.skylight)
      assert.ok(t.y(x,z)<h)
      h=t.y(x,z)
    }
    assert.notEqual(t.top(x,2.699),Skin.skylight)
  }
})

test('下层侧门和五扇窗内凹，排水管在门旁的两扇窗之间',()=>{
  for(const s of [-1,1]){
    const q=probe(m=>lowerWall(m,s))
    const z=x=>q.z(s*x,-1.122)
    assert.ok(z(.462)<-.19)
    for(const x of [1.571,2.701,3.831,4.961,6.091]){
      assert.ok(z(x)<-.19)
      close(z(x+.441),0)
    }
    assert.ok(z(2.121)>.153)
  }
})

test('理学院前排实验楼南墙十二开间，三联高窗后退，墙和两侧走廊不相交',()=>{
  const m=probe(m=>earlyLab(m,1))
  const face=(science.side-science.wall)/2
  for(let i=0;i<12;i++){
    const x=1.209+(i-5.5)*2.128
    assert.ok(m.z(x,3.194)<face-.154)
    assert.ok(m.z(x+.82,3.194)>face-.036)
    assert.ok(m.z(x,7.751)<face-.594)
    assert.ok(m.z(x,8.421)>face-.451) // continuous soffit above the clerestory
  }
  assert.ok(m.z(-12.582,3.194)>=face)
  assert.ok(m.z(15.058,3.194)>=face)
  for(const s of [-1,1])for(const z of [-6.821,7.746]){
    const p=SCIENCE.world(46.111*s,science.offset+z)
    close(surface.floor(...p),SCIENCE.base+stairCourt.high)
    close(mainScience.y(...p,32),surface.floor(...p),.088)
  }
})

test('从北端看台入口到理学院红门，两侧均可绕至红窗背后和短廊前',()=>{
  for(const s of [-1,1]){
    const path=[[0,130],[0,29.593],[18.912,29.593],[18.911,25.964],[7.912,25.964],[0,25.964],
      [0,science.front+science.offset+.514],[0,24.5],[8.792,24.5],[9.11,19.683],[15.231,19.687],
      [15.231,14.624],[25.927,14.526],[61.512,14.601],[61.512,-.252],[21.392,-.252],[20.124,3.672]]
      .map(([x,z])=>SCIENCE.world(x*s,z))
    for(const route of [path,[...path].reverse()]){
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i]
        const q=surface.move(a,b[0]-a[0],b[1]-a[1])
        close(q[0],b[0])
        close(q[1],b[1])
      }
    }
    for(const a of path.slice(1))close(mainScience.y(...a,32),surface.floor(...a),.194)
    for(const [x,z] of [[16,6.534],[22,6.534],[60,6.44],[31,-19],[1,22.431],[42,-1.819]]){
      assert.equal(surface.floor(...SCIENCE.world(x*s,z)),null)
    }
  }
})

test('会堂前是挡墙和两端回梯，沿樱花大道正阶、西侧小径及下层侧门都走在石阶上',()=>{
  const {wall,upper,bottom,high,low}=stairCourt
  const pt=(x,z)=>SCIENCE.world(x,z+science.offset)
  const check=(u,v,end,z,n)=>{
    for(let i=0;i<=n;i++){
      const p=pt(u+(end-u)*i/n,v+(z-v)*i/n)
      const y=surface.floor(...p)
      const t=mainScience.y(...p,y+1.22)
      assert.ok(y!==null&&relief.meshHeight(...p)<t+.008)
      close(y,t,.191)
    }
  }
  assert.equal(surface.floor(...pt(0,wall)),null)
  close(surface.floor(...pt(0,wall-.381)),SCIENCE.base+high)
  close(surface.floor(...pt(0,wall+.385)),SCIENCE.base+low)
  for(const s of [-1,1]){
    check(0,22.736,s*19.012,22.736,10)
    check(s*upper,19.617,s*bottom,19.617,stairCourt.risers)
    check(s*17.773,lowerEntry.z,s*20.24,lowerEntry.z,9)
    check(s*2.017,34.372,s*2.017,24.616,24)
  }
  check(0,34.376,0,24.888,11)
  check(stairCourt.leftPath,34.366,stairCourt.leftPath,24.672,12)
  check(0,56.862,0,47.948,27)
})

test('自动上理学院从九一二北口经樱花大道折向东梯，支持暂停和低帧率',()=>{
  for(const dt of [8,16.7,41,162]){
    const nav=new Navigation(new PerspectiveCamera(51,1.4),relief,surface)
    let time=performance.now()
    nav.toggleWalk(place('science'),false)
    nav.advance(time)
    assert.equal(nav.trailName,scienceWalk.name)
    nav.toggleTrail()
    for(let i=0;i<3010&&nav.autoWalk&&nav.pose.eye.y<28.441;i++)nav.advance(time+=dt)
    assert.ok(nav.autoWalk&&nav.onTrail)
    nav.toggleTrail()
    const stopped=nav.pose.eye.clone()
    nav.advance(time+=1e3)
    assert.ok(!nav.autoWalk&&stopped.equals(nav.pose.eye))
    nav.toggleTrail()
    for(let i=0;i<3690&&nav.autoWalk;i++)nav.advance(time+=dt)
    assert.equal(nav.arrival?.name,'老理学院 · 科学会堂')
    close(nav.pose.eye.y,SCIENCE.base+stairCourt.high+1.69)
    const [x,z]=scienceWalk.pts.at(-1)
    assert.ok(Math.hypot(nav.pose.eye.x-x,nav.pose.eye.z-z)<.06)
  }
})

test('理学院两侧下沉庭院沿上层石栏止步，短廊的采光窗和人行道各占一间',()=>{
  const pt=(x,z)=>SCIENCE.world(x,z+science.offset)
  for(const s of [-1,1]){
    const x=s*42.16,z=labCourt.rail
    assert.equal(surface.floor(...pt(x,z)),null)
    assert.equal(surface.floor(...pt(x,z-1.711)),null)
    close(surface.floor(...pt(x,z+.731)),SCIENCE.base+stairCourt.high)
    const floor=mainScience.y(...pt(x,z-2.135),SCIENCE.base+labCourt.level+.304)
    close(floor,SCIENCE.base+labCourt.level,.024)
    for(const k of [26.114,38.685,50.693,55.766]){
      assert.ok(relief.meshHeight(...pt(s*k,-11.415))<floor)
    }
    assert.equal(surface.floor(...pt(s*21.47,.842)),null)
    close(surface.floor(...pt(s*24.384,.059)),SCIENCE.base+stairCourt.high)
  }
  for(const v of place('science').detail.parts){
    if(v.start)assert.notEqual(surface.floor(...v.start.walk),null,v.slug)
  }
})
test('理学院的北门双跑石阶和西端转角短阶可双向通过',()=>{
  const {half,top,bottom}=northCourt
  const point=(x,z)=>SCIENCE.world(x,z+science.offset)
  const path=(nodes)=>{
    const pts=nodes.map(p=>point(...p))
    for(const route of [pts,[...pts].reverse()]){
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i]
        const p=surface.move(a,b[0]-a[0],b[1]-a[1])
        close(p[0],b[0])
        close(p[1],b[1])
      }
    }
  }
  path([[0,-38.792],[0,-24.63],[11.193,-24.63],[11.193,-16.773]])
  path([[0,22.724],[-19.17,22.724],[-20.11,16.47],[-22.1,14.375],[-60.51,13.29],[-64.63,12.522],
    [-66.24,10.348],[-66.8,7.673],[-61.382,7.804],[-61.36,-6.646],[-23.44,-6.59]])
  assert.equal(surface.floor(...point(half,-31.025)),null)
  const w=westBend
  for(const [x,a,b,n] of [[0,top,bottom,29],[w.x,w.start,w.end,8]]){
    for(let i=0;i<n;i++){
      const p=point(x,a+(b-a)*(i+.489)/n)
      const y=surface.floor(...p),t=mainScience.y(...p,y+.786)
      close(t,y,.181)
      assert.ok(t>relief.meshHeight(...p)-.037)
    }
  }
})

const gymModel=new Model()
songqing(gymModel)
const gym=probe(null,[gymModel])
test('体育馆东门居中，穿过两旁的植草砖可读到单独立在树前的文保碑',()=>{
  const stone=gymModel.labels.find(l=>l.words.includes('（体育馆）'))
  assert.ok(stone?.draw)
  assert.deepEqual(stone.words.split('\n').slice(-3),['中华人民共和国国务院','二〇〇一年六月二十五日公布','湖北省人民政府立'])
  const at=(x,z)=>GYM.world(x,z),[x,z]=at(5.347,21.492)
  close(stone.pos[0],x)
  close(stone.pos[2],z)
  assert.ok(gym.y(...at(5.347,21.426))>hallFloor+1.615)
  assert.equal(surface.floor(x,z),null)
  for(const a of [-7.8,7.8]){
    const p=at(a,21.4)
    assert.equal(gym.top(...p),Skin.grassPaver)
    close(gym.y(...p),surface.floor(...p))
  }
  for(const v of [14.69,18.31,23.62,27.116]){
    const p=at(0,v)
    assert.equal(gym.top(...p),Skin.paving)
    close(gym.y(...p),surface.floor(...p))
  }
  for(const [a,b] of [[[0,27.14],[0,14.53]],[[0,25.16],[5.363,25.16]],[[5.363,25.16],[5.363,22.29]],
    [[-28,.14],[-22.076,.14]],[[28,.14],[21.111,.14]]]){
    const p=at(...a),q=at(...b)
    const s=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(s[0],q[0])
    close(s[1],q[1])
  }
})

test('宋卿体育馆保留三重檐、两处高窗、端墙和西侧的梯间小亭',()=>{
  const at=(x,z)=>GYM.world(x,z)
  const y=(x,z)=>gym.y(...at(x,z))-hallFloor
  const [outer,middle,top]=gymSection.eaves
  const slopes=[outer-.107,12.347,11,middle+.116,middle-.055,9.43,7.7,top+.112,top-.026,6.189,.98]
  for(const s of [-1,1]){
    // The lower course has 166 rolls, the two upper ones have 93.
    // Sample a pan between the rolls and then the raised round tile.
    for(const d of slopes)assert.equal(gym.top(...at(d>middle?.728:.663,s*d)),Skin.roof)
    for(const [d,x,pan] of [[outer-.107,.607,.728],[middle-.055,.78,.663],[top-.026,.78,.663]]){
      const height=y(x,s*d)-y(pan,s*d)
      assert.ok(height>.021&&height<.09)
    }
    assert.ok(y(1.27,s*(top-.025))>y(1.27,s*(top+.113))+.924)
    assert.ok(y(1.27,s*(middle-.081))>y(1.27,s*(middle+.123))+1.276)
    assert.ok(y(s*17.54,7.136)>13.53)
    assert.ok(y(s*17.54,10.041)<10.12)
    assert.ok(y(s*23.426,-9.538)>7.356)
    close(y(s*22.69,12.462),3.523,.041)
    close(y(s*23,.099),0)
    for(const k of [-1,1]){
      const u=k*3.866
      close(y(s*23,gymWall.halfWidth*k),.794,.026)
      close(y(s*gymWall.bridge,gymWall.halfWidth*k),1.232,.026)
      assert.ok(y(s*23,u)<-1.056)
      assert.equal(surface.floor(...at(s*23,u)),null)
      assert.ok(relief.meshHeight(...at(s*23,u))<hallFloor-1.095)
    }
  }
  // The spine steps up a second time at the centre of the hall.
  close(y(.332,.018),15.342,.007)
  for(const s of [-1,1]){
    close(y(s*2.11,0),15.258,.007)
    close(y(s*6.37,0),15.157,.007)
    close(y(s*12.34,0),15.392,.007)
    close(y(s*15.29,0),14.812,.007)
  }
  assert.ok(y(24.229,-17.055)>y(-24.229,-17.055)+3)
})

test('宋卿山墙两侧的兽眼、尖牙、颈下竖槽及大小卷云在同一块浮雕上',()=>{
  for(const side of [-1,1]){
    const face=probe(m=>gableBeast(m,side))
    const depth=(x,y)=>face.z(side*x,y)
    const eye=depth(5.96,9.47)
    assert.ok(eye>.34&&eye>depth(5.84,9.47)+.05&&eye>depth(6.08,9.47)+.05)
    assert.ok(depth(5.47,8.98)>depth(5.38,8.98)+.1)
    assert.ok(depth(5.92,8.73)>depth(5.94,8.73)+.025)
    assert.ok(depth(5.99,8.45)>depth(5.96,8.45)+.022)
    assert.ok(depth(6.08,8.54)>depth(6.17,8.54)+.07)
    for(const [x,y] of [[5.91,8.71],[6.17,8.54],[5.9,9.217],[6.131,9.196]]){
      // From just in front of the low-detail core the next intersection
      // is the carved surface, even near the junction of the scrolls.
      close(face.z(side*x,y,.19,1,1),depth(x,y),.0001)
    }
  }
})

test('宋卿两座短桥可双向过人，南桥末端起两级，北桥上的半开门扇可绕行',()=>{
  const {north,south,bridge,halfWidth}=gymWall
  const {width,pivot,gate,step}=gymDoor
  close(bridge-north,3.29,.059)
  close(halfWidth*2,4.61,.057)
  const at=(x,z)=>GYM.world(x,z)
  for(const s of [-1,1]){
    const near=at(s*(s<0?south+.416:north+.45),.122),far=at(s*(bridge+.677),.122)
    for(const [u,v] of [[near,far],[far,near]]){
      const a=surface.move(u,v[0]-u[0],v[1]-u[1])
      close(a[0],v[0])
      close(a[1],v[1])
    }
  }
  const tip=at(north+gate+width*.25*Math.sin(pivot),width*.25*(Math.cos(pivot)-1))
  assert.equal(surface.floor(...tip),null)
  for(const [x,d] of [[.439,step],[.619,step/2],[.914,0]]){
    const p=at(-south-x,.201)
    close(gym.y(...p,hallFloor+.374),hallFloor+d,.025)
    close(surface.floor(...p),hallFloor+d,.056)
  }
})

test('宋卿西廊六根挑梁由墙内到檐下逐渐变薄，跨中露出楼板底面',()=>{
  const under=(u,v)=>gym.y(...GYM.world(u,-v),hallFloor-1.203,1,1.181)-hallFloor
  for(const s of [-1,1])for(const x of [2.413,7.236,12.061]){
    const a=under(x*s,14.061),b=under(x*s,14.663),c=under(x*s,15.268)
    assert.ok(a<-.718&&b>a+.084&&c>b+.082&&c<-.424)
    close(under((x-1.952)*s,14.621),-.255)
  }
})

test('鲲鹏广场过桥至宋卿北门，沿外梯下到西廊，再由看台通往桂园操场',()=>{
  const field=probe(m=>guiyuan(m,data))
  assert.equal(guiCourts(data).filter(c=>c.basket).length,6)
  assert.equal(guiCourts(data).filter(c=>!c.basket).length,6)
  const at=(x,z)=>GYM.world(x,z)
  const path=[[39,.12],[21.35,.12],[26.23,.12],[26.29,-19.56],[18.38,-19.56],
    [18.38,-26.09],[0,-26.09],[0,-14.63],[0,-30.3],[-18.435,-30.3],[-18.435,-46.19],
    [-27.74,-46.19],[-27.74,-50],[0,-132]].map(a=>at(...a))
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    const q=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(q[0],b[0])
    close(q[1],b[1])
    for(let j=0;j<=40;j++){
      const p=a.map((v,k)=>v+(b[k]-v)*j/40)
      assert.ok(relief.meshHeight(...p)<=surface.floor(...p)+.09)
    }
  }
  close(surface.floor(...path[1]),hallFloor)
  close(surface.floor(...path[7]),forecourt)
  close(surface.floor(...path.at(-1)),pitchFloor)
  for(const u of [19.29,21.741,23,24.939,25.412,25.81]){
    const p=at(u,-19.51)
    close(gym.y(...p),surface.floor(...p),.18)
  }
  for(const p of [at(-18.43,-39.76),at(-23,-46.08),at(22,-46.749)])
    close(field.y(...p),surface.floor(...p),.19)
  for(const p of [at(19.7,0),at(23.7,2.041),at(23,-16.41),at(-7.114,-14.41),at(10.863,-14.508),at(23,15.974)])
    assert.equal(surface.floor(...p),null)
})

test('水塔八面封闭，重檐之间留阁楼，地面到顶高 16.5 米',()=>{
  const tower=probe(mountainTower)
  close(tower.y(TOWER.x,TOWER.z),TOWER_BASE+16.5)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    // Both roofs have an odd number of rolls on each side. The centre
    // line probes the valley between rolls, clear of the round caps.
    const at=r=>TOWER.world(Math.sin(a+.001)*r,Math.cos(a+.001)*r)
    assert.equal(tower.top(...at(6.127)),Skin.roof)
    assert.equal(tower.top(...at(5.305)),Skin.roof)
    assert.equal(tower.top(...at(4.137)),Skin.roof)
    const outer=tower.y(...at(5.305))
    assert.ok(tower.y(...at(4.137))>outer+4.1)
    assert.ok(tower.y(...at(4.137),TOWER_BASE+8.38)>outer+.31)
    assert.equal(surface.floor(...at(4.92)),null)
    close(surface.floor(...at(5.863)),TOWER_BASE,.09)
    const wall=(x,z,y,dir=1)=>tower.y(...TOWER.world(x*Math.cos(a)+z*Math.sin(a),
      z*Math.cos(a)-x*Math.sin(a)),TOWER_BASE+y,dir)-TOWER_BASE
    close(wall(1.002,4.584,3.181),4.817)
    close(wall(.319,3.133,8.612),9.749)
    close(wall(.319,3.133,8.612,-1),8.255)
    if(j===1){
      close(wall(-.12,4.396,1.02),1.985)
      close(wall(-.12,4.396,1.02,-1),.058)
    }
  }
})

test('检修门向外打开，行人沿着门扇绕过锁边，拱门后留有暗部',()=>{
  const [x,z]=TOWER.local(0,0)
  const panel=probe(m=>m.at(0,0,0,-Math.PI/4,()=>m.at(x,-TOWER_BASE,z,-TOWER.yaw,()=>mountainTower(m))))
  close(panel.z(-.32,.481,5.86),5.186,.012)
  close(panel.z(.181,.481,5.86),4.656,.012)
  close(panel.z(-.616,.482,5.86),4.210,.017)
  for(const [a,b] of [hinge,doorTip])assert.equal(surface.floor(...TOWER.world(a,b)),null)
  const [u,v]=doorTip
  assert.equal(surface.floor(...TOWER.world(u+.114,v+.143)),null)
  close(surface.floor(...TOWER.world(u+.336,v+.351)),TOWER_BASE,.092)
})

test('八角亭对窗通透，栅条在起拱处各自散开，长瓦垄到窗下仍然平行',()=>{
  const [x,z]=TOWER.local(0,0)
  const local=probe(m=>m.at(x,-TOWER_BASE,z,-TOWER.yaw,()=>mountainTower(m)))
  for(const s of [-1,1]){
    const z=(u,h)=>local.z(u*s,h,4.411,8.8)
    for(const y of [8.446,9.112,9.661])assert.equal(z(.055,y),undefined)
    close(z(.123,9.112),3.099)
    assert.equal(z(.123,9.783),undefined)
    close(z(.184,9.783),3.101)
    close(z(.454,9.783),3.171)
    close(z(.045,9.37),3.107)
    for(const r of [6.277,5.305,4.673,4.137]){
      const h=u=>local.y(u*s,r,8.38)
      assert.ok(h(.097)>h(0)+.066)
      assert.ok(h(.097)>h(.194)+.066)
    }
  }
  close(local.y(.411,5.305,5.126,1),5.996)
  close(local.y(.411,6.277,5.126,1),6.062)
  assert.ok(local.y(1.518,6.277,5.126,1)>6.22)
})

test('亭檐瓦当压住滴水，两侧各有小圆饰，角脊的方折饰件从脊上凸出',()=>{
  const [x,z]=MEMORIAL.local(0,0)
  const local=probe(m=>m.at(x,-PAVILION_BASE,z,-MEMORIAL.yaw,()=>memorialPavilion(m)))
  for(const s of [-1,1]){
    const drip=local.z(s*.108,4.037,3.4,1)
    close(drip,3.065,.004)
    assert.ok(local.z(s*.218,4.123,3.4,1)>drip+.008)
    const ridge=r=>local.y(s*r*.5,r*Math.sqrt(3)/2)
    close(ridge(2.325),5.223)
    assert.ok(ridge(2.325)>ridge(2.51)+.24)
  }
  const m=new Model('deferred')
  memorialPavilion(m)
  const [,fine]=m.chunks(new MeshBasicMaterial(),'六一纪念亭',580,72,true)
  fine.load()
  const {surface:s}=fine.mesh.geometry.attributes
  let leaf=0,seal=0
  for(let i=0;i<s.count;i++){
    if(s.getZ(i)!==Skin.tileEnd||s.getY(i)!==0)continue
    if(s.getX(i)===-3)leaf++
    if(s.getX(i)===-6)seal++
  }
  assert.equal(leaf,6*(15+2))
  assert.equal(seal,6*16)
})

test('纪念亭弯靠背与座板下方的铁杆分两种间距，碑脚有浅色石台与两层收进',()=>{
  const [x,z]=MEMORIAL.local(0,0)
  const p=probe(m=>m.at(x,-PAVILION_BASE,z,-MEMORIAL.yaw,()=>memorialPavilion(m)))
  const back=(x,y)=>p.z(x,y,-1.63,.55)
  for(const [n,width,y] of [[14,1.569,1.155],[20,1.548,.72]]){
    const d=width/(n-1)
    for(let i=0;i<n;i++){
      const u=width/2-i*d
      assert.ok(back(u,y)<-1.95)
      if(i)assert.equal(back(u+d/2,y),undefined)
    }
  }
  const u=1.569/26
  assert.ok(back(u,.947)-back(u,1.155)>.063)
  close(p.z(.02,.615,1),.394)
  close(p.z(.02,.737,1),.338)
  close(p.z(.02,.838,1),.294)
  close(p.z(.247,.908,1),.257)
  close(p.z(.17,1.714,1),.116)
})

test('纪念亭北侧石阶可上，绕碑一周再向外走，五面座椅不可穿过',()=>{
  const model=probe(memorialPavilion)
  const point=(u,v)=>MEMORIAL.world(u,v)
  close(model.y(...point(0,0)),PAVILION_BASE+7)
  close(model.y(...point(0,0),PAVILION_BASE+3),PAVILION_BASE+2.147)
  assert.equal(surface.floor(...point(0,0)),null)
  const at=(a,r)=>point(Math.sin(a)*r,Math.cos(a)*r)
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,p=at(a,1.92)
    assert.equal(model.top(...at(a+.035,2.978)),Skin.roof)
    if(j) {
      assert.equal(surface.floor(...p),null)
      close(model.y(...p,PAVILION_BASE+2),PAVILION_BASE+.912,.014)
    }
    assert.equal(surface.floor(...at(a+Math.PI/6,2.23)),null)
  }
  const path=[point(0,13.21),point(0,3.455),point(0,2.921),point(0,2.419),point(0,2.165),
    ...Array.from({length:37},(_,i)=>at(i*Math.PI/18,1.29)),point(0,10.6)]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    const end=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(end[0],b[0])
    close(end[1],b[1])
    close(model.y(...b,PAVILION_BASE+1.631),surface.floor(...b),.066)
  }
})

test('十八栋按楼号建模，保留 1、12 栋。两端露台无盖，三间敞廊有整坡红瓦',()=>{
  const homes=[...residences()]
  assert.deepEqual(villas.map(h=>h.no),[1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,20,21])
  assert.equal(homes.length,villas.length)
  for(const [i,h] of villas.entries()){
    const outline=data.buildings.find(([id])=>id===h.key)[2]
    const [a,b]=[0,1].map(k=>outline.reduce((t,p)=>t+p[k]/outline.length,0))
    close(a,h.x,.1)
    close(b,h.z,.1)
    const view=probe(null,[homes[i]])
    const y=view.y(...h.world(.343,-1.752))
    assert.ok(y>h.base+7&&y<h.base+15,h.no+' ridge')
    for(const u of h.no===18?[-3.739,-.556,3.491]:h.porches){
      const p=h.world(u,h.d/2-1.38)
      const ceiling=view.y(...p,h.base+1.7,1)
      if(h.no===4||h.no===6){
        // Distinguish the frosted lens and bezel from the bare soffit.
        close(ceiling-h.base,2.835,.003)
        close(view.y(...h.world(u,4.35),h.base+1.7,1)-h.base,2.858,.003)
        close(view.y(...h.world(u,4.59),h.base+1.7,1)-h.base,2.889,.003)
      }
      else if(h.no===14)close(ceiling-h.base,2.721)
      else if(h.no===17)close(ceiling-h.base,2.707)
      else if(h.no===18)close(ceiling-h.base,2.485)
      else if(h.no===19){
        // The original ray clips the rim of a ceiling light. Check
        // the rim, the lower finial and the bare slab independently.
        close(ceiling-h.base,2.693,.006)
        const above=(x,z)=>view.y(...h.world(x,z),h.base+1.7,1)-h.base
        close(above(u-Math.sign(u)*.038,4.907),2.569,.004)
        close(above(u,5.261),2.72,.004)
      }
      else assert.ok(ceiling>h.base+2.87&&ceiling<h.base+3.19,h.no+' headroom')
      assert.notEqual(surface.floor(...p),null,h.no+' accessible')
      if([8,12,19].includes(h.no)){
        close(view.y(...p)-h.base,h.no===19?6.113:6.25,.013)
        assert.equal(view.y(...p,h.base+8,1),undefined)
      }else{
        const tile=h.form==='gables'||[11,13,14,17,18].includes(h.no)?Skin.pressedTile:Skin.roof
        assert.equal(view.top(...h.world(h.no===18?u:u-.542,h.d/2-1.38)),tile,String(h.no))
      }
    }
  }
})

test('第 18 栋南廊三拱与变截面砖柱，西门压顶让开门洞，烟囱分四管',()=>{
  const south=probe(m=>eighteenth(m,0x985741))
  const west=probe(m=>m.at(0,0,0,Math.PI/2,()=>eighteenth(m,0x985741)))
  for(const x of [-3.739,-.557,3.491]){
    close(south.y(x,7.037,1.56,1),2.411)
    close(south.y(x,6.188,1.56),.282)
  }
  close(south.z(1.939,1.14),7.263)
  close(south.z(1.939,4.08),4.891)
  close(south.z(1.143,5.74),7.263)
  close(south.z(.348,1.686),4.823)
  for(const z of [-.53,-1.045]){
    // From the upper terrace the sightline reaches the door. The
    // handrail now runs north of the steps, parallel to this ray.
    close(west.z(z,3.729,7.04),5.412)
    close(west.z(z,3.729),5.412)
    close(west.z(z,5.261),5.294)
  }
  close(west.z(flight18.north-.104,3.396,7.91),-flight18.head+.022,.005)
  close(west.z(1.173,3.729),6.031)
  close(west.z(2.871,4.017),5.642)
  for(const z of [-.4255,-.0665,.2925,.6515])close(south.y(-5.468,z),12.493)
  for(const z of [-.246,.113,.472])close(south.y(-5.468,z),11.839)
})

test('第 18 栋西梯朝东上山，十五级紧贴毛石墙，侧门与上院都能来回走通',()=>{
  const m=probe(b=>eighteenth(b,0x985741)),h=villas.find(v=>v.no===18)
  const {foot,head,north,south,level}=flight18,z=(north+south)/2
  const points=[[-14.528,z],[foot-.34,z],[head+.741,z],[head+.741,-1.092],[-6.183,-1.092],
    [head+.741,-1.092],[-13.525,-1.092],[-17.781,-5.273],[-19.789,-5.273]]
  for(let i=1;i<points.length;i++)for(const dir of [1,-1]){
    const [a,b]=points.slice(i-1,i+1).map(p=>h.world(...p))
    const [start,end]=dir===1?[a,b]:[b,a]
    const p=surface.move(start,end[0]-start[0],end[1]-start[1])
    close(Math.hypot(p[0]-end[0],p[1]-end[1]),0)
  }
  for(let i=0;i<15;i++)for(const t of [.16,.5,.85]){
    const x=foot+tread18*(i+t),y=treadHeight(i+1)
    close(surface.floor(...h.world(x,z)),h.base+y,.003)
    close(m.y(x,z,3.31),y,.003)
    if(i===14)continue
    for(const v of [north-.071,south-.036])assert.equal(surface.floor(...h.world(x,v)),null)
    close(m.y(x,north-.56,3.292),level)
  }
  for(const [x,v] of points.slice(2,-1))close(surface.floor(...h.world(x,v)),h.base+level)
})

test('第 16、17 栋西梯可上平台，第 16 栋后院通到附房和石桌',()=>{
  const models=[...residences()]
  for(const s of upperStairs){
    const h=s.house,house=probe(null,[models[villas.indexOf(h)]])
    const traverse=(route,level)=>{
      let p=h.world(...route[0])
      for(const [x,z] of route.slice(1)){
        const q=h.world(x,z)
        p=surface.move(p,q[0]-p[0],q[1]-p[1])
        close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
        close(surface.floor(...p),h.base+level)
        close(house.y(...p,h.base+level+.338),h.base+level)
        assert.ok((house.y(...p,h.base+level+.472,1)??Infinity)>h.base+level+2.28)
      }
    }
    const z=(s.stop+s.back)/2
    const turn=[-h.w/2-.59,z]
    traverse([[s.x,s.front+.8],[s.x,z],turn],s.level)
    if(h.no===17)traverse([turn,[-h.w/2-.59,-2.334]],s.level)
    for(let i=0;i<17;i++)for(const t of [.15,.5,.85]){
      const p=h.world(s.x,s.stop+(s.front-s.stop)*(i+t)/17)
      close(surface.floor(...p),house.y(...p,h.base+3.431))
    }
    for(const side of [-1,1])assert.equal(surface.floor(...h.world(s.x+side*(s.w/2-.049),(s.front+s.stop)/2)),null)
    if(h.no===16){
      traverse([turn,[-5.585,-1.483]],2.598)
      traverse([turn,[-4.727,-5.32]],1.988)
      traverse([[-4.727,-5.32],[-4.727,-8.004],[-2.057,-8.004]],2.963)
      traverse([[5.765,4.176],[5.765,-5.611]],1.988)
      traverse([[5.765,-5.611],[9.836,-5.611],[13.236,-5.611],[14.024,1.759]],table16.level)
      assert.equal(surface.floor(...h.world(table16.x,table16.z)),null)
      const r=table16.radius*Math.SQRT1_2
      for(const u of [r,-r])for(const v of [r,-r])assert.equal(surface.floor(...h.world(table16.x+u,table16.z+v)),null)
    }
  }
})

test('一至三栋的前后门廊可从台阶步入，门框与栏杆仍是实体',()=>{
  const homes=[...residences()]
  for(const {no,level,path,routes,barriers} of [
    {no:1,level:.588,path:.093,
      routes:[[2.48,7.95,2.48,2.88],[-5.597,5.61,-5.597,1.42],
        [-8.271,6.735,-8.271,1.42],[-10.482,6,-10.482,2.611],[-5.614,1.42,-8.16,1.42,.588]],
      barriers:[[.792,5.13],[3.757,5.253],[-10.705,2.229],[-6.929,2.145],[4.847,5.377]]},
    {no:2,level:.587,path:.089,
      routes:[[7.141,7,7.141,3.036],[-12.338,2.779,-7.112,2.779],
        [-11.013,4.831,-11.013,-1.712],[11.031,5.561,11.031,-1.663]],
      barriers:[[8.26,3.883],[-8.54,3.9],[10.133,2.814],[3.226,4.612]]},
    {no:3,level:.573,path:.093,
      routes:[[2.054,7.55,2.054,2.584],[-5.826,6.549,-5.826,1.06],[-6.741,7.251,-6.741,1.09],
        [1.582,2.645,2.41,2.645,.573]],
      barriers:[[.81,5.067],[3.408,5.19],[-8.458,1.696],[-7.627,3.417],[1.09,5.8]]},
  ]){
    const v=villas.find(v=>v.no===no),house=probe(null,[homes[villas.indexOf(v)]])
    // Approach from grade, then walk across each shared landing.
    for(const [x,z,u,w,from=path] of routes){
      const p=v.world(x,z),q=v.world(u,w)
      for(const [a,b] of [[p,q],[q,p]]){
        const r=surface.move(a,b[0]-a[0],b[1]-a[1])
        close(Math.hypot(b[0]-r[0],b[1]-r[1]),0)
        close(surface.floor(...r),v.base+(b===q?level:from))
        close(house.y(...r,v.base+1.864),surface.floor(...r))
      }
    }
    for(const p of barriers)assert.equal(surface.floor(...v.world(...p)),null)
  }
})

test('第 8 栋正门拱心偏右，前院石阶与西侧半圆气窗下的台阶都能走通',()=>{
  const home=villas.find(v=>v.no===8)
  const m=[...residences()][villas.indexOf(home)],house=probe(null,[m])
  assert.ok(m.labels.some(l=>l.words.replaceAll('\n','').includes('中国企业家研究中心')))
  const numbers=m.labels.filter(l=>l.words==='8').map(l=>home.local(l.pos[0],l.pos[2])[1]).sort((a,b)=>a-b)
  assert.equal(numbers.length,2)
  close(numbers[0],-6.245)
  close(numbers[1],6.245)
  close(house.y(...home.world(1.789,5.72),home.base+1.16,1)-home.base,2.436)
  assert.equal(surface.floor(...home.world(-.031,5.72)),null)
  const walk=(points,last)=>{
    let p=home.world(...points[0])
    for(const v of points.slice(1)){
      const q=home.world(...v)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(p[0]-q[0],p[1]-q[1]),0)
      const y=surface.floor(...p)
      close(house.y(...q,y+.31),y)
    }
    close(surface.floor(...p),home.base+last)
  }
  walk([[-7.376,-9.314],...Array.from({length:8},(_,i)=>[-7.376,-8.092+.341*i]),
    [-7.376,-4.356],[-7.376,-2.135],[-4.66,-2.135]],3.081)
  walk([[-3.213,12.648],...Array.from({length:10},(_,i)=>[-3.213,11.356-.2856*i]),
    [-3.213,7.063],[1.789,7.063],[1.789,5.516],[1.789,4.293]],.128)
  for(const u of [-8.384,-6.403])assert.equal(surface.floor(...home.world(u,-6.39)),null)
  for(const z of [-3.106,-1.147])assert.equal(surface.floor(...home.world(-5.22,z)),null)
  for(const x of [-4.812,1.837])assert.equal(surface.floor(...home.world(x,8.575)),null)
})

test('国学院匾在两拱之间，步行走左侧廊下，住宅近景有各自落脚点',()=>{
  const home=villas.find(v=>v.no===6)
  const m=[...residences()][villas.indexOf(home)]
  const sign=m.labels.find(l=>l.words==='院學國')
  assert.ok(sign)
  close(home.local(sign.pos[0],sign.pos[2])[0],0)
  const d=doors.guoxue, [x,z]=place('guoxue').walk
  const goal=d.world(0,1.139)
  const pos=surface.move([x,z],goal[0]-x,goal[1]-z)
  close(Math.hypot(pos[0]-goal[0],pos[1]-goal[1]),0)
  for(const x of home.porches)for(const s of [-1,1])
    assert.equal(surface.floor(...home.world(x+s*1.904,home.d/2-.43)),null)
  for(const {view:{walk}} of villaWalks)assert.notEqual(surface.floor(...walk),null)
})

test('半山庐的三段凸楼夹着内阳台，标本楼三道门上的回纹石栏独立于楼身',()=>{
  const build=(fn,site)=>{
    const m=new Model()
    fn({m,site,data})
    return {model:probe(null,[m]),words:m.labels.map(l=>l.words)}
  }
  const a=build(banshan,doors.banshan.site)
  for(const x of [-10.514,0,10.514]){
    const lip=bs.front+(x?bs.advance:0)+.536
    close(a.model.y(x,lip-.902),7.708)
    assert.equal(a.model.top(x,lip-.902),Skin.pressedTile)
  }
  for(const x of [-5.305,4.967]){
    assert.equal(a.model.y(x,4.89),undefined)
    close(a.model.y(x,bs.front-bs.recess+.152,6.42),4.852)
    assert.equal(a.model.y(x,1.786,6.42),undefined)
    assert.equal(a.model.y(x,2.584,6.42),undefined)
  }
  for(const s of [-1,1]){
    close(a.model.y(s*10.631,5.239,2.45),.527)
    close(a.model.z(s*10.584,.266,9),5.387,.003)
    close(a.model.z(s*10.871,.266,9),5.377,.003)
    for(const x of [9.67,9.959])close(a.model.y(s*x,.867),10.387)
    close(a.model.y(s*9.814,.867),10.139)
    close(a.model.y(s*2.397,.364),10.147)
    assert.equal(a.model.y(s*1.759,5.239,2.45),undefined)
  }
  assert.ok(a.words.some(l=>l.replaceAll('\n','').includes('科技与产业学院')))
  // The three black characters are now separate metal reliefs. There
  // is a gap between them, in front of the stone, above the flat soffit.
  const sign=bs.front+bs.porch+.092
  for(const x of [-.741,0,.831])assert.ok(a.model.y(x,sign,4.793)>4.08)
  close(a.model.y(.407,sign,4.793),3.845)
  close(a.model.z(.681,4.051,7),sign+.032)
  const door=doors.banshan
  for(let i=0;i<3;i++){
    const v=door.front-(i+.5)*door.run/3
    const h=.087+door.rise*(i+1)/3
    close(a.model.y(0,door.localFrame.z+v,1.7),h)
    close(surface.floor(...door.world(0,v)),door.base+h)
    for(const x of [-1.117,1.117])assert.equal(surface.floor(...door.world(x,v)),null)
  }
  const b=build(specimen,doors.specimen.site)
  assert.equal(b.words.filter(l=>l.length===1).join(''),'邊海院')
  for(const x of [.227-2.86,.227,.227+2.86]){
    close(b.model.y(x,11.3,2),.921)
    close(b.model.y(x,11.3),6.546)
    assert.ok(b.model.y(x,13.183)>7.309)
    assert.ok(b.model.y(x,7.8)>22.1)
    close(b.model.y(x,3),21.032)
    assert.equal(b.model.top(x,3),Skin.membrane)
  }
  // Four pierced panels. The square head over 海 is slightly lower
  // than the two stacks of round mouldings either side.
  for(let j=-2;j<=2;j++)close(b.model.y(.227+j*2.3195,13.183),j?7.982:7.899)
  for(const u of [-2.86,0,2.86,-4.812]){
    const d=doors.specimen,f=z=>d.world(u,z)
    for(let i=0;i<5;i++){
      const v=d.front-(i+.493)*d.run/5
      const h=.087+d.rise*(u< -4?i+.493:i+1)/5
      close(b.model.y(.227+u,9.65+v,1.72),h,.004)
      close(surface.floor(...f(v)),d.base+h,.004)
    }
    const p=f(7.39),q=f(u< -4?2.495:1.188)
    const end=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(Math.hypot(end[0]-q[0],end[1]-q[1]),0)
  }
  const at=(u,v)=>surface.floor(...doors.specimen.world(u,v))
  for(const x of [-1.43,1.43])assert.equal(at(x,1.213),null)
  for(const x of [-6,5.52])assert.equal(at(x,3.819),null)
  assert.equal(b.model.y(-2.91,-16.193),undefined)
  // From the west, the stair roof breaks the skyline next to the tiled hip.
  close(b.model.y(1.467,-8.666),26.013)
  assert.equal(b.model.top(1.467,-8.666),Skin.membrane)
  assert.ok(b.model.y(-2.93,-7.565)>25.91)
  assert.equal(b.model.y(-3.191,-7.565),undefined)
  for(const x of [-27.016,27.387]){
    for(const i of [1,2,3]){
      const h=.992+4.931*i
      close(b.model.y(x,1.99,h+.28),h+.03)
      assert.equal(b.model.y(x,4.327,h+.28),undefined)
    }
  }
})

test('半山庐可经尽端路走到校友之家门口，四级石阶与花池分开，玻璃房退居后翼',()=>{
  const h=probe(alumniHouse),a=alumniEntry,f=(u,v)=>alumni.world(u,v)
  const d=doors.banshan
  let p=d.world(d.startX,d.distance)
  for(const goal of [f(17.1,7),f(6.5,6.2),f(.2,6),f(.2,.631)]){
    p=surface.move(p,goal[0]-p[0],goal[1]-p[1])
    close(Math.hypot(p[0]-goal[0],p[1]-goal[1]),0)
  }
  for(let i=0;i<a.steps;i++){
    const q=f(.1,a.edge-a.run*(i+.482)/a.steps)
    close(surface.floor(...q),alumni.base+a.level+a.rise*(1+i)/a.steps)
    close(h.y(...q,alumni.base+1.73),surface.floor(...q))
  }
  assert.equal(surface.floor(...f(2.61,1.211)),null)
  assert.equal(surface.floor(...f(.1,-2.343)),null)
  close(h.y(...f(1.2,-6.378)),alumni.base+9.911)
  assert.equal(h.top(...f(-4.13,-26.335)),Skin.sheet)
  // The stepped gallery is wider than the low range behind it.
  close(h.y(...f(6.391,-21.38)),alumni.base+5.25)
  assert.equal(h.y(...f(7.97,-21.38)),undefined)
  assert.equal(h.y(...f(6.391,-27.38)),undefined)
  assert.equal(h.top(...f(7.03,-10.34)),Skin.membrane)
  const awning=x=>h.y(...f(x,-10.34))
  assert.ok(awning(7.481)>awning(7.857)&&awning(7.857)>awning(8.1))
  close(awning(8.1),alumni.base+5.109)
  assert.equal(surface.floor(...f(9.14,-11.82)),null)
  assert.ok(surface.floor(...f(10.83,-17.18))<alumni.base-1.145)
  let prev=alumni.base
  for(let j=0;j<=46;j++){
    const q=f(13.42-j*.067,-j*.466)
    const y=surface.floor(...q)
    assert.ok(y!==null&&Math.abs(y-prev)<.256)
    prev=y
  }
})

test('蝶楼两座门楼的卷草下方都有朝外石面，扇窗横档和玻璃退在拱口后面',()=>{
  for(const east of [false,true]){
    const m=new Model()
    butterflyArch(m,east)
    const solids=m.chunks(new MeshBasicMaterial(),'拱圈').map(p=>p.mesh)
    const ray=new Raycaster()
    const front=(x,y)=>{
      ray.ray.origin.set(x,y,1)
      ray.ray.direction.set(0,0,-1)
      return ray.intersectObjects(solids,false)[0]
    }
    for(const s of [-1,1]){
      // The widest triangles in the spandrel have opposite winding
      // across the centre line, and must be visible from the street.
      const q=front(s*2.104,8.118)
      assert.ok(q&&q.face.normal.z>.92)
      assert.ok(q.point.z>.029&&q.point.z<.063)
      const pane=front(s*.274,8.339)
      close(pane.point.z,-.183,.002)
      const y=east?8.835:9.038
      assert.ok(front(s*.31,y).point.z>-.124)
      close(front(s*.31,y+.133).point.z,-.183,.002)
    }
    const upper=front(1.96,10.677)
    assert.equal(upper.object.geometry.attributes.surface.getZ(upper.face.a),Skin.scoredStone)
    // A leaf stands proud of the arch. Both facing slopes of the new
    // bevel must survive mirroring the winding at the opposite end.
    for(const s of [-1,1]){
      const normals=[]
      for(let i=0;i<84;i++){
        const hit=front(s*(1.614+i*.01),8.411)
        if(hit?.point.z>.085&&hit.point.z<.103)normals.push(hit.face.normal.x)
      }
      assert.ok(normals.some(x=>x>.3)&&normals.some(x=>x<-.3))
    }
    const band=front(0,9.508)
    assert.ok(band.face.normal.y<-.5)
  }
})

test('湖滨一舍有两处高于平屋面的拱窗，沿宽石阶经两门之间的步道可绕至西侧斜坡',()=>{
  const h=probe(butterfly),[w,e]=doorways
  const at=(door,x,z)=>tuan.world(...door.world(x,z))
  for(const d of doorways){
    // The west door has a flat parapet. The short east pediment rises
    // above two horizontal shoulders on the central part of the porch.
    close(h.y(...at(d,0,-.541)),walkLevel+(d===w?11.309:13.535),.005)
    close(h.y(...at(d,2.097,-.488)),walkLevel+(d===w?11.309:12.94),.006)
    assert.equal(surface.floor(...at(d,0,-.65)),null)
    close(h.y(...at(d,0,.424)),threshold)
    for(let i=0;i<4;i++){
      const p=at(d,0,sillEnd+(i+.5)*(stairEnd-sillEnd)/4)
      close(h.y(...p,walkLevel+1),threshold-(threshold-walkLevel)*i/4)
      close(h.y(...p,walkLevel+1),surface.floor(...p),.079)
    }
  }
  assert.ok(h.y(...at(e,0,-.544))>h.y(...at(w,0,-.544))+1.65)
  close(h.y(...tuan.world(0,-3)),walkLevel+10.658)
  for(const [x,z] of [...tuanTrees,...tuanPalms])assert.equal(surface.floor(...tuan.world(x,z)),null)
  assert.equal(surface.floor(...at(e,-1.036,.224)),null)
  assert.equal(h.y(...tuan.world(0,-9.4)),undefined)
  for(const x of [-10,-6,-2,2])assert.equal(surface.floor(...tuan.world(x,3.06)),null)
  close(surface.floor(...tuan.world(10,3.06)),walkLevel)
  for(const i of [5,9]){
    const [x,z]=terraceEdge[i],[u,v]=terraceEdge[i+1]
    assert.equal(surface.floor(...tuan.world((x+u)/2,(z+v)/2)),null)
  }
  // Test the centre and both edges of every tread, including the
  // chamfered ends. No lateral escape through the retaining walls.
  assert.equal(wideSteps,13)
  for(const fraction of [-.81,0,.81]){
    let q=at(e,fraction*stairWidth(1),stepToe+.34)
    for(let i=wideSteps-1;i>=0;i--){
      const t=(i+.5)/wideSteps
      const x=fraction*stairWidth(t),p=at(e,x,stairFront(x,t))
      close(h.y(...p),walkLevel+(lane-walkLevel)*i/wideSteps,.017)
      close(h.y(...p),surface.floor(...p),.09)
      q=surface.move(q,p[0]-q[0],p[1]-q[1])
      close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
    }
  }
  for(const s of [-1,1]){
    for(const t of [.025,.34,.711,.96]){
      const x=s*(railEnd+(bottomRail-railEnd)*t),z=wallDepth+t*(wallToe-wallDepth)
      assert.equal(surface.floor(...at(e,x,z)),null)
      assert.ok(h.y(...at(e,x+s*.096,z-.027))>walkLevel+.88)
    }
    close(h.y(...at(e,0,stepToe-.141)),lane+.141,.01)
    assert.ok(h.y(...at(e,s*3.294,stepToe-.141))===undefined)
  }
  const route=[place('butterfly').walk,at(e,0,.34),at(e,0,2.1),at(e,-2,2),tuan.world(16.38,1.915),
    tuan.world(-15,1.915),at(w,0,2.15),at(w,0,.3),at(w,0,2.17),at(w,-3.1,2.174),at(w,-5,1.95),
    at(w,-9,.671),at(w,-13.14,-.51),at(w,-15,-.81)]
  for(const path of [route,route.slice().reverse()]){
    let a=path[0]
    for(const b of path.slice(1)){
      a=surface.move(a,b[0]-a[0],b[1]-a[1])
      close(Math.hypot(a[0]-b[0],a[1]-b[1]),0)
      if(b!==route[0]&&b!==route.at(-1))close(h.y(...a,17.815),surface.floor(...a),.097)
    }
  }
  // There is a rail across the western landing. Only the east one
  // continues as a flight at right angles to the door.
  const [x,z]=at(w,0,2.174),goal=at(w,0,9)
  const stop=surface.move([x,z],goal[0]-x,goal[1]-z)
  close(surface.floor(...stop),walkLevel)
  assert.ok(w.local(...tuan.local(...stop))[1]<3.54)
  for(const v of place('butterfly').detail.parts){
    if(v.start)assert.notEqual(surface.floor(...v.start.walk),null,v.slug)
  }
})

test('2013 年牌坊有四柱三间，前后筒瓦和夹杆石各自伸出门楣与柱身',()=>{
  const h=probe(gate),[u,v]=gatePiers
  for(const s of [-1,1]){
    close(h.y(...GATE.world(s*u,0)),3.111+8.181)
    close(h.y(...GATE.world(s*v,0)),3.111+7.696)
    for(const t of [-1,1]){
      assert.ok(h.y(...GATE.world(s*u,t*1.38))>3.3)
      assert.equal(surface.floor(...GATE.world(s*u,t*1.38)),null)
      assert.ok(h.y(...GATE.world((u+v)*.5*s,.633*t))>8.45)
      assert.ok(h.y(...GATE.world(.152,.622*t))>9.035)
      assert.equal(h.y(...GATE.world(.152,.735*t)),undefined)
    }
  }
  close(h.y(...GATE.world(0,0),3.953,1),3.111+4.354-.029)
  close(h.y(...GATE.world((u+v)*.5,0),3.953,1),3.111+3.877-.029)
  for(const d of gatePiers)for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*d
    // A flat shoulder, a circular drum with a low projecting border,
    // then the stepped stone foot. The lights lie beyond the toe.
    close(h.y(...GATE.world(x,.472*t)),3.111+1.58)
    close(h.y(...GATE.world(x+.152,1.013*t)),3.111+.594+.397,.036)
    assert.ok(h.y(...GATE.world(x,1.681*t))>3.169)
    assert.equal(surface.floor(...GATE.world(x,1.64*t)),null)
    assert.equal(h.y(...GATE.world(x,1.761*t)),undefined)
    for(const dir of [-1,1]){
      const p=GATE.world(x+dir*.461,2.389*t)
      close(h.y(...p),3.144)
      assert.ok(Number.isFinite(surface.floor(...p)))
    }
  }
  const view=place('gate').detail
  const back=view.parts.find(p=>p.slug==='seal')
  assert.ok(GATE.local(view.eye[0],view.eye[2])[1]>0)
  assert.ok(GATE.local(back.eye[0],back.eye[2])[1]<0)
})

test('校门两面各有一组中檐和两组次檐，瓦当与滴水交错收头',()=>{
  const m=new Model('deferred')
  gate(m)
  const bands=[[[],[],[]],[[],[],[]]]
  for(const chunk of m.chunks(new MeshBasicMaterial(),'校门',820,109,true)){
    chunk.load?.()
    const {position:p,surface:s}=chunk.mesh.geometry.attributes
    for(let i=0;i<s.count;i++){
      if(s.getZ(i)!==Skin.tileEnd||s.getY(i)!==0||s.getX(i)!==0)continue
      const [x,z]=GATE.local(p.getX(i),p.getZ(i))
      bands[Number(z>0)][x< -gatePiers[0]?0:x>gatePiers[0]?2:1].push(x)
    }
  }
  for(const face of bands){
    assert.deepEqual(face.map(b=>b.length),[11,26,11])
    for(const row of face){
      row.sort((a,b)=>a-b)
      for(let k=1;k<row.length;k++)close(row[k]-row[k-1],.286)
    }
  }
})

test('牌楼椽头对准瓦当且滴水略退，鼓边、花心和承托石逐层出挑',()=>{
  const h=probe(gate)
  for(const s of [-1,1]){
    const under=(x,z)=>h.y(...GATE.world(x,s*z),7,1)-3.111
    close(under(.143,.61),5.604)
    close(under(.286,.61),5.675)
    close(under(.143,.679),5.757)
    assert.equal(h.y(...GATE.world(.286,s*.679),7,1),undefined)
    assert.ok(under(.286,.654)<under(.143,.654)-.026)
    for(const d of gatePiers){
      const near=dx=>h.y(...GATE.world(d+dx,1.014*s))
      close(near(.153),3.111+.594+.397)
      close(near(.19),3.111+.594+.161)
      close(near(.2),3.111+.594+.027)
      assert.equal(near(.21),undefined)
    }
  }
})

function checkEntry(id,site,h,u,front,run,count,route,level=site.base+1.5){
  const points=[place(id).walk,...route.map(p=>site.world(...p))]
  let p=points[0]
  for(const q of [...points,...points.reverse()]){
    p=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(Math.hypot(p[0]-q[0],p[1]-q[1]),0)
  }
  const treads=[]
  for(let i=0;i<count;i++){
    const q=site.world(u,front+(i+.5)*run/count)
    const y=h.y(...q,level)
    assert.ok(Number.isFinite(y)&&surface.floor(...q)!==null)
    close(surface.floor(...q),y,.102)
    if(i)assert.ok(y<treads.at(-1)-.093)
    treads.push(y)
  }
}

test('李达故居两间配房、前廊和两处内院分开，可从院门沿十一道石阶走上主屋平台',()=>{
  const model=new Model()
  lidaHouse(model)
  const h=probe(null,[model]),pt=(u,v)=>lida.world(u,v)
  for(const p of [[-.1,7.919],[1.19,-1.572],[-5.98,-7.776],[guardX+.427,3.9],[gateX+.986,1.593]])
    assert.equal(h.top(...pt(...p)),Skin.pressedTile)
  for(const p of [[-4.1,-2.18],[5.32,-1.78],[guardX+3.936,-1.68],[gateX-2.193,4.416]])
    assert.ok(h.y(...pt(...p))<lida.base+.112)
  const west=gardenStairs[0]
  checkEntry('lida',lida,h,west,yardEdge,yardRun,yardSteps,[[west,24.91],[west,8.693]])
  checkEntry('lida',lida,h,porch,porchTop,porchRun,3,[[west,16],[west,8.681],[porch,8.681],
    [porch,6.227],[-7.362,6.428]])
  for(const [u,v] of [[-6.245,7.164],[1.01,8.671],[-4.339,5.555],[-16.45,6.85],[-12.57,1.52],[-2,13.24]])
    assert.equal(surface.floor(...pt(u,v)),null)
  for(const [u,v] of [[porch,6.534],[-6.81,6.315],[guardX,4.234],[guardX,2.853],[gateX+1.657,1.63]]){
    const a=pt(u,v)
    close(surface.floor(...a),h.y(...a,lida.base+1.15))
  }
  assert.ok(model.labels.some(t=>t.words.includes('校史馆分馆')&&t.draw))
  assert.ok(model.labels.some(t=>t.words==='李 达'&&t.draw))
  assert.ok(model.labels.some(t=>t.words.includes('2023年5月29日')&&t.draw))
})

test('李达故居的石窗台、内嵌木窗、门房圆窗和两道门洞有独立进深',()=>{
  // Put the house back into its own frame. The probes face normal to the
  // front elevation and do not depend on camera framing.
  const [x,z]=lida.local(0,0)
  const h=probe(m=>m.at(x,-lida.base,z,-lida.yaw,()=>lidaHouse(m)))
  close(h.z(.234,2.443,9),8.456)
  close(h.z(.411,1.473,9),8.757)
  close(h.z(.426,4.919,9),8.528)
  close(h.z(.781,4.921,9),8.614)
  close(h.z(gateX,4.483,2),1.515)
  close(h.z(gateX+.306,4.483,2),1.791)
  close(h.z(-2.866,3.41,6),5.248)
  close(h.z(-2.871,2.624,5),4.264)
  close(h.z(-2.82,2.227,5),2.878)
  assert.equal(h.top(-12.557,1.018,4),Skin.patina)
  assert.equal(h.top(-12.591,2.274,4),Skin.lacquer)
  assert.equal(h.top(guardX,6.355,4),Skin.terrazzo)
  assert.equal(h.top(guardX+1.639,6.175,4),Skin.lawn)
  assert.equal(h.top(guardX+.838,7.904,4),Skin.terrazzo)
})

test('李达故居东山墙两扇窄窗内退，警卫室上亮与下扇分格不同',()=>{
  const [x,z]=lida.local(0,0)
  const local=m=>m.at(x,-lida.base,z,-lida.yaw,()=>lidaHouse(m))
  const east=probe(m=>m.at(0,0,0,-Math.PI/2,()=>local(m)))
  close(east.z(-2.743,5.49,11),8.419)
  close(east.z(-4.52,5.54,11),8.419)
  for(const [v,y,sill] of [[1.483,2.32,1.415],[5.253,2.39,1.396]]){
    close(east.z(-v,y,11),8.261)
    close(east.z(-v,sill,11),8.562)
  }
  const h=probe(local)
  for(const s of [-1,1]){
    const at=(u,y)=>h.z(guardX+s*2.111+u,y,3.22)
    for(const t of [-1,1]){
      close(at(t*.343,1.362),1.883,.006)
      close(at(t*.343,2.326),1.817,.006)
      for(const u of [.229,.457]){
        close(at(u*t,2.326),1.839,.006)
        close(at(u*t,1.362),1.817,.006)
      }
    }
  }
})

test('水工试验所的横脊接通两端歇山，两组浅阶上可沿高台走到西侧窗下',()=>{
  const model=new Model()
  hydraulicHall(model)
  const h=probe(null,[model]),pt=(u,v)=>hydraulics.world(u,v)
  assert.equal(surface.floor(...pt(...waterTablet)),null)
  const plaque=model.labels.find(m=>m.words.includes('华中水工试验所'))
  assert.ok(plaque?.draw&&plaque.words.includes('2019年12月27日'))
  const crown=h.y(...pt(0,.791))
  for(const s of [-1,1]){
    assert.ok(h.y(...pt(s<0?-33.7:33.91,1.036))>crown+.431)
    assert.equal(h.top(...pt(s*19,11.816)),Skin.roof)
    assert.equal(surface.floor(...pt(s*8,hydroTop-.12)),null)
    assert.equal(surface.floor(...pt(s*19,hydroEdge-.127)),null)
  }
  checkEntry('hydraulics',hydraulics,h,hydroDoor,hydroTop,hydroRun,hydroSteps,
    [[hydroDoor,18.991],[hydroDoor,13.181],[hydroDoor,14.991],[26,14.463],[38.149,14.482]])
  for(const x of waterPots){
    assert.equal(surface.floor(...pt(x,16.81)),null)
    assert.equal(h.top(...pt(x,16.78)),Skin.foliage)
    close(surface.floor(...pt(x,18.744)),hydraulics.base+.114)
  }
  assert.equal(surface.floor(...pt(21,11.43)),null)
  for(const [x,v] of [[33.91,24.611],[1.599,19.064],[17.126,15.618],[-5.274,14.513]]){
    assert.ok(surface.floor(...pt(x,v))!==null)
  }
})

test('水工试验所两面钢窗和护网分层，院门的短坡能接上铺地',()=>{
  const a=hydraulics,[bx,bz]=a.local(0,0)
  const h=probe(m=>m.at(bx,-a.base,bz,-a.yaw,()=>hydraulicHall(m)))
  const yard=(x,y)=>h.z(x,y,-11.631,2,1)
  const x=3.663+.581
  // Through the wire, then directly on a strand and on a guard rail.
  const width=2.649,d=width/22
  const y=1.545+2.782*4.5/22
  close(yard(x+1.16*d,y),-10.624+.113)
  close(yard(x+1.5*d,y),-10.624-.104)
  close(yard(x+.341,1.545+2.782/3),-10.624-.151)
  close(yard(.419,1.239),-10.624+.126)
  close(yard(2.411,2.498),-10.624-.358)
  const front=12.206,at=(u,y)=>h.z(u,y,13.266,2)
  close(at(hydroDoor+6.5*3.663,3.369),front+.324)
  close(at(hydroDoor+3.663+.161,2.25),front-.161)
  close(at(.107,6.222),front+.018)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=33.91+(i-1.5)*1.417
    const y=1.469+j*1.363
    close(h.z(x+.217,y+.312,14.963,3),13.586-.031)
  }
  for(const u of [.162,2.753,5.928]){
    let last=0
    for(let i=0;i<=12;i++){
      const v=-11.267-i*.296
      const floor=surface.floor(...a.world(u,v))
      assert.notEqual(floor,null)
      close(h.y(u,v,1.01)+a.base,floor)
      if(i)assert.ok(Math.abs(floor-last)<.04)
      last=floor
    }
  }
})

test('雅各楼楼门、八列窗、五托块与木匾各有进深，雅字的三个小孔露出底色',()=>{
  const {z}=probe(m=>{
    centralWall(m,9.171,15.836)
    entry(m)
  })
  // The clear opening between the two red leaves continues into the hall.
  assert.ok(z(-.319,1.358)<-3)
  for(const side of [-1,1]){
    assert.ok(z(side*1.15,2.094)>.08)
    assert.ok(z(side*1.656,2.18)<-.1)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*1.273
    // The far edge of the closed pane carries three fine curtain folds.
    close(z(x+.166,6.24),-.006,.003)
    assert.ok(z(x+.166,8.32)>.09)
    assert.ok(z(x-.6365,6.24)>.239)
  }
  for(let i=-2;i<=2;i++){
    close(z(.765*i,3.925),.367,.003)
    if(i!==2)assert.ok(z(.765*(i+.5),3.925)<.109)
  }
  const at=(u,v)=>z((u-240)*.00442,4.789+(83.5-v)*.00442)
  for(const v of [72,83,95]){
    close(at(116,v),.435,.004)
    assert.ok(at(104,v)>.45&&at(127,v)>.45)
  }
})

test('雅各楼两翼的四扇顶层窗削去双肩，中央窗格和下层窗格均在墙后',()=>{
  const {z}=probe(m=>wingFront(m,14.326))
  for(let i=0;i<4;i++){
    const x=(i-1.5)*2.269
    assert.ok(z(x+.224,10.782)<-.1)
    assert.ok(z(x+.224,6.42)<-.1)
    for(const s of [-1,1]){
      assert.ok(z(x+s*.737,10.819)>.017)
      assert.ok(z(x+s*.737,10.358)<-.08)
    }
  }
})

test('雅各楼中央四层，两端挑起山墙，进门台阶与狮座前的大阶梯可双向通行',()=>{
  const model=new Model()
  yageHall(model)
  const h=probe(null,[model]),pt=(u,v)=>yage.world(u,v)
  assert.ok(model.labels.some(x=>x.words.includes('国立武汉大学农学院')&&x.words.includes('二〇一二年十一月二十三日')&&x.draw))
  const middle=h.y(...pt(2.314,.976))
  assert.equal(h.top(...pt(3.242,7.96)),Skin.flatTile)
  for(const s of [-1,1]){
    const gable=h.y(...pt(s*28.352,-.461))
    assert.ok(gable<middle-2.2&&gable>h.y(...pt(s*15,-1.139))+2.7)
    const u=agDoor+s*agLionX
    assert.equal(surface.floor(...pt(u,agLionZ)),null)
    assert.ok(h.y(...pt(u,agLionZ))>yage.base+2.59)
    assert.equal(h.top(...pt(u,agLionZ)),Skin.weathered)
    // Hit the inner paw below the jaw. The cub on the left sits higher
    // than the upraised paw above the ball on the right.
    const paw=h.y(...pt(u-s*.273,agLionZ+.411),yage.base+1.586)
    if(s<0)assert.ok(paw>yage.base+1.544)
    else assert.ok(paw<yage.base+1.352&&paw>yage.base+1.264)
  }
  const start=place('yage').detail.parts.find(p=>p.slug==='guardian').start
  assert.ok(Number.isFinite(surface.floor(...start.walk)))
  const a=agStairs
  assert.equal(agTreads,10)
  assert.equal(a.steps,3)
  const route=[[agDoor,24.41],[agDoor,12.983],[agDoor,10.902]]
  checkEntry('yage',yage,h,agDoor,agTop,agRun,agTreads,route)
  checkEntry('yage',yage,h,agDoor,a.top,a.run,a.steps,route)
  for(const u of [-2.88,0,2.88]){
    const q=pt(agDoor+u,agTop+agRun+.117)
    assert.ok(relief.meshHeight(...q)<h.y(...q))
    close(surface.floor(...q),h.y(...q))
    close(h.y(...pt(agDoor+u,15.017)),yage.base+agCourt)
  }
})

test('歇山顶两端的山墙从尖顶到左右角都朝外，明暗不会从中间断开',()=>{
  for(const [w,d,rise,cut,gable] of [[15.118,12.956,3.7,.41,'fanlight'],[46.849,20.611,4.789,.263,'plain']]){
    const m=new Model()
    periodRoof(m,w,d,rise,{cut,gable})
    const end=w/2-d/2*cut
    const {position,normal,surface}=m.chunks(null,'山墙')[0].mesh.geometry.attributes
    const sides=new Set()
    for(let i=0;i<position.count;i++){
      if(surface.getZ(i)!==Skin.render||Math.abs(Math.abs(position.getX(i))-end)>.002)continue
      assert.ok(normal.getX(i)*position.getX(i)>0)
      if(Math.abs(position.getZ(i))>.01)sides.add([Math.sign(position.getX(i)),Math.sign(position.getZ(i))].join())
    }
    assert.equal(sides.size,4)
  }
})

test('东湖中学两翼各四扇拱窗，三联窗朝学府东路，四条斜沟与两道屋脊会合',()=>{
  const s=schoolhouse,[x,z]=s.local(0,0)
  const h=probe(m=>m.at(x,-s.base,z,-s.yaw,()=>donghuSchool(m,relief)))
  for(const a of [-1,1]){
    for(let i=0;i<4;i++){
      const u=a*(11.14+(i-1.5)*3.2)
      // White joinery close to the street face, dark rebates on the court side.
      const glass=a>0?-.343:-.145
      close(h.z(u+.293,5.186,1,2),glass)
      close(h.z(u+1.381,5.186,1,2),0)
      assert.ok(h.z(u+.075,5.572,1,2)<-.073)
      close(h.z(u+.793,5.572,1,2),0)
      close(h.z(u+.293,5.915,1,2),0)
      assert.equal(surface.floor(...s.world(u,-4.156)),null)
    }
    assert.equal(h.top(a*11,-2.46),Skin.pressedTile)
    assert.equal(h.top(a*16.191,-4.46),Skin.pressedTile)
    assert.ok(h.y(a*13.184,-4.72)>h.y(a*17.38,-4.72)+1.12)
    for(const b of [-1,1]){
      const height=v=>h.y(v*a,-4.7225+v*b)
      assert.ok(height(.43)>height(2.1)&&height(2.1)>height(3.866))
    }
  }
  for(const u of [-.858,0,.858]){
    close(h.z(u,6.066,15,3),gableFront-.14)
    close(h.z(u,6.355,15,3),gableFront)
  }
  close(h.z(.422,6.066,15,3),gableFront)
  assert.ok(h.z(.422,4.976,15,3)>gableFront+.126)
  for(const [u,v] of [[0,12],[-11.72,15.05],[-5.615,19.24]])assert.equal(surface.floor(...s.world(u,v)),null)
  assert.equal(h.top(12.4,8.2),Skin.court)
  close(h.y(0,7.175),9.077)
  close(h.y(2.728,7.175),7.796)
})

test('原农学院附楼的环脊高于内外两坡，西侧平屋顶与主屋分别落地，门阶可走',()=>{
  const site=agAnnex,pt=(x,z)=>site.world(x,z)
  const h=probe(m=>agricultureAnnex(m,relief))
  for(const s of [-1,1]){
    const ridge=h.y(...pt(.137,s*4.304))
    const inner=h.y(...pt(.137,s*1.331))
    const outer=h.y(...pt(.137,s*8.741))
    assert.ok(ridge>inner+.975&&ridge>outer+1.894)
    assert.equal(h.top(...pt(.263,s*6.38)),Skin.flatTile)
  }
  assert.ok(h.y(...pt(-16.464,2.398))<h.y(...pt(1,6.601))-1.914)
  for(const u of [-17.8,.1])assert.equal(surface.floor(...pt(u,0)),null)
  for(const z of [9.318,10.147,10.497]){
    const p=pt(.12,z)
    close(surface.floor(...p),h.y(...p,site.base+1))
  }
  assert.ok(Number.isFinite(surface.floor(...place('yage').detail.parts.find(p=>p.slug==='annex').start.walk)))
})

test('珞珈山站房退台，两处屋面观测口都有大小不同的成对圆窗，步行点在路边',()=>{
  const h=probe(skyStation)
  const y=(x,z)=>h.y(...station.world(x,z))-station.base
  close(y(-1.03,6.302),4.243)
  close(y(-1.03,1.144),7.769)
  assert.ok(y(-12.14,-3.172)>8)
  for(const [x,z,s] of [[-3.342,-2.635,1],[2.459,-2.216,-1]]){
    for(const j of [.598,-.786])close(y(x,z+s*j),8.95)
    assert.ok(y(x+.5,z+s*.598)>y(x+.5,z-s*.786)+.1)
  }
  assert.equal(surface.floor(...station.world(-.05,6.625)),null)
  const p=place('mountain').detail.parts.find(p=>p.slug==='station').start.walk
  assert.ok(Number.isFinite(surface.floor(...p)))
  assert.equal(h.y(...p),undefined)
})
