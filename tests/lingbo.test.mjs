import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three'
import { place, findPlaces, sunriseView } from '../src/places.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streets, streetAt } from '../src/world/streets.ts'
import { Model } from '../src/world/mesh.ts'
import { lingbo } from '../src/world/lingbo.ts'
import { DECK, EAST_LAKE, PROMENADE, PIER, LAKE_GATE, gateGrade, bankAt, bankApproach, span, stairs } from '../src/world/lingboPlan.ts'
import { pathFrom } from '../src/world/trails.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data),model=new Model()
streets(data,relief,surface)
lingbo(model,data.lingbo,surface)
const at=(u,v)=>PIER.world(u,v)
const height=(u,v)=>surface.floor(...at(u,v))
const location=place('lingbo')

test('凌波门的三道栈桥、两片水域与观景台共用地图轮廓',()=>{
  for(const label of ['凌波门','东湖','栈桥','凌波门游泳池','东湖栈桥'])
    assert.deepEqual(findPlaces('campus',label),[location])
  assert.equal(data.lingbo.deck.length,3)
  assert.equal(streetAt(data,...at(0,43)),'东湖南路')
  assert.equal(streetAt(data,...at(0,34)),'书香道')
  const chunks=model.chunks(new MeshBasicMaterial(),'凌波门')
  const pos=chunks[0].mesh.geometry.attributes.position
  const points=[]
  for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-DECK)<.0001)
    points.push([pos.getX(i),pos.getZ(i)])
  for(const [x,z] of data.lingbo.deck.flat())
    assert.ok(points.some(([u,v])=>Math.hypot(x-u,z-v)<.001))
  for(const p of [[-83.55,14],[.29,18],[82.04,17],[-15,-26.4],[.8,-36],[3.7,-30]])
    assert.equal(height(...p),DECK)
  for(const p of [[-23,-14],[27,-17],[-6,-31],[0,-38],[15,11],[-65,21],[78,28]])
    assert.equal(height(...p),null)
  // The old beach triangles must stay below the water, even between piles.
  for(let u=-92;u<=92;u+=1.25)for(let v=0;v<bankAt(u).edge;v+=1.1)
    assert.ok(relief.meshHeight(...at(u,v))<EAST_LAKE)
})

function walkBothWays(pts){
  for(const line of [pts,[...pts].reverse()]){
    let [x,z]=at(...line[0])
    assert.notEqual(surface.floor(x,z),null)
    for(const p of line.slice(1)){
      const [a,b]=at(...p)
      const next=surface.move([x,z],a-x,b-z)
      assert.ok(Math.hypot(next[0]-a,next[1]-b)<.01,'未走到 '+p)
      ;[x,z]=next
    }
  }
}

test('可从凌波门经过斑马线和台阶走上桥，三处接岸口与两圈桥面双向连通',()=>{
  walkBothWays([[-69.2,72],[-69.22,56],[-70.36,44.26],[-71.49,33.12],[-71.49,28.57],[-83.58,28.57]])
  walkBothWays([[-83.58,30],[-83.58,.12],[.28,.12],[82.04,.12],[82.04,39.98]])
  walkBothWays([[.28,36],[.28,-35]])
  walkBothWays([[-51.4,.14],[-51.4,-26.4],[.3,-26.4],[52.31,-26.4],[52.31,.14]])
  walkBothWays([[-85,29.06],[-71,28.55],[-1.96,26.42],[1.6,26.25],[24.4,28.53],[54.8,34.7],[82.1,39.58]])
  for(const {u,foot,top} of stairs){
    assert.ok(Math.abs(height(u,foot)-DECK)<1e-6)
    assert.ok(Math.abs(height(u,top)-PROMENADE)<1e-6)
  }
  for(const sign of [-1,1])for(const offset of [-6,0,3]){
    const pts=Array.from({length:48},(_,i)=>{
      const u=sign*(140+i)
      return [u,(Math.abs(u)>span?bankApproach(u):bankAt(u)).road+offset]
    })
    walkBothWays(pts)
  }
})

test('凌波门的车辆铁门不穿透，人行通道、缓坡、斑马线双向连通',()=>{
  const local=(x,z)=>surface.floor(...LAKE_GATE.world(x,z))
  const path=(x,z)=>PIER.local(...LAKE_GATE.world(x,z))
  const {walk,face}=location.detail.start
  assert.equal(streetAt(data,...LAKE_GATE.world(-4,-11)),'凌波路')
  assert.equal(surface.floor(...walk),gateGrade)
  assert.equal(surface.floor(...face),gateGrade)
  for(const x of [-27,-10,-5.2,-3.93,-2.42,.08,1.42,4.82,7.24,17])assert.equal(local(x,0),null)
  for(const x of [.53,1.79,3.575,4.65])assert.equal(local(x,-4.19),null)
  for(const x of [2.246,2.69,3.22]){
    walkBothWays([path(2.51,-14),path(x,-6.94),path(x,.2),PIER.local(...walk),[-70.46,44.33],[-71.49,33.12]])
    let last=local(x,-12.5)
    for(let i=1;i<=180;i++) {
      const z=i*.1-12.5,y=local(x,z)
      assert.ok(y!==null&&Math.abs(y-last)<.085,`通道地坪 ${x}, ${z}`)
      last=y
    }
  }
})

