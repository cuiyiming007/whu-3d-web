import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Skin } from '../src/world/mesh.ts'
import { close, probe } from './measure.mjs'
import { place } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { fifthPortal } from '../src/world/fifthPortal.ts'
import { fifthScript } from '../src/world/fifthScript.ts'
import { fifthDoor, fifthSides, westRamp, fifthBridge, bridgeStages, bridgeWidth, bridgeBank, bridgeFoot, bridgeDoor } from '../src/world/fifthPlan.ts'
import { entry as thirdDoor, floors, eastFlights, wingSteps } from '../src/world/thirdPlan.ts'
import { fourthGate, fourthLevel, eaveHeights, rampAxis, rampHalf, rampLength, octagonBay } from '../src/world/fourthPlan.ts'
import { fourthBay } from '../src/world/fourthBay.ts'
import { fourthHall } from '../src/world/fourthHall.ts'
import { fourthPortico } from '../src/world/fourthPortico.ts'
import { first } from '../src/world/first.ts'
import { second } from '../src/world/second.ts'
import { sixth } from '../src/world/sixth.ts'
import { teachingBuildings } from '../src/world/classrooms.ts'
import { firstDoor, secondDoor, secondPlan, sixthDoor, T1, T2, T3, T4, T5, T6 } from '../src/world/sites.ts'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const data=JSON.parse(read('campus.json'))
const relief=new Relief(read('relief.bin')),surface=new WalkingSurface(relief,data)
const buildings=Array.from(teachingBuildings(data,relief))

function doorway(n,site,x,front) {
  const building=buildings[n-1],measure=probe(null,[building])
  const p=place('teaching'+n).walk
  const end=site.world(x,front)
  const q=surface.move(p,end[0]-p[0],end[1]-p[1])
  close(Math.hypot(q[0]-end[0],q[1]-end[1]),0)
  const y=(u,v,start=100)=>measure.y(...site.world(u,v),site.base+start)-site.base
  const floor=(u,v)=>surface.floor(...site.world(u,v))
  return {floor,y,words:building.labels.map(l=>l.words)}
}

test('教一北门对准岔路，两边花盆夹着上行台阶，雨棚前有三块独立方牌',()=>{
  const {x,top,foot,y:high,base,count}=firstDoor
  const {floor,y,words}=doorway(1,T1,x,9.04)
  assert.ok(T1.world(x,top)[1]<T1.z)
  assert.deepEqual(words,['教','一','楼'])
  close(y(x,9.04,3),high)
  assert.ok(y(x,9.04)>high+2.84)
  close(floor(x,9.04),T1.base+high)
  const {turn,upper,landing,throat,width}=firstDoor
  const check=(u,v,end,lo,hi,n)=>{
    for(let i=0;i<n;i++){
      const t=v-(v-end)*(i+.5)/n
      close(y(u,t),lo+(hi-lo)*(i+1)/n)
      close(floor(u,t),T1.base+y(u,t),.095)
    }
  }
  check(x,landing,top,turn,high,upper)
  check(x+width*.418,foot,landing,base,turn,count-upper)
  assert.equal(floor(x-2,9),null)
  assert.equal(floor(x+throat/2+.15,9.84),null)
  assert.equal(floor(x,8.29),null)
  // 白脊之上没有女儿墙。山花下方的歇山收头比两面主坡窄。
  assert.ok(y(0,0)>16.78&&y(0,8.39)<13.58)
  assert.ok(y(18.69,0)<y(17.06,0)-1.9&&y(20,0)>y(21.9,0))
})

test('教一和教二的楼牌逐字凸出，两种铁窗按近照分成十四格和十三格',()=>{
  // Cross the main bars between horizontal rails. Count the panes on
  // the mesh itself, not the declared number of bays.
  const gate=probe(first),hall=probe(second)
  const {x,y}=firstDoor
  close(gate.z(x,y+3.675,9.3),8.4+.033+.011+.025,.006)
  close(gate.z(x,y+3.799,9.3),8.4+.033+.011,.006)
  for(let i=0;i<15;i++){
    const u=x+1.665*(i/14-.5)
    assert.ok(gate.z(u,y+5.162,8.85)>8.50)
    if(i<14)assert.ok(gate.z(u+.052,y+5.162,8.85)<8.49)
  }
  const {front}=secondPlan
  for(let i=0;i<14;i++){
    const u=1.939*(i/13-.5)
    assert.ok(hall.z(u,secondDoor.y+3.017,6)>front+.32)
    if(i<13)assert.ok(hall.z(u+.072,secondDoor.y+3.017,6)<front+.307)
  }
})

