import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera } from 'three'
import { place } from '../src/places.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief, GATE, HANLIN, gatePiers } from '../src/world/terrain.ts'
import { T5, CONSERVATORY } from '../src/world/sites.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { campusRoads, streets } from '../src/world/streets.ts'
import { Model } from '../src/world/mesh.ts'
import { quadGround } from '../src/world/quad.ts'
import { gateSquare, approach } from '../src/world/entrance.ts'
import { pathFrom } from '../src/world/trails.ts'

const asset=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(asset('campus.json'))
const relief=new Relief(asset('relief.bin'))
const g=data.garden
const walk=new WalkingSurface(relief,data)
gateSquare(new Model(),data,relief,walk)
approach(data,relief,walk)
quadGround(new Model(),data,relief,walk)
streets(data,relief,walk)

test('校园主路、教五前广场与苗圃保留独立的绿化带、步道和树列',()=>{
  assert.equal(g.islands.length,4)
  assert.equal(g.connectors.length,3)
  assert.equal(g.rows.length,17)
  assert.equal(g.trees.length,125)
  assert.equal(new Set(g.paths.map(([i])=>i)).size,35)
  for(const [i] of g.paths)assert.ok(data.roads[i][1].length>1)
  for(const style of ['wide','spine','sweep','pergola','stones','nursery','east']){
    assert.ok(g.paths.some(([,type])=>type===style),style)
  }
  for(const [,axis] of g.islands)assert.equal(walk.floor(...axis[axis.length>>1]),null)
  const roads=campusRoads(data).filter(r=>r.name==='自强大道'&&r.length>300)
  assert.equal(roads.length,2)
  for(const road of roads){
    assert.equal(road.crossings.length,3)
    for(const s of road.crossings){
      for(let v=-10;v<=3.5;v+=.33)assert.ok(Number.isFinite(walk.floor(...road.point(s,v))))
    }
  }
})

test('牌楼三个门洞可通行，校训石、自行车和园内围栏不会被穿过',()=>{
  for(const u of [-5.3,0,5.3])assert.ok(Number.isFinite(walk.floor(...GATE.world(u,0))))
  for(const u of gatePiers)assert.equal(walk.floor(...GATE.world(u,0)),null)
  assert.equal(walk.floor(...HANLIN.world(0,18.3)),null)
  assert.equal(walk.floor(...T5.world(10.2,22.65)),null)
  assert.ok(Number.isFinite(walk.floor(...T5.world(1.2,22.65))))
  assert.equal(walk.floor(...CONSERVATORY.world(0,15)),null)
  assert.ok(Number.isFinite(walk.floor(...place('greenhouse').walk)))
})

test('可由校门接续步行至教五和温室，原地转向不中断路线，手动暂停后可继续',()=>{
  for(const dt of [16.67,160]){
    const nav=new Navigation(new PerspectiveCamera(38,1.6),relief,walk)
    let t=performance.now()
    nav.visit(place('gate'),false)
    nav.advance(t)
    nav.toggleWalk(place('gate'),false)
    nav.advance(t+=dt)
    for(const [id,to] of [['gate','自强大道'],['ziqiang','教五楼'],['quad','植物温室']]){
      const route=pathFrom(id)
      assert.ok(Math.hypot(nav.pose.eye.x-place(id).walk[0],nav.pose.eye.z-place(id).walk[1])<.06)
      assert.equal(nav.trailName,route.name)
      const start=nav.pose.eye.clone()
      nav.toggleTrail()
      for(let i=0;i<150&&nav.flying;i++)nav.advance(t+=dt)
      assert.ok(nav.pose.eye.distanceTo(start)<1e-6)
      assert.equal(nav.selected.id,id)
      assert.ok(nav.onTrail&&nav.autoWalk)
      for(let i=0;i<35;i++)nav.advance(t+=dt)
      nav.toggleTrail()
      const paused=nav.pose.eye.clone()
      nav.advance(t+=dt)
      assert.ok(paused.equals(nav.pose.eye)&&!nav.autoWalk)
      nav.toggleTrail()
      for(let i=0;i<6200&&nav.autoWalk;i++)nav.advance(t+=dt)
      assert.ok(!nav.onTrail&&!nav.autoWalk)
      assert.equal(nav.arrival?.name,to)
    }
    assert.equal(nav.arrival?.next,undefined)
    nav.toggleWalk(undefined,false)
    nav.advance(t+=dt)
    assert.equal(nav.selected.id,'gate')
  }
})
