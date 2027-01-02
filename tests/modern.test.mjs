import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { close, probe } from './measure.mjs'
import { place } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { zall, stadiumAnnex } from '../src/world/stadium.ts'
import { slope, lowestRidge, hallRoof } from '../src/world/stadiumRoof.ts'
import { northStair, stairsNorth, stairHalf, hallLevel, courts, gradeSouth, letterBed } from '../src/world/stadiumPlan.ts'
import { BIO, CENTRAL, STADIUM, ANNEX } from '../src/world/sites.ts'
import { Model, Skin } from '../src/world/mesh.ts'
import { porticoes } from '../src/world/centralPorches.ts'
import { centralLibrary } from '../src/world/academics.ts'
import { bookPortico, mainPortico, ramp, pierFront, lightwell } from '../src/world/centralPlan.ts'
import { biology } from '../src/world/biology.ts'
import { lectureTheatre } from '../src/world/biologyHall.ts'
import { collegeName } from '../src/world/biologySigns.ts'
import { theatreName } from '../src/world/biologyName.ts'
import { drum, frontArc, lip, labDoor, rampHeight, yifuLevel, frontSteps, innerSteps, run, rearSteps, eastDoor, eastFoot } from '../src/world/biologyPlan.ts'

const read=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
const data=JSON.parse(read('campus.json'))
const surface=new WalkingSurface(new Relief(read('relief.bin')),data)
function inspect(site,draw) {
  const m=probe(draw)
  const y=(x,z,start=104)=>m.y(...site.world(x,z),start+site.base)-site.base
  const floor=(x,z)=>surface.floor(...site.world(x,z))
  function walk(start,...points){
    let p=start
    for(const next of points){
      const q=site.world(...next)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(Math.hypot(q[0]-p[0],q[1]-p[1]),0)
    }
  }
  return {y,floor,walk}
}

test('圆厅成对的托架伸到卷檐，两道短肋在中缝终止，院名有六个凸字',()=>{
  const canopy=probe(lectureTheatre)
  const name=probe(theatreName)
  function underside(deg,r,d=0){
    const a=deg*Math.PI/180
    const [x,z]=frontArc(a,r)
    return canopy.y(x+d*Math.cos(a),z-d*Math.sin(a),9.53,1,3)
  }
  for(let a=-75;a<=75;a+=30){
    for(const offset of [-.106,.106]){
      assert.ok(underside(a,.33,offset)<10.35)
      assert.ok(underside(a,2.25,offset)<10.94)
    }
    assert.ok(underside(a,1)>11.12)
    for(const single of [a-10,a+10]){
      assert.ok(underside(single,1)<11.03)
      assert.ok(underside(single,2.25)>11.24)
    }
  }
  for(let i=-5;i<=5;i++) {
    const [x,z]=frontArc(i*Math.PI/36)
    const hits=Array.from({length:19},(_,k)=>name.z(x,6.24+k*.08,61,16)).filter(Number.isFinite)
    if(i%2)assert.ok(hits.length>=2&&Math.max(...hits)>z+.085)
    else assert.equal(hits.length,0)
  }
})

test('东南门与实验楼的金属字有厚度，字间保留底色',()=>{
  const sign=probe(m=>collegeName(m,0,0,0,1.494,.752))
  for(let j=-5;j<=5;j++){
    const hits=Array.from({length:41},(_,i)=>sign.z(j*.747,(i-20)*.019,1,2)).filter(Number.isFinite)
    if(j%2){
      assert.ok(hits.length>=2)
      close(Math.max(...hits),.0654,.001)
    }else assert.equal(hits.length,0)
  }
})

