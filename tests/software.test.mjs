import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { SoftwareRenderer } from '../src/world/software.ts'
import { canopyGrid } from '../src/world/reflectedTrees.ts'
import { Frame } from '../src/world/math.ts'
import { Model, Skin } from '../src/world/mesh.ts'

const code=readFileSync(new URL('../public/data/raster.wasm',import.meta.url))

test('漫游时分块复用光栅缓冲，保持石墙、铭牌、阴影及换景后的颜色', t=>{
  const old=globalThis.ImageData
  globalThis.ImageData=class { constructor(pixels){this.data=pixels} }
  t.after(()=>{ if(old)globalThis.ImageData=old
    else delete globalThis.ImageData })
  const layer=(rgb)=>({width:1,height:1,getContext:()=>({
    getImageData:()=>({data:Uint8ClampedArray.of(...rgb,255)})
  })})
  let pixels
  const canvas={getContext:()=>({putImageData:image=>{pixels=image.data.slice()}})}
  const signs=[[255,30,12],[9,21,252]].map(rgb=>{
    const sign=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.Texture(layer(rgb))}))
    sign.position.z=.4
    return sign
  })
  // Black horizontal hairlines. The central ray falls in the clear gap.
  const brush=new Uint8ClampedArray(64*4)
  for(let i=1;i<64;i+=4)brush[i*4+3]=255
  const strokes={width:1,height:64,getContext:()=>({getImageData:()=>({data:brush})})}
  const ink=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.Texture(strokes)}))
  ink.position.z=.017
  signs.push(ink)
  const motif=new Uint8ClampedArray(384*384*4)
  for(const [i,v] of [[96,250],[288,29]])motif[(96*384+i)*4]=v
  for(const [i,v] of [[96,29],[288,250]])motif[(288*384+i)*4]=v
  const relief={width:384,height:384,getContext:()=>({getImageData:()=>({data:motif})})}
  const r=new SoftwareRenderer(canvas,code,layer([0,0,0]),signs,layer([0,0,0]),relief)
  const scene=new T.Scene()
  const view=new T.PerspectiveCamera(60,1,.1,100),sun=new T.OrthographicCamera(-8,8,8,-8,.1,100)
  for(const c of [view,sun]){
    c.position.set(0,1,3)
    c.lookAt(0,0,0)
    c.updateMatrixWorld()
  }
  const mat=new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries({
    uSun:new T.Vector3(0,0,1),uFocus:3,uDusk:0,uSeason:0,uTime:0,
    uDawn:0,uLakeLevel:-.18,uMirrorPass:false,uReflection:null
  }).map(([k,value])=>[k,{value}]))})
  function wall(){
    const m=new Model()
    m.wall(0,-4,0,9,8,0xbacb94,Skin.ashlar)
    return m.chunks(mat,'石墙')[0].mesh
  }
  scene.add(wall(),...signs)
  function draw(which=-1,w=27){
    r.resize(w,w)
    for(const [i,s] of signs.entries())s.visible=i===which
    r.render(scene,view,sun,mat,false,false)
    const centre=(w*w-1)/2
    return [...pixels.slice(centre*4,centre*4+3)]
  }
  signs.forEach(s=>s.visible=false)
  r.render(scene,view,sun,mat,true,false)
  const stone=draw(),expected=pixels
  assert.ok(stone[1]>stone[0]&&stone[0]>stone[2])
  const red=draw(0),blue=draw(1)
  assert.ok(red[0]>red[2]*3&&blue[2]>blue[0]*3)
  assert.deepEqual(draw(0,129),red)
  const capacity=r.mod.memory.buffer.byteLength
  for(let i=0;i<30;i++){
    scene.clear()
    scene.add(wall(),...signs)
    assert.deepEqual(draw(i%2),i%2?blue:red)
    draw()
    assert.deepEqual(pixels,expected)
  }
  assert.equal(r.mod.memory.buffer.byteLength,capacity)
  view.position.set(0,0,2)
  view.lookAt(0,0,0)
  view.fov=90
  view.updateProjectionMatrix()
  view.updateMatrixWorld()
  const background=draw(-1,65),mark=draw(2,65)
  for(let i=0;i<3;i++){
    assert.ok(mark[i]<background[i]*.91&&mark[i]>background[i]*.43,`笔画覆盖 ${mark} / ${background}`)
  }
  // Keep the same world coordinates and change only the ornament's UVs.
  // If a new material fails to store them at scan conversion this becomes
  // a uniform cap or inherits parts of the previous frame.
  const tile=(u,v)=>{
    const m=new Model()
    for(const p of [[-1,-1,0],[1,-1,0],[0,1,0]])m.vertex(p,[0,0,1],0x307370,Skin.tileEnd,u,v)
    m.face(0,1,2)
    scene.clear()
    scene.add(m.chunks(mat,'瓦当')[0].mesh)
    return draw(-1,u< -1.5?749:161)[1]
  }
  const rim=tile(.848,0),plain=tile(.981,0)
  assert.ok(rim>plain+10,`瓦当边缘 ${rim} / ${plain}`)
  assert.equal(tile(.848,0),rim)
  assert.ok(tile(3,.779)>tile(3,.986)+10)
  assert.ok(tile(-3,0)>tile(-6,0)+26)
  assert.ok(tile(-12,0)>tile(-9,0)+26)
})

