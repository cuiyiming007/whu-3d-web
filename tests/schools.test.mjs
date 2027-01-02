import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Skin } from '../src/world/mesh.ts'
import { informationNorth } from '../src/world/informationNorth.ts'
import { simPortal, innerDepth, lintelDepth } from '../src/world/informationDoors.ts'
import { close, probe } from './measure.mjs'
import { aiping } from '../src/world/aiping.ts'
import { rearExit, studyCols, balcony, towerL, hallPillars, pilasterDepth, music, podium, step as hubinStep, foot as hallFoot, stepZ, towerR as nameTower, towerHeight as airHeight,
  hallStep, hallSteps, seatZ, front as towerFace, canopyFront, canopyDepth,
  stepsAtLake, canopy as musicCanopy, leftEdges, rightEdges } from '../src/world/hubinPlan.ts'
import { schoolCorner as corner, teachingLevel, sieDoor, blueAwning, tower as sieTower } from '../src/world/internationalPlan.ts'
import { simLab, simPlate, simNorth, simWest, simLanding, firstLanding, secondFlight, stairFoot, stepDepth, stepRise, porchHeight, sideDoor,
  sideFoot, westRise as sideRise, stairHalf } from '../src/world/informationPlan.ts'
import { squareTower as emsBlock, stair as emsStair } from '../src/world/liangshengTower.ts'
import { stairCore as emsCore } from '../src/world/liangshengPlan.ts'
import { lobby as ems, stage, frontCol, ramp as emsRamp, rampHeight, arcPoint, tower as emsTower } from '../src/world/liangshengPlan.ts'
import { eastLevels } from '../src/world/zhenhuaPlan.ts'
import { west, lowTop, lowFoot, lowLevel, runs as westRuns, landing, road, riser, sideWidth, arcAt, labTower,
  westTop, balcony as labBalcony, pitch as labPitch, firstPier as labFirst, lights, glassStart,
  capHeight, portico, ramps, incline, arc as hallArc, endAngle, fromAngle, drumR } from '../src/world/chemistryPlan.ts'
import { portalBay } from '../src/world/physicsPorch.ts'
import { board } from '../src/world/physicsNew.ts'
import { Frame } from '../src/world/math.ts'
import { westPhysics, expansion, additionDoor, frontPier, bust, labWing, firstPier, lastPier, westFoot, westRun, westRise, westGlass, westPitch } from '../src/world/physicsPlan.ts'
import { eastRamp, front, rear, passages, posts, stations, piers, pierDepth, eastApproach, westApproach, canopyTop, soffit } from '../src/world/yugangPlan.ts'
import { streetPlan } from '../src/world/streetPlan.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { doors, faculties } from '../src/world/collegeSites.ts'
import { colleges } from '../src/world/colleges.ts'
import { collegeGrounds } from '../src/world/collegeGrounds.ts'
import { yupeng, yupengEntry, yupengPiers, yupengWing, yupengLevels, stairs, stairFlight, stairGap, studyRise, screenX, porchCentre } from '../src/world/advancedPlan.ts'
import { clock } from '../src/world/humanitiesClock.ts'
import { humanities } from '../src/world/humanities.ts'
import { hallSign } from '../src/world/humanitiesSign.ts'
import { humanPorch } from '../src/world/humanitiesPorch.ts'
import { clockRoof } from '../src/world/humanitiesDeck.ts'
import { outer } from '../src/world/studyWindows.ts'
import { studyName } from '../src/world/studyName.ts'
import { yupengName } from '../src/world/yupengName.ts'
import { clockAxis, clockTop, bridge, lower as basement, stair, raised, face, firstStep, slits, parapet, well, hallEntry, landingHeight } from '../src/world/humanitiesPlan.ts'
import { streetEntrance } from '../src/world/sociologyDoor.ts'
import { journalism } from '../src/world/peisong.ts'
import { peisong, highStair } from '../src/world/peisongPlan.ts'
import { marxism } from '../src/world/marxism.ts'
import { facultyScript } from '../src/world/marxismScript.ts'
import { hallBays, westPortal, westEntry, highEave, hallRise, hallFront, hallL, hallR, hallRear, flanks } from '../src/world/marxismPlan.ts'
import { officeName } from '../src/world/hongyiSign.ts'
import { northOffice, southOffice, canopyColumn, columnZ, officeDoor, officeWings, officeLevels, officeRim, officePitch, ribbonHeight, curtainFace, curtainHalf, curtainZ, hoodTop, curtainTop as officeCurtain } from '../src/world/hongyiPlan.ts'
import { hall, hallLevel, bookZ, colonnade, mathEave, towerTop, bridgeLevel, courtScreens } from '../src/world/leijunPlan.ts'
import { frontBlock } from '../src/world/fengyuanPortal.ts'
import { han, squareTower, stairLantern } from '../src/world/fengyuanPlan.ts'
import { squareStair, glazedStair, receiverDeck } from '../src/world/fengyuanStairs.ts'
import { approachBeds, computerPiers, rampSample, rampRise, towerBays, sideRise as towerRise, sideSteps } from '../src/world/computerPlan.ts'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const data=JSON.parse(read('campus.json'))
const relief=new Relief(read('relief.bin')),surface=new WalkingSurface(relief,data)
const buildings=new Map([...colleges(data)].map(({id,model})=>[id,model]))
const grounds=new Map([...collegeGrounds(relief,surface)].map((model,i)=>[Object.keys(doors)[i],model]))
const cache=new Map()
function inspect(id) {
  const site=faculties[id],d=doors[id]
  if(!cache.has(id))cache.set(id,probe(null,[buildings.get(id),grounds.get(id)]))
  const mesh=cache.get(id)
  const y=(u,v,h=102)=>mesh.y(...site.world(u,v),site.base+h)-site.base
  const step=(u,v,h=3.49)=>mesh.y(...d.world(u,v),site.base+h)-site.base
  const floor=(u,v)=>surface.floor(...d.world(u,v))
  const skin=(u,v,h=102)=>mesh.top(...site.world(u,v),site.base+h)
  return {site,d,mesh,y,step,floor,skin}
}

test('计算机楼门廊三开间，中央三级台阶与两侧转弯坡道接到同一平台',()=>{
  const {d,y,step,floor}=inspect('computer')
  for(const x of computerPiers)assert.equal(floor(x,3.26),null)
  for(const x of [-7.689,0,7.689]){
    const v=d.glass+.49
    close(floor(x,v),d.site.base+.549)
    close(step(x,v),.549)
    for(let i=0;i<3;i++)close(step(x,d.front-d.run*(i+.42)/3),.087+(i+1)*.154)
  }
  for(const s of [-1,1]){
    let p=d.world(s*7.67,rampSample(0,0)[1])
    for(let i=0;i<=80;i++){
      const t=i/80,[u,v]=rampSample(t,0)
      const q=d.world(s*u,v)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
      close(step(s*u,v),rampRise(t))
      close(floor(s*u,v),d.site.base+rampRise(t))
      const [a,b]=rampSample(t,.864)
      assert.equal(floor(s*a,b),null)
    }
  }
  assert.ok(y(2.87,40.61)>41.09)
  assert.ok(y(18.37,-50.36)>26.5)
  assert.ok(y(48.94,62.96)>y(48.94,55.31)+.7)
})

test('计院角楼向内退开一间，敞廊下的侧门从两端都能经四级台阶抵达',()=>{
  const {site,y}=inspect('computer')
  for(const {center:x,back,landing,toe,s,end,z} of towerBays){
    const start=toe+3.2,n=Math.ceil((start-back-.963)/.157)
    let p=site.world(x,start)
    for(let i=0;i<=n;i++){
      const v=start+(back+.963-start)*i/n,q=site.world(x,v)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
      if(v>toe)continue
      const h=towerRise*Math.min(sideSteps,Math.ceil((toe-v)*sideSteps/(toe-landing)))/sideSteps
      close(surface.floor(...q),site.base+h)
      close(y(x,v,3.58),h)
    }
    assert.equal(surface.floor(...site.world(x,back+.614)),null)
    assert.equal(surface.floor(...site.world(end-s,z)),null)
    assert.equal(surface.floor(...site.world(x+4.842*s,z)),null)
    for(let i=0;i<4;i++)close(y(x,z,6+4*i),4.939+i*3.974)
  }
})

test('计院角楼的四坡顶高于翼楼，四组双窗上方连成一条瓦檐，塔旁敞廊向内退进',()=>{
  const {site,y,skin}=inspect('computer')
  for(const {x,z,center,landing} of towerBays){
    close(y(x,z),29.4,.14)
    assert.equal(skin(x+2.41,z-.323),Skin.roof)
    close(y(center,z+1.28,6),4.939)
    assert.equal(skin(center,landing-1.272,6),Skin.skylight)
    close(y(center,landing-.092,6),towerRise)
  }
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const v=8.048+8.263*i+2.065*s
    assert.equal(skin(67.613,v),Skin.roof)
    assert.equal(surface.floor(...site.world(67.417,v)),null)
    assert.ok(Number.isFinite(surface.floor(...site.world(69.768,v))))
  }
})

test('体育馆与计院之间三块错开的草坪使用独立草皮，各自的石边落在同一高度',()=>{
  const {skin,y,site}=inspect('computer')
  for(const [a,b,end] of approachBeds){
    const x=(a+b)/2
    for(const z of [85.8,end-1.74]){
      assert.equal(skin(x,z),Skin.lawn)
      close(y(x,z),.213)
      close(y(x,z),surface.floor(...site.world(x,z))-site.base)
      close(y(b,z),.322)
    }
    assert.equal(skin(x,end+1.13),Skin.paving)
  }
})

test('于刚·宋晓楼的东门面向桂园一路，两个低屋面分居高层玻璃幕墙的两侧',()=>{
  const {site,d,y,step,floor}=inspect('yugang')
  assert.ok(d.world(0,d.distance)[0]>site.x+37)
  close(step(0,d.glass+.938),.441)
  for(const du of [-1.24,0,1.24]){
    const [x,z]=d.world(d.startX+du,d.distance),[a,b]=d.world(du,d.glass+.45)
    const [u,v]=surface.move([x,z],a-x,b-z)
    close(Math.hypot(u-a,v-b),0)
  }
  close(step(0,d.front-.279),.264)
  close(step(0,d.front-.713),.441)
  for(const u of piers){
    assert.equal(floor(u,pierDepth-.232),null)
    close(step(u,pierDepth+.754),.441)
    close(floor(u,pierDepth+.754),site.base+.441)
  }
  for(const v of [d.front-.273,d.front-.691])close(floor(0,v),site.base+step(0,v))
  const v=(eastRamp.n+eastRamp.s)/2,[a,b]=d.world(eastRamp.l-.514,v),[x,z]=d.world(-4.18,v)
  const [u,w]=surface.move([a,b],x-a,z-b)
  close(Math.hypot(u-x,w-z),0)
  close(step(-12,v),floor(-12,v)-site.base)
  assert.ok(y(-44.821,4.21)>37&&y(4.1,4.2)>37&&y(49.36,-4.17)>37)
  for(const [x,z] of [[-19.71,-8.33],[15.39,-27.43]]) {
    assert.ok(y(x,z)>29.34&&y(x,z)<30.89)
  }
  close(y(-50.94,33.66),39.43,.19)
})

