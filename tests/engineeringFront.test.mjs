import test from 'node:test'
import assert from 'node:assert/strict'
import { close,probe } from './measure.mjs'
import { fieldGate } from '../src/world/fieldGate.ts'
import { upper, ground, deckFront, corbelPitch, mouth, gate, fieldStairFloor } from '../src/world/fieldStairPlan.ts'
import { engineeringPortal } from '../src/world/engineeringPortal.ts'
import { transom } from '../src/world/engineeringTransom.ts'
import { steelWindows } from '../src/world/engineeringWindows.ts'
import { galleryRail } from '../src/world/engineeringGallery.ts'
import { engineering as plan,engineeringFloor } from '../src/world/engineeringPlan.ts'
import { wingBuilding,wingRoof } from '../src/world/engineeringWings.ts'
import { innerPlanters } from '../src/world/engineeringGardens.ts'
import { flowerBoxes } from '../src/world/engineeringPlan.ts'
import { ADMIN,ADMIN_BASE } from '../src/world/terrain.ts'
import { place } from '../src/places.ts'

const sides=[-1,1]

test('正门门扇和铁花窗退在檐墙后，校名边框的长短边分别有五枚、两枚圆饰',()=>{
  const q=probe(m=>engineeringPortal(m,true,-12,12,16.085,0xd9cbb5))
  const {plaque,plaqueW,plaqueH}=plan
  assert.ok(q.z(.232,5.086)<-.191)
  assert.ok(q.z(.781,8.901)<-.191)
  close(q.z(2.717,15.97),0)
  close(q.z(.093,plaque),.087)
  for(const s of sides)for(const vertical of [false,true]){
    const half=(vertical?plaqueW:plaqueH)*.5-.2405,n=vertical?2:5
    const pitch=((vertical?plaqueH:plaqueW)-.884)/n
    const depth=u=>vertical?q.z(s*half,plaque+u):q.z(u,plaque+s*half)
    for(let i=0;i<n;i++){
      const p=(i-(n-1)/2)*pitch
      close(depth(p),.169,.004)
      assert.ok(depth(p+.204)<.165)
    }
  }
})

test('铁花窗中央有五列六行双线交叉花格，四周还有一圈窄框',()=>{
  const w=3.107,h=3.795
  const q=probe(m=>transom(m,w,h))
  const dx=w*.877/5,dy=h*.898/6
  for(let i=-2;i<=2;i++)for(let j=0;j<6;j++){
    const x=i*dx,y=h/2+(j-2.5)*dy
    close(q.z(x,y),0,.003)
    for(const s of sides) {
      assert.ok(q.z(x+dx*.186*s,y)>.022)
      assert.ok(q.z(x,y+dy*.186*s)>.022)
    }
    assert.ok(q.z(x+dx/2,y)>.043)
    assert.ok(q.z(x,y+dy/2)>.043)
  }
  for(const s of sides){
    assert.ok(q.z(s*(w/2-.036),h/2+dy*.5)>.034)
    close(q.z(s*w*.469,h/2+dy*.5),0,.003)
  }
})

test('凸窗下方砌石，翻转窗扇只占中间三格，邻窗侧面和两边固定玻璃各自连续',()=>{
  const q=probe(m=>steelWindows(m,-6.368,6.144,true))
  const x=-8.416
  assert.ok(q.z(x,9.068)>1.02)
  assert.ok(q.z(x,9.564)<.493)
  close(q.z(x,8.407),.77)
  close(q.z(x,4.691),.814)
  for(const s of sides)close(q.z(x+s*.74,9.072),.77)
  for(const k of [-8.416,-6.368,-4.32])for(const y of [5.45,8.061,11.733,14.165])
    assert.ok(q.z(k,y)>.86)
})

