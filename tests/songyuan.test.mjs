import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { place, findPlaces, namedView } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { hasModel } from '../src/world/contextPlan.ts'
import { song4,landing4,deck4,tread4 } from '../src/world/songyuanRows.ts'
import { songFour } from '../src/world/songyuanFour.ts'
import { songyuanTeaching } from '../src/world/songyuan.ts'
import { songyuan as f, songyuanId, north, southRise, clearance, piers, pierRows,
  count, stairBase, tread, rise } from '../src/world/songyuanPlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const {y}=probe(songyuanTeaching)
const level=(u,v)=>surface.floor(...f.world(u,v))
const h=(u,v)=>y(...f.world(u,v))-north

test('工学部第一教学楼和梅园教一分开搜索，三列楼顶逐级升高，中庭留空',()=>{
  assert.ok(hasModel(songyuanId))
  assert.equal(findPlaces('classes','工学部1号教学楼')[0],place('songyuan'))
  assert.equal(findPlaces('classes','教１')[0],place('teaching1'))
  assert.ok(h(0,51)>h(0,-13)+7&&h(0,-13)>h(28,-52)+6)
  close(h(-28,-52),h(28,-52))
  assert.equal(y(...f.world(0,20)),undefined)
  close(h(0,67),southRise)
  close(h(0,-45),0)
})

test('北广场可以穿过架空层，立柱和入口玻璃墙阻止横穿，南面门前高两层',()=>{
  for(let i=0;i<count;i++){
    const z=stairBase+(i+.5)*tread
    close(level(0,z),north+h(0,z))
    close(h(0,z),(1+i-count)*rise)
  }
  for(const u of [-7,0,7]){
    const p=f.world(u,-73),q=f.world(u,-.61)
    const end=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(end[0],q[0])
    close(end[1],q[1])
    close(surface.floor(...end),north)
    for(const v of pierRows){
      close(y(...f.world(u,v),north+1.63,1,23)-north,clearance)
      for(const x of [-piers,piers])assert.equal(level(x,v),null)
    }
    assert.equal(level(u,.5),null)
  }
  for(const x of [-38,0,38]){
    const p=f.world(x,x===0?92:72),q=f.world(x,x===0?64:60)
    const end=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(end[0],q[0])
    close(end[1],q[1])
    close(surface.floor(...end),y(...q,north+southRise+1.62))
  }
})

function aligned(site,draw){
  return probe(m=>m.at(0,-site.level,0,-site.yaw,()=>m.at(-site.x,0,-site.z,0,()=>draw(m))))
}

test('工学部四教按三层、局部四层起楼，弧窗中部凸出，背面有圆窗',()=>{
  const q=place('songyuan'),s=aligned(song4,songFour)
  assert.ok(hasModel(song4.id))
  assert.equal(findPlaces('classes','教四')[0],place('teaching4'))
  for(const desc of ['工学部4号教学楼','工学部四教','工学部第四教学楼']){
    assert.equal(findPlaces('classes',desc)[0],q)
    assert.equal(namedView(q,desc).slug,'four')
  }
  close(s.z(.494,10.433,30,35),10.469)
  close(s.z(3.723,10.436,30,35),9.953)
  close(s.z(.369,1.329,30,35),9.429)
  close(s.z(1.154,5.313,30),14.096)
  close(s.z(.111,6.366,-30,60,1),-9.095)
  close(s.z(.111,7.479,-30,60,1),-9.01)
  assert.ok(s.y(2.748,4.78)>s.y(24.65,7.934)+2.4)
})

test('走出一教广场可直达四教入口，四级台阶与两侧坡道都接同一平台',()=>{
  const s=aligned(song4,songFour)
  const reach=(x,z,a,b)=>{
    const p=song4.world(x,z),q=song4.world(a,b)
    for(const [from,to] of [[p,q],[q,p]]){
      const end=surface.move(from,to[0]-from[0],to[1]-from[1])
      close(Math.hypot(end[0]-to[0],end[1]-to[1]),0)
    }
  }
  const check=(x,z)=>{
    const p=song4.world(x,z),h=surface.floor(...p)-song4.level
    close(s.y(x,z,1.03),h)
    assert.ok(relief.meshHeight(...p)<song4.level+h)
    return h
  }
  for(const x of [-2.915,0,2.915]){
    reach(x,42,x,9.94)
    for(let i=0;i<4;i++)
      close(check(x,deck4+(i+.5)*tread4),landing4*(4-i)/4)
    let y=check(x,16)
    for(let z=16.254;z<37.322;z+=.254){
      const h=check(x,z)
      assert.ok(Math.abs(y-h)<.024)
      y=h
    }
  }
  for(const sign of [-1,1]){
    reach(11*sign,11.487,0,11.487)
    close(check(9.4*sign,11.487),.0363)
    close(check(3*sign,11.487),landing4)
    assert.equal(surface.floor(...song4.world(3.98*sign,13.42)),null)
  }
})

import { song5,song7,highVoltage } from '../src/world/songyuanRows.ts'
import { deck5,ground5,pitch5,road5,door5,side5,tread5,steps5,
  porch5,westTread,westSteps } from '../src/world/songyuanFivePlan.ts'
import { entry7,rise7,stair7,tread7,forecourt7 } from '../src/world/songyuanSevenPlan.ts'
import { songFive } from '../src/world/songyuanFive.ts'
import { songSeven,songHighHall } from '../src/world/songyuanSeven.ts'

function passage(f,l,z,r,t){
  const a=f.world(l,z),b=f.world(r,t)
  for(const [from,to] of [[a,b],[b,a]]){
    assert.notEqual(surface.floor(...from),null)
    const pt=surface.move(from,to[0]-from[0],to[1]-from[1])
    close(Math.hypot(pt[0]-to[0],pt[1]-to[1]),0)
  }
}

test('工学部五教西山墙的脊、通风口和窗框分层，两翼之间留空',()=>{
  const f=song5,s=aligned(f,songFive)
  assert.ok(hasModel(f.id))
  assert.equal(findPlaces('classes','教五')[0],place('teaching5'))
  const q=place('songyuan')
  for(const name of ['工学部五教','工学部5教','工学部5号教学楼']){
    assert.equal(findPlaces('classes',name)[0],q)
    assert.equal(namedView(q,name).slug,'five')
  }
  assert.equal(namedView(q,'松园中路连廊').slug,'under')
  for(const sign of [-1,1]){
    const u=sign*25.813
    close(s.y(u,11.373),18.472)
    assert.ok(s.y(u+4,11.374)<15.6)
    close(s.z(u+.51,15.77,24,10),17.739)
    close(s.z(u,17.473,24,10),17.831)
    close(s.z(u-1.612,11.382,24,10),18.208)
    close(s.z(u,11.201,24,10),18.162)
  }
  assert.equal(s.y(6.01,16.173),undefined)
})

