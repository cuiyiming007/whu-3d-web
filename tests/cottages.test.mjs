import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera } from 'three'
import { findPlaces, namedView, place, villaWalks } from '../src/places.ts'
import { villaViews } from '../src/villaViews.ts'
import { Navigation } from '../src/navigation.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { ENLAI, crest, foot, count, flights, beginStair, endStair, flight, halfStair, railStart,
  railEnd, topWalk, lip, tread, rise, run, landing, zhouEnd } from '../src/world/enlaiPlan.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { twentyFirst } from '../src/world/twentyOne.ts'
import { laterHouses } from '../src/world/villa1933.ts'
import { secondHouse } from '../src/world/two.ts'
import { pairedHouse } from '../src/world/pairedHouse.ts'
import { twelfth } from '../src/world/twelve.ts'
import { fourteenth } from '../src/world/fourteen.ts'
import { sixteenth } from '../src/world/sixteen.ts'
import { seventeenth } from '../src/world/seventeen.ts'
import { thirteenth } from '../src/world/thirteen.ts'
import { eleventh } from '../src/world/eleven.ts'
import { tenth } from '../src/world/ten.ts'
import { middleDrive } from '../src/world/middleLane.ts'
import { middle, middleRoad } from '../src/world/middleLanePlan.ts'
import { twentieth } from '../src/world/twenty.ts'
import { upperDrive } from '../src/world/villaLane.ts'
import { lanes } from '../src/world/villaLanePlan.ts'
import { hillOffices } from '../src/world/hillOffice.ts'
import { hillOffice, officeBase, hillOfficeId } from '../src/world/lodgePlan.ts'
import { hasModel } from '../src/world/contextPlan.ts'
import { mountainLodge } from '../src/world/lodge.ts'
import { lodge, lodgeBase, axis, topStep, paving, run as lodgeRun, toe, steps, rampFoot, rampTop, posts, postRows, lionX, lionZ, doorSteps } from '../src/world/lodgePlan.ts'
import { summit } from '../src/world/summit.ts'
import { summitRock, mountainPath } from '../src/world/summitPlan.ts'
import { mountainSteps } from '../src/world/enlai.ts'
import { enlaiWalk } from '../src/world/trails.ts'
import { HOUSE_12, HOUSE_19, villaAt, villas } from '../src/world/villaPlan.ts'
import { villaOutlines, villaAnnexes } from '../src/world/villaOutlines.ts'
import { inside } from '../src/world/math.ts'
import { residences } from '../src/world/residences.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const walk=new WalkingSurface(relief,data),stairs=probe(m=>mountainSteps(m,relief))
const faces=[...residences()]
const home=h=>faces[villas.indexOf(h)]
const at=(u,v)=>ENLAI.world(u,v)
const reach=(a,b)=>{
  const p=walk.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(b[0]-p[0],b[1]-p[1]),0)
}

test('第 1 栋窗台封廊，附房并列两个拱洞和一扇退进的玻璃门',()=>{
  const s=probe(m=>laterHouses(m,villas.find(v=>v.no===1)))
  close(s.z(2.31,4.33),5.501)
  close(s.z(1.701,4.91),5.501)
  close(s.z(2.701,1.551),2.143)
  close(s.z(.117,4.575),5.548)
  close(s.z(-10.476,1.94),2.14)
  close(s.z(-8.166,2.384),.742)
  close(s.z(-5.391,1.414),.742)
  close(s.z(-6.942,1.93),2.352)
  close(s.y(1.829,3.133,4.614),3.536)
  close(s.y(.11,-.958),10.247)
  close(s.y(-9.39,1.64),4.3)
})

test('第 3 栋上层拱洞可望见后墙，附房双门与门楣分开，正面有双语牌',()=>{
  const v=villas.find(v=>v.no===3),s=probe(m=>laterHouses(m,v))
  close(s.z(2.312,4.83),1.931)
  close(s.z(1.519,4.774),1.861)
  close(s.z(1.55,1.931),1.913)
  close(s.z(.205,2.106),5.457)
  close(s.z(-5.233,1.887),.424)
  close(s.z(-6.349,2.044),.424)
  close(s.z(-6.88,2.77),1.943)
  close(s.y(1.829,3.133,4.614),3.355)
  close(s.y(.11,-.958),10.042)
  close(s.y(-5.611,1.32),5.357)
  for(const w of ['金融发展与政策研究中心','Policy Research, Wuhan University'])
    assert.ok(home(v).labels.some(l=>l.words.includes(w)))
})

test('第 2 栋底层凸窗和上层窗错进，山墙比主脊低，附房门比前廊深',()=>{
  const s=probe(secondHouse)
  close(s.z(-3.226,2.326,5.02),4.643)
  close(s.z(3.37,5.316),3.844)
  close(s.z(-.942,2.31),4.211)
  close(s.z(.14,4.749),4.031)
  close(s.z(3.126,7.931),2.783)
  close(s.z(-8.252,2.181),1.847)
  close(s.z(11.178,2.031),-2.484)
  close(s.y(3.256,3.947),6.83)
  close(s.y(3.496,4.807),3.631)
  close(s.y(8.359,3.063),3.651)
  close(s.y(10.195,-.563),9.22)
  close(s.y(0,.168),11.493)
})

