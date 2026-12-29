import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera } from 'three'
import { Navigation } from '../src/navigation.ts'
import { places, place, overview } from '../src/places.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { mountainPath, villaPath } from '../src/world/grounds.ts'
import { terraceView } from '../src/world/trails.ts'
import { HOUSE_19, MEMORIAL, PAVILION_BASE, villaIds } from '../src/world/terrain.ts'
import { doors, house18 } from '../src/world/collegeSites.ts'
import {
  ADMIN, ARCHES, AVENUE, LIBRARY, SCIENCE, Relief, RISER, TREAD, stairHeight, stepFront,
} from '../src/world/terrain.ts'

const file = name => readFileSync(new URL('../public/data/' + name, import.meta.url))
const relief = new Relief(file('relief.bin'))
const data = JSON.parse(file('campus.json'))
const surface = new WalkingSurface(relief, data)
const close = (a, b, tol = 1e-5) => assert.ok(Math.abs(a - b) < tol, a + ' ≠ ' + b)
function walkTo(a, b) {
  const dest = surface.move(a, b[0] - a[0], b[1] - a[1])
  close(dest[0], b[0])
  close(dest[1], b[1])
  return dest
}
const viewer = () => new Navigation(new PerspectiveCamera(35, 1.6), relief, surface)

test('地图与地形数据完整，局部坐标可逆', () => {
  assert.ok(data.buildings.length > 700 && data.roads.length > 1000)
  assert.throws(() => new Relief(new Uint8Array(1)), /地形/)
  for (const frame of [ADMIN, SCIENCE]) {
    const [x,z] = frame.local(...frame.world(-17.22, 44.95))
    close(x, -17.22)
    close(z, 44.95)
  }
  close(relief.height(468, 721), 98)
  close(relief.height(679, 721), 85)
})

test('每个地标的步行起点均在可通行区域', () => {
  assert.equal(new Set(places.map(p => p.id)).size, places.length)
  const nav = viewer()
  for (const p of places) {
    const y = surface.floor(...p.walk)
    assert.ok(Number.isFinite(y), p.title)
    nav.visit(p, false)
    nav.advance(performance.now())
    nav.toggleWalk(p, false)
    nav.advance(performance.now())
    assert.equal(nav.walking, true, p.title)
    close(nav.pose.eye.y, y + 1.69)
    close(nav.pose.eye.x, p.walk[0])
    close(nav.pose.eye.z, p.walk[1])
    assert.ok(nav.pose.eye.toArray().every(Number.isFinite))
  }
})

test('老斋舍每一阶与 95 级步行高度一致，三道拱门均可双向穿行', () => {
  close(stepFront(95), 30.6)
  for (let i = 0; i < 95; i++) {
    close(stairHeight(stepFront(i)), AVENUE + i * RISER)
    close(stairHeight(stepFront(i) - TREAD), AVENUE + (i + 1) * RISER)
  }
  close(stairHeight(30.6), LIBRARY)
  for (const x of ARCHES) {
    walkTo([x,87], [x,27])
    walkTo([x,27], [x,87])
  }
})

test('墙、天井、护栏与地图边界阻止穿越', () => {
  assert.ok(surface.move([4,80], 0, -68)[1] > 66)
  assert.ok(surface.move([0,22], 0, -80)[1] > 1.2)
  assert.equal(surface.floor(27,51), null)
  assert.equal(surface.floor(81,40), null)
  assert.equal(surface.floor(1900,1900), null)
  assert.equal(surface.floor(...ADMIN.world(0, 36.1)), null)
  assert.equal(surface.floor(...ADMIN.world(0, 0)), null)
})

test('樱顶四栋屋面可双向通行，能跨上门楼台基并沿南面女儿墙观景', () => {
  for(const arch of ARCHES)for(const side of [-1,1]) {
    const lane=arch+side*8.54, step=arch+side*7.3, center=arch+side*27
    let p=walkTo([arch,27],[lane,29])
    p=walkTo(p,[lane,65.72])
    p=walkTo(p,[center,65.72])
    assert.ok(surface.move(p,0,20)[1]<66)
    p=walkTo(p,[step,65.72])
    close(surface.floor(...p),LIBRARY+.22)
    assert.equal(surface.floor(arch+side*5.9,62),null)
    p=walkTo(p,[step,29])
    walkTo(p,[arch,27])
  }
  for(const sign of [-1,1]) {
    const p=walkTo([99*sign,30],[99*sign,65.72])
    assert.ok(Math.abs(surface.move(p,15*sign,0)[0])<104.5)
    for (const z of [40,54])for(const x of [27,81])assert.equal(surface.floor(sign*x,z),null)
  }
})

test('树干碰撞跨越网格边缘，斜走可从旁边绕过', () => {
  const walk = new WalkingSurface(relief, data)
  walk.obstacle(.03, 50, .32)
  assert.equal(walk.floor(-.1, 49.9), null)
  assert.equal(walk.floor(.1, 50.1), null)
  assert.ok(walk.move([0,56], 0, -20)[1] > 50)
  const [x,z] = walk.move([0,56], 1.55, -20)
  close(x,1.55)
  // The blocked component loses distance while sliding past the post.
  assert.ok(z > 36 && z < 40)
})

test('可由九一二操场沿两侧折返台阶走到行政楼门口', () => {
  for(const s of [-1,1]) {
    let p = ADMIN.world(s * 22, 52)
    for(const [x,z] of [[21.4,42.8],[0,42.8],[0,38.3],[19.7,38.3],[19.7,32],[0,32],[0,17]])
      p = walkTo(p, ADMIN.world(s * x, z))
    close(surface.floor(...p), 30.58)
  }
})