test('延迟加载不改变旋转坐标、两层细部、阴影外壳和索引', ()=>{
  function build(mode){
    const m=new Model(mode)
    let calls=0
    for(const x of [-10,7])m.at(x,14,-63,.27,()=>{
      m.box(0,0,0,7,5,4,0xe2dccc,Skin.stone)
      m.at(-1.2,2,1.967,-.11,()=>m.detail(()=>{
        calls++
        m.wall(0,0,.05,2,2,0x476267,Skin.glass)
        m.detail(()=>m.beam([-.94,.5,.1],[.94,.5,.1],.06,0x322218))
      }))
    })
    return {m,calls:()=>calls}
  }
  const mat=new T.MeshBasicMaterial()
  const eager=build('immediate').m.chunks(mat,'窗',800,80)
  const {m,calls}=build('deferred')
  const batch=m.chunks(mat,'窗',800,80,true)
  assert.equal(calls(),0)
  assert.equal(batch[0].load,undefined)
  const near=batch[1],rough=near.mesh.geometry.boundingSphere
  near.load()
  assert.equal(near.load,undefined)
  assert.equal(calls(),2)
  assert.ok(rough.center.distanceTo(near.center)+near.radius<=rough.radius)
  for(const [i,c] of eager.entries()){
    const g=c.mesh.geometry,other=batch[i].mesh.geometry
    assert.deepEqual(other.index.array,g.index.array)
    for(const k of Object.keys(g.attributes))assert.deepEqual(other.attributes[k].array,g.attributes[k].array)
    assert.deepEqual(other.boundingSphere,g.boundingSphere)
  }
})

test('斜墙、分段基座与压顶石缝使用连续的米制坐标',()=>{
  for(const kind of [Skin.stone,Skin.ashlar,Skin.rubble,Skin.pointedRubble,Skin.bond,Skin.repointed]){
    for(const yaw of [0,Math.PI/4,-Math.PI/4,1.741,-2.071]){
      const m=new Model()
      m.at(-401,23,219,yaw,()=>{
        m.wall(-1.32,.5,.271,2.64,1.84,0xaba180,kind)
        m.wall(.52,.5,.271,1.04,1.84,0xb1ad98,kind)
        m.slab(0,2.34,.1,3.66,.487,0xc6bea4,kind)
      })
      const {surface}=m.chunks(new T.MeshBasicMaterial(),'转角石材')[0].mesh.geometry.attributes
      const u=i=>surface.getX(i),v=i=>surface.getY(i)
      const eq=(a,b)=>assert.ok(Math.abs(a-b)<.00013,`${a} ≠ ${b}`)
      eq(u(1)-u(0),2.64)
      eq(v(2)-v(1),1.84)
      eq(u(1),u(4))
      eq(v(1),v(4))
      eq(Math.hypot(u(9)-u(8),v(9)-v(8)),3.66)
      eq(Math.hypot(u(10)-u(9),v(10)-v(9)),.487)
    }
  }
})

test('漫游近景切换时，最后一块缓冲只按新增容量扩展，保留先前纹理',()=>{
  const m=new WebAssembly.Instance(new WebAssembly.Module(code),{env:{abort:assert.fail}}).exports
  const unit=1024**2,atlas=m.reserve(13*unit)
  new Uint8Array(m.memory.buffer,atlas,13*unit).fill(83)
  const p=m.workspace(18*unit)
  for(const bytes of [24*unit,24*unit+128,26*unit,36*unit,47*unit,48*unit+160]){
    assert.equal(m.workspace(bytes),p)
    const mem=m.memory.buffer
    assert.ok(mem.byteLength>=p+bytes)
    assert.ok(mem.byteLength-p-bytes<unit+64)
    assert.equal(new Uint8Array(mem)[atlas+13*unit-1],83)
    new Uint8Array(mem)[p+bytes-1]=173
    assert.equal(m.workspace(2048),p)
    assert.equal(new Uint8Array(m.memory.buffer)[p+bytes-1],173)
  }
})