test('二十个住宅楼号不重号，选择楼号后能走到对应住宅，院系名称和住宅区仍可单独搜索',()=>{
  const p=place('villas'),list=[p.detail,...p.detail.parts]
  const ids=villas.map(h=>h.no)
  assert.equal(ids.length,20)
  assert.deepEqual(villaViews.map(v=>v.no),ids)
  assert.equal(new Set(list.map(v=>v.slug)).size,ids.length)
  assert.equal(new Set(villaWalks.map(v=>v.slug)).size,ids.length)
  for(const {no,venue,slug,start} of villaViews){
    assert.equal(list.find(d=>d.slug===slug)?.venue,venue)
    assert.equal(villaWalks.find(w=>w.slug===slug+'-walk')?.view,start)
    assert.notEqual(walk.floor(...start.walk),null)
    assert.ok(villaAt(...start.walk)?.endsWith('第 '+no+' 栋'),no)
    for(const word of [no+'栋','第'+no+'栋','一区'+no+'栋','十八栋'+no+'栋']){
      const rows=findPlaces('schools',word),id=no===6?'guoxue':no===18?'aais':'villas'
      assert.deepEqual(rows.map(r=>r.id),[id])
      if(id==='villas')assert.equal(namedView(p,word)?.slug,slug)
    }
  }
  for(const word of ['十八栋','珞珈山别墅','别墅']){
    assert.deepEqual(findPlaces('classic',word),[p])
    assert.equal(namedView(p,word),undefined)
  }
  assert.equal(findPlaces('classic','六栋')[0]?.id,'guoxue')
  assert.equal(namedView(p,'闻一多纪念馆')?.slug,'house10')
  assert.equal(namedView(p,'杨端六')?.slug,'house1')
  assert.equal(namedView(p,'国际法研究所')?.slug,'second')
  assert.equal(namedView(p,'金融发展与政策研究中心')?.slug,'third')
  assert.equal(namedView(p,'郭沫若故居')?.slug,'guo')
  assert.equal(namedView(p,'周恩来旧居')?.slug,'porch')
  assert.equal(namedView(p,'第15栋'),undefined)
})

test('两栋旧居按可辨认的楼号与铭牌区分，门柱、说明牌和露台各自占位',()=>{
  for(const h of [HOUSE_12,HOUSE_19]){
    const m=home(h)
    const words=m.labels.map(l=>l.words).join(' ')
    const name=h.no===12?'郭沫若故居':'周恩来旧居'
    assert.equal(findPlaces('classic',name)[0].id,'villas')
    assert.ok(words.includes(name))
    if(h.no===12)assert.ok(words.includes('国家文化发展研究院'))
    const view=probe(null,[m])
    for(const u of h.porches){
      for(const s of [-1,1]){
        const p=h.world(u+s*(h.width-h.pierWidth)/2,h.d/2-.326)
        assert.equal(walk.floor(...p),null)
      }
      reach(h.world(u,h.d/2+1.649),h.world(u,h.front+1.371))
      if(h.no===19){
        const x=Math.sign(u)*5.771
        reach(h.world(x,8.484),h.world(x,h.front+.672))
      }
      const p=h.world(u,h.d/2-1.58)
      close(view.y(...p)-h.base,h.no===19?6.113:6.25)
    }
  }
  for(const t of ['12栋','恩来小道'])assert.equal(findPlaces('schools',t)[0]?.id,'villas')
  assert.equal(walk.floor(...HOUSE_12.world(2.363,5.748)),null)
  const p=HOUSE_12.world(1.229,8.046)
  close(probe(null,[home(HOUSE_12)]).y(...p),walk.floor(...p))
})

test('石阶两侧有收边，各踏步、平台及横向通道高于山坡，脚下与可见表面相符',()=>{
  for(let i=0;i<flights;i++){
    const {front,level}=flight(i)
    for(let j=0;j<count;j++){
      const v=front+tread*(j+.5)
      for(const u of [-.574,.079,.586]){
        const p=at(u,v),top=level-rise*(j+1)
        close(walk.floor(...p),top)
        close(stairs.y(...p),top)
        assert.ok(relief.meshHeight(...p)<top-.012,`covered step ${i}:${j} by ${relief.meshHeight(...p)-top}`)
      }
      assert.equal(walk.floor(...at(halfStair+.017,v)),null)
    }
    if(i===flights-1)continue
    const p=at(-.331,front+run+landing/2)
    close(stairs.y(...p),level-count*rise)
    close(stairs.y(...p),walk.floor(...p))
  }
  for(const u of [railStart+.434,(railEnd+railStart)*.5,railEnd-.481]){
    for(const s of [-1,1])assert.equal(walk.floor(...at(u,topWalk(u)+s*lip)),null)
    close(stairs.y(...at(u,topWalk(u))),crest)
  }
  close(stairs.y(...at(.168,beginStair-.579)),crest)
  close(stairs.y(...at(.225,endStair+.773)),foot)
})

test('从十二栋可往返走上十九栋，自动行走可在途中暂停和继续',()=>{
  const route=enlaiWalk.pts,p=place('villas')
  for(let i=1;i<route.length;i++){
    reach(route[i-1],route[i])
    reach(route[i],route[i-1])
  }
  for(const dt of [16.67,160]){
    const nav=new Navigation(new PerspectiveCamera(38,1.6),relief,walk)
    let t=performance.now()
    nav.visit(p,false,'guo')
    nav.advance(t)
    nav.toggleWalk(p,false,villaWalks.find(v=>v.slug==='guo-walk').view)
    nav.advance(t+=dt)
    assert.ok(nav.onTrail)
    assert.equal(nav.trailName,enlaiWalk.name)
    nav.toggleTrail()
    for(let i=0;i<2200&&nav.autoWalk&&nav.pose.eye.y<71;i++)nav.advance(t+=dt)
    assert.ok(nav.onTrail&&nav.autoWalk)
    nav.toggleTrail()
    const pos=nav.pose.eye.clone()
    nav.advance(t+=dt)
    assert.ok(pos.equals(nav.pose.eye)&&!nav.autoWalk)
    nav.toggleTrail()
    for(let i=0;i<2200&&nav.autoWalk;i++)nav.advance(t+=dt)
    assert.ok(!nav.onTrail&&!nav.autoWalk)
    assert.equal(nav.arrival?.name,'周恩来旧居 · 第 19 栋')
    close(Math.hypot(nav.pose.eye.x-zhouEnd[0],nav.pose.eye.z-zhouEnd[1]),0,.073)
  }
})

