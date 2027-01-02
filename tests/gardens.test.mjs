import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera } from 'three'
import { place } from '../src/places.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief, GATE, HANLIN, gatePiers } from '../src/world/terrain.ts'
import { T5, CONSERVATORY } from '../src/world/sites.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { Road, campusRoads, streets } from '../src/world/streets.ts'
import { close, probe } from './measure.mjs'
import { conservatory } from '../src/world/conservatory.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { flowerWalk } from '../src/world/flowerWalk.ts'
import { quadTree, quadTrees } from '../src/world/quadTrees.ts'
import { quadGround } from '../src/world/quad.ts'
import { mottoFrame, border, inscription, plaza, lampOffset, lampRows } from '../src/world/mottoPlan.ts'
import { mottoStone } from '../src/world/mottoStone.ts'
import { gateSquare, approach } from '../src/world/entrance.ts'
import { pathFrom } from '../src/world/trails.ts'

const asset=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(asset('campus.json'))
const relief=new Relief(asset('relief.bin'))
const g=data.garden
const walk=new WalkingSurface(relief,data)
gateSquare(new Model(),data,relief,walk)
approach(data,relief,walk)
quadGround(new Model(),data,relief,walk)
streets(data,relief,walk)

test('草坪上年轻的树列与温室旁三棵圆树分别建模，步道旁保留窄树干',()=>{
  const stems=[]
  const {y}=probe(m=>quadTrees(m,relief,g.trees,{obstacle:(...a)=>stems.push(a)}))
  const shrubs=stems.filter(([x,z])=>quadTree(x,z)>0)
  assert.deepEqual(shrubs.map(([x,z])=>[x,z]),[[-370.7,451],[-362.4,442.8],[-357.5,433.3]])
  for(const [x,z,r] of shrubs){
    const h=y(x,z)-relief.meshHeight(x,z)
    assert.ok(h>4.29&&h<5.22&&r>1.6)
    assert.ok(y(x+1.6,z)<y(x,z))
  }
  const thin=stems.filter(([, ,r])=>r<.1)
  assert.equal(thin.length,14)
  assert.equal(stems.length,thin.length+shrubs.length)
  for(const [x,z] of thin){
    const ground=relief.meshHeight(x,z)
    assert.equal(y(x+.28,z,ground+1.21,-1,1.05),undefined)
  }
})

test('校园主路、教五前广场与苗圃保留独立的绿化带、步道和树列',()=>{
  assert.equal(g.islands.length,4)
  assert.equal(g.connectors.length,3)
  assert.equal(g.rows.length,17)
  assert.equal(g.trees.length,125)
  assert.equal(g.beds.length,13)
  for(const [x,z] of [[-360.1,593.6],[-343.2,577.15],[-346.05,583.2],[-349.15,589.65]]){
    assert.equal(walk.floor(x,z),null)
  }
  assert.equal(new Set(g.paths.map(([i])=>i)).size,35)
  for(const [i] of g.paths)assert.ok(data.roads[i][1].length>1)
  for(const style of ['wide','spine','sweep','pergola','stones','nursery','east']){
    assert.ok(g.paths.some(([,type])=>type===style),style)
  }
  for(const [,axis] of g.islands)assert.equal(walk.floor(...axis[axis.length>>1]),null)
  const roads=campusRoads(data).filter(r=>r.name==='自强大道'&&r.length>300)
  assert.equal(roads.length,2)
  for(const road of roads){
    assert.equal(road.crossings.length,3)
    for(const s of road.crossings){
      for(let v=-10;v<=3.5;v+=.33)assert.ok(Number.isFinite(walk.floor(...road.point(s,v))))
    }
  }
})

test('牌楼三个门洞可通行，校训石、自行车和园内围栏不会被穿过',()=>{
  for(const u of [-5.3,0,5.3])assert.ok(Number.isFinite(walk.floor(...GATE.world(u,0))))
  for(const u of gatePiers)assert.equal(walk.floor(...GATE.world(u,0)),null)
  assert.equal(walk.floor(...HANLIN.world(0,18.3)),null)
  assert.equal(walk.floor(...T5.world(10.2,25.55)),null)
  assert.ok(Number.isFinite(walk.floor(...T5.world(1.2,25.55))))
  assert.equal(walk.floor(...CONSERVATORY.world(0,15)),null)
  assert.ok(Number.isFinite(walk.floor(...place('greenhouse').walk)))
})