test('教一石阶有浅色边，教二铁门两侧有折扇，透过门洞看得到内部栏杆',()=>{
  const gate=probe(first),hall=probe(second)
  const {x,top,foot}=firstDoor
  assert.equal(gate.top(x,foot-.11,3),Skin.granite)
  close(gate.z(x,firstDoor.y+3.161,top+.5),8.4+.73,.011)
  const {front}=secondPlan,h=secondDoor.y
  assert.ok(hall.z(-.882,h+1.719,front+1)>front+.345)
  close(hall.z(-.362,h+.657,front+1),front-1.052)
  assert.ok(hall.z(.27,h+1.682,front+1)<front-3.25)
  assert.ok(hall.z(.183,h+2.997,front+1)<front-3.25)
})

test('教六通往操场的四柱门廊可以穿行，三楼之上是低矮的平顶女儿墙',()=>{
  const {x,y:high}=sixthDoor
  const {floor,y,words}=doorway(6,T6,x,9.16)
  assert.ok(T6.world(x,10)[1]>T6.z)
  assert.ok(words.includes('教六楼'))
  for(const s of [-1,1])for(const depth of sixthDoor.depths){
    const v=depth+8.2,u=x+sixthDoor.post*s
    assert.equal(floor(u,v),null)
    assert.ok(y(u,v,2)>high+1) // joint between the lowest two sections
    // At the back pair, leave shoulder clearance in front of the glass.
    close(y(x,v+.232,3),high)
    close(floor(x,v+.232),T6.base+high)
  }
  assert.ok(y(x,12.639)>4.36)
  assert.equal(floor(x+4.442,8.773),null)
  const {foot,top,base}=sixthDoor
  for(const t of [.25,.75]){
    const z=foot-(foot-top)*t
    close(y(x,z,2),base+(high-base)*(t+.25))
    close(floor(x,z),T6.base+y(x,z,2),.078)
  }
  assert.ok(Number.isNaN(y(x,-10)))
  assert.ok(y(x,0)<12.56&&y(x,8.145)>12.86)
})

test('教六弧形楼牌向外鼓起，卷闸下方可以进出，侧扇和后墙止步',()=>{
  const {x,y:high,inner,foot}=sixthDoor
  const {floor,y,words}=doorway(6,T6,x,9.16)
  const sign=buildings[5].labels.find(v=>v.words==='教六楼')
  const profile=sign.profile
  assert.ok(words.includes('静'))
  assert.ok(profile[10][1]>profile[0][1]+.07)
  close(profile[0][1],profile.at(-1)[1])
  const front=probe(sixth)
  assert.ok(front.z(x,high+1.632,9)<inner+.1)
  for(let t=inner+.42;t<12;t+=.075){
    close(floor(x,t),T6.base+high)
    close(y(x,t,2),high)
  }
  for(const s of [-1,1]){
    assert.equal(floor(x+s*1.051,8.32),null)
    close(front.z(x+s*1.051,high+1.613,9),8.402)
  }
  assert.equal(floor(x,inner-.05),null)
  const a=T6.world(x,foot+.03),b=T6.world(x,inner+.58)
  const into=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(into[0]-b[0],into[1]-b[1]),0)
  const out=surface.move(into,a[0]-b[0],a[1]-b[1])
  close(Math.hypot(out[0]-a[0],out[1]-a[1]),0)
})

