import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { findPlaces, namedView, place } from '../src/places.ts'
import { Model } from '../src/world/mesh.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { courtyard, flats, singles, suites } from '../src/world/residencePlan.ts'
import { clinic, clinicId, threshold, landing, front, tread, lowerStart, lowerTread } from '../src/world/clinicPlan.ts'
import { boguanId, boguan, landing as porchDepth, porch, pier as pillar, columnDepth, steps as flankingSteps, tread as porchTread, sill as porchSill } from '../src/world/boguanPlan.ts'
import { boguanWall, boguanCourt } from '../src/world/boguan.ts'
import { clinicCourt, clinicEntry } from '../src/world/clinic.ts'
import { expressId, express, ground, apron, front as glassFront, edge } from '../src/world/meiExpressPlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const plan=id=>blockPlan(data.buildings.find(([key])=>key===id),data,relief)

test('梅园快递中心两处门址共用长挑檐，门前台阶与道路相接',()=>{
  const b=plan(expressId),m=new Model()
  contextBlock(m,b)
  const {y}=probe(null,[m])
  const doors=b.entries.map(e=>e.u).sort((a,b)=>a-b)
  assert.equal(doors.length,2)
  close(doors[0],-16.4)
  close(doors[1],.45)
  const sign=m.labels.find(l=>l.words==='武汉大学（梅园）快递服务中心')
  assert.ok(sign?.draw)
  const [sx,sz]=express.local(sign.pos[0],sign.pos[2])
  close(sx,doors[1]-(doors[1]-doors[0])/8)
  assert.ok(sz>glassFront+.67&&sign.pos[1]>ground+3)
  for(const u of [...doors,sx]){
    const a=express.world(u,13),p=express.world(u,glassFront+.85)
    close(y(...p),ground+apron)
    close(surface.floor(...p),ground+apron)
    close(y(...express.world(u,glassFront+.57)),ground+3.828)
    const q=surface.move(a,p[0]-a[0],p[1]-a[1])
    close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
    for(let v=glassFront+.41;v<edge;v+=.219){
      const xy=express.world(u,v)
      close(y(...xy,ground+1),surface.floor(...xy))
    }
    assert.equal(surface.floor(...express.world(u,glassFront-.41)),null)
  }
  const view=namedView(place('meiyuan'),'梅园快递服务中心')
  assert.equal(view.slug,'express')
  assert.ok(Number.isFinite(surface.floor(...view.start.walk)))
})

test('文理学部校医院门诊楼比两翼高一层，门头为九根钢托，左侧院名竖排',()=>{
  const b=plan(clinicId),m=new Model()
  contextBlock(m,b)
  const {y}=probe(null,[m])
  const at=(u,v)=>y(...clinic.world(u,v))
  close(at(0,-4),threshold+19.09)
  assert.ok(at(0,-4)-at(19,-5)>4)
  assert.ok(at(0,-4)-at(-19,-9)>4)
  const [x,z]=clinic.local(0,0)
  const face=probe(b=>b.at(x,-threshold,z,-clinic.yaw,()=>clinicEntry(b)))
  for(const [x,y] of [[-6.18,14.55],[-6.02,12.547],[-6.12,11.264],[-6.13,9.841],[-6.16,8.168],[-6.15,6.265]]){
    close(face.z(x,y),1.726)
    close(face.z(-7.272,y),1.6)
  }
  // The open counters in 学 and 医 should still expose the pier below.
  close(face.z(-6.215,9.151),1.6)
  close(face.z(-6.094,7.672),1.6)
  for(const h of [3.754,7.578,10.681,14.687])close(face.z(-4.754,h+.32),2.028)
  close(face.z(-4.741,11.533),2.028)
  close(face.z(-4.741,8.498),.823)
  for(let i=-4;i<=4;i++){
    close(y(...clinic.world(i*1.091,3.249),threshold+3.433,1,1),threshold+3.442)
    if(i<4)close(y(...clinic.world((i+.5)*1.091,3.312),threshold+3.433,1,1),threshold+3.802)
  }
  const court=probe(clinicEntry)
  for(let k=0;k<4;k++){
    const sill=threshold+4.762+k*3.613
    for(let j=-2;j<=2;j++){
      const coords=clinic.world(j*1.723+.276,2.54)
      close(court.y(...coords,sill+1.114),sill)
      close(court.y(...coords,sill+.21,1,2),sill+1.822)
    }
  }
  const p=place('meiyuan')
  assert.deepEqual(findPlaces('campus','校医院'),[p])
  const view=namedView(p,'校医院')
  assert.equal(view.slug,'clinic')
  assert.ok(Number.isFinite(surface.floor(...view.start.walk)))
})

test('校医院门前上下两段台阶和侧边坡道逐段匹配步行高度',()=>{
  const {y}=probe(clinicCourt)
  const check=(u,v)=>{
    const point=clinic.world(u,v),h=surface.floor(...point)
    close(h,Math.max(y(...point),relief.meshHeight(...point)))
    return h
  }
  assert.equal(surface.floor(...clinic.world(0,.962)),null)
  close(check(0,1.241),threshold)
  for(let i=0;i<3;i++)check(0,front+tread*(i+.5))
  close(check(0,5.772),landing)
  for(let i=0;i<10;i++)check(0,lowerStart+lowerTread*(i+.5))
  for(let i=0;i<=22;i++)check(-5.42,front+.017+i*.268)
  for(let j=0;j<=20;j++)close(check(-5.42+j*.24,front-.355),threshold)
})