test('生科院的圆厅、逸夫楼和东南门均可从室外抵达，圆檐、天窗和圆塔分处两侧',()=>{
  const {y,floor,walk}=inspect(BIO,biology)
  const x=drum.x
  // The continuous hedge and terrace railing separate the road from
  // the window. Enter on the right via the landing, then follow its arc.
  assert.equal(floor(x,63.081),null)
  assert.equal(floor(...frontArc(0,lip-.106)),null)
  assert.equal(floor(...frontArc(-Math.PI/12)),null)
  assert.equal(floor(x,drum.recess-.068),null)
  const gallery=Array.from({length:37},(_,i)=>frontArc((12-i)*Math.PI/48,1.19))
  walk(place('biology').walk,[21.4,72.4],[21.4,62.25],[12.6,62.25],[12.6,52.989],
    [5.8,52.992],...gallery)
  for(const [u,v] of gallery){
    close(floor(u,v),BIO.base+drum.landing)
    close(y(u,v,1.883),drum.landing)
  }
  // The crown sits towards the street side of the drum.
  close(y(x,drum.z+2.178),16.459)
  assert.ok(y(x,drum.z)>16&&y(x,drum.z)<16.39)
  assert.ok(y(x,58.46)>12.3&&y(x,58.46)<12.667)
  close(y(45.942,-17.137),21.535)
  // The link spans the well between the diagonal and the large range.
  close(y(29.583,.136),12.834,.098)
  close(y(29.583,-8.311),.071)
  assert.ok(y(37.641,-8.311)>14.035)
  assert.ok(y(-8,-17.938)>28.218)
  assert.ok(y(-8,10)<.16)
  for(const s of [-1,1]){
    const {x,z,opening,recess}=eastDoor
    const lane=z-1.832
    walk(BIO.world(x+s*11.473,lane),[x,lane],[x,z+recess-.544],[x,lane],[x+s*11.473,lane])
    for(const d of [5.63,7.19,9.93]){
      close(y(x+s*d,lane,2.9),rampHeight(d))
      close(floor(x+s*d,lane),BIO.base+rampHeight(d))
    }
    assert.equal(floor(x+s*(opening+.39),z-.453),null)
    assert.equal(floor(x,z+recess+.136),null)
  }
  for(const [u,start,z,dir,foot,span,h] of [
    [12.56,62.84,52.68,-1,frontSteps,run,drum.landing],
    [12.56,62.84,44.32,-1,innerSteps,run,yifuLevel],
    [eastDoor.x,-46,-31.15,1,u=>eastDoor.z-eastFoot(u-eastDoor.x),eastDoor.run,eastDoor.rise],
    [labDoor.x,-48.33,-22.29,1,rearSteps,2.744,labDoor.high]]){
    walk(BIO.world(u,start),[u,z],[u,start])
    close(y(u,z,3.83),h)
    close(floor(u,z),BIO.base+h)
    for(let i=0;i<=31;i++){
      const v=foot(u)+dir*span*i/31
      close(y(u,v,3.71),floor(u,v)-BIO.base,foot===frontSteps?.119:.177)
    }
  }
})

test('总馆两处柱廊、八级台阶和主入口侧坡道均与实际脚下表面相接',()=>{
  const {walk,y,floor}=inspect(CENTRAL,centralLibrary)
  for(const p of [bookPortico,mainPortico]){
    const d=place('central').detail
    const entry=p===bookPortico?d:d.parts.find(v=>v.slug==='front')
    const [x,z]=CENTRAL.local(...entry.start.walk)
    close(x,p.x,.151)
    const pitch=p===bookPortico?4.317:p.pitch
    assert.equal(floor(p.x+pitch/2,58.963),null)
    walk(entry.start.walk,[p.x,59.37],[p.x,75],[x,z])
    for(const k of p.columns)assert.equal(floor(p.x+k*p.pitch,pierFront),null)
    close(floor(p.x,60)-CENTRAL.base,p.level)
    close(y(p.x,62,2.611),p.level,p===mainPortico?.035:.014)
    const heights=new Set()
    for(let i=0;i<32;i++){
      const z=p.foot-(p.foot-p.top)*(i+.3)/32
      const hit=y(p.x,z,1.848)
      heights.add(hit.toFixed(2))
      close(hit,floor(p.x,z)-CENTRAL.base,.162)
    }
    assert.equal(heights.size,8)
  }
  walk(place('central').walk,[mainPortico.x,59.328])
  const u=(ramp.l+ramp.r)/2
  walk(CENTRAL.world(u,72.33),[u,ramp.top-.926],[mainPortico.x,59.911])
  for(let i=0;i<19;i++){
    const z=ramp.foot-(ramp.foot-ramp.top)*(i+.5)/19
    close(y(u,z,2.54),floor(u,z)-CENTRAL.base)
  }
})

test('总馆两处横匾自右向左，书库的方形花格与新馆的菱形梁分开',()=>{
  const model=new Model()
  porticoes(model)
  const signs=model.labels.filter(v=>v.words.replaceAll(' ','')==='館書圖')
  assert.equal(signs.length,2)
  const m=probe(null,[model])
  for(const p of [mainPortico,bookPortico]){
    const old=p===bookPortico
    const sign=signs.find(v=>Math.abs(v.pos[0]-p.x)<.001)
    assert.equal(typeof sign.draw,'function')
    assert.ok(old?sign.w<3.1:sign.w>5)
    const [x,y,z]=sign.pos
    close(m.z(x,y,z+1),z-.026)
    const u=x+p.pitch*(old?1:2)
    assert.ok(m.z(u+.471,y,66,1.995)==null)
    assert.ok(m.z(u+1.118,old?y-.723:y-1.113,66,2)>64.661)
    if(old)assert.ok(m.z(u,y-.27,66,2)>64.322)
  }
})

