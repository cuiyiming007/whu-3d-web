import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Vector3 } from 'three'
import { Model, Skin } from '../src/world/mesh.ts'
import { lakeName } from '../src/world/lakeDiningName.ts'
import { tablet } from '../src/world/memorialStone.ts'
import { specimenWash } from '../src/world/specimenWash.ts'
import { weatheredWash } from '../src/world/towerWash.ts'
import { inscription } from '../src/world/gateLettering.ts'
import { pedestal } from '../src/world/physicsMemorial.ts'
import { cut, pave } from '../src/world/pavement.ts'
import { well } from '../src/world/dormCourts.ts'
import { pairedGardens } from '../src/world/pairedGardens.ts'
import { xs, zs } from '../src/world/terrain.ts'

const material=new MeshBasicMaterial()

test('天井压条和九号楼花木在近景延迟生成前后都有相同的位置和颜色',()=>{
  function surfaces(mode,build){
    const m=new Model(mode)
    build(m)
    return m.chunks(material,'两种加载顺序',520,99,true).map(chunk=>{
      chunk.load?.()
      const g=chunk.mesh.geometry
      return [g.index.array,...Object.values(g.attributes).map(a=>a.array)]
    })
  }
  for(const draw of [m=>well(m,0,0),m=>pairedGardens(m,9)]){
    const reference=surfaces('immediate',draw),loaded=surfaces('deferred',draw)
    assert.equal(reference.length,2)
    assert.equal(loaded.length,2)
    for(const [i,piece] of loaded.entries())
      for(const [j,a] of piece.entries())
        assert.ok(Buffer.from(a.buffer,a.byteOffset,a.byteLength)
          .equals(Buffer.from(reference[i][j].buffer,reference[i][j].byteOffset,reference[i][j].byteLength)),
          `第 ${i+1} 组网格的第 ${j+1} 项数据不同`)
  }
})

function check(model,count){
  const [{mesh:{geometry}}]=model.chunks(material,'网格')
  const {index,attributes:{position,normal}}=geometry
  assert.equal(index.count,count*3)
  for(let i=0;i<index.count;i+=3){
    const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(position,index.getX(i+j)))
    const n=b.sub(a).cross(c.sub(a))
    assert.ok(n.lengthSq()>1e-16)
    for(let k=i;k<i+3;k++)assert.ok(n.dot(new Vector3().fromBufferAttribute(normal,index.getX(k)))>0)
  }
  return geometry
}

test('四角面任意一边收尖后只有一个三角形，正面和纹理方向保留',()=>{
  const a=[0,0,0],b=[1,0,0],c=[.5,1,0]
  for(const points of [[a,a,b,c],[a,b,b,c],[a,b,c,c],[a,b,c,a]]){
    const m=new Model()
    m.quad(...points,0xbaafaa,Skin.render,2,3)
    const {surface}=check(m,1).attributes
    for(let i=0;i<surface.count;i++){
      assert.ok([0,2].includes(surface.getX(i))&&[0,3].includes(surface.getY(i)))
      assert.equal(surface.getZ(i),Skin.render)
    }
  }
})

test('两端收尖的椭球和有平底的半球在极点不重叠',()=>{
  for(const half of [false,true]){
    const m=new Model()
    m.ellipsoid(0,0,0,1.2,2,1,0xbbbbbb,8,6,half)
    check(m,8*(half?11:10))
  }
})

test('道路和地面网格顶点重合时，每个交点只出现一次',()=>{
  const square=[[0,0],[1,0],[1,1],[0,1]]
  assert.deepEqual(cut(square,1,1,1),[[0,0],[1,0],[0,1]])
  assert.deepEqual(cut(square,1,1,1+1e-13),[[0,0],[1,0],[0,1]])
  assert.deepEqual(cut(square,-1,-1,-1),[[1,0],[1,1],[0,1]])
})

test('短弯道两端的横截线相交时，铺装分成两个朝上且不重叠的三角区',()=>{
  const flat={heights:new Float32Array(xs.length*zs.length),meshHeight:()=>0}
  const pts=[[-32.3,347.35],[-32.8,346.95],[-33.5,348.5],[-34,348.1]]
  const m=new Model()
  pave(m,flat,pts,.07,0xffffff,Skin.paving)
  const [{mesh:{geometry}}]=m.chunks(material,'弯道')
  const {index,attributes:{position}}=geometry
  let area=0
  for(let i=0;i<index.count;i+=3){
    const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(position,index.getX(i+j)))
    const dy=b.sub(a).cross(c.sub(a)).y
    assert.ok(dy>0)
    area+=dy/2
  }
  // The crossing is at both midpoints. Each triangle covers one
  // quarter of the parallelogram spanned by the two directions.
  assert.ok(Math.abs(area-(.5*1.15+.4*1.2)/2)<.0001)
})

test('铸铜管两端封口与侧壁分开受光，圆台的收分也参与反光',()=>{
  const m=new Model()
  m.beam([0,0,0],[0,1,0],.24,0x716c5b,8,.145,Skin.patina)
  const {position,normal,surface}=check(m,28).attributes
  let end=0,start=0
  for(let j=0;j<position.count;j++){
    const a=normal.getY(j)
    if(position.getY(j)===0&&a===-1)start++
    else if(position.getY(j)===1&&a===1)end++
    else assert.ok(a>.08&&a<.1)
    assert.ok(Math.abs(surface.getX(j)-normal.getX(j))<.005)
    assert.ok(Math.abs(surface.getY(j)-normal.getZ(j))<.005)
  }
  assert.equal(end,8)
  assert.equal(start,8)
})

