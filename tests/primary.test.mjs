import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Relief } from '../src/world/terrain.ts'
import { contextBlock } from '../src/world/context.ts'
import { blockPlan,buildingModel } from '../src/world/contextPlan.ts'
import { primaryGate,primaryHall,primaryWing,primaryAnnex,secondSchool,arch,threshold,
  court,courtBase,field,front,tread,riser,steps,landing,crossing } from '../src/world/primaryPlan.ts'
import { primaryGround } from '../src/world/primaryGround.ts'
import { nurseryGround } from '../src/world/nurseryGround.ts'
import { roundPier,stairTower } from '../src/world/nurseryTower.ts'
import { nursery,playRoom,northHouse,eastShed,glazedHall,southLodge,garden,base,turret } from '../src/world/nurseryPlan.ts'
import { Model,Skin } from '../src/world/mesh.ts'
import { donghuSchool } from '../src/world/gengzi.ts'
import { entry, schoolhouse } from '../src/world/gengziPlan.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { place,namedView,findPlaces } from '../src/places.ts'
import { probe,close } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const block=id=>blockPlan(data.buildings.find(([k])=>k===id),data,relief)
const hall=block(primaryHall)
const outdoors=probe(m=>primaryGround(m,hall))
const school=probe(m=>contextBlock(m,hall))
const follow=(f,l,n,r,s)=>{
  const [x,z]=f.world(l,n),[u,v]=f.world(r,s)
  const [a,b]=surface.move([x,z],u-x,v-z)
  close(a,u,.005)
  close(b,v,.005)
}

test('一附小的西拱门穿透连廊，后洞与前洞对齐，拱脚和侧墙仍然挡路',()=>{
  for(const u of [-2.49,0,2.49]){
    for(let i=0;i<23;i++){
      const p=arch.world(u,-.067-i*.296)
      close(surface.floor(...p),threshold)
      close(school.y(...p,threshold+1),threshold)
      const top=school.y(...p,threshold+1,1)
      assert.ok(top>threshold+1.912&&top<threshold+3.139)
    }
    follow(arch,u,27,u,-31)
    follow(arch,u,-31,u,27)
  }
  for(const u of [-3.5,-2.88,2.89,3.47])assert.equal(surface.floor(...arch.world(u,-3.5)),null)
  for(const u of [-2,0,2])for(let i=1;i<=steps;i++){
    const p=arch.world(u,landing+tread*(i-.5))
    close(outdoors.y(...p),threshold-i*riser)
    close(surface.floor(...p),threshold-i*riser)
    assert.ok(relief.meshHeight(...p)<threshold-i*riser)
  }
})

test('球场比跑道高，两段台阶可双向走通，篮架位置不可站立',()=>{
  const {x,depth,count,z}=crossing
  for(const u of [-2.01,0,2.01]){
    follow(field,32,z+u,61,z+u)
    follow(field,61,z+u,32,z+u)
    for(let j=1;j<=count;j++){
      const p=field.world(x-depth*(j-.5),z+u)
      close(outdoors.y(...p),surface.floor(...p))
      assert.ok(relief.meshHeight(...p)<outdoors.y(...p))
    }
  }
  for(const s of [-1,1]){
    // Check both the three-point arc and an unpainted patch of blue court.
    close(outdoors.y(...court.world(4.14,s*7.134)),courtBase+.173)
    const p=court.world(3.27,s*7.134)
    close(outdoors.y(...p),courtBase+.128)
    close(surface.floor(...p),outdoors.y(...p))
    assert.equal(surface.floor(...court.world(0,14.768*s)),null)
  }
  assert.equal(outdoors.top(...field.world(-3,16.572)),Skin.track)
  assert.equal(outdoors.top(...field.world(45.81,16.572)),Skin.track)
})

test('八一路校门横竖写校名，石牌竖排字序、两旁踏步与伸缩门的位置相符',()=>{
  const m=new Model()
  contextBlock(m,block(primaryGate))
  const words=m.labels.map(l=>l.words)
  assert.ok(words.includes('武汉大学第一附属小学'))
  assert.ok(words.includes('武汉大学第一附属小学'.split('').join('\n')))
  assert.ok(words.includes('诚　睿　健　乐\n信　智　康　观'))
  for(const u of [-4.81,5.87])for(let i=0;i<6;i++){
    const p=front.world(u,5.18+i*.318)
    close(surface.floor(...p),outdoors.y(...p))
  }
  assert.equal(surface.floor(...front.world(0,4.06)),null)
  assert.equal(surface.floor(...front.world(2.22,6.036)),null)
})

test('东湖中学旧校舍的两扇底层门通向同一处转角，从球场可以双向走通',()=>{
  const f=schoolhouse,{x,z,floor}=entry
  close(f.base,courtBase)
  for(const offset of [-.237,0,.237]){
    const u=x+offset,v=z+offset
    follow(f,u,4.81,u,v)
    follow(f,u,v,21.2,v)
    follow(f,21.2,v,u,v)
    follow(f,u,v,u,4.81)
    close(surface.floor(...f.world(u,v)),f.base+floor)
  }
  for(const p of [[17.51,-.31],[15.31,-3.21],[14.373,-1.5],[17.94,-.536]]){
    assert.equal(surface.floor(...f.world(...p)),null)
  }
  close(surface.floor(...f.world(12.4,8.2)),f.base+.05)
})