test('总馆屋脊围住下沉平台，A 栋有深色横铺层，C 栋有设备台',()=>{
  const m=probe(centralLibrary)
  const y=(x,z)=>m.y(...CENTRAL.world(x,z))-CENTRAL.base
  const skin=(x,z)=>m.top(...CENTRAL.world(x,z))
  for(const [x,z,span,kind] of [[50.38,32.517,16.136,Skin.membrane],[69.225,-12.25,12.952,Skin.terrace],
    [9.71,-47.74,12.207,Skin.terrace],[-58.485,-33.485,11.612,Skin.terrace]]){
    assert.equal(skin(x+1,z-1),kind)
    assert.ok(y(x+span-.087,z) > y(x+1,z-1)+1.55)
    assert.ok(y(x+span+1.48,z) < y(x+span-.087,z)-.706)
  }
  assert.equal(skin(17.452+.96,-49.868),Skin.compressor)
  assert.ok(y(17.452,-49.868)>y(11.28,-52.92)+1.5)
  assert.equal(skin(14.829,31.72),Skin.standingSeam)
})

test('总馆 E 栋两翼之间留天井，后裙楼低于书库，西面瓦顶有正脊',()=>{
  const {y}=inspect(CENTRAL,centralLibrary)
  const [a,b,c,d]=lightwell
  assert.ok(y((a+b)/2,(c+d)/2)<.19)
  assert.ok(y(a-3,(c+d)/2)>39&&y(b+3,(c+d)/2)>40)
  close(y(-68,8.213),11.052)
  const ridge=y(-43.46,44.235)
  assert.ok(ridge>45&&ridge>y(-43.46,46.951)+1.85&&ridge>y(-43.46,41.44)+1.85)
})

test('水院有六处伞顶，汀步与座台边高于水面',()=>{
  const {y}=inspect(CENTRAL,centralLibrary)
  for(const [u,v] of [[-20.43,-16.91],[-11.78,-16.05],[-18.94,-22.99],[-10.87,-23.4],[-7.06,-16.79],[.253,-20.32]]){
    close(y(u,v),3.049)
    close(y(u,v+.21,.743),.328)
  }
  close(y(-24.774,-19.813,.732),.355)
  close(y(-17.692,-18.421,.73),.355)
  close(y(-25.718,-22.833),.151)
})

test('卓尔体育馆三层坡屋面、屋脊和两排各六道天窗分开起坡',()=>{
  const {y,floor,walk}=inspect(STADIUM,zall)
  // The three elevations coexist only near the end gables.
  for(const s of [-1,1]){
    const u=s*1.061
    close(y(u,s*55.291),lowestRidge-Math.abs(u)*slope,.09)
    close(y(u,s*45.415),24.466-Math.abs(u)*slope,.09)
    close(y(u,s*39.291),26.6-Math.abs(u)*slope,.09)
    for(let i=0;i<6;i++){
      const z=(i-2.5)*8.4
      const off=y(s*15.321,z+2.916)
      // At this station the two panes rise from a 17.6 cm curb.
      for(const j of [-1,1])close(y(s*15.321,z+j*.42)-off,.374,.028)
      close(y(s*15.321,z)-off,.712,.032)
    }
  }
  close(y(.132,-1.241),29.14-.699*.132)
  for(const [l,r,n,s] of courts){
    const x=(l+r)/2,z=(n+s)/2
    close(y(x,z,7.3),.192)
    assert.equal(floor(x,z),null)
  }
  walk(place('zall').walk,[-11.766,70.087],[0,70.087],[0,54.16])
  for(const z of [93,104.334,115.744,125.12]) {
    close(floor(-11.766,z),gradeSouth(z)+STADIUM.base)
    close(y(-11.766,z,7.35),gradeSouth(z))
  }
})

