import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Model,Skin} from '../src/world/mesh.ts'
import {Road} from '../src/world/streets.ts'
import {jianLake,LAKE_LEVEL} from '../src/world/lake.ts'
import {Relief} from '../src/world/terrain.ts'
import {WalkingSurface} from '../src/world/walking.ts'
import {moonLake,moonDeck,moonLevel} from '../src/world/moonLake.ts'
import {terrainTiles} from '../src/world/grounds.ts'
import {probe,close} from './measure.mjs'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const data=JSON.parse(read('campus.json'))
const r=new Relief(read('relief.bin'))
const surface=new WalkingSurface(r,data),lake=new Model()
jianLake(lake,data,surface)
const mesh=probe(null,[moonLake(r,data.moon),lake,...terrainTiles(r,false,data)])

test('月湖的岸线在地形上开口，水面露出小岛，两岸道路没有断面',()=>{
  for(const p of [[803,119],[834,116],[751,196],[759,183],[930,141],[738,157],[745,137]]){
    close(mesh.y(...p,11),moonLevel)
    assert.equal(mesh.top(...p,11),Skin.lake)
    assert.equal(surface.floor(...p),null)
  }
  for(const [x,z] of [[726,152],[834,88],[909,97],[748,200],[949,178],[852,152],[772,193]]){
    close(mesh.y(x,z,5),r.meshHeight(x,z))
  }
  assert.equal(mesh.top(748.3,171.2,1.539),Skin.lawn)
})

test('月湖八段折桥的桥面与步行高度相同，两个方向都能通过',()=>{
  const p=data.moon.bridge
  assert.equal(p.length,9)
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i]
    const q=p[Math.max(0,i-1)],u=(x+q[0])/2,v=(z+q[1])/2
    close(mesh.y(u,v,4),moonDeck)
    close(surface.floor(u,v),moonDeck)
    close(surface.floor(x,z),moonDeck)
  }
  const steps=[[905.1,173.1],...p,[931.3,106.7]]
  let pos=steps[0]
  for(const [x,z] of [...steps,...steps.reverse()]){
    pos=surface.move(pos,x-pos[0],z-pos[1])
    close(Math.hypot(pos[0]-x,pos[1]-z),0)
  }
  const c=surface.move(p[5],6,0)
  assert.ok(c[0]<p[5][0]+1.254)
})

test('鉴湖水面低于步道，西北岸石栏有望柱，东岸铁栏下露出桥墩',()=>{
  for(const p of [[-132,250],[-151.3,251],[-111.7,258.43],[-107,234]]){
    assert.equal(mesh.top(...p,9),Skin.lake)
    close(mesh.y(...p,9),LAKE_LEVEL)
    assert.equal(surface.floor(...p),null)
  }
  const bank=data.grounds.find(([name])=>name==='落英湖')[1]
  assert.deepEqual(bank.at(-1),bank[0])
  const rail=new Road('',[bank.at(-2),...bank,bank[1]],3.25,false)
  for(let i=1;i<bank.length;i++){
    const at=offset=>rail.point(rail.along[i],offset)
    const stone=i>=5&&i<=26
    close(mesh.y(...at(.089),11.48),stone?11.377:11.217)
    assert.equal(mesh.top(...at(.089),11.48),stone?Skin.granite:Skin.metal)
    close(mesh.y(...at(2),10.41),10.138)
    assert.ok(Number.isFinite(surface.floor(...at(2))))
    assert.equal(surface.floor(...at(-.3)),null)
  }
  const pier=rail.point(rail.along[41],-.23)
  assert.equal(mesh.top(...pier,LAKE_LEVEL+.1,1),Skin.render)
})

test('湖心喷泉有高柱、低一圈的直立水柱和回落至水面的外弧',()=>{
  const y=(u,v)=>mesh.y(-111.7+u,253.3+v,23)-LAKE_LEVEL
  assert.ok(y(0,0)>12)
  assert.ok(y(.075,2.26)>4.5&&y(.075,2.26)<6.1)
  assert.ok(y(0,5.13)>1.35&&y(0,5.13)<2.05)
  assert.ok(y(0,6.48)<.7)
  assert.equal(mesh.top(-111.7,258.43),Skin.jet)
})
