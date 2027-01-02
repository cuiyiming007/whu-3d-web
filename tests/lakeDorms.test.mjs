import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { place, findPlaces, namedView } from '../src/places.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { contextBlock } from '../src/world/context.ts'
import { newLakeWall } from '../src/world/lakeNew.ts'
import { pairedWall, secondWall } from '../src/world/lakePairs.ts'
import { first, second, levels, riseFor, fourth, fifth, paired, thirteen, fourteen,
  jointDoor, jointLevel, jointSteps, fourthDoor, fourthLevel } from '../src/world/lakeDormPlan.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),r=new Relief(read('relief.bin'))
const surface=new WalkingSurface(r,data)
function plan(id){
  return blockPlan(data.buildings.find(b=>b[0]===id),data,r)
}

test('团山蝶楼与当今的一舍分开搜索，两栋同名建筑的步行落点相隔百米以上',()=>{
  const p=place('hubin'),tuan=place('butterfly')
  for(const word of ['湖滨一舍','湖滨1舍','湖滨学生一舍']){
    assert.deepEqual(findPlaces('classic',word),[p])
    assert.equal(namedView(p,word).slug,'first')
  }
  assert.deepEqual(findPlaces('classic','原湖滨一舍'),[tuan])
  const {walk}=namedView(p,'湖滨一舍').start
  assert.ok(Math.hypot(walk[0]-tuan.walk[0],walk[1]-tuan.walk[1])>100)
  for(const name of ['湖滨一舍','湖滨二舍','湖滨十舍','湖滨十三舍','湖滨14舍']){
    const {start}=namedView(p,name)
    assert.ok(Number.isFinite(surface.floor(...start.walk)))
  }
})

test('湖滨一舍四个单元和三处连接部逐段下坡，屋面盖严且不重叠',()=>{
  const b=plan(first),m=new Model()
  contextBlock(m,b)
  const {y}=probe(null,[m])
  assert.ok(m.labels.some(t=>t.words==='湖滨1舍'))
  const corner=b.edges.map(e=>e.frame.world(-e.width/2,0))
  const area=pts=>Math.abs(pts.reduce((v,[x,z],i)=>{
    const [a,c]=pts[(i+1)%pts.length]
    return v+x*c-z*a
  },0))*.5
  let total=0,prev=Infinity
  for(const {ring,rise} of levels){
    const p=ring.map(i=>corner[i])
    total+=area(p)
    const [x,z]=p.reduce(([u,v],[x,z])=>[u+x/p.length,v+z/p.length],[0,0])
    const h=y(x,z)
    close(h,b.h+rise*b.pitch+.074)
    assert.ok(h<prev)
    prev=h
  }
  close(area(b.pts),total)
  for(const [i,e] of b.edges.entries()){
    const h=y(...e.frame.world(0,-.741))
    close(h,b.h+riseFor(i)*b.pitch+.074)
  }
  assert.equal(b.entries.length,0)
  close(b.doors[0].level+.23,b.y+.5*b.pitch)
})

test('湖滨一舍坡上是圆牌和折叠门，坡下蓝牌与玻璃门开在不同朝向的墙上',()=>{
  const p=place('hubin'),b=plan(first),m=new Model()
  contextBlock(m,b)
  const {y}=probe(null,[m])
  for(const [name,label,slug,e,board,h,level,fx,fy] of [
    ['湖滨1舍1、2单元','湖滨1舍\n1、2单元','joint',24,-.603,2.516,jointLevel,.352,3.299],
    ['湖滨一舍四单元','湖滨1舍','fourth-door',16,1.503,2.703,fourthLevel,.752,3.459],
  ]){
    assert.equal(namedView(p,name).slug,slug)
    const {pos,draw}=m.labels.find(t=>t.words===label)
    assert.equal(typeof draw,'function')
    const [u,v]=b.edges[e].frame.local(pos[0],pos[2])
    close(u,board)
    close(v,.103)
    close(pos[1],level+h)
    close(y(...b.edges[e-1].frame.world(fx,1.373),level+4.173),level+fy)
  }
})

