import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { probe, close } from './measure.mjs'
import { place } from '../src/places.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { Relief } from '../src/world/terrain.ts'
import { inside } from '../src/world/math.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { fusionCentre } from '../src/world/fusion.ts'
import { fusion as site, fusionBase, fusionPosts, fusionId, lowerDeck, midDeck, upperDeck } from '../src/world/fusionPlan.ts'
import { blockPlan, hasModel } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { shops, oldRow, ruian, sideOffice } from '../src/world/junctionPlan.ts'
import { aSite, bSite, link, pillars } from '../src/world/enterprisePlan.ts'
import { hotel, swanFront, kiosk, roadside } from '../src/world/swanPlan.ts'
import { scienceAxis, scienceDrive, scienceGround } from '../src/world/scienceDrives.ts'
import { yinhai, bankHomes, threeBays, instituteFlat, scienceLane } from '../src/world/scienceLanePlan.ts'
import { parkTowers, westShops, eastShops } from '../src/world/starPlan.ts'
import { courtyard, courtyardId, starCourt } from '../src/world/starCourt.ts'
import { skywalk } from '../src/world/enterprise.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const walk=new WalkingSurface(relief,data)
const plan=id=>blockPlan(data.buildings.find(([key])=>key===id),data,relief)
function route(f,path){
  let [x,z]=f.world(...path[0])
  assert.notEqual(walk.floor(x,z),null)
  for(const p of path.slice(1)){
    const [u,v]=f.world(...p)
    const next=walk.move([x,z],u-x,v-z)
    close(next[0],u)
    close(next[1],v)
    x=u;z=v
  }
}
test('融合基地三级平台和两座设备房，南庭桥下留出一道通天的光缝',()=>{
  assert.ok(hasModel(fusionId))
  const m=new Model()
  fusionCentre(m,relief)
  const hit=probe(null,[m])
  const y=(x,z,...args)=>hit.y(...site.world(x,z),...args)-fusionBase
  close(y(32.189,3.067),lowerDeck+.014)
  close(y(6,-21),midDeck+.014)
  close(y(0,25),midDeck+.014)
  close(y(-20,-4.75),upperDeck+.014)
  assert.ok(y(14,-23)>midDeck+4)
  assert.ok(y(15,24)>midDeck+4)
  assert.equal(hit.top(...site.world(2,0)),Skin.membrane)
  close(y(3.538,23.515,5,1),lowerDeck-.379)
  close(y(3.538,10.391,5,1),4.114)
  assert.equal(hit.y(...site.world(3.538,10.391),7,1),undefined)
  assert.equal(hit.y(...site.world(-5.46,10.391),3,1),undefined)
  close(y(34.617,-3.32,4,1),5.218-.217)
  assert.ok(m.labels.some(l=>l.words==='科教融合协同创新基地'))
})

test('融合基地的两个漫游起点分别通向东侧柱廊和南庭，避开廊柱、题字与玻璃门',()=>{
  const entry=place('computer').detail.parts.filter(p=>p.slug.startsWith('fusion'))
  assert.deepEqual(entry.map(p=>p.slug),['fusion','fusion-court'])
  const [east,south]=entry.map(p=>site.local(...p.start.walk))
  route(site,[east,[47.32,1],[34.057,1],[34.057,-24.651],[45.052,-24.651]])
  route(site,[south,[7.87,34.61],[4.11,24.174],[.2,11.616]])
  for(const z of fusionPosts)assert.equal(walk.floor(...site.world(36.348,z)),null)
  for(const p of [[.3,38.66],[32.72,-30],[2.2,8.8],[13,16]])assert.equal(walk.floor(...site.world(...p)),null)
})

function shell(id){
  const b=plan(id),hit=probe(m=>contextBlock(m,b)),f=b.frame,sign=f.c<0?-1:1
  const roof=(x,z)=>hit.y(...f.world(sign*x,sign*z))
  return {b,roof}
}

test('创业大厦两座塔楼只覆盖部分三层裙房，玻璃连廊下方可穿行',()=>{
  const a=shell(aSite),b=shell(bSite)
  assert.deepEqual([a.b.floors,b.b.floors],[3,3])
  assert.deepEqual([a.b.style.skyline.floors,b.b.style.skyline.floors],[25,23])
  assert.ok(a.roof(-11,3)>b.roof(-18,4)+10)
  assert.ok(b.roof(-18,4)>81)
  assert.ok(a.roof(15,-4)<19&&b.roof(19,3)<22)
  const hit=probe(m=>skywalk(m,a.b))
  assert.ok(hit.y(...link.world(-38.7,6.1),3,1)>10)
  assert.equal(hit.y(...link.world(-38.7,12.1),3,1),undefined)
  assert.equal(hit.top(...link.world(-38.7,12.1)),Skin.paving)
  for(const p of pillars)assert.equal(walk.floor(...p),null)
  route(link,[[-38.53,-3.5],[-38.53,16.014]])
})

test('中科新苑商铺避开四号楼，窄条住宅低于酒店，圆顶高于两翼',()=>{
  const a=plan(shops),b=plan('1494372126')
  for(const p of a.pts)assert.ok(!inside(b.pts,...p))
  for(const p of b.pts)assert.ok(!inside(a.pts,...p))
  const bar=shell(oldRow),hotel=shell(ruian),office=shell(sideOffice)
  assert.ok(bar.roof(0,0)<hotel.roof(-6,3))
  assert.ok(hotel.roof(9.247,6.073)>hotel.roof(-8,3)+3)
  assert.ok(hotel.roof(9.247,6.073)<office.roof(8,2))
  assert.deepEqual([a.floors,bar.b.floors,hotel.b.floors,office.b.floors],[3,7,10,14])
})

