import test from 'node:test'
import { probe } from './measure.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { findPlaces, place, places } from '../src/places.ts'
import { boundsOf, inside } from '../src/world/math.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { Relief, SCIENCE } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { streets } from '../src/world/streets.ts'
import { collegeIds, doors, faculties, blocksEntrance } from '../src/world/collegeSites.ts'
import { collegeGrounds } from '../src/world/collegeGrounds.ts'
import { colleges } from '../src/world/colleges.ts'
import { domeOffset } from '../src/world/scienceTerrace.ts'
import { lakeWindow } from '../src/world/museumWindow.ts'
import { cladding, underside } from '../src/world/museumPlan.ts'
import { wanlin } from '../src/world/museum.ts'
import { MUSEUM, museumSteps, museumRun, museumLevel, museumSign, museumEntry, museumRails, museumPits } from '../src/world/sites.ts'
import { lakeWalk, libraryWalk } from '../src/world/trails.ts'
import { leftRail, museumBands, rightRim, stairCount, stairFloor } from '../src/world/museumStairPlan.ts'

const asset=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(asset('campus.json'))
const relief=new Relief(asset('relief.bin'))
const walk=new WalkingSurface(relief,data)
const material=new MeshBasicMaterial({side:DoubleSide})
const models=new Map([...colleges(data)].map(({id,model})=>[id,model]))
const museum=new Model('deferred')
wanlin(museum)
const [shell,trim]=museum.chunks(material,'万林馆',920,162,true)
const initialLabels=museum.labels.length
trim.load()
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
    information:['信管院','国家保密学院'],languages:['外院'],international:['留学生院','枫园教学楼','国际教育学院'],socialresearch:['爱平音乐厅','月湖','人文社会科学研究院']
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
    const [a,b]=d.world(d.doorX,d.glass+.45)
    assert.notEqual(walk.floor(x,z),null,id)
    const [u,v]=walk.move([x,z],a-x,b-z)
    assert.ok(Math.hypot(u-a,v-b)<.01,id+' approach')
    assert.ok(Math.abs(walk.floor(u,v)-d.base-.087-d.rise)<.002,id+' landing')
    assert.equal(walk.floor(...d.world(d.doorX,d.glass)),null,id+' door')
    assert.equal(walk.floor(...d.world(d.doorX,Math.min(-2.25,d.glass-1))),null,id+' wall')
    for(let j=0;j<=12;j++){
      const t=j/12
      assert.ok(blocksEntrance(x*(1-t)+a*t,z*(1-t)+b*t),id+' sightline')
      const q=d.world(d.doorX,d.front-t*d.run)
      assert.ok(relief.meshHeight(...q)-d.base<.09,id+' exposed steps')
    }
  }
})

test('实验楼东墙到标本楼之间的车道连通，路边地面没有凸入墙脚的陡坎',()=>{
  const p=(x,z)=>SCIENCE.world(x,z+domeOffset)
  for(const x of [63.8,65.3,67.6,69.62]){
    let prev
    for(let z=-37;z<35;z+=.25){
      const q=p(x,z),h=walk.floor(...q)
      assert.notEqual(h,null)
      assert.ok(Math.abs(h-relief.meshHeight(...q))<.079)
      if(prev!==undefined)assert.ok(h<=prev+.009&&prev-h<.069)
      if(z>=-10&&z<=2)assert.ok(Math.abs(h-doors.specimen.base)<.052)
      prev=h
    }
  }
  const a=p(67.6,-37),b=p(67.6,34)
  const end=walk.move(a,b[0]-a[0],b[1]-a[1])
  assert.ok(Math.hypot(end[0]-b[0],end[1]-b[1])<.01)
})

