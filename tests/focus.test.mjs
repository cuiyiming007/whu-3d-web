import test from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { Navigation } from '../src/navigation.ts'
import { oldLibrary } from '../src/world/library.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { pickSurface } from '../src/world/picking.ts'

const material=new MeshBasicMaterial({side:DoubleSide})
function chunks(draw){
  const m=new Model()
  draw(m)
  return m.chunks(material,'建筑')
}

function viewer(parts){
  const camera=new PerspectiveCamera(35,1.6,.45,6400)
  const flat={floor:()=>0,move:([x,z],dx,dz)=>[x+dx,z+dz]}
  const nav=new Navigation(camera,{height:()=>0},flat)
  const canvas=new EventTarget()
  const rect={left:17,top:35,width:1280,height:800}
  canvas.getBoundingClientRect=()=>rect
  const original=globalThis.window
  globalThis.window=new EventTarget()
  try {nav.bind(canvas,parts)} finally {
    if(original===undefined)delete globalThis.window
    else globalThis.window=original
  }
  function click(x,y){
    canvas.dispatchEvent(Object.assign(new Event('dblclick'),{clientX:rect.left+x,clientY:rect.top+y}))
  }
  return {nav,camera,click}
}

test('全景双击老图书馆屋檐，拉近、转向和缩放都保持命中点的三维坐标',()=>{
  const parts=chunks(oldLibrary)
  const {nav,camera,click}=viewer(parts)
  const ray=new Raycaster()
  ray.setFromCamera(new Vector2(0,.25),camera)
  const roof=ray.intersectObjects(parts.map(c=>c.mesh),false)[0].point
  assert.ok(roof.y>50)
  const range=nav.pose.range
  click(640,300)
  assert.ok(nav.flying)
  nav.advance(performance.now()+2000)
  assert.equal(nav.pose.range,range*.54)
  assert.ok(nav.focused.distanceTo(roof)<1e-6)
  nav.turn(37,-16)
  nav.zoom(.8)
  nav.advance(performance.now()+2100)
  assert.ok(nav.focused.distanceTo(roof)<1e-6)
  const center=roof.clone().project(camera)
  assert.ok(Math.hypot(center.x,center.y)<1e-6)
})

test('立面挡住后楼，门洞可以看穿，未加载或隐藏的细部不截断视线',()=>{
  const front=chunks(m=>{
    m.wall(-3,0,5,4,6,0)
    m.wall(3,0,5,4,6,0)
    m.wall(0,4,5,2,2,0)
  })
  const back=chunks(m=>m.wall(0,0,-8,15,6,0))
  const m=new Model('deferred')
  m.wall(0,0,-12,6,6,0)
  m.detail(()=>m.wall(0,0,7,6,6,0))
  const streamed=m.chunks(material,'窗',100,50,true)
  const all=[...back,...front,...streamed]
  const camera=new PerspectiveCamera(50,1,.1,100)
  camera.position.set(0,2,10)
  camera.updateMatrixWorld()
  const cast=x=>{
    const caster=new Raycaster()
    caster.setFromCamera(new Vector2(x,0),camera)
    return pickSurface(caster.ray,camera,all)?.point.z
  }
  assert.equal(cast(0),-8)
  assert.equal(cast(.6),5)
  assert.ok(streamed[1].load)
  streamed[1].load()
  assert.equal(cast(0),7)
  streamed[1].mesh.visible=false
  assert.equal(cast(0),-8)
  // Cutout rectangles do not fill a doorway, even in the same chunk.
  all.push(...chunks(m=>{
    m.wall(0,0,7,8,5,0,20)
    m.wall(0,0,6,8,5,0,Skin.spray)
  }))
  assert.equal(cast(0),-8)
  assert.equal(cast(.6),5)
  // A hill in front of the wall is also an occluder.
  all.push(...chunks(m=>m.wall(0,0,8,12,5,0,Skin.terrain)))
  assert.equal(cast(.6),8)
})

test('偏轴视角按画布坐标选中立面，忽略近裁面之前和远裁面以外的物体',()=>{
  const parts=chunks(m=>{
    m.wall(0,0,9.1,40,20,0)
    m.wall(0,0,0,40,20,0)
    m.wall(0,0,-5,40,20,0)
  })
  const {nav,camera,click}=viewer(parts)
  camera.position.set(0,3,10)
  camera.rotation.set(0,0,0)
  camera.near=1
  camera.far=11
  camera.fov=65
  camera.setViewOffset(1280,800,32,0,1280,800)
  camera.updateMatrixWorld()
  // Along this oblique ray the first wall is more than one metre away,
  // but its depth is only 0.9 m. The second one has depth 10 m.
  const point=new Vector3(8,3,0)
  const ndc=point.clone().project(camera)
  const caster=new Raycaster()
  caster.setFromCamera(ndc,camera)
  camera.far=9
  assert.equal(pickSurface(caster.ray,camera,parts),undefined)
  camera.far=11
  click((1+ndc.x)*640,(1-ndc.y)*400)
  nav.advance(performance.now()+2000)
  assert.ok(nav.focused.distanceTo(point)<1e-6)
})

test('双击近处湖面保持地面视角，远处延伸到天际的水面不会把视角移出校园',()=>{
  const lake=chunks(m=>m.slab(0,-.18,0,15000,15000,0,Skin.water))
  const {nav,camera,click}=viewer(lake)
  camera.position.set(0,30,0)
  camera.lookAt(0,0,-3000)
  camera.updateMatrixWorld()
  click(640,400)
  assert.equal(nav.flying,false)
  camera.lookAt(0,0,-300)
  camera.updateMatrixWorld()
  click(640,400)
  nav.advance(performance.now()+2000)
  assert.ok(nav.focused.distanceTo(new Vector3(0,5,-301.8))<1e-5)
})

test('双击球场草地和跑道的俯瞰高度一致',()=>{
  for(const skin of [Skin.court,Skin.track]){
    const {nav,click}=viewer(chunks(m=>m.slab(0,.15,0,3000,3000,0,skin)))
    click(640,400)
    nav.advance(performance.now()+2000)
    assert.ok(Math.abs(nav.focused.y-5)<1e-6)
  }
})

test('双击天空无动作，地面和地图保持俯瞰高度，步行双击仍设置行走目标',()=>{
  const parts=chunks(m=>m.slab(0,0,0,3000,3000,0,Skin.terrain))
  const {nav,click}=viewer(parts)
  click(640,0)
  assert.equal(nav.flying,false)
  click(640,400)
  nav.advance(performance.now()+2000)
  assert.ok(Math.abs(nav.focused.y-5)<1e-6)
  nav.locate(30,40)
  nav.advance(performance.now()+2000)
  assert.ok(nav.focused.distanceTo(new Vector3(30,5,40))<1e-6)
  nav.toggleWalk(undefined,false)
  nav.advance(performance.now()+2000)
  const start=nav.pose.eye.clone()
  click(640,700)
  assert.ok(nav.walking&&!nav.flying)
  nav.advance(performance.now()+2400)
  assert.ok(nav.pose.eye.distanceTo(start)>.3)
})
