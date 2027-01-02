import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, Raycaster } from 'three'
import { Relief } from '../src/world/terrain.ts'
import { boundsOf, inside } from '../src/world/math.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { blockPlan, buildingModel, hasModel } from '../src/world/contextPlan.ts'
import { boguanId, boguanDecks } from '../src/world/boguanPlan.ts'
import { first, levels } from '../src/world/lakeDormPlan.ts'
import { stairHeads } from '../src/world/contextRoof.ts'
import { contextBlock } from '../src/world/context.ts'
import { probe, close } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),r=new Relief(read('relief.bin'))
const plans=data.buildings.map(record=>blockPlan(record,data,r))
const blocks=plans.filter(b=>!hasModel(b.id))
const material=new MeshBasicMaterial()
const solid=(b,p)=>inside(b.pts,...p)&&!b.holes.some(h=>inside(h,...p))

test('保留来源数据，核对楼层、高度、墙面、屋顶颜色及门址，独立模型不叠加通用外壳',()=>{
  const unique=new Set(data.buildings.map(([id])=>id))
  assert.equal(unique.size,data.buildings.length)
  assert.equal(blocks.length+data.buildings.filter(([id])=>hasModel(id)).length,unique.size)
  assert.ok(blocks.length>600)
  const fields=Object.values(data.buildingInfo)
  assert.equal(fields.filter(v=>v.height).length,8)
  assert.equal(fields.filter(v=>v.roof).length,48)
  assert.equal(fields.filter(v=>v.wall).length,7)
  const extra=new Set(data.songyuan.blocks)
  const doors=added=>Object.entries(data.buildingInfo).filter(([id])=>extra.has(id)===added)
    .flatMap(([,v])=>v.entrances??[])
  assert.equal(doors(false).length,212)
  assert.equal(doors(true).length,7)
  assert.equal(unique.size,821)
  assert.equal(data.buildings.filter(([,n])=>n>0).length,46)
  const recorded=new Set(data.buildings.filter(([,n])=>n>0).map(([id])=>id))
  assert.deepEqual(blocks.filter(b=>b.floors>=23&&recorded.has(b.id)).map(b=>b.id).sort(),
    ['1144286715','1144286716','1144286717','1144286719','1494372125','1494372126'])
  assert.equal(blocks.filter(b=>b.info.roof===0xcc7b60).length,37)
  for(const b of blocks){
    const [,n]=data.buildings.find(([id])=>id===b.id)
    if(b.id==='127192215'){
      // A duplicate 3号楼. Preserve both original fields in campus.json.
      assert.equal(n,25)
      assert.equal(b.info.height,72)
      assert.equal(b.floors,7)
      assert.ok(b.h-b.y>20&&b.h-b.y<23)
    }else{
      if(n)assert.equal(b.floors,n,b.id)
      if(b.info.height)close(b.h+.51-b.y,b.info.height)
    }
    assert.equal(b.entries.length,b.info.entrances?.length??0)
    for(const e of b.entries)assert.ok(e.error<=2.8&&Number.isFinite(e.level),b.id)
  }
})

test('逐面检查外墙及天井内壁法向，山坡地基下缘埋入地形，上缘承接屋面',()=>{
  const ray=new Raycaster()
  // Front faces only. The regular app draws both sides, but lighting still
  // depends on each wall facing out, including inward courtyard returns.
  for(const b of blocks){
    const m=new Model()
    contextBlock(m,b)
    const chunks=m.chunks(material,b.id)
    // Include the near-only draw calls. A missing dimension can leave
    // perfectly finite vertices while projecting an entire facade far
    // outside its footprint (for example a colour as the depth).
    const margin=b.id==='103948558'?10.5:b.id===boguanId?5.74:b.style.gui||b.id===first?8.12:4.12 // 路灯与入口铺地
    const top=b.style.skyline?b.y+b.style.skyline.height+.25:b.h+6+(b.id===first?levels[0].rise*b.pitch:0)
    for(const {mesh} of chunks){
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        const [u,v]=b.frame.local(p.getX(i),p.getZ(i))
        assert.ok(Math.abs(u)<=b.w/2+margin&&Math.abs(v)<=b.d/2+margin,b.id)
        const y=p.getY(i)
        if(b.id==='182357912'&&y>=top){
          // 十七舍东翼高出一层。只有入口上方的四根斜梁和避雷针越过此限。
          const [a,c]=b.style.song.entry.frame.local(p.getX(i),p.getZ(i))
          assert.ok(Math.abs(a+.393)<3.831&&Math.abs(c+4.198)<3.851&&y<top+3.84,b.id)
        }else assert.ok(y>b.low-3&&y<top,b.id)
      }
    }
    const [{mesh}]=chunks
    const {index,attributes:{surface,position}}=mesh.geometry
    assert.ok(index.array.every(i=>i<position.count),b.id)
    assert.ok(position.array.every(Number.isFinite)&&surface.array.every(Number.isFinite),b.id)
    for(const [edge,{frame:f,width:w}] of b.edges.entries()){
      // At the middle of the east wall and around its two returns the
      // equipment terrace is lower than the five-storey street front.
      const top=b.id===boguanId&&[3,4,5].includes(edge)?boguanDecks(b).height:b.h
      assert.ok(solid(b,f.world(0,-.031))&&!solid(b,f.world(0,.031)),b.id)
      const n=Math.ceil(w*2)
      for(let i=0;i<=n;i++){
        const h=r.meshHeight(...f.world(w*(i/n-.5),0))
        assert.ok(h>b.low-1.47&&h<top,b.id)
      }
      const [x,z]=f.world(0,.247)
      ray.ray.direction.set(-f.s,0,-f.c)
      ray.far=.272
      for(const y of [b.low-.399,top-.158]){
        ray.ray.origin.set(x,y,z)
        assert.ok(ray.intersectObject(mesh).length,b.id)
      }
    }
    for(let i=0;i<surface.count;i++){
      if([Skin.facade,Skin.loggia,Skin.academic].includes(surface.getZ(i))){
        // Uphill bays may start on a higher floor. At every vertex the
        // procedural window grid must agree with the actual floor datum.
        const v=surface.getY(i)
        assert.ok(Number.isInteger(v)&&v>=0&&v<=b.floors,b.id)
        close(position.getY(i),b.y+v*b.pitch)
      }
    }
  }
})