test('物理学院像的鼻尖和卷发在转弯处保持外侧受光，远近两层都没有翻面',()=>{
  const m=new Model()
  pedestal(m)
  const parts=m.chunks(material,'物理学院像')
  assert.equal(parts.length,2)
  checkCarving(parts)
})

test('湖滨食堂金字的细笔画在转角连续，凸起的正面和侧边都朝外受光',()=>{
  const m=new Model()
  lakeName(m)
  checkCarving(m.chunks(material,'湖滨金字'),Skin.patina)
})

function checkCarving(parts,skin=Skin.carving){
  assert.ok(parts.length)
  const point=new Vector3(),e=new Vector3(),f=new Vector3(),n=new Vector3()
  for(const part of parts){
    const {attributes:{position,normal,surface},index}=part.mesh.geometry
    let count=0
    for(let j=0;j<index.count;j+=3){
      const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2)
      if(surface.getZ(a)!==skin)continue
      point.fromBufferAttribute(position,a)
      e.fromBufferAttribute(position,b).sub(point)
      f.fromBufferAttribute(position,c).sub(point)
      n.fromBufferAttribute(normal,a).add(point.fromBufferAttribute(normal,b)).add(point.fromBufferAttribute(normal,c))
      assert.ok(e.cross(f).normalize().dot(n.normalize())>.1,`第 ${j/3} 面`)
      count++
    }
    assert.ok(count>100)
  }
}

test('标本楼、水塔和纪念碑表面的斑痕贴住墙身，相邻三角形不翻折',()=>{
  const wall=new Model(),stone=new Model()
  specimenWash(wall,13.35,20.365,-.964,4.931)
  specimenWash(wall,8.352,20.363,0,0,true)
  for(let i=0;i<8;i++)weatheredWash(wall,i,1.387,.041,.682,4.817,0xe3daba)
  check(wall,2*(53*64+33*57+29*39+18*28+6*9*14))
  tablet(stone)
  checkCarving(stone.chunks(material,'六一纪念碑').filter(p=>
    p.mesh.geometry.getAttribute('surface').array.some((n,i)=>i%3===2&&n===Skin.carving)))
})

test('有折角的石面沿棱边分别受光，纹理和上下颜色对齐',()=>{
  const m=new Model()
  m.folded([0,0,0],[2,0,.54],[2,1,0],[0,1,.33],0xc0b8a8,Skin.weathered,2,1,.83)
  const {position,normal,surface,tint}=check(m,2).attributes
  const get=(att,k)=>new Vector3().fromBufferAttribute(att,k)
  for(const [i,j] of [[0,3],[2,4]]){
    for(const att of [position,surface,tint])assert.deepEqual(get(att,i),get(att,j))
    assert.ok(get(normal,i).dot(get(normal,j))<.9)
  }
})

test('牌坊两面题字的笔画急转时，内侧转角不会压过下一笔',()=>{
  for(const seal of [false,true]){
    const m=new Model()
    inscription(m,seal)
    const [{mesh:{geometry}}]=m.chunks(material,'题字')
    const {index,attributes:{position}}=geometry
    for(let i=0;i<index.count;i+=3){
      const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(position,index.getX(i+j)))
      assert.ok(b.sub(a).cross(c.sub(a)).z>0)
    }
  }
})

test('校门背面六个篆字保留各自的字高，工字低于相邻的農、理，笔画不串格',()=>{
  const m=new Model()
  inscription(m,true)
  const [{mesh:{geometry}}]=m.chunks(material,'背面篆字')
  const {position}=geometry.attributes
  const spans=Array.from({length:6},()=>({low:Infinity,high:-Infinity}))
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i)
    const j=Math.round(x/1.077+2.5)
    assert.ok(j>=0&&j<6&&Math.abs(x-(j-2.5)*1.077)<.31)
    spans[j].low=Math.min(y,spans[j].low)
    spans[j].high=Math.max(y,spans[j].high)
  }
  // The fine border above the writing is 34 cm above this origin.
  assert.ok(spans.every(s=>s.high<.341&&s.low>-.51&&s.high-s.low>.53))
  const [,farm,work,science]=spans
  assert.ok(work.low>farm.low+.05&&work.high<farm.high-.09)
  assert.ok(work.high<science.high-.025)
  assert.ok(spans[0].low<-.40&&spans[5].low<-.40)
  geometry.dispose()
})

test('灰浆墙雨痕按檐高归一。横向压顶没有纵向湿带，局部线脚保留截取区间',()=>{
  const model=new Model()
  model.box(0,-2,0,7,16,8,0xdbd1c2,Skin.washed)
  model.wall(0,14,4,3,.32,0xc2b79d,Skin.washed,3,.376)
  model.wall(0,0,-4,8,12,0xc5bbaa,Skin.ceramic)
  const {attributes:{surface,normal,position}}=check(model,16)
  for(let i=0;i<surface.count;i++){
    const v=surface.getY(i)
    const y=position.getY(i)
    if(surface.getZ(i)===Skin.ceramic)assert.equal(v,y)
    else if(Math.abs(normal.getY(i))>.995)assert.equal(v,.5)
    else if(i<24)assert.equal(v,y===14?1:0)
    else assert.ok(Math.abs(v-(y>14?.376:0))<1e-5)
  }
})

test('平面轮廓按实际顶点精度去掉共线耳尖，同时保留有宽度的窄边',()=>{
  function lip(d){
    const m=new Model()
    m.at(650,0,1185,0,()=>{
      m.polygon([[2,0],[2,1],[0,1],[0,0],[1,-d]],20,0xffffff,Skin.membrane)
    })
    return m
  }
  check(lip(.000002),2)
  check(lip(.00049),3)
})