test('始字石贴近峰顶且题字倾斜刻在石面上，远眺处、刻石与山脊步道相通',()=>{
  const mountain=place('mountain')
  assert.equal(findPlaces('classic','始字石')[0].id,mountain.id)
  const {detail}=mountain
  const face=probe(m=>{
    summit(m,relief,walk)
    const {words,pos,basis,draw}=m.labels[0]
    assert.equal(words,'始')
    assert.equal(typeof draw,'function')
    assert.ok(basis[1][1]>.45&&basis[1][1]<.53)
    assert.ok(Math.hypot(pos[0]-467.8,pos[2]-720.8)<4)
  })
  const [x,z]=summitRock.world(.222,-.158)
  close(face.y(x,z),98.615)
  assert.equal(walk.floor(x,z),null)
  assert.ok(Number.isFinite(walk.floor(...detail.start.walk)))
  reach(mountain.walk,detail.start.walk)
  reach(detail.start.walk,mountainPath[1])
  for(let i=2;i<mountainPath.length;i++)reach(mountainPath[i-1],mountainPath[i])
})

test('珞珈山庄前后屋顶分层，门前五级踏步及两道坡道都与雨棚下的平台相接',()=>{
  assert.equal(findPlaces('schools','听松庐')[0].id,'banshan')
  const start=place('banshan').detail.parts.find(p=>p.slug==='lodge').start
  const m=new Model()
  mountainLodge(m)
  assert.ok(m.labels.some(l=>l.words==='珞珈山庄'&&l.draw))
  const h=probe(null,[m]),p=(u,v)=>lodge.world(axis+u,v)
  const level=(u,v)=>h.y(...p(u,v),lodgeBase+2.966)
  assert.ok(h.y(...p(0,14.7))>lodgeBase+15.7)
  close(h.y(...p(13.491,17.978)),lodgeBase+10.229)
  assert.ok(h.y(...p(13.491,-3.68))>lodgeBase+13)
  assert.ok(h.y(...p(0,28))>lodgeBase+7.6)
  close(walk.floor(...start.walk),lodgeBase+paving)
  assert.equal(steps,5)
  for(let j=0;j<steps;j++){
    const z=toe-(j+.5)*lodgeRun,top=lodgeBase+paving+(topStep-paving)*(j+1)/steps
    close(level(0,z),top)
    close(walk.floor(...p(0,z)),top)
  }
  for(const s of [-1,1]){
    for(const x of posts)for(const z of postRows)assert.equal(walk.floor(...p(s*x,z)),null)
    assert.equal(walk.floor(...p(s*lionX,lionZ)),null)
    for(const x of [1.3,rampTop+.22,8.2,11.6,rampFoot-.21])
      close(level(s*x,29.13),walk.floor(...p(s*x,29.13)))
    reach(p(-s*16,29.13),p(s*16,29.13))
  }
  for(let j=0;j<doorSteps.n;j++){
    const z=doorSteps.front-(j+.5)*doorSteps.run
    close(level(0,z),lodgeBase+topStep+doorSteps.h*(j+1))
    close(walk.floor(...p(0,z)),level(0,z))
  }
  const route=[start.walk,p(0,37.981),p(0,24.991)]
  for(let i=1;i<route.length;i++){
    reach(route[i-1],route[i])
    reach(route[i],route[i-1])
  }
})

test('珞珈石屋旧址保留三层台地建筑，搜索研究生院仍指向当代楼',()=>{
  const h=probe(m=>hillOffices(m,relief)),p=(u,v)=>hillOffice.world(u,v)
  assert.ok(hasModel(hillOfficeId))
  assert.equal(findPlaces('schools','研究生院')[0].id,'advanced')
  for(const u of [-25,-9,6,21])close(relief.meshHeight(...p(u,11.138)),officeBase,.3)
  assert.equal(walk.floor(...p(0,0)),null)
  const roof=h.y(...p(3,6))
  assert.ok(roof>officeBase+11&&roof<officeBase+12)
  for(const [u,v] of [[-19,-4],[18,.21]])assert.ok(h.y(...p(u,v))>roof+2.3)
  reach(p(-4.149,25.305),p(-6.488,11.916))
})

test('十九栋两座门廊仅向前方和院内开券，矮窗间铺地可步行横穿',()=>{
  const h=HOUSE_19,p=(x,z)=>h.world(x,z),m=probe(null,[home(h)])
  const level=(x,z,y)=>{
    close(m.y(...p(x,z),h.base+1.92),h.base+y)
    close(walk.floor(...p(x,z)),h.base+y)
  }
  for(const s of [-1,1]){
    for(const pt of [p(s*5.771,6.041),p(s*4.238,4.623)]){
      close(walk.floor(...pt),h.base+.371)
      close(m.y(...pt,h.base+1.92,1),h.base+2.484)
    }
    reach(p(s*5.77,9.83),p(s*5.77,4.62))
    assert.equal(walk.floor(...p(s*8.22,4.624)),null)
    assert.equal(walk.floor(...p(s*5.35,3.31)),null)
  }
  level(.23,4.6,.087)
  level(5.775,7.068,.23)
  level(-5.77,7.57,.184)
  reach(p(-7.03,4.622),p(7.03,4.622))
  for(const q of [p(4.933,6.134),p(6.605,6.134),p(6.135,3.58),p(-8.024,4.617)])assert.equal(walk.floor(...q),null)
  assert.equal(m.top(...p(.411,1.039)),Skin.pressedTile)
})