test('一舍台阶、街道横坡和四单元砖坪的斜面与步行高度重合，往返不被入口挡住',()=>{
  const {y}=probe(m=>contextBlock(m,plan(first)))
  const s=jointSteps
  for(const [f,h,lanes] of [[jointDoor,jointLevel,[-.953,.217,1.675]],[fourthDoor,fourthLevel,[-.328,.71,1.758]]]){
    for(const u of lanes){
      let pt=f.world(u,9.34),level=surface.floor(...pt)
      for(let j=1;j<=142;j++){
        const v=9.34-Math.min(j,142-j)*.123
        const goal=f.world(u,v)
        const next=surface.move(pt,goal[0]-pt[0],goal[1]-pt[1],level)
        close(next[0],goal[0],.0001)
        close(next[1],goal[1],.0001)
        const t=surface.floor(...next,level)
        assert.ok(Number.isFinite(t)&&Math.abs(t-level)<.204)
        if(j===71)close(t,h)
        pt=next
        level=t
      }
    }
  }
  for(const u of [-1.829,.09,1.937]){
    for(let j=0;j<s.n;j++){
      const p=jointDoor.world(u,s.edge+(j+.5)*s.run/s.n)
      close(y(...p,jointLevel+1),jointLevel-j*s.rise)
      close(y(...p,jointLevel+1),surface.floor(...p))
    }
    for(const t of [.175,.57,.802]){
      const p=jointDoor.world(u,s.edge+s.run+s.toe*t)
      close(y(...p,jointLevel+1),surface.floor(...p))
    }
  }
  for(const u of [-4.078,-2.568,.584,2.922,3.127])for(const v of [1.014,2.749,4.213,5.912]){
    const p=fourthDoor.world(u,v)
    close(y(...p,fourthLevel+1),surface.floor(...p))
  }
  assert.equal(surface.floor(...fourthDoor.world(3.669,1.014)),null)
})

test('位置相同的湖滨宿舍几何与地图轮廓起点、绘制方向无关',()=>{
  for(const id of [first,thirteen,fourteen,...paired]){
    const [key,n,p]=data.buildings.find(b=>b[0]===id)
    const a=plan(id)
    for(const pts of [p.slice().reverse(),[...p.slice(2),...p.slice(0,2)]]){
      const b=blockPlan([key,n,pts],data,r)
      assert.deepEqual(a.edges,b.edges)
    }
  }
})

test('湖滨四五舍红瓦起坡，十三和十四舍保留两座凸起的顶层楼梯间',()=>{
  for(const id of [fourth,fifth]){
    const b=plan(id),{y,top}=probe(m=>contextBlock(m,b))
    assert.ok(y(...b.frame.world(0,0))>y(...b.frame.world(0,4.9))+1.5)
    assert.equal(top(...b.frame.world(0,3)),Skin.flatTile)
  }
  for(const id of [thirteen,fourteen]){
    const b=plan(id),{y}=probe(m=>contextBlock(m,b))
    const points=id===thirteen?[-1,1].map(s=>b.edges[1].frame.world(32.846*s,-14.61)):
      [b.edges[4].frame.world(-12.634,-4.831),b.edges[2].frame.world(6.914,-4.183)]
    for(const p of points)assert.ok(y(...p)>b.h+3)
    assert.equal(b.entries.length,0)
    assert.equal(b.doors.length,1)
  }
})

test('二舍外机分列于白色凸墙两侧，十四舍主窗下伸的绿框夹在双百叶之间',()=>{
  const b=plan(second),c=plan(fourteen)
  const bay=probe(m=>secondWall(m,b,b.edges[2]))
  const y=b.y+2*b.pitch
  for(const s of [-1,1]){
    assert.ok(bay.z(s*.686,y+1.813)>.371)
    assert.ok(bay.z(s*2.755,y+1.834)<.158)
    assert.ok(bay.z(s*1.968,y+.589)>.457)
    assert.ok(bay.z(s*3.419,y+.589)<.172)
  }
  const north=probe(m=>newLakeWall(m,c,c.edges[4]))
  const v=c.y+c.pitch
  close(north.z(.047,v+.393),.143)
  assert.ok(north.z(.429,v+.393)<.05)
  for(const u of [2.624,3.807,-2.624,-3.807])close(north.z(u,v+1.171),.092)
})

test('临湖宿舍楼梯间上方的弧檐从两边向上合拢，两端连接直檐',()=>{
  for(const [id,i] of [['306379145',3],['306379146',2]]){
    const b=plan(id),e=b.edges[i],p=(e.width-.743)/16
    const {y,z}=probe(m=>pairedWall(m,b,e))
    for(const s of [-1,1]){
      const u=s*p*6.5
      assert.ok(y(u,1.06)>b.h+2)
      assert.ok(y(u+s*.979,1.021)>y(u+s*1.396,1.021)+.186)
      close(y(u+s*p,1.215),b.h-.033)
      for(const dy of [-.354,.813])assert.ok(z(u+.581,b.y+b.pitch*3+dy)>.25)
    }
  }
})
