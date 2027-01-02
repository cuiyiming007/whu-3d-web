import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { close, probe } from './measure.mjs'
import { ADMIN, ADMIN_BASE, Relief } from '../src/world/terrain.ts'
import { campusRoads, streetAt, streets } from '../src/world/streets.ts'
import { streetPlan } from '../src/world/streetPlan.ts'
import { streetLife } from '../src/world/grounds.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { clearTrunks } from '../src/world/trees.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { doors } from '../src/world/collegeSites.ts'
import { banshanCourt } from '../src/world/banshanGround.ts'
import { kunpengSquare } from '../src/world/kunpeng.ts'
import { stands } from '../src/world/fieldPlan.ts'
import { T3 } from '../src/world/sites.ts'
import { wingSteps } from '../src/world/thirdPlan.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const routes=campusRoads(data)
const pavement=[...streets(data,relief,surface)]
kunpengSquare(new Model(),data,relief,surface)
streetLife(relief,surface)
function road(name,x,z) {
  const r=routes.filter(t=>t.name===name).sort((a,b)=>a.near(x,z).distance-b.near(x,z).distance)[0]
  assert.ok(r&&r.near(x,z).distance<6,name)
  return r
}

test('半山庐花箱后车道平行于门面，白边、植草砖和校友之家支路相接',()=>{
  const door=doors.banshan
  const mapped=(x,z)=>streetPlan(data.roads.find(([,p])=>p[0][0]===x&&p[0][1]===z)[1])
  const road=mapped(118.3,531.6),lane=mapped(152,539.3)
  assert.ok(road.some(([x,z])=>x===lane[0][0]&&z===lane[0][1]))
  const walk=new WalkingSurface(relief,data)
  const court=new Model()
  banshanCourt(court,relief,walk)
  const plot=probe(null,[court,...pavement])
  const skin=(u,v)=>plot.top(...door.world(u,v),61)
  for(const u of [-12.01,-4.12,.14,5.1,12.32]){
    assert.equal(skin(u,5.107),Skin.flagstone)
    assert.equal(skin(u,7.119),Skin.plain)
    assert.equal(skin(u,9.231),Skin.road)
    assert.equal(skin(u,11.011),Skin.plain)
    assert.equal(skin(u,12.11),Skin.grassPaver)
    assert.equal(skin(u,6.34)===Skin.road,false)
  }
  assert.equal(skin(20.461,4.101),Skin.road)
  for(let u=-14;u<21;u+=.14){
    const p=door.world(u,8.811)
    const y=walk.floor(...p)
    assert.ok(Number.isFinite(y))
    close(plot.y(...p,61),y,.156)
  }
})

test('樱园北路绕开东北实验楼的台阶，标本楼支路从同一弯道起步',()=>{
  const door=doors.durham
  const lane=streetPlan(data.roads.find(([,line])=>line[0][0]===291.3&&line[0][1]===17.9)[1])
  const curve=road('樱园北路',...lane[0])
  close(curve.near(...lane[0]).distance,0)
  const {s}=curve.near(door.x,door.z)
  for(const edge of [-1,1]){
    const step=door.world(edge*door.width*.5,door.front)
    assert.ok(curve.near(...step).distance>curve.width/2+.3)
  }
  for(const a of [-2.582,0,2.582]){
    let prev
    for(let t=s-24;t<s+29;t+=.25){
      const p=curve.point(t,a),h=surface.floor(...p)
      assert.notEqual(h,null)
      if(prev!==undefined)assert.ok(Math.abs(prev-h)<.075)
      prev=h
    }
  }
  const start=door.world(0,7.77),end=door.world(0,door.glass+.596)
  const arrived=surface.move(start,end[0]-start[0],end[1]-start[1])
  close(surface.floor(...arrived),door.base+door.rise+.087)
})

test('同起点的松园支路各自到达原路口，坡道与地图共用线形',()=>{
  for(const [u,v,x,z] of [[-195.2,-345.2,-207.1,-242.7],[319.1,-251.9,408.5,-239.7]]){
    const p=data.roads.find(([,line])=>line.length===2&&line[0][0]===u&&line[0][1]===v&&line[1][0]===x)?.[1]
    assert.deepEqual(streetPlan(p),[[u,v],[x,z]])
  }
  for(const [i,[id,name]] of data.avenues.entries()){
    const [,raw]=data.roads[id],p=streetPlan(raw)
    if(p===raw)continue
    assert.deepEqual(routes[i].pts,p)
    const length=line=>line.slice(1).reduce((d,[x,z],k)=>d+Math.hypot(x-line[k][0],z-line[k][1]),0)
    assert.ok(Math.abs(length(raw)-length(p))<6,name)
  }
  for(const [name,x,z] of [['梅园二路',178.961,437.946],['樱园西路',-197.931,-35.172],
    ['桂园路',-209.944,123.716],['环山南路',-34.34,709.428],['桂子路',-301.164,-2.17]]){
    assert.equal(streetAt(data,x,z),name)
  }
})