test('十九栋两边的石梯各级踏步和后院地面对应，绕楼时避开竹丛和说明牌',()=>{
  const h=HOUSE_19,p=(x,z)=>h.world(x,z),m=probe(null,[home(h)])
  for(const [x,foot,step,count] of [[-9.361,-1.404,.359,9],[9.361,-1.221,.388,11]]){
    close(m.y(...p(x,foot+.35)),h.base+.087)
    close(walk.floor(...p(x,foot+.35)),h.base+.087)
    for(let j=0;j<count;j++){
      const q=p(x,foot-(j+.5)*step),y=h.base+.087+(j+1)*1.584/count
      close(walk.floor(...q),y)
      close(m.y(...q),y)
    }
    close(m.y(...p(x,-7.682)),h.base+1.671)
    reach(p(x,5.918),p(x,-7.682))
    reach(p(x,-7.682),p(x,5.918))
    reach(p(x,-7.682),p(-x,-7.682))
  }
  reach(p(-9.87,8.56),p(-9.87,3.983))
  for(const q of [p(-8.939,6.509),p(11.338,1.092)])assert.equal(walk.floor(...q),null)
})

test('上排住宅前山路随坡降高，两道石边之间不露土，接近石阶时保持平缓',()=>{
  const drive=probe(m=>upperDrive(m,relief))
  for(const lane of lanes){
    let last
    for(let i=1;i<lane.length;i++){
      const [x,a,b]=lane[i-1],[u,c,d]=lane[i]
      const n=Math.ceil((u-x)*2)
      for(let j=0;j<n;j++){
        const f=(j+.5)/n,v=x+f*(u-x),l=a+f*(c-a),r=b+f*(d-b)
        const at=z=>HOUSE_19.world(v,z),point=at((l+r)/2)
        const y=drive.y(...point)
        close(y,walk.floor(...point),.008)
        assert.ok(y>relief.meshHeight(...point)+.033)
        assert.equal(drive.top(...point),Skin.road)
        close(drive.y(...at(l+.153)),drive.y(...at(r-.152)),.09)
        if(last)reach(last,point)
        last=point
      }
    }
  }
})

test('第 20 栋的七扇矮窗与偏西的单门有不同进深，竖砖带承托转角宽窗',()=>{
  const front=probe(twentieth)
  const west=probe(m=>m.at(0,0,0,Math.PI/2,()=>twentieth(m)))
  for(const x of [-8.42,-3.718,-1.319,1.319,3.718,5.936,8.42]){
    close(front.z(x+.128,1.529),3.756)
    assert.ok(front.z(x+.128,.291)>3.96)
  }
  close(front.z(-5.808,1.529),3.584)
  close(front.z(.434,3.694),4.014)
  close(front.z(.038,4.647),4.011)
  for(const x of [-7.523,-6.157,6.157,7.523])close(front.z(x,4.83),3.756)
  for(const x of [1.992,2.714])close(west.z(x,4.171),9.579)
  close(west.z(.039,4.339),9.751)
  close(west.z(1.873,2.889,16),10.263)
  close(west.z(1.839,6.335,16),10.263)
})

test('第 20 栋的门前石地接两侧楼梯，穿过楼后平台可绕回山路',()=>{
  const h=villas.find(v=>v.no===20),p=(x,z)=>h.world(x,z),m=probe(null,[home(h)])
  for(const x of [-10.857,10.857]){
    const risers=[1.87,.944,-.311,-.685,-1.131,-1.577,-2.023,-2.469,-2.915,-3.361,-3.807,-3.928]
    for(let j=0;j<11;j++){
      const q=p(x,(risers[j]+risers[j+1])/2),y=h.base+.091+(2.016/11)*(j+1)
      close(walk.floor(...q),y)
      close(m.y(...q),y)
      assert.ok(relief.meshHeight(...q)<y-.01)
    }
    reach(p(x,6.741),p(x,-5.269))
    reach(p(x,-5.269),p(-x,-5.269))
    reach(p(x,-5.269),p(x,6.741))
  }
  reach(p(-5.936,8.38),p(-5.936,4.43))
  close(walk.floor(...p(-5.936,4.67)),h.base+.091)
  for(const q of [p(-5.936,4.038),p(10.05,4.12),p(-11.91,.132),p(-10.016,-1.712),p(10.047,-2.052)])assert.equal(walk.floor(...q),null)
})

test('第 21 栋三层扇格嵌在砖拱内，西墙的门窗在不同平面，主烟囱和背坡各露出一对管口',()=>{
  const front=probe(twentyFirst)
  const west=probe(m=>m.at(0,0,0,Math.PI/2,()=>twentyFirst(m)))
  const polar=(r,i)=>front.z(-.763+r*Math.cos(i*Math.PI/8),2.222+r*Math.sin(i*Math.PI/8))
  for(const [r,n] of [[.106,1],[.284,4],[.497,8]]){
    for(let i=1;i<8;i++){
      const ratio=polar(r,i)
      if(i%(8/n))close(ratio,3.524)
      else assert.ok(ratio>3.541&&ratio<3.601)
    }
  }
  close(front.z(-.763,2.987),3.805)
  close(front.z(-3.013,2.309),3.6645)
  close(front.z(1.834,2.309),3.81)
  close(west.z(-1.899,7.116),4.685)
  close(west.z(-2.864,4.387),6.07)
  close(west.z(-2.179,3.995),6.288)
  for(const s of [-1,1]){
    close(front.y(-4.265+s*.181,-.34),12.458)
    close(front.y(2.161+s*.181,-3.518),11.961)
  }
  close(front.y(-4.265,-.34),11.686)
})

