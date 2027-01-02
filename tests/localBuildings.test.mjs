import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { findPlaces, namedView, place } from '../src/places.ts'
import { inside } from '../src/world/math.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { Model } from '../src/world/mesh.ts'
import { contextBlock } from '../src/world/context.ts'
import { localBuildings, sense } from '../src/world/localPlan.ts'
import { health, healthLevel, tianyuan, hallLevel, lobby, landing, rampHeight } from '../src/world/westServicesPlan.ts'
import { suppliesDoor, entrySteps } from '../src/world/annexPlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const blocks=Object.fromEntries(Object.keys(localBuildings).map(id=>{
  const b=blockPlan(data.buildings.find(([key])=>key===id),data,relief)
  return [b.style.local.kind,b]
}))

test('校内配套楼保留地图门址，推定的入口单独记录，步行能抵达各处门前',()=>{
  assert.equal(Object.keys(blocks).length,Object.keys(localBuildings).length)
  for(const [kind,b] of Object.entries(blocks)){
    const mapped=['postdoc','branch','supplies','collection'].includes(kind)?1:['post','tianyuan','westMarket'].includes(kind)?2:0
    assert.equal(b.entries.length,mapped,kind)
    assert.equal(b.doors.length,mapped||1,kind)
    if(mapped)assert.equal(b.doors,b.entries)
    for(const e of b.doors){
      assert.ok(e.error<.06,kind)
      if(kind==='postdoc'){
        // The middle bay comes forward to meet the original door node.
        close(e.wall.width,10,.125)
        assert.ok(!inside(data.woodlandMask[b.id],...e.wall.frame.world(e.center,-1.402)))
        assert.ok(inside(b.pts,...e.wall.frame.world(e.center,-1.402)))
      }
      const f=e.wall.frame,a=f.world(e.center,4.6),z=f.world(e.center,.92)
      const end=surface.move(a,z[0]-a[0],z[1]-a[1])
      close(end[0],z[0])
      close(end[1],z[1])
      if(kind==='tianyuan'&&e.role==='yes')close(surface.floor(...end),e.sill+landing)
      else if(kind==='health')close(surface.floor(...end),e.sill+lobby)
      else assert.ok(Math.abs(surface.floor(...end)-e.sill)<.4,kind)
    }
  }
  const {club}=blocks
  close(club.y+club.pitch,club.doors[0].level+.23)
})

function aboveWall(kind){
  const b=blocks[kind],s=sense(b.frame)
  const {y}=probe(m=>contextBlock(m,b))
  return (u,v)=>y(...b.frame.world(u*s,v*s))-b.h
}

test('东科技楼的弧形屋面露出低三角平台，制造实验室有高低两跨',()=>{
  const east=aboveWall('science'),shop=aboveWall('workshop')
  close(east(-12,-4),.074)
  close(east(-12,4),1.397)
  close(east(-13,10),3.83)
  close(shop(0,-4),3.665)
  assert.ok(shop(1,3)>shop(1,7)&&shop(1,3)<1.35)
})

test('喷灌实验室弧顶、八一路市场双坡顶和邮政室、后勤楼的屋面错台',()=>{
  const lab=aboveWall('irrigation'),market=aboveWall('market')
  close(lab(0,0),2.291)
  close(lab(0,4),lab(0,-4))
  close(market(0,0),2.176)
  assert.ok(market(0,4)>market(0,-4)&&market(0,4)<lab(0,4))
  const post=aboveWall('post'),office=aboveWall('office')
  close(post(5,-2),1.089)
  close(post(-3,3),.074)
  for(const x of [-30,30])close(office(x,0),1.771)
  close(office(0,0),.074)
})

import { campusRoads } from '../src/world/streets.ts'

test('桂子路转弯经过双坡楼、十一教和错位双翼，双侧铺装全程通行',()=>{
  const gable=aboveWall('service'),offset=aboveWall('staggered')
  close(gable(0,0),.51+2.644+.097)
  close(gable(0,6),gable(0,-6))
  assert.ok(gable(0,6)<gable(0,2))
  close(offset(-6.932,3.264),.536)
  close(offset(13,-8),.134)
  const b=blocks.service,road=campusRoads(data).find(r=>r.name==='桂子路'&&r.near(b.frame.x,b.frame.z).distance<35)
  for(const block of [blocks.service,blocks.staggered])
    for(const p of block.pts)assert.ok(road.near(...p).distance>5.4)
  for(let d=0;d<=road.length;d+=.375)
    for(const u of [-4.78,-3.3,0,3.3,4.78])
      assert.notEqual(surface.floor(...road.point(d,u)),null)
})

