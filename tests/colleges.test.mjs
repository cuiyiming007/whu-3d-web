import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { findPlaces, place, places } from '../src/places.ts'
import { boundsOf, inside } from '../src/world/math.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streets } from '../src/world/streets.ts'
import { collegeIds, doors, faculties, blocksEntrance } from '../src/world/collegeSites.ts'
import { collegeGrounds } from '../src/world/collegeGrounds.ts'
import { colleges } from '../src/world/colleges.ts'
import { wanlin } from '../src/world/museum.ts'
import { MUSEUM, museumSteps, museumRun, museumLevel, museumSign, museumEntry, museumRails } from '../src/world/sites.ts'
import { libraryWalk } from '../src/world/trails.ts'

const asset=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(asset('campus.json'))
const relief=new Relief(asset('relief.bin'))
const walk=new WalkingSurface(relief,data)
const material=new MeshBasicMaterial({side:DoubleSide})
const models=new Map([...colleges(data)].map(({id,model})=>[id,model]))
const museum=new Model()
wanlin(museum)
const [shell]=museum.chunks(material,'万林馆')
const plaza=[...collegeGrounds(relief,walk)]
streets(data,relief,walk)

test('院系目录含三个片区，共用楼和老楼能用各自的名称找到',()=>{
  const list=findPlaces('schools','')
  assert.deepEqual(['west','middle','east'].map(key=>list.filter(p=>p.district===key).length),[11,9,6])
  assert.equal(places.length,new Set(places.map(p=>p.id)).size)
  assert.equal(list.length,new Set(list).size)
  assert.equal(list.length,Object.keys(doors).length+1)
  for(const [id,names] of Object.entries({
    biology:['生命科学学院','生科院'], leijun:['机器人学院','数学与统计学院','雷军楼'],
    computer:['计算机学院','人工智能学院','计院','ＡＩ学院'],yugang:['于刚宋晓楼','地球与空间科学技术学院','电信院'],
    chemistry:['聚英楼','化院'],history:['历史学院','振华楼北楼'],philosophy:['哲学院','哲学系'],
    zhenhua:['文学院','中文系'],arts:['老文学院'],lawschool:['法学院','新法学院'],law:['老法学院'],
    physics:['物理科学与技术学院','物院新楼'],advanced:['喻鹏楼','当代楼','国家卓越工程师学院'],journalism:['佩松楼','新传院'],
    durham:['杜伦学院','武汉大学杜伦大学联合学院'],aais:['前沿交叉学科研究院','第 18 栋','叉院'],villas:['十八栋'],
    hongyi:['弘毅学堂','本科生院北楼','文渊楼'],guoxue:['国学院','文理学部六栋'],
    humanities:['政管','政治与公共管理学院','艺术与文化学院'],sociology:['社会学系'],marxism:['马院'],
    banshan:['半山庐','科技与产业学院'],specimen:['标本楼','边海院'],economics:['经管院','亮胜楼'],
    information:['信管院'],languages:['外院'],international:['留学生院'],socialresearch:['爱乐音乐厅']
  })){
    for(const name of names)assert.deepEqual(findPlaces('campus',name).map(p=>p.id),[id],name)
  }
})

test('用同一栋振华楼的三个入口分别进入文、史、哲学科的楼前空间',()=>{
  const ids=['zhenhua','history','philosophy']
  for(const id of ids)assert.equal(doors[id].site,faculties.zhenhua)
  const paths=ids.map(id=>place(id).walk)
  for(let i=0;i<3;i++){
    const [x,z]=paths[i],[a,b]=paths[(i+1)%3]
    assert.ok(Math.hypot(x-a,z-b)>50)
  }
})

test('院楼脚下有地面，沿每个入口的视线能走上台阶，在门窗前止步',()=>{
  assert.equal(plaza.length,Object.keys(doors).length)
  for(const [id,d] of Object.entries(doors)){
    const p=place(id)
    assert.ok(p.district&&p.eye.every(Number.isFinite)&&p.pin.every(Number.isFinite),id)
    assert.deepEqual(p.walk,d.world(d.startX,d.distance))
    const [x,z]=p.walk
    const [a,b]=d.world(0,d.glass+.45)
    assert.notEqual(walk.floor(x,z),null,id)
    const [u,v]=walk.move([x,z],a-x,b-z)
    assert.ok(Math.hypot(u-a,v-b)<.01,id+' approach')
    assert.ok(Math.abs(walk.floor(u,v)-d.site.base-.087-d.rise)<.002,id+' landing')
    assert.equal(walk.floor(...d.world(0,d.glass)),null,id+' door')
    assert.equal(walk.floor(...d.world(0,-2.25)),null,id+' wall')
    for(let j=0;j<=12;j++){
      const t=j/12
      assert.ok(blocksEntrance(x*(1-t)+a*t,z*(1-t)+b*t),id+' sightline')
      const q=d.world(0,d.front-t*d.run)
      assert.ok(relief.meshHeight(...q)-d.site.base<.09,id+' exposed steps')
    }
  }
})

