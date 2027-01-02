import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { blockPlan } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { guiOutline } from '../src/world/guiDormPlan.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { findPlaces, namedView, place } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { guiDining } from '../src/world/guiDining.ts'
import { dining, diningBase, lowDoor, highDoor, restaurant, canteen, run, stairX, stairRun, stairs } from '../src/world/diningPlan.ts'
import { windGym } from '../src/world/windHall.ts'
import { GYM, pitchLevel } from '../src/world/gymPlan.ts'
import { guiCourts, guiyuan, refereeX } from '../src/world/guiyuan.ts'
import { windHall, windBase, windDoor, windCentral } from '../src/world/guiWestPlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const relief=new Relief(read('relief.bin'))
const data=JSON.parse(read('campus.json'))
const surface=new WalkingSurface(relief,data)
const model=probe(m=>guiDining(m,relief))

test('桂园餐厅和风雨馆旁食堂各有入口，共用一个编号',()=>{
  const p=place('guiyuan')
  for(const q of ['桂园食堂','桂园一食堂','桂园餐厅','桂园二食堂'])assert.deepEqual(findPlaces('campus',q),[p])
  for(const s of [p,p.detail.start,p.detail.parts[0].start])assert.ok(Number.isFinite(surface.floor(...s.walk)))
  const top=(u,v)=>model.y(...dining.world(u,v))-diningBase
  close(top(restaurant,28.406),13.066,.066)
  close(top(restaurant,29.14),11.02,.04)
  for(const s of [-1,1])close(top(restaurant+s*3.113,29.14),10.113,.04)
  close(top(restaurant,31.302),5.887)
  close(top(canteen,-22.512),highDoor+5.117)
})

test('桂园临街六级、东侧七级和沿墙楼梯逐级落在踏面上，转角通行',()=>{
  const ground=(x,z)=>surface.floor(...dining.world(x,z))
  const check=(u,v,high)=>{
    const p=dining.world(u,v)
    close(model.y(...p,high),surface.floor(...p))
  }
  for(let j=0;j<6;j++)check(restaurant,32.08+(j-.5)*run,3.6)
  for(let j=0;j<7;j++)check(canteen,-22.79-(j-.5)*run,6.3)
  for(let j=0;j<stairs;j++)check(stairX+(j+.5)*stairRun,-21.753,9.0)
  close(ground(restaurant,31.327),diningBase+lowDoor)
  close(ground(canteen,-21.638),diningBase+highDoor)
  for(const [u,v] of [[restaurant,30.402],[canteen,-20.717],[-32.781,-10.92],[-8.418,-27.33],[-17.028,-21.226]]){
    assert.equal(ground(u,v),null)
  }
  // The lane entrance has deep fluted piers. Back away a half step
  // from the glass to turn across the face of the porch.
  for(const u of [1.822,4.497]){
    assert.equal(ground(canteen+u,-21.691),null)
    close(ground(canteen+u,-22.223),diningBase+highDoor)
  }
  const route=[[restaurant,31.351],[restaurant,36.122],[-37.189,36.122],[-37.729,-7.211],[-37,-16.813],
    [-32.069,-24.013],[-27.3,-27.4],[canteen,-27.34],[canteen,-21.691],[canteen,-22.223],[-8.926,-22.223]]
  for(let j=1;j<route.length;j++){
    const [x,z]=dining.world(...route[j-1]),to=dining.world(...route[j])
    const end=surface.move([x,z],to[0]-x,to[1]-z)
    close(end[0],to[0],.086)
    close(end[1],to[1],.086)
  }
})

test('风雨体育馆中脊高过两排天窗，操场侧走道不穿门墙',()=>{
  const hall=probe(windGym)
  const front=windHall.world(windDoor,15.677)
  close(hall.y(...front,windBase+2),windBase+.147)
  close(surface.floor(...front),windBase+.109)
  assert.equal(surface.floor(...windHall.world(windDoor,13.327)),null)
  for(const s of [-1,1]){
    const ridge=hall.y(...windHall.world(0,0))
    const sky=hall.y(...windHall.world(0,s*6.381)),edge=hall.y(...windHall.world(0,s*14.67))
    assert.ok(ridge>sky+.427&&sky>edge+1.2)
  }
})