test('工学部门诊部三层，台阶与右侧坡道都接到不锈钢柱后的同一扇门',()=>{
  assert.equal(blocks.health.floors,3)
  const walk=(f,points)=>{
    let prev=f.world(...points[0])
    for(const p of points.slice(1)){
      const [a,b]=f.world(...p)
      prev=surface.move(prev,a-prev[0],b-prev[1])
      close(prev[0],a)
      close(prev[1],b)
    }
  }
  const pts=[[12.134,6.292],[11.971,1.426],[.283,1.425],[.32,7.412]]
  walk(health,pts)
  walk(health,pts.slice().reverse())
  const clinic=probe(m=>contextBlock(m,blocks.health))
  for(let i=0;i<=23;i++){
    const x=2.76+i*.268,a=health.world(x,1.532)
    close(clinic.y(...a,healthLevel+1),healthLevel+rampHeight(x))
    close(surface.floor(...a),healthLevel+rampHeight(x))
  }
  for(const [kind,f,datum,top,z] of [['tianyuan',tianyuan,hallLevel,landing,2.977],
    ['health',health,healthLevel,lobby,2.746]]){
    const {y}=probe(m=>contextBlock(m,blocks[kind]))
    for(let i=0;i<=3;i++){
      const a=f.world(0,z-.165+i*.33)
      close(y(...a,datum+1),datum+top-.148*i)
      close(surface.floor(...a),y(...a,datum+1))
    }
  }
  for(const x of [-2.344,2.344])assert.equal(surface.floor(...health.world(x,2.294)),null)
  for(const x of [-2.719,2.719])assert.equal(surface.floor(...tianyuan.world(x,1.342)),null)
  assert.equal(surface.floor(...health.world(5.34,2.433)),null)
  assert.equal(surface.floor(...health.world(9.641,4.187)),null)
})

test('田园食堂转角、罩棚立字与窗外白框分离，屋顶风机和蓝色设备间位于屋面以上',()=>{
  const b=blocks.tianyuan
  assert.equal(b.floors,2)
  const {y}=probe(m=>contextBlock(m,b))
  const roof=aboveWall('tianyuan')
  assert.ok(roof(-13.371,4.547)>1.65)
  assert.ok(roof(8.412,-9.19)>1.62)
  close(y(...tianyuan.world(0,1.47)),hallLevel+4.45)
  for(let i=0;i<4;i++){
    const centre=(i-1.5)*1.188
    const pieces=Array.from({length:12},(_,j)=>y(...tianyuan.world(centre-.4+.07*j,2.303)))
    assert.ok(pieces.filter(h=>h>hallLevel+5.2).length>4)
  }
})

test('田园西区保留新一栋转折的两道屋脊、相邻宿舍的两种平屋面和博士后公寓屋顶分区',()=>{
  const turn=aboveWall('westOne'),postdoc=aboveWall('postdoc')
  assert.ok(turn(-7,2.606)>3.82)
  assert.ok(turn(18.319,-4.213)>2.96)
  assert.ok(turn(-7,-3.041)<1.56)
  close(aboveWall('westFour')(5,4),.091)
  close(aboveWall('westTwo')(-11,4),1.258)
  assert.ok(postdoc(-15,-4.896)>.579)
  assert.ok(postdoc(-15,0)<.213)
})

test('工学部集贸市场主跨高过侧廊，东入口两行金字，右侧印务店招牌不重复到另一门',()=>{
  const roof=aboveWall('westMarket')
  close(roof(0,-2.256),3.648)
  assert.ok(roof(0,-18.32)>1.95)
  assert.ok(roof(-23,3)<.67)
  const m=new Model()
  contextBlock(m,blocks.westMarket)
  const signs=m.labels.filter(l=>l.ink!=='#6f4823')
  assert.deepEqual(signs.map(l=>l.words),['集贸市场','工学部','华兴印务'])
  const [low,high,shop]=signs
  assert.ok(high.pos[1]>low.pos[1])
  close(low.pos[0],high.pos[0])
  assert.ok(shop.pos[2]<low.pos[2]-3.5)
})

test('梅园邮政室按文理学部服务目录标名，主次门牌各自对齐门址',()=>{
  const b=blocks.post,m=new Model()
  contextBlock(m,b)
  const title='文理学部邮政室'
  for(const query of [title,'武汉大学邮政室','梅园邮政室']){
    const [p]=findPlaces('campus',query)
    assert.equal(namedView(p,query).venue.title,title)
  }
  for(const d of b.doors){
    const sign=m.labels.find(l=>l.words===(d.role==='main'?title:'邮政室'))
    const [x,,z]=sign.pos
    const [u,v]=d.wall.frame.local(x,z)
    close(u,d.center)
    assert.ok(v>0&&Math.abs(u)+sign.w/2<d.wall.width/2)
  }
})

