import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { Navigation } from '../src/navigation.ts'
import { place } from '../src/places.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { tiledSlope } from '../src/world/heritageRoof.ts'
import { sakuraGate, sakuraProfile } from '../src/world/sakuraGate.ts'
import { dormitories } from '../src/world/lionHill.ts'
import { dormWorld, dormLocal, westJoint, westVentYaw } from '../src/world/dormPlan.ts'
import { roofVents } from '../src/world/lionPlan.ts'
import { archBack, archFront } from '../src/world/dormArch.ts'
import { threshold, doorDepth } from '../src/world/dormDoor.ts'
import { tabletText } from '../src/world/dormTablet.ts'
import { streetFront } from '../src/world/dormStreet.ts'
import { stairCanopies } from '../src/world/dormDeck.ts'
import { dormDoors } from '../src/world/dormHall.ts'
import { ARCHES, AVENUE, DORM, LIBRARY, Relief, dormFlights, stairHeight, stepFront, RISER, TREAD } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,JSON.parse(read('campus.json')))
const material=new MeshBasicMaterial({side:DoubleSide})
const buildings=[...dormitories()]
const meshes=buildings.flatMap(model=>model.chunks(material,'樱顶').map(c=>{
  c.mesh.geometry.computeBoundingBox()
  return c.mesh
}))
const ray=new Raycaster()
function height(x,z,start=LIBRARY+12,dir=-1,far=30) {
  ray.ray.origin.set(x,start,z)
  ray.ray.direction.set(0,dir,0)
  ray.far=far
  return ray.intersectObjects(meshes,false)[0]?.point.y
}
const close=(a,b,tolerance=.014)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`)

test('歇山顶两头收窄，最下排筒瓦仍顺着瓦垄接到滴水，遇斜脊收短',()=>{
  const m=new Model(),w=34.5
  const panel=(t,u)=>[1.6*t+u*(w/2-9*t),5*t+.04*u**4,-8.6*t]
  tiledSlope(m,panel,[0,.082,.173,.388,.752,1],undefined,22,undefined,false,'carved')
  const [,near]=m.chunks(material,'瓦檐')
  const {position:p,surface:s}=near.mesh.geometry.attributes
  const heads=[],backs=[]
  for(let i=0;i<s.count;i++){
    if(s.getZ(i)===Skin.tileEnd&&!s.getX(i)&&!s.getY(i))heads.push(p.getX(i))
    if(s.getZ(i)===Skin.plain&&p.getZ(i)<-.05&&p.getY(i)>-.029)backs.push(i)
  }
  const n=Math.round(w/.265)
  assert.equal(heads.length,n)
  assert.equal(backs.length,n*6)
  for(const [i,x] of heads.entries()){
    close(x,(i+.5)*w/n-w/2,.00001)
    const k=backs[i*6],depth=-p.getZ(k)
    close((p.getX(k)+p.getX(backs[i*6+5]))/2,x,.00001)
    close(depth,Math.min(.069,(w/2+x)/10.6,(w/2-x)/7.4)*8.6,.00001)
  }
})

test('四栋老斋舍的天井、下沉晒台与街侧瓦檐有实际高差',()=>{
  for(const bay of DORM.bays) {
    for(const [i,[a,b]] of DORM.wells.entries()){
      const floor=LIBRARY-(i+2)*DORM.storey-DORM.courtDrop[i]
      close(height(...dormWorld(bay,(a+b)/2)),floor)
      for(let x=-15;x<=15;x+=3)for(const z of [a,(a+b)/2,b])
        assert.ok(relief.meshHeight(...dormWorld(bay+x,z))<floor)
    }
    close(height(...dormWorld(bay+1,61.6)),LIBRARY-DORM.storey+.016)
    assert.ok(height(...dormWorld(bay,63.81))>height(...dormWorld(bay,65.5)))
    assert.equal(surface.floor(...dormWorld(bay+1,61.6)),null)
    close(height(...dormWorld(bay,49.1)),surface.floor(...dormWorld(bay,49.1)))
  }
})

test('百叶墩分列天井北侧，两条横向通道、三条楼梯和沿边走道连续',()=>{
  for(const x of DORM.bays){
    const group=roofVents.filter(([u])=>Math.abs(u-x)<=DORM.wellWidth/2)
    assert.equal(group.length,3)
    for(const [u,v] of group){
      close(height(u,v),LIBRARY+1.264)
      const yaw=u<westJoint?westVentYaw:0
      close(height(u+.956*Math.cos(yaw),v-.956*Math.sin(yaw)),LIBRARY+.876)
      assert.equal(surface.floor(u,v),null)
    }
    for(const z of [x<westJoint?33.06:32.466,37.799]){
      for(let u=x-18;u<x+18;u+=.28)close(surface.floor(...dormWorld(u,z)),LIBRARY+.05,.021)
    }
    for(const s of [-1,1]){
      const u=x+18.117*s
      for(let z=u< -96?33.06:31.54;z<65.96;z+=.215){
        assert.ok(Number.isFinite(surface.floor(...dormWorld(u,z))),[u,z].join(','))
      }
    }
  }
  for(const x of ARCHES){
    for(let z=30.65;z<65.42;z+=.235)close(surface.floor(x,z),stairHeight(z))
  }
})

test('北天井是三级长台和三级小梯，南天井是带顶的走道和五级侧梯',()=>{
  const x=27,[[a,b],[c,d]]=DORM.wells
  const north=LIBRARY-2*DORM.storey,south=north-DORM.storey
  let previous=LIBRARY
  for(const dz of [.578,1.156,2.141]){
    const y=height(x,a+dz)
    assert.ok(y<previous-.72&&y>north)
    previous=y
  }
  for(let i=0;i<3;i++)close(height(x-.638,b-.144-i*.271,north+.3),north-.192*i)
  close(height(x,c+.94),south-.822)
  for(const s of [-1,1]){
    const u=x+s*2*DORM.wellWidth/10
    for(let i=0;i<5;i++)close(height(u+s*(.5+i)*.247,d-.7,south+.6),south-.822*i/5)
  }
  close(height(x,d-.684),north+.028)
  close(height(x,d-.684,south+.6),south+.005)
  for(const slug of ['court','sun']){
    const [x,z]=place('dorm').detail.parts.find(v=>v.slug===slug).start.walk
    close(surface.floor(x,z),LIBRARY+.05)
    assert.equal(surface.floor(27,z),null)
  }
})

test('北天井三级转角的压条各自落在石台外沿，晾衣架上方没有悬空石条',()=>{
  const [[back]]=DORM.wells
  for(const x of DORM.bays){
    let edge=back
    for(const [i,depth] of [.861,.832,.857].entries()){
      edge+=depth
      close(height(...dormWorld(x+2.17,edge-.026)),LIBRARY-3.599-.819*i+.030,.004)
    }
    // The trim is built after the entire terrace. A shared live offset
    // would send every nosing past the last ledge into the open yard.
    for(const dz of [.832,.857,.861])
      close(height(...dormWorld(x+2.17,edge+dz-.026)),LIBRARY-2*DORM.storey-DORM.courtDrop[0],.004)
  }
})

test('天井方窗退入青砖墙，红栏下有水槽，晒台的五座晾衣架隔两开间一座',()=>{
  const [[a,b],[,d]]=DORM.wells
  const front=x=>{
    ray.ray.origin.set(x,LIBRARY-1.55,a+.71)
    ray.ray.direction.set(0,0,-1)
    ray.far=1.5
    return ray.intersectObjects(meshes,false)[0]?.point.z
  }
  close(front(28.573),a-.03,.004)
  close(front(27.826),a+.024,.004)
  close(height(27.67,b,LIBRARY+.34),LIBRARY+.072)
  assert.ok(height(27.67,b)>.84+LIBRARY)
  const y=LIBRARY-DORM.storey
  for(let j=-4;j<=4;j++) {
    const x=27+j*3.146
    close(height(x,d+2.061),y+(j%2?.016:1.871))
  }
})

test('三座门楼四角上翘，檐下台基、观景台和矮墙与通行高度一致',()=>{
  for(const centre of ARCHES) {
    const ridge=height(centre,DORM.towerZ)
    assert.ok(ridge>LIBRARY+8&&ridge<place('dorm').pin[1])
    for(const side of [-1,1]){
      for(const z of [DORM.towerZ-5.58,DORM.towerZ+5.58])
        assert.ok(height(centre+side*8.43,z)>height(centre,z)+.68)
      for(const dx of [7.3,8.54,10.32]) {
        const x=centre+side*dx
        close(height(x,65.7,LIBRARY+1.6),surface.floor(x,65.7))
        assert.ok(height(x,DORM.parapetZ,LIBRARY+1.6)>LIBRARY+.7)
      }
    }
  }
})

test('学生会与辩论队门牌隔着天井相望，门楼两面红窗之间留出真正的通孔',()=>{
  const signs=buildings.flatMap(m=>m.labels).filter(l=>['学生会','辩论队'].includes(l.words))
  assert.equal(signs.length,2)
  for(const [name,x,dir] of [['学生会',6.391,1],['辩论队',47.609,-1]]){
    const {pos,yaw}=signs.find(l=>l.words===name)
    close(pos[0],x)
    close(pos[1],LIBRARY+DORM.step+2.36)
    close(pos[2],59.999)
    close(Math.sin(yaw),dir)
  }
  ray.ray.direction.set(0,0,1)
  ray.far=DORM.towerDepth+2
  for(const x of ARCHES){
    const through=dx=>{
      ray.ray.origin.set(x+dx,LIBRARY+DORM.step+1.82,DORM.towerZ-ray.far/2)
      return ray.intersectObjects(meshes,false).length===0
    }
    assert.equal(through(.314),true)
    assert.equal(through(-.314),false)
  }
})

function gateTrim(number) {
  const gate=new Model('deferred')
  sakuraGate(gate,number)
  const [,trim]=gate.chunks(material,'门楼',630,126,true)
  trim.load()
  return trim.mesh.geometry
}

function checkTileRows({attributes:{position:p,surface:s}},counts){
  const heads=[[],[],[],[]],drips=[[],[],[],[]]
  for(let i=0;i<p.count;i++){
    if(s.getZ(i)!==Skin.tileEnd||s.getY(i)!==0)continue
    const x=p.getX(i),z=p.getZ(i),q=s.getX(i)
    if(q!==-9&&q!==-12)continue // centre of a stamped face
    const side=Math.abs(x)<sakuraProfile.half
    const face=side?(z<0?0:1):(x<0?2:3)
    const group=q===-9?heads:drips
    group[face].push(side?x:z)
  }
  for(let f=0;f<4;f++){
    const row=heads[f].sort((a,b)=>a-b)
    const cups=drips[f].sort((a,b)=>a-b)
    assert.equal(row.length,counts[f])
    assert.equal(cups.length,row.length+1)
    for(const [i,x] of row.entries()){
      const pitch=(f<2?16.098:10.612)/counts[f]
      // A seal hangs below its pivot and swings out with the rake.
      assert.ok(cups[i]<x&&x<cups[i+1])
      assert.ok(Math.abs(x-(cups[i]+cups[i+1])/2)<pitch*.18)
      if(i)assert.ok(Math.abs(x-row[i-1]-pitch)<.0001)
    }
  }
}

const centreTrim=gateTrim(1)
test('中楼及东楼的圆瓦当与扇形滴水交替，东楼两侧短檐分别有四十六与五十枚',()=>{
  checkTileRows(centreTrim,[74,74,48,48])
  checkTileRows(gateTrim(2),[74,74,46,50])
})

test('双圆孔以上的博风先近直线下落，在瓦面上方转缓收尾',()=>{
  // Samples at the two ends of the middle gate, clear of the ridge finials.
  for(const x of [-sakuraProfile.end,sakuraProfile.end])for(const side of [-1,1]){
    for(const [dist,h] of [[1.24,7.19],[2.14,6.239],[2.615,5.834],[3.33,5.655]]){
      close(height(x,DORM.towerZ+side*dist),LIBRARY+DORM.step+h,.018)
    }
  }
})

test('樱顶每侧有三段小瓦檐，临门楼二十垄，其余两段各十七垄，檐头两端翘起',()=>{
  const roof=new Model()
  stairCanopies(roof)
  const [,details]=roof.chunks(material,'梯道短檐')
  const {position:p,surface:s,normal:n}=details.mesh.geometry.attributes
  for(const side of [-1,1]){
    const ends=[0,0]
    for(let k=0;k<p.count;k++){
      if(s.getZ(k)!==Skin.tileEnd||s.getY(k)!==0||n.getZ(k)*side<.99)continue
      const q=s.getX(k)
      if(q===-9)ends[0]++
      if(q===-12)ends[1]++
    }
    // Six returns in each direction, one seal between two fan drips.
    assert.deepEqual(ends,[6,12])
  }
  for(const side of [-1,1])for(const i of [0,1,2]){
    const centre=(dormDoors[i].z+dormDoors[i+1].z)/2
    const line=[]
    for(let k=0;k<p.count;k++){
      if(s.getZ(k)!==Skin.tileEnd||s.getX(k)!==0||s.getY(k)!==0)continue
      const z=p.getZ(k)-centre
      if(p.getX(k)*side<0||Math.abs(z)>2.6)continue
      close(p.getX(k)*side,DORM.stairHalf-.689)
      line.push([z,p.getY(k)-LIBRARY])
    }
    line.sort(([a],[b])=>a-b)
    assert.equal(line.length,i===0?20:17)
    close(line[0][0],-line.at(-1)[0])
    close(line[0][1],.056)
    close(line.at(-1)[1],.056)
    close(line[8][1],-.044)
    for(let j=1;j<line.length;j++)close(line[j][0]-line[j-1][0],.262,.003)
  }
})

test('门楼每角有五只脊兽，瓦当花纹止于檐头，筒瓦不会盖住山墙双圆孔',()=>{
  const {attributes:{position:p,surface:s,normal:n},index}=centreTrim
  const rows=[[],[],[],[]]
  const u=new Vector3(),v=new Vector3(),w=new Vector3(),norm=new Vector3()
  let tiles=0
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    const skin=s.getZ(a)
    assert.ok(skin===s.getZ(b)&&skin===s.getZ(c))
    if([Skin.roof,Skin.glazedRoll,Skin.flatTile,Skin.carving,Skin.tileEnd].includes(skin)){
      u.fromBufferAttribute(p,a)
      v.fromBufferAttribute(p,b).sub(u)
      w.fromBufferAttribute(p,c).sub(u)
      norm.fromBufferAttribute(n,a).add(u.fromBufferAttribute(n,b)).add(u.fromBufferAttribute(n,c))
      assert.ok(v.cross(w).dot(norm)>0,`檐下第 ${i/3} 面`)
    }
    if(skin===Skin.roof||skin===Skin.glazedRoll){
      const band=[a,b,c].every(j=>Math.abs(Math.abs(p.getX(j))-sakuraProfile.end)<.003)
      assert.ok(!band||p.getY(a)<5.23)
    }
    if(skin===Skin.tileEnd)tiles++
    if(skin===Skin.carving){
      const span=[a,b,c].map(j=>Math.hypot(p.getX(j),p.getZ(j)))
      rows[(p.getX(a)>0?2:0)+(p.getZ(a)>0?1:0)].push([Math.min(...span),Math.max(...span)])
    }
  }
  assert.ok(tiles>3000)
  // Along each hip the bodies form five distinct silhouettes, with
  // daylight between a lifted tail and the next head.
  for(const row of rows){
    let edge=0,figures=0
    for(const [a,b] of row.sort((a,b)=>a[0]-b[0])){
      if(a-edge>.012)figures++
      edge=Math.max(edge,b)
    }
    assert.equal(figures,5)
  }
})

test('从门楼特写切到步行能沿天井侧面走到临街栏边，进屋方向止于红窗前',()=>{
  const part=key=>place('dorm').detail.parts.find(v=>v.slug===key).start.walk
  for(const p of ['gable','beasts','tiles','window']){
    const [x,z]=part(p)
    close(surface.floor(x,z),LIBRARY+.05)
    const a=surface.move([x,z],9-x,0)
    close(a[0],9)
    const b=surface.move(a,0,66.1-z)
    assert.ok(b[1]>65.69&&b[1]<DORM.parapetZ-.31)
  }
  const at=surface.move(part('window'),0,6.5)
  assert.ok(at[1]>58.4&&at[1]<DORM.towerZ-DORM.towerDepth/2)
})

test('瓦棚、斜坡和窗扇不侵入楼梯通道，两侧与中线净高均达到两米',()=>{
  for(const side of [-1,0,1])for(let i=0;i<=134;i++) {
    const z=30.6+i*.32,h=stairHeight(z)
    const x=side*(Math.abs(z-archBack-.344)<.57?2.18:2.42)
    assert.equal(height(x,z,h+.32,1,1.68),undefined,`楼梯受阻 x=${x} z=${z}`)
  }
})

test('门洞两端有券拱，中间是平顶。斋门对应四个平台，亭下可横穿三处梯口',()=>{
  const up=(x,z)=>height(x,z,AVENUE+7.78,1)
  for(const [z,crown,half] of [[archBack+.23,12.326,2.411],[archFront-.23,12.136,2.281]]) {
    close(up(0,z),AVENUE+crown)
    assert.ok(up(half-.048,z)<up(0,z)-1.602)
    // Inside the reveal a ray from the landing hits the arch soffit,
    // just beyond it the pier is solid right up to the roof.
    close(up(half+.045,z),LIBRARY)
  }
  for(const x of ARCHES)for(const side of [-1,1]){
    close(surface.floor(x+side*2.18,archBack+.19),stairHeight(archBack+.19))
    assert.equal(surface.floor(x+side*2.34,archBack+.19),null)
    close(surface.floor(x+side*2.34,archFront-1.5),stairHeight(archFront-1.5))
    assert.equal(surface.floor(x+side*2.18,archFront-.19),null)
    const a=surface.move([x+side*2.02,67.84],0,-3.9)
    close(a[1],63.94)
    const b=surface.move([x+side*2.27,67.84],0,-3.9)
    assert.ok(b[1]>archFront&&b[1]<archFront+.46)
  }
  close(up(.624,61.647),up(-2.062,61.647))
  assert.ok(up(-2.062,61.647)>up(0,archBack+.14)+.56)
  assert.equal(dormFlights.length,6)
  for(const {z,y} of dormDoors){
    close(stairHeight(z),AVENUE+y)
    close(height(.48,z,AVENUE+y+.96),AVENUE+y)
    close(height(-DORM.stairHalf-.1,z,AVENUE+y+.96),AVENUE+y+threshold)
    close(height(DORM.stairHalf+.8*doorDepth,z,AVENUE+y+.96),AVENUE+y+threshold)
  }
  for(let i=0;i<95;i++) {
    const z=stepFront(i)-.54*TREAD,y=AVENUE+(i+1)*RISER
    close(height(.415,z,y+.631),y)
    assert.ok(relief.meshHeight(0,z)<y+.014)
  }
  for(const s of [-1,1]) {
    const p=surface.move([-54*s,68.324],108*s,0)
    close(p[0],54*s)
    close(p[1],68.324)
  }
})

test('三处门洞的前后券面都有凸出的花苞、卷叶、线脚，吊灯位于两拱之间',()=>{
  for(const centre of ARCHES){
    const mid=(archBack+archFront)/2
    close(height(centre,mid,AVENUE+8,1),AVENUE+11.139,.013)
    close(height(centre+.204,mid,AVENUE+8,1),AVENUE+11.204)
    assert.ok(height(centre+.29,mid,AVENUE+8,1)>AVENUE+12.88)
    for(const [z,side] of [[archBack,-1],[archFront,1]]){
      const outside=side>0,crown=AVENUE+(outside?12.136:12.326)
      const scale=outside?1:.831/.938
      const depth=(x,dy)=>{
        ray.ray.origin.set(centre+x,crown+dy,z+side*1.5)
        ray.ray.direction.set(0,0,-side)
        ray.far=1.56
        const hit=ray.intersectObjects(meshes,false)[0]
        return (hit?.point.z-z)*side
      }
      close(depth(0,outside?.589:.65*scale),.268,.007)
      close(depth(0,outside?.728:.85*scale),.203)
      close(depth(0,.104),.232,.005)
      for(const s of [-1,1]){
        close(depth(s*(outside?.145:.19*scale),outside?.415:.46*scale),.222,.009)
        assert.ok(depth(s*(outside?2.587:2.61*scale),outside?-1.47:-1.071*scale)>.215)
        close(depth(s*1.68*scale,.021),.154)
      }
    }
  }
  const {eye,start}=place('dorm').detail.parts.find(v=>v.slug==='scroll')
  for(const a of [eye,[start.walk[0],stairHeight(start.walk[1])+1.62,start.walk[1]]]){
    ray.ray.origin.set(...a)
    ray.ray.direction.set(0,AVENUE+11.222,(archFront+archBack)/2).sub(ray.ray.origin).normalize()
    ray.far=19
    close(ray.intersectObjects(meshes,false)[0]?.point.z,(archFront+archBack)/2-.215,.021)
  }
})

test('老斋舍仅中门有圆窗，三门的回纹和侧窗均有凹凸，吊灯悬在两条横梁之间',()=>{
  const outside=(x,y)=>{
    ray.ray.origin.set(x,y,68)
    ray.ray.direction.set(0,0,-1)
    ray.far=2.1
    return ray.intersectObjects(meshes,false)[0]?.point.z
  }
  for(const x of ARCHES){
    close(outside(x+.478,37.361),archFront+(x===0?.091:0))
    close(outside(x+1.767,37.361),archFront+.054)
    assert.ok(outside(x+7.181,37.361)<outside(x+6.173,37.361)-.16)
    close(outside(x+3.192,38.468)-outside(x+3.291,38.468),.052,.002)
    const mid=(archBack+archFront)/2
    for(const s of [-1,1]){
      close(height(x+.71,mid+s*1.023,32,1),AVENUE+12.798)
      close(height(x+.71,mid+s*.421,32,1),AVENUE+13.019)
    }
  }
})

test('临街十开间的三排窗有进深，底层窗楣与花格凸出，晾衣支架伸到墙头外',()=>{
  const m=new Model()
  m.at(0,LIBRARY,0,0,()=>streetFront(m,0))
  const wall=m.chunks(material,'沿街窗列').map(c=>c.mesh)
  const front=(x,y,z=65)=>{
    ray.ray.origin.set(x,y,z)
    ray.ray.direction.set(0,0,-1)
    ray.far=3.97
    const hit=ray.intersectObjects(wall,false)[0]
    return hit?.point.z
  }
  const pitch=3.146
  for(let j=0;j<10;j++){
    const x=(j-4.5)*pitch
    for(let i=0;i<3;i++){
      const y=28.93+i*DORM.storey
      assert.ok(front(x,y)<front(x+.82,y)-.043)
      close(front(x,y+.997),64.573)
    }
    close(front(x,29.554)-front(x,29.746),.019,.002)
  }
  for(const x of [-14.598,-7.299,0,7.299,14.598]){
    close(front(x,28.472,68),66.642)
    close(front(x,28.951,68),67.11)
  }
})

test('石刻在中拱门进门右侧，步行可到碑前和宙字齋门前',()=>{
  const labels=buildings.flatMap(v=>v.labels)
  const marks=labels.filter(v=>v.words===tabletText)
  assert.equal(marks.length,1)
  const {pos:[x,y,z],draw}=marks[0]
  assert.ok(draw&&x>2.67&&x<2.82&&z<archFront&&z>archFront-2)
  close(y-stairHeight(z),1.102)
  const at=key=>place('dorm').detail.parts.find(v=>v.slug===key).start
  for(const [slug,label] of [['date',marks[0]],['arch',labels.find(v=>v.words==='宙 字 齋'&&v.pos[0]>0)]]){
    const {walk,face}=at(slug)
    close(surface.floor(...walk),stairHeight(walk[1]))
    const [u,,v]=label.pos
    assert.ok(u>walk[0]&&Math.hypot(u-face[0],v-face[1])<.035)
    const foot=surface.move(walk,u-walk[0],v-walk[1])
    close(foot[0],2.43,.181)
  }
})

test('近看石雕、门楼和老图屋顶时，手机和宽屏均能看全主体，步行后回到原近景',()=>{
  try {
    for(const [w,h] of [[390,844],[320,568],[844,390],[1280,800],[1920,1080]]) {
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400)
      const nav=new Navigation(cam,relief,surface)
      for(const p of [place('kunpeng'),place('dorm'),place('library')]) {
        nav.visit(p,false,true)
        nav.advance(performance.now())
        const start=nav.pose.eye.clone()
        for(const pt of p.detail.frame) {
          const v=new Vector3(...pt).project(cam)
          assert.ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.898&&v.z<1)
          if(w<460)assert.ok(v.y>2*Math.min(.53,280/h)-1)
        }
        for(const walking of [true,false]) {
          nav.toggleWalk(p,false)
          nav.advance(performance.now())
          assert.equal(nav.walking,walking)
          assert.equal(nav.closeup,!walking)
        }
        close(start.distanceTo(nav.pose.eye),0)
        nav.visit(p,false)
        assert.equal(nav.closeup,false)
      }
    }
  } finally {
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('四舍外墙斜向西南，三舍和门楼不跟着转；天井与女儿墙的内外在同一坐标系',()=>{
  const p=dormWorld
  // Compare the two visible west ends to the surveyed footprint and
  // both eastern well ends to the continuous return beside the tower.
  const footprint=JSON.parse(read('campus.json')).buildings.find(([id])=>id==='1389536028')[2]
  const [x,z]=p(-105.175,66.56)
  assert.ok(footprint.some(([a,b])=>Math.hypot(a-x,b-z)<.81))
  const [u,v]=p(-96.73,40.216),[a,b]=p(-96.73,57.58)
  assert.ok(u-a>4.17&&b-v>16.3&&v<37.29&&b<53.72)
  for(const x of [westJoint,-62,-54,-27,0,81]){
    for(const z of [30.59,40.216,57.58,66.56])assert.deepEqual(p(x,z),[x,z])
  }
  for(let x=-105.175;x< -64;x+=.814)for(let z=30.63;z<67;z+=.611){
    const [u,v]=dormLocal(...p(x,z))
    close(u,x,1e-8);close(v,z,1e-8)
  }
  for(const x of [-93.1,-84,-73.73])for(const [i,[a,b]] of DORM.wells.entries()){
    for(const z of [a,b]){
      const [u,v]=p(x,z)
      assert.equal(surface.floor(u,v),null)
      if(z===a)close(height(u,v),LIBRARY+.77,.026)
      else close(height(u,v),LIBRARY-i*DORM.storey+.894,.014)
    }
    close(surface.floor(...p(x,a-.651)),LIBRARY+.05)
    assert.equal(surface.floor(...p(x,a+.651)),null)
  }
})

test('从四舍横廊到西南角可以双向步行，止于屋沿；下方花台边的通路另有高度',()=>{
  const start=place('dorm').detail.parts.find(p=>p.slug==='west').start.walk
  const route=[start,dormWorld(-100.31,49.112),dormWorld(-100.31,65.58),dormWorld(-104.02,65.58)]
  for(const path of [route,[...route].reverse()]){
    let p=path[0]
    for(const [x,z] of path.slice(1)){
      p=surface.move(p,x-p[0],z-p[1])
      close(x,p[0]);close(z,p[1]);close(surface.floor(...p),LIBRARY+.05)
      close(height(...p),LIBRARY+.05)
    }
  }
  const corner=route.at(-1)
  const [u,v]=dormLocal(...surface.move(corner,-12,12))
  assert.ok(u>=-104.28&&u< -104&&v>65.5&&v<66.01)
  for(const t of [-103.84,-99,-88.42,-72.1]){
    const [x,z]=dormWorld(t,68.14)
    close(height(x,z,AVENUE+3.7),AVENUE+15*RISER)
    close(surface.floor(x,z),AVENUE+15*RISER)
  }
})