test('第 21 栋西侧两段石梯到门口，门前窄路连通，东侧灯座与挡墙不会穿模',()=>{
  const h=villas.find(v=>v.no===21),p=(x,z)=>h.world(x,z),m=probe(null,[home(h)])
  const x=-6.95
  for(let i=0;i<14;i++){
    const z=(i<6?2.797:-.367)-.295*((i<6?i:i-6)+.5)
    const q=p(x,z),y=h.base+.091+(i+1)*.166
    close(walk.floor(...q),y)
    close(m.y(...q),y)
    assert.ok(relief.meshHeight(...q)<y-.01)
  }
  for(const z of [.113,-3.197])close(walk.floor(...p(x,z)),m.y(...p(x,z)))
  reach(p(x,6.812),p(x,-3.21))
  reach(p(x,-3.21),p(x,6.981))
  reach(p(-.763,7.883),p(-.763,4.494))
  reach(p(-.763,4.494),p(x,4.494))
  for(const q of [p(-6.314,-1.547),p(5.542,5.099),p(6.841,4.659)])assert.equal(walk.floor(...q),null)
})

test('闻一多纪念馆的短白楣偏向两端，宽窗和两侧竖窗共用窗台，东墙挂五台外机',()=>{
  const f=probe(tenth),e=probe(m=>m.at(0,0,0,-Math.PI/2,()=>tenth(m)))
  const h=villas.find(v=>v.no===10),p=(x,z)=>h.world(x,z)
  const signs=home(h).labels.filter(l=>l.words.includes('聞一多紀念館'))
  assert.equal(signs.length,1)
  close(h.local(signs[0].pos[0],signs[0].pos[2])[0],-6.223)
  for(const s of [-1,1]){
    for(const x of [1.112,3.431,8.533])close(f.z(x*s,1.778),3.714)
    for(const x of [2.693,6.998,7.639])close(f.z(x*s,4.713),3.714)
    close(f.z(s*8.615,2.75),4.042)
    close(f.z(s*4.5,2.74),3.923)
    close(f.z(s*8.445,5.645),4.019)
    close(f.z(s*2.705,5.425),3.933)
    for(const [z,y] of [[4.299,.216],[4.366,.104]]){
      close(f.y(s*6.223,z,1.2),y)
      close(walk.floor(...p(s*6.223,z))-h.base,y)
    }
    reach(p(s*6.223,8.473),p(s*6.223,4.299))
  }
  close(e.z(-2.71,4.492,13),9.486)
  close(e.z(-1.906,5.61,13),9.786)
  close(e.z(-1.306,5.61,13),9.695)
  for(const [x,y] of [[-2.519,6.274],[-1.56,6.274],[-.611,6.274],[-2.645,3.272],[-.683,4.763]])
    close(e.z(x,y,13),10.203)
  for(const q of [p(-.141,4.797),p(-10.07,4.517)])assert.equal(walk.floor(...q),null)
  reach(p(-6.223,5.814),p(6.223,5.814))
})

test('中排山路的横坡、恩来小道下口和郭沫若故居木铺地都承接步行高度',()=>{
  const h=villas.find(v=>v.no===10),p=(x,z)=>h.world(x,z)
  const views=probe(m=>{middleDrive(m);mountainSteps(m,relief)},faces.slice(8,13))
  const drive=data.roads.find(([,pts])=>middleRoad(pts)!==pts)
  assert.ok(drive)
  assert.equal(middleRoad(drive[1]).length,middle.length+4)
  let prev
  for(let i=1;i<middle.length;i++){
    const [u,a,b,y]=middle[i-1],[v,c,d,w]=middle[i]
    for(let j=0;j<11;j++){
      const f=(j+.5)/11,x=u+(v-u)*f,level=y+(w-y)*f
      const l=a+(c-a)*f,r=b+(d-b)*f
      for(const z of [l+.152,(l+r)/2,r-.152]){
        const q=p(x,z)
        const top=views.y(...q,level+.444,-1,.991)
        assert.ok(level>relief.meshHeight(...q)+.02)
        close(top,walk.floor(...q),.031)
      }
      const q=p(x,(l+r)/2)
      if(prev)reach(prev,q)
      prev=q
    }
  }
  close(walk.floor(...p(-78.579,15.55)),61.53)
})

test('第 11 栋前拱偏东，侧拱抬高起拱点，三向贯通，门槛、说明牌和窗洞各有深度',()=>{
  const h=villas.find(v=>v.no===11),p=(u,v)=>h.world(u,v)
  const f=probe(eleventh)
  for(const [x,z] of [[-1.487,5.468],[.305,4.061],[-4.21,4.083]]){
    close(f.y(x,z,1.7,1),2.632)
    close(f.y(x,z,1.7),.313)
    close(walk.floor(...p(x,z))-h.base,.309)
  }
  close(f.y(-2.617,5.235,1.7,1),1.957)
  close(f.y(-4.26,4.749,1.6,1),2.158,.084)
  for(const [x,y] of [[-2.01,1.751],[2.34,4.82],[2.321,7.75]])close(f.z(x,y),2.776)
  close(f.z(-.587,1.251),2.872)
  assert.ok(home(h).labels.some(l=>l.draw&&l.words==='湖北國學館'))
  for(const q of [p(-2.617,5.235),p(1.446,4.923),p(-7.761,2.158)])assert.equal(walk.floor(...q),null)
  for(const [u,v] of [[1.19,4.244],[-3.287,6.057],[-5.153,5.389],[3.02,11.17]])
    close(walk.floor(...p(u,v))-h.base,f.y(u,v,1.4))
  reach(p(-1.49,11.213),p(-1.49,4.025))
  reach(p(-5.187,4.025),p(2.261,4.025))
  reach(p(2.722,4.025),p(-5.184,4.025))
})