test('教二长脊和两翼相接，花池夹道从鲲鹏广场直通折叠铁门',()=>{
  const {floor,y,words}=doorway(2,T2,0,5.71)
  close(y(0,.35),y(13.97,.35))
  assert.ok(y(19.1,4.35)>12&&y(19.1,4.35)>y(21.2,4.35))
  assert.ok(y(18.5,8.46)>8.58)
  assert.ok(words[0].includes('英\n语\n自\n主'))
  const {top,foot,ramp,width,count,y:level,base}=secondDoor
  const {wing,wingHalf,center}=secondPlan
  close(y(wing,center+3),y(-wing,center-3))
  assert.ok(y(wing+wingHalf*.882,center+3)<10)
  assert.equal(floor(0,5.47),null)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,z=foot-(foot-top)*t,x=(width-ramp)*.5
    close(y(0,z,1.35),base+(level-base)*(i+1)/count)
    close(y(x,z,1.35),base+(level-base)*t)
    close(floor(x,z),T2.base+y(x,z,1.35))
  }
  const p=T2.world((width-ramp)*.5,16.54),q=T2.world((width-ramp)*.5,7.67)
  const end=surface.move(p,q[0]-p[0],q[1]-p[1])
  close(Math.hypot(end[0]-q[0],end[1]-q[1]),0)
  for(const v of [6.14,9.41,12.9,13.82,14.23]){
    close(floor(0,v),T2.base+y(0,v,2),.177)
    assert.equal(floor(2.18,v),null)
  }
})

test('教三门前两侧可以绕行中轴上的圆花坛，五层外廊和金属栏杆在门前挑出',()=>{
  const {floor,y,words}=doorway(3,T3,1.1,6.81)
  assert.equal(floor(1.1,20.585),null)
  assert.ok(y(1.1,20.585,1.68)>.56)
  for(const u of [-12.836,11.803])assert.notEqual(floor(u,15.58),null)
  for(const u of [-3.741,5.941]){
    const a=T3.world(u,27.375),b=T3.world(u,13.588)
    const p=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(p[0]-b[0],p[1]-b[1]),0)
  }
  assert.equal(floor(7.22,21.52),null)
  assert.equal(floor(22,22),null)
  const {x,front,top,foot,base,y:deck,count}=thirdDoor
  close(y(x,front+.78,4),deck)
  close(floor(x,front+.78),T3.base+deck)
  assert.ok(y(x,7.79)>6.22)
  for(let i=0;i<count;i++){
    const z=foot-(foot-top)*(i+.5)/count
    close(y(x,z,3),base+(deck-base)*(i+1)/count)
    close(floor(x,z),T3.base+y(x,z,3),.081)
  }
  for(const v of floors)close(y(-7.841,1.951,v+1.67),v+.383)
  assert.ok(y(2,1)>20&&y(26,15)>10.5&&y(26,15)<12)
  assert.ok(y(27.742,-5.591)>y(21,-5.591)+1.422)
  assert.ok(words.includes('教 三 楼'))
})

test('教三进门穿过四扇折起的门，门廊两侧和尽头不可穿墙',()=>{
  const {x,y:level}=thirdDoor
  const {floor,y}=doorway(3,T3,x,2.053)
  for(const z of [7.12,6.23,5.817,4.761,3.287,1.714]){
    close(floor(x,z),T3.base+level)
    close(floor(x,z),T3.base+y(x,z,3.5))
  }
  for(const s of [-1,1]){
    assert.equal(floor(x+s*1.563,5.535),null)
    assert.equal(floor(x+s*3.229,6.285),null)
    assert.equal(floor(x+s*6.552,4.647),null)
  }
  assert.equal(floor(x,.416),null)
  const from=T3.world(x,1.671),to=T3.world(x,12.394)
  const q=surface.move(from,to[0]-from[0],to[1]-from[1])
  close(Math.hypot(q[0]-to[0],q[1]-to[1]),0)
})

test('教三中段高出两翼一层，花格短墙在三楼以下，翼楼关窗一侧有实体墙',()=>{
  const {y,floor}=doorway(3,T3,1.1,6.81)
  for(const u of [-27.701,22.929]){
    close(y(1.1,1.371)-y(u,2.521),3.956,.126)
    assert.equal(floor(u,5.272),null)
  }
  close(y(19.417,7.791),8.538)
  assert.ok(y(19.4,2.43)>16)
  const plaque=buildings[2].labels.find(l=>l.words==='教 三 楼')
  assert.equal(typeof plaque.draw,'function')
  assert.ok(plaque.w/plaque.h>1.83&&plaque.w/plaque.h<1.94)
})