test('松园中路桥下保持贯通，楼梯间两边连廊错半层，两条门前台阶可以上下',()=>{
  const f=song5,s=aligned(f,songFive)
  close(s.y(47.151,.041,2.634,1)-s.y(37.676,.031,2.634,1),pitch5/2)
  for(const x of [44.211,46.252,48.1,51.366]){
    passage(f,x,26,x,-26)
    assert.ok(s.y(x,0,1,1)-road5>5.81)
  }
  const floor=(x,z)=>surface.floor(...f.world(x,z))
  assert.equal(floor(41.182,1.436),null)
  assert.equal(floor(42.496,5.811),null)
  for(const u of [-.642,0,.642]){
    passage(f,49.21,u,side5+.477,u)
    passage(f,u,24.486,u,9.367)
    for(let i=0;i<steps5;i++){
      const x=door5-(i+.5)*tread5,y=road5+(i+1)*(deck5-road5)/steps5
      close(s.y(x,u,y+1),y)
      close(floor(x,u),f.level+y)
    }
    for(let i=0;i<westSteps;i++){
      const z=porch5-(i+.5)*westTread,y=ground5+(i+1)*(deck5-ground5)/westSteps
      close(s.y(u,z,y+1),y)
      close(floor(u,z),f.level+y)
    }
  }
})

test('高压大厅接上跨路连廊，七教门前两级台阶与坡道、门廊相接',()=>{
  const f=song7,s=aligned(f,songSeven),h=aligned(highVoltage,songHighHall)
  for(const a of [f,highVoltage])assert.ok(hasModel(a.id))
  const q=place('songyuan')
  for(const name of ['工学部7教','高压楼','电气与自动化学院高压楼']){
    assert.equal(findPlaces('classes',name)[0],q)
    assert.equal(namedView(q,name).slug,'seven')
  }
  close(s.z(-4.171,4.423,21),12.315)
  close(s.z(-3.981,2.216,21),9.218)
  close(s.z(-2.066,10.284,21),10.013)
  close(h.z(9.2,5,25),21.226)
  close(highVoltage.level,song5.level+deck5+pitch5/2)
  for(const x of [entry7-1.375,entry7,entry7+1.375]){
    passage(f,x,30.73,x,9.736)
    for(let z=stair7-1.5*tread7;z<24.393;z+=tread7/2){
      const y=z<stair7-.0001?(z<stair7-tread7-.0001?2:1)*rise7:forecourt7(z)
      const p=f.world(x,z+.006)
      close(s.y(x,z+.006,1.2),y,.021)
      close(surface.floor(...p),f.level+y)
      assert.ok(f.level+y>relief.meshHeight(...p))
    }
  }
})

import { song8 } from '../src/world/songyuanRows.ts'
import { height8,steps8,hall8,going8,tread8,slope8,garden8,flights8 } from '../src/world/songyuanEightPlan.ts'
import { songEight } from '../src/world/songyuanEight.ts'

test('工学部八教正中宽窗与阶梯形脊对齐，遮阳格栅外凸，双语门廊在玻璃门前',()=>{
  const f=song8,s=aligned(f,songEight)
  assert.ok(hasModel(f.id))
  for(const name of ['工学部八教','水利水电学院','工学部8号教学楼']){
    const parent=findPlaces('classes',name)[0]
    assert.equal(parent,place('songyuan'))
    assert.equal(namedView(parent,name).slug,'eight')
  }
  close(s.y(.203,-10.186),19.821)
  for(const x of [-10.22,-30.888,32.391])close(s.y(x,-10.187),19.378)
  close(s.z(.047,5.33,11),hall8)
  close(s.z(.211,2.582,11),.212)
  close(s.z(4.812,9.383,11),.774)
  close(s.z(8.546,2.65,11),.031)
  assert.ok(s.y(0,9.124)>1.226)
  for(let i=-4;i<=4;i++){
    const x=i*2.0615
    assert.ok(s.y(x,garden8-.146)>1.21)
    assert.equal(surface.floor(...f.world(x,10.415)),null)
  }
})

test('一教至八教的两条过街路线均可绕过造型花坛并上到院门，左右踏步与地形分开',()=>{
  const f=song8,s=aligned(f,songEight)
  const check=(x,z,h)=>{
    const p=f.world(x,z)
    close(surface.floor(...p),f.level+h)
    close(s.y(x,z,h+1.491),h)
    assert.ok(f.level+h>relief.meshHeight(...p))
  }
  for(const sign of [-1,1]){
    passage(f,sign*11.923,55.134,sign*12.282,10.011)
    passage(f,sign*12.282,10.011,sign*12.371,6.282)
    passage(f,sign*12.371,6.282,0,6.414)
    passage(f,0,6.414,0,.495)
    for(let i=0;i<flights8;i++){
      for(const u of [10.184,12.304,14.416])
        check(u*sign,garden8+tread8*(i+.5),-slope8*i/flights8)
    }
    for(let i=0;i<steps8;i++)
      check(2.495*sign,hall8+going8*(i+.5),height8*(steps8-i)/steps8)
    check(2.491*sign,2.722,height8)
    assert.equal(surface.floor(...f.world(3.34*sign,2.918)),null)
  }
})

import { song6 } from '../src/world/songyuanRows.ts'
import { pier6,deck6,pitch6,bridge6,posts6 } from '../src/world/songyuanSixPlan.ts'
import { songSix } from '../src/world/songyuanSix.ts'

test('六教入口退到桥下，蓝牌、竖牌与门扇分出前后，桥面两层均与四教交接',()=>{
  const f=song6,s=aligned(f,songSix)
  assert.ok(hasModel(f.id))
  assert.equal(findPlaces('classes','教六')[0],place('teaching6'))
  for(const name of ['工学部六教','工学部6号教学楼','海绵城市建设水系统科学湖北省重点实验室']){
    const q=findPlaces('classes',name)[0]
    assert.equal(q,place('songyuan'))
    assert.equal(namedView(q,name).slug,'six')
  }
  close(s.z(.214,3.959),.085)
  close(s.z(-1.344,1.571),.161)
  close(s.z(.471,1.073),-2.172)
  close(s.z(3.32,5.779),-.712)
  for(const k of [0,1]){
    const y=deck6+pitch6*k
    for(const z of [.34,5.71,10.174,14.33]){
      close(s.y(.385,z,y+.229),y)
      close(f.level+y,song4.level+landing4+3.762*(k+1))
    }
    close(s.y(pier6-.094,5.687,y+.844),y+.644)
  }
  const [a]=song4.local(...f.world(.65,bridge6))
  assert.ok(a> -36.957&&a< -36.81)
})