test('第 13 栋的山墙通气孔、双格敞廊、层间栏板和西侧入口与模型台阶对应',()=>{
  const f=probe(thirteenth),h=villas.find(v=>v.no===13),p=(x,z)=>h.world(x,z)
  close(f.z(0,9.036),4.606)
  close(f.z(0,8.411),5.36)
  close(f.z(0,9.536),5.36)
  close(f.z(.041,6.792),5.377,.004)
  close(f.z(.041,7.086),5.324,.004)
  close(f.z(-2.074,2.33),5.436,.004)
  close(f.y(.461,5.123,1.667,1),2.681)
  close(f.y(-1.312,5.587,1.511),.081)
  close(f.y(1.312,5.587,1.511),.204)
  assert.equal(walk.floor(...p(-1.312,5.149)),null)
  assert.ok(walk.floor(...p(1.312,5.149))!==null)
  for(const s of [-1,1]){
    close(f.z(s*.706,8.301),s<0?2.721:2.801)
    close(f.y(s*2.391,3.917,1.69,1),2.594)
    assert.equal(walk.floor(...p(s*3.281,5.223)),null)
  }
  for(const [z,y] of [[5.65,.204],[5.115,.326],[3.998,.326]]){
    close(f.y(.067,z,1.57),y)
    close(walk.floor(...p(.067,z)),h.base+y)
  }
  reach(p(-5.503,3.98),p(5.555,3.98))
  reach(p(.166,10.773),p(.166,3.98))
  reach(p(-5.617,-6.961),p(-5.617,-2.42))
  reach(p(-5.617,-2.42),p(-5.617,-6.961))
  for(let i=0;i<6;i++){
    const x=-5.616,z=-4.584-(i+.5)*.287
    close(f.y(x,z,3.712),walk.floor(...p(x,z))-h.base)
  }
})

test('第 12 栋门廊偏心，四道侧拱贯通，蓝底楼号分挂南面和东面，门前步道接东侧台阶',()=>{
  const h=HOUSE_12,f=probe(twelfth),p=(x,z)=>h.world(x,z)
  const labels=home(h).labels
  const numbers=labels.filter(l=>l.words==='12')
  assert.equal(numbers.length,2)
  close(Math.abs(Math.cos(numbers[0].yaw-numbers[1].yaw)),0)
  assert.ok(labels.some(l=>l.words.includes('文化改革发展')))
  for(const s of [-1,1]){
    close(f.y(s*5.998,5.487,1.511,1),2.526)
    for(const x of [4.027,8.202])close(f.y(s*x,4.406,1.51,1),2.496)
    for(const x of [.827,2.893])assert.ok(f.z(s*x,1.844)<3.247)
    for(const y of [4.671,7.901])assert.ok(f.z(s*1.892,y)<3.268)
    for(const [z,y] of [[6.793,.13],[6.421,.083],[5.987,.181],[4.535,.268]]){
      close(f.y(s*6.061,z,1.57),y)
      close(walk.floor(...p(s*6.061,z)),h.base+y)
    }
    reach(p(s*9.657,4.425),p(-s*9.657,4.425))
  }
  assert.equal(walk.floor(...p(11.731,2.259)),null)
  for(const x of [10.949,12.511,14.831])close(walk.floor(...p(x,3.532))-h.base,f.y(x,3.532))
  reach(p(14.578,4.427),p(9.643,4.427))
  for(const z of [4.425,1.915,-.31,-6.7]){
    const a=p(9.657,z)
    close(walk.floor(...a),h.base+f.y(9.657,z,z< -5?4.43:1.579))
  }
  for(let j=0;j<17;j++){
    const z=-.437-(j+.5)*5.271/17,a=p(9.675,z),y=f.y(9.675,z,5.471)
    assert.ok(h.base+y>relief.meshHeight(...a))
    close(walk.floor(...a),h.base+y)
  }
  reach(p(9.657,4.425),p(9.657,-6.684))
  reach(p(9.657,-6.684),p(-5.526,-6.684))
  reach(p(9.657,-6.684),p(9.657,4.425))
})

test('第 6 栋的匾额、门联、外开窗和偏心拱口对应正面照片，廊顶两道坡面与主屋连通',()=>{
  const h=villas.find(v=>v.no===6),model=home(h)
  const sign=model.labels.find(l=>l.words==='院學國')
  assert.ok(sign.draw)
  close(sign.w,2.388)
  close(sign.pos[1]-h.base,5.957)
  assert.ok(model.labels.some(l=>l.words.replaceAll('\n','')==='春發其華秋結其實'))
  const m=probe(m=>pairedHouse(m,6))
  for(const s of [-1,1]){
    close(m.y(s*5.938,5.384,1.63,1),2.439)
    for(const x of [3.922,8.571])close(m.y(s*x,4.141,1.55,1),2.445)
    for(const x of [.911,2.924])assert.ok(m.z(x*s,1.84)<3.081)
    assert.ok(m.z(1.962*s,4.232)<3.082)
    close(m.z(s*6.238,9.739),5.578)
    assert.ok(m.y(s*6.281,4.142)>10.806)
    for(const z of [-4.561,-.035,.953,3.476,5.547])
      assert.equal(m.top(s*5.861,z),Skin.pressedTile)
  }
  assert.ok(m.z(-2.538,4.327)>3.318)
  for(const slug of ['board','arch','north']){
    const v=place('guoxue').detail
    const section=[v,...v.parts].find(d=>d.slug===slug)
    assert.ok(section?.start&&section.frame.length>=3)
    assert.notEqual(walk.floor(...section.start.walk),null)
  }
})

