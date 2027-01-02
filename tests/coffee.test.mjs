import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { place, namedView, findPlaces } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { gardenCafe } from '../src/world/coffee.ts'
import { hasModel } from '../src/world/contextPlan.ts'
import { coffee, coffeeId, terrace, porch, courtLevel, edge, landing, corner, first,
  stepCount, returnCount, coffeeStep, door, glassFace } from '../src/world/coffeePlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const {y}=probe(gardenCafe)
const check=(u,v,h)=>{
  const p=coffee.world(u,v)
  close(surface.floor(...p),h)
  close(y(...p,h+.213,-1,.4),h)
}

test('南三区的 Green House 和珞珈广场的温室可分别查找，前者有门斗和屋顶花园',()=>{
  assert.equal(data.buildingInfo[coffeeId].use,'cafe')
  assert.ok(hasModel(coffeeId))
  assert.deepEqual(findPlaces('campus','Green House'),[place('mountain')])
  assert.deepEqual(findPlaces('classic','咖啡屋'),[place('mountain')])
  for(const q of ['greenhouse','教五温室','温室'])
    assert.equal(findPlaces('campus',q)[0],place('greenhouse'))
  const at=(x,z)=>y(...coffee.world(x,z))-courtLevel
  assert.ok(at(door,glassFace)>at(door+.827,glassFace)+.8)
  assert.ok(at(3.25,-2.331)>at(-.317,-2.33)+2.5)
})

test('咖啡屋两段钢梯、门前四级台阶与上层接缝均可按实际踏面往返',()=>{
  for(let j=0;j<4;j++)check(1.887,landing+(j+.54)*(edge-landing)*.25,courtLevel+porch*(3-j)*.25)
  for(const up of [false,true]){
    const n=up?returnCount:stepCount
    for(let k=1;k<=n;k++){
      const a=(k-.47)/n,x=up?corner+(first-corner)*a:first-(first-corner)*a
      check(x,up?.672:1.841,courtLevel+coffeeStep(k,up))
    }
  }
  for(const v of [.76,.123,-.06,-.284,-.814,-1.401,-3.738])check(.897,v,courtLevel+terrace)
  const p=place('mountain'),start=namedView(p,'咖啡屋').start.walk,end=namedView(p,'咖啡屋露台').start.walk
  const way=[start,...[[1.852,1.976],[-3.798,1.976],[-3.798,.684],[.913,.684],[.913,-1.832]]
    .map(a=>coffee.world(...a)),end]
  let pos=start
  for(const goal of [...way.slice(1),...way.reverse().slice(1)]){
    pos=surface.move(pos,goal[0]-pos[0],goal[1]-pos[1])
    close(pos[0],goal[0])
    close(pos[1],goal[1])
  }
  for(const [x,z] of [[-.785,1.234],[-4.443,1.16],[-3.27,-2.43],[2.373,.621]])
    assert.equal(surface.floor(...coffee.world(x,z)),null)
})