test('六教牌下可走到门洞深处，松园中路穿过两层连廊，门前隔车桩避开通道',()=>{
  const f=song6,s=aligned(f,songSix)
  for(const z of [3.516,5.933,7.912,9.684]){
    passage(f,21,z,-21,z)
    const y=surface.floor(...f.world(0,z))-f.level
    assert.ok(s.y(0,z,1,1)-y>4.117)
  }
  for(const x of [-.527,.043,.562]){
    passage(f,x,8.896,x,-1.913)
    for(const z of [-1.711,-1,-.227,.322,1.897,2.203]){
      const p=f.world(x,z)
      close(s.y(x,z,1),0)
      close(surface.floor(...p),f.level)
      assert.ok(relief.meshHeight(...p)<f.level)
    }
  }
  for(const x of posts6)assert.equal(surface.floor(...f.world(x,2.137)),null)
})

import { engineeringLibrary } from '../src/world/songyuanRows.ts'
import { engineeringBranch } from '../src/world/engineeringLibrary.ts'
import { liftX,landing,side,link,linkDeck,step,tread as run,steps,bedAxis,bedRise } from '../src/world/engineeringLibraryPlan.ts'

test('工图有六层入口塔、五层阅览室和两片四层书库，花园中间留空，连廊两端对接四教',()=>{
  const f=engineeringLibrary,s=aligned(f,engineeringBranch)
  assert.ok(hasModel(f.id))
  for(const name of ['工图','图书馆工学分馆','工学部图书馆','武汉大学图书馆工学分馆']){
    const q=findPlaces('classes',name)[0]
    assert.equal(q,place('songyuan'))
    assert.equal(namedView(q,name).slug,'branch')
  }
  assert.equal(namedView(place('songyuan'),'图书馆').slug,'branch')
  assert.equal(namedView(place('songyuan'),'工学部'),undefined)
  assert.equal(findPlaces('campus','武汉大学图书馆')[0],place('central'))
  close(s.y(-4.739,-2),24.125)
  close(s.y(14.264,-6.91),20.734)
  close(s.y(49.928,-19),17.081)
  close(s.y(46.987,-7.117),17.052)
  assert.equal(s.y(22,-23),undefined)
  close(s.z(1.227,3.622),3.081)
  close(s.z(-6.73,1.846),1.564)
  for(const y of [linkDeck,linkDeck+3.762]){
    for(const z of [-35.669,-39.477,-47.511])close(s.y(link,z,y+.603),y)
  }
  const [a,b]=song4.local(...f.world(link,-48.181))
  assert.ok(Math.abs(a-36.957)<.094&&Math.abs(b)<.111,`${a}, ${b}`)
})

test('工图北门和侧门共用转角的四级石阶，松园北路、书库桥下和花园小路可以连续走',()=>{
  const f=engineeringLibrary,s=aligned(f,engineeringBranch)
  passage(f,0,19.958,0,3.461)
  passage(f,-17.294,-3.615,-7.663,-3.615)
  passage(f,-7.646,3.467,-7.646,-5.411)
  passage(f,-14.759,6.254,5.921,6.254)
  passage(f,24,-46,24,-17.738)
  passage(f,9,-17.738,36,-17.738)
  passage(f,32,-40,54,-40)
  assert.equal(surface.floor(...f.world(liftX,-15.771)),null)
  assert.equal(surface.floor(...f.world(.008,2.881)),null)
  const check=(x,z,h)=>{
    const p=f.world(x,z)
    close(s.y(x,z,1.162),h)
    close(surface.floor(...p),h+f.level)
    assert.ok(relief.meshHeight(...p)<h+f.level)
  }
  for(let i=0;i<steps;i++){
    const a=run*(i+.5),h=landing*(steps-i)/steps
    check(1,step+a,h)
    check(side-a,2,h)
    check(side-a,step+a,h)
  }
  check(-7.484,3.322,landing)
  check(5.518,8,0)
  check(-5.553,bedAxis,bedRise)
  check(0,bedAxis,0)
})

import { song3,lecture3 } from '../src/world/songyuanRows.ts'
import { songThree } from '../src/world/songyuanThree.ts'
import { stair3,sideStep,steps3,tread3,landing3,link3,linkAxis,boulderX,boulderZ } from '../src/world/songyuanThreePlan.ts'

test('电气工程学院新旧名称都指向三教，六层门楼高过长翼和独立报告厅',()=>{
  const f=song3,s=aligned(f,songThree)
  assert.ok(hasModel(f.id)&&hasModel(lecture3))
  for(const name of ['电气工程学院','电气与自动化学院','工学部三教','工学部3号教学楼']){
    const q=findPlaces('schools',name)[0]
    assert.equal(q,place('songyuan'))
    assert.equal(namedView(q,name).slug,'three')
  }
  assert.equal(findPlaces('classes','教三')[0],place('teaching3'))
  close(s.y(3.575,-1.664),24.479)
  close(s.y(-11.462,-4.476),21.253)
  close(s.y(-24.169,-24.241),11.89)
  assert.equal(s.y(-24.169,-16.263),undefined)
  assert.ok(s.z(5.45,21.887)<.17)
  assert.ok(s.z(-24.361,9.043)>2.91)
  const [a,b]=song5.local(...f.world(linkAxis,link3))
  close(a,-46.732,.022)
  close(b,-.523,.022)
  const base=song5.level+deck5+pitch5/2-f.level
  for(let i=0;i<3;i++)close(s.z(linkAxis,base+1.164+i*pitch5,-38,6,1),link3-.137)
})

