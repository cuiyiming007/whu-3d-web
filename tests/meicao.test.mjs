import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { meiyuanCourts } from '../src/world/meiCourts.ts'
import { COURTS, meiCourts, lanes, enclosure, gates } from '../src/world/meiCourtsPlan.ts'
import { Skin } from '../src/world/mesh.ts'
import { meicao } from '../src/world/meicao.ts'
import { MEI, mainBank, eastBank, stairEast, exitEnd, booth, boothFloor, rows, run, tier,
  paving, meiBase, meiStage, stageWidthAt, stageRise, stageFoot, exitPass, rear, upperLanding,
  frontRows, upper, midway } from '../src/world/meicaoPlan.ts'
import { probe, close } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const mesh=probe(meicao)
const top=(x,z,h=40)=>mesh.y(...MEI.world(x,z),h+meiBase)-meiBase
const floor=(x,z)=>surface.floor(...MEI.world(x,z))
const walk=(a,b)=>{
  const p=MEI.world(...a),q=MEI.world(...b)
  assert.ok(Number.isFinite(surface.floor(...p)),String(a))
  assert.ok(Number.isFinite(surface.floor(...q)),String(b))
  const [x,z]=surface.move(p,q[0]-p[0],q[1]-p[1])
  close(Math.hypot(x-q[0],z-q[1]),0)
}

test('梅操台口敞开，六级石阶从方砖地一直走到舞台，天幕和侧墙不穿透',()=>{
  const s=meiStage
  assert.equal(s.steps,6)
  for(let i=0;i<s.steps;i++){
    const v=s.edge+(i+.5)*s.run,y=s.top-stageRise*i
    close(top(.084,v,y+.253),y)
    close(floor(.084,v),y+meiBase)
    for(const sign of [-1,1]){
      const u=stageWidthAt(v)
      close(floor(sign*(u-.34),v),y+meiBase)
      assert.equal(floor(sign*(u-.18),v),null)
      close(top(sign*(u-.34),v,y+.242),y)
    }
  }
  close(top(2,7.3,4),s.top)
  close(floor(0,3.361),meiBase+s.top)
  assert.equal(floor(15.54,7.373),null)
  assert.equal(floor(0,s.back+1.699),null)
  assert.equal(floor(8.932,s.curtain+.239),null)
  assert.equal(floor(-4.547,s.back+.527),null)
  close(top(2.884,-3.474,s.top+.6),s.top)
  walk([0,stageFoot+6],[0,s.back+2.435])
  walk([0,s.back+2.435],[0,stageFoot+6])
  assert.ok(top(0,6.22)>18.6)
  assert.ok(top(0,7.04)<13.6)
  close(top(3.78,35.5),paving)
})

test('折角看台的两片走道都有逐级踏步，长凳之间的横向通道接到放映室',()=>{
  assert.equal(frontRows,10)
  assert.equal(rows,23)
  for(const [bank,u] of [[eastBank,stairEast],[mainBank,booth.u-5.626],[mainBank,booth.u+5.697]]){
    const p=v=>bank.world(u,v)
    for(let i=0;i<rows;i++){
      const {v,y}=tier(i),q=p(v+run*.436)
      close(top(...q,y+.74),y)
      close(floor(...q),y+meiBase)
      assert.ok(relief.meshHeight(...MEI.world(...q))<y+meiBase)
    }
    walk(p(-3.351),p(rear-.729))
    walk(p(rear-.729),p(-3.351))
  }
  const path=u=>mainBank.world(u,(upper+midway)/2)
  walk(path(booth.u-6),path(booth.u+6))
  close(top(...path(booth.u),boothFloor+1),boothFloor)
  const front=tier(frontRows-1)
  assert.equal(floor(...mainBank.world(booth.u,front.v+.605*run)),null)
  assert.equal(floor(...mainBank.world(booth.u,booth.v+1)),null)
  assert.ok(top(...mainBank.world(booth.u,booth.v-.59))>boothFloor+6.8)
})

test('看台的东侧出口有缓冲平台，可沿同一路线上下山',()=>{
  const p=v=>eastBank.world(stairEast,v)
  close(top(...p(rear+1.673)),upperLanding)
  for(let i=0;i<exitPass.steps;i++){
    const q=p(exitPass.edge+(i+.5)*exitPass.run)
    const y=upperLanding-i*exitPass.rise
    close(top(...q),y)
    close(floor(...q),y+meiBase)
  }
  walk(p(-4.74),p(exitEnd+4))
  walk(p(exitEnd+4),p(-4.74))
})

const fields=probe(m=>meiyuanCourts(m,data))

test('梅园篮球场和排球场水平，四组对篮朝内，最南一张球网转过直角',()=>{
  const plans=meiCourts(data)
  assert.equal(plans.filter(p=>p.basket).length,4)
  assert.equal(plans.filter(p=>!p.basket).length,5)
  assert.equal(plans.filter(p=>p.across).length,1)
  for(const {x,z,across,basket,base} of plans){
    const p=(u,v)=>across?COURTS.world(x+v,z-u):COURTS.world(x+u,z+v)
    for(const u of [-3.6,3.6])for(const v of [-6.46,6.46]){
      const q=p(u,v)
      close(fields.y(...q,base+1),base+.128)
      close(surface.floor(...q),base+.127)
      assert.equal(fields.top(...q,base+1),Skin.court)
      assert.ok(relief.meshHeight(...q)<=base+.069)
    }
    if(basket)for(const s of [-1,1]){
      assert.equal(surface.floor(...p(0,14.768*s)),null)
      close(fields.y(...p(0,12.8*s)),base+4.101)
      // An open rim with a clear centre, not a solid plate.
      assert.ok(fields.y(...p(0,12.425*s))<base+.23)
      assert.ok(fields.y(...p(.224,12.425*s))>base+3.15)
    }else{
      close(fields.y(...p(2.703,0)),base+2.566)
      assert.equal(surface.floor(...p(2.703,0)),null)
    }
  }
})

test('球场间车道横向平整，接坡、路口和围栏开口可双向通过',()=>{
  for(const {l,r,n,n2,s,s2,y,y2} of lanes){
    for(const t of [.08,.28,.53,.86])for(const u of [.125,.875]){
      const h=y+(y2-y)*t
      const v=(n+(n2-n)*t)*(1-u)+(s+(s2-s)*t)*u
      const point=COURTS.world(l+(r-l)*t,v)
      close(surface.floor(...point),h)
      close(fields.y(...point,h+.5),h)
      assert.ok(h-relief.meshHeight(...point)>.034)
    }
  }
  for(const way of [
    [[-2,34.94],[0,33.245],[18.688,17.346],[21,17.12],[21,-50.8]],
    [[21,17.12],[39.646,16.868],[43.537,16.661],[43.426,11.9]],
    [enclosure.world(gates[0],-27.86),enclosure.world(gates[0],-20.201)]
  ]){
    let p=COURTS.world(...way[0])
    for(const step of [...way,...way.reverse()]){
      const q=COURTS.world(...step)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(p[0]-q[0],p[1]-q[1]),0)
    }
  }
})