test('斜面校训石的两行八字都有低于花岗岩的槽底，两盏圆灯嵌在石台前方',()=>{
  const stone=probe(mottoStone)
  const {bottom,top,panel,near,far,lip,lamp,lightZ}=inscription
  const run=near-far,rise=top-bottom,drop=.019*Math.hypot(run,rise)/run
  close(stone.y(0,1.211),bottom)
  close(stone.y(0,-1.08),top)
  for(const s of [-1,1])close(stone.y(s*lamp,lightZ),.018,.003)
  const edges=[0,448,854,1225,1700]
  for(let i=0;i<8;i++){
    let white=0,ink=0
    const j=i%4
    for(let u=edges[j]+18;u<edges[j+1]-12;u+=21){
      for(let v=i<4?19:414;v<(i<4?396:811);v+=22){
        const f=1-v/820,x=panel*(u/850-1),z=near-run*f
        const depth=bottom+f*rise+lip-stone.y(x,z)
        assert.ok(depth>=-.0001&&depth<drop+.0001)
        if(depth<.001)white++
        if(depth>drop-.001)ink++
      }
    }
    assert.ok(white>132&&ink>9,`第 ${i+1} 字　石面 ${white}，凹槽 ${ink}`)
  }
})

test('汉林广场的灯座、花坛和校训石均挡脚，牌楼与两侧人行道畅通',()=>{
  for(const s of [-1,1]){
    for(const z of lampRows)assert.equal(walk.floor(...plaza.world(s*lampOffset,z)),null)
    for(let j=-37;j<0;j++){
      assert.equal(walk.floor(...mottoFrame.world((border.half-.09)*s,j)),null)
      assert.ok(Number.isFinite(walk.floor(...mottoFrame.world(5.23*s,j))))
    }
    assert.equal(walk.floor(...mottoFrame.world(1.85*s,1.21)),null)
    assert.ok(Number.isFinite(walk.floor(...mottoFrame.world(2.52*s,1.02))))
  }
  for(const spot of place('gate').detail.parts.filter(v=>['motto','flowers'].includes(v.slug)))
    assert.ok(Number.isFinite(walk.floor(...spot.start.walk)))
})

test('可由校门接续步行至教五和温室，原地转向不中断路线，手动暂停后可继续',()=>{
  for(const dt of [16.67,160]){
    const nav=new Navigation(new PerspectiveCamera(38,1.6),relief,walk)
    let t=performance.now()
    nav.visit(place('gate'),false)
    nav.advance(t)
    nav.toggleWalk(place('gate'),false)
    nav.advance(t+=dt)
    for(const [id,to] of [['gate','自强大道'],['ziqiang','教五楼'],['quad','植物温室']]){
      const route=pathFrom(id)
      assert.ok(Math.hypot(nav.pose.eye.x-place(id).walk[0],nav.pose.eye.z-place(id).walk[1])<.06)
      assert.equal(nav.trailName,route.name)
      const start=nav.pose.eye.clone()
      nav.toggleTrail()
      for(let i=0;i<150&&nav.flying;i++)nav.advance(t+=dt)
      assert.ok(nav.pose.eye.distanceTo(start)<1e-6)
      assert.equal(nav.selected.id,id)
      assert.ok(nav.onTrail&&nav.autoWalk)
      for(let i=0;i<35;i++)nav.advance(t+=dt)
      nav.toggleTrail()
      const paused=nav.pose.eye.clone()
      nav.advance(t+=dt)
      assert.ok(paused.equals(nav.pose.eye)&&!nav.autoWalk)
      nav.toggleTrail()
      for(let i=0;i<6200&&nav.autoWalk;i++)nav.advance(t+=dt)
      assert.ok(!nav.onTrail&&!nav.autoWalk)
      assert.equal(nav.arrival?.name,to)
    }
    assert.equal(nav.arrival?.next,undefined)
    nav.toggleWalk(undefined,false)
    nav.advance(t+=dt)
    assert.equal(nav.selected.id,'gate')
  }
})