test('三教北门石阶转向侧廊，报告厅外、连廊下和入口旁的窄路都能双向通过',()=>{
  const f=song3,s=aligned(f,songThree)
  passage(f,1.471,21.342,1.471,.72)
  passage(f,-17.116,9.236,14.874,9.236)
  passage(f,8.433,16.781,8.433,-7.739)
  passage(f,16.556,-3.642,8.036,-3.642)
  passage(f,-10.541,-16.26,-39.682,-16.26)
  passage(f,-10.541,-16.26,-10.541,-36.395)
  passage(f,-56.084,-36.395,-9.061,-36.395)
  passage(f,-9.061,-36.395,-9.061,-42.416)
  for(const [x,z] of [[9.674,3.06],[boulderX,boulderZ],[0,-.116],[-20,-23]])
    assert.equal(surface.floor(...f.world(x,z)),null)
  const check=(x,z,h)=>{
    const p=f.world(x,z)
    close(s.y(x,z,1.081),h)
    close(surface.floor(...p),f.level+h)
    assert.ok(relief.meshHeight(...p)<f.level+h)
  }
  for(let i=0;i<steps3;i++){
    const a=tread3*(i+.5),h=landing3*(steps3-i)/steps3
    check(1.412,stair3+a,h)
    check(sideStep+a,stair3+a,h)
    for(const z of [-7.667,-5.338,-2.232,.117,2.077])check(sideStep+a,z,h)
  }
  check(8.092,-6.088,landing3)
  check(7.693,3.472,landing3)
  check(.711,12.331,0)
})

import { song9 } from '../src/world/songyuanRows.ts'
import { songNine } from '../src/world/songyuanNine.ts'
import { entrances, rotor9, axis9, gate9, main9, lane9, landing9 } from '../src/world/songyuanNinePlan.ts'

test('九教西门和东侧转子分别定位，三条翼楼围着院子，门廊上方为竖百叶',()=>{
  const f=song9,q=place('songyuan'),s=aligned(f,songNine)
  assert.ok(hasModel(f.id))
  for(const name of ['动力与机械学院','动机院','工学部九教','工学部9号教学楼','工学部9教']){
    assert.equal(findPlaces('schools',name)[0],q)
    assert.equal(namedView(q,name).slug,'nine')
  }
  assert.equal(namedView(q,'汽轮机转子').slug,'rotor')
  assert.equal(s.y(105.314,-75.521),undefined)
  assert.ok(s.y(105.314,-59.416)>s.y(104.321,-91.931))
  assert.ok(s.y(89.274,-58.912)>s.y(82.711,-80.054))
  assert.ok(s.y(main9,-92.47)>s.y(129.413,-94.146))
  assert.ok(s.y(167.664,-80.877)<s.y(172.359,-94.347)-2.153)
  close(s.z(main9-3.491,10.211,-78.39),-83.298)
  close(s.z(main9,10.211,-78.39),-83.993)
  // Sweep across each pitched blade. A ray through a gap hits the hub.
  const crown=z=>Math.max(...Array.from({length:25},(_,i)=>s.y(rotor9,axis9+z+.006*(i-12))))
  assert.ok(crown(-6.823)>2.78)
  assert.ok(crown(6.691)>2.512&&crown(6.691)<2.65)
  assert.equal(surface.floor(...f.world(rotor9,axis9)),null)
})

test('九教三处门阶和西门石狮间的平台逐级对齐，从松园北路和草坪可以往返',()=>{
  const f=song9,s=aligned(f,songNine)
  const check=(x,v,h)=>{
    const p=f.world(x,v)
    close(s.y(x,v,h+.249),h)
    close(surface.floor(...p),f.level+h)
    assert.ok(relief.meshHeight(...p)<f.level+h)
  }
  for(const g of entrances){
    for(let i=0;i<g.count;i++){
      const dist=g.depth+(i+.5)*g.tread+(i<g.upper?0:g.landing)
      check(g.west?g.wall-dist:g.axis+1.864,g.west?g.axis:g.wall+dist,g.base+g.rise*(1-i/g.count))
    }
  }
  check(entrances[0].wall-landing9-.537,gate9,entrances[0].rise*6/21)
  passage(f,52,gate9,73.815,gate9)
  passage(f,lane9+1.942,-35.1,lane9+1.942,-49.275)
  passage(f,main9,-35.116,main9,-83.111)
  passage(f,main9,-70.014,181.574,-70.014)
  for(const [u,v] of [[69.4,-95.32],[60.1,-108.186],[101.994,-106.661],[118.32,-106.669]])
    assert.notEqual(surface.floor(...f.world(u,v)),null)
})

import { song10 } from '../src/world/songyuanRows.ts'
import { songTen } from '../src/world/songyuanTen.ts'
import * as tenPlan from '../src/world/songyuanTenPlan.ts'

test('十教东立面面向一教草坪，临湖实验楼和街角小楼低于教学楼，院内有两道开口',()=>{
  const f=song10,q=place('songyuan'),s=aligned(f,songTen)
  assert.ok(hasModel(f.id))
  for(const name of ['土木建筑工程学院','工学部十教','工学部10教','结构楼']){
    assert.equal(findPlaces('schools',name)[0],q)
    assert.equal(namedView(q,name).slug,'ten')
  }
  const east=s.y(23,2)
  assert.ok(east>23&&east<24)
  assert.ok(s.y(-23,2)>23&&s.y(3,1)<east-3)
  assert.ok(s.y(0,-29)<east-8&&s.y(39,-39)<s.y(0,-29)-2)
  assert.equal(s.y(-13,16),undefined)
  assert.equal(s.y(1,21),undefined)
  for(const [x,z] of [[23,1],[-24,9],[5,-26],[39,-39]])assert.equal(surface.floor(...f.world(x,z)),null)
})

test('十教从东门石狮到平台再到门前共十六级，南门四级，沿挡土墙和湖岸可绕行',()=>{
  const f=song10,s=aligned(f,songTen)
  const {centre,east,south,side,sideY,depth,sideStep,second,third,tread,stairs,top10,flightRise}=tenPlan
  const check=(x,z,h)=>{
    const p=f.world(x,z)
    close(s.y(x,z,h+.211),h)
    close(surface.floor(...p),f.level+h)
    assert.ok(relief.meshHeight(...p)<f.level+h)
  }
  let n=16
  for(const [start,count] of [[stairs,3],[second,10],[third,3]])
    for(let i=0;i<count;i++)check(east+start+(i+.5)*tread,centre,n--*flightRise)
  check(east+third-.633,centre,3*flightRise)
  check(east+9.211,centre,13*flightRise)
  for(let i=0;i<4;i++)check(side,south+depth+(i+.5)*sideStep,top10-(top10-sideY)*i/4)
  check(side-.347,south+5.611,sideY)
  passage(f,84,centre,34.324,centre)
  passage(f,side,63.5,side,44.1)
  passage(f,40,51,side,51)
  passage(f,48.7,49.68,48.7,centre)
  passage(f,49.65,25,49.65,-51)
  passage(f,50.36,-54.12,-34.5,-54.12)
  passage(f,-34.61,-51.71,-34.61,51.576)
  passage(f,-34.61,-11,10.11,-11)
})