test('从操场向北穿过樱花大道可上老理学院台阶', () => {
  const from = place('science').walk
  walkTo(from, SCIENCE.world(0, 19))
})

test('沿山顶山径经过水塔到十八栋，能进入十九栋两端的拱廊', () => {
  const retained=data.buildings.filter(([id])=>villaIds.has(id))
  assert.equal(retained.length,villaIds.size)
  assert.ok(retained.every(([,,p])=>p.length===4))
  let p=mountainPath[1]
  for (const dest of [...mountainPath.slice(2,-2), ...villaPath.slice(1)]) p=walkTo(p,dest)
  for(const s of [-1,1]) {
    const door=HOUSE_19.world(s*7.33,2.84)
    const front=HOUSE_19.world(s*7.33,7.1)
    walkTo(front,door)
    walkTo(door,front)
    walkTo(HOUSE_19.world(0,3.82),HOUSE_19.world(s*10.16,3.82))
    assert.equal(surface.floor(...HOUSE_19.world(s*7.33,1.95)),null)
  }
})

test('第 18 栋三道拱门和廊内横向通道可穿行，门柱、墙体不能穿过', () => {
  const p=place('aais'), q=place('villas')
  assert.ok(Math.hypot(p.walk[0]-q.walk[0],p.walk[1]-q.walk[1])>45)
  for (const u of [-5.5,0,5.5]) {
    const start=house18.world(u,9), interior=house18.world(u,3.06)
    walkTo(start,interior)
    walkTo(interior,start)
    assert.equal(surface.floor(...house18.world(u,.98)),null)
  }
  walkTo(house18.world(-5.5,3.06),house18.world(5.5,3.06))
  for(const u of [-8.18,-2.9,2.9,8.18])assert.equal(surface.floor(...house18.world(u,4.6)),null)
  let at=doors.aais.world(0,1.1)
  for(const via of [house18.world(0,8.4),[621.1,787.2],[662,784.4],HOUSE_19.world(0,8.32)])at=walkTo(at,via)
})

test('六一纪念亭可进，朱柱与石碑会挡住脚步', () => {
  const p=walkTo(place('pavilion').walk,MEMORIAL.world(0,1.12))
  close(surface.floor(...p),PAVILION_BASE+.51)
  assert.equal(surface.floor(MEMORIAL.x,MEMORIAL.z),null)
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3
    assert.equal(surface.floor(...MEMORIAL.world(2.86*Math.sin(a),2.86*Math.cos(a))),null)
  }
})

test('全景切换步行后恢复原视角和原选中的地标', () => {
  const nav = viewer()
  nav.toggleWalk(undefined, false)
  nav.advance(performance.now())
  assert.equal(nav.selected.id, 'dorm')
  nav.toggleWalk(undefined, false)
  nav.advance(performance.now())
  assert.equal(nav.selected, undefined)
  nav.pose.eye.toArray().forEach((x,i) => close(x, overview.eye[i]))
  nav.visit(place('admin'), false)
  nav.advance(performance.now())
  nav.turn(120, 8)
  const original = nav.pose.eye.clone()
  nav.fit()
  close(nav.pose.eye.distanceTo(original), 0)
  nav.toggleWalk(nav.selected, false)
  nav.advance(performance.now())
  nav.toggleWalk(undefined, false)
  nav.advance(performance.now())
  close(nav.pose.eye.distanceTo(original), 0)
  assert.equal(nav.selected.id, 'admin')
})

test('引导步行支持暂停，手动接管后可继续，低帧率也能到达樱顶', () => {
  for(const delay of [16, 144]) {
    let time = performance.now()
    const nav = viewer()
    nav.toggleWalk(place('dorm'), false)
    nav.advance(time)
    nav.toggleTrail()
    for(let i=0;i<20;i++) nav.advance(time += delay)
    assert.ok(nav.pose.eye.z < place('dorm').walk[1])
    nav.toggleTrail()
    const z = nav.pose.eye.z
    nav.advance(time += delay)
    close(nav.pose.eye.z, z)
    nav.toggleTrail()
    nav.turn(1,0)
    assert.equal(nav.autoWalk, false)
    nav.toggleTrail()
    for(let i=0;i<1900 && nav.autoWalk;i++) nav.advance(time += delay)
    assert.equal(nav.autoWalk, false)
    close(nav.pose.eye.z, 22, .03)
    close(nav.pose.eye.y, LIBRARY + 1.75)
    assert.equal(nav.advance(time + 300), null)
    assert.equal(nav.arrival.next.id,'library')
    nav.toggleTrail()
    for(let i=0;i<1700 && nav.autoWalk;i++)nav.advance(time += delay)
    assert.equal(nav.autoWalk,false)
    assert.equal(nav.arrival?.name,'樱顶')
    close(nav.pose.eye.x,terraceView.walk[0],.06)
    close(nav.pose.eye.z,terraceView.walk[1],.06)
    assert.ok(nav.pose.angle>.32)
  }
})

test('离线渲染器二进制可在 WebAssembly 中实例化', () => {
  const raster = new WebAssembly.Instance(new WebAssembly.Module(file('raster.wasm')), {
    env: {abort() { throw Error('raster abort') }},
  }).exports
  for(const name of ['reserve','begin','mesh','composite']) assert.equal(typeof raster[name], 'function')
  assert.ok(raster.memory instanceof WebAssembly.Memory)
})
