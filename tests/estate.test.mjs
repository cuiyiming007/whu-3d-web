import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { blockPlan, buildingModel } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { roundHouses, projection, radius } from '../src/world/dongzhongPlan.ts'
import { buildingOutline } from '../src/world/wingPlan.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { hipAxis } from '../src/world/luonanPair.ts'
import { estates } from '../src/world/estatePlan.ts'
import { inside } from '../src/world/math.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { close,probe } from './measure.mjs'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const records=data.buildings.filter(([id])=>Object.hasOwn(estates,id))
const blocks=records.map(rec=>blockPlan(rec,data,relief))

const ofKind=kind=>blocks.filter(b=>b.style.estate.kind===kind)
function look(b){
  const m=probe(mesh=>contextBlock(mesh,b))
  const s=b.frame.c<0?-1:1
  const pos=(x,z)=>b.frame.world(x*s,z*s)
  return {height:(x,z)=>m.y(...pos(x,z)),skin:(x,z)=>m.top(...pos(x,z))}
}

test('住宅轮廓只建一次，保留地图层数。出屋面小间四边都在屋面内',()=>{
  assert.equal(blocks.length,Object.keys(estates).length)
  for(const b of blocks){
    assert.equal(buildingModel(b.id),'detailed')
    assert.equal(b.style.estate,estates[b.id])
    assert.ok(!b.style.local&&!b.style.edgeRoof&&!b.style.outbuilding&&!b.style.skyline)
    const count=records.find(([id])=>id===b.id)[1]
    if(count)assert.equal(b.floors,count,b.id)
    const model=new Model(),platform=model.platform.bind(model)
    model.platform=function(x,y,z,w,h,d,color,skin,cap,finish,...rest){
      if(finish===Skin.membrane&&skin===Skin.render){
        for(const i of [-.5,0,.5])for(const j of [-.5,0,.5]){
          const pt=model.frame.world(x+i*w,z+j*d)
          assert.ok(inside(b.pts,...pt)&&!b.holes.some(r=>inside(r,...pt)),b.id+' '+pt)
        }
      }
      platform(x,y,z,w,h,d,color,skin,cap,finish,...rest)
    }
    contextBlock(model,b)
  }
})

test('茶港门内两列长楼中六栋是红瓦，两种长度的挑窗向南，平顶一栋保留三个梯屋',()=>{
  const red=ofKind('redRow').filter(b=>b.frame.x<0)
  assert.equal(red.length,6)
  for(const b of red){
    const {height,skin}=look(b)
    assert.equal(b.info.roof,0xcc7b60)
    assert.equal(skin(.603,2.424),Skin.flatTile)
    assert.ok(height(.73,-.132)>height(.73,3.871)+1.039)
    const unit=b.w/b.style.estate.units
    close(height(unit*.5,b.d/2+.77),b.h+.399)
    assert.equal(height(.01,b.d/2+.99),undefined)
  }
  const b=ofKind('greyRow')[0],{height}=look(b)
  close(height(.2,.1),b.h+.074)
  for(const x of [-14.12,-2.82,9.574])assert.ok(height(x,-2.652)>b.h+1)
})

test('体育馆西侧七栋错角楼的凸起朝向随平面翻转，长楼北墙凹槽敞开',()=>{
  const rows=ofKind('stagger')
  assert.equal(rows.length,7)
  assert.equal(rows.filter(b=>b.style.estate.mirror).length,2)
  for(const b of rows){
    const s=b.style.estate.mirror?-1:1,{height}=look(b)
    assert.ok(height(s*1.5,-6.73)>b.h+1.93)
    assert.equal(height(-s*5.863,-6.73),undefined)
    assert.ok(height(3.141*s,7.98)>b.h)
    assert.equal(height(-6.185*s,8.1),undefined)
  }
  for(const b of ofKind('notched')){
    const {height}=look(b)
    assert.equal(height(21.775,-5.68),undefined)
    if(b.style.estate.units===4)assert.equal(height(7.383,-5.68),undefined)
    else assert.ok(height(7.383,-5.68)>b.h)
  }
})

