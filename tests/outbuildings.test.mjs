import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { findPlaces, namedView, place } from '../src/places.ts'
import { Skin } from '../src/world/mesh.ts'
import { besideHall, besideBoguan, eastFrame, westFrame, buildingOutline } from '../src/world/wingPlan.ts'
import { blockPlan } from '../src/world/contextPlan.ts'
import { sideGlass } from '../src/world/outbuildings.ts'
import { contextBlock } from '../src/world/context.ts'
import { inPlot,trialPlots } from '../src/world/trialPlots.ts'
import { outbuildings, shortTunnel, longTunnel, glazedEast, glazedPair, longScreen,
  narrowStore, westTerrace, shadedWest, whiteRoof, sideHouse, sideD, brownRoof, moonAnnex } from '../src/world/outbuildingPlan.ts'
import { close,probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
function house(id) {
  const b=blockPlan(data.buildings.find(([k])=>k===id),data,relief)
  const hit=probe(m=>contextBlock(m,b))
  return {b,roof:(u,v)=>hit.y(...b.frame.world(u,v)),skin:(u,v)=>hit.top(...b.frame.world(u,v))}
}

test('湖滨两座筒形棚的长轴、弧形屋面和步行边界与各自轮廓一致',()=>{
  for(const id of [shortTunnel,longTunnel]){
    const {b,roof,skin}=house(id)
    assert.equal(b.info.use,'greenhouse')
    assert.equal(b.floors,1)
    assert.equal(surface.floor(b.frame.x,b.frame.z),null)
    assert.ok(b.w>(id===shortTunnel?10:23)&&b.w<(id===shortTunnel?11:24))
    const x=b.w*.173
    assert.ok(roof(x,0)>roof(x,b.d*.293))
    assert.ok(roof(x,b.d*.293)>roof(x,b.d*.483))
    assert.equal(skin(x,.881),Skin.greenhouse)
    close(roof(x,-1.13),roof(x,1.13))
  }
  assert.ok(Number.isFinite(surface.floor(563.18,-315.713)))
})

test('乌鱼岭南坡的双脊棚有排水槽，单脊与网棚的截面和材质各不相同',()=>{
  const twin=house(glazedPair),single=house(glazedEast),dark=house(longScreen)
  for(const side of [-1,1]){
    const z=side*(twin.b.d/4+.059)
    assert.ok(twin.roof(.724,z)>twin.roof(.724,0)+.77)
    assert.ok(single.roof(2.87,0)>single.roof(2.87,z)+.412)
    assert.equal(twin.skin(1.075,side*1.013),Skin.greenhouse)
    assert.equal(dark.skin(1.075,side*1.013),Skin.screen)
  }
  for(const {b} of [twin,single,dark])assert.equal(b.floors,1)
  for(const id of Object.keys(outbuildings))assert.ok(data.buildings.some(row=>row[0]===id),id)
})

test('田地随坡分畦，田内不留大树，田埂与坡面贴合且可以通行',()=>{
  const hit=probe(m=>trialPlots(()=>m,relief,data.plots))
  for(const [x,z] of [[554,-297],[500,187],[541,197],[531,160],[755,218]]){
    assert.equal(inPlot(data.plots,x,z),true)
    const y=relief.meshHeight(x,z)
    assert.ok(hit.y(x,z)>y&&hit.y(x,z)<y+.095)
    assert.ok(Number.isFinite(surface.floor(x,z)))
  }
  assert.ok(relief.meshHeight(500,187)>relief.meshHeight(541,197)+3)
  assert.equal(inPlot(data.plots,0,0),false)
})

test('桂园斜脊、枫园路红瓦、狭长棚和弘毅路两级平台遵循各自的平面',()=>{
  for(const id of ['153743114','153743117','1383028678','1383028679','1383028677','103938944','103938948']){
    const {b,roof,skin}=house(id)
    assert.ok(roof(0,0)>roof(0,.431*b.d)+1)
    assert.equal(skin(.42,.26*b.d),id==='153743114'?Skin.roof:Skin.flatTile)
    close(roof(0,1.161),roof(0,-1.161))
  }
  assert.equal(house(narrowStore).b.floors,1)
  const {roof}=house(westTerrace)
  assert.ok(roof(-8,-3)>roof(18,-3)+.65)
  for(const x of [-19,-10.29,-7.12,-3.93,4.17])assert.ok(roof(x,4.801)>roof(x,2)+1.31)
})

test('月湖南岸的低房、红褐色横脊和白顶旁独立的双跨棚',()=>{
  const white=house(whiteRoof),east=house(brownRoof),net=house(shadedWest)
  for(const {b} of [white,east,net,house(moonAnnex),house('1476740528'),house('1476740527')]){
    assert.equal(b.floors,1)
    assert.ok(b.h<6)
  }
  assert.equal(white.skin(.403,-.218),Skin.membrane)
  assert.equal(net.skin(-13.168,1.42),Skin.screen)
  assert.equal(net.skin(13.168,-4.11),Skin.screen)
  assert.equal(east.skin(1.102,3.131),Skin.flatTile)
  assert.ok(east.roof(2.188,3.846)>east.roof(-14,3.846)+1.25)
  const shed=probe(m=>sideGlass(m,relief))
  const centre=sideHouse.world(.296,.001)
  for(const sign of [-1,1]){
    const ridge=sideHouse.world(.296,sign*(sideD/4+.034))
    assert.ok(shed.y(...ridge)>shed.y(...centre)+.55)
    assert.ok(shed.y(...ridge)<white.roof(.66,.47))
    assert.equal(shed.top(...sideHouse.world(1.84,sign*1.57)),Skin.greenhouse)
    assert.equal(surface.floor(...ridge),null)
  }
  for(const p of [[847,184.9],[864,187.1],[830.6,168.4],[856.9,144.3]])
    assert.ok(Number.isFinite(surface.floor(...p)))
})

test('沿田边和灰瓦房搜索后可以从四处地面起步',()=>{
  for(const [key,word,part] of [
    ['languages','乌鱼岭试验田','plots'],['socialresearch','月湖南岸','plots'],
    ['hubin','湖滨弧顶棚','plots'],['guiyuan','桂园北坡','ridge'],
  ]){
    const p=place(key),view=namedView(p,word)
    assert.deepEqual(findPlaces('campus',word),[p],word)
    assert.equal(view.slug,part)
    assert.equal(namedView(p,view.venue.title),view)
    const {walk:[x,z],face:[u,v]}=view.start
    assert.ok(Number.isFinite(surface.floor(x,z)))
    const scale=1.085/Math.hypot(u-x,v-z)
    const [a,c]=surface.move([x,z],(u-x)*scale,(v-z)*scale)
    close(Math.hypot(a-x,c-z),1.085)
  }
})

test('水工所东侧双翼对称，入口退进，楼间留出的空隙和切角都能走',()=>{
  for(const [id,f,free,blocked] of [
    [besideHall,eastFrame,[[0,1],[0,-6.3],[0,-5.33],[0,3.22]],[[0,-2.5],[-6,-.5],[6,-.5]]],
    [besideBoguan,westFrame,[[-10,5.74],[-12,6.12]],[[-3,0],[7,-2]]],
  ]){
    const {b}=house(id),hit=probe(m=>contextBlock(m,b))
    const p=data.buildings.find(([k])=>k===id)[2]
    assert.equal(buildingOutline(id,p),b.pts)
    assert.notEqual(p,b.pts)
    for(const q of free){
      const pt=f.world(...q)
      assert.equal(hit.y(...pt),undefined)
      assert.ok(Number.isFinite(surface.floor(...pt)))
    }
    const heights=blocked.map(q=>{
      const pt=f.world(...q)
      assert.equal(surface.floor(...pt),null)
      return hit.y(...pt)-b.h
    })
    if(id===besideHall){
      const [mid,l,r]=heights
      close(l,r)
      assert.ok(mid+.192<l)
      const a=f.world(0,6.41),e=f.world(0,.714)
      const q=surface.move(a,e[0]-a[0],e[1]-a[1])
      close(q[0],e[0])
      close(q[1],e[1])
    }else assert.ok(heights[0]>heights[1]+.526)
  }
})

test('湖滨两片屋顶的脊线垂直，东科技楼旁的蓝棚与平顶各止于转角',()=>{
  const axis=id=>{
    const {roof,b}=house(id),s=b.frame.c<0?-1:1
    return (x,z)=>roof(s*x,s*z)-b.h
  }
  const east=axis('103948540')
  close(east(-12,2),east(9,1))
  assert.ok(east(-2,0)>east(-12,2)+.73)
  const wide=axis('103947055'),thin=axis('1477325029')
  close(wide(2,1),wide(2,5))
  assert.ok(wide(2,1)>wide(0,1)+.47)
  close(thin(-4,0),thin(4,0))
  assert.ok(thin(0,0)>thin(0,2)+.62)
  for(const [id,x,z] of [
    ['103948540',-12,-4],['1477870027',5,-5],['1493545720',-5,-6],
    ['1392319214',-4,-3],['1382747107',-7,-4],['1382740429',-10,6],
  ])assert.ok(Number.isNaN(axis(id)(x,z)),id)
  assert.equal(house('1392319214').b.floors,2)
})

test('东科技楼和物院新楼旁的两处小楼保留地图门址，地面能一直走到雨篷下',()=>{
  for(const id of ['103948540','1443265138']){
    const {b}=house(id)
    assert.equal(b.entries.length,1)
    const e=b.entries[0],f=e.wall.frame
    const a=f.world(e.center,4.28),o=f.world(e.center,.964)
    const p=surface.move(a,o[0]-a[0],o[1]-a[1])
    close(p[0],o[0])
    close(p[1],o[1])
    close(surface.floor(...p),e.sill,.039)
  }
})
