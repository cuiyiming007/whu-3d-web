import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, PerspectiveCamera } from 'three'
import { places, place, groups, findPlaces } from '../src/places.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief } from '../src/world/terrain.ts'
import { CENTRAL, BIO, MUSEUM, STADIUM, T2, T3, modernIds } from '../src/world/sites.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { campusRoads, streetAt, streets } from '../src/world/streets.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { jianLake } from '../src/world/lake.ts'
import { pave } from '../src/world/pavement.ts'
import { pathFrom } from '../src/world/trails.ts'

const asset=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(asset('campus.json'))
const relief=new Relief(asset('relief.bin'))
const surface=new WalkingSurface(relief,data)

test('四类地标互不重复，生科院只在院系的桂园片区',()=>{
  const categories=groups.map(([key])=>findPlaces(key,''))
  assert.deepEqual(categories.map(c=>c.length),[16,7,6,26])
  assert.equal(categories.flat().length,places.length)
  assert.deepEqual(new Set(categories.flat()),new Set(places))
  const biology=place('biology')
  assert.equal(places[18],biology)
  assert.equal(biology.group,'schools')
  assert.equal(biology.district,'west')
  assert.ok(!findPlaces('campus','').includes(biology))
  assert.deepEqual(findPlaces('schools',''),places.filter(p=>p.district))
  assert.deepEqual(findPlaces('campus','院系'),findPlaces('schools',''))
})

test('全校搜索支持教室编号、学院简称与鉴湖曾用名',()=>{
  const cases=[['落英湖','lake'],['鉴湖','lake'],['生科院','biology'],['教１','teaching1'],
    ['大草坪','quad'],['温室','greenhouse'],['主路','ziqiang'],['牌坊','gate'],
    ['教5楼','teaching5'],['教六','teaching6'],['万林博物馆','wanlin'],['新图','central'],['新体育馆','zall']]
  for(const [q,id] of cases)assert.deepEqual(findPlaces('classic',q).map(p=>p.id),[id],q)
  assert.deepEqual(findPlaces('classes','体育馆').map(p=>p.id),['gym','zall'])
  assert.deepEqual(findPlaces('campus','图书馆').map(p=>p.id),['library','central'])
  assert.deepEqual(findPlaces('classes','找不到的地方'),[])
  assert.equal(data.buildings.filter(([id])=>modernIds.has(id)).length,modernIds.size)
})

test('主要道路保留名称、分车道、交叉口和连续转弯',()=>{
  const routes=campusRoads(data)
  assert.equal(new Set(routes.map(r=>r.name)).size,27)
  assert.ok(routes.filter(r=>r.name==='自强大道').every(r=>r.divided))
  assert.ok(routes.reduce((sum,r)=>sum+r.crossings.length,0)>=40)
  for(const road of routes) {
    for(const [i,s] of road.along.entries()){
      const [x,z]=road.point(s)
      assert.ok(Math.hypot(x-road.pts[i][0],z-road.pts[i][1])<1e-5,road.name)
      assert.ok(road.point(s,road.width/2).every(Number.isFinite))
    }
  }
  assert.equal(streetAt(data,-249,399),'科技路')
  assert.equal(streetAt(data,-111,201),'文体路')
  assert.equal(streetAt(data,-489.4,500.2),'自强大道')
})

test('跨越陡坡网格的标线，在三角形内部也始终贴地',()=>{
  const m=new Model()
  pave(m,relief,[[435,592],[440,589],[478,663],[474,665]],.11,0xffffff,Skin.road)
  const [chunk]=m.chunks(new MeshBasicMaterial(),'坡道')
  const {index,attributes}=chunk.mesh.geometry
  const p=attributes.position
  assert.ok(index.count>30)
  for(let i=0;i<index.count;i+=3) {
    const vertices=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    const mid=f=>vertices.reduce((sum,k)=>sum+p[f](k),0)/3
    assert.ok(Math.abs(mid('getY')-relief.meshHeight(mid('getX'),mid('getZ'))-.11)<.0002)
  }
})

test('新馆柱廊、悬挑下方、体育馆台阶及教室入口可走，墙体和水面不可穿行',()=>{
  for(const [site,u,v,goal] of [[CENTRAL,13.7,86,59.4],[T2,0,15,5.7],[T3,1.1,12,6.81],
    [STADIUM,1.2,97,53.3],[MUSEUM,0,13,-18]]){
    const start=site.world(u,v),end=site.world(u,goal)
    const p=surface.move(start,end[0]-start[0],end[1]-start[1])
    assert.ok(Math.hypot(p[0]-end[0],p[1]-end[1])<.001,site.id)
    assert.ok(surface.floor(...p)>surface.floor(...start)+.4)
  }
  assert.equal(surface.floor(-111.7,253.3),null)
  assert.equal(surface.floor(...BIO.world(-4.4,46)),null)
  assert.equal(surface.floor(...MUSEUM.world(0,-41)),null)
  assert.equal(surface.floor(...CENTRAL.world(13.7,54)),null)
  assert.equal(surface.floor(...CENTRAL.world(11.27,64.25)),null)
  assert.ok(Number.isFinite(surface.floor(...CENTRAL.world(-18.9,7))))
})

test('湖畔游线在正常及低帧率下支持暂停、接管、恢复和自动停止',()=>{
  const walk=new WalkingSurface(relief,data)
  // Include the physical lamps, promenade railings and willow trunks.
  streets(data,relief,walk)
  jianLake(new Model(),data,walk)
  for(const id of ['lake','wanlin'])for(const dt of [16.67,160]) {
    const nav=new Navigation(new PerspectiveCamera(38,1.6),relief,walk)
    const p=place(id),route=pathFrom(id)
    let time=performance.now()
    nav.visit(p,false)
    nav.advance(time)
    nav.toggleWalk(p,false)
    nav.advance(time+=dt)
    assert.equal(nav.trailName,route.name)
    assert.ok(nav.onTrail)
    nav.toggleTrail()
    for(let i=0;i<37;i++)nav.advance(time+=dt)
    nav.toggleTrail()
    const paused=nav.pose.eye.clone()
    nav.advance(time+=dt)
    assert.ok(paused.equals(nav.pose.eye))
    nav.toggleTrail()
    nav.turn(12,1)
    assert.ok(!nav.autoWalk)
    nav.toggleTrail()
    for(let i=0;i<5000&&nav.autoWalk;i++)nav.advance(time+=dt)
    const [x,z]=route.point(route.length)
    assert.ok(!nav.autoWalk&&!nav.onTrail)
    assert.ok(Math.hypot(x-nav.pose.eye.x,z-nav.pose.eye.z)<.08,route.name)
    nav.toggleWalk(undefined,false)
    nav.advance(time+=dt)
    assert.equal(nav.selected,p)
  }
})
