import test from 'node:test'
import assert from 'node:assert/strict'
import { close,probe } from './measure.mjs'
import { Model, Skin } from '../src/world/mesh.ts'
import { carvedLeaf } from '../src/world/scienceCarving.ts'
import { scienceEntrance } from '../src/world/scienceEntrance.ts'
import { scienceWindow } from '../src/world/scienceSash.ts'
import { drumWindows } from '../src/world/scienceDrum.ts'
import { sciencePorch } from '../src/world/sciencePorch.ts'
import { hallEntry, hallLanding, scienceFloor, canopy, porchAxis, science } from '../src/world/sciencePlan.ts'
import { SCIENCE } from '../src/world/terrain.ts'
import { labCourt, stairCourt } from '../src/world/scienceTerrace.ts'
import { rearLab } from '../src/world/scienceWings.ts'
import { scienceCourts } from '../src/world/scienceCourts.ts'
import { labSill, labLintel } from '../src/world/scienceLabWindows.ts'
import { doors } from '../src/world/collegeSites.ts'
import { scienceDome } from '../src/world/scienceDome.ts'

const sides=[-1,1]

test('科学会堂门扇内外各三组菱心，每个方格的八个三角低于交叉的木条',()=>{
  const q=probe(m=>carvedLeaf(m,1))
  for(const s of sides)for(const y of [1.16,2.118,3.076]){
    const depth=(x,v)=>s*q.z(x,y+v,2*s,4,-s)
    close(depth(.006,.05),.099,.003)
    for(const u of sides)for(const v of sides){
      close(depth(u*.179,v*.351),.083,.003)
      close(depth(u*.351,v*.179),.083,.003)
      close(depth(u*.289,v*.294),.112,.003)
    }
  }
})

test('理学院红窗下部双扇和护条高出玻璃，上部留三格。台基两端退在腰线之后',()=>{
  const q=probe(m=>scienceWindow(m,1.524,false,true))
  for(const s of sides){
    close(q.z(s*.3387,2.712),.051,.003)
    close(q.z(s*.156,2.739),.107,.003)
    close(q.z(s*.226,4.182),.028,.003)
    close(q.z(s*.112,4.182),.006,.003)
  }
  const b=probe(scienceEntrance)
  for(const s of sides){
    close(b.z(s*4.232,1.131),.081,.003)
    assert.ok(b.z(s*4.232,1.622)>.21)
    assert.ok(b.z(s*4.232,.423)>.12)
    assert.ok(b.z(s*2.543,1.131)>.13)
  }
})

test('科学会堂门前三级石阶逐级收窄，最高一级齐平石基，门两边的铜牌凸出墙面',()=>{
  const q=probe(scienceEntrance)
  const {jamb,projection,tread,rise,widths}=hallEntry
  for(const [i,w] of widths.entries()){
    const d=projection+(2-i)*tread-tread*.38
    const y=hallLanding-(2-i)*rise
    close(q.y(0,d,1),y)
    close(q.y(w*.5-.038,d,1),y)
    // At the landing a raised stone return takes the place of the
    // tread below. Look down from above its cap, outside the door.
    const beside=q.y(w*.5+.043,d,2.17)
    if(i===2)assert.ok(beside>1.82)
    else assert.ok((beside??0)<y-.12)
    close(scienceFloor(0,science.offset+science.front+d),SCIENCE.base+y)
  }
  for(const s of sides){
    close(q.z(s*(jamb+.103),1.251),projection,.004)
    assert.ok(q.z(s*1.752,1.231)>projection+.035)
    assert.equal(scienceFloor(s*1.865,science.offset+science.front+projection+.077),null)
  }
})

test('科学会堂上悬窗分成七格，玻璃从上向下挑出，分格木条和下槛高出玻璃',()=>{
  const q=probe(scienceEntrance)
  const pitch=(2.39-.156)/7
  for(let i=-3.5;i<3.5;i++){
    const x=(i+.5)*pitch
    const upper=q.z(x,6.58),lower=q.z(x,6.29)
    assert.ok(lower-upper>.128)
    close(lower,.055,.006)
    assert.ok(q.z(x,6.2)>lower+.058)
    assert.ok(q.z(x-pitch/2,6.29)>lower+.009)
  }
})

test('科学会堂鼓座南侧中双扇向外开，上下固定带和四周窗框保持后退',()=>{
  const q=probe(drumWindows)
  for(const s of sides) {
    const z=(x,y)=>q.z(x*s,y,13,6)
    const sill=z(.169,10.24)
    assert.ok(z(.167,10.769)>sill)
    for(const y of [10.449,11.288])assert.ok(z(.169,y)<sill-.162)
    assert.ok(z(.611,10.769)<sill-.162)
    assert.ok(z(.021,10.78)<z(.611,10.78))
  }
})

test('穹顶雨痕沿经线闭合，采光口和下方天窗维持独立材质',()=>{
  const shell=new Model()
  scienceDome(shell)
  const d=probe(null,[shell])
  const uv=shell.main.uv,rows=new Map()
  for(let j=0;j<shell.main.length;j+=3)if(uv[j+2]===Skin.domeRender){
    close(Math.hypot(uv[j],uv[j+1]),science.dome,.002)
    if(Math.abs(uv[j])<.001&&uv[j+1]>0){
      const key=shell.main.p[j+1]
      rows.set(key,(rows.get(key)||0)+1)
    }
  }
  assert.ok(rows.size>6)
  for(const n of rows.values())assert.equal(n,2)
  for(const s of sides){
    for(const t of sides)assert.equal(d.top(s*4.061,t*4.312),Skin.domeRender)
    assert.equal(d.top(s*.021,7.246),Skin.domeRender)
    assert.notEqual(d.top(s*.496,.188),Skin.domeRender)
  }
})