test('教三东侧两段石阶经转台上到花格窗前，台阶外侧栏杆连续',()=>{
  const {floor,y}=doorway(3,T3,1.1,6.81)
  const {x,level,half}=wingSteps
  const a=T3.world(x,18.171),b=T3.world(x,7.819)
  const hi=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(hi[0]-b[0],hi[1]-b[1]),0)
  close(floor(x,8.131),T3.base+level)
  close(y(x,8.131,4.132),level)
  for(const {foot,top,n,lo,hi} of eastFlights)for(let i=0;i<n;i++){
    const v=foot-(foot-top)*(i+.5)/n
    close(y(x,v,4.344),lo+(hi-lo)*(i+1)/n)
    close(floor(x,v),T3.base+y(x,v,4.344),.092)
    assert.equal(floor(x-half,v),null)
  }
})

test('教四的三片绿瓦檐随折线墙落差，门廊正中两段台阶、左右双坡均可往返',()=>{
  const p=(x,v)=>fourthGate.world(x,v)
  const {y,floor}=doorway(4,T4,...p(0,-.97))
  for(const [i,x] of [-23,-3,24].entries())close(y(x,2),eaveHeights[i]+.046)
  close(y(...p(0,4.22)),7.233)
  assert.ok(y(-29,-7.442)>eaveHeights[0]+.711)
  for(const v of [-.379,-.229,.026,.319,.711,1.09,1.522]){
    close(floor(...p(0,v)),T4.base+y(...p(0,v),3.361),.163)
  }
  for(const s of [-1,0,1]){
    const axis=(v,w=0)=>{
      const [x,z]=rampAxis.world(w,v)
      return s?p(s*x,z):p(w,v+4.069)
    }
    let a=T4.world(...axis(rampLength+1.151))
    const b=T4.world(...axis(0)),c=T4.world(...p(0,4.069))
    const d=T4.world(...p(0,-1))
    for(const end of [b,c,d,c,b,a]) {
      a=surface.move(a,end[0]-a[0],end[1]-a[1])
      close(Math.hypot(a[0]-end[0],a[1]-end[1]),0)
    }
    for(let v=.067;v<(s?rampLength:3.721);v+=.177){
      for(const u of [-1.168,0,1.168]){
        const q=axis(v,u)
        close(floor(...q),T4.base+y(...q,3.334),s?.024:.18)
      }
      if(s)for(const u of [-rampHalf,rampHalf])assert.equal(floor(...axis(v,u)),null)
    }
  }
  for(const slug of ['ramps','steps']){
    const {walk,face}=place('teaching4').detail.parts.find(v=>v.slug===slug).start
    const pos=T4.world(...p(...(slug==='ramps'?rampAxis.world(0,10.319):[0,4.259])))
    close(Math.hypot(walk[0]-pos[0],walk[1]-pos[1]),0)
    const q=surface.move(walk,face[0]-walk[0],face[1]-walk[1])
    close(Math.hypot(q[0]-face[0],q[1]-face[1]),0,slug==='steps'?.651:.01)
  }
  close(floor(...p(0,-.54)),T4.base+fourthLevel.door)
  assert.equal(floor(...p(0,-1.611)),null)
  for(const u of [-2.67,2.67]){
    assert.equal(floor(...p(u,4.773)),null)
    assert.equal(floor(...p(u,7.447)),null)
    assert.ok(Number.isFinite(floor(...p(u,8.445))))
  }
})