test('从地图搜索附近楼房可落在对应楼前，到达推定或已记录的入口',()=>{
  for(const [kind,anchor,query] of [
    ['club','lida','工会办公楼'],['office','meiyuan','后勤楼'],['post','meiyuan','梅园邮政室'],
    ['power','guiyuan','水电大厅'],['science','guiyuan','东科技楼'],['seminar','guiyuan','军事教研室'],
    ['market','gengzi','八一路生鲜市场'],['irrigation','hubin','喷灌实验室'],['workshop','hubin','先进制造与人工智能实验室'],
  ]){
    const p=place(anchor),b=blocks[kind]
    assert.deepEqual(findPlaces('campus',query),[p],query)
    const v=namedView(p,query)
    assert.equal(namedView(p,v.venue.title),v)
    const [x,,z]=v.venue.pin
    assert.ok(inside(b.pts,x,z),query)
    const {walk,face}=v.start,door=b.doors[0],f=door.wall.frame
    const [lateral,depth]=f.local(...face)
    close(lateral,door.center)
    close(depth,.165)
    const end=f.world(door.center,1.06)
    const reached=surface.move(walk,end[0]-walk[0],end[1]-walk[1])
    close(reached[0],end[0])
    close(reached[1],end[1])
  }
})

test('梅园二路门前的台阶与落脚高度逐级对应，坡顶的平屋只抬高一段',()=>{
  const b=blocks.supplies,s=entrySteps,f=suppliesDoor
  const {y}=probe(m=>contextBlock(m,b))
  for(let i=0;i<=s.n;i++){
    const p=f.world(.013,s.depth+(i-.5)*s.tread)
    close(surface.floor(...p),s.h-i*s.rise)
    close(y(...p,s.h+1.42),s.h-i*s.rise)
  }
  const bank=aboveWall('branch')
  assert.ok(bank(12,.3)>bank(-8,.3)+.76)
})

test('扬波路边院楼的四段屋脊围出空地，外专楼按四层，活动中心保留折角',()=>{
  const arts=aboveWall('artsWing'),retired=aboveWall('retired'),guest=aboveWall('guestHouse')
  for(const [x,z] of [[-6.117,1],[13.954,0],[4,-8.282],[-11,8.49]])close(arts(x,z),2.65)
  assert.ok(arts(4,-5)<1.31)
  assert.ok(Number.isNaN(arts(4,2)))
  assert.ok(Number.isNaN(retired(7,8)))
  assert.ok(retired(-6,-5)>2.26&&retired(-13,10)>1.92)
  assert.equal(blocks.guestHouse.floors,4)
  assert.ok(guest(-7,-3)>guest(5,0)+1.46)
})

test('珞珈山路第五连锁店入口和沿街店名各有一处，店名在入口上方',()=>{
  const m=new Model()
  contextBlock(m,blocks.facultyShops)
  const signs=m.labels.map(l=>l.words)
  assert.deepEqual(signs,['金麦坊','兴业银行','超市入口','珞珈自强超市 第五连锁店'])
  const [entry,title]=m.labels.slice(2)
  assert.ok(title.pos[1]>entry.pos[1]+1.32&&title.w>entry.w*4)
  assert.equal(typeof title.draw,'function')
})

test('街面的六处门前可按名称落地，同名超市能按分店区分',()=>{
  for(const [kind,anchor,query] of [
    ['supplies','meiyuan','饮食服务中心'],['branch','meiyuan','农行'],['collection','biology','中国典型培养物保藏中心'],
    ['guestHouse','information','外专楼'],['retired','lida','老年大学'],['facultyShops','lida','第五连锁店'],
  ]){
    const p=place(anchor),b=blocks[kind]
    assert.deepEqual(findPlaces('campus',query),[p],query)
    const v=namedView(p,query),[x,y,z]=v.venue.pin
    assert.equal(namedView(p,v.venue.title),v)
    assert.ok(inside(b.pts,x,z)&&y>b.h,query)
    const {walk,face}=v.start,door=b.doors[0]
    const [u,w]=door.wall.frame.local(...face)
    close(u,door.center)
    close(w,.165)
    const end=door.wall.frame.world(door.center,1.26)
    const reached=surface.move(walk,end[0]-walk[0],end[1]-walk[1])
    close(reached[0],end[0])
    close(reached[1],end[1])
  }
  assert.equal(namedView(place('songyuan'),'第八连锁店').slug,'shop')
  const octagon=namedView(place('biology'),'八角楼')
  assert.equal(octagon.slug,'octagon')
  assert.ok(surface.floor(...octagon.start.walk)!=null)
  const low=place('hydraulics').detail.parts.find(v=>v.slug==='east')
  assert.equal(low.venue,undefined)
  assert.ok(surface.floor(...low.start.walk)!=null)
})