test('边海院五级石阶前有沥青车道，西侧铺石，能从湖滨路转进门廊',()=>{
  const d=doors.specimen,p=(u,v)=>d.world(u,v)
  const h=probe(null,[plaza[Object.keys(doors).indexOf('specimen')]])
  for(const v of [d.front+.023,8,15,22,27,31,37,41.7]){
    assert.equal(h.top(...p(1.61,v)),Skin.road)
  }
  assert.equal(h.top(...p(-11.627,10.625)),Skin.paving)
  // The approach falls towards the avenue and is nearly level across
  // the lane. The original grid introduced a diagonal ridge near the fork.
  let previous=d.base
  for(let v=8;v<=36;v++){
    const altitude=relief.meshHeight(...p(0,v))
    assert.ok(altitude<=previous+.004&&previous-altitude<.226)
    assert.ok(Math.abs(relief.meshHeight(...p(-3,v))-relief.meshHeight(...p(3,v)))<.324)
    previous=altitude
  }
  let start=p(14.73,23.572)
  for(const end of [p(7.368,22.14),p(1.58,19.113),p(.19,d.front+.19),p(.19,d.glass+.471)]){
    assert.notEqual(walk.floor(...start),null)
    start=walk.move(start,end[0]-start[0],end[1]-start[1])
    assert.ok(Math.hypot(start[0]-end[0],start[1]-end[1])<.01)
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
      const n=attributes.normal.array
      for(let i=0;i<n.length;i+=3)
        if(!n[i]&&!n[i+1]&&!n[i+2])assert.fail(id+' 顶点缺少法向 '+i/3)
    }
  }
})

test('带天井的楼板保留地图中六组十处内院，不用整块屋面封住',()=>{
  const plans=Object.entries(data.courts).filter(([id])=>collegeIds.has(id))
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
  const first=intersect(0,-10,4.7,1),last=intersect(0,-14,4.7,1)
  assert.equal(first[1],Skin.hammered)
  assert.equal(last[1],Skin.hammered)
  assert.ok(first[0]>last[0]+1&&last[0]>museumLevel+5)
  const [lintel,metal]=intersect(1,-18,4.7,1)
  assert.equal(metal,Skin.metal)
  assert.ok(Math.abs(lintel-museumLevel-2.98)<.01)
  assert.equal(intersect(7,-5,4.7,1)[1],Skin.curtain)
  for(const z of [-9,-13,-16,-18])assert.equal(walk.floor(...MUSEUM.world(0,z)),MUSEUM.base+museumLevel)
  for(const frame of [museumEntry,museumSign])assert.equal(walk.floor(...MUSEUM.world(frame.x,frame.z)),null)
  for(const [[a,b],[c,d]] of museumRails)assert.equal(walk.floor(...MUSEUM.world((a+c)/2,(b+d)/2)),null)
  assert.equal(walk.floor(...MUSEUM.world(0,-30)),null)
  // These are outside the footprint at ground level but beneath the
  // inclined surface at eye level. The open portions remain walkable.
  for(const [x,z,dz=-1.45] of [[12.15,-31.1,0],[15.5,-36.2],[30.1,-59.4],[26.4,-70.4],[3.3,-74.4]]){
    assert.equal(walk.floor(...MUSEUM.world(x,z)),null)
    assert.equal(walk.floor(...MUSEUM.world(x+1.53,z+dz)),MUSEUM.base+museumLevel)
  }
  // The lower bevel cuts back the south foot. The old extrapolated
  // walls incorrectly sealed this part of the paved perimeter.
  const [clear,finish]=intersect(3.3,-75.9,4.7,1)
  assert.equal(finish,Skin.hammered)
  assert.ok(clear-museumLevel>2.55&&clear-museumLevel<2.72)
  assert.equal(walk.floor(...MUSEUM.world(3.3,-75.9)),MUSEUM.base+museumLevel)
  assert.ok(libraryWalk.near(...MUSEUM.world(...museumEntry.world(0,1.2))).distance<4.75)
  assert.equal(museum.labels.length,initialLabels,'铭文应在细部加载前注册')
  const mounted=museum.labels.filter(label=>label.basis)
  assert.equal(mounted.length,5)
  assert.ok(mounted.find(label=>label.words==='万林馆\n草坡刻石')?.draw)
  for(const name of ['万林艺术博物馆','Wanlin Art Museum']){
    const pair=mounted.filter(label=>label.words===name)
    assert.equal(pair.length,2)
    const [east,west]=pair.map(({basis})=>new Vector3(...basis[0]).cross(new Vector3(...basis[1])))
    assert.ok(east.dot(west)<-.739)
  }
  for(const label of mounted){
    const [x,y]=label.basis.map(p=>new Vector3(...p))
    assert.ok(Math.abs(x.dot(y))<1e-6&&Math.abs(y.y)<.9999)
  }
})