test('会堂东西两条短廊均可双向穿过第二间，第一间的玻璃天窗与两排柱脚在步行面上封闭',()=>{
  for(const s of sides){
    const m=probe(mesh=>sciencePorch(mesh,s))
    const floor=(x,z)=>scienceFloor(s*x,science.offset+z)
    const open=(canopy[1]+canopy[2])/2,skylight=(canopy[0]+canopy[1])/2
    for(const t of sides){
      for(const x of canopy){
        assert.equal(floor(x,t*porchAxis),null)
        assert.ok(m.y(s*x,t*porchAxis,2,1,2)<3.2)
      }
      assert.equal(m.top(s*(skylight+.13),.63*t,2.12),Skin.skylight)
      for(let i=0;i<=60;i++){
        const z=t*(i/10-3)
        if(Math.abs(z)<porchAxis)assert.equal(floor(skylight,z),null)
        for(const x of [open-.663,open,open+.663]){
          close(floor(x,z),SCIENCE.base+stairCourt.high)
          assert.equal(m.y(s*x,z,2.079,-1,2.098),undefined)
        }
      }
    }
  }
})

test('后排两楼各八组三联钢窗，腰檐下有十四扇小窗和独立下层',()=>{
  for(const s of sides){
    const m=probe(m=>rearLab(m,s))
    const w=science.end-science.entry[+(s>0)],z=(science.rearFront-science.rear)/2
    const pitch=(w-.812)/8
    for(let i=0;i<8;i++){
      const x=(i-3.5)*pitch
      assert.ok(m.z(x-pitch*.5,4.479)>z+.08)
      for(const k of [-1,0,1]){
        const u=x+k*.279*pitch
        for(const y of [4.5,5.269]){
          const pane=i*3+k+1
          const opens=y<5&&[16,18,20,22].includes(pane)
          const front=m.z(u-.128,y)
          assert.ok(opens?front>z+.088:front<z-.096)
          if(opens)assert.ok(m.z(u-.128,y,z-.046)<z-.096)
          close(m.z(u,y),z-.096,.02)
        }
        close(m.z(u,labSill-.111),z)
        close(m.z(u,labLintel+.192),z)
      }
    }
    const upper=(labLintel+labSill)/2
    for(const u of [-3.779*pitch,-3.5*pitch]){
      // Upper leaf opens toward the observer. Lower leaf remains shut.
      assert.ok(m.z(u+.297,upper+.288)>z+.097)
      assert.ok(m.z(u+.297,upper-.288)<z-.079)
    }
    for(const x of [-.421,.421,...Array.from({length:12},(_,i)=>(i/11-.5)*.67)]){
      for(const y of [1.664,-2.176]){
        assert.ok(m.z(x*w,y)<z-.092)
        close(m.z(x*w+.769,y),z)
      }
    }
    assert.equal(m.top(1.517,z+.759),Skin.roof)
    assert.equal(m.top(1.517,.512),Skin.membrane)
    assert.ok(m.y(1.517,.512)<8.566)
  }
})

test('实验楼檐带的雨痕以每片卷叶为一格，檐壁向外翻，北门处腰檐断开',()=>{
  const rear=new Model()
  rearLab(rear,1)
  const q=probe(null,[rear])
  const width=science.end-science.entry[1],z=(science.rearFront-science.rear)/2
  const g=rear.main,p=g.p,uv=g.uv
  let rows=0
  for(let i=0;i<g.length;i+=3)if(uv[i+2]===Skin.runoff&&p[i]>width*.5&&g.n[i+2]>0){
    close(Math.abs(uv[i]-12),Math.abs(p[i])*24/(width-.812),.002)
    assert.ok(uv[i+1]>=0&&uv[i+1]<=1)
    rows++
  }
  assert.equal(rows,8)
  assert.ok(q.z(0,7.36)>q.z(0,6.434)+.244)
  const door=doors.durham.localFrame.x-(science.entry[1]+science.end)/2
  assert.equal(q.top(door,-z-.794),undefined)
  for(const s of sides)assert.equal(q.top(door+s*2.871,-z-.794),Skin.roof)
})

test('老理学院东连廊檐口低于石栏，西侧高一层。院底有足够空间露出底层窗',()=>{
  const m=probe(scienceCourts)
  const east=m.y(20.116,-12.181),west=m.y(-20.116,-12.181)
  assert.ok(east<.283&&west>east+3.246)
  for(const s of sides){
    assert.ok(labCourt.rail-science.rearFront>9)
    const y=m.y(s*41.876,labCourt.back+.541)
    close(y,labCourt.level)
    assert.ok(y< -3.367)
    const path=(x,z)=>scienceFloor(s*x,z+science.offset)
    assert.equal(path(41.876,labCourt.back+.541),null)
    assert.equal(path(41.876,labCourt.rail),null)
    close(path(41.876,labCourt.rail+.671),SCIENCE.base+stairCourt.high)
  }
})