test('桂园一路至思源路的两条架空通道可双向穿行，柱网和下挂梁不会封路',()=>{
  const {site,y}=inspect('yugang')
  for(const x of passages){
    for(const z of [rear-2.37,-9.61,front+2.54]){
      if(z>rear&&z<front)close(y(x,z,6.41),.081)
      else assert.ok(y(x,z)<.646)
    }
    for(let z=rear+.1;z<front-.4;z+=2.14){
      assert.ok(y(x,z,8.26)<.224)
      assert.ok(y(x,z,9.87)>8.21)
    }
    for(const s of [-1,1])for(const u of [-1.72,0,1.72]){
      const [x0,z0]=site.world(x+u,s>0?rear-10:front+8)
      const [x1,z1]=site.world(x+u,s>0?front+8:rear-10)
      assert.notEqual(surface.floor(x0,z0),null)
      const [a,b]=surface.move([x0,z0],x1-x0,z1-z0)
      close(Math.hypot(a-x1,b-z1),0)
    }
  }
  for(const x of posts)for(const z of stations)assert.equal(surface.floor(...site.world(x,z)),null)
})

test('于刚·宋晓楼南通道穿过宽跨，两端接回地图的支路，旁边两格可步行',()=>{
  const {site,y}=inspect('yugang')
  const line=[...westApproach,...eastApproach].map(([x,z])=>site.world(x,z))
  const pieces=data.roads.map(([,pts])=>streetPlan(pts))
  for(const pt of [line[3],line[4]])assert.ok(pieces.some(p=>p.some(q=>Math.hypot(q[0]-pt[0],q[1]-pt[1])<.01)))
  assert.equal(pieces.filter(p=>p.some(q=>Math.hypot(q[0]-line[5][0],q[1]-line[5][1])<.01)).length,2)
  assert.ok(posts[2]-posts[1]>8.3)
  const walk=(line)=>{
    for(const [i,[x,z]] of line.slice(1).entries()){
      const [a,b]=line[i]
      const [u,v]=surface.move([a,b],x-a,z-b)
      close(Math.hypot(u-x,v-z),0)
    }
  }
  for(const u of [-1.7,0,1.7]){
    const path=line.map(([x,z])=>[x+u*site.c,z-u*site.s])
    walk(path)
    walk(path.reverse())
  }
  for(const i of [0,2]){
    const x=(posts[i]+posts[i+1])/2
    close(y(x,0,8.11),.054)
    const path=[site.world(x,rear-1),site.world(x,front+7.46)]
    walk(path)
    walk(path.reverse())
  }
})

test('于刚·宋晓楼东门的雨棚越过两根门柱，帽檐下有七道肋，窗扇向外挑出',()=>{
  const {step,floor}=inspect('yugang')
  for(let i=0;i<7;i++)close(step(16.711*(i/6-.5),2.131,soffit+.4),soffit+.371)
  for(const x of [-8.492,0,8.492]){
    close(step(x,3.245,11.18),canopyTop)
    close(step(x,3.435,11.18),.441)
    close(floor(x,3.913),faculties.yugang.base+.441)
  }
  for(let i=4;i<=9;i++)close(step((i-9.5)*23.78/20,.45,14.94),13.992,.024)
})

test('化院西门雨棚上方只有三层窗，侧翼方塔在瓦顶下方留出一圈开敞回廊',()=>{
  const {site,y,skin}=inspect('chemistry')
  assert.equal(skin(...west.world(11,-2.821)),Skin.roof)
  close(y(...west.world(11,-2.821)),23.348,.143)
  close(y(...west.world(11.342,.51),westTop-.913),labBalcony+.027)
  const {x,z,w,d,deck,lip}=labTower
  assert.equal(skin(x,z-1.527),Skin.roof)
  close(y(x,z,lip-1),deck+.004)
  close(y(x,z-d/2+.217,lip-1),deck+.004)
  const edge=x+w/2-.311
  close(y(edge,z-d/2+.32,lip-1),deck+.198)
  assert.equal(surface.floor(...site.world(x,z)),null)
})

test('化院西门左右各四跨，中间六跨，雨棚的四段采光顶向右递减',()=>{
  const {y,skin}=inspect('chemistry')
  for(let i=-4;i<=10;i++){
    const x=labFirst+labPitch*i
    close(y(...west.world(x,.386),labBalcony-.019),labBalcony-.084)
  }
  assert.equal(lights.length,4)
  for(const [i,v] of lights.entries()){
    if(i)assert.ok(v<lights[i-1]-2.1)
    const p=(z)=>[...west.world(labFirst+(i+1.5)*labPitch,z),capHeight+.311]
    for(const z of [glassStart+.318,v-.28]){
      assert.equal(skin(...p(z)),Skin.greenhouse)
      close(y(...p(z)),capHeight-.044)
    }
    for(const z of [glassStart-.32,v+.29])assert.equal(skin(...p(z)),Skin.panel)
  }
})

test('化院东门两侧斜坡与三级踏步共用平台，门廊上方三跨阳台和十九根檐柱分开',()=>{
  const {step,site,floor}=inspect('chemistry')
  for(const s of [-1,1]){
    for(const v of [ramps.n+.591,ramps.level+.273,6.121,8.47,ramps.end-.319]){
      close(step(s*7.319,v),incline(v))
      close(floor(s*7.319,v),site.base+incline(v))
    }
    assert.equal(floor(s*portico.x,portico.z-.573),null)
    close(step(2.692*s,3.904),.543)
    close(floor(2.692*s,3.904),site.base+.543)
  }
  for(let i=-9;i<=9;i++){
    const x=i*5.589/3
    close(step(x,1.783,22.26),22.043)
    if(i<9)close(step(x+.779,1.783,21.663),18.243)
  }
  for(const x of [-11.178,0,11.178])for(const j of [1,2,3]){
    const h=.739+j*4.126
    close(step(x+.66,1.328,h+.621),x===0&&j===1?portico.sill:h+.027)
  }
})

test('化院东门栏杆留出右侧人行缺口，创隆厅弧墙折回阶侧，蓝色机房分成高低两片',()=>{
  const {site,step,floor,skin,y}=inspect('chemistry')
  for(const x of [-1.49,2.715,5.265,6.732]){
    assert.equal(floor(x,14.023),null)
    assert.ok(step(x,14.023)>.54)
  }
  for(const x of [3.264,4.032,4.738])assert.ok(floor(x,14.023)!==null)
  assert.equal(hallArc.length,31)
  for(const i of [1,7,17,23,29]){
    const t=fromAngle+(endAngle-fromAngle)*(i+.5)/30
    assert.equal(surface.floor(...site.world(...arcAt(t,drumR-.695))),null)
    assert.equal(skin(...arcAt(t,drumR-1.019)),Skin.roof)
  }
  close(hallArc.at(-1)[0],west.x)
  for(const z of [-30.363,-44.073])assert.equal(skin(54.318,z),Skin.sheet)
  close(y(54.318,-30.363)-y(54.318,-44.073),.552,.039)
  assert.equal(skin(...west.world(11.556,-12.714)),Skin.sheet)
})

test('化院东门三道门，西门宽阶两段可走到门前，弧形创隆厅只有外沿铺瓦',()=>{
  const {site,d,y,step,floor,skin}=inspect('chemistry')
  for(const u of [-3.315,0,3.315]){
    const v=d.glass+.534
    close(floor(u,v),site.base+.543)
    close(step(u,v),.543)
  }
  for(let i=0;i<3;i++)
    close(step(0,d.front-d.run*(i+.644)/3),.087+.152*(i+1))
  const dest=(u,v)=>site.world(...west.world(u,v))
  for(const {top,end,count,first} of westRuns){
    for(let i=0;i<count;i++){
      const v=top+(end-top)*(i+.488)/count
      const point=west.world(i%2?2.774:9.459,v)
      close(y(...point,3.141),landing-riser*(first+i))
      close(surface.floor(...site.world(...point))-site.base,landing-riser*(first+i+.488))
    }
    const v=(top+end)*.5
    for(const x of [.191,6.243,sideWidth(v)])assert.equal(surface.floor(...dest(x,v)),null)
  }
  for(const k of [3.952,10.972]){
    const [x,z]=dest(k,36.371),[a,b]=dest(k,1.534)
    for(let i=0;i<6;i++){
      const v=lowTop+(lowFoot-lowTop)*(i+.57)/6
      close(y(...west.world(k,v),0),road+(lowLevel-road)*i/6)
    }
    close(surface.floor(x,z),site.base+lowLevel,.141)
    const [p,q]=surface.move([x,z],a-x,b-z)
    close(Math.hypot(a-p,b-q),0)
    close(surface.floor(p,q),site.base+landing)
  }
  assert.equal(skin(...arcAt(2.791,28.17)),Skin.roof)
  assert.equal(skin(...arcAt(2.691,24.46)),Skin.paving)
})

test('振华楼的高低入口在同一模型内，东入口可越过外墙走到内门，两条连廊下的小路畅通',()=>{
  const {site,mesh,y}=inspect('zhenhua')
  const d=doors.philosophy
  assert.ok(d.glass< -8&&d.base-site.base>3.5)
  const a=d.world(0,1.76),b=d.world(0,d.glass+.547)
  assert.ok(surface.floor(...a)<surface.floor(...b)-.46)
  close(surface.floor(...b),mesh.y(...b,d.base+1.6))
  for(let j=0;j<4;j++){
    const q=d.world(1,d.front-d.run*(j+.446)/4)
    close(mesh.y(...q,d.base+1.46),d.base+.087+(j+1)*d.rise/4)
  }
  for(const v of [-10.888,11.963]){
    const [a,b]=site.world(-35.925,v),[x,z]=site.world(.411,v)
    const [u,w]=surface.move([a,b],x-a,z-b)
    close(Math.hypot(x-u,z-w),0)
    const h=mesh.y(...site.world(-11.418,v),site.base+1.768,1)
    assert.ok(h>site.base+3.3&&h<site.base+4.3)
  }
  // One sees the central lantern from above, below the frame of the grille.
  const top=y(-18.813,36.718)
  assert.ok(top>27.067&&top<27.501)
  assert.ok(y(-18.81,48.705)>28.229)
  assert.ok(y(-27.682,37.637)<25.046)
})

test('振华楼北门按左右两道玻璃门分别接入，百叶柱从台基一直落到铺地',()=>{
  const {mesh}=inspect('zhenhua'),h=doors.history
  assert.ok(h.doorX>1&&h.startX===h.doorX)
  for(const s of [-1,1]){
    const u=s*h.doorX
    const a=h.world(u,h.distance),[x,z]=h.world(u,h.glass+.461)
    const [i,j]=surface.move(a,x-a[0],z-a[1])
    close(Math.hypot(i-x,j-z),0)
    close(surface.floor(x,z),mesh.y(x,z,h.base+1.6))
    assert.equal(surface.floor(...h.world(u,h.glass)),null)
    const canopy=mesh.y(...h.world(u,3.066),h.base+4.16)-h.base
    assert.ok(canopy>3.342&&canopy<3.46)
  }
  assert.equal(surface.floor(...h.world(0,-.33)),null)
  assert.notEqual(surface.floor(...h.world(0,1.026)),null)
})