test('校医院两边门帘与右侧的蓝色双横条分开，坡道下沿两侧均能上台阶',()=>{
  const [x,z]=clinic.local(0,0)
  const face=probe(b=>b.at(x,-threshold,z,-clinic.yaw,()=>clinicEntry(b)))
  for(const u of [-3.812,-3.402,.128])close(face.z(u,1.622),1.015,.004)
  close(face.z(-1.51,1.622),.957,.004)
  for(const y of [1.186,1.275])close(face.z(2.897,y),.984,.003)
  close(face.z(2.897,1.241),.957,.003)
  for(const u of [-5.737,-5.6,-5.153,-4.921]){
    let [x,z]=clinic.world(u,lowerStart+.541)
    for(let i=0;i<12;i++){
      const h=surface.floor(x,z)
      const [a,b]=surface.move([x,z],clinic.s*-.117,clinic.c*-.117,h)
      close(Math.hypot(a-x,b-z),.117,.001)
      assert.ok(Math.abs(surface.floor(a,b)-h)<.152)
      x=a
      z=b
    }
  }
})

test('留学生公寓两排楼沿路错动，三号楼入院通道敞开，地图门址与推定门口分开',()=>{
  const [one,two,three]=[flats,singles,suites].map(plan)
  assert.deepEqual([one,two,three].map(p=>p.entries.length),[0,0,1])
  assert.deepEqual([one,two,three].map(p=>p.doors.length),[5,1,1])
  const tops=probe(m=>contextBlock(m,one))
  for(const e of one.doors){
    const f=e.wall.frame
    assert.ok(tops.y(...f.world(e.center,-3.65))>one.h+1.86)
    assert.ok(Number.isFinite(surface.floor(...f.world(e.center,2.336))))
  }
  const third=probe(m=>contextBlock(m,three))
  assert.equal(three.floors,7)
  for(let u=-36;u<=38;u+=2.833){
    assert.equal(third.y(...courtyard.world(u,8.457)),undefined)
    assert.ok(third.y(...courtyard.world(u,16))>three.h)
  }
  assert.ok(third.y(...courtyard.world(49.31,0))>three.h)
  const p=place('international')
  for(const n of [1,2,3]){
    const q='留学生宿舍'+n+'号楼'
    assert.deepEqual(findPlaces('campus',q),[p])
    const v=namedView(p,q)
    assert.equal(v.slug,n===3?'court':'flats')
    assert.ok(Number.isFinite(surface.floor(...v.start.walk)))
  }
})

test('博观楼西面八对窄窗，雨棚上方九根贯通竖肋之间只有八列玻璃',()=>{
  const b=plan(boguanId),e=b.entries[0],p=place('biology')
  assert.deepEqual(findPlaces('campus','博观楼'),[p])
  assert.equal(namedView(p,'博观楼').slug,'boguan')
  close(e.center,16.743)
  assert.ok(e.center>porch-5.1&&e.center<porch-4.8)
  const west=probe(m=>boguanWall(m,b,e.wall))
  for(let j=0;j<4;j++){
    const h=b.y+6.23+3.54*j
    for(let i=0;i<8;i++){
      const x=-25.27+i*5.413
      close(west.z(x,h,1),.277)
      for(const s of [-1,1])close(west.z(x+s*.52,h,1),.031)
    }
    for(let i=-4;i<=4;i++){
      close(west.z(21.809+i*.918,h,1),.652)
      if(i<4)close(west.z(21.809+(i+.5)*.918,h,1),.286)
    }
  }
})

test('博观楼南翼十一开间，高边朝向露台。东侧设备平台矮于主翼，两排风机错开',()=>{
  const b=plan(boguanId),e=b.edges[2],south=probe(m=>boguanWall(m,b,e))
  for(let i=0;i<11;i++){
    const x=-e.width/2+3.395+i*4.467
    for(let j=1;j<5;j++){
      const y=b.y+j*b.pitch+1.91
      close(south.z(x,y,1),.046)
      close(south.z(x-1.579,y,1),.44)
      close(south.z(x+1.579,y,1),.44)
    }
  }
  const {y}=probe(m=>contextBlock(m,b)),roof=(u,v)=>y(...b.frame.world(u,v))-b.y
  close(roof(7.41,27.771),20.014)
  assert.ok(roof(7.41,21.29)>roof(7.41,15.41)+1.49)
  close(roof(27.123,11.914),8.108)
  close(roof(27.123,14.079),20.014)
  assert.ok(roof(-25.3,16.183)>roof(-25.3,-9)+3.79)
  for(const [n,u,v] of [[5,23.81,-15.296],[4,24.964,-8.661]]){
    for(let i=0;i<n;i++)close(roof(u+(i-(n-1)/2)*1.626,v),9.423)
    close(roof(u+(n+1)/2*1.626,v),8.108)
  }
})

test('博观楼门柱两边都能登临，脚下高度随着绕角台阶逐级升高',()=>{
  const b=plan(boguanId),{y}=probe(m=>boguanCourt(m,b))
  close(b.y,porchSill)
  for(const s of [-1,1])assert.equal(surface.floor(...boguan.world(porch+s*pillar,columnDepth)),null)
  // The old right-hand approach now points at the relocated column.
  const a=boguan.world(24.134,9.14),beyond=boguan.world(24.134,.878)
  const hit=surface.move(a,beyond[0]-a[0],beyond[1]-a[1])
  assert.ok(boguan.local(...hit)[1]>columnDepth)
  for(const u of [16.74,20.39,22.102,25.554,26.414]){
    const a=boguan.world(u,9.632),b=boguan.world(u,1.282)
    const end=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(end[0],b[0])
    close(end[1],b[1])
    for(let j=0;j<=flankingSteps;j++){
      const p=boguan.world(u,porchDepth+porchTread*(j-.5))
      close(y(...p),surface.floor(...p))
    }
  }
})