import { labs } from '../src/world/songyuanRows.ts'
import { waterFarm } from '../src/world/songyuanFarm.ts'
import { mechanicalLab } from '../src/world/songyuanMechanical.ts'
import { hydraulicLab } from '../src/world/songyuanHydraulic.ts'
import * as lab from '../src/world/songyuanLabsPlan.ts'

test('八教两端的菱形通风孔向内收，跨路连廊架在七教与八教之间',()=>{
  const s=aligned(song8,songEight)
  for(const x of [-31.204,32.867]){
    close(s.z(x,17.301,23),11.247)
    close(s.z(x+1.48,17.301,23),11.659)
  }
  for(const x of [-44.332,-48.475])close(s.y(x,-10.942,2,1),5.407)
})

test('八教后院能查到三处实验楼和雨棚，教材中心与机电实验楼连建',()=>{
  const q=place('songyuan')
  for(const id of lab.laboratoryIds)assert.ok(hasModel(id))
  for(const [name,slug] of [['农田水利楼','farm'],['八教东侧连廊','covered'],['机电实验楼','mechanical'],
    ['教材中心','mechanical'],['水工实验楼','hydraulic']]){
    assert.equal(findPlaces('schools',name)[0],q)
    assert.equal(namedView(q,name).slug,slug)
  }
  const s=aligned(labs,waterFarm),m=aligned(labs,mechanicalLab),h=aligned(labs,hydraulicLab)
  close(s.y(0,5),33.24)
  close(s.y(5.141,5),35.339)
  close(s.y(.1,-.87),28.204)
  assert.ok(m.y(62.61,1.258)>m.y(62.61,9.572)+3.61)
  assert.ok(m.y(100.24,11.197)>m.y(84,11.191)+1.47)
  close(m.y(129,6.73),27.894)
  close(h.y(-90,-3),24.476)
  close(h.y(-90,8.63),23.743)
  close(h.y(-90,11.7),18.486)
})

test('农水南面台阶落到小路，东侧柱间的三条路线可以沿坡走过两座连廊',()=>{
  const s=aligned(labs,waterFarm)
  const check=(x,z,t)=>{
    const p=labs.world(x,z)
    close(surface.floor(...p),t)
    close(s.y(x,z,t+.371),t)
    assert.ok(relief.meshHeight(...p)<t-.059)
  }
  for(let i=0;i<=lab.steps;i++)check(.016,lab.porch+(i+.5)*lab.tread,lab.landing-lab.rise*i)
  passage(labs,.044,22.554,.044,12.803)
  passage(labs,-44.364,17.2,42.844,17.2)
  passage(labs,44.261,-68.97,43.471,18.32)
  passage(labs,49.15,-67,49.15,17.78)
  passage(labs,46.209,-66,46.209,18.33)
  lab.eachPier((x,z)=>assert.equal(surface.floor(...labs.world(x,z)),null))
  for(const z of [-39,-32,-22,-13,-4,1,8])for(const x of [43.111,46.194,49.103])
    check(x,z,lab.arcade(z))
})

import { Model } from '../src/world/mesh.ts'
import * as gym from '../src/world/songyuanStadiumPlan.ts'
import { songyuanStadium } from '../src/world/songyuanStadium.ts'

test('松园体育馆的正背两面各七间，馆名在北面和西面，南侧采光顶低于两馆',()=>{
  const {stadium:f,stadiumId,plaza,pitch,face,end,apron,cross,tail}=gym
  const p=place('songyuan')
  assert.ok(hasModel(stadiumId))
  for(const name of ['松园体育馆','工学部体育馆','体测','工体']){
    assert.deepEqual(findPlaces('campus',name),[p])
    assert.equal(namedView(p,name).slug,'stadium')
  }
  assert.equal(namedView(p,'体育馆').slug,'stadium')
  assert.equal(namedView(p,'松园馆西侧平台').slug,'terrace')
  const m=new Model('deferred')
  songyuanStadium(m)
  assert.deepEqual(m.labels.map(l=>l.words),['入口','入口','出口','出口','工学部体质','健康测试室'])
  const s=aligned({...f,level:plaza},songyuanStadium)
  for(let i=-3;i<=3;i++){
    const x=i*pitch-.241
    close(s.z(x,13.041,face+2,3),face-.147)
    close(s.z(x,13.041,end-2,3,1),end+.147)
    assert.ok(s.z((i+.5)*pitch,13.041,face+2,3)>face+.138)
    assert.ok(s.z((i+.5)*pitch,13.041,end-2,3,1)<end-.138)
  }
  const ridge=s.y(4.4,(cross+tail)/2)
  assert.ok(ridge>s.y(4.4,28)+3.8&&ridge>s.y(4.4,1.311)+3.8)
  const a=s.y(4.4,apron-2),b=s.y(4.4,apron-6)
  assert.ok(a>gym.floor+2&&b>a&&s.y(4.4,-42)>b+5)
})

test('松园馆的三条上行线和环馆平台可双向走通，半平台能换道，大阶梯下能横穿',()=>{
  const {stadium:f,plaza,edge,pause,second,foot,rail,post,postZ,floor}=gym
  const s=aligned({...f,level:plaza},songyuanStadium)
  for(const x of [-6.177,.3,6.885]){
    passage(f,x,73,x,37.631)
    for(let z=edge-.14;z<foot+.4;z+=.273){
      const p=f.world(x,z),h=surface.floor(...p)
      close(s.y(x,z),h-plaza)
      assert.ok(h>relief.meshHeight(...p))
    }
  }
  passage(f,-8.145,(pause+second)/2,8.145,(pause+second)/2)
  for(const [x,z] of [[rail,edge+.845],[-rail,foot-1.263],[post,postZ],[0,25]])
    assert.equal(surface.floor(...f.world(x,z)),null)
  for(const z of [45.451,46.211,47.351,48.606]){
    passage(f,-14.346,z,14.346,z)
    const p=f.world(.23,z)
    assert.ok(surface.floor(...p)>plaza+2.6)
    close(surface.floor(...p,plaza),plaza)
    assert.ok(s.y(.23,z,1.7,1)>2.49)
  }
  for(const z of [41,-18])passage(f,-27,z,27,z)
  for(const x of [-27,27]){
    passage(f,x,41,x,-18)
    for(const z of [-18,1.22,12.998,31.371,41]){
      close(surface.floor(...f.world(x,z)),plaza+floor)
      close(s.y(x,z),floor)
    }
  }
})