test('文学院门厅退进两根石柱之间，两翼坡道接到同一块门前铺地',()=>{
  const {d,step,floor}=inspect('zhenhua')
  assert.ok(d.glass< -3)
  for(const x of [-2.22,0,2.344]){
    for(const z of [.652,-1.817,d.glass+.478])close(step(x,z),floor(x,z)-d.base,.025)
  }
  for(const s of [-1,1])assert.equal(floor(s*3.331,-1.422),null)
  close(step(0,-.83,4.175),3.591,.04)
})

test('哲学学院台阶前铺地齐平，独立柱两侧都能横穿门廊',()=>{
  const {mesh}=inspect('zhenhua'),d=doors.philosophy
  const check=(u,v)=>{
    const p=d.world(u,v)
    close(surface.floor(...p),mesh.y(...p,d.base+1.679),.014)
  }
  for(const x of [-3.983,-.8,0,.7,3.774]){
    for(const z of [.069,-.482,-1.238])check(x,z)
    for(let i=0;i<4;i++)check(x,d.front-d.run*(i+.44)/4)
  }
  for(const v of [-3.526,-8.221]){
    const a=d.world(-8.191,v),[x,z]=d.world(8.191,v)
    const [i,j]=surface.move(a,x-a[0],z-a[1])
    close(Math.hypot(i-x,j-z),0)
    for(const u of [-7.901,-4.929,0,4.12,7.892])check(u,v)
  }
  for(const s of [-1,1]){
    assert.equal(surface.floor(...d.world(s*6.163,-6.662)),null)
    assert.equal(surface.floor(...d.world(s*5.681,-.621)),null)
    assert.equal(surface.floor(...d.world(s*4.196,-11.04)),null)
  }
})

test('文学院东侧宽阶有三段，逐段走上去能从广场绕到哲学学院',()=>{
  const {site,y}=inspect('zhenhua')
  const point=(x,z)=>site.world(x,z)
  let p=point(16.473,44.755)
  const visit=(x,z)=>{
    const [a,b]=point(x,z)
    p=surface.move(p,a-p[0],b-p[1])
    close(Math.hypot(a-p[0],b-p[1]),0)
  }
  const level=doors.philosophy.base-site.base
  for(const [i,f] of eastLevels.entries()){
    const z=(f.n+f.s)*.5
    visit(f.x-2.83,z)
    for(let j=0;j<f.count;j++){
      const x=f.x+(j+.524)*(f.end-f.x)/f.count
      visit(x,z)
      const h=level/3*(i+(j+1)/f.count)+.087
      close(y(x,z,6.181),h)
      close(surface.floor(...p),site.base+h,.095)
      assert.ok(relief.meshHeight(...p)<site.base+h)
    }
    visit(f.right-2.83,z)
  }
  visit(48.892,17.411)
  visit(52.318,4.346)
  visit(52.318,-6.398)
  visit(49.372,-11.04)
})

test('振华楼正面台阶、两道无障碍坡道和门前的平台相连',()=>{
  const {d,step,floor}=inspect('zhenhua')
  for(let j=0;j<4;j++)close(step(0,d.front-d.run*(j+.421)/4),.087+(j+1)*d.rise/4)
  for(const s of [-1,1]) {
    const [a,b]=d.world(s*14.048,2.31),[x,z]=d.world(0,2.31)
    const [u,w]=surface.move([a,b],x-a,z-b)
    close(Math.hypot(x-u,z-w),0)
    for(const t of [7.37,9.201,11.741,12.623])close(step(t*s,2.31),floor(t*s,2.31)-d.base)
  }
})

test('物院扩建楼五层共 22.2 米，底层通过窄道和车道进入院内',()=>{
  const {site,mesh,y}=inspect('physics')
  close(y(16.351,expansion.s-.172),22.2)
  for(const x of [.6,29.623,35.689]){
    const route=x<2?[[x,50.052],[-4.959,47.729],[-4.928,40.415],[x,40.415],[x,8.984]]:[[x,50.052],[x,8.984]]
    let a=site.world(...route[0])
    for(const p of route.slice(1)){
      const b=site.world(...p)
      a=surface.move(a,b[0]-a[0],b[1]-a[1])
      close(Math.hypot(a[0]-b[0],a[1]-b[1]),0)
    }
    for(const z of [17.65,30.22,40.711]){
      const ceiling=mesh.y(...site.world(x,z),site.base+1.11,1)
      assert.ok(ceiling-site.base>3.35&&ceiling-site.base<4.61)
    }
  }
  for(const x of [2.952,27.131,32.738,38.304])assert.equal(surface.floor(...site.world(x,35.826)),null)
})

test('物院扩建楼左端是窗，门前坡道和四级台阶通往同一平台',()=>{
  const {site,y}=inspect('physics')
  const {u,front,back,start,steps,run,paving,level}=additionDoor
  const floor=(x,z)=>surface.floor(...site.world(x,z))
  assert.equal(floor(.641,42.216),null)
  assert.equal(floor(.641,front),null)
  const v=(front+back)/2
  for(const x of [start+.521,-2.148,-.358,.651,2.331,3.591,u])close(y(x,v,2.13),floor(x,v)-site.base)
  for(let j=0;j<4;j++)close(y(u,front+(j+.5)*run/4,1.517),level-j*(level-paving)/4)
  const end=site.world(u,v)
  for(const a of [site.world(start-.918,v),site.world(u,front+7.79)]){
    const [x,z]=surface.move(a,end[0]-a[0],end[1]-a[1])
    close(Math.hypot(x-end[0],z-end[1]),0)
  }
  close(floor(steps-.996,v)-site.base,level)
})

test('物院科技路入口的五级台阶和院牌下的门柱与步行边界对齐',()=>{
  const {site,mesh}=inspect('physics')
  const point=(u,v)=>site.world(...westPhysics.world(u,v))
  const a=point(0,20.101),b=point(0,westGlass+.59)
  const [x,z]=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(x-b[0],z-b[1]),0)
  close(surface.floor(...b),site.base+westRise+.087)
  close(mesh.y(...b,site.base+1.563),site.base+westRise+.087)
  assert.equal(surface.floor(...point(0,westGlass)),null)
  for(const s of [-1,1])assert.equal(surface.floor(...point(westPitch/2*s,0)),null)
  for(let j=0;j<5;j++){
    const q=point(0,westFoot-westRun*(j+.449)/5)
    close(mesh.y(...q,site.base+1.31),site.base+.087+(j+1)*westRise/5)
  }
})

test('物院门厅两列小牌、六根短撑和双扇门分处三个深度',()=>{
  const hall=probe(m=>portalBay(m,0,6))
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
      const x=sign*(1.664+i*.316)
      close(hall.z(x,7.919),.3375)
      // An axial ray goes through the empty centre. Off-centre it
      // reaches the stone returns behind the short struts.
      const opening=hall.z(x-sign*.158,7.919)
      if(i===0)assert.equal(opening,undefined)
      else close(opening,westGlass+.0855)
    }
    for(let j=0;j<5;j++){
      const y=2.21+j*.542
      close(hall.z(sign*2.258,y),westGlass+.165,.033)
      close(hall.z(sign*2.258,y+.285),westGlass+.0855)
    }
    close(hall.z(sign*.112,1.707),westGlass+.224)
  }
})

test('物院扩建楼车道避开宽柱，新楼雨棚覆盖正门，院牌前的台阶在花坛内',()=>{
  const {site,mesh,d}=inspect('physics')
  assert.equal(surface.floor(...site.world(frontPier.x,frontPier.v)),null)
  for(const a of [-1,1])assert.notEqual(surface.floor(...site.world(frontPier.x+a*1.282,frontPier.v)),null)
  close(mesh.y(...d.world(1.125,2.176),site.base+1.782,1)-site.base,3.838)
  const bed=new Frame(board.x,board.z,board.edge)
  for(const x of [-3.7,-1.81,.724,2.296]){
    const wall=site.world(...bed.world(x,2.464))
    assert.equal(surface.floor(...wall),null)
    assert.notEqual(surface.floor(...site.world(...bed.world(x,3.762))),null)
    close(mesh.y(...wall,site.base+1.793)-relief.meshHeight(...site.world(board.x,board.z)),.447)
  }
  const base=relief.meshHeight(...site.world(...bust))+.052
  for(const v of [2.275,2.529,2.779]){
    const q=site.world(bust[0]-v,bust[1]+.61)
    close(mesh.y(...q,base+.463)-base,.239-(v-2.23)*.294/.601)
  }
})

test('物院老楼北端在两层门厅背后，仪器小间高出平台，十二对窗各有独立挑梁',()=>{
  const {site,mesh,y}=inspect('physics')
  const {l,n,top}=labWing
  close(y(l+5.833,westPhysics.z+.73),top+5.911)
  close(y(l+4.931,6.117),top-.22)
  close(y(l-1.227,13.46),top+.012)
  assert.equal(lastPier-firstPier,7*westPitch)
  for(let j=1;j<=12;j++){
    const z=n+.219+5.767*j
    const soffit=mesh.y(...site.world(l-.947,z),site.base+17,1)
    close(soffit-site.base,top-1.666)
    close(mesh.y(...site.world(l-.947,z+1.691),site.base+17,1)-site.base,top-1.377)
  }
  for(let j=0;j<=7;j++){
    const [x,z]=site.world(...westPhysics.world(firstPier+j*westPitch,0))
    assert.equal(surface.floor(x,z),null)
  }
})

test('喻鹏楼两翼高出中部，学府东路一侧的两级台阶通到内凹门厅',()=>{
  const {y,step,d,floor}=inspect('advanced')
  close(d.rise,yupengEntry.rise)
  for(const s of [-1,1]){
    assert.equal(floor(s*yupengPiers,-1.996),null)
    const wing=y(...yupeng.world(s*19.27,21.465))
    const terrace=y(...yupeng.world(s*3.904,15.899))
    assert.ok(wing>38&&wing<43&&wing-terrace>2.71)
  }
  for(let j=0;j<2;j++)close(step(0,d.front-d.run*(j+.5)/2),.087+d.rise*(j+1)/2)
  close(step(0,-.344),floor(0,-.344)-d.base)
})