test('珞南二门与珞南门旁的长楼各有四段弧墙，楼顶和步行边界都跟随圆弧',()=>{
  const surface=new WalkingSurface(relief,data)
  for(const [id,{axis,side,centres,outline}] of Object.entries(roundHouses)){
    const b=blocks.find(v=>v.id===id),m=probe(mesh=>contextBlock(mesh,b))
    assert.equal(b.pts,outline)
    assert.equal(buildingOutline(id,[]),outline)
    assert.equal(centres.length,4)
    for(const x of centres){
      const arc=side+projection+radius
      const tip=axis.world(x,arc-.13)
      assert.ok(inside(outline,...tip))
      assert.ok(!inside(outline,...axis.world(x+radius,arc-.13)))
      assert.equal(surface.floor(...tip),null)
      assert.ok(surface.floor(...axis.world(x,arc+1.34))!=null)
      assert.ok(m.y(...axis.world(x,arc+.31))>b.h+.57)
      assert.equal(m.y(...axis.world(x,arc+.61)),undefined)
      assert.equal(m.y(...axis.world(x+3.076,arc+.12)),undefined)
    }
  }
})

test('李达故居东侧短楼北面还原空地，原始四角轮廓不改',()=>{
  const b=ofKind('officeRow')[0]
  const plan=data.buildings.find(([id])=>id===b.id)[2]
  const {height}=look(b)
  assert.ok(b.d>11&&b.d<12)
  const open=b.frame.world(0,-10.327)
  assert.ok(inside(plan,...open))
  assert.equal(height(0,-10.327),undefined)
  assert.ok(new WalkingSurface(relief,data).floor(...open)!=null)
})

test('东中区的错排长楼檐下分成两段，背面保留四个凸出的楼梯间和其间的凹口',()=>{
  for(const b of ofKind('splitBays')){
    const {height}=look(b)
    for(const x of [-20.56,-7.012,7,20.738])assert.ok(height(x,x<0?-6.25:-3.526)>b.h+1.396)
    assert.equal(height(-13.911,-7.62),undefined)
    assert.equal(height(14.216,-4.775),undefined)
    assert.equal(height(-5.7,8.218),undefined)
    assert.ok(height(5.7,8.218)>b.h)
  }
})

test('珞北二路前后八座楼的端墙退进，楼梯出屋面，长楼的天沟与彩钢盖板错开',()=>{
  const rows=ofKind('shortWing')
  assert.equal(rows.length,8)
  for(const b of rows){
    const {height}=look(b)
    for(const x of [-11.16,11.16]){
      assert.ok(height(x,-2)>b.h)
      assert.equal(height(x,3),undefined)
      assert.ok(height(x*.36,-3.363)>b.h+1.14)
    }
    assert.ok(height(4.43,6.118)>b.h)
  }
  const plate=ofKind('patched').find(b=>b.style.estate.patch)
  const {skin,height}=look(plate)
  assert.equal(skin(-6.26,.318),Skin.sheet)
  assert.equal(skin(4.326,.218),Skin.membrane)
  assert.ok(height(-6.26,.318)>height(4.326,.218)+.28)
})

test('珞南六路两侧双坡顶不截断，天井两面凹槽分开，社区点位留门',()=>{
  const pitched=ofKind('redRow').filter(b=>b.frame.x>0)
  assert.equal(pitched.length,2)
  for(const b of pitched){
    const {height,skin}=look(b)
    for(const x of [-25,-7,17,25]){
      assert.ok(height(x,-.137)>height(x,4.737)+1.28)
      assert.equal(skin(x,-2.481),Skin.flatTile)
    }
  }
  const deep=ofKind('deepWings').find(b=>b.w>50)
  const {height}=look(deep)
  for(const x of [-17.8,0,17.87])assert.equal(height(x,5.911),undefined)
  for(const x of [-9.622,9.572])assert.equal(height(x,-6.343),undefined)
  assert.ok(height(.063,-6.442)>deep.h+1.651)
  const office=ofKind('officeEnd')[0]
  assert.equal(office.doors.length,1)
  assert.ok(office.doors[0].wall.frame.c>.9)
  assert.ok(office.doors[0].error<.11)
})