import * as blue from '../src/world/blueMoonPlan.ts'
import { blueBuilding } from '../src/world/blueMoon.ts'

test('尖端楼沿湖岸折出三道屋脊，南墙有双扇小窗、校徽和中英文楼名',()=>{
  const {blueMoon:f,moonId,west,east,front,north}=blue
  assert.ok(hasModel(moonId))
  const p=place('songyuan')
  for(const name of ['蓝月亮尖端科技楼','尖端楼','工学部尖端科技楼']){
    assert.deepEqual(findPlaces('campus',name),[p])
    assert.equal(namedView(p,name).slug,'blue')
  }
  assert.equal(namedView(p,'尖端楼内院').slug,'yard')
  const m=new Model('deferred')
  blueBuilding(m)
  assert.deepEqual(m.labels.map(l=>l.words),['武汉大学校徽','蓝月亮尖端科技楼','Blue Moon Hi-Tech Building'])
  const s=aligned({...f,level:0},blueBuilding)
  close(s.z(-22.785,11.562,41,5),front-.211)
  close(s.z(-24.718,11.562,41,5),front)
  // Sample the profile across two parallel sections and four roof lights.
  const height=(x,t)=>s.y(x,front-(front-north)/(east-west)*(t-x+west))
  for(const u of [-43.074,-37.894]){
    for(const t of [13.165,42.783,70.448])close(height(u,t),14.295)
    for(const t of [29.143,56.819])close(height(u,t),11.791)
  }
  for(const [u,t] of [[-36.114,24.13],[-36.114,52.711],[-36.114,81.37],[5.87,81.37]])
    assert.ok(height(u,t)-height(u-5.731,t)>.164)
  assert.equal(s.y(21.811,1.208),undefined)
})

test('体育馆大台阶到东湖可以来回走，尖端楼两段连廊之间露天，坡道高度连续',()=>{
  const {blueMoon:f,axis,shore,road,treeZ,treesFront,soffit}=blue
  const s=aligned({...f,level:0},blueBuilding)
  const step=z=>f.local(...gym.stadium.world(.22,z))
  passage(f,...step(38.74),...step(62.13))
  passage(f,...step(62.13),axis,57.663)
  for(const x of [-22.532,-20.453,-18.381,axis,-15.561,-13.196])passage(f,x,57.663,x,shore)
  for(const x of treesFront)assert.equal(surface.floor(...f.world(x,treeZ)),null)
  close(s.y(axis,25.481,5.81,1),soffit)
  close(s.y(axis,6.228,5.81,1),7.167)
  for(const z of [12.398,17.018,-7.636])assert.equal(s.y(axis,z,5.81,1),undefined)
  for(const x of [axis-1.702,axis,axis+1.73]){
    let prev
    for(let z=shore+.062;z<road;z+=.443){
      const p=f.world(x,z),h=surface.floor(...p)
      assert.ok(h>relief.meshHeight(...p))
      close(s.y(x,z,h+.42),h)
      if(prev!==undefined)assert.ok(Math.abs(prev-h)<.024)
      prev=h
    }
  }
})

import * as meal from '../src/world/songDiningPlan.ts'
import { songDining } from '../src/world/songDining.ts'
import { ridge,eave } from '../src/world/songDiningRoof.ts'

test('工学部两层食堂和民族餐厅按实际入口定位，后方青瓦围住平顶',()=>{
  const {canteen:f,level,canteenId,socialId}=meal
  assert.ok(hasModel(canteenId)&&hasModel(socialId))
  const p=place('songyuan')
  for(const [query,slug] of [['工学部学生一食堂','first'],['工学部二食堂','second'],['工学部一食堂二楼','second'],
    ['工学部民族餐厅','first'],['工学部清真食堂','first'],['工学部大学生活动中心','activity']]){
    assert.deepEqual(findPlaces('campus',query),[p])
    assert.equal(namedView(p,query).slug,slug)
  }
  const m=new Model('deferred')
  songDining(m)
  assert.deepEqual(m.labels.map(l=>l.words),['民族餐厅'])
  const s=aligned({...f,level},songDining)
  for(const u of [-6.8,.22,6.12]){
    close(s.y(u,-4.342),ridge-.047)
    close(s.y(u,8.775),ridge-.047)
    const a=s.y(u,11.467),b=s.y(u,14.776)
    assert.ok(ridge>a&&a>b+2&&b>eave)
  }
  assert.ok(s.y(-42.85,-.721)>s.y(-47.673,1.919)+1)
})

test('二食堂的台阶从两侧转上去，下面的通道可独立横穿',()=>{
  const {canteen:f,level,axis,wide,lowEnd,run,going,rise,top,lower,upper,lip,landing,mid,floor}=meal
  const s=aligned({...f,level},songDining),z=(lip+landing)/2
  const check=(x,z,h)=>{
    close(s.y(x,z,h+.268),h)
    close(surface.floor(...f.world(x,z)),h+level)
  }
  for(const sign of [-1,1]){
    const u=axis+sign*(lowEnd+.849)
    passage(f,u,z,axis,z)
    check(u,z,0)
    for(let i=1;i<lower;i++)check(axis+sign*(wide+(i-.5)*run),z,mid-i*rise)
  }
  check(axis,z,mid)
  passage(f,axis,z,axis,24.627)
  for(let i=1;i<upper;i++)check(axis,top+(i-.5)*going,floor-i*rise)
  check(axis,24.627,floor)
  for(const z of [26.171,27.78,28.466]){
    passage(f,axis-12,z,axis+12,z)
    close(surface.floor(...f.world(axis,z),level),level)
    close(s.y(axis,z,1.682),0)
    assert.ok(s.y(axis,z,1.682,1)>2)
  }
  assert.equal(surface.floor(...f.world(axis,lip+.063)),null)
})