test('沿球场仰看红瓦旧校舍，横翼端部有窄窗，校史与现用校舍可分别搜索',()=>{
  const f=schoolhouse,[x,z]=f.local(0,0)
  const hit=probe(m=>m.at(x,-f.base,z,-f.yaw,()=>donghuSchool(m,relief)))
  close(hit.y(17.442,-4.225),7.392)
  assert.equal(hit.top(17.442,-4.225),Skin.pressedTile)
  const end=probe(m=>m.at(0,0,0,-Math.PI/2,()=>m.at(x,-f.base,z,-f.yaw,()=>donghuSchool(m,relief))))
  for(const x of [3.915,4.646]){
    close(end.z(x,2.071,20,4),17.647)
    close(end.z(x,5.017,20,4),17.647)
  }
  close(end.z(7.29,2.071,20,4),17.647)
  for(const x of [2.174,5.221,7.29])close(end.z(x,5.017,20,4),18.01)
  // An open right-angle porch. The window is on the white inner wall.
  close(hit.z(16.24,1.721,1,5),-2.686)
  close(end.z(1.582,1.723,21,8),entry.returnX,.05)
  for(const id of [primaryHall,primaryGate,primaryWing,primaryAnnex,secondSchool]){
    assert.equal(buildingModel(id),'detailed')
    assert.equal(block(id).floors,id===primaryAnnex?2:4)
  }
  for(const [name,slug] of [['武大一附小','primary'],['一附小内院','yard'],['一附小校门','schoolgate'],['二附小','second']]){
    const p=place(slug==='second'?'guiyuan':'gengzi')
    assert.deepEqual(findPlaces('campus',name),[p])
    const part=namedView(p,name)
    assert.equal(part.slug,slug)
    assert.ok(Number.isFinite(surface.floor(...part.start.walk)))
  }
  assert.equal(namedView(place('gengzi'),'东湖中学旧校舍'),undefined)
})

test('一分园三层圆窗都开到走廊，锥顶在转角上，圆塔和折廊不穿墙',()=>{
  const school=block(nursery),p=school.pitch
  const detail=namedView(place('lida'),'武大幼儿园')
  assert.equal(detail.slug,'nursery')
  assert.ok(Number.isFinite(surface.floor(...detail.start.walk)))
  close(school.y,base)
  const pier=probe(m=>roundPier(m,p,3.1))
  const f=turret.angle,r=turret.r
  const x=-Math.cos(f)*turret.x+Math.sin(f)*turret.z,z=-Math.sin(f)*turret.x-Math.cos(f)*turret.z
  const tower=probe(m=>m.at(x,0,z,-f,()=>stairTower(m,p)))
  for(let j=0;j<3;j++){
    const y=p*(j+.522)
    assert.equal(pier.z(0,y,.7,.98),undefined)
    close(pier.z(.07,y+1.271,.7),0)
    close(pier.z(1.244,y,.7),0)
    assert.equal(tower.z(0,y,r+.443,.941),undefined)
    close(tower.z(0,y+1.336,r+.538),r,.026)
    assert.ok(tower.z(1.444,y,r+.554)>r-.668)
  }
  assert.ok(tower.y(0,0)>3*p+4)
  for(const [id,n]of [[nursery,3],[playRoom,2],[northHouse,2],[eastShed,1],[glazedHall,1],[southLodge,1]]){
    assert.equal(buildingModel(id),'detailed')
    assert.equal(block(id).floors,n)
  }
  for(const at of [[turret.x,turret.z],[-19.451,-10.243],[-12.433,-5.771]])
    assert.equal(surface.floor(...garden.world(...at)),null)
  follow(garden,27,-24,-13,-24)
  follow(garden,-11,-27,-11,-8)
  const ground=probe(m=>nurseryGround(m,school))
  for(const [u,v,dy] of [[-14,-9,.149],[13,-21,.166],[13,-26,.187]]){
    const xy=garden.world(u,v)
    close(ground.y(...xy),relief.meshHeight(...xy)+dy,.006)
  }
})

test('一分园西边的弧顶只跨过折角楼的长边，短翼低一截，空地不重复建棚',()=>{
  const b=block(glazedHall),s=b.frame.c<0?-1:1
  const at=(x,z)=>b.frame.world(s*x,s*z)
  const hall=probe(m=>contextBlock(m,b)),yard=probe(m=>nurseryGround(m,block(nursery)))
  const mid=at(1,-1.712),wing=at(7,5),empty=at(-5,4)
  assert.equal(hall.top(...mid),Skin.skylight)
  assert.equal(hall.top(...wing),Skin.sheet)
  close(hall.y(...mid)-b.h,1.485)
  assert.ok(hall.y(...mid)>hall.y(...at(.5,-5))+.35)
  assert.ok(hall.y(...mid)>hall.y(...wing)+.81)
  assert.ok(!hall.y(...empty)&&surface.floor(...empty)!==null)
  for(const pt of [mid,wing]){
    assert.equal(surface.floor(...pt),null)
    assert.ok((yard.y(...pt)??0)<relief.meshHeight(...pt)+.17)
  }
})