test('院楼均有独立几何体，地图轮廓不重复，外墙、门牌和顶面没有无效坐标',()=>{
  const ids=Object.values(faculties).flatMap(s=>s.blocks)
  assert.equal(collegeIds.size,ids.length)
  assert.equal(data.buildings.filter(([id])=>collegeIds.has(id)).length,ids.length)
  assert.deepEqual([...models.keys()].sort(),Object.keys(faculties).sort())
  for(const [id,model] of models){
    const chunks=model.chunks(material,id)
    assert.ok(chunks.length&&model.labels.length>0,id)
    for(const label of model.labels)assert.ok(label.pos.every(Number.isFinite)&&label.words.length,id)
    for(const {mesh,radius} of chunks){
      assert.ok(radius>0&&Number.isFinite(radius),id)
      const {attributes,index}=mesh.geometry
      for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite),id)
      assert.ok(index.array.every(n=>n<attributes.position.count),id)
      assert.equal(index.count%3,0,id)
    }
  }
})

test('带天井的楼板保留地图中六组十处内院，不用整块屋面封住',()=>{
  const plans=Object.entries(data.courts)
  assert.equal(plans.length,6)
  assert.equal(plans.flatMap(([,holes])=>holes).length,10)
  const area=pts=>Math.abs(pts.reduce((a,[x,z],i)=>{
    const [u,v]=pts[(i+1)%pts.length]
    return a+(x*v-z*u)*.5
  },0))
  for(const [id,holes] of plans){
    assert.ok(collegeIds.has(id))
    const plan=data.buildings.find(([key])=>key===id)[2]
    for(const hole of holes)assert.ok(hole.every(p=>inside(plan,...p)),id)
    const m=new Model()
    m.polygon(plan,5,0xffffff,Skin.paving,holes)
    const [{mesh}]=m.chunks(material,id)
    const {index,attributes}=mesh.geometry
    const p=attributes.position
    let tiled=0
    for(let i=0;i<index.count;i+=3){
      const tri=[0,1,2].map(k=>[p.getX(index.getX(i+k)),p.getZ(index.getX(i+k))])
      const [x,z]=[0,1].map(k=>tri.reduce((s,a)=>s+a[k]/3,0))
      assert.ok(!holes.some(h=>inside(h,x,z)),id)
      tiled+=area(tri)
    }
    assert.ok(Math.abs(tiled-area(plan)+holes.reduce((s,h)=>s+area(h),0))<.045,id)
    // A correctly cut floorplate can still be obscured by a misplaced
    // roof. Cast down through the assembled wings, allowing for the eaves.
    const [name,site]=Object.entries(faculties).find(([,s])=>s.blocks.includes(id))
    const meshes=models.get(name).chunks(material,name).map(c=>c.mesh)
    for(const hole of holes){
      const {l,n,width,depth}=boundsOf(hole)
      let count=0,open=0
      for(let i=0;i<7;i++)for(let j=0;j<7;j++){
        const x=l+width*(i+.5)/7,z=n+depth*(j+.5)/7
        if(!inside(hole,x,z))continue
        count++
        const ray=new Raycaster(new Vector3(x,site.base+58,z),new Vector3(0,-1,0),0,54)
        if(!ray.intersectObjects(meshes).length)open++
      }
      assert.ok(open/count>.51,name+' courtyard: '+open+'/'+count)
    }
  }
})

function intersect(u,v,h,dy){
  const ray=new Raycaster(new Vector3(...MUSEUM.point(u,h,v)),new Vector3(0,dy,0))
  const hit=ray.intersectObject(shell.mesh)[0]
  assert.ok(hit,'missing museum surface')
  return [hit.point.y-MUSEUM.base,shell.mesh.geometry.attributes.surface.getZ(hit.face.a)]
}

test('万林馆悬挑下能走到玻璃门，顶面向内收，展牌、门和侧栏杆有实体边界',()=>{
  const first=intersect(0,-12,4.7,1),last=intersect(1,-18,4.7,1)
  assert.equal(first[1],Skin.metal)
  assert.equal(last[1],Skin.metal)
  assert.ok(first[0]>last[0]+1&&last[0]>museumLevel+5)
  assert.equal(intersect(9,-7,4.7,1)[1],Skin.curtain)
  for(const z of [-9,-13,-16,-18])assert.equal(walk.floor(...MUSEUM.world(0,z)),MUSEUM.base+museumLevel)
  for(const frame of [museumEntry,museumSign])assert.equal(walk.floor(...MUSEUM.world(frame.x,frame.z)),null)
  for(const [[a,b],[c,d]] of museumRails)assert.equal(walk.floor(...MUSEUM.world((a+c)/2,(b+d)/2)),null)
  assert.equal(walk.floor(...MUSEUM.world(0,-30)),null)
  assert.ok(libraryWalk.near(...MUSEUM.world(...museumEntry.world(0,1.2))).distance<7)
  const mounted=museum.labels.filter(label=>label.basis)
  assert.equal(mounted.length,2)
  for(const label of mounted){
    const [x,y]=label.basis.map(p=>new Vector3(...p))
    assert.ok(Math.abs(x.dot(y))<1e-6&&Math.abs(y.y)<.9999)
  }
})

test('万林馆的十九级石阶与脚下高度吻合，两边挡墙留在行走面外',()=>{
  let previous=Infinity
  for(let i=0;i<19;i++){
    const [u,v]=museumSteps.world(1.01,(i+.5)*museumRun/19)
    const [h,skin]=intersect(u,v,6,-1)
    assert.equal(skin,Skin.stone)
    assert.ok(h<previous)
    assert.ok(Math.abs(walk.floor(...MUSEUM.world(u,v))-MUSEUM.base-h)<.09)
    previous=h
  }
  for(const side of [-1,1])assert.equal(walk.floor(...MUSEUM.world(...museumSteps.world(side*15,museumRun*.5))),null)
})