test('教四门楣金字有进深，五格高窗透出，斜墙的下扇开启，转角屋檐上扬',()=>{
  const {frame:f,lower,upper,r}=octagonBay,[u,v]=f.local(0,0)
  const {z}=probe(m=>m.at(u,0,v,-f.yaw,()=>fourthBay(m)))
  close(z(0,lower,.28),.076)
  close(z(0,upper,.28),-.232)
  for(const h of [lower,upper]){
    close(z(r-.105,h,.28),-.232)
    close(z(r+.053,h,.28),0)
  }
  const glass=probe(fourthHall)
  for(let i=0;i<11;i++){
    const x=4.149*(i/10-.5)
    if(i%2)close(glass.z(x,5.768,.55),-1.573)
    else assert.ok(glass.z(x,5.768,.55)>-1.515)
  }
  const porch=probe(fourthPortico)
  for(const x of [-1.009,-.522,0,.55,1.003]){
    const depths=Array.from({length:23},(_,i)=>porch.z(x+.009*(i-11),5.365,6.04))
    assert.ok(Math.max(...depths)-Math.min(...depths)>.017)
  }
  assert.ok(porch.y(4.329,6.946)-porch.y(0,6.946)>.48)
})

test('教四正檐的三十二枚瓦当夹着正中滴水，四扇玻璃门后能望到亮处',()=>{
  const edge=probe(fourthPortico)
  const pitch=8.694/33
  for(let k=1;k<=32;k++){
    const x=(k-16.5)*pitch,u=Math.abs(x)/4.347
    const h=6.275+.094*u**3.3+.286*u**9.11
    // Round caps project farther than the intervening pointed drips.
    assert.ok(edge.z(x,h-.014,7.231)>7.111)
    if(k>4&&k<29)assert.ok(edge.y(x,6.563)>edge.y(x+pitch*.5,6.563)+.031)
  }
  close(edge.z(0,6.19,7.231),7.056,.018)
  const hall=probe(fourthHall)
  for(const s of [-1,1]){
    for(const t of [-1,1])close(hall.z(s*(.911+.098*t),3.473,0),-1.348)
    assert.ok(hall.z(s*.358,3.414,0)< -6.8)
    close(hall.z(s*1.356,3.414,0),-1.582)
  }
})

test('教五从广场上八级台阶或从西侧沿折返坡道都能走进门廊，东西侧门各有独立台阶',()=>{
  const {y,floor,words}=doorway(5,T5,0,11.16)
  assert.ok(words.some(w=>w.replaceAll(' ','')==='第五教学楼'))
  const {stop,foot:l,outer,inner}=westRamp,{h,top,foot,count}=fifthDoor
  const z=(inner+outer)/2
  let a=T5.world(l-.965,z)
  for(const [u,v] of [[stop+.941,z],[stop+.941,13.838],[-2.31,13.838],[0,11.3],[0,23.91]]) {
    const b=T5.world(u,v)
    a=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(a[0]-b[0],a[1]-b[1]),0)
  }
  for(let x=l+.261;x<stop+1;x+=.516)close(floor(x,z),T5.base+y(x,z,1.843),.016)
  for(let i=0;i<count;i++){
    const v=foot-(foot-top)*(i+.5)/count
    close(floor(0,v),T5.base+y(0,v),.09)
  }
  assert.equal(floor(4.95,14.89),null)
  assert.equal(floor(-16.99,outer),null)
  close(y(0,14,3),h)
  assert.ok(y(0,14)>7&&y(0,14)<7.5)
  for(const x of fifthSides){
    const p=T5.world(x,18.322),q=T5.world(x,11.469)
    const b=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(Math.hypot(b[0]-q[0],b[1]-q[1]),0)
    close(floor(x,11.469),T5.base+h)
  }
  close(y(27.27,-2.098),22.173)
  assert.ok(y(0,-23)<13.05&&y(0,4)>24)
})