test('喻鹏楼塔楼的退进和当代楼跨过台阶的平台留出行人净空',()=>{
  const {site,mesh,y}=inspect('advanced')
  const {half,depth,tower,recess}=yupengWing
  const {ground,pitch}=yupengLevels
  const pos=(u,v)=>site.world(...yupeng.world(u,v))
  const ceiling=p=>mesh.y(...p,site.base+1.576,1)-site.base
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=(half+tower)*s/2,z=(depth-recess*.5)*t
    assert.notEqual(surface.floor(...pos(x,z)),null)
    assert.equal(surface.floor(...pos(x,(depth-recess-.19)*t)),null)
    assert.equal(surface.floor(...pos((half-1)*s,z)),null)
    close(ceiling(pos(x,z)),ground-.021)
  }
  // Middle section terminates after the seventh floor before the tiled apron.
  close(y(...yupeng.world(.649,16.06),ground+pitch*6+.129),ground+pitch*6+.039)
  close(ceiling(site.world((stairs.l+stairs.r)/2,stairs.n+.46)),studyRise-1.16)
})

test('当代楼外檐低、内檐高。穿过花墙可以横穿首层，也能经两段台阶到内院',()=>{
  const {y,site}=inspect('advanced')
  const floor=(u,v)=>surface.floor(...site.world(u,v))
  const arrive=(a,b)=>{
    const p=site.world(...a),q=site.world(...b),r=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(Math.hypot(r[0]-q[0],r[1]-q[1]),0)
  }
  const low=y(1.8,-64.762),high=y(1.81,-50.33)
  assert.ok(low>23&&low<25&&high>28&&high<30)
  for(const x of screenX){
    assert.equal(floor(x,-71.79),null)
    assert.notEqual(floor(x,-69.12),null)
    assert.equal(floor(x,-66.935),null)
    assert.equal(floor(x,-55.61),null)
  }
  arrive([-5.89,-69.12],[18.535,-69.12])
  arrive([porchCentre,-82.019],[porchCentre,-64.324])
  arrive([porchCentre,-64.324],[porchCentre,-45.25])
  arrive([porchCentre,-45.25],[36.616,-45.25])
  arrive([4.153,-45.25],[4.153,-12.619])
  const rise=studyRise-.087
  for(let i=0;i<36;i++){
    const v=stairs.n+stairFlight*(i+.52)/18+(i>=18?stairGap:0)
    close(y(4.153,v,i<7?3:7),.087+rise*(i+1)/36)
    close(floor(4.153,v)-site.base,.087+rise*(i+.52)/36)
  }
  close(y(3.547,-15.63,7),studyRise)
  close(floor(3.547,-15.63),site.base+studyRise)
})

test('当代楼竖板从深窗向外收窄，空心陶板在窗前连续，山墙上的铜字突出墙面',()=>{
  const w=3.738,bay=probe(m=>outer(m,2*w+.33,2,false))
  const nose=bay.z(0,15.2),glass=bay.z(1.46,15.2),cheek=bay.z(.321,15.2)
  assert.ok(nose>1.1&&glass<.133&&cheek>glass+.43&&cheek<nose-.23)
  assert.ok(bay.z(1.36,13.327)>nose)
  const relief=probe(studyName)
  close(relief.z(-.12,19.449),.373)
  close(relief.z(-.014,16.88),.373)
  assert.equal(relief.z(-.1,17.694),undefined)
})

test('当代楼侧廊沿玻璃墙通到服务中心，检查三步台阶、悬空平台和玻璃楼梯间',()=>{
  const {site,mesh,y}=inspect('advanced')
  const height=(x,z)=>surface.floor(...site.world(x,z))
  for(const v of [-42.992,-41.608,-37.166,-32.119,-26.015])
    assert.notEqual(height(15.54,v),null)
  assert.equal(height(21.113,-48.193),null)
  assert.notEqual(height(26.084,-51.681),null)
  assert.equal(height(26.084,-52.99),null)
  for(let i=0;i<3;i++)close(y(26.493,-49.317-.423*i,2),.168+.122*i)
  close(height(26.493,-51.14)-site.base,.412)
  close(mesh.y(...site.world(2.419,-47.827),site.base+1.589,1)-site.base,4.163)
  const names=buildings.get('advanced').labels.map(l=>l.words.replaceAll('\n',''))
  assert.ok(names.includes('综合事务服务中心'))
})

test('高研楼红砖窗下有两层玻璃，门洞横穿下层，两侧墙体仍能挡住行人',()=>{
  const {site,mesh}=inspect('advanced')
  for(const x of [-2.217,1.076,6.519]){
    const a=site.world(x,25.278),b=site.world(x,4.211)
    const end=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(end[0]-b[0],end[1]-b[1]),0)
    close(mesh.y(...site.world(x,13.496),site.base+1.561,1)-site.base,8.514)
  }
  for(const x of [-8.911,13.128])assert.equal(surface.floor(...site.world(x,11.476)),null)
})

test('喻鹏楼院名字面比墙缝高，九层退台上三组排气筒高于端部的矮组',()=>{
  const {y}=inspect('advanced')
  const title=probe(m=>yupengName(m,0))
  close(title.z(-2.92,1.65),.549)
  close(title.z(-.661,1.262),.454)
  for(const s of [-1,1]){
    const lower=y(...yupeng.world(s*16.912,15.959))
    for(const v of [-18.79,-5.951,6.417]){
      const higher=y(...yupeng.world(s*16.975-1.423,v))
      close(higher-lower,.587)
    }
  }
})

test('雷军科技楼从高楼到门厅再上到折角院楼，院内露天，石书花坛两侧能通过',()=>{
  const {site,d,floor,y,step}=inspect('leijun')
  assert.ok(y(-47.87,0)>towerTop+5.8)
  close(y(-14.668,24.28),hallLevel)
  assert.ok(y(12.543,23.135)>bridgeLevel&&y(12.543,23.135)<bridgeLevel+.244)
  for(const [x,z] of [[56.017,21.441],[60.674,2.634],[0,-25.798]])assert.ok(y(x,z)>mathEave+1.14)
  assert.ok(y(0,0)<.14)
  assert.ok(surface.floor(...site.world(0,0))!==null)
  assert.equal(floor(0,bookZ),null)
  assert.ok(step(0,bookZ-.447,4.218)>2.875)
  for(const s of [-1,1]){
    assert.ok(step(s*1.214,bookZ+.146,4.218)>3.012)
    // A pitched spread opens toward the drive. The fore-edge stands out from the fold.
    assert.ok(step(s*1.214,bookZ+.21,4.218)-step(s*.084,bookZ+.21,4.218)>1.746)
    assert.equal(floor(s*4.947,13.749),null)
    assert.notEqual(floor(s*7.819,13.749),null)
    assert.notEqual(floor(s*5.69,10.89),null)
  }
  const rows=grounds.get('leijun').labels.filter(v=>v.profile)
  assert.equal(rows.length,2)
  for(const v of rows){
    assert.equal(v.profile.length,15)
    assert.ok(v.profile.every(p=>p.every(Number.isFinite)))
    assert.match(v.words,/计算机/)
  }
  for(const x of colonnade)assert.equal(floor(x,.581),null)
  const h=.087+hall.rise
  close(step(0,d.glass+.342),h)
  close(step(0,d.front-.749*d.run),h)
  close(step(0,d.front-.249*d.run),h-hall.rise/2)
})

test('雷军科技楼的四块院牌分挂在四根柱上，院内柱列和石球与碰撞边缘一致',()=>{
  const {site,floor}=inspect('leijun')
  const labels=buildings.get('leijun').labels
  for(const [i,name] of ['机器人学院','数学与统计学院','武汉数学与智能研究院','湖北应用数学中心'].entries()){
    const sign=labels.find(l=>l.words.replaceAll('\n','')===name)
    assert.ok(sign,name)
    const [u,v]=site.local(sign.pos[0],sign.pos[2])
    close(u,hall.u+colonnade[i])
    close(v,hall.v+1.221)
    assert.equal(floor(colonnade[i],1.06),null)
  }
  for(const u of [-2.862,-.819,1.391])assert.equal(floor(u,30.398),null)
  assert.notEqual(floor(.271,30.398),null)
  for(const {face,posts} of courtScreens){
    const ground=u=>surface.floor(...site.world(...face.world(u,.752)))
    for(const x of posts.slice(1,-1))assert.equal(ground(x),null)
    for(let i=1;i<posts.length;i++)assert.notEqual(ground((posts[i-1]+posts[i])/2),null)
  }
})

test('雷军科技楼金字墙在转角接上两列退窗，窗台落在墙面以内',()=>{
  const {y}=inspect('leijun')
  for(const z of [19.968,23.738]){
    for(let j=4;j<8;j++){
      const sill=.648+j*3.896
      close(y(-31.622,z,sill+2.49),sill+.066)
    }
  }
  for(const z of [18.67,22.137,26.311])close(y(-31.622,z,33.328),32.535)
})

test('雷军科技楼南面九列窗退进墙身，半敞平台上方的双层玻璃有七扇向外支起的窗',()=>{
  const {y,skin}=inspect('leijun')
  for(const x of [9.597,13.293,16.987,20.681,24.375,48.626,52.851,57.076,61.301]){
    close(y(x,27.463,7.3),5.589)
  }
  close(y(35.8,26.368,7.8),4.717)
  close(y(35.8,27.418,9.23),8.884)
  for(const [j,h] of [[1,9.697],[3,9.697],[4,9.697],[3,11.501],[4,11.501],[11,9.697],[12,9.697]]){
    const x=35.837+18.178*((j+.5)/14-.5)
    const z=27.643-.392
    close(y(x,z,h+.673),h+.279,.045)
    assert.equal(skin(x,z,h+.673),Skin.glass)
  }
})

test('本科生院的南北入口能走到雨棚下，两级石阶、圆柱和门槛与步行区相合',()=>{
  const {site,y,mesh}=inspect('hongyi')
  const q=officeDoor,h=.087+q.rise
  for(const f of [northOffice,southOffice]){
    const world=(x,v)=>site.world(...f.world(x,v))
    const floor=(x,v)=>surface.floor(...world(x,v))
    const level=(x,v)=>mesh.y(...world(x,v),site.base+2)-site.base
    for(const x of [-canopyColumn,canopyColumn])assert.equal(floor(x,columnZ),null)
    assert.ok(y(...f.world(0,curtainZ-.654))>officeCurtain)
    close(y(...f.world(0,-3.758)),hoodTop+.006)
    close(y(...f.world(0,-1.408)),hoodTop+.006)
    assert.equal(floor(0,q.glass),null)
    close(floor(0,q.glass+.72),site.base+h)
    close(level(0,-1.43),h)
    const l=q.glass+q.apron
    close(level(0,l+.227*q.run),h)
    close(level(0,l+.741*q.run),h-q.rise*.5)
    close(floor(0,l+.5*q.run),site.base+h-q.rise*.5)
    const p=world(0,q.glass+.602),v=world(0,l+q.run+.83)
    const x=surface.move(v,p[0]-v[0],p[1]-v[1])
    close(Math.hypot(x[0]-p[0],x[1]-p[1]),0)
  }
  for(const {frame:f,depth:d} of officeWings){
    const roof=y(...f.world(0,-d/2))
    assert.ok(roof>22&&roof<officeCurtain-1)
    assert.equal(officeLevels,7)
    for(let i=0;i<6;i++){
      const sill=officeRim+i*officePitch+ribbonHeight
      close(y(...f.world(0,-.361),sill+.42),sill)
    }
    assert.ok(y(...f.world(0,-.36))>y(...f.world(0,-d/2)))
  }
})