test('凌波门高柱校徽和矮柱曲边绿匾正对湖面，校名、海水纹和行书分层',()=>{
  // The stairs by the water carry another vertical 凌波门 at their landing.
  const plaque=model.labels.filter(({words,pos:[x,,z]})=>
    [...'凌波门'].includes(words)&&Math.hypot(x-LAKE_GATE.x,z-LAKE_GATE.z)<3)
  for(const {pos:[x,,z],draw} of plaque){
    const [u,v]=LAKE_GATE.local(x,z)
    assert.ok(Math.abs(u-1.057)<.015&&Math.abs(v-.529)<.012)
    assert.equal(typeof draw,'function')
  }
  const wave=model.labels.find(({words})=>words.startsWith('海水纹'))
  assert.ok(wave.h>1.12&&wave.h>2*plaque[0].h&&wave.w>.55)
  const badge=model.labels.find(({words})=>words.includes('WUHAN UNIVERSITY'))
  const [x,y,z]=badge.pos,[u,v]=LAKE_GATE.local(x,z)
  assert.ok(Math.abs(u+3.728)<.02&&Math.abs(v-.538)<.012&&Math.abs(y-gateGrade-3.76)<.012)
  assert.equal(badge.w,badge.h)
  assert.ok(badge.w>.56&&badge.w<.58)
  assert.equal(badge.words,'WUHAN UNIVERSITY\n1893\n武汉大学')
  assert.deepEqual(plaque.map(a=>a.words),[...'凌波门'])
  assert.ok(plaque[0].pos[1]>plaque[1].pos[1]&&plaque[1].pos[1]>plaque[2].pos[1])
})

test('凌波门两扇铁门各七组方框，匾旁的人行门双向通到栈桥',()=>{
  const stems=[new Set(),new Set()]
  for(const {mesh} of model.chunks(new MeshBasicMaterial(),'凌波门')){
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getY(i)-gateGrade-2.314)>.001)continue
      const [u,v]=LAKE_GATE.local(p.getX(i),p.getZ(i))
      if(Math.abs(v-.0425)>.001||u<-3.08||u>.65)continue
      stems[Number(u>-1.223)].add(Math.round(u*1000))
    }
  }
  const posts=stems.map(set=>[...set].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>50))
  assert.deepEqual(posts.map(a=>a.length),[7,7])
  for(const xs of posts)for(let i=1;i<xs.length;i++)assert.ok(Math.abs(xs[i]-xs[i-1]-241)<2)
  const opens=location.detail.parts
  for(const part of opens){
    assert.ok(Number.isFinite(surface.floor(...part.start.walk)),part.slug)
    assert.ok(part.frame.length>=3)
  }
  const {start}=opens.find(v=>v.slug==='passage')
  const path=(x,z)=>PIER.local(...LAKE_GATE.world(x,z))
  walkBothWays([path(2.63,-12.96),path(2.63,-6.95),path(2.69,-2.1),PIER.local(...start.walk),
    PIER.local(...location.detail.start.walk),[-70.46,44.33],[-71.49,33.12],[-71.49,28.57]])
})

test('斜走时能沿桥边滑行，加速也无法从窄桥跨进湖里',()=>{
  const cross=(u,v,a,b)=>{
    const [x,z]=at(u,v),[tx,tz]=at(a,b)
    return PIER.local(...surface.move([x,z],tx-x,tz-z))
  }
  // Stop for a seated visitor at u=19, then check the open stretch in
  // both directions, including the slight skew of the mapped edge.
  const [stop]=cross(12,.14,30,5)
  assert.ok(stop>18&&stop<19)
  for(const [a,b] of [[22,39],[46,29]]){
    const [u,v]=cross(a,.14,b,5)
    assert.ok(Math.abs(u-b)<.055&&v<.85&&height(u,v)===DECK)
  }
  for(const s of [-1,1]){
    const [x]=cross(.24,-10,35*s,-10)
    assert.ok(s*x>1&&s*x<2.13)
  }
  assert.ok(cross(.85,-30,.85,-78)[1]>-36.7)
  assert.equal(height(4.59,25.47),null)
})

test('栈桥在手机与宽屏俯瞰下保留三个接岸口和平台',()=>{
  for(const aspect of [.4,.46,.75,1.2,1.6,2.2]){
    const camera=new PerspectiveCamera(38,aspect)
    const nav=new Navigation(camera,relief,surface)
    nav.visit(location,false)
    nav.advance(performance.now())
    for(const [x,z] of data.lingbo.deck[0]){
      const point=new Vector3(x,DECK,z).project(camera)
      assert.ok(Math.abs(point.x)<.94&&Math.abs(point.y)<.8&&point.z<1)
    }
  }
})

test('岸上和日出视角都能接入自动步行，暂停后继续到湖上平台',()=>{
  const route=pathFrom('lingbo')
  for(const start of [undefined,sunriseView])for(const dt of [16,153]){
    const nav=new Navigation(new PerspectiveCamera(38,1.62),relief,surface)
    let now=performance.now()
    nav.visit(location,false)
    nav.advance(now)
    nav.toggleWalk(location,false,start)
    nav.advance(now+=dt)
    assert.equal(nav.trailName,route.name)
    assert.ok(nav.walking&&nav.onTrail)
    nav.toggleTrail()
    for(let i=0;i<34;i++)nav.advance(now+=dt)
    nav.toggleTrail()
    const paused=nav.pose.eye.clone()
    nav.advance(now+=dt)
    assert.ok(nav.pose.eye.equals(paused)&&!nav.autoWalk)
    nav.toggleTrail()
    for(let i=0;i<4000&&nav.autoWalk;i++)nav.advance(now+=dt)
    assert.equal(nav.arrival?.name,'凌波门栈桥 · 湖上平台')
    assert.ok(Math.abs(nav.pose.eye.y-DECK-1.69)<.001)
    nav.toggleWalk(undefined,false)
    nav.advance(now+=dt)
    assert.equal(nav.selected,location)
    assert.equal(nav.walking,false)
  }
})