test('南三区四栋长楼的透花窗在北侧梯间，向阳面留大窗',()=>{
  const screens=blocks.filter(b=>b.style.estate.screen)
  assert.equal(screens.length,4)
  for(const b of screens){
    const m=new Model(),wall=m.wall.bind(m)
    const strip=new Set()
    m.wall=function(x,y,z,w,h,col,skin,...rest){
      if(skin===Skin.screen){
        assert.ok(m.frame.c<-.91)
        assert.ok(h>2.1&&h<2.62)
        strip.add(m.frame.x)
      }
      wall(x,y,z,w,h,col,skin,...rest)
    }
    contextBlock(m,b)
    assert.equal(strip.size,4)
  }
})

test('南三区七、八栋的两半屋脊同高，北面四座短脊到谷底收头，两端有斜坡',()=>{
  const blocks=ofKind('linkedHip')
  assert.equal(blocks.length,2)
  const m=probe(mesh=>{for(const b of blocks)contextBlock(mesh,b)})
  const height=(x,z)=>m.y(...hipAxis.world(x,z))
  close(blocks[0].h,blocks[1].h,.001)
  const spring=blocks[0].h+.723
  const ridge=height(-3.331,-6.96)
  for(const sign of [-1,1]){
    for(const d of [.831,3.331,14.617,29.74]){
      close(height(sign*d,-6.96),ridge)
      close(height(sign*d,-5.93),spring+(.333*7.626))
      assert.equal(m.top(...hipAxis.world(sign*d,-5.93)),Skin.flatTile)
    }
    for(const x of [sign<0?-6.957:7.29,sign*32.379]){
      assert.ok(height(x,-9.467)>spring+2.29)
      close(height(x,-16.337),spring+.333*1.247)
      assert.equal(height(x,-17.879),undefined)
    }
    close(height(sign*37.122,-6.22),spring+.333*3.913)
    assert.ok(height(sign*19.918,-6.504)>ridge+.19)
    assert.equal(height(sign*20.411,-16.488),undefined)
  }
  assert.ok(height(.053,-6.96)>ridge+.128)
})

test('九区四道前凸、十四栋三处直槽，屋面翻修和楼后两处梯间各自留边',()=>{
  const rows=ofKind('luodong')
  assert.equal(rows.length,17)
  const roof=id=>look(rows.find(b=>b.id===id))
  const {height}=roof('1478816035')
  for (const [x,z] of [[-16.182,2.33],[.144,3.83],[15.724,5.923]]){
    assert.equal(height(x,z),undefined)
    assert.ok(height(x-1.617,z)>0)
    assert.ok(height(x+1.617,z)>0)
  }
  const one=rows.find(b=>b.id==='1478705994')
  for(const x of [-7.862,7.598])assert.ok(look(one).height(x,-3.431)>one.h+1.572)
  assert.equal(look(one).height(0,-3.431),undefined)
  for(const [id,x] of [['103745613',8.318],['103745620',-17.345]]){
    assert.equal(roof(id).skin(x,1.369),Skin.sheet)
    assert.equal(roof(id).skin(-x,1.369),Skin.membrane)
  }
})

test('南三区梯间逐单元出屋面，十和十九栋为双坡，二十栋保留中央凹口',()=>{
  const long=ofKind('southSlab')
  assert.equal(long.length,18)
  for(const b of long){
    const {height}=look(b),n=b.style.estate.units
    const unit=(b.id==='103639635'?64.031:b.w)/n
    for(let i=0;i<n;i++)assert.ok(height((i+.5-n/2)*unit,1.86-b.d/2)>b.h+1.147)
  }
  const gables=ofKind('clayGable')
  assert.equal(gables.length,2)
  for(const b of gables){
    const {height,skin}=look(b)
    for(const x of [-22,0,22]){
      close(height(x,3.339),height(x,-3.339))
      assert.ok(height(x,0)>height(x,3.339)+.879)
      assert.equal(skin(x,3.339),Skin.flatTile)
    }
  }
  const {height}=look(ofKind('southCourt')[0])
  assert.equal(height(.225,6.456),undefined)
  for(const x of [-6.147,6.147])assert.ok(height(x,6.456)>0)
})