test('本科生院楼名有独立字面，三块长牌各在一根方柱上，前场的石球可绕开',()=>{
  const title=probe(officeName)
  // “本”字竖笔的上端和“科”字长竖的下端。
  close(title.z((87-134)/166,4.052+(126-64)/166),.061)
  close(title.z((294-134)/166,4.052+(126-154)/166),.061)
  const {site,floor}=inspect('hongyi')
  const posts=[]
  for(const name of ['武汉大学弘毅学堂','国家多媒体软件工程技术研究中心','武汉大学科技期刊中心']){
    const plaque=buildings.get('hongyi').labels.find(l=>l.words.replaceAll('\n','')===name)
    assert.ok(plaque,name)
    posts.push(site.local(plaque.pos[0],plaque.pos[2])[0])
  }
  close(posts[1]-posts[0],2.992)
  close(posts[2]-posts[1],2.992)
  for(const [x,z] of [[3.633,7.138],[3.187,10.194]]){
    assert.equal(floor(x,z),null)
    for(const s of [-1,1])assert.notEqual(floor(x+s*.966,z),null)
  }
})

test('本科生院九列玻璃不被屋面板切断，四扇上悬窗下端离开幕墙',()=>{
  const {y,skin}=inspect('hongyi')
  close(curtainFace(curtainHalf)-curtainFace(0),.107)
  for(const q of [-3,0,3]){
    const u=q*2*curtainHalf/9
    assert.ok(y(u,curtainFace(u)+.311)<5)
    assert.ok(y(u,curtainFace(u)-.439)>officeCurtain)
  }
  for(const [i,j] of [[1,11],[3,8],[5,8],[5,2]]){
    const u=(i-4)*2*curtainHalf/9
    const low=hoodTop+.778+officePitch*(Math.floor(j/3)+.75)
    const z=curtainFace(u)+.104
    close(y(u,z,low+.71),low+officePitch*.125,.031)
    assert.equal(skin(u,z,low+.71),Skin.glass)
  }
})

test('马院西门在低翼，灰瓦中楼高出一层，后院地面能走到两座花坛之间',()=>{
  const {d,site,y,step,floor}=inspect('marxism')
  const h=.087+westPortal.rise
  assert.ok(d.localFrame.x>hallR)
  for(let i=0;i<4;i++){
    const v=d.landing+(i+.5)*d.run/4
    close(step(0,v),h-d.rise*i/4)
    close(floor(0,v),site.base+h-d.rise*(i+.5)/4)
  }
  const crest=y((hallL+hallR)/2,(hallFront+hallRear)/2)
  assert.ok(crest>highEave+hallRise+.535)
  for(const {x} of flanks)assert.ok(crest>y(x,0)+7)
  for(const x of [westEntry.left+.294,westEntry.center,westEntry.right-.287])
    close(y(x,westPortal.v+.953,6),westEntry.top+.014)
  assert.ok(westEntry.center>(westEntry.left+westEntry.right)/2+.6)
  for(const x of [-14,-7.7,3.5])assert.ok(surface.floor(...site.world(x,.8))>site.base-.2)
  for(const z of [6.3,-4.75])assert.equal(surface.floor(...site.world(-7.66,z)),null)
  assert.ok(y(1,-14)>4&&y(1,-14)<5)
})

test('马院十开间窗扇位于粉墙内，末窗到花孔之间留整段白墙',()=>{
  const {z}=probe(m=>marxism({m}))
  const {first,spacing,count}=hallBays
  close(first,14.59)
  assert.equal(count,10)
  for(let i=0;i<count;i++){
    const x=first-i*spacing
    for(const h of [2.157,6.318,9.784,14.033]){
      close(z(x+.271,h,28),hallFront-.153)
      close(z(x+.942,h,28),hallFront)
    }
  }
  close(z(16.873,14.14,28),hallFront)
  const cx=hallR-1.793,cy=14.14
  close(z(cx,cy,28),hallFront-.143)
  for(let k=0;k<6;k++){
    const u=.309*Math.sin(k*Math.PI/3),v=.287*Math.cos(k*Math.PI/3)
    close(z(cx+u,cy+v,28),hallFront-.143)
    close(z(cx+u*.522,cy+v*.522,28),hallFront+.053)
  }
})

test('马院金字从铜色檐面凸起，三道门的上窗各自带帘',()=>{
  const title=probe(facultyScript)
  const {z}=probe(m=>marxism({m}))
  const {center,spacing,top,under,front}=westEntry
  for(const [a,b] of [[80,84],[350,176],[520,111],[757,63],[967,100],[1170,62],[1320,139]]){
    const x=(a-745)/344,y=(119-b)/341
    close(title.z(x,y),.049)
    close(z(center-.112+x,(top+under)/2+y,25),westPortal.v+front+.066)
  }
  for(const x of [center-spacing,center,center+spacing]){
    close(z(x+.37,2.975,23),westPortal.v+westPortal.glass)
    for(const y of [5.981,9.872]){
      const plane=z(x+.38,y,23)
      assert.ok(plane<westPortal.v-.185&&plane>westPortal.v-.216)
    }
  }
})

test('人文馆转角的两列小窗错层布置，斜墙后面是两方低露台',()=>{
  const {y,z}=probe(m=>humanities({m}))
  for(const s of [-1,1]){
    const x=clockAxis+s*26.289
    for(const h of [-2.17,1.362,4.846,9.318])close(z(x+.314,h,35),face+.046)
    close(z(x+.314,13.052,35),face)
    close(z(clockAxis+s*30.256,13.052,35),face+.046)
    close(y(clockAxis+s*23,22.469),19.537)
    close(y(clockAxis+s*29,22.469),23.276)
  }
})

test('人文馆塔顶四组长柜和两组双圆格栅分列深槽两端，钢架升过柜顶',()=>{
  const {y}=probe(clockRoof)
  const h=clockTop-.976
  for(const [x,z,rise] of [[.51,-3.983,2.826],[-2.41,-2.46,2.948],[2.401,3.614,2.841],[-2.374,2.949,2.835],
    [2.25,-4.03,2.297],[-2.46,-3.657,2.297]])close(y(x,z),h+rise)
  close(y(-1.013,-3.52),h+6.749)
  close(y(0,0),h+.008)
  assert.ok(y(.56,5.626)<h&&y(.56,5.626)>y(.56,6.374))
  assert.ok(y(4.627,0)>y(5.419,0))
})

test('人文馆的三字门题、双道防撞条和三组对开门落在两层立面上',()=>{
  const title=probe(hallSign)
  const {z}=probe(humanPorch)
  for(const [a,b] of [[100,121],[429,61],[743,86]]){
    const x=(a-439)/404,y=(77-b-(a-439)*.009)/404
    close(title.z(x,y),.032)
    close(z(x,4.266+y,34),30.021)
  }
  const glass=hallEntry.v+hallEntry.glass
  close(firstStep-glass,4.01)
  for(const x of [-1.606,0,1.606]){
    close(z(x,raised+1.2,29.1),glass+.079)
    close(z(x+.315,raised+1.2,29.1),glass)
    close(z(x+.125,raised+1.2,29.1),glass+.1965)
  }
  for(const h of [1.401,1.504])close(z(4.853,raised+h,29.1),glass+.109)
})

test('人文馆方钟的十二枚刻度高于盘面，时针与分针分层架在刻度之前',()=>{
  const {z}=probe(clock)
  const read=(hour,r)=>z(Math.sin(hour*Math.PI/6)*r,Math.cos(hour*Math.PI/6)*r)
  for(let i=0;i<12;i++){
    assert.ok(read(i,.991)>.21)
    assert.ok(read(i+.5,1.067)<.2)
  }
  assert.ok(read(5.05,.615)>.25)
  assert.ok(read(.6,.832)>.31)
  assert.ok(z(0,0)>.35)
})

test('人文馆方钟塔与地下会堂高差 38.95 米，九处竖窗下可走入南北回廊',()=>{
  const {site,y,mesh}=inspect('humanities')
  const point=(x,z)=>site.world(clockAxis+x,z)
  close(clockTop-basement,38.95)
  close(y(clockAxis,18),clockTop-.968)
  close(y(clockAxis+.753,17.5225+4.488),clockTop+.043)
  assert.equal(slits.length,9)
  for(const x of slits)close(y(clockAxis+x,face-.561),parapet-.183)
  for(let i=0;i<hallEntry.count;i++){
    const v=firstStep+(i+.5)*hallEntry.run/hallEntry.count
    close(y(clockAxis,v,3),raised-i*(raised-bridge)/hallEntry.count)
    close(surface.floor(...point(0,v)),site.base+raised-(i+.5)*(raised-bridge)/hallEntry.count)
  }
  for(const s of [-1,1]){
    const u=11.403*s
    const enter=point(0,26.322),turn=point(u,26.322),stop=point(u,10.66)
    const move=(a,b)=>surface.move(a,b[0]-a[0],b[1]-a[1])
    const p=move(move(enter,turn),stop)
    close(Math.hypot(p[0]-stop[0],p[1]-stop[1]),0)
    for(let v=11;v<30;v+=.832) {
      close(y(clockAxis+u,v,3),surface.floor(...point(u,v))-site.base,.141)
      assert.ok(!(mesh.y(...point(u,v),site.base+2,1)<site.base+3.92))
    }
    for(const x of [6.046,9.174])assert.equal(surface.floor(...point(x*s,30.008)),null)
    assert.equal(surface.floor(...point(u,face)),null)
  }
})

test('人文馆前两处下沉院落，侧梯折转到地下层，步行高度与每级踏面相接',()=>{
  const {site,y}=inspect('humanities')
  const {edge,width,run,turn,top,bottom}=stair
  for(const s of [-1,1]){
    const point=(x,z)=>site.world(clockAxis+x*s,z)
    const stop=(x,z,h,expected)=>{
      close(surface.floor(...point(x,z))-site.base,h)
      close(y(clockAxis+s*x,z,2),expected)
    }
    const u=edge+width/2,v=turn-width/2
    const dy=(bridge-basement)/(bottom+top)
    for(let i=0;i<top;i++)stop(u,well.f-(i+.5)*(well.f-turn)/top,bridge-dy*(i+.5),bridge-dy*i)
    for(let i=0;i<bottom;i++)stop(edge-run*(i+.5)/bottom,v,landingHeight-dy*(i+.5),landingHeight-dy*i)
    let p=point(u,well.f+1.337)
    for(const q of [point(u,v),point(11.713,v)]){
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(p[0]-q[0],p[1]-q[1]),0)
    }
    close(surface.floor(...p),site.base+basement)
  }
})