test('第 4、5、6、7、9 栋的侧拱可穿行，后门三步到顶，错层窗和短石梯不被土坡遮住',()=>{
  const rear=probe(m=>m.at(0,0,0,Math.PI,()=>pairedHouse(m,7)))
  for(const s of [-1,1]){
    for(const y of [3.281,5.716,8.229])assert.ok(rear.z(s*3.972,y)<5.53)
    close(rear.z(s*3.972,4.547),5.578)
    assert.ok(rear.z(s*1.035,5.093)<5.572)
    close(rear.z(s*1.141,5.577),5.641)
  }
  for(const no of [4,5,6,7,9]){
    const h=villas.find(v=>v.no===no),p=(x,z)=>h.world(x,z),view=probe(null,[home(h)])
    for(const s of [-1,1]){
      const gate=5.938*s,u=1.162*s
      reach(p(gate,6.912),p(gate,3.725))
      reach(p(s*9.393,4.168),p(s*3.188,4.168))
      reach(p(u,-7.737),p(u,-6.011))
      for(const [x,z,l] of [[gate,5.636,.214],[gate,3.777,.32],[u,-7.166,2.313],
        [u,-6.694,2.524],[u,-6.362,2.736],[u,-6.018,2.947]]){
        const q=p(x,z),height=h.base+l
        close(walk.floor(...q),height)
        close(view.y(...q,height+.769),height)
        assert.ok(relief.meshHeight(...q)<height)
      }
      for(const q of [p(u,-5.832),p(s*8.096,5.247)])assert.equal(walk.floor(...q),null)
    }
  }
})

test('第 17 栋门廊侧拱比正拱窄，穿堂可走到西梯，绕回砖栏内侧抵达上门',()=>{
  const h=villas.find(v=>v.no===17),p=(u,v)=>h.world(u,v)
  const b=probe(seventeenth)
  for(const [x,z,y] of [[2.227,5.147,2.535],[4.444,4.084,2.397],[.063,4.084,2.397],[2.227,3.721,2.707],[2.227,4.217,2.674]]){
    close(b.y(x,z,1.53,1),y,.006)
    close(b.y(x,z,1.53),.244)
    close(walk.floor(...p(x,z))-h.base,.244)
  }
  close(b.z(.222,1.361),5.433)
  close(b.z(-2.269,1.413),2.9565)
  close(b.z(-2.269,1.478),2.928)
  close(b.z(-2.389,4.512),2.928)
  assert.equal(home(h).labels.filter(l=>l.words==='17').length,2)
  assert.ok(home(h).labels.some(l=>l.words.replaceAll('\n','')==='荆楚文库工作室'))
  const path=[[2.227,8.451],[2.227,4.071],[-6.827,4.071],[-6.827,-6.164],[-5.313,-6.164],[-5.313,-2.334]]
  for(let i=1;i<path.length;i++){
    reach(p(...path[i-1]),p(...path[i]))
    reach(p(...path[i]),p(...path[i-1]))
  }
  for(const [x,z] of [[-5.313,-2.334],[-6.827,-6.164],[-5.313,-4.015]]){
    close(walk.floor(...p(x,z))-h.base,2.855)
    close(b.y(x,z,3.429),2.855)
  }
  const rear=[[12.68,-7.532],[7.315,-7.532],[-1.201,-7.532],[-1.201,-11.128],[2.495,-11.128]]
  for(let i=1;i<rear.length;i++){
    reach(p(...rear[i-1]),p(...rear[i]))
    reach(p(...rear[i]),p(...rear[i-1]))
  }
  for(const [x,z] of [...rear.slice(1),[11.299,-7.594],[4.649,-7.674],[-1.613,-8.959]]){
    close(b.y(x,z,4.086),walk.floor(...p(x,z))-h.base,.005)
  }
  for(const [x,z] of [[-6.149,-3.75],[-5.313,-1.398],[.26,4.867]])assert.equal(walk.floor(...p(x,z)),null)
})

test('第 16 栋正面拱圈贴墙，西面阳台分两层，三段入户阶和东面石桌院均能往返',()=>{
  const h=villas.find(v=>v.no===16),p=(x,z)=>h.world(x,z)
  const front=probe(sixteenth),west=probe(m=>m.at(0,0,0,Math.PI/2,()=>sixteenth(m)))
  for(const [x,y,z] of [[.799,1.375,3.741],[3.799,1.091,3.773],[1.477,1.427,3.52],
    [2.08,1.171,3.464],[1.467,4.393,3.567],[1.467,7.344,3.741]])close(front.z(x,y),z,.004)
  close(front.y(.368,4.688,2),1.043)
  for(const [z,y,x] of [[-2,2.534,6.384],[-1.111,3.915,4.749],[-2,5.417,6.445],[-2,6.72,4.742]])
    close(west.z(z,y,6.72),x,.004)
  const paths=[
    [[2.217,5.819],[-7.244,5.819],[-7.244,-5.241],[-5.585,-5.241],[-5.585,-1.46]],
    [[-5.585,-5.164],[-4.727,-5.164],[-4.727,-8.021],[-2.1,-8.021],[3.662,-8.021]],
    [[2.217,5.819],[5.765,5.819],[5.765,-5.606],[9.831,-5.606],[13.236,-5.606],[14.024,1.759]],
  ]
  for(const path of paths)for(let i=1;i<path.length;i++){
    reach(p(...path[i-1]),p(...path[i]))
    reach(p(...path[i]),p(...path[i-1]))
  }
  const level=(x,z)=>{
    const a=p(x,z),y=walk.floor(...a)-h.base
    close(front.y(x,z,y+.142),y,.002)
    assert.ok(relief.meshHeight(...a)<h.base+y)
  }
  for(const [n,x,a,b] of [[17,-7.244,.984,-3.676],[13,5.765,3.711,-1.473],
    [6,-4.727,-5.711,-7.425],[3,-5.585,-4.567,-3.694]]){
    for(let i=0;i<n;i++)level(x,a+(b-a)*(i+.61)/n)
  }
  for(const x of [6.846,7.414,9.259,10.741,12.214])level(x,-6.42)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=10.754+s*.824,z=.182+t*.824
    close(front.y(x,z,3),2.683,.006)
    assert.equal(walk.floor(...p(x,z)),null)
  }
  close(front.y(10.754,.182,3.74),3.07)
  assert.equal(walk.floor(...p(10.754,.182)),null)
  close(walk.floor(...p(17.8,.335)),relief.meshHeight(...p(17.8,.335)))
})