test('桂园九栋保留六个地图门址，补出的三处入口可区分。二舍阳台在墙后，宽檐和两座梯屋高于第六层',()=>{
  const p=place('guiyuan')
  const ids=data.buildings.filter(([id])=>/^桂园.舍$/.test(data.buildingInfo[id]?.name))
  assert.equal(ids.length,9)
  let known=0
  for(const record of ids){
    const b=blockPlan(record,data,relief),name=b.info.name
    assert.deepEqual(findPlaces('campus',name),[p])
    const part=namedView(p,name)
    assert.ok(part?.start&&Number.isFinite(surface.floor(...part.start.walk)))
    assert.equal(b.doors.length,1)
    known+=b.entries.length
    assert.equal(b.floors,/[一二三四五]/.test(name)?6:5)
    const m=new Model()
    contextBlock(m,b)
    assert.ok(m.labels.some(l=>l.words===name))
    if(name!=='桂园二舍')continue
    assert.equal(part.slug,'two')
    const {y}=probe(null,[m]),e=b.entries[0].wall,at=(x,z,start)=>y(...e.frame.world(x,z),start)
    const x=-e.width*7/16
    // A vertical ray inside the opening lands on the slab behind
    // the projected rail on every storey.
    for(let i=0;i<6;i++){
      const h=b.y+b.pitch*i
      close(at(x+.341,-.428,h+1.963),h+.051)
      close(at(x,.151,h+1.673),h+1.037)
    }
    close(at(0,.973),b.h+.544)
    for(const u of [9.452,e.width-19.03])
      assert.ok(at(u-e.width/2,-e.frame.c*b.d+3.4)>b.h+2.1)
  }
  assert.equal(known,6)
})

test('六舍两翼、八舍东翼的凹角在步行边界和楼体上都存在，轮廓不依赖起点或绕序',()=>{
  for(const id of ['103948548','103948531']){
    const record=data.buildings.find(([key])=>key===id),raw=record[2],p=guiOutline(id,raw)
    assert.deepEqual(guiOutline(id,raw.slice().reverse()),p)
    assert.deepEqual(guiOutline(id,[...raw.slice(1),raw[0]]),p)
    const b=blockPlan(record,data,relief),{y}=probe(m=>contextBlock(m,b))
    const e=b.edges.filter(e=>e.frame.c>.92).sort((a,b)=>b.width-a.width)
    assert.equal(e.length,id==='103948548'?3:2)
    for(const {frame:f} of e.slice(1)){
      const free=f.world(0,1.231),inside=f.world(0,-1.497)
      assert.ok(Number.isFinite(surface.floor(...free)))
      assert.equal(y(...free),undefined)
      assert.equal(surface.floor(...inside),null)
      assert.ok(y(...inside)>b.h)
    }
  }
})

function guiFacade(id){
  const b=blockPlan(data.buildings.find(row=>row[0]===id),data,relief)
  const {wall:{frame},center,sill}=b.doors[0]
  const [x,z]=frame.world(center,0)
  const view=probe(m=>m.at(0,-sill,0,-frame.yaw,()=>m.at(-x,0,-z,0,()=>contextBlock(m,b))))
  return {b,view}
}

test('桂园五舍门牌下是有进深的门厅，窗台、墙裙和底层阳台均不封住入口',()=>{
  const {view:v}=guiFacade('103948546')
  close(v.z(0,1.44),-3.406)
  for(const s of [-1,1]){
    assert.ok(v.z(s*1.312,1.383)<-2)
    close(v.z(s*3.546,1.424),.082)
    close(v.y(s*.451,-1.042,1.022),.165)
    close(v.y(s*3.882,1.226,3.521),3.34)
    close(v.y(s*3.974,1.226,4.941),4.828)
  }
  close(v.y(2.756,-.406,2.371),2.168)
  assert.equal(v.z(0,1.7,1.2,1.5),undefined)
})