test('佩松楼三层窗退进粉墙，金属罩的十二道横片下方和中间留空',()=>{
  const {z,y}=probe(m=>journalism({m}))
  const {x,z:face,pitch}=peisong
  for(const u of [x-pitch,x,x+pitch]){
    close(z(u+.206,10.425,24),face-.102)
    close(z(u+.749,10.425,24),face)
  }
  for(const s of [-1,1]){
    const u=x+s*pitch/2
    for(let i=0;i<12;i++){
      const h=7.883+i*.102
      close(z(u,h+.032,24),face+.701)
      close(z(u,h+.084,24),face+.133)
    }
    assert.ok(y(u,face+.46,9.032)<5.51)
  }
  close(y(x,13.754,21),17.833)
})

test('佩松楼横额退到四柱之后，右边一对玻璃门外开，门扇处不能穿过',()=>{
  const {z}=probe(m=>journalism({m}))
  const {floor}=inspect('journalism')
  const {x,z:front,pitch,post}=peisong
  for(const s of [-1,1]){
    const u=x+s*pitch/2
    close(z(u,2.517,26),front+post+.3)
    assert.equal(floor(u-x,post),null)
    close(floor(u-x,1.767)-doors.journalism.base,.544)
    close(floor(pitch+s*.713,1.404)-doors.journalism.base,.544)
  }
  assert.equal(floor(pitch+.713,.84),null)
  close(floor(pitch-.713,.84)-doors.journalism.base,.544)
  assert.ok(z(x+pitch+.78,1.617,23)>front+.667)
  close(z(x+pitch-.277,1.633,23),front+.213)
  assert.ok(z(x+pitch+.254,1.627,23)<front-2)
  close(z(x,4.842,26),front+post+.209)
  close(floor(pitch,.61)-doors.journalism.base,.544)
  const {site}=doors.journalism
  for(const side of [-1,1]){
    const u=highStair.x+side*highStair.stone
    assert.equal(surface.floor(...site.world(u,40.36)),null)
    assert.ok(surface.floor(...site.world(u+side*.31,40.36))!==null)
  }
})

test('佩松楼两段石阶能从院名石两侧走上门廊，刻字顺着石板倾斜',()=>{
  const {site,y,step,floor,d,skin}=inspect('journalism')
  const plaque=grounds.get('journalism').labels
  assert.deepEqual(plaque.map(p=>p.words),['武汉大学','新闻与传播学院','SCHOOL OF JOURNALISM','& COMMUNICATION','SJC'])
  for(const {basis,pos} of plaque){
    const [right,up]=basis
    close(right[1],0)
    assert.ok(up[1]>.36&&up[1]<.48)
    close(Math.hypot(...up),1)
    const [u,v]=site.local(pos[0],pos[2])
    assert.equal(surface.floor(pos[0],pos[2]),null)
    close(y(u,v,1),pos[1]-site.base-.021)
  }
  const h=(x,z)=>surface.floor(...site.world(x,z))
  for(const u of [-2.613,5.366]){
    const start=site.world(u,50),end=site.world(u,37.266)
    const [a,b]=surface.move(start,end[0]-start[0],end[1]-start[1])
    close(a,end[0]); close(b,end[1])
    for(const [z,run,level] of [[39.047,3.467,.087],[44.656,3.869,-1.503]]){
      for(let i=0;i<10;i++){
        const v=z+(i+.5)*run/10
        close(y(u,v,1.2),level-i*.159)
        close(h(u,v)-site.base,level-i*.159)
        assert.ok(relief.meshHeight(...site.world(u,v))<h(u,v))
      }
    }
  }
  for(let i=0;i<3;i++){
    const v=d.landing+(i+.5)*d.run/3
    close(floor(0,v)-site.base,step(0,v))
  }
  assert.equal(floor(1.54,2.13),null)
  assert.equal(skin(-3,16.18),Skin.roof)
  assert.equal(skin(1.3,-22.29),Skin.paving)
  assert.ok(y(-5.44,.023)<.5)
})

test('社会学院玻璃门退入深廊，门柱与台阶仍在原位，透过拉手能望见后门',()=>{
  const {d,step,floor,site}=inspect('sociology')
  close(d.front,2.614)
  close(d.glass,-1.42)
  for(const x of [-1.716,0,1.716]){
    close(step(x,-.893,.75),.232)
    close(floor(x,-.994)-site.base,.232)
    assert.equal(floor(x,-1.561),null)
  }
  const {z,y}=probe(streetEntrance)
  for(const s of [-1,1]){
    close(z(s*3.068,1.808),2.304)
    close(z(s*1.476,1.723),-1.403)
    close(z(s*.077,1.641),-1.31)
    close(z(s*1.194,1.641,-2),-7.763)
    close(y(s*1.58,1.562,3,1),3.37)
  }
  close(z(.49,2.53),-7.705)
  assert.equal(z(.501,1.733),undefined)
})

test('社会学院门廊两角收向回纹石脊，筒瓦越过门柱和最外一级石阶',()=>{
  const {z,y}=probe(streetEntrance)
  for(const s of [-1,1]){
    close(y(s*2.403,1.947,3,1),3.412)
    close(z(s*4.027,3.856),2.916,.036)
    assert.ok(y(3.086*s,1.989)>4.84)
  }
  assert.ok(z(.002,3.639)>2.842)
  close(y(0,2.512,3.357),.232)
})

test('社会学院沿湖滨路转弯，门槛一级，两翼之间是露天小院',()=>{
  const {site,d,y,step,floor,skin}=inspect('sociology')
  close(d.localFrame.x,-10.85)
  close(d.localFrame.z,12.88)
  close(floor(0,2.43)-site.base,.232)
  for(const z of [2.43,1.77,.36,-.407]){
    close(step(0,z,1.71),.232)
    close(floor(0,z)-site.base,.232)
  }
  for(const s of [-1,1]){
    assert.equal(floor(3.068*s,1.979),null)
    assert.equal(floor(2.579*s,-.38),null)
    close(floor(1.62*s,-.38)-site.base,.232)
  }
  for(const theta of [-1.42,-1.023,-.703,-.434,-.094]){
    const x=2.532+18.52*Math.sin(theta),z=.907+18.52*Math.cos(theta)
    const h=y(x,z)
    assert.ok(h>7.49&&h<8.17)
  }
  assert.equal(skin(-13.713,-9.22),Skin.paving)
  assert.ok(y(11.411,-6.532)-y(-13.713,-9.22)>3.4)
  assert.ok(y(-1.481,1.467)<.4)
})

test('枫园两院共轴，门廊各八级，台阶、门前平台和贯通两院的步行线吻合',()=>{
  const a=inspect('lawschool'),b=inspect('languages')
  for(const {d,step,floor} of [a,b]){
    for(const x of [-1.2,0,1.2]){
      for(let i=0;i<8;i++){
        const z=d.front-(i+.5)*d.run/8
        close(step(x,z),.087+(i+1)*d.rise/8)
        close(floor(x,z),d.base+.087+(i+.5)*d.rise/8)
      }
      close(step(x,d.landing-.23),1.456)
      close(floor(x,d.landing-.23),d.base+1.456)
    }
    for(const x of [-10,-4.29,4.29,10])assert.equal(floor(x,1.82),null)
  }
  const p=a.d.world(0,1.07),q=b.d.world(0,1.07)
  const walk=surface.move(p,q[0]-p[0],q[1]-p[1])
  close(Math.hypot(q[0]-walk[0],q[1]-walk[1]),0)
  // The north and south returns are both one floor short of the nave.
  assert.ok(a.y(43.349,-23.247)>22&&a.y(43.349,-23.247)<24.369)
  assert.ok(a.y(0,-8)>27.631)
  assert.ok(a.y(-2.162,23.893)<14)
  // Measure the rim separately from the lower roof within the walls.
  close(b.y(42.19,19.822),squareTower.top+.02)
  close(b.y(42.19,14.023),squareTower.lintel+.492)
  assert.ok(b.y(-29.94,28.632)<24.538)
})

test('外院方塔顶层留通孔，转角玻璃在横栏之后，前窗向下接到石墙',()=>{
  const {z,y}=probe(squareStair),{x,z:f,w,deck,lintel}=squareTower
  for(const s of [-1,1]){
    const u=x+w*.235*s
    assert.equal(z(u+.241,deck+1.936),undefined)
    close(z(u,deck+.976),f-.177)
    close(y(u,f-.218,deck+1.622,1),lintel)
    close(z(u+.214,lintel+.861),f+.148)
  }
  close(z(x+w*.235+.286,18.124),f-.093)
  close(z(x-w*.235,18.124),f+.144)
  const {floor}=inspect('languages')
  for(const t of [squareTower,stairLantern]){
    assert.equal(floor(t.x,t.z-.68),null)
    assert.ok(Number.isFinite(floor(t.x,t.z+1.218)))
  }
})

test('外院左侧玻璃楼梯间梁下通透，后楼天线分两排，接收平台低于正檐',()=>{
  const {x,z:f}=stairLantern,{z}=probe(glazedStair)
  close(z(x+.213,12.642),f-.093)
  close(z(x+.38,26.823),f-.921)
  assert.equal(z(x,25.017),undefined)
  const {y}=probe(receiverDeck)
  close(y(37,-10),19.681)
  for(const x of [34.385,39.377])for(const v of [-16.714,-12.125])assert.ok(y(x,v)>21.08)
  assert.ok(y(39.377,-7.579)>21.08)
})

test('外院玻璃门的四支拉手成对分布，圆灯贴顶，双侧窗帘退在窗框之后',()=>{
  const {z,y}=probe(m=>frontBlock(m,false))
  for(const s of [-1,1]){
    for(const u of [.836,1.002])close(z(s*u,2.809),.648)
    close(y(1.553*s,1.983,3,1),5.344)
    close(y(1.016*s,1.983,3,1),5.437)
    assert.ok(z(s*2.784,7.716)<z(s*4.02,7.731)-.572)
  }
})

test('法学院外框侧窗由玻璃砖砌成，两道窄窗之间为实体墙，铜字横额向前凸出',()=>{
  const {z}=probe(m=>frontBlock(m,true))
  for(const s of [-1,1]){
    for(const level of [8.302,11.723])close(z(s*9.934,level),1.397)
    close(z(s*9.934,10.388),1.506)
    close(z(s*11.299,9.185),1.506)
    close(z(s*4.337,5.654)-z(s*11.299,9.185),1.473)
    close(z(s*3.127,11.1),2.979)
  }
  assert.ok(z(-5.873,14.451)-z(-5.873,14.764)>.031)
})

test('法学院圆灯成对悬在顶棚之下，玻璃门与楼上窗台都有退进',()=>{
  const {z,y}=probe(m=>frontBlock(m,true))
  for(const s of [-1,1]){
    close(y(s*1.502,1.887,3,1),5.463)
    close(y(s*1.038,1.887,3,1),5.821)
    close(z(s*.51,2.309),.417)
    assert.ok(z(s*.11,7.441)<z(s*.808,5.972)-.537)
  }
})

test('法学院两侧坡道都能折返，不穿扶手，折返点与横向平台同高',()=>{
  const {d,step,floor}=inspect('lawschool')
  for(const s of [-1,1]){
    let p=d.world(14*s,8.31)
    for(const [x,z] of [[14,6.48],[17.33,6.48],[21.279,6.48],[21.279,4.555],
      [17.33,4.555],[14,4.555],[14,2.997],[12,2.997],[.65,3.297]]){
      const q=d.world(s*x,z)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
      close(floor(s*x,z)-d.base,step(s*x,z))
    }
    assert.equal(floor(s*17.33,5.541),null)
  }
})