test('第 14 栋西墙高窗和楼号错列，黑栏梯、附房短梯及中排山路从院中相通',()=>{
  const h=villas.find(v=>v.no===14),p=(x,z)=>h.world(x,z)
  const w=probe(m=>m.at(0,0,0,Math.PI/2,()=>fourteenth(m)))
  for(const [z,y,x] of [[-1.34,6.368,4.629],[-1.34,4.316,4.571],[-2.986,4.534,4.435],
      [1.732,4.292,4.435],[1.732,8.091,4.435],[-1.378,8.199,5.042],[-.366,10.064,4.572]])
    close(w.z(z-1.1775,y,5.801),x,.004)
  // The glazing has no applied bars, even at the thirds. The three
  // free stiles project to different depths from a common hinge line.
  for(const [cx,width,y,h,s,angle] of [
    [-1.34,.658,7.23,.969,-1,1.164],[1.732,1.183,6.994,1.182,-1,1.257],
    [1.732,1.183,6.994,1.182,1,1.451]]){
    const a=(width-.119)/(width<1?1:2)
    // Look straight at each leaf so the stile cannot hide the pane.
    const θ=s*angle,hinge=cx+s*(width-.119)/2-1.1775
    const leaf=probe(m=>m.at(-hinge*Math.cos(θ)+4.555*Math.sin(θ),0,
      -hinge*Math.sin(θ)-4.555*Math.cos(θ),Math.PI/2-θ,()=>fourteenth(m)))
    for(const t of [1/3,.5,2/3])close(leaf.z(-s*a*.5,y+t*h,.067),.011,.002)
  }
  close(w.y(-1.5435,4.304),11.767)
  assert.equal(home(h).labels.filter(l=>l.words==='14').length,1)
  const routes=[
    [[-6.387,12.753],[-6.387,6.59],[2.213,6.59],[2.213,4.247],[-6.122,4.247]],
    [[-6.387,6.59],[-8.066,6.417],[-8.066,-4.741],[-6.161,-6.443],[-4.109,-6.381],
      [-4.109,-9.444],[-2.177,-9.44]],
    [[-22.256,-4.5],[-5.32,-4.5],[-5.32,-6.14],[-1.093,-6.14],[.391,-6.853],
      [6.11,-6.853],[8.296,-6.04],[11.43,-3.02],[14.522,-.119],[16.377,1.535],[20.36,2.524]],
  ]
  for(const path of routes)for(let i=1;i<path.length;i++){
    reach(p(...path[i-1]),p(...path[i]))
    reach(p(...path[i]),p(...path[i-1]))
  }
  const b=probe(fourteenth)
  const onSurface=(x,z)=>{
    const a=p(x,z),y=walk.floor(...a)-h.base
    close(b.y(x,z,y+.179),y,.004)
    assert.ok(y+h.base>relief.meshHeight(...a))
  }
  for(const [n,x,a,d] of [[17,-8.066,4.246,-1.587],[9,-4.109,-6.819,-8.887],[8,-6.387,10.693,8.308]]){
    for(let i=0;i<n;i++)onSurface(x,a+(d-a)*(i+.343)/n)
  }
  for(const [x,z] of [[2.213,4.13],[-13.941,-7.803],[-1.563,-6.377],[1.693,-6.853],
    [-4.109,-9.233],[9.541,-4.806],[15.31,.509]])onSurface(x,z)
  for(const [x,z] of [[1.693,-8.137],[-7.236,1.217],[4.123,8.215]])assert.equal(walk.floor(...p(x,z)),null)
})

test('map footprints follow covered bays, detached wings and the rear service walls',()=>{
  assert.equal(villaOutlines.size,villas.length)
  for(const h of villas){
    const p=villaOutlines.get(h.key)
    const covers=(x,z)=>inside(p,...h.world(x,z))
    assert.equal(covers(0,0),true)
    assert.equal(villaAnnexes.has(h.key),[14,16,17].includes(h.no))
    if(h.porches.length===2)assert.equal(covers(0,h.d/2-.33),false)
    for(const x of h.porches)assert.ok(covers(x,h.d/2-.33))
    if(h.no===1||h.no===3){
      for(const [z,solid] of [[-4.657,false],[-1.213,true]]){
        assert.equal(covers(-5.731,z),solid)
        assert.equal(walk.floor(...h.world(-5.731,z))===null,solid)
      }
    }
    if(h.no===2){
      assert.equal(covers(3.18,4.527),true)
      assert.equal(covers(0,4.527),false)
    }
    if(h.no===19)assert.equal(covers(0,-5.79),false)
    if(h.no===21)assert.ok(covers(-6,-2))
  }
})

test('四栋窄门阶与东侧的平道衔接，石阶可从侧拱走到背面的双门',()=>{
  const h=villas.find(v=>v.no===4),p=(x,z)=>h.world(x,z)
  const view=probe(null,[home(h)])
  const level=(x,z,y)=>{
    const a=p(x,z)
    close(walk.floor(...a),h.base+y)
    close(view.y(...a,h.base+y+.78),h.base+y)
    assert.ok(relief.meshHeight(...a)<h.base+y-.011,`地形穿入 ${x},${z}`)
  }
  for(const s of [-1,1]){
    level(s*6.664,5.754,.087)
    level(s*6.132,5.687,.214)
    level(s*8.845,4.147,.214)
  }
  for(const x of [9.227,9.629,10.196]){
    level(x,.088,.087)
    for(let i=0;i<14;i++)level(x,-.466-(i+.5)*.321,.087+.159*(i+1))
    level(x,-5.391,2.313)
  }
  const path=[[5.91,6.49],[5.91,4.123],[9.563,4.123],[9.563,-7.426],[1.229,-7.426],[1.229,-6.131]].map(a=>p(...a))
  for(let i=1;i<path.length;i++){
    reach(path[i-1],path[i])
    reach(path[i],path[i-1])
  }
})
