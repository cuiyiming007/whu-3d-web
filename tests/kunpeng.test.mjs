import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three'
import { Navigation } from '../src/navigation.ts'
import { place, places, findPlaces } from '../src/places.ts'
import { DAIS, KUNPENG, Relief, SQUARE_LEVEL, SQUARE_PAVING } from '../src/world/terrain.ts'
import { Model } from '../src/world/mesh.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streetLife } from '../src/world/grounds.ts'
import { campusRoads, streets } from '../src/world/streets.ts'
import { kunpengSquare } from '../src/world/kunpeng.ts'
import { kunpengWalk, terraceView, terraceWalk } from '../src/world/trails.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')), relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data), model=new Model()
kunpengSquare(model,data,relief,surface)
streets(data,relief,surface)
streetLife(relief,surface)
const square=place('kunpeng')
const at=(u,v)=>KUNPENG.world(u,v)
const close=(a,b,tolerance=.001)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`)

test('鲲鹏广场的石雕、碑文和台阶与 55 号地标对齐',()=>{
  assert.equal(places[54],square)
  for(const q of ['鲲鹏','鲲鹏广场','鲲鹏雕塑','kunpeng'])
    assert.deepEqual(findPlaces('classic',q),[square])
  assert.deepEqual(findPlaces('classic','樱顶'),[place('dorm')])
  assert.deepEqual(square.walk,kunpengWalk.pts[0])
  assert.deepEqual(kunpengWalk.pts.at(-1),place('dorm').walk)
  const height=SQUARE_LEVEL+SQUARE_PAVING
  const stone=surface.floor(...at(0,0))
  assert.equal(stone,null)
  const words=model.labels.map(l=>l.words.replaceAll('\n',''))
  for (const inscription of ['北冥深廣','鯤翼垂天','雲摶九萬','水擊三千'])
    assert.ok(words.includes(inscription))
  const geometry=model.chunks(new MeshBasicMaterial(),'鲲鹏广场')[0].mesh.geometry
  geometry.computeBoundingBox()
  const top=geometry.boundingBox.max.y
  assert.ok(top<square.pin[1]&&top>square.pin[1]-.65)
  const approach=at(0,4.8),goal=at(0,1.37)
  const end=surface.move(approach,goal[0]-approach[0],goal[1]-approach[1])
  close(end[0],goal[0])
  close(end[1],goal[1])
  close(surface.floor(...end),height+DAIS.rise)
  const stop=surface.move(end,KUNPENG.x-end[0],KUNPENG.z-end[1])
  assert.ok(KUNPENG.local(...stop)[1]>1)
})

test('六块花坛外可穿行，桂园路的路缘和斑马线避开花坛',()=>{
  const road=campusRoads(data).find(p=>p.name==='桂园路'&&p.near(KUNPENG.x,KUNPENG.z).distance<25)
  assert.equal(data.kunpeng.beds.length,6)
  for(const pt of data.kunpeng.beds.flat()){
    assert.equal(surface.floor(...pt),null)
    assert.ok(road.near(...pt).distance>road.width/2+.32)
  }
  assert.ok(road.crossings.some(s=>Math.abs(s-road.near(-215.8,116.8).s)<1))
  for(const route of [kunpengWalk,terraceWalk])for(const offset of [-.15,0,.15]){
    const path=route.along.map(t=>route.point(t,offset))
    for(const points of [path,[...path].reverse()])for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[a,b]=points[i]
      const result=surface.move([x,z],a-x,b-z)
      close(result[0],a)
      close(result[1],b)
    }
  }
})

test('从鲲鹏广场沿樱花大道到老斋舍，可分段续走至樱顶并返回广场俯瞰',()=>{
  for(const [aspect,dt] of [[.46,150],[1.6,16]]) {
    const camera=new PerspectiveCamera(36,aspect)
    const nav=new Navigation(camera,relief,surface)
    nav.visit(square,false)
    let now=performance.now()
    nav.advance(now)
    for(const y of [SQUARE_LEVEL,square.pin[1]]){
      const p=new Vector3(KUNPENG.x,y,KUNPENG.z).project(camera)
      assert.ok(Math.abs(p.x)<.8&&Math.abs(p.y)<.94)
    }
    nav.toggleWalk(square,false)
    nav.advance(now)
    for(const stop of ['老斋舍','老图书馆','樱顶']){
      const start=nav.pose.eye.clone()
      nav.toggleTrail()
      assert.ok(nav.autoWalk)
      if(nav.flying) {
        nav.advance(now+=1400)
        close(start.distanceTo(nav.pose.eye),0)
      }
      for(let i=0;i<6000&&nav.autoWalk;i++)nav.advance(now+=dt)
      assert.equal(nav.autoWalk,false)
      assert.equal(nav.arrival?.name,stop)
    }
    close(nav.pose.eye.x,terraceView.walk[0],.06)
    close(nav.pose.eye.z,terraceView.walk[1],.06)
    nav.toggleWalk(undefined,false)
    nav.advance(now+=dt)
    assert.equal(nav.selected,square)
    assert.equal(nav.walking,false)
  }
})
