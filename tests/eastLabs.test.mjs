import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { place, namedView, findPlaces } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { Model } from '../src/world/mesh.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { songNine } from '../src/world/songyuanNine.ts'
import { hydraulic, hydraulicBase, spring, camber, modelHallId, halfSpan, modelPaths, hydraulicPaving, serviceSheds } from '../src/world/hydraulicPlan.ts'
import { pave } from '../src/world/pavement.ts'
import { practiceCourt } from '../src/world/practiceCourt.ts'
import { practice, practiceId, pad, apron, entrance, opening, start, end, count, tread, landing, deck } from '../src/world/practicePlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin')),surface=new WalkingSurface(relief,data)
const plan=id=>blockPlan(data.buildings.find(([k])=>k===id),data,relief)

test('原机电排灌楼西侧两翼夹着门廊，院徽和六个金字位于二三楼之间',()=>{
  const m=new Model(),b=plan(practiceId),p=place('songyuan')
  contextBlock(m,b)
  assert.equal(b.floors,5)
  for(const q of ['实验教学中心','机电排灌楼']){
    assert.ok(findPlaces('schools',q).includes(p))
    assert.equal(namedView(p,q).slug,'practice')
  }
  const [badge,name]=['动力与机械学院院徽','实验教学中心'].map(w=>m.labels.find(l=>l.words===w))
  assert.ok(badge.draw&&name.draw)
  const local=l=>practice.local(l.pos[0],l.pos[2])
  assert.ok(local(badge)[0]<local(name)[0])
  close(badge.pos[1],name.pos[1])
  close(local(name)[1],5.281)
  const {y}=probe(null,[m])
  const at=(x,z)=>y(...practice.world(x,z))
  assert.ok(at(entrance,8.615)>pad+deck+3)
  assert.equal(at(entrance,9.835),undefined)
  assert.ok(at(13,7)>21&&at(-13,7)>21)
  assert.ok(at(15.83,.874)>at(-14.382,1.271)+1.32)
})

test('从九教转子院外沿宽阶到实验教学中心，三条线路上行下行的落脚点都在踏步顶面',()=>{
  const {y}=probe(m=>{practiceCourt(m);songNine(m)})
  for(const u of [entrance,entrance-2.98,entrance+2.98]){
    const check=(v,expected)=>{
      const p=practice.world(u,v)
      close(surface.floor(...p),expected)
      close(y(...p,pad+deck+.41),expected)
    }
    for(let i=0;i<count-1;i++)check(start+(i+.5)*tread,pad+landing(i+1))
    check(end+.289,pad+apron)
    check(start-.831,pad+deck)
    const a=practice.world(u,18.732),b=practice.world(u,5.637)
    for(const [p,q] of [[a,b],[b,a]]){
      const t=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(t[0]-q[0],t[1]-q[1]),0)
    }
  }
  for(const side of [-1,1])assert.equal(surface.floor(...practice.world(entrance+side*opening,10)),null)
  for(const u of [-10.371,-6.664,-2.531,-.891]){
    for(let v=19.32;v<28;v+=.364){
      const p=practice.world(u,v),level=y(...p,4)
      close(Math.max(relief.meshHeight(...p),level??0),surface.floor(...p),.032)
    }
  }
})

test('水工大厅为单跨拱顶，三排钢窗前后有进深，南面两条支路在门前与路边连通',()=>{
  const b=plan(modelHallId),p=place('songyuan')
  for(const q of ['水工大厅','水工模型实验大厅'])assert.equal(namedView(p,q).slug,'model')
  assert.equal(namedView(p,'水工实验楼').slug,'hydraulic')
  assert.equal(b.floors,1)
  for(const id of serviceSheds)assert.ok(plan(id).h<b.h-5.7)
  close(b.w,70.91)
  close(b.d,2*halfSpan)
  const {y}=probe(m=>{
    contextBlock(m,b)
    for(const path of modelPaths)pave(m,relief,path,hydraulicPaving,0xdedded,4)
  })
  for(const u of [-33.5,1,31.762])for(const v of [-21,-15.4,-8.47,0,8.47,15.4,21]){
    close(y(...hydraulic.world(u,v)),hydraulicBase+spring+camber*(1-(v/halfSpan)**2))
  }
  const {z}=probe(m=>m.at(0,-hydraulicBase,0,-hydraulic.yaw,()=>{
    m.at(-hydraulic.x,0,-hydraulic.z,0,()=>contextBlock(m,b))
  }))
  for(const u of [-27.5,-12.5,7.5,27.5]){
    for(const t of [2.18,5.741,9.016])close(z(u+.078,t,26),halfSpan+.032)
    for(const t of [1.23,5.08,8.219])assert.ok(z(u,t,26)>halfSpan+.15)
  }
  for(const u of [-22.5,22.5]){
    let previous
    for(let v=21.935;v<=31.115;v+=.069){
      const xy=hydraulic.world(u,v),h=surface.floor(...xy)
      assert.ok(Number.isFinite(h)&&(!previous||Math.abs(h-previous)<.125))
      if(v<29.922)close(h,y(...xy,5))
      previous=h
    }
  }
})