test('桂园七舍的外机短托架和窗下的晾晒架分开，空框中可以望见地面',()=>{
  const {b,view:v}=guiFacade('103948544')
  const {wall,center,sill}=b.doors[0]
  const p=wall.width/13,x=-p*5-center,level=b.y-sill+b.pitch
  const bar=level+.959-.152
  close(v.y(x,.642,bar+.264),bar+.035)
  assert.ok((v.y(x,.416,bar+.264)??0)<bar-1)
  close(v.y(x+.888,.331,bar+.264),bar+.037)
  for(const s of [-1,1]){
    const fan=x-p*.5+s*.492
    close(v.y(fan,.304,level+2.556),level+b.pitch*.468+.552)
  }
})

test('印记高于檐口，石拱有深度，背巷橱窗和浅山墙不封楼梯',()=>{
  const food=new Model()
  guiDining(food,relief)
  const seal=food.labels.find(q=>q.words==='桂园')
  const [x,y,z]=seal.pos,[u,v]=dining.local(x,z)
  close(u-restaurant,9.865)
  close(y-diningBase,8.673)
  close(v,28.602)
  assert.ok(seal.h>1.9*seal.w)
  assert.equal(model.top(...dining.world(restaurant,29.189)),Skin.marble)
  const top=(u,v)=>model.y(...dining.world(u,v))-diningBase
  for(const s of [-1,1]){
    close(top(canteen+4.994*s,-22.487),highDoor+4.823)
    close(top(restaurant+5.61*s,32.212),5.891)
  }
  close(top(canteen-6.807,-22.926),highDoor+4.981)
  assert.equal(surface.floor(...dining.world(canteen-6.807,-21.51)),null)
  for(const k of ['seal','stall']){
    const {start}=place('guiyuan').detail.parts.find(v=>v.slug===k)
    assert.ok(Number.isFinite(surface.floor(...start.walk)))
  }
})

test('风雨馆通高窗的门址和金字门厅相隔三跨，站在绿垫前能走到门口',()=>{
  const m=new Model()
  windGym(m)
  const q=m.labels.find(l=>l.words==='体'&&l.ink==='#c2a45c')
  const [x,y,z]=q.pos,[u,v]=windHall.local(x,z)
  close(u,windDoor)
  close(y-windBase,3.284)
  close(v,14.197)
  assert.ok(u-windCentral>18&&u-windCentral<22)
  for(const s of [-1,1]){
    assert.equal(surface.floor(...windHall.world(u+s*.873,15.03)),null)
    const a=windHall.world(u+s*.209,16.873),b=windHall.world(u+s*.209,14.635)
    const end=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(end[0],b[0])
    close(end[1],b[1])
  }
})

test('桂园操场的裁判梯落在六张网外侧，留出场间走道',()=>{
  const field=probe(m=>guiyuan(m,data))
  const p=place('gym')
  for(const [name,slug] of [['桂园操场','pitch'],['桂园排球场','pitch'],['风雨馆门口','wind-door']]){
    const view=namedView(p,name)
    assert.equal(view.slug,slug)
    assert.ok(Number.isFinite(surface.floor(...view.start.walk)))
  }
  for(const {x,z,basket} of guiCourts(data)){
    if(basket)continue
    const pos=(delta)=>GYM.world(x-Math.sin(.031)*delta,z-Math.cos(.031)*delta)
    const foot=pos(refereeX)
    close(field.y(...foot),pitchLevel+1.395)
    assert.equal(surface.floor(...foot),null)
    assert.ok(Number.isFinite(surface.floor(...pos(7.238))))
  }
})