test('活动中心与食堂之间的坡道南北贯通，门廊立柱和洗手池不能穿过',()=>{
  const {canteen:f,level,hallFront,rear,uprights,side,apron,canopy,soffit,west}=meal
  const s=aligned({...f,level},songDining)
  for(const x of [-36.715,-33.659,-31.392]){
    passage(f,x,-34.214,x,8.797)
    close(s.y(x,3.728,1.509,1),soffit)
    let prev
    for(let z=rear+.089;z<4.64;z+=.551){
      const p=f.world(x,z),y=surface.floor(...p)
      assert.ok(y>relief.meshHeight(...p))
      close(s.y(x,z,1.457),y-level)
      if(prev!==undefined)assert.ok(y>=prev&&y-prev<.059)
      prev=y
    }
  }
  passage(f,-58.97,hallFront+1.581,-30.938,hallFront+1.581)
  for(const z of uprights)assert.equal(surface.floor(...f.world(canopy+.341,z)),null)
  assert.equal(surface.floor(...f.world(west-.449,23.92)),null)
  for(const z of [15.368,20.626]){
    passage(f,-37.171,z,-30.137,z)
    for(const [x,h] of [[-33.013,apron],[-31.962,apron+.154],[-30.458,side]]){
      close(surface.floor(...f.world(x,z)),level+h)
      close(s.y(x,z,h+.493),h)
    }
  }
})

import * as market from '../src/world/gongxuePlan.ts'
import { gongxue } from '../src/world/gongxue.ts'

test('三食堂两个入口与二层工学天地分开定位，采光顶高出两翼',()=>{
  const {centre:f,marketId,low}=market
  assert.ok(hasModel(marketId))
  const p=place('songyuan')
  for(const [query,slug] of [['工学部三食堂','third'],['工学部三食堂西门','thirdwest'],
    ['工学部四食堂','market'],['工学部 CBD','market'],['珞珈·工学天地','market']]){
    assert.deepEqual(findPlaces('campus',query),[p])
    assert.equal(namedView(p,query).slug,slug)
  }
  const s=aligned({...f,level:low},gongxue)
  const crown=s.y(4.983,4.314)
  assert.ok(crown>s.y(4.98,6.478)+.73)
  assert.ok(crown>s.y(-17.626,1.467)+2.896)
  assert.ok(crown>s.y(12.137,-11.875)+2.3)
})

test('黄色廊架下的三座桥、长凳与十根钢柱，面向同一条高处的街道',()=>{
  const {centre:f,low,court,storey,postZ,posts,doors}=market
  const s=aligned({...f,level:low},gongxue)
  for(const z of [29.766,31.427,33.351])passage(f,-23.29,z,25.622,z)
  for(const x of posts)assert.equal(surface.floor(...f.world(x,postZ)),null)
  for(const {x,z} of doors){
    passage(f,x,37.331,x,z+.536)
    for(let v=33.67;v>z+.484;v-=.352){
      close(surface.floor(...f.world(x,v)),court)
      close(s.y(x,v,storey+.32),storey)
      assert.ok(s.y(x,v,storey+1.569,1)-storey>2.53||v>31.33)
    }
  }
  for(const side of [-1,1]){
    const {x,z}=doors[2]
    const offset=market.hinges-.5*market.leafWidth*Math.cos(market.swing)
    const depth=.46+.5*market.leafWidth*Math.sin(market.swing)
    assert.equal(surface.floor(...f.world(x+side*offset,z+depth)),null)
    close(surface.floor(...f.world(x,z+depth)),court)
  }
  for(const x of [-14.968,22.559]){
    close(s.y(x,28.729,storey+.765),storey+.505)
    assert.equal(surface.floor(...f.world(x,28.729)),null)
  }
})

test('三食堂玻璃厅下可达一层，外梯穿到同一位置时保持在二层',()=>{
  const {centre:f,low,storey,court,entry,westDoor,pivot,outer,end,turn,lo,head,foot,ramp,edge,rise}=market
  const s=aligned({...f,level:low},gongxue),a=(ramp+edge)/2
  for(const z of [entry,entry-1.633,entry+1.241])passage(f,51,z,32.46,z)
  passage(f,-41.831,westDoor,-32.211,westDoor)
  const x=(outer+pivot)/2,b=(end+turn)/2
  passage(f,24.859,b,x,b)
  passage(f,x,b,x,lo-.511)
  passage(f,a,10.647,a,head-1.154)
  close(surface.floor(...f.world(a,entry),court),court)
  close(surface.floor(...f.world(a,entry),low),low)
  close(s.y(a,entry,2.616),0)
  close(s.y(a,entry,storey+.386),storey)
  for(let i=0;i<38;i++){
    const z=head+(foot-head)*(i+.5)/38,h=storey-rise*(i+1)
    close(s.y(a,z,h+.119),h)
    close(surface.floor(...f.world(a,z)),h+low)
  }
})

import { workshop } from '../src/world/songyuanRows.ts'
import { engineeringWorkshop } from '../src/world/workshop.ts'
import * as worksPlan from '../src/world/workshopPlan.ts'

test('工创中心门面八格高窗、三道出挑白肋，创客工场的斜棚朝向楼梯',()=>{
  const s=aligned(workshop,engineeringWorkshop),q=place('songyuan')
  assert.ok(hasModel(workshop.id))
  for(const [name,slug] of [['大创中心','workshop'],['工创中心','workshop'],['武大工创','workshop'],
    ['大学生工程训练与创新实践中心','workshop'],['创客工场','makers'],['武大科技园创业沙龙','makers']]){
    assert.equal(findPlaces('classes',name)[0],q)
    assert.equal(namedView(q,name).slug,slug)
  }
  for(let i=1;i<8;i++){
    const x=-2.579*i
    close(s.z(x,8.11,2,3),i%2?.51:.706)
    assert.ok(s.z(x+1.11,8.11,2,3)<.194)
  }
  assert.ok(s.y(-10,-13)>s.y(5,-13)+4.9)
  assert.equal(s.y(-19,-42),undefined)
  assert.ok(s.y(-25,1.61)>s.y(-23.243,1.61)+4.6)
})

test('工创中心绕花坛上三级台阶，在门廊内横穿。创客工场从弘毅大道登外梯到侧门',()=>{
  const f=workshop,s=aligned(f,engineeringWorkshop)
  const {balcony,run,landing,count,porch,step,piers}=worksPlan
  const check=(x,z,h)=>{
    close(s.y(x,z,h+.218),h)
    close(surface.floor(...f.world(x,z)),f.level+h)
  }
  for(let i=0;i<count;i++)check(-24,landing+run*(i+.5),balcony*(count-i)/count)
  for(let i=0;i<3;i++)check(-11.558,(i-.5)*step,porch*(3-i)/3)
  for(const x of piers)assert.equal(surface.floor(...f.world(x,-.355)),null)
  assert.equal(surface.floor(...f.world(2,5.841)),null)
  for(const [x,z,u,v,h] of [[-24,7.418,-24,1.66,balcony],[-11.532,7.836,-11.532,-2,porch],
    [-18.347,1.401,7.835,1.401,0],[-18,-2,4.258,-2,porch],[2.67,2.377,2.67,-3.45,porch]]){
    const a=f.world(x,z),b=f.world(u,v)
    const [x1,z1]=f.local(...surface.move(a,b[0]-a[0],b[1]-a[1]))
    close(x1,u)
    close(z1,v)
    check(u,v,h)
  }
})