test('亮胜楼门前六级，台阶两侧的圆柱有实体，左边坡道能转入门厅平台',()=>{
  const {floor,step,d}=inspect('economics')
  for(let i=0;i<6;i++){
    const z=d.front-(i+.45)*d.run/6
    close(step(1.26,z),.087+(i+1)*ems.rise/6)
    close(floor(1.26,z)-d.base,.087+(i+.45)*ems.rise/6)
  }
  for(const s of [-1,1])assert.equal(floor(ems.frontPier*s,frontCol),null)
  const u=(emsRamp.inside+emsRamp.outside)/2
  let p=d.world(u,emsRamp.end+.04)
  const next=(x,z,h)=>{
    const q=d.world(x,z)
    close(floor(x,z)-d.base,h)
    close(step(x,z),h)
    p=surface.move(p,q[0]-p[0],q[1]-p[1])
    close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
  }
  for(let i=0;i<49;i++){
    const z=emsRamp.end-.084-i*.207
    next(u,z,rampHeight(z))
  }
  // Turn below the end of the handrail and skirt the marble plinth.
  for(let i=0;i<=20;i++)next(u+i*.141,1.582,stage)
  for(let i=0;i<=31;i++)next(-5.751+i*.185,2.578,stage)
})

test('经管院塔顶是透空的，弧形报告厅从灰墙到顶盖都循同一个圆心',()=>{
  const {site,y}=inspect('economics')
  const {x,z,eave}=emsTower
  assert.ok(y(x+2.58,z+9.124)>eave)
  assert.ok(y(x+.89,z+3.794)<eave)
  assert.ok(y(-16.838,-1.869)>26.6)
  for(const a of [.153,.491,.888,1.313,1.488]){
    const wall=arcPoint(a,29.21)
    close(y(...wall),11.437)
    const q=site.world(...wall)
    assert.equal(surface.floor(...q),null)
    assert.ok(y(...arcPoint(a,26.482))>12.23)
    assert.ok(y(...arcPoint(a,30.137))<1.047)
  }
})

test('亮胜楼方塔中间两扇通长窗，外侧五段玻璃砖，西侧三枚金字向外凸出',()=>{
  const {x,z:f,w}=emsTower
  const {z}=probe(emsBlock)
  for(const h of [7.28,10.71,15.832,19.15,23.54]){
    for(const s of [-1,1])close(z(x+s*2.71,h,19),f+w/2+.038)
    close(z(x,h,19),f+w/2+.187)
  }
  for(const h of [9.45,13.52,17.65,21.67])for(const s of [-1,1])
    close(z(x+s*2.71,h,19),f+w/2+.128)
  const west=probe(m=>m.at(0,0,0,Math.PI/2,()=>emsBlock(m)))
  const u=f+w/2-1.077
  for(const h of [14.67,17.878,21.091])close(west.z(u,h)-west.z(u,h-.933),.11)
})

test('经管院塔顶两斜梁交叉，格栅间有缝，东侧小楼的玻璃砖在菱形窗下方',()=>{
  const {x,z:f,eave}=emsTower,{y}=probe(emsBlock)
  for(const d of [.37,.775,1.51]){
    assert.ok(y(x+d,f+3.794)>eave+2)
    for(const s of [-1,1])close(y(x+d,f+s*d,eave),eave-.266)
  }
  for(const d of [.58,.89,1.77])assert.ok(y(x+d,f+3.794)<eave)
  const {z}=probe(emsStair),p=emsCore,b=p.z+p.d/2
  close(z(p.x,p.h-2.082,39),b+.258)
  for(const h of [2.48,7.124,13.54]){
    close(z(p.x,h,39),b+.093)
    close(z(p.x+1.884,h,39),b+.063)
  }
})

test('亮胜楼前的直道在两排绿篱之间，转过坡道上端后可沿门前平台横走',()=>{
  const {site,d}=inspect('economics')
  for(const u of [10.579,12.194,14.296])for(let z=16.315;z<44;z+=.217)
    assert.ok(Number.isFinite(surface.floor(...site.world(u,z))))
  for(const u of [9.84,15.22])assert.equal(surface.floor(...site.world(u,20.5)),null)
  for(let x=-8.711;x<5.17;x+=.137)close(surface.floor(...d.world(x,1.77))-d.base,stage)
})

test('信管院东北门的石阶分两段，休息平台、挡墙与坡脚路面各有边界',()=>{
  const {d,step,floor}=inspect('information')
  const heights=[]
  for(const [v,n,k] of [[simLanding,13,0],[secondFlight,14,13]]){
    for(let i=0;i<n;i++){
      const z=v+(i+.5)*stepDepth,h=porchHeight-stepRise*(k+i)
      close(step(0,z,5.1),h)
      close(floor(0,z)-d.base,h)
      assert.equal(floor(stairHalf,z),null)
      heights.push(h)
    }
  }
  assert.equal(heights.length,27)
  const half=(firstLanding+secondFlight)/2
  close(step(0,half),porchHeight-stepRise*13)
  close(step(0,stairFoot+.15),.087)
  for(const x of [-2.93,2.93]){
    const a=d.world(x,stairFoot+2),p=d.world(x,simLanding-.643)
    const [u,v]=surface.move(a,p[0]-a[0],p[1]-a[1])
    close(Math.hypot(u-p[0],v-p[1]),0)
    close(floor(x,half)-d.base,porchHeight-stepRise*13)
  }
})

test('信管院西南门只走四级，门厅与院子长阶的顶端位于同一标高',()=>{
  const {site,y}=inspect('information')
  for(let i=0;i<4;i++){
    const p=simWest.world(0,sideDoor+(sideFoot-sideDoor)*(i+.5)/4),h=porchHeight-sideRise*i/4
    close(y(...p,5.4),h)
    close(surface.floor(...site.world(...p))-site.base,h)
  }
  const start=site.world(...simWest.world(0,18.5)),end=site.world(...simWest.world(0,1.524))
  const [x,z]=surface.move(start,end[0]-start[0],end[1]-start[1])
  close(Math.hypot(x-end[0],z-end[1]),0)
  assert.equal(surface.floor(...site.world(...simWest.world(0,.714))),null)
})

test('信管院实验教学中心沿三道浅阶到达两柱之间，玻璃门和柱脚止步',()=>{
  const {d,floor,step}=inspect('information')
  const {wall,z,landing,step:tread,rise,level,pier,pierDepth}=simLab
  for(const dx of [-2.966,0,2.966]){
    const v=z+dx
    for(let j=0;j<3;j++){
      const u=wall+landing+(j+.37)*tread,h=level+(3-j)*rise
      close(step(u,v,1.744),h)
      close(floor(u,v)-d.base,h)
    }
    const a=d.world(-7.665,v),b=d.world(wall+.623,v)
    const [x,y]=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(x-b[0],y-b[1]),0)
    assert.equal(floor(wall+.329,v),null)
  }
  for(const k of [-1,1])assert.equal(floor(wall+pierDepth,z+k*pier),null)
})

test('信管院短坡板搁在踏步前沿，整段板面都高过踏步且与行走高度相同',()=>{
  const {site,y}=inspect('information')
  const {x,r,top,foot,high,low}=simPlate
  assert.ok(foot>sideFoot&&top>sideDoor)
  for(const u of [x-.84*r,x,x+.84*r])for(let i=0;i<24;i++){
    const t=(i+.47)/24,v=top+t*(foot-top),p=simWest.world(u,v)
    const h=high+t*(low-high)
    close(y(...p,5.374),h)
    close(surface.floor(...site.world(...p))-site.base,h)
    if(v<sideFoot)assert.ok(h>y(...simWest.world(.44,v),5.374))
  }
})

test('信管院北侧低楼挡住穿墙路线，两扇和五扇三联窗分别沿短边和长边排列',()=>{
  const {step,floor}=inspect('information')
  const {left,right,front,back,eave}=simNorth
  const u=left+2.528,v=back+4.463
  close(step(u,v,30),porchHeight+eave+.046)
  for(const x of [left+.3,u,right-.18])for(const z of [back+.41,v,front-.34])assert.equal(floor(x,z),null)
  for(const z of [back+.09,v,front])assert.ok(Number.isFinite(floor(right+1.13,z)))
  const a=probe(informationNorth),b=probe(m=>m.at(0,0,0,-Math.PI/2,()=>informationNorth(m)))
  for(const [s,n,l,w,z,width] of [[a,2,left,right-left,front,2.935],[b,5,-front,front-back,right,2.541]]){
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*w/n
      close(s.z(x,7.852,z+3),z+.428)
      close(s.z(x,7.138,z+3),z+.159)
      for(const p of [-1,1])close(s.z(x+p*width/6,7.138,z+3),z+.281)
    }
  }
  // Ten open metal supports behind the roof lettering.
  for(let j=0;j<10;j++){
    const x=-(front+back)/2+(j-4.5)*1.612
    close(b.z(x,eave+1.477,right+2),right-.663)
    assert.ok((b.z(x+.659,eave+1.477,right+2)??0)<right-2)
  }
})

test('信管院两面门楣有区别，院子一面英文和校徽凸出，西南门外框留白',()=>{
  const east=probe(m=>simPortal(m,true)),west=probe(m=>simPortal(m,false))
  for(const {z} of [east,west]){
    close(z(8.694,8.688),lintelDepth)
    close(z(4.151,3.288),innerDepth+.101)
    close(z(3.129,4.288),2.051)
    close(z(.245,6.151),.547)
  }
  assert.ok(east.z(-5.86,13.736)>lintelDepth+.07)
  close(west.z(-5.86,13.736),lintelDepth)
  const xs=Array.from({length:442},(_,i)=>(i-221)*.02)
  const row=xs.filter(x=>east.z(x,9.237)>innerDepth+.047)
  assert.ok(row.length>58&&row[0]<-4.107&&row.at(-1)>4.313)
})

test('枫园教学楼转角的两组四级台阶可穿行，方柱和墙内不能通行',()=>{
  const {site,y}=inspect('international')
  const {x,z,inside,back,pierW,pierD,side,depth,apron,rise,inset}=corner
  assert.ok(inset>side/4&&inset<3*side/4)
  const u=.5*(x-pierW+inside),v=.5*(z-pierD+back)
  const floor=(a,b)=>surface.floor(...site.world(a,b))
  for(let i=0;i<4;i++){
    const h=teachingLevel-i*rise/4
    for(const p of [[u,z+apron+(i+.5)*depth/4],[x-inset+side*(i+.5)/4,v]]){
      close(y(...p,2.31),h)
      close(floor(...p)-site.base,h)
    }
  }
  close(y(u,v,3.9),teachingLevel)
  close(floor(u,v)-site.base,teachingLevel)
  assert.equal(floor(inside-.12,v),null)
  assert.equal(floor(x-.65,z-.42),null)
  let pos=site.world(u,z+apron+depth+.448)
  for(const b of [site.world(u,v),site.world(x+side+1.47,v)]){
    pos=surface.move(pos,b[0]-pos[0],b[1]-pos[1])
    close(Math.hypot(pos[0]-b[0],pos[1]-b[1]),0)
  }
})