test('教五西端连桥的两段踏步能从高处步道走到侧门，两侧栏板均挡得住行人',()=>{
  const p=(x,v)=>T5.world(...fifthBridge.world(x,v))
  const start=p(0,18.162),end=p(0,.873)
  const next=surface.move(start,end[0]-start[0],end[1]-start[1])
  close(Math.hypot(next[0]-end[0],next[1]-end[1]),0)
  const m=probe(null,[buildings[4]])
  close(surface.floor(...end),T5.base+bridgeDoor)
  assert.ok(bridgeWidth>5.75&&bridgeDoor>9)
  for(const x of [-2.39,0,2.39]){
    const s=p(x,bridgeFoot+.12),f=p(x,bridgeFoot-.1)
    close(surface.floor(...s),T5.base+bridgeBank,.189)
    close(surface.floor(...f),surface.floor(...s),.221)
    const goal=p(x,1.353),walk=surface.move(s,goal[0]-s[0],goal[1]-s[1])
    close(Math.hypot(walk[0]-goal[0],walk[1]-goal[1]),0)
    const edge=p(Math.sign(x||1)*(bridgeWidth/2+.099),3.2)
    close(m.y(...edge),T5.base+bridgeDoor+1.078)
  }
  for(const [a,b,high,low,n] of bridgeStages) {
    for(let i=0;i<(n||1);i++){
      const v=a+(b-a)*(i+.5)/(n||1),q=p(0,v)
      close(m.y(...q,T5.base+bridgeDoor+.47),T5.base+high-(high-low)*i/(n||1))
      close(surface.floor(...q),m.y(...q,T5.base+bridgeDoor+.47),.09)
      for(const s of [-1,1])assert.equal(surface.floor(...p(s*(bridgeWidth/2-.152),v)),null)
    }
  }
})

test('教五雨棚上的铜字随面板倾斜，校训两行的字面垂直',()=>{
  const m=probe(fifthScript)
  const lo=m.z(-2.56,5.73,16),hi=m.z(-2.24,6.2,16)
  close((lo-hi)/.47,.538/1.926)
  close(m.z(-.08,5.952,16),15.524)
  for(const [x,y] of [[-1.76,18.8],[-1.624,21.11]])close(m.z(x,y,11),10.704)
})

test('教五门厅的后柱比前柱靠里，八扇玻璃门各有一根向外挑出的拉手',()=>{
  const m=probe(fifthPortal)
  // Through the two inner pairs the stair is solid, and climbs from
  // behind the doors up to the landing. No infill cuts off the view.
  for(const x of [-.539,.534]){
    close(m.y(x,6.737,3.936),fifthDoor.h+.163)
    close(m.y(x,3.248,3.936),fifthDoor.h+12*.163)
    assert.ok(m.z(x,2.604,12)<5.02)
  }
  for(const s of [-1,1]){
    close(m.z(s*4.521,2.623,16),11.008)
    close(m.z(s*4.951,2.623,16),15.293)
    for(const x of [1.027,3.081]){
      for(const dx of [-.094,.094])close(m.z(s*(x+dx),2.623,16),10.463)
      assert.ok(m.z(s*x,2.623,16)<10.389)
    }
  }
})

test('教五校训墙前没有外机，西端管井和设备间高出东翼，车带与坡道各留通道',()=>{
  const m=buildings[4],measure=probe(null,[m])
  const y=(x,z)=>measure.y(...T5.world(x,z))-T5.base
  const sign=m.labels.find(l=>l.words==='第五教学楼')
  const motto=m.labels.find(l=>l.words==='自强弘毅 求是拓新')
  assert.ok(sign.draw&&motto.draw)
  assert.ok(sign.w<6&&sign.basis[1][2]<-.2)
  close(motto.pos[1]-T5.base,19.789)
  for(let x=-4.59;x<4.6;x+=.137){
    // Clear the raised gilt strokes on the ceramic wall.
    const p=T5.world(x,10.737)
    assert.ok(measure.y(...p,T5.base+22.78)<T5.base+16.34)
  }
  assert.ok(y(-38.478,-5.249)>25.72&&y(38.478,-5.249)<22.6)
  assert.ok(y(-49.617,-.919)>24.71&&y(49.617,-.919)<22.58)
  for(let x=-22;x<=22;x+=.25)assert.ok(Number.isFinite(surface.floor(...T5.world(x,23.499))))
  for(const x of [-6.543,-11.891,-20.91]){
    assert.equal(surface.floor(...T5.world(x,westRamp.outer)),null)
    assert.ok(Number.isFinite(surface.floor(...T5.world(x,21.32))))
  }
})