test('温室八片玻璃扇顶在径向隔墙之间，靠教五的柱廊后退，屋面留有外梯缺口',()=>{
  const m=probe(conservatory)
  const point=(a,r)=>CONSERVATORY.world(Math.sin(a)*r,Math.cos(a)*r)
  for(let i=0;i<8;i++){
    const angle=(i-3.5)*Math.PI/8+.027,mid=point(angle,12.52)
    assert.equal(m.top(...mid),Skin.greenhouse)
    assert.ok(m.y(...mid)>m.y(...point(angle,15.71))+.52)
    assert.ok(m.y(...point(angle,10.73))>m.y(...mid))
  }
  const y=(u,v,start=24)=>m.y(...CONSERVATORY.world(u,v),CONSERVATORY.base+start)-CONSERVATORY.base
  close(y(.046,.117),10.154)
  close(y(.243,-8.737,3.25),.49)
  assert.ok(y(13.051,-1.177)>1.212&&y(13.051,-1.177)<1.9)
  assert.ok(y(10.396,-1.119)<4.126&&y(9.941,-3.032)>4.5)
  // The north side is an open terrace except for the narrow round
  // window bay. The white tiled slope runs only around the south half.
  close(y(.155,-3.61),3.803)
  close(y(.212,-2.579),6.093)
  close(y(.308,5.325),5.542)
  assert.equal(m.top(...point(.672,7.281)),Skin.ceramic)
  assert.ok(y(.432,7.512)>5&&y(.432,7.512)<5.2)
  assert.equal(walk.floor(...CONSERVATORY.world(0,-14)),null)
})

test('白筒三道风口分开，梁间能看到北平台，坡顶内的四个短墩按航拍排布',()=>{
  const f=CONSERVATORY
  const [u,v]=f.local(0,0)
  const local=m=>m.at(u,-f.base,v,-f.yaw,()=>conservatory(m))
  const flue=probe(m=>m.at(0,0,0,-1.407,()=>m.at(-.046,0,-.117,0,()=>local(m))))
  const depth=y=>flue.z(.051,5.542+y,1.13)
  for(const y of [2.21,2.914,3.629])close(depth(y),.704)
  for(const y of [1.889,2.546,3.245,4.156])close(depth(y),.84)
  const deck=probe(local)
  for(const p of [[1.57,2.95],[2.77,1.64],[-1.45,3.07],[-2.96,1.92]])close(deck.y(...p),5.861)
  const slat=t=>deck.y(Math.sin(t)*9.61,Math.cos(t)*9.61)
  let count=0,prev=false
  for(let t=2.2;t<4.181;t+=.004){
    const filled=slat(t)>4.46
    if(filled&&!prev)count++
    prev=filled
  }
  assert.equal(count,27)
  assert.ok(deck.y(9.018,-.341)>5.27)
})

test('珞珈广场花架有两处尖顶，坐凳避让中间横向通路，沿廊可走到另一端',()=>{
  const [index]=g.paths.find(([,style])=>style==='pergola')
  const path=new Road('',data.roads[index][1],0,false)
  const arcade=probe(m=>flowerWalk(m,relief,path,new WalkingSurface(relief,data)))
  const {detail}=place('quad')
  assert.equal(detail.slug,'pergola')
  assert.ok(Number.isFinite(walk.floor(...detail.start.walk)))
  for(let t=0;t<=path.length;t+=.2){
    const p=path.point(t),y=walk.floor(...p)
    assert.ok(Number.isFinite(y))
    const roof=arcade.y(...p,y+1,1)
    assert.ok(roof===undefined||roof-y>2.42)
  }
  for(const s of [17.73,21.29]){
    const p=path.point(s)
    assert.ok(arcade.y(...p)>relief.meshHeight(...p)+4)
    assert.equal(arcade.top(...path.point(s,.367)),Skin.metal)
    for(let v=-2.74;v<2.5;v+=.17)assert.ok(Number.isFinite(walk.floor(...path.point(s,v))))
  }
  // Two aerial views show four seated bays before the transverse paths,
  // five beyond them. Check both rows of seats against walking collisions.
  const seats=[3.47,7.03,10.6,14.16,24.86,28.42,31.99,35.55,39.12]
  for(const side of [-1,1])for(const t of seats){
    const p=path.point(t,side*1.318)
    assert.equal(walk.floor(...p),null)
    const base=relief.meshHeight(...p)
    assert.equal(arcade.top(...p,base+1.2),Skin.granite)
    close(arcade.y(...p,base+1.2)-base,.6,.044)
  }
})