test('枫园教学楼南侧踏步绕过平台末端，沿短边也能上下到门廊',()=>{
  const {site,y}=inspect('international')
  const {x,z,inside,rise,apron,edge,returnRun,depth}=corner
  for(let i=0;i<4;i++){
    const a=x-edge+(i+.5)*returnRun/4
    for(let j=0;j<=4;j++){
      const b=j===0?z+apron/2:z+apron+depth*(j-.5)/4
      const h=teachingLevel-Math.max(i,j-1)*rise/4
      close(y(a,b,1.81),h)
      close(surface.floor(...site.world(a,b))-site.base,h)
    }
  }
  const v=z+apron*.67
  const a=site.world(x+1.726,v),b=site.world(inside+1.694,v)
  const q=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(q[0]-b[0],q[1]-b[1]),0)
})

test('国际教育学院平台贯穿双门和两侧窗，三级石阶与横向步行面同高',()=>{
  const {d,step,floor}=inspect('international')
  const {width,run,rise}=sieDoor
  assert.ok(width>16&&width>blueAwning.width)
  for(const x of [-7.73,-5.44,-1.849,0,1.849,5.44,7.73]){
    close(step(x,d.landing-.333),.087+rise)
    for(let i=0;i<3;i++){
      const z=d.landing+run*(i+.5)/3
      const h=.087+rise*(3-i)/3
      close(step(x,z,1.113),h)
      close(floor(x,z)-d.base,h)
    }
    close(step(x,1.117,6.713),blueAwning.lower+blueAwning.height)
  }
  for(const x of [-1.849,1.849]){
    assert.equal(floor(x,.054),null)
    close(floor(x,1.335)-d.base,.087+rise)
  }
})

test('枫园教学楼较低的瓦檐在塔楼内收口，西侧窄窗外没有穿出的绿瓦',()=>{
  const {y}=inspect('international')
  for(const z of [26.576,27.114,27.621]){
    assert.ok(y(-40.754,z)>20.8)
    assert.ok(!(y(-41.681,z,19.729)>16.161))
  }
})

test('枫园教学楼前的停车场保持在低处，坡地从信管院一侧的树带开始',()=>{
  const {site}=inspect('international')
  for(const [u,v] of [[-10.547,38.107],[-2.051,39.576],[-27.42,45.51],[-18.2,48.973]]){
    const p=site.world(u,v)
    assert.ok(Math.abs(relief.meshHeight(...p)-site.base)<.158)
  }
  assert.ok(relief.meshHeight(...site.world(6.333,58.419))>site.base+5)
})

test('国际教育学院横牌入口和西端竖牌分属两翼，各自高度可从院子里区分',()=>{
  const {d,y,step}=inspect('international')
  assert.equal(d.site.blocks[0],'307265583')
  assert.ok(y(sieTower[0][0]+1.681,sieTower[0][1]-1.741)>19.9)
  assert.ok(y(sieDoor.x,-13)<18.291)
  close(step(0,1.991,1.72),.087+sieDoor.rise)
  close(step(0,1.313,6.51),6.293,.027)
})

test('月湖旁两组入口朝东，人文社科楼的高院和爱平音乐厅之间可以穿行',()=>{
  const {d,site,y,step,floor}=inspect('socialresearch')
  assert.deepEqual(site.blocks,['1337114129','1369415053'])
  close(d.yaw,site.yaw+Math.PI/2)
  close(step(0,.568,3.66),podium+d.rise)
  close(floor(0,.568)-site.base,podium+d.rise)
  for(const [u,v] of [[62,-6],[33,-6],[16,-6],[4,-2],[-8,-3]])close(y(u,v,4),podium)
  let a=d.world(0,1.756)
  for(const [u,v] of [[6,-3],[16,-7.25],[61,-7.25],music.world(nameTower+4,4.735),
    music.world(nameTower+4,hallFoot+.587)]){
    const b=site.world(u,v)
    a=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(a[0]-b[0],a[1]-b[1]),0)
  }
  const {x,z,depth}=stepsAtLake
  for(let i=0;i<16;i++){
    const v=z+depth*(i+.5)/16
    close(y(x,v,3.732),podium-hubinStep*i)
    close(surface.floor(...site.world(x,v))-site.base,podium-hubinStep*i)
  }
  const c=site.world(x,z+depth+1.4),b=site.world(x,z-2.31)
  const [q,t]=surface.move(c,b[0]-c[0],b[1]-c[1])
  close(Math.hypot(q-b[0],t-b[1]),0)
})

test('音乐厅宽阶中段有平台，石座外侧、门廊柱、题字塔墙不能穿透',()=>{
  const {site,y}=inspect('socialresearch')
  const at=(u,v)=>site.world(...music.world(u,v))
  const floor=(u,v)=>surface.floor(...at(u,v))
  assert.equal(hallSteps,18)
  for(let i=0;i<hallSteps;i++){
    const v=(stepZ(i)+stepZ(i+1))/2
    close(y(...music.world(.45,v),podium+.4),podium-hallStep*i)
    close(floor(.45,v)-site.base,podium-hallStep*i)
  }
  assert.equal(leftEdges.length,8)
  for(let row=0;row<leftEdges.length;row++){
    for(const z of [seatZ(row)+.043,seatZ(row+1)-.043]){
      for(const [u,s] of [[leftEdges[row],1],[rightEdges[row],-1]]){
        assert.equal(floor(u-.243*s,z),null)
        const inside=u+.243*s
        close(floor(inside,z)-site.base,y(...music.world(inside,z),podium+.4))
      }
    }
  }
  for(const u of musicCanopy){
    assert.equal(floor(u,canopyFront-canopyDepth/2),null)
    close(floor(u,canopyFront+.486)-site.base,podium)
  }
  assert.equal(floor(nameTower-1.842,towerFace-.19),null)
  close(y(...music.world(nameTower-1.837,towerFace-.218)),airHeight,.089)
  close(y(...music.world(nameTower-1.837,towerFace-.428)),airHeight-.653)
  for(const z of [-3.391,-.086,1.473,3.995]){
    close(y(...music.world(-13.476,z),podium+.4),podium)
    close(floor(-13.476,z)-site.base,podium)
  }
  const a=at(.267,hallFoot+4.471),b=at(.267,.722)
  const p=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(p[0]-b[0],p[1]-b[1]),0)
  const q=surface.move(p,a[0]-p[0],a[1]-p[1])
  close(Math.hypot(a[0]-q[0],a[1]-q[1]),0)
})

test('人文社科楼门前可从四根细柱之间贴近玻璃，花池边保留通道',()=>{
  const {site,d,floor}=inspect('socialresearch')
  for(const u of studyCols.slice(1,-1))assert.equal(floor(u,.672),null)
  for(const u of [-8.673,-6.308,-3.391,3.391,6.308,8.673]){
    const a=d.world(u,3.248),b=d.world(u,.689)
    const p=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(p[0]-b[0],p[1]-b[1]),0)
    close(floor(u,.689)-site.base,podium)
  }
  assert.equal(floor(14.483,2.316),null)
  close(floor(14.483,3.336)-site.base,podium)
})

test('音乐厅题字沿石墙左侧竖排九字，塔墙、檐下六间和门廊有不同进深',()=>{
  const {z}=probe(m=>m.at(music.z,0,-music.x,-music.yaw,()=>aiping(m)))
  close(z(15.486,8.058),towerFace+.008)
  close(z(15.486,1.317),towerFace-.51,.086)
  for(const h of [13.59,12.608,11.686,10.878,9.871,9.143,8.415,7.687,6.959]){
    let depth=-Infinity
    for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)
      depth=Math.max(depth,z(towerL+1.235+.049*i,h+.068*j,towerFace+.311)??-Infinity)
    assert.ok(depth>towerFace+.057&&depth<towerFace+.102)
  }
  for(const x of hallPillars){
    close(z(x,podium+5.236),pilasterDepth)
    close(z(x+1.108,podium+5.236),.032)
  }
  for(const x of musicCanopy)close(z(x,podium+1.94),canopyFront)
})

test('音乐厅临湖底层沿廊能通至东端的小窗，上层柱列由梁托起',()=>{
  const {site,y}=inspect('socialresearch')
  const {left,right,inner,outer,end}=balcony
  for(const v of [inner+.476,outer-.722]){
    const a=site.world(left+.619,v),b=site.world(end-.603,v)
    const q=surface.move(a,b[0]-a[0],b[1]-a[1])
    close(Math.hypot(b[0]-q[0],b[1]-q[1]),0)
    close(surface.floor(...q)-site.base,.107)
    close(y(right+1.476,v,2),.107)
    close(y(right+1.476,v,5),4.424)
  }
  close(y(right,outer-.375,6),4.424)
  close(y(right,outer-.375,7.012),6.998,.1)
  assert.equal(surface.floor(...site.world(end+.908,outer-.383)),null)
})

test('人文社科楼北侧车道和办公室门间的十六级踏步逐级可走',()=>{
  const {site,y}=inspect('socialresearch')
  const {x,z,w,landing,run}=rearExit
  for(let i=0;i<16;i++){
    const v=z-landing-(i+.5)*run/16
    close(y(x,v,3.12),podium-i*hubinStep)
    close(surface.floor(...site.world(x,v))-site.base,podium-i*hubinStep)
    assert.equal(surface.floor(...site.world(x+w/2-.081,v)),null)
  }
  const a=site.world(x,z-landing-run-1.576),b=site.world(x,z-.781)
  const p=surface.move(a,b[0]-a[0],b[1]-a[1])
  close(Math.hypot(p[0]-b[0],p[1]-b[1]),0)
})

test('法学院两道小扶栏之间能走到坐像前，石座斜面的中英文姓名和生卒年方向一致',()=>{
  const {d,floor}=inspect('lawschool')
  for(let i=0;i<=15;i++)assert.notEqual(floor(15.155+.169*i,11.556-.032*i),null)
  assert.equal(floor(19.201,10.767),null)
  for(const s of [-1,1]){
    assert.equal(floor(...han.world(.846*s,2.03)),null)
    assert.equal(floor(...han.world(.786*s,1.296)),null)
  }
  const plate=grounds.get('lawschool').labels.filter(p=>p.basis)
  assert.deepEqual(plate.map(p=>p.words),['韩 德 培','Han Depei','（1911－2009）'])
  for(const {basis,pos} of plate){
    const [a,b]=d.local(pos[0],pos[2])
    assert.ok(a>18&&a<19&&b>10.82&&b<11.21)
    close(basis[1][1],.337/Math.hypot(.337,.356))
  }
  assert.ok(plate[0].pos[1]>plate[1].pos[1]&&plate[1].pos[1]>plate[2].pos[1])
})
