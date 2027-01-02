import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { Navigation } from '../src/navigation.ts'
import { place, places, findPlaces } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { KUNPENG, levels, squareBeds, flights, extraBeds, walls } from '../src/world/kunpengPlan.ts'
import { carvingHeight, kunpengStone } from '../src/world/kunpengStone.ts'
import { Model } from '../src/world/mesh.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streetLife } from '../src/world/grounds.ts'
import { campusRoads, streets } from '../src/world/streets.ts'
import { kunpengSquare } from '../src/world/kunpeng.ts'
import { inscriptionView, kunpengWalk, terraceView, terraceWalk } from '../src/world/trails.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')), relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data), model=new Model()
kunpengSquare(model,data,relief,surface)
streets(data,relief,surface)
streetLife(relief,surface)
const square=place('kunpeng')
const at=(u,v)=>KUNPENG.world(u,v)
const close=(a,b,tolerance=.001)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`)

test('鲲鹏广场的石雕、碑文和台阶与 55 号地标对齐',()=>{
  assert.equal(places[54],square)
  for(const q of ['鲲鹏','鲲鹏广场','鲲鹏雕塑','kunpeng'])
    assert.deepEqual(findPlaces('classic',q),[square])
  assert.deepEqual(findPlaces('classic','樱顶'),[place('dorm')])
  assert.deepEqual(square.walk,kunpengWalk.pts[0])
  assert.deepEqual(kunpengWalk.pts.at(-1),place('dorm').walk)
  const stone=surface.floor(...at(0,0))
  assert.equal(stone,null)
  const words=model.labels.map(l=>l.words.replaceAll(/\s/g,''))
  for (const inscription of ['北冥深廣','鯤翼垂天','雲摶九萬','水擊三千','一九八一屆一九八二屆畢業生立','鯤鵬廣場'])
    assert.ok(words.includes(inscription))
  const panels=model.labels.filter(s=>s.draw)
  assert.equal(panels.length,5)
  assert.equal(panels.map(s=>s.words.replaceAll(/\s/g,'')).join(''),'北冥深廣鯤翼垂天雲摶九萬水擊三千一九八一屆一九八二屆畢業生立')
  const geometry=model.chunks(new MeshBasicMaterial(),'鲲鹏广场')[0].mesh.geometry
  geometry.computeBoundingBox()
  const top=geometry.boundingBox.max.y
  close(top,levels[4]+carvingHeight)
  assert.ok(top<square.pin[1]&&top>square.pin[1]-.65)
  const approach=at(0,4.8),goal=at(0,1.37)
  const end=surface.move(approach,goal[0]-approach[0],goal[1]-approach[1])
  close(end[0],goal[0])
  close(end[1],goal[1])
  close(surface.floor(...end),levels[4])
  const stop=surface.move(end,KUNPENG.x-end[0],KUNPENG.z-end[1])
  assert.ok(KUNPENG.local(...stop)[1]>1)
})

test('从正面能看见分开的双翼，侧面翼端沿深度展开，翼根与身躯相连',()=>{
  const sculpture=model.chunks(new MeshBasicMaterial({side:DoubleSide}),'石雕')[0].mesh
  const [x,z]=at(0,3),dir=new Vector3(KUNPENG.x-x,0,KUNPENG.z-z).normalize()
  const cast=new Raycaster(new Vector3(),dir,0,6)
  const sample=(u,h)=>{
    const [a,b]=at(u,3)
    cast.ray.origin.set(a,levels[4]+h,b)
    return cast.intersectObject(sculpture,false)
  }
  assert.equal(sample(0,10.1).length,0)
  for(const side of [-1,1]) {
    // The last two incisions reach the rear at different heights.
    // Measure the arc between them, then the ledge above the leading edge.
    for(const [u,y,front,rear] of [[.457,4.745,.56,-.892],[.478,4.817,.518,-.967],[.53,5.03,-.40,-1.176]]){
      const hits=sample(side*u,5.02+y)
      assert.ok(hits.length>=2)
      close(3-hits[0].distance,front,.032)
      close(3-hits.at(-1).distance,rear,.028)
    }
    const tip=sample(side*.62,5.02+5.398)
    assert.ok(tip.length>=2)
    assert.ok(3-tip[0].distance< -1&&3-tip.at(-1).distance< -1.11)
    assert.equal(sample(side*.305,5.02+5.077).length,0)
    for(let i=0;i<=8;i++)assert.ok(sample(side*i*.036,7.78).length)
  }
})

test('石座前可看清题字，能从这级平台继续沿樱花大道走',()=>{
  close(surface.floor(...inscriptionView.walk),levels[3])
  for(const aspect of [.46,1.6]){
    const camera=new PerspectiveCamera(36,aspect)
    const nav=new Navigation(camera,relief,surface)
    nav.visit(square,false,true)
    nav.toggleWalk(square,false,inscriptionView)
    nav.advance(performance.now())
    assert.ok(nav.onTrail)
    for(const label of model.labels.filter(l=>l.basis)) {
      for(const y of [-.5,.5])for(const x of [-.5,.5]){
        const v=new Vector3(...label.pos)
        v.addScaledVector(new Vector3(...label.basis[0]),x*label.w)
        v.addScaledVector(new Vector3(...label.basis[1]),y*label.h).project(camera)
        assert.ok(Math.abs(v.x)<.7&&Math.abs(v.y)<.56&&v.z<1)
      }
    }
  }
})

test('四段错位台阶的踏步之间连续可走，花坛和题名墙保持实心',()=>{
  for(const {level,left,right,head,foot} of flights) {
    for(const u of [left+.47,(left+right)/2,right-.47]) {
      for(let i=0;i<=10;i++){
        const y=surface.floor(...at(u,foot+(head-foot)*i/10))
        close(y,levels[level-1]+(levels[level]-levels[level-1])*i/10,.01)
      }
    }
  }
  for(const poly of [...extraBeds,...walls])for(const pt of poly)assert.equal(surface.floor(...at(...pt)),null)
})

test('沿广场行走时，脚下高度与可见踏面的差距不超过一级石阶',()=>{
  const objects=model.chunks(new MeshBasicMaterial({side:DoubleSide}),'广场').map(c=>c.mesh)
  const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,2)
  for(let i=0;i<=86;i++) {
    const [x,z]=kunpengWalk.point(.426*i),y=surface.floor(x,z)
    assert.notEqual(y,null)
    down.ray.origin.set(x,y+.74,z)
    const hit=down.intersectObjects(objects,false)[0]
    assert.ok(hit)
    close(hit.point.y,y,.18)
  }
})

test('桂园路的路缘和斑马线避开花坛，沿游线双向绕过石座',()=>{
  const road=campusRoads(data).find(p=>p.name==='桂园路'&&p.near(KUNPENG.x,KUNPENG.z).distance<25)
  assert.equal(data.kunpeng.beds.length,6)
  for(const pt of squareBeds(data.kunpeng.beds).flat()){
    assert.equal(surface.floor(...pt),null)
    const {distance,s}=road.near(...pt)
    assert.ok(distance>road.halfAt(s)+.86)
  }
  assert.ok(road.crossings.some(s=>Math.abs(s-road.near(-215.8,116.8).s)<1))
  for(const route of [kunpengWalk,terraceWalk])for(const offset of [-.15,0,.15]){
    const path=route.along.map(t=>route.point(t,offset))
    for(const points of [path,[...path].reverse()])for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[a,b]=points[i]
      const result=surface.move([x,z],a-x,b-z)
      close(result[0],a)
      close(result[1],b)
    }
  }
})

test('从鲲鹏广场沿樱花大道到老斋舍，可分段续走至樱顶并返回广场俯瞰',()=>{
  for(const [aspect,dt] of [[.46,150],[1.6,16],[1.6,414]]) {
    const camera=new PerspectiveCamera(36,aspect)
    const nav=new Navigation(camera,relief,surface)
    nav.visit(square,false)
    let now=performance.now()
    nav.advance(now)
    for(const y of [levels[0],square.pin[1]]){
      const p=new Vector3(KUNPENG.x,y,KUNPENG.z).project(camera)
      assert.ok(Math.abs(p.x)<.8&&Math.abs(p.y)<.94)
    }
    nav.toggleWalk(square,false)
    nav.advance(now)
    for(const stop of ['老斋舍','老图书馆','樱顶']){
      const start=nav.pose.eye.clone()
      nav.toggleTrail()
      assert.ok(nav.autoWalk)
      if(nav.flying) {
        nav.advance(now+=1400)
        close(start.distanceTo(nav.pose.eye),0)
      }
      for(let i=0;i<6000&&nav.autoWalk;i++)nav.advance(now+=dt)
      assert.equal(nav.autoWalk,false)
      assert.equal(nav.arrival?.name,stop)
    }
    close(nav.pose.eye.x,terraceView.walk[0],.06)
    close(nav.pose.eye.z,terraceView.walk[1],.06)
    nav.toggleWalk(undefined,false)
    nav.advance(now+=dt)
    assert.equal(nav.selected,square)
    assert.equal(nav.walking,false)
  }
})

test('低帧率下经过石雕台阶和转角，自动步行节奏与高帧率一致，切回标签页时不跳过一段路',()=>{
  const walk=()=>{
    const nav=new Navigation(new PerspectiveCamera(36,1.6),relief,surface)
    nav.toggleWalk(square,false)
    nav.advance(0)
    nav.toggleTrail()
    return nav
  }
  const fast=walk(),slow=walk()
  let t=0
  for(let i=0;i<90;i++){
    const steps=[3,1,5,4,6][i%5]
    for(let j=0;j<steps;j++)fast.advance(t+=80)
    slow.advance(t)
    assert.ok(slow.onTrail&&slow.autoWalk)
    close(fast.pose.eye.distanceTo(slow.pose.eye),0,.002)
    close(fast.pose.yaw,slow.pose.yaw,.001)
  }
  const p=slow.pose.eye.clone()
  slow.advance(t+60000)
  assert.ok(p.distanceTo(slow.pose.eye)<.8)
  assert.ok(slow.autoWalk&&slow.onTrail)
})

test('石雕侧影保留短喙、冠羽下方的透空、叠羽、回卷的浪头与下部尾鳍',()=>{
  const stone=new Model()
  kunpengStone(stone)
  const meshes=stone.chunks(new MeshBasicMaterial({side:DoubleSide}),'石雕').map(c=>c.mesh)
  const cast=new Raycaster(new Vector3(),new Vector3(-1,0,0),0,6)
  const through=(y,z)=>{
    cast.ray.origin.set(3,5.02+y,z)
    const hits=cast.intersectObjects(meshes,false)
    if(!hits.length)return 0
    close(hits[0].distance+hits.at(-1).distance,6,.005)
    return 3-hits[0].distance
  }
  // At the bill the rounded upper tip projects over the returning
  // underside. The broadest section is near the root, not the hook.
  close(through(3.19,1.05),.0275,.002)
  close(through(3.164,1.056),.020,.002)
  close(through(3.162,1.051),.027,.002)
  close(through(3.2,1.034),.032,.002)
  assert.ok(through(3.119,1.052)>.01)
  assert.equal(through(3.119,1.024),0)
  assert.equal(through(3.14,1.06),0)
  assert.ok(through(3.192,1.06)>.01)
  assert.equal(through(3.16,1.065),0)
  assert.ok(through(3.035,.914)>.06&&through(3.035,.914)<.07)
  // Follow the groove as it rises, levels out and turns down again.
  // Both lips project but the stone between them stays continuous.
  for(const [z,y] of [[.98,3.154],[.996,3.166],[1.011,3.169],[1.017,3.167],[1.026,3.158]]){
    const web=through(y,z)
    assert.ok(web>.019&&web<through(y+.021,z)-.011)
    assert.ok(web<through(y-.014,z)-.011)
  }
  assert.equal(through(3.26,1.02),0)
  assert.equal(through(3.19,1.098),0)
  // A stone pupil sits in the front half of the eye. The brow has
  // two ridges, separated by a recess, and the cheek curls below it.
  const pupil=through(3.13,.846)
  assert.ok(pupil>through(3.13,.798)+.018)
  assert.ok(pupil>through(3.156,.846)+.021)
  const crease=through(3.181,.816)
  assert.ok(through(3.165,.816)>crease+.01)
  assert.ok(through(3.19,.816)>crease+.01)
  assert.ok(through(3.074,.805)>through(3.048,.805)+.007)
  assert.ok(through(3.014,.805)>through(3.048,.805)+.007)
  const scroll=through(2.934,.722)
  assert.ok(scroll>through(2.968,.722)+.014)
  assert.ok(scroll>through(2.913,.722)+.02)
  for(const [z,edge] of [[.984,3.125],[1.009,3.14]]){
    assert.ok(through(edge,z)<through(edge+.014,z)-.009)
  }
  // Measure the fan in front of the raised leading edges of the wings.
  assert.ok(through(3.228,.566)>.125)
  assert.ok(through(3.433,.566)>through(3.228,.566)+.019)
  assert.equal(through(3.082,.645),0)
  assert.ok(through(2.895,.799)<through(2.9,.799)-.002)
  assert.equal(through(2.94,.59),0)
  assert.ok(through(2.94,.88)>.08)
  // Three free tips, two open gaps, and three returns in relief
  // on either side of the narrowing backbone.
  const widths=[2.202,2.316,2.409].map(y=>through(y,-.545))
  assert.ok(widths.every(w=>w>.052&&w<.109))
  assert.ok(widths[0]>widths[1]&&widths[1]>widths[2]+.014)
  for(const y of [2.268,2.366])assert.equal(through(y,-.545),0)
  const tips=[[2.175,-.64],[2.296,-.611],[2.408,-.568]]
  for(const [i,[y,z]] of tips.entries()){
    assert.ok(through(y,z)>.025)
    assert.equal(through(y,z-.024),0)
    if(i<2)assert.equal(through(tips[i+1][0],z),0)
  }
  for(const [y,z] of [[2.295,-.275],[2.366,-.275],[2.445,-.232]]){
    assert.ok(through(y,z)>through(y-.027,z)+.01)
  }
  // The carved scales interrupt the flank above the two wave ridges.
  for(const y of [1.763,1.855]){
    const slot=Math.min(...[-.002,0,.002].map(dy=>through(y+dy,-.435)))
    assert.ok(slot<through(y-.009,-.435)-.001)
    assert.ok(slot<through(y+.009,-.435)-.001)
  }
  const channel=through(1.31,-.35)
  for(const z of [-.41,-.302])assert.ok(through(1.31,z)>channel+.01)
  assert.ok(through(1.739,.349)>.105)
  assert.equal(through(1.34,.39),0)
  // The channel turns under the wave, separating a small roll from
  // the forward curl. There is still stone joining the two above it.
  assert.ok(through(1.553,.115)>.09)
  assert.ok(through(1.553,.257)>.029)
  assert.equal(through(1.553,.197),0)
  assert.ok(through(1.576,.197)>.036)
  const curl=through(1.648,.219)
  for(const z of [.157,.277])assert.ok(through(1.648,z)>curl+.014)
  // The lower fin curls over a notch. The tip recedes under its rim.
  assert.equal(through(1.20,-.945),0)
  assert.ok(through(1.20,-.928)>.018)
  assert.ok(through(1.252,-.896)>.02)
  assert.ok(through(1.26,-.879)>.01)
  assert.equal(through(1.27,-.847),0)
  assert.ok(through(1.239,-.842)>.018)
  for(const y of [1.036,1.18]){
    const cut=through(y,-.766)
    for(const dy of [-.021,.021])assert.ok(through(y+dy,-.766)>cut+.004)
  }
  // The flutes fan out. Sample perpendicularly to each one so a
  // lengthwise slope does not obscure the shallower cuts at the heel.
  for(const [y,z,dy,dz,depth] of [[1.17,-.776,.011,-.005,.007],
    [1.084,-.718,.007,-.011,.006],[1.005,-.674,.005,-.011,.003],
    [.932,-.628,.003,-.011,.003],[.87,-.578,.001,-.01,.002]]){
    const middle=through(y,z)
    assert.ok(middle>.06)
    for(const dir of [-1,1])assert.ok(through(y+dir*dy,z+dir*dz)>middle+depth)
  }
  for(const y of [.44,1.34])assert.equal(through(y,-.95),0)
})

test('从正面可见冠羽中槽和两侧凸棱，翼根相接后向上展开',()=>{
  const stone=new Model()
  kunpengStone(stone)
  const meshes=stone.chunks(new MeshBasicMaterial({side:DoubleSide}),'石雕').map(c=>c.mesh)
  const cast=new Raycaster(new Vector3(),new Vector3(0,0,-1),0,6)
  const front=(x,y)=>{
    cast.ray.origin.set(x,5.02+y,3)
    const hit=cast.intersectObjects(meshes,false)[0]
    return hit ? 3-hit.distance : null
  }
  for(const s of [-1,1]){
    const relief=x=>front(s*x,3.424)
    for(const x of [.028,.084,.14]){
      assert.ok(relief(x)>relief(x-.028)+.009)
      assert.ok(relief(x)>relief(x+.028)+.009)
    }
    assert.ok(front(.001*s,3.62)>.2)
    assert.equal(front(.015*s,4.087),null)
    assert.ok(front(.14*s,4.087)>.23)
    assert.equal(front(.088*s,4.25),null)
    assert.ok(front(.24*s,4.25)>.4)
  }
})

test('石雕曲面在冠羽转折、短羽尖和卷浪内侧都朝向受光的一面',()=>{
  const stone=new Model()
  kunpengStone(stone)
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),n=new Vector3()
  for(const {mesh} of stone.chunks(new MeshBasicMaterial({side:DoubleSide}),'石雕')){
    const {attributes:{position,normal},index}=mesh.geometry
    for(let i=0;i<index.count;i+=3){
      const x=index.getX(i),y=index.getX(i+1),z=index.getX(i+2)
      a.fromBufferAttribute(position,x)
      b.fromBufferAttribute(position,y).sub(a)
      c.fromBufferAttribute(position,z).sub(a)
      // At the centroid the fluting should still face out, even when
      // the normals at opposite sides of a tight curve diverge.
      n.fromBufferAttribute(normal,x).add(u.fromBufferAttribute(normal,y)).add(u.fromBufferAttribute(normal,z))
      assert.ok(b.cross(c).dot(n)>0,`石雕第 ${i/3} 面翻转或退化`)
    }
  }
})

test('翼面的七道浅槽有凹下的断面，翼端卷边与上下封面完全闭合',()=>{
  const stone=new Model()
  kunpengStone(stone)
  const [{mesh}]=stone.chunks(new MeshBasicMaterial({side:DoubleSide}),'石雕')
  const {attributes:{position},index}=mesh.geometry
  // Match duplicated edge vertices at hard shading seams. Every edge
  // above the shoulders must have two faces with opposite winding.
  const edges=new Map(),pts=[]
  const floor=5.02+3.68
  for(let i=0;i<index.count;i+=3){
    const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(tri.some(k=>position.getY(k)<floor))continue
    for(let k=0;k<3;k++){
      const id=tri[k]
      pts[id]??=[position.getX(id),position.getY(id),position.getZ(id)].join(',')
    }
    for(let k=0;k<3;k++){
      const a=tri[k],b=tri[(k+1)%3]
      assert.notEqual(pts[a],pts[b])
      if(Math.min(position.getY(a),position.getY(b))<5.02+4)continue
      const key=pts[a]+' / '+pts[b]
      edges.set(key,(edges.get(key)??0)+1)
    }
  }
  assert.ok(edges.size>1000)
  for(const [key,count] of edges){
    assert.equal(count,1,key)
    assert.ok(edges.has(key.split(' / ').reverse().join(' / ')),key)
  }

  const cast=new Raycaster(new Vector3(),new Vector3(),0,6)
  for(const side of [-1,1]){
    cast.ray.direction.set(-side,0,0)
    const x=y=>{
      cast.ray.origin.set(3*side,5.02+y,-.28)
      return 3-cast.intersectObject(mesh,false)[0].distance
    }
    for(const y of [3.889,4.036,4.177,4.324,4.478,4.641,4.811]){
      const depth=(x(y-.014)+x(y+.014))*.5-x(y)
      assert.ok(depth>.0029&&depth<.008,side+' '+y+' '+depth)
    }
  }
})

test('鹏首、冠羽、双翼、尾羽、鱼鳞、鱼尾与卷浪的局部取景在横竖屏下均完整，进出漫游回到同一细部',()=>{
  for(const aspect of [.46,1.6])for(const part of square.detail.parts){
    const camera=new PerspectiveCamera(36,aspect)
    const nav=new Navigation(camera,relief,surface)
    nav.visit(square,false,part.slug)
    nav.advance(performance.now())
    assert.equal(nav.detail,part)
    for(const p of part.frame) {
      const v=new Vector3(...p).project(camera)
      assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.96&&Math.abs(v.z)<1)
    }
    const initial=nav.pose.eye.clone()
    nav.toggleWalk(square,false,inscriptionView)
    nav.advance(performance.now())
    assert.equal(nav.closeup,false)
    nav.toggleWalk(undefined,false)
    nav.advance(performance.now())
    assert.equal(nav.detail,part)
    close(nav.pose.eye.distanceTo(initial),0)
    const before=nav.pose.range
    nav.turn(4,0)
    close(nav.pose.range,before)
    nav.visit(square,false)
    nav.advance(performance.now())
    assert.equal(nav.closeup,false)
  }
})