test('天鹅路入口悬挑处能沿铺地通行，六层酒店有两个弧形端头，商铺各自收顶',()=>{
  const b=plan(hotel),m=new Model()
  contextBlock(m,b)
  assert.deepEqual(m.labels.map(v=>v.words),['汉庭酒店','汉','庭','酒','店','汉庭酒店'])
  const hit=probe(null,[m])
  assert.equal(b.style.skyline.floors,6)
  assert.deepEqual([plan(roadside).floors,plan(kiosk).floors],[3,2])
  assert.ok(hit.y(...swanFront.world(7.88,6.525),3,1)>b.h-.042)
  assert.equal(hit.y(...swanFront.world(8,10),3,1),undefined)
  assert.equal(walk.floor(...swanFront.world(6.5,2.68)),null)
  for(const u of [-22,18])assert.ok(hit.y(...swanFront.world(u,4.9))>b.y+19)
  assert.equal(walk.floor(...swanFront.world(12.83,6.525)),null)
  route(swanFront,[[7.88,12.084],[7.88,6.525],[11.72,6.525],[11.72,12.084]])
})

test('星星新城六栋凸字形楼分两排，一栋长楼另起，商铺顶板避开住宅',()=>{
  const towers=Object.keys(parkTowers).map(plan)
  const tees=towers.filter(b=>b.style.outer.kind==='tee')
  assert.deepEqual(tees.map(b=>b.floors).sort((a,b)=>a-b),[21,21,32,32,32,33])
  for(const b of tees){
    assert.equal(b.pts.length,8)
    const {roof}=shell(b.id)
    assert.ok(roof(0,-2)>b.h+3.6)
    assert.ok(roof(0,4)<b.h+3.6)
    assert.equal(roof(-11,5),undefined)
  }
  const high=shell('1494450085')
  assert.equal(high.b.floors,41)
  assert.ok(high.roof(-9,-4)>high.b.h+5)
  assert.ok(high.roof(8,5)<high.b.h+.67)
  for(const [low,id]of [[westShops,courtyardId],[eastShops,'1494450084']]){
    const a=plan(low),b=plan(id)
    assert.equal(a.floors,2)
    const hit=probe(m=>contextBlock(m,a))
    for(let i=1;i<15;i++){
      const s=b.frame.c<0?-1:1
      assert.equal(hit.y(...b.frame.world(i*s,-6*s)),undefined)
    }
  }
  assert.ok(inside(data.buildings.find(([k])=>k===westShops)[2],...courtyard.world(9,-6)))
  const court=probe(m=>starCourt(m,relief))
  assert.equal(court.top(...courtyard.world(15,26)),Skin.foliage)
  assert.equal(court.top(...courtyard.world(22.7,25.6)),Skin.paving)
  assert.equal(court.top(...courtyard.world(-49.7,-5.1)),Skin.sheet)
})

test('银海山庄的三个红顶依次错开，三段向阳立面各有两处半圆挑台',()=>{
  const {b,roof}=shell(yinhai)
  for(const [u,v] of [[-22,11],[.64,-1.72],[22.73,-14.21]]){
    assert.ok(roof(u,v)>b.h+4.49)
    assert.ok(roof(u,v)>roof(u+3.815,v)+.946)
    assert.ok(roof(u+3.815,v)>b.h+3.22)
  }
  const hit=probe(m=>contextBlock(m,b))
  const front=b.edges.filter(e=>e.width>14&&e.frame.c>.9)
  assert.equal(front.length,3)
  for(const {frame:f,width:w} of front){
    for(const side of [-1,1]){
      const u=side*w*.284
      for(const [x,z]of [[u,1.529],[u+1.314,.784]])close(hit.y(...f.world(x,z)),b.h)
      for(const [x,z]of [[u,1.825],[u+1.314,1.337]])assert.equal(hit.y(...f.world(x,z)),undefined)
    }
  }
})

test('科技小路两座横楼分别有两处蓝顶和三段凸窗，人才苑顶上两排支架向草地找坡',()=>{
  const a=shell(bankHomes),b=shell(threeBays),c=shell(instituteFlat)
  assert.equal(Object.keys(scienceLane).length,11)
  for(const u of [-10.33,10.354])assert.ok(a.roof(u,-2.36)>a.roof(0,0)+1.512)
  for(const u of [-26,-.261,26])assert.ok(b.roof(u,6.438)>b.b.h+2)
  for(const u of [-12.96,12.504])assert.equal(b.roof(u,6.85),undefined)
  for(const u of [-9.512,8.644])assert.ok(c.roof(u,3.667)>c.roof(u,9.124)+.64)
  assert.ok(c.roof(-8.68,-1.61)>c.b.h+3.139)
})

test('科技小路、楼前院路、停车区和球场清出植树范围，球场地面找平',()=>{
  const yard=probe(m=>scienceGround(m,relief))
  const at=(...p)=>scienceAxis.world(...p)
  for(const p of [[-84,50],[0,49.811],[34,96.72],[-29.369,-64.018],[87.1,222],[40.21,35.67]]){
    const [x,z]=at(...p)
    assert.ok(scienceDrive(x,z))
    assert.ok(yard.y(x,z)>relief.meshHeight(x,z)+.023)
  }
  assert.equal(yard.top(...at(31.22,96.84)),Skin.road)
  assert.equal(yard.top(...at(47.78,34.055)),Skin.paving)
  for(const u of [-37,-22])close(yard.y(...at(u,-60.71)),5.632)
  assert.ok(!scienceDrive(...at(-54.34,130.723)))
  for(const id of Object.keys(scienceLane)){
    const {frame:f}=plan(id)
    assert.equal(yard.y(f.x,f.z),undefined,id)
  }
})