test('万林馆八面外墙和折底各自共面，临湖斜窗由上端十六格收至下端十五格',()=>{
  for(const panel of [...cladding,...underside]){
    const [o,b,...points]=panel.map(p=>new Vector3(...p))
    const n=b.sub(o).cross(points.at(-1).clone().sub(o)).normalize()
    assert.ok(n.length()>.999)
    for(const c of points)assert.ok(Math.abs(n.dot(c.sub(o)))<.004)
  }
  const wall=new Model()
  lakeWindow(wall)
  const [{mesh}]=wall.chunks(material,'临湖玻璃')
  const [a,b,c,d]=cladding[0].map(p=>new Vector3(...p))
  const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
  // Count runs of visible glass along two sections normal to the wall.
  function windows(t){
    const left=a.clone().lerp(d,t),right=b.clone().lerp(c,t)
    let count=0,glass=false,ajar=0
    const ray=new Raycaster(new Vector3(),n.clone().negate())
    for(let i=0;i<=630;i++){
      ray.ray.origin.copy(left).lerp(right,i/630).addScaledVector(n,1)
      const [hit]=ray.intersectObject(mesh)
      const pane=!!hit&&mesh.geometry.attributes.surface.getZ(hit.face.a)===Skin.curtain
      if(pane&&!glass){
        count++
        if(hit.distance<1.21)ajar++
      }
      glass=pane
    }
    return {count,ajar}
  }
  assert.deepEqual(windows(.18),{count:15,ajar:0})
  assert.deepEqual(windows(.77),{count:16,ajar:6})
})

test('万林馆凹入的四扇玻璃门与上方四块外倾的亮窗各自可见',()=>{
  function pane(x,h){
    const sample=z=>{
      const [u,v]=museumEntry.world(x,z)
      return new Vector3(...MUSEUM.point(u,museumLevel+h,v))
    }
    const from=sample(3),ray=new Raycaster(from,sample(0).sub(from).normalize())
    const hit=ray.intersectObject(shell.mesh)[0]
    assert.equal(shell.mesh.geometry.attributes.surface.getZ(hit.face.a),Skin.curtain)
    return 3-hit.distance
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    assert.ok(Math.abs(pane(.97*i,1.81)+.221)<.005)
    assert.ok(Math.abs(pane(.97*i,3.65)-1.505)<.013)
  }
})

test('万林馆到总馆的引导路线从门前折返，沿途留出行走余量',()=>{
  for(let s=0;s<libraryWalk.length;s+=.05){
    const [x,z]=libraryWalk.point(s)
    for(const delta of [0,.35,-.35]){
      assert.notEqual(walk.floor(x+delta,z),null,'blocked at '+s)
      assert.notEqual(walk.floor(x,z+delta),null,'blocked at '+s)
    }
  }
})

test('万林馆右侧二十六级石阶逐级降低，栏杆、收边和刻石均有实体边界',()=>{
  assert.equal(stairCount,26)
  let previous=Infinity
  for(let i=0;i<26;i++){
    const [u,v]=museumSteps.world(28.76-.383*i,(i+.5)*museumRun/26)
    const [h,skin]=intersect(u,v,6,-1)
    assert.equal(skin,Skin.granite)
    assert.ok(h<previous)
    assert.ok(Math.abs(walk.floor(...MUSEUM.world(u,v))-MUSEUM.base-h)<.075)
    previous=h
  }
  for(const edge of [leftRail,rightRim])for(const [i,p] of edge.slice(1).entries()){
    const [a,,b]=edge[i]
    assert.equal(walk.floor(...MUSEUM.world(...museumSteps.world((p[0]+a)/2,(p[2]+b)/2))),null)
  }
  assert.equal(walk.floor(...MUSEUM.world(37.995,6.69)),null)
  assert.ok(intersect(37.84,5.4,5,-1)[0]>2.89)
})