test('卓尔两坡的窄窗向檐口逐步展开，再收成尖端。脊上的两排窗格和周围的金属板分别铺装',()=>{
  const roof=probe(hallRoof)
  for(const s of [-1,1]){
    for(const x of [.731,3.82]){
      assert.equal(roof.top(s*x,.315),Skin.ridgeGlass)
      close(roof.y(s*x,.315),29.14-.699*x)
    }
    for(let i=0;i<6;i++){
      const z=(i-2.5)*8.4
      for(const j of [-1,1]){
        const a=z+.772*j
        assert.equal(roof.top(s*8.721,a),Skin.battenSeam)
        assert.equal(roof.top(s*32.011,a),Skin.ridgeGlass)
        assert.equal(roof.top(s*37.211,a),Skin.battenSeam)
        assert.equal(roof.top(s*36.911,z+j*.131),Skin.ridgeGlass)
      }
    }
  }
})

test('卓尔北梯分三组落地，花带一侧仍能步行往返，平台和室外机不穿模',()=>{
  const {y,floor,walk}=inspect(STADIUM,zall)
  for(const stair of stairsNorth){
    const {foot,top}=stair
    const clearLeft=stair.x-stairHalf(stair,foot)
    const x=stair===letterBed.stair?(clearLeft+letterBed.l)/2:stair.x
    walk(STADIUM.world(x,-foot-2.51),[x,1.4-top],[x,-foot-2.51])
    close(y(x,1.379-top,6.94),hallLevel,.027)
    for(const {start,end,high,low,n} of northStair(stair)){
      const steps=new Set()
      for(let i=0;i<n;i++){
        const v=-start-(end-start)*(i+.485)/n
        const height=y(x,v,6.927)
        close(height,high-i*(high-low)/n)
        close(height,floor(x,v)-STADIUM.base,.11)
        steps.add(height.toFixed(2))
      }
      assert.equal(steps.size,n)
    }
  }
  assert.equal(floor(36,-78),null)
  assert.equal(floor(25,-76),null)
})

test('卓尔北门花阶和东侧廊的步行入口能沿花带上楼、绕过转角',()=>{
  const {floor,walk}=inspect(STADIUM,zall)
  const start=slug=>place('zall').detail.parts.find(v=>v.slug===slug).start
  const north=start('north')
  const [x,z]=STADIUM.local(...north.face)
  walk(north.walk,[x,z],[31.176,-64.517],[33.6,-51.23],[33.6,-46.677])
  walk(start('side').walk,[47.721,38.1],[45.213,29.44],[45.213,-43.4])
  assert.equal(floor(25.431,-90.735),null)
  const model=new Model()
  zall(model)
  for(const [text,u] of [['北 门',0],['卓尔室内体质测试室',33.6]]){
    const [{pos:[x,,z]}]=model.labels.filter(v=>v.words===text)
    const [a,b]=STADIUM.local(x,z)
    close(a,u)
    assert.ok(b< -45)
  }
  assert.equal(model.labels.filter(v=>v.words==='安全出口').length,5)
})

test('卓尔南侧四口分井，北侧长井随三间门面逐级退进',()=>{
  const {floor,y,walk}=inspect(STADIUM,zall)
  for(const s of [-1,1]){
    for(const [x,z] of [[8.4,-55.1],[16.8,-50.76],[25.2,-48.739],[8.4,53.9],[26.72,54.32]]){
      close(y(s*x,z,hallLevel+.66),.192)
      assert.equal(floor(s*x,z),null)
    }
    close(floor(s*16.8,53.3),hallLevel+STADIUM.base)
    close(y(s*16.8,53.3,hallLevel+.62),hallLevel)
    assert.equal(floor(s*41.39,4.2),null)
    close(floor(s*41.39,2.1),hallLevel+STADIUM.base)
    walk(STADIUM.world(s*35.29,59.524),[s*35.29,51.713],[s*44.16,51.713],[s*44.16,-46.13])
  }
  walk(place('zall').detail.parts.find(v=>v.slug==='sign').start.walk,[0,54.141])
})

test('卓尔副馆西坡越过两端正脊，东侧留高窗，两檐各有三段透光带',()=>{
  const {floor,y,walk}=inspect(ANNEX,stadiumAnnex)
  for(const s of [-1,1]){
    close(y(.141,s*17.621),13.832-.141*.214,.076)
    close(y(s*14.291,17.621),13.832-14.291*.214,.076)
    for(const z of [17.513,.331,-16.557]){
      const peak=Math.abs(z)<13.13?14.145:13.832
      close(y(s*19.782,z),peak-19.782*.214-.135,.013)
    }
    assert.equal(floor(s*18.371,1.032),null)
  }
  close(y(2.697,5.419),14.145+2.697*.214,.077)
  close(y(3.973,5.419),14.145-3.973*.214,.077)
  walk(place('zall').detail.parts.find(v=>v.slug==='annex').start.walk,[23.49,3.533],[19.998,3.533])
})