function chart(t){
  const old=globalThis.ImageData
  globalThis.ImageData=class { constructor(pixels){this.data=pixels} }
  t.after(()=>{if(old)globalThis.ImageData=old
    else delete globalThis.ImageData})
  const frame=new Frame(-11,12,-1.967)
  const [x,z]=frame.world(0,9)
  const grid=canopyGrid([{x,y:0,z,kind:'plane',w:5.4,h:10}])
  // Synthetic silhouette of one trunk. It should be visible in the
  // centre of a pane only from directly in front of this angled wall.
  const mask=new Uint8ClampedArray(512*512*4)
  for(let j=256;j<512;j++)for(let i=121;i<135;i++)mask[(j*512+i)*4]=214
  const layer=(width=1,height=1,data=new Uint8ClampedArray(4))=>
    ({width,height,getContext:()=>({getImageData:()=>({data})})})
  let centre
  const canvas={getContext:()=>({putImageData:({data})=>{
    centre=[...data.slice(data.length/2-2,data.length/2+1)]
  }})}
  const r=new SoftwareRenderer(canvas,code,layer(),[],layer(),layer(),grid,layer(512,512,mask))
  const v=new T.PerspectiveCamera(52,1,.08,80),sun=new T.OrthographicCamera(-9,9,9,-9,.1,70)
  sun.position.set(0,29,4)
  sun.lookAt(0,0,0)
  sun.updateMatrixWorld()
  const m=new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries({
    uSun:new T.Vector3(0,1,0),uFocus:4,uDusk:0,uSeason:0,uTime:0,
    uDawn:0,uLakeLevel:-.18,uMirrorPass:false,uReflection:null,
  }).map(([k,value])=>[k,{value}]))})
  const scene=new T.Scene()
  return function draw(kind,side,u=.5,vCoord=.5,extra=undefined){
    const a=new Model()
    a.at(frame.x,4,frame.z,frame.yaw,()=>{
      for(const p of [[-3,-2,0],[3,-2,0],[0,2,0]])a.vertex(p,[0,0,1],0x718589,kind,u,vCoord)
      a.face(0,1,2)
      extra?.(a)
    })
    scene.clear()
    scene.add(a.chunks(m,'玻璃')[0].mesh)
    const [x,z]=frame.world(side,3)
    v.position.set(x,4,z)
    v.lookAt(frame.x,4,frame.z)
    v.updateMatrixWorld()
    r.resize(193,193)
    r.render(scene,v,sun,m,false,false)
    return centre
  }
}

test('浅窗洞投下局部阴影，同平面接缝与隔开两米的前景不压暗墙面',t=>{
  const draw=chart(t)
  const sample=(x,z)=>draw(Skin.plain,0,.5,.5,m=>m.wall(x+.4,-1,z,.8,2,0x718589))[1]
  const flat=draw(Skin.plain,0)[1]
  for(const side of [-.54,.54])assert.equal(draw(Skin.plain,side)[1],flat)
  assert.equal(sample(.032,0),flat)
  assert.ok(sample(.032,.176)<flat-6)
  assert.ok(sample(.032,1.99)>=flat-2)
  assert.equal(sample(.71,.176),flat)
  assert.equal(draw(Skin.plain,0)[1],flat)
})

test('万林馆金属板上下错缝，竖缝随高度斜移，横缝贯通',t=>{
  const draw=chart(t)
  const sample=(u,v)=>draw(Skin.hammered,0,u,v)[1]
  // Hammer marks can catch the sun right on a joint. Compare the
  // averages over three courses, not the brightness of a single pixel.
  const mean=(u,y)=>[-1,0,1].reduce((sum,row)=>sum+sample(u,row+y),0)/3
  for(const y of [.22,.55,.85]){
    const seam=.217*y
    assert.ok((mean(seam+.31,y)+mean(seam-.26,y))/2>mean(seam,y)+18)
  }
  for(const u of [.35,.65])assert.ok(mean(u,.34)>mean(u,0)+13)
})

