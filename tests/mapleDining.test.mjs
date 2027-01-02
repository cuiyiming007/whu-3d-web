import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { place, namedView, findPlaces } from '../src/places.ts'
import { mapleDiningId, maple, court, study, shop, plinth, mainSteps, sideSteps, canteen, flavour, store, reading,
  across, along, long, short, bridge, benches, maples, street } from '../src/world/mapleDiningPlan.ts'
import { studentEntry, flavourEntry, readingEntry } from '../src/world/mapleDoors.ts'
import { mapleDining } from '../src/world/mapleDining.ts'
import { hasModel } from '../src/world/contextPlan.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streets } from '../src/world/streets.ts'
import { close, probe } from './measure.mjs'

const data=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url)))
const r=new Relief(readFileSync(new URL('../public/data/relief.bin',import.meta.url)))
const walk=new WalkingSurface(r,data),model=probe(mapleDining)
streets(data,r,walk)
const p=place('fengyuan')
const pt=(x,z)=>maple.world(x,z)

test('枫园两座食堂朝向同一层广场，阅览室比正门高，商铺在平台下层',()=>{
  assert.ok(hasModel(mapleDiningId))
  for(const [name,key] of [['枫园风味食堂','flavour'],['枫园阅览室','bridge'],['枫园CBD','shops']]){
    assert.equal(findPlaces('classic',name)[0],p)
    assert.equal(namedView(p,name).slug,key)
  }
  for(const [f,h] of [[canteen,plinth],[flavour,plinth],[reading,study],[store,shop+.444]]){
    const q=pt(...f.world(0,.583))
    close(walk.floor(...q),court+h)
    close(model.y(...q,court+h+1),court+h)
    assert.equal(walk.floor(...pt(...f.world(0,-.146))),null)
  }
  for(const f of [canteen,flavour])close(walk.floor(...pt(...f.world(0,4.12))),court)
  for(const q of [...benches,...maples])assert.equal(walk.floor(...pt(...q)),null)
  assert.ok(model.y(...pt(...reading.world(0,1.076)))>court+study+4.2)
})

test('枫园两组短阶和下到商铺的长短两道梯，每一级高于地形，走道和踏面等高',()=>{
  const top=[]
  for(const [f,s] of [[canteen,mainSteps],[flavour,sideSteps]])
    top.push([f,[{from:s.back,to:s.front,high:plinth,low:0,n:s.n}]])
  for(const [frame,stairs] of [...top,[long,along],[short,across]]){
    for(const {n,from,to,high,low} of stairs)for(let i=0;i<n;i++){
      const h=court+high+(low-high)*i/n
      const v=from+(to-from)*(i+.473)/n
      const q=pt(...frame.world(0,v))
      close(walk.floor(...q),h)
      close(model.y(...q,h+.28),h)
      for(const a of [-1.41,0,1.41]){
        const ground=r.meshHeight(...pt(...frame.world(a,v)))
        assert.ok(ground<h-.048,`step ${frame.x} @${v} ${ground} under ${h}`)
      }
    }
  }
})

test('广场可以步行到楼下街面再从另一边上来，侧船山路从桥面走至阅览室门前',()=>{
  function follow(a,...route){
    let q=pt(...a)
    for(const p of route){
      const dest=pt(...p)
      q=walk.move(q,dest[0]-q[0],dest[1]-q[1])
      assert.ok(Math.hypot(q[0]-dest[0],q[1]-dest[1])<.024,`going to ${p}, reached ${maple.local(...q)}`)
    }
  }
  follow([canteen.x,20.792],[canteen.x,10.747],[canteen.x,20.792],[12.684,21.936],
    [5.169,21.936],[5.169,street],[34.012,street],[34.012,27.223],[16.72,27.223])
  follow([5.169,24.017],[5.169,street],[store.x,street],[store.x,37.616])
  for(const s of [-1,1])assert.equal(walk.floor(...pt(...reading.world(s*bridge.width/2,3.5))),null)
  follow(reading.world(0,15.27),reading.world(0,.656))
})

test('两间食堂的六个白字分别凸出红底，台阶正前方可以直接走到门帘',()=>{
  for(const [draw,face,level] of [[studentEntry,2.061,4.634],[flavourEntry,1.321,4.396]]){
    const {z}=probe(draw)
    for(const x of [-.93,-.56,-.205,.14,.524,.896]){
      let count=0
      for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
        if(z(x+i*.032,level+j*.053)>face+.04)count++
      }
      assert.ok(count>1&&count<45,`${x} m, ${count} samples`)
    }
  }
  for(const f of [canteen,flavour])for(const u of [-1.21,-.61,0,.61,1.21]){
    for(let j=0;j<=63;j++)assert.ok(Number.isFinite(walk.floor(...pt(...f.world(u,.723+.124*j)))))
  }
})

test('枫园阅览室上亮有一排交织钢条，左扇折门收拢，右侧保留半幅',()=>{
  const {z}=probe(readingEntry)
  const mid=study+2.566
  assert.ok(z(0,mid)>.157)
  assert.ok(z(.071,mid)<.127)
  assert.ok(z(.071,mid+.094)>.173)
  assert.ok(z(-1.989,study+1.071)>.163)
  assert.ok(z(-1.97,study+1.071)<.058)
  assert.ok(z(-.183,study+1.42)>.314)
  assert.ok(z(1.219,study+.886)>.062)
  assert.ok(z(2.232,study+3.286)>1.185)
  assert.equal(namedView(p,'枫园阅览室题字').slug,'plaque')
})