import { waterLab } from '../src/world/songyuanRows.ts'
import { waterResources } from '../src/world/waterLab.ts'
import * as labPlan from '../src/world/waterLabPlan.ts'

test('水资源国重北面两道玻璃廊高低不同，十二道遮阳板外挑，题字石上沿向后收',()=>{
  const s=aligned(waterLab,waterResources),q=place('songyuan')
  assert.ok(hasModel(waterLab.id))
  for(const name of ['水资源国重','水资源工程与调度全国重点实验室','泥沙实验楼','水资源国重内院']){
    assert.equal(findPlaces('classes',name)[0],q)
    assert.equal(namedView(q,name).slug,name.endsWith('内院')?'watercourt':'waterlab')
  }
  for(const x of [-18,18])for(let i=0;i<12;i++){
    const y=5.857+i*.773
    close(s.z(x,y,1,2),.5235)
    assert.ok(s.z(x,y-.381,1,2)<0)
  }
  close(s.y(-51.661,-4,1.931,1),3.142)
  close(s.y(0,-2,2,1),8.093)
  assert.ok(s.z(.015,1.42,12,4)-s.z(.015,2.39,12,4)>.396)
  close(s.y(0,-24),labPlan.stage)
  close(s.y(-51.041,-23),.098)
  close(surface.floor(...waterLab.world(-51.041,-23)),waterLab.level+.098)
})

test('弘毅大道两侧阶梯上行可绕过题字石，穿过方柱到露天院子和蓝色合影台',()=>{
  const s=aligned(waterLab,waterResources),f=waterLab
  const {stage,pillar,rows,wallLip,wallRun,wallStep,risers,tread,stairs}=labPlan
  const check=(x,z,h)=>{
    close(s.y(x,z,h+.241),h)
    close(surface.floor(...f.world(x,z)),f.level+h)
  }
  const cross=(x,z,u,v)=>{
    const a=f.world(x,z),b=f.world(u,v)
    const [p,q]=f.local(...surface.move(a,b[0]-a[0],b[1]-a[1]))
    close(p,u)
    close(q,v)
  }
  for(const side of [-1,1]){
    const x=side*11.172
    for(let i=0;i<risers;i++)check(x,stairs+tread*(i+.5),stage*(risers-i-1)/risers)
    for(const z of rows)assert.equal(surface.floor(...f.world(pillar*side,z)),null)
    cross(x,13,x,-22)
  }
  assert.equal(surface.floor(...f.world(0,8)),null)
  cross(-11,-4,11,-4)
  cross(-52.04,6,-52.04,-18)
  cross(0,4,0,wallLip+.224)
  for(let i=0;i<wallStep;i++)check(0,wallLip+(i+.58)*wallRun,stage+(wallStep-i)*.126)
})

import { monitoring,song11 } from '../src/world/songyuanRows.ts'
import { insulationLab } from '../src/world/insulationLab.ts'
import { songEleven } from '../src/world/songyuanEleven.ts'
import * as west from '../src/world/westLabsPlan.ts'
import { campusRoads } from '../src/world/streets.ts'

function checkWest(site,draw,name,slug){
  const s=aligned(site,draw)
  assert.ok(hasModel(site.id))
  assert.equal(findPlaces('classes',name)[0],place('songyuan'))
  assert.equal(namedView(place('songyuan'),name).slug,slug)
  function treadAt(x,z,h){
    close(s.y(x,z,h+.203),h)
    close(surface.floor(...site.world(x,z)),site.level+h)
  }
  function walk(x,z,u,v){
    const a=site.world(x,z),b=site.world(u,v)
    const [p,q]=site.local(...surface.move(a,b[0]-a[0],b[1]-a[1]))
    close(p,u)
    close(q,v)
  }
  return {s,treadAt,walk}
}

test('十一教沿坡高低两面，桂子路让开东南角，前阶和后排停车道可走',()=>{
  const {s,treadAt,walk}=checkWest(song11,songEleven,'工学部11号教学楼','eleven')
  const {end,tower,deck,stairCount,stairRise,stepEnd,stairDepth,edgeAt}=west
  close(s.y(tower,8),s.y(-5,0))
  assert.ok(s.y(tower,8)>11.5)
  treadAt(-5,9,deck)
  treadAt(6,-11,0)
  const road=campusRoads(data).find(r=>r.name==='桂子路'&&r.near(...song11.world(14,14)).distance<8)
  for(let x=-end;x<=end;x+=.4)
    assert.ok(road.near(...song11.world(x,edgeAt(x))).distance>5.5)
  for(let i=0;i<=stairCount;i++)
    treadAt(tower,stepEnd+stairDepth*(i-.5),deck+stairRise*(stairCount-i))
  walk(6,17.108,6,9.797)
  walk(6,9.797,6,17.108)
  walk(-14,12,21,12)
  walk(-25,-11,20,-11)
})

test('绝缘监测实验室北面雨篷挑出，四级门阶与两柱间的凹口、右手长阶均可通行',()=>{
  const {s,treadAt,walk}=checkWest(monitoring,insulationLab,'高电压绝缘监测实验室','insulation')
  const {entry,lip,door,post,base,step,porch,sideCount,sideRise,sideRun,sideFirst}=west
  close(s.z(entry,3.83,10,4),lip+.273)
  close(s.z(entry,.87,10,6),door+.087)
  for(const x of [entry-post,entry+post])assert.equal(surface.floor(...monitoring.world(x,lip)),null)
  for(let i=0;i<4;i++)treadAt(entry,base+step*(i-.5),porch*(4-i)/4)
  for(let i=0;i<sideCount;i++)treadAt(16.431,sideFirst-sideRun*(i+.5),sideRise*(i+1))
  walk(11.215,14.419,11.215,5.463)
  walk(16.431,14.608,16.431,-7.831)
  walk(16.431,-7.831,16.431,14.608)
})