test('十八组二十五处内院在底图中闭合，普通楼群的天井上方没有楼板和楼梯间',()=>{
  const holes=Object.values(data.courts)
  assert.equal(holes.length,18)
  assert.equal(holes.flat().length,25)
  for(const [id,,p] of data.buildings)
    for(const ring of data.courts[id]??[])assert.ok(ring.length>=3&&ring.every(q=>inside(p,...q)),id)
  for(const b of blocks){
    if(!b.holes.length)continue
    const {y}=probe(m=>contextBlock(m,b))
    for(const ring of b.holes){
      const {x,z,width,depth}=boundsOf(ring)
      let samples=0
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        const u=x+i*width/8,v=z+j*depth/8
        if(!inside(ring,u,v))continue
        assert.equal(y(u,v,160,-1,220),undefined,b.id)
        samples++
      }
      assert.ok(samples>0,b.id)
    }
  }
  for(const b of blocks)for(const {x,z,width,depth} of stairHeads(b))
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      assert.ok(solid(b,b.frame.world(x+i*width,z+j*depth)),b.id)
})

test('梅园三种屋顶分开，四五舍的四座绿色楼梯间高于平屋面，六舍上空没有长脊',()=>{
  const hostel=blocks.filter(b=>b.style.mei)
  assert.equal(hostel.length,6)
  for(const b of hostel){
    const m=new Model()
    contextBlock(m,b)
    const {y}=probe(null,[m])
    const roof=(u,v)=>y(...b.frame.world(u,v))
    assert.ok(m.labels.some(l=>l.words===b.info.name))
    if(/^梅园[一二三]舍$/.test(b.info.name)){
      assert.ok(roof(0,0)>b.h+3.774)
      assert.ok(roof(0,0)>roof(0,4)+1)
      assert.ok(roof(0,0)>roof(b.w/2-.42,0)+1)
    }else if(/^梅园[四五]舍$/.test(b.info.name)){
      close(roof(3.686,1),b.h+.074)
      for(const s of [-1,1])assert.ok(roof(0,4.4*s)>b.h+2.9)
    }else{
      for(const u of [-15.42,1.457,7.69])close(roof(u,1.17),b.h+.074)
      assert.ok(roof(-14.24,5.73)>b.h+1.89)
    }
  }
})

test('坡侧首排窗台、玻璃和外机沿整扇宽度离地，街道另一端的入口不随整栋楼抬升',()=>{
  let windows=0,raised=0
  for(const b of blocks){
    for(const e of b.entries){
      assert.ok(e.width>.762&&Math.abs(e.center)+e.width/2<=e.wall.width/2)
      assert.ok(e.sill>=e.level&&e.sill-e.level<.2,b.id)
    }
    const m=new Model()
    contextBlock(m,b)
    const {position:p,surface:s}=m.chunks(material,b.id)[0].mesh.geometry.attributes
    for(let i=0;i<s.count;i++){
      const k=s.getZ(i)
      const bay=k===Skin.facade||k===Skin.academic||k===Skin.loggia
      if(!bay&&k!==Skin.glass&&k!==Skin.compressor)continue
      if(s.getX(i+1)<=s.getX(i)||s.getY(i+1)!==s.getY(i))continue
      const n=bay?s.getX(i+1)-s.getX(i):1
      const x=p.getX(i),z=p.getZ(i),dx=(p.getX(i+1)-x)/n,dz=(p.getZ(i+1)-z)/n
      const radius=k===Skin.academic?.392:k===Skin.loggia?.44:bay?.256:.5
      const sill=p.getY(i)+(bay?b.pitch*(k===Skin.academic?.189:k===Skin.loggia?.268:.278):0)
      for(let j=0;j<n;j++){
        for(const t of [-1,-.5,0,.5,1]){
          const a=j+.5+t*radius
          const ground=r.meshHeight(x+a*dx,z+a*dz)
          assert.ok(sill>ground,b.id+' '+k+' '+sill+' / '+ground)
        }
        if(bay){
          windows++
          if(s.getY(i)>0)raised++
        }
      }
      i+=3
    }
  }
  assert.ok(windows>16000&&raised>3000)
})

test('校界以内的每条建筑轮廓使用独立模型或有针对性的楼体，凹角不会从树木简图读回',()=>{
  // Classify by the centre of the oriented footprint, including the
  // records replaced by dedicated meshes. A complex can span several IDs.
  const campus={custom:0,detailed:0,context:0},outside={...campus}
  for(const b of plans){
    const counts=inside(data.campus,b.frame.x,b.frame.z)?campus:outside
    const model=buildingModel(b.id,b.info.name)
    if(counts===campus)assert.notEqual(model,'context',b.id)
    counts[model]++
  }
  assert.deepEqual(campus,{custom:107,detailed:279,context:0})
  assert.deepEqual(outside,{custom:37,detailed:135,context:263})
  for(const [id,coarse] of Object.entries(data.woodlandMask)){
    const original=data.buildings.find(([key])=>key===id)[2]
    assert.ok(original.length>coarse.length,id)
    for(const [x,z] of coarse)assert.ok(original.some(([a,b])=>x===a&&z===b),id)
  }
})