test('实木窗格与转角玻璃分开着色，沿窗走动时映出的树枝跟着视线移动',t=>{
  const draw=chart(t)
  for(const kind of [Skin.glass,Skin.casement,Skin.curtain]){
    const trunk=draw(kind,0)
    for(const side of [-.41,.41]){
      const clear=draw(kind,side)
      assert.ok(clear[1]>trunk[1]+14,`窗材 ${kind} 侧向 ${side} 树影 ${trunk} 空隙 ${clear}`)
    }
    assert.deepEqual(draw(kind,0),trunk)
    assert.deepEqual(draw(kind,0,0),draw(kind,.41,0))
  }
  assert.deepEqual(draw(Skin.plain,0),draw(Skin.plain,-.41))
})

test('错缝小石材按铺贴比例缩放米制坐标，墙段交界不重置横缝',()=>{
  for(const [rx,ry] of [[3.34,4.581],[1.76,2.851],[.838,.72]]){
    const m=new Model()
    m.at(-521.3,1.73,.3,-.043091,()=>{
      m.wall(-1.5,-1.5,0,3,1.5,0x756855,Skin.ashlar,3*rx,1.5*ry)
      m.wall(-1.5,0,0,3,4.3,0x756855,Skin.ashlar,3*rx,4.3*ry)
      m.wall(1,0,0,2,4.3,0x756855,Skin.ashlar,2*rx,4.3*ry)
    })
    const {surface:s}=m.chunks(new T.MeshBasicMaterial(),'小块石面')[0].mesh.geometry.attributes
    const eq=(a,b)=>assert.ok(Math.abs(a-b)<.00041,`${a} ≠ ${b}`)
    eq(s.getX(5)-s.getX(4),3*rx)
    eq(s.getY(6)-s.getY(5),4.3*ry)
    for(const [a,b] of [[2,5],[3,4],[5,8],[6,11]]){
      eq(s.getX(a),s.getX(b))
      eq(s.getY(a),s.getY(b))
      assert.equal(s.getZ(a),Skin.ashlar)
    }
  }
})

test('透过石墙的一像素窄缝看窗棂，移动和停下时分批裁剪都与逐根绘制一致',t=>{
  const old=globalThis.ImageData
  globalThis.ImageData=class { constructor(pixels){this.data=pixels} }
  t.after(()=>{if(old)globalThis.ImageData=old
    else delete globalThis.ImageData})
  let pixels
  const canvas={getContext:()=>({putImageData:image=>{pixels=image.data.slice()}})}
  const layer={width:1,height:1,getContext:()=>({getImageData:()=>({data:new Uint8Array(4)})})}
  const renderer=new SoftwareRenderer(canvas,code,layer,[],layer,layer)
  const mat=new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries({
    uSun:new T.Vector3(0,0,1),uFocus:4,uDusk:0,uSeason:0,uTime:0,uDawn:0,
    uLakeLevel:-.18,uMirrorPass:false,uReflection:null,
  }).map(([k,value])=>[k,{value}]))})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.135,180)
  const light=new T.OrthographicCamera(-24,24,24,-24,.1,80)
  light.position.set(0,4,32)
  light.updateMatrixWorld()
  const bars=new Model(),wall=new Model(),pieces=[]
  for(const sign of [-1,1])wall.wall(sign*2.009,1,3,4,6,0x315a55)
  const mesh=m=>m.chunks(mat,'窗')[0].mesh
  const screen=mesh(wall)
  for(let i=-80;i<=80;i++){
    const single=new Model()
    for(const m of [bars,single])m.box(i*.16,2,0,.12,4,.14,i%2?0xbac984:0xe44830)
    pieces.push(mesh(single))
  }
  const all=mesh(bars)
  renderer.resize(151,151)
  const draw=(items,moving)=>{
    scene.clear()
    scene.add(screen,...items)
    renderer.render(scene,camera,light,mat,false,moving)
    return pixels
  }
  for(const [x,z,yaw] of [[0,8,0],[1.905,7,.32],[.52,1.83,-.324],[0,.18,.71],[-9,-3,2.97]]){
    camera.position.set(x,4,z)
    camera.rotation.y=yaw
    camera.updateMatrixWorld()
    for(const moving of [true,false]){
      const one=draw([all],moving),each=draw(pieces,moving)
      assert.deepEqual(one,each)
      if(x===0&&z===8){
        const i=4*(151*75+75)
        assert.ok(one[i]>one[i+1]*2)
        for(const s of [-4,4])assert.ok(one[i+s]<one[i+s+1])
      }
    }
  }
})
