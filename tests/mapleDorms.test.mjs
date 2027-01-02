import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { findPlaces, namedView, place } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { mapleBalcony, mapleFourteen, doubleBlock, mapleCourt as court, stackSpacing, rampEdge } from '../src/world/mapleDormPlan.ts'
import { mapleThree, mapleThreeFace as front, mapleApron, eastStair } from '../src/world/mapleDormPlan.ts'
import { mapleThreeWall } from '../src/world/mapleThree.ts'
import { Model } from '../src/world/mesh.ts'
import { towerWall } from '../src/world/mapleCourt.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),r=new Relief(read('relief.bin'))
const plans=data.buildings.filter(([id])=>data.buildingInfo[id]?.name?.startsWith('枫园')&&
  data.buildingInfo[id].use==='dormitory').map(record=>blockPlan(record,data,r))
const surface=new WalkingSurface(r,data)
const b=plans.find(p=>p.id===mapleFourteen)

test('枫园十四个楼号共十三栋，十二舍不带阳台，双号楼两处门址相互独立',()=>{
  assert.equal(plans.length,13)
  const withBalcony=plans.filter(p=>mapleBalcony(p.info.name)).map(p=>p.info.name)
  assert.deepEqual(new Set(withBalcony),new Set(['枫园一舍','枫园二舍','枫园三舍','枫园四舍','枫园十一舍','枫园十三舍','枫园十四舍']))
  for(const p of plans){
    assert.equal(p.entries.length,p.info.entrances?.length??0)
    assert.equal(p.doors.length,p.id===doubleBlock?2:1)
  }
  const m=new Model()
  contextBlock(m,plans.find(p=>p.id===doubleBlock))
  assert.deepEqual(new Set(m.labels.map(t=>t.words)),new Set(['枫园六舍','枫园七舍']))
  const base=place('fengyuan')
  for(let n=1;n<=14;n++){
    const name='枫园'+n+'舍'
    assert.deepEqual(findPlaces('campus',name),[base],name)
    const v=namedView(base,name)
    assert.equal(v.slug,n<4?'dorms':n<=10?'east':n<14?'north':'fourteen')
    assert.ok(Number.isFinite(surface.floor(...v.start.walk)))
  }
  assert.equal(namedView(base,'公主楼').slug,'fourteen')
})

test('枫园十四舍六组双阳台，三五层有实心栏板，两翼楼梯间高于正楼',()=>{
  const e=b.doors[0].wall
  assert.equal(b.floors,7)
  close(e.frame.x,court.x)
  close(e.frame.z,court.z)
  const {z}=probe(m=>towerWall(m,b,e))
  for(let k=0;k<6;k++){
    const x=(k-2.5)*stackSpacing
    for(const u of [x-.833,x+.833]){
      for(const j of [2,4])assert.ok(z(u,b.y+j*b.pitch+.637,3,4)>1.38)
      for(const j of [3,5,6])assert.ok(z(u,b.y+j*b.pitch+.637,3,4)<.2)
    }
  }
  const {y}=probe(m=>contextBlock(m,b))
  for(const u of [-24,24])assert.ok(y(...court.world(u,18.806))>b.h+2.921)
  assert.ok(y(...court.world(0,-3))<b.h+1.8)
})

test('十四舍院内坡道连到楼口，栏杆和突出墙面的阳台不能穿过',()=>{
  for(let i=0;i<=32;i++){
    const t=i/32
    assert.ok(Number.isFinite(surface.floor(...court.world(...rampEdge(0,t)))))
    for(const s of [-1,1])assert.ok(!Number.isFinite(surface.floor(...court.world(...rampEdge(s,t)))))
    assert.ok(Number.isFinite(surface.floor(...court.world(0,1+10*t))))
  }
  for(const u of [-9,9])assert.ok(!Number.isFinite(surface.floor(...court.world(u,1.298))))
})

test('三舍沿坡错开，西翼门前为平地。深檐下有五间阳台和四幅镂空花墙',()=>{
  const plan=plans.find(b=>b.id===mapleThree)
  const {width,frame:f}=plan.doors[0].wall
  close(f.x,front.x);close(f.z,front.z)
  const m=new Model()
  contextBlock(m,plan)
  assert.deepEqual(m.labels.map(l=>l.words),['枫园三舍'])
  const {z}=probe(m=>mapleThreeWall(m,plan,width))
  const {y,pitch:p}=plan
  for(let j=1;j<=4;j++){
    for(let k=0;k<5;k++){
      const x=-9.494+(k+.5)*3.172
      assert.ok(z(x,y+j*p+.337)>1.3)
      assert.ok(z(x+.273,y+j*p+1.226)<.251)
    }
    const lo=y+j*p+.137
    assert.ok(z(7.956,lo+.81)>.87)
    assert.ok(z(8.045,lo+.81)<.08)
  }
  assert.ok(z(5.343,y+3.197)>3.24)
  for(const q of [[5.36,2.73],[-7.422,8.664],[-.759,2.075]])assert.equal(surface.floor(...front.world(...q)),null)
  for(const u of [-9,-6,0,5,8])for(const v of [3.6,5,7]){
    const [x,z]=front.world(u,v)
    close(r.meshHeight(x,z),mapleApron)
    assert.ok(Number.isFinite(surface.floor(x,z)))
  }
  assert.ok(r.meshHeight(...front.world(34,14))<mapleApron-2.612)
  const card=place('fengyuan')
  assert.equal(namedView(card,'枫园三舍门牌').slug,'third')
  assert.equal(namedView(card,'三舍花墙').slug,'breeze')
})

test('十四舍东翼的楼梯间有独立回折墙。两道护栏之间能走到正厅',()=>{
  const [l,r,z]=eastStair
  assert.equal(surface.floor(...court.world((l+r)/2,z-.38)),null)
  const {y}=probe(m=>contextBlock(m,b))
  for(const j of [0,2,4,6])close(y(...court.world(l+1.94,z+.176),b.y+b.pitch*j+2.406),b.y+b.pitch*j+2.128)
  for(let i=0;i<=16;i++){
    const [x,z]=rampEdge(0,i/16)
    assert.ok(x>14&&x<17)
    for(const dx of [-2,2])assert.ok(Number.isFinite(surface.floor(...court.world(x+dx,z))))
  }
})
