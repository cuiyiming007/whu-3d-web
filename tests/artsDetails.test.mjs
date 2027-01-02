import test from 'node:test'
import assert from 'node:assert/strict'
import { close, probe } from './measure.mjs'
import { artsFacade } from '../src/world/artsFacade.ts'
import { artsRidge } from '../src/world/artsRidge.ts'
import { hallDoor } from '../src/world/sisterDoor.ts'
import { artsPlan, poetCourt } from '../src/world/lionPlan.ts'

test('老文学院南、东立面各两组三道窄窗，石柱之间的封板外凸，两段玻璃内收',()=>{
  for(const [span,i,c] of [[artsPlan.depth/2,1,15.222],[artsPlan.width/2,0,12.206]]){
    const h=probe(m=>artsFacade(m,span,i))
    for(const s of [-1,1]){
      for(const y of [2.667,5.862]){
        // Merge samples either side of a narrow sash bar into one opening.
        const hits=[]
        for(let j=-54;j<=54;j++){
          const x=c+j*.036
          if(h.z(s*x,y)<.067)hits.push(x)
        }
        assert.equal(hits.filter((x,j)=>!j||x-hits[j-1]>.141).length,3)
        for(const t of [-1,0,1]){
          const x=s*(c+t*1.084)
          close(h.z(x+.087,y),.045,.004)
          close(h.z(x+.098,4.658),.207,.004)
        }
      }
      const u=s*(span-1.233)
      assert.ok(h.z(u,8.414)>h.z(u,6.441)+.12)
      assert.ok(h.z(u,6.441)>.328)
    }
  }
  const [x,z]=artsPlan.frame.local(poetCourt.x,poetCourt.z)
  assert.ok(z< -1.15&&z> -1.68)
  assert.ok(x-artsPlan.width/2>10.8&&x-artsPlan.width/2<11.6)
})

test('文院四隅下部内凹，壁柱两面同收，上部青砖斜切，柱脚有弧形束腰',()=>{
  const a=artsPlan.width/2,b=artsPlan.depth/2
  const h=probe(m=>{
    artsFacade(m,a,0)
    for(const s of [-1,1])m.at(s*a,0,-b,s*Math.PI/2,()=>artsFacade(m,b,s>0?1:3))
  })
  for(const s of [-1,1]){
    const z=(u,y)=>h.z(s*(a+u),y)
    const lower=z(-1,2.078),upper=z(-1,7.611)
    assert.ok(lower>.53&&upper<.386&&lower-upper>.183)
    close(z(.356,2.078),lower-.303,.004)
    close(z(.271,7.611),upper-.303,.004)
    assert.ok(z(-1,.512)>z(-1,.686)&&z(-1,.686)>z(-1,.906))
    assert.ok(z(-1,1.122)-z(-1,.906)>.11)
    close(z(-1.412,9.725),.105,.005)
    close(z(-.33,9.725)-z(-.87,9.725),-.54,.006)
    assert.ok(z(-.419,8.774)>.44)
  }
})

test('文院东廊中间铁栅贴窗，右侧两组从窗台向外折，越过窗楣后收回',()=>{
  const h=probe(m=>artsFacade(m,artsPlan.depth/2,1))
  for(const j of [2,4]){
    const x=1.537*j
    close(h.z(x,9.571),.456,.004)
    close(h.z(x,8.854),.309,.012)
    assert.ok(h.z(x,10.211)<.334)
    assert.ok(h.z(x+.046,9.251)<.237)
  }
  close(h.z(0,9.58),.193,.004)
  assert.ok(h.z(-3.074,9.552)<.182)
})

test('文院南门右窗外层五根护栏，内层细杆，夹着两道横档',()=>{
  const h=probe(m=>artsFacade(m,artsPlan.width/2,0))
  const x=1.556*1.5
  for(let i=-2;i<=2;i++){
    const u=x+i*.759/4
    close(h.z(u,2.591),.1375,.004)
    close(h.z(u+.04,2.49),.1235,.004)
  }
  close(h.z(x+.121,2.598),.089,.004)
  close(h.z(x+.079,2.561),.055,.004)
  close(h.z(x-.19,3.156),.1375,.004)
})

test('文院东门一扇三块凹板，上方九格，门闩向右错开',()=>{
  const h=probe(m=>hallDoor(m,false,true))
  for(const s of [-1,1]){
    const x=s*.394
    for(let i=0;i<3;i++){
      const y=.68+i*.471
      close(h.z(x,y),.201,.005)
      assert.ok(h.z(x+.25,y)>.214)
    }
    close(h.z(x,2.116),.186,.004)
    assert.ok(h.z(x+.154,2.116)>.214)
    assert.ok(h.z(x,2.24)>.214)
  }
  assert.ok(h.z(.217,1.264)>h.z(-.217,1.264)+.058)
})

test('文院正脊角部从卷头向内分三段落低，中央平台高于两侧方形回纹',()=>{
  const w=27.924,h=probe(m=>artsRidge(m,w,0))
  for(const s of [-1,1]){
    const y=u=>h.y(s*(w*.5+.244-u),.211)
    close(y(.381),1.092)
    close(y(1.376),.839)
    close(y(2.047),.745)
    assert.ok(h.y(0,.114)>h.y(s*1.92,.114)+.067)
    assert.ok(h.z(s*(w/2+.244-.134),.76)>.25)
  }
})