test('路边建筑、台阶、花坛和灯杆不截断双向人行道',()=>{
  for(const [name,x,z,a,b] of [
    ['桂园路',-210,124,12,58],['文体路',136,284,0,76],['樱园西路',-192,-34,94,192],
    ['梅园二路',179,438,61,94],['环山南路',-32,711,56,109],['梅园路',-24,349,43,119],
    ['桂子路',-301,-2,28,113],['桂园路',-352,22,186,248],
  ]){
    const r=road(name,x,z)
    for(const side of [-1,1])for(const direction of [-1,1]){
      const path=s=>r.point(s,side*(r.halfAt(s)+.59))
      const start=direction<0?b:a
      let p=path(start)
      assert.notEqual(surface.floor(...p),null)
      for(let s=start;direction<0?s>a:s<b;s+=.39*direction){
        const q=path(s)
        const actual=surface.move(p,q[0]-p[0],q[1]-p[1])
        assert.ok(Math.hypot(actual[0]-q[0],actual[1]-q[1])<.001,name+' '+s)
        p=q
      }
    }
  }
})

test('广场与宋卿体育馆间随弯道收窄，两侧铺装连续，过街点留在题名墙前',()=>{
  const r=road('桂园路',-210,124)
  const measure=probe(null,pavement)
  assert.ok(r.halfAt(31.63)<2.21&&r.halfAt(31.63)>2)
  close(r.halfAt(62),3.77)
  for(const s of [25.185,29.396,31.662,33.17,35.401,38.007]){
    for(const k of [-1,0,1]){
      const p=r.point(s,k*(r.halfAt(s)+.568))
      const y=relief.meshHeight(...p)
      const h=measure.y(...p,y+.25,-1,.25)
      assert.ok(h>y+.063&&h<y+.19,s+' '+k)
    }
  }
  const crossing=r.near(-215.8,116.8).s
  assert.ok(r.crossings.some(s=>Math.abs(s-crossing)<.03))
  for(let v=-3.5;v<=3.5;v+=.1)assert.notEqual(surface.floor(...r.point(crossing,v)),null)
})

test('文体路从平台顺坡走到操场，转角不跳高，土坡不埋看台和教三栏杆',()=>{
  const r=road('文体路',136,284)
  for(const v of [-4.392,0,4.392]){
    let y=surface.floor(...r.point(0,v))
    close(y,ADMIN_BASE,.148)
    for(let s=.182;s<=63;s+=.182){
      const p=r.point(s,v),h=surface.floor(...p)
      assert.ok(Number.isFinite(h)&&Math.abs(h-y)<.21,s+' '+v)
      close(h,relief.meshHeight(...p),.19)
      y=h
    }
  }
  for(const {points,outer} of stands)for(let j=0;j<points.length;j++){
    for(const [p,h] of [[points[j],18.42],[outer[j],19.56]])
      assert.ok(relief.meshHeight(...ADMIN.world(...p))<h)
  }
  for(let v=8.15;v<=23.78;v+=.233)
    assert.ok(relief.meshHeight(...T3.world(45.246,v))<T3.base+wingSteps.level-.7)
})

test('老斋舍西面的樱花保留在坡脚，弯道两侧的树干不占车道',()=>{
  const r=road('樱园西路',-101,80)
  const trees=[[-108.5,80.9],[-102.1,80.5],[-94.5,80.4],[-88,78.9]]
    .map(([x,z])=>({x,y:22.8,z,h:7,w:8,kind:'cherry'}))
  const replanted=clearTrunks(trees,routes,surface,relief)
  assert.equal(replanted.length,4)
  for(const {x,y,z} of replanted){
    assert.ok(z>73.36&&z<78.66)
    assert.ok(r.near(x,z).distance>r.width/2+1.59)
    close(y+.27,surface.floor(x,z))
  }
})

test('路灯沿同一侧路缘避开农行和第五连锁店，步行障碍跟着灯杆移动',()=>{
  for(const [name,at,offset,shift] of [
    ['梅园二路',254,-4.736,7.103],['珞珈山路',324,5.836,-6.654],
  ]){
    const r=routes.find(path=>path.name===name&&path.length>400)
    const clear=r.strip(at,offset),lamp=r.strip(at+shift,offset)
    assert.ok(Number.isFinite(surface.floor(...clear)))
    assert.equal(surface.floor(...lamp),null)
    for(const sign of [-1,1])assert.ok(Number.isFinite(surface.floor(...r.strip(at+shift+.647*sign,offset))))
  }
})
