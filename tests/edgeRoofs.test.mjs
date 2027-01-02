import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { blockPlan,hasModel } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { edgeRoofs } from '../src/world/edgeRoofPlan.ts'
import { Skin } from '../src/world/mesh.ts'
import { close,probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),r=new Relief(read('relief.bin'))
function house(id){
  const record=data.buildings.find(([key])=>key===String(id))
  const b=blockPlan(record,data,r)
  const hit=probe(m=>contextBlock(m,b)),s=b.frame.c>0?1:-1
  const p=(x,z)=>b.frame.world(s*x,s*z)
  return {b,roof:(x,z)=>hit.y(...p(x,z)),skin:(x,z)=>hit.top(...p(x,z))}
}

test('珞南六路东侧十六栋主脊方向一致，南北凹口留空，三栋保留不对称转角',()=>{
  for(let id=1492233383;id<=1492233398;id++){
    const {b,roof,skin}=house(id)
    const southCut=id===1492233384||id===1492233385,northCut=id===1492233395
    assert.equal(b.pts.length,southCut||northCut?10:12)
    assert.equal(skin(1,2.3),Skin.roof)
    assert.ok(roof(0,.572)>roof(0,4.84)+1.65)
    assert.ok(roof(0,.572)>roof(b.w/2-1.51,.572)+1.5)
    for(const x of [-8,8]){
      if(southCut&&x<0)assert.equal(roof(x,6.63),undefined)
      else close(roof(x,6.63),b.h+.074)
      if(northCut&&x>0)assert.equal(roof(x,-6.46),undefined)
      else close(roof(x,-6.46),b.h+.074)
    }
    assert.equal(roof(0,6.83),undefined)
    assert.equal(roof(0,-6.6),undefined)
  }
})

test('珞南门西侧七栋保留两翼，偏置短房分两段收顶，细轮廓不重复生成外壳',()=>{
  for(const [id,s] of Object.entries(edgeRoofs)){
    assert.ok(!hasModel(id))
    const {b,roof}=house(id)
    assert.equal(b.style.edgeRoof,s)
    assert.ok(!b.info.roof&&!b.style.outbuilding&&!b.style.local)
    if(s.kind==='bays'){
      assert.equal(b.pts.length,12)
      for(const x of [-11,11]){
        assert.ok(roof(x,2.42)>b.h+1.44)
        assert.ok(roof(x,2.42)<roof(0,0)-1.03)
        assert.equal(roof(x,-1.1),undefined)
      }
    }
    if(s.kind==='small'){
      assert.ok(roof(-3.5,-1.566)>b.h+1.949&&roof(2.489,1.679)>b.h+2.122)
      assert.equal(roof(-6,4),undefined)
      assert.equal(roof(5,-4),undefined)
    }
  }
})

test('北侧蓝顶三面围合，长房顺坡落地，星园食堂北端保留露天平台',()=>{
  for(const id of [306232323,1387843584,306232322]){
    const {b,roof,skin}=house(id)
    assert.equal(b.floors,1)
    assert.equal(skin(5,b.d*.37),Skin.sheet)
    assert.ok(roof(5,0)>roof(5,b.d*.37)+.68)
  }
  const {roof,skin,b}=house(104373483)
  close(roof(0,-13),b.h+.074)
  assert.equal(skin(-19,-12),Skin.sheet)
  assert.equal(skin(23,-12),Skin.sheet)
  assert.equal(skin(0,2),Skin.sheet)
  assert.ok(roof(-16.698,-11)>roof(20,-11))
})

test('北侧折角房和老年活动中心在转角处收成连续屋谷，内侧无悬空屋面',()=>{
  for(const [id,u,v,x,z,material] of [
    [1478425348,-6.598,6.39,-8.37,-4,Skin.sheet],
    [104450163,-21.11,4.605,-22.45,-3,Skin.flatTile],
  ]){
    const {b,roof,skin}=house(id)
    assert.equal(roof(3,-4),undefined)
    assert.ok(roof(u,v)>b.h+1.37)
    assert.ok(roof(x,z)>b.h+1.27)
    assert.ok(roof(10,v-.32)>roof(10,v+3.2)+.48)
    assert.equal(skin(10,v+2),material)
  }
})

test('街道口的两栋塔楼从裙房上收进，中科开物按五层商业上盖十八层办公建模',()=>{
  const kai=house(104450814),a=kai.b
  assert.deepEqual(a.style.skyline.courses,[5.4,4.8,4.8,4.2,4.2])
  assert.equal(a.style.skyline.floors-a.floors,18)
  close(a.h+.51-a.y,23.4)
  close(kai.roof(-1,7)-a.y,93.95)
  assert.ok(kai.roof(-8,-13)-a.y<23.41)
  const sakura=house(106474222)
  assert.equal(sakura.b.style.skyline.floors,28)
  const top=sakura.b.y+sakura.b.style.skyline.height
  // The band above the window wall is hollow on the inside.
  close(sakura.roof(-4,14.888),top,.06)
  assert.ok(sakura.roof(-4,9)<top-4.18)
  assert.ok(sakura.roof(14,9)>top-6)
  // The oblique notch behind the shops must remain open to the sky.
  assert.equal(sakura.roof(13.342,-10.362),undefined)
  assert.ok(sakura.roof(13.29,-8.23)>top-6)
})

test('珞珈山宾馆弧面前缘后退，丰颐大酒店塔楼与斜向低厅错开',()=>{
  const lodge=house(1478816025)
  const sample=(x,z)=>lodge.roof(5+x*Math.cos(.587)+z*Math.sin(.587),-1-x*Math.sin(.587)+z*Math.cos(.587))
  assert.equal(lodge.b.style.skyline.floors,17)
  const top=lodge.b.y+lodge.b.style.skyline.height
  close(sample(0,-7),top)
  close(sample(16,4.34),top)
  close(sample(-16,4.34),top)
  assert.ok(sample(0,4.34)<top-40)
  const hotel=house(104453198)
  assert.ok(hotel.roof(21,-4)>hotel.b.y+54)
  assert.ok(hotel.roof(-10,0)>hotel.b.y+16&&hotel.roof(-10,0)<hotel.b.y+18)
  assert.equal(hotel.skin(-7,3),Skin.roof)
})