test('上层石栏中间有透孔，凸窗的步行边界只在有窗的位置外推',()=>{
  const rail=probe(m=>galleryRail(m,0))
  assert.equal(rail.z(0,18.023),undefined)
  assert.ok(rail.z(.155,18.023)>.025&&rail.z(-.155,18.023)>.025)
  const floor=ADMIN_BASE+plan.deck
  for(const s of sides){
    assert.equal(engineeringFloor(s*5.9,plan.entry+.858),null)
    assert.equal(engineeringFloor(s*(plan.half+.856),plan.center+6.3),null)
    close(engineeringFloor(0,plan.entry+.856),floor)
    close(engineeringFloor(s*(plan.half+.998),plan.center-.31),floor)
  }
  const parts=place('admin').detail.parts
  for(const slug of ['door','steel','plaque','arch','rail','brace']){
    const v=parts.find(x=>x.slug===slug)
    assert.ok(v?.start)
    assert.ok(Number.isFinite(engineeringFloor(...ADMIN.local(...v.start.walk))))
  }
})

test('四角配楼的檐口和正脊留出侧廊，三组横窗有三、四、三扇，高窗外翻',()=>{
  const [near,far]=plan.pair
  const width=2*(plan.wingHalf+wingRoof.overhang)
  for(const p of plan.pair){
    const ratio=(p.depth+2*wingRoof.overhang)/width
    assert.ok(ratio>1.405&&ratio<1.47)
  }
  const clear=near.z-far.z-(near.depth+far.depth)/2-2*wingRoof.overhang
  assert.ok(clear>8.47&&clear<9.51)
  const q=probe(m=>m.at(0,0,-near.depth/2,0,()=>wingBuilding(m,near.depth,false)))
  assert.ok(q.y(.113,-2.612)>q.y(.113,.724)+4.33)
  // The frames stand out from the glass in actual depth.
  for(const s of sides){
    for(const x of [.83,4.443-.419,4.443+.419])close(q.z(x*s,6.13,2),-.089,.008)
    for(const x of [1.31,3.412,4.8])close(q.z(x*s,6.13,2),-.141,.006)
    close(q.z(s*2.39,6.13,2),0)
    close(q.z(s*4.439,3.13,2),-.141)
    assert.ok(q.z(s*4.439,1.71,2)>.181)
    close(q.z(s*1.314,3.13,2),.065,.005)
  }
  assert.ok(q.z(.291,1.71,2)<-.12)
})

test('拱门口的三只花箱中间高、两侧低。两支台阶、门洞的两侧都能通行',()=>{
  const q=probe(innerPlanters),{z,pitch}=flowerBoxes
  assert.ok(q.y(0,z)>1.43)
  for(const s of sides){
    assert.ok(q.y(s*pitch,z)>1&&q.y(s*pitch,z)<1.11)
    assert.equal(q.y(s*2.43,z),undefined)
    for(const x of [0,1.114,1.74])assert.equal(engineeringFloor(s*x,z),null)
    for(let v=21.914;v<29;v+=.03){
      close(engineeringFloor(s*2.69,v),ADMIN_BASE+.103)
      assert.ok(Number.isFinite(engineeringFloor(s*plan.stair,v)))
    }
    assert.equal(engineeringFloor(s*17.711,27.268),null)
  }
})

test('九一二券门三个内尖与外圈分离，四道短梁的梁头齐平',()=>{
  const q=probe(fieldGate)
  const at=(x,h)=>q.z(x,ground+h,49,6)-gate
  close(at(0,2.636),.167)
  close(at(.267,2.636),.036)
  for(const s of sides){
    const polar=t=>at(s*2.587*Math.sin(t),2.587*Math.cos(t))
    close(polar(Math.PI/4),.167)
    close(polar(Math.PI/4+.137),.036)
    close(at(s*1.381,1.428),.143)
    close(at(s*1.381,1.317),.166)
    for(const x of [.5*corbelPitch,1.5*corbelPitch]){
      const h=upper-ground-.409
      close(at(s*x,h)+gate,deckFront+.098,.006)
      close(at(s*(x-.293),h),0)
    }
  }
  // The condenser is below the east end of the bridge, not on its deck.
  assert.equal(fieldStairFloor(.272-mouth,gate+.882,ground),null)
  assert.equal(fieldStairFloor(.272-mouth,gate+.882,upper),upper)
  assert.equal(fieldStairFloor(mouth-.293,gate+.882,ground),ground)
})
