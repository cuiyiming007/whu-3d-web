import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { place, findPlaces, namedView } from '../src/places.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { lakeDiningId, lakeHall, sidePoint, deck, base, stairX, east, west, stops, stopLine } from '../src/world/lakeDiningPlan.ts'
import { lakeDining } from '../src/world/lakeDining.ts'
import { hasModel } from '../src/world/contextPlan.ts'
import { streets } from '../src/world/streets.ts'
import { close, probe } from './measure.mjs'

const data=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url)))
const r=new Relief(readFileSync(new URL('../public/data/relief.bin',import.meta.url)))
const surface=new WalkingSurface(r,data),model=probe(lakeDining)
streets(data,r,surface)
const p=place('hubin'),pt=(x,z)=>lakeHall.world(x,z)

test('湖滨食堂两片斜墙高过门篷，双层入口分别在楼板上方和下方',()=>{
  assert.equal(findPlaces('classic','湖滨学生食堂')[0],p)
  assert.equal(namedView(p,'湖滨风味食堂').slug,'west')
  assert.ok(hasModel(lakeDiningId))
  assert.equal(data.buildings.find(([id])=>id===lakeDiningId)[1],2)
  for(const s of [-1,1]){
    // Probe both ends of the re-entrant wall along the measured rake.
    for(const [u,v] of [[3.713,6.192],[4.781,6.934],[5.37,7.371]])
      close(model.y(...pt(s*u,v)),base+11.925,.035)
  }
  close(model.y(...pt(.242,4.679)),base+10.62,.018)
  close(model.y(...pt(.242,4.59)),base+11.925)
  const porch=pt(.242,3.86)
  close(surface.floor(...porch),base)
  close(surface.floor(...porch,base+deck),base+deck)
  for(const h of [base,base+deck])close(model.y(...porch,h+1),h)
  for(const x of stops)assert.equal(surface.floor(...pt(x,stopLine)),null)
  assert.equal(surface.floor(...pt(4.95,7.616)),null)
  assert.equal(surface.floor(...pt(1,5.336),base+deck),null)
  close(surface.floor(...pt(0,.65),base),base)
  for(const s of [-1,1])assert.equal(surface.floor(...pt(s*1.801,1.739),base),null)
})

test('湖滨食堂檐底二十个小格围着一处大格，中间五盏筒灯落在同一高度',()=>{
  const fromBelow=(x,z)=>model.y(...pt(x,z),base+6.98,1)-base
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    if(i>=2&&i<4&&j>=1&&j<3)continue
    close(fromBelow((i-2.5)*1.154,3.306+(j-1.5)*1.364),7.57)
  }
  for(const x of [-.214,0,.214])for(const z of [-.216,0,.216]){
    const tube=(x===0)===(z===0)
    close(fromBelow(x,3.306+z),tube?7.374:7.596,.009)
  }
  close(fromBelow(0,5.17),7.384)
  close(fromBelow(0,3.921),7.596)
})

test('湖滨入口两道石梯与风味食堂红梯的每一级踩在几何顶面',()=>{
  for(const stairs of [east,[west]])for(const f of stairs)for(let j=0;j<f.n;j++){
    const z=f.back+(f.front-f.back)*(j+.537)/f.n
    const h=base+f.top-(f.top-f.low)*j/f.n
    const coords=f===west?[sidePoint(0,z)]:[pt(-stairX,z),pt(stairX,z)]
    for(const q of coords){
      close(surface.floor(...q),h)
      close(model.y(...q,h+.4),h)
      assert.ok(r.meshHeight(...q)<h)
    }
  }
})

test('从任一侧上楼都能沿二楼走回另一侧，并能从正中走到一楼玻璃门',()=>{
  const cam=new PerspectiveCamera(42,1.42,.1,6400)
  const nav=new Navigation(cam,r,surface)
  nav.visit(p,false)
  nav.toggleWalk(p,false,p.detail.parts.find(s=>s.slug==='terrace').start)
  nav.advance(performance.now()+100)
  assert.ok(nav.walking)
  const go=(x,z,h)=>{
    const [a,b]=pt(x,z)
    nav.pose.yaw=0
    for(let i=0;i<120;i++){
      const {eye}=nav.pose
      const t=1/(120-i)
      nav.translate((a-eye.x)*t,(b-eye.z)*t)
    }
    close(nav.pose.eye.x,a)
    close(nav.pose.eye.z,b)
    close(nav.pose.eye.y,h+1.69,.146)
  }
  for(const s of [1,-1]){
    go(s*stairX,3.797,base+deck)
    go(0,3.797,base+deck)
    go(-s*stairX,3.797,base+deck)
    go(-s*stairX,13.481,base)
  }
  go(0,13.481,base)
  go(0,3.797,base)
})
