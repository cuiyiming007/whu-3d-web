import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { inside } from '../src/world/math.ts'
import { Skin, Model } from '../src/world/mesh.ts'
import { blockPlan, buildingModel, hasModel } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { district, firstTower, zhongke } from '../src/world/districtPlan.ts'
import { exitA, platformFrame, shaftCenters } from '../src/world/xiaohongshanPlan.ts'
import { stationShafts } from '../src/world/xiaohongshan.ts'
import { zhongkeShops } from '../src/world/zhongke.ts'
import { close,probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),r=new Relief(read('relief.bin'))
function plan(id){
  const row=data.buildings.find(([v])=>v===String(id))
  return blockPlan(row,data,r)
}

function site(id){
  const b=plan(id),m=new Model(),f=b.frame,t=f.c<0?-1:1
  contextBlock(m,b)
  if(id===firstTower)zhongkeShops(m,b)
  if(id===exitA)stationShafts(m,b)
  const hit=probe(null,[m])
  const world=(x,z)=>f.world(t*x,t*z)
  return {b,hit,words:m.labels.map(v=>v.words).join(''),labels:m.labels,
    roof:(x,z)=>hit.y(...world(x,z)),skin:(x,z)=>hit.top(...world(x,z))}
}

test('小洪山 A 口东端和四座方井分立，站棚不跨过井与井之间的空地',()=>{
  const {b,hit,words}=site(exitA)
  const at=(u,v)=>hit.y(...platformFrame.world(u,v))
  assert.equal(b.floors,1)
  assert.match(words,/小洪山站A/)
  assert.ok(!inside(b.pts,...platformFrame.world(-5,0)))
  assert.ok(inside(b.pts,...platformFrame.world(24.3,0)))
  assert.ok(at(23,.13)>b.h&&at(23,.13)<b.h+1)
  for(const u of shaftCenters)assert.equal(hit.top(...platformFrame.world(u,6.83)),Skin.grille)
  for(const u of [-14,-1,10.57]){
    assert.equal(hit.top(...platformFrame.world(u,6.83)),Skin.paving)
    close(at(u,6.83),r.meshHeight(...platformFrame.world(u,6.83))+.057)
  }
})

test('中科新苑六栋采用地图层数，一号楼靠小洪山站的裙房在主楼外单独收顶',()=>{
  const group=Object.entries(district).filter(([,s])=>s.kind==='zhongke').sort((a,b)=>a[1].unit-b[1].unit)
  assert.deepEqual(group.map(([id])=>plan(id).floors),[23,25,25,25,24,24])
  const {b,hit}=site(firstTower)
  const at=(u,v)=>hit.y(...zhongke.world(u,v))
  assert.ok(b.w<40&&b.w>38)
  assert.ok(at(7,0)>b.h)
  assert.ok(at(22,0)<b.y+8&&at(22,0)>b.y+5)
  assert.equal(at(31,0),undefined)
  for(const id of ['1144286717','1494372126']){
    const {b,roof,skin}=site(id)
    close(b.h+.51-b.y,72)
    assert.equal(roof(-8.731,-4.308),undefined)
    assert.ok(roof(-16.34,-2)>b.h+3)
    assert.equal(skin(2,7.581),Skin.membrane)
  }
})

test('洪山侧路两处楼群分层，监测中心地上二十一层，塔楼让出面向街道的弧形低层屋面',()=>{
  const {b,roof,skin}=site('173390132')
  assert.equal(b.style.skyline.floors,21)
  assert.equal(b.style.skyline.floors-b.floors,18)
  assert.ok(roof(0,-12)<b.h+1)
  assert.ok(roof(0,1)>b.y+70)
  assert.equal(skin(0,10),Skin.skylight)
  assert.deepEqual(['1494450135','1494450132','1494450136'].map(id=>plan(id).floors),[6,4,2])
})

test('青年楼红字在二层窗上，星湖园招牌在门廊上，连廊只跨过主楼和附楼之间的一小段',()=>{
  const youth=site('104373475'),guest=site('104373476')
  assert.equal(youth.words,'青年楼')
  assert.equal(guest.words,'星湖园学术交流中心')
  assert.equal(guest.b.entries.length,1)
  assert.equal(youth.b.entries.length,0)
  assert.equal(youth.b.doors.length,1)
  for(const {labels,b,roof} of [youth,guest]){
    const letter=labels[1].pos
    const diff=letter[1]-b.doors[0].sill
    assert.ok(diff>(b===youth.b?5.92:4.026))
    assert.ok(roof(...(b===youth.b?[0,15.17]:[0,19.04]))<letter[1])
  }
  assert.ok(guest.roof(9.024,-.76)>guest.b.h)
  assert.equal(guest.roof(14.02,-.67),undefined)
  assert.equal(youth.roof(-7.02,-7.45),undefined)
  assert.equal(site('104449619').b.entries.length,2)
})

test('楼梯间各角、边中点与中心都有屋面支承，天井和外墙凹角留空',()=>{
  let count=0
  for(const id of Object.keys(district)){
    const b=plan(id),m=new Model()
    assert.ok(!hasModel(id))
    assert.equal(buildingModel(id,b.info.name),'detailed')
    const base=m.platform.bind(m)
    m.platform=function(x,y,z,w,h,d,col,skin,cap,upper,...rest){
      if(skin===Skin.render&&upper===Skin.membrane){
        count++
        for(const i of [-.5,0,.5])for(const j of [-.5,0,.5]){
          const v=m.frame.world(x+i*w,z+j*d)
          assert.ok(inside(b.pts,...v)&&!b.holes.some(q=>inside(q,...v)),id+' '+v)
        }
      }
      base(x,y,z,w,h,d,col,skin,cap,upper,...rest)
    }
    contextBlock(m,b)
  }
  assert.ok(count>=75)
})