test('万林馆的两段斜坡通过横向平台接通，坡面与步行高度重合',()=>{
  for(const [x,z,r] of museumPits) {
    assert.equal(walk.floor(...MUSEUM.world(x,z)),null)
    assert.equal(walk.floor(...MUSEUM.world(x-r,z)),null)
    assert.equal(walk.floor(...MUSEUM.world(x-r-.91,z)),MUSEUM.base+museumLevel)
  }
  const check=(x,z)=>{
    const p=museumSteps.world(x,z)
    const [h,skin]=intersect(...p,5,-1)
    assert.equal(skin,Skin.longPaver)
    assert.ok(Math.abs(h+MUSEUM.base-walk.floor(...MUSEUM.world(...p)))<.001)
  }
  for(const {back,front} of museumBands){
    for(const t of [.23,.78])for(const s of [.27,.73]){
      const coord=k=>(back[1][k]*(1-s)+back[2][k]*s)*(1-t)+(front[1][k]*(1-s)+front[2][k]*s)*t
      check(coord(0),coord(2))
    }
  }
  for(let u=0;u<=10.5;u+=.45)check(u,8.012)
  let prev
  for(let s=0;s<46;s+=.04){
    const [x,z]=libraryWalk.point(s)
    const level=walk.floor(x,z)
    if(prev)assert.ok(Math.abs(prev-level)<.028)
    prev=level
  }
  for(let s=lakeWalk.length-41;s<lakeWalk.length;s+=.08){
    const [x,z]=lakeWalk.point(s)
    assert.notEqual(walk.floor(x,z),null)
  }
  assert.equal(stairFloor(4,0),museumLevel)
})

test('万林馆折面在西南端下沉，露台与高起的咖啡厅分开',()=>{
  const readings=[[11,-7],[19,-40],[34.17,-71.7],[-12.41,-79.62]].map(p=>intersect(...p,36,-1)[0])
  assert.ok(Math.abs(readings[0]-20.947)<.04&&readings[1]<20.9&&readings[2]<14.8&&readings[3]>26.5)
  assert.ok(intersect(1,-54,35,-1)[1]===Skin.decking)
})

test('万林馆四扇天窗分居斜脊两侧，咖啡厅前的金属折面下凹',()=>{
  // Aim just off each mullion. Check both the glazing and the continuous
  // roof skin immediately underneath, including the hidden east facet.
  for(const [u,v,y] of [[-17.331,-68.146,25.16],[-15.551,-48.289,22.4],
    [-12.304,-54.308,22.676],[17.194,-68.516,17.64]]){
    const x=u+.192,z=v+.123
    const [top,type]=intersect(x,z,42,-1)
    assert.equal(type,Skin.skylight)
    assert.ok(Math.abs(top-y)<.085)
    const [metal,skin]=intersect(x,z,top-.007,-1)
    assert.equal(skin,Skin.metal)
    assert.ok(top-metal>.046&&top-metal<.12)
  }
  const [edge,finish]=intersect(5.192,-52.407,38,-1)
  assert.equal(finish,Skin.metal)
  assert.ok(Math.abs(edge-18.777)<.005)
  assert.ok(intersect(7.793,-52.503,38,-1)[0]<edge-1.2)
  assert.ok(intersect(26.192,-59.877,38,-1)[0]<edge-4)
})

test('万林馆两段木阶随平台折向，能从屋顶隔着扶手看向老图书馆',()=>{
  const steps=[
    [[-7.356,-9.48],[7.372,-6.192],[-8.227,-13.43],[7.458,-9.668],22.077,10],
    [[-12.329,-42.912],[8.194,-27.532],[-11.049,-49.671],[8.449,-35.943],20.577,12],
  ]
  const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
  for(const [a,b,c,d,y,count] of steps)for(let i=0;i<count;i++){
    const uv=mix(mix(a,b,.51),mix(c,d,.51),(i+.5)/count)
    const [h,skin]=intersect(...uv,30,-1)
    assert.equal(skin,Skin.decking)
    assert.ok(Math.abs(h-y+i*.15)<.011)
  }
  const {eye}=place('wanlin').detail.parts.find(v=>v.slug==='lion')
  const sight=new Vector3(...place('library').pin).sub(new Vector3(...eye)).normalize()
  const ray=new Raycaster(new Vector3(...eye),sight)
  assert.equal(ray.intersectObject(shell.mesh).length,0)
  const [height]=intersect(...MUSEUM.local(eye[0],eye[2]),eye[1]-MUSEUM.base,-1)
  assert.ok(Math.abs(eye[1]-MUSEUM.base-height-2.804)<.01)
})
