import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { Model, Skin } from '../src/world/mesh.ts'
import { close, probe } from './measure.mjs'
import { gymHip } from '../src/world/gymHip.ts'
import { highWindows, clerestoryEnd } from '../src/world/gymClerestory.ts'
import { gymGable } from '../src/world/gymGable.ts'
import { gymSeal } from '../src/world/gymSeals.ts'
import { lintelRelief } from '../src/world/gymLintel.ts'
import { upperHall } from '../src/world/gymEndWindows.ts'
import { gymSection, endBays } from '../src/world/gymPlan.ts'

const sides=[-1,1]
test('宋卿山墙中扇三组四列，边窗九列，上槛顺弧线截去高处的玻璃',()=>{
  const q=probe(gymGable)
  const panes=(a,b,n)=>{
    const dx=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+i*dx
      close(q.z(x+dx*.5,8.801),-.174,.002)
      assert.ok(q.z(x,8.801)>-.114)
    }
  }
  panes(-1.764,1.764,12)
  for(const s of sides){
    panes(s*2.75,s*5.017,9)
    assert.ok(q.z(s*.629,8.802)>-.104)
    close(q.z(s*4.892,9.402),.117,.002)
    close(q.z(s*2.876,9.402),-.174,.002)
  }
  for(let i=1;i<8;i++)assert.ok(q.z(.14,8.672+.2715*i)>-.114)
})

test('弧檐被白色托臂分成三段，每段十五枚圆瓦当，外段两端随檐口降低',()=>{
  const m=new Model()
  gymGable(m)
  const [,near]=m.chunks(new MeshBasicMaterial(),'弧檐')
  const {position:p,surface:s}=near.mesh.geometry.attributes
  const fields=[[],[],[]]
  for(let i=0;i<s.count;i++){
    if(s.getZ(i)!==Skin.tileEnd||s.getX(i)!==0||s.getY(i)!==0)continue
    const x=p.getX(i)
    fields[x< -2?0:x>2?2:1].push([x,p.getY(i)])
    close(p.getZ(i),.46,.002)
  }
  assert.deepEqual(fields.map(a=>a.length),[15,15,15])
  const [left,mid,right]=fields.map(a=>a.sort((a,b)=>a[0]-b[0]))
  close(mid[7][0],0,.001)
  close(mid[7][1],12.496,.002)
  for(let i=0;i<15;i++){
    close(left[i][0],-right[14-i][0],.002)
    close(left[i][1],right[14-i][1],.002)
    if(i)assert.ok(left[i][1]>left[i-1][1])
  }
})

test('两边方印互为镜像，回纹刻进石面，低处的回纹往相反方向折返',()=>{
  for(const s of sides)for(const high of [true,false]){
    const q=probe(m=>gymSeal(m,s,high))
    const depth=(u,v)=>q.z(s*((high?6.93:10.16)+u),(high?12.346:9.082)+v)
    const [x,y]=high?[-.225,.081]:[-.024,.092]
    close(depth(x,y),.236,.002)
    close(depth(x-.087,y+.079),.286,.002)
    close(depth(.092,high?.333:-.436),.236,.002)
    if(high){
      assert.ok(depth(-.052,1.339)>depth(.182,1.339))
      assert.ok(depth(0,.692)>depth(0,.825))
    }
  }
})

test('北桥上方的三间窗下有宽窗台，内扇外开而外侧留固定玻璃',()=>{
  const q=probe(m=>m.at(0,0,0,-Math.PI/2,()=>upperHall(m)))
  const {half}=gymSection
  assert.ok(endBays[2].span>endBays[1].span+1)
  for(const {centre:x,opening,corner} of endBays){
    if(corner){
      close(q.z(x,4.176,22),half)
      close(q.z(x,4.864,22),half-.254,.006)
      close(q.z(x+.428,5.018,22),half-.316,.005)
      close(q.z(x+opening/2+.034,4.895,22),half,.005)
      continue
    }
    assert.ok(q.z(x,4.221,22)<half-1.2)
    for(const s of sides){
      close(q.z(x+s*opening*.375,4.239,22),half+.101,.01)
      assert.ok(q.z(x+s*opening*.181,4.239,22)>half+.296)
    }
    close(q.y(x,half+.143),3.66,.005)
    close(q.y(x,half+.196),3.616,.005)
  }
})

test('宋卿东西长边各五间高窗，朝操场的内扇打开，墙角保留两扇矮窗',()=>{
  const {span,bay}=gymSection
  for(const side of [1,-1]){
    const q=probe(m=>m.at(0,0,0,side>0?0:Math.PI,()=>upperHall(m)))
    for(let j=-2;j<=2;j++){
      const x=j*bay
      close(q.z(x+1.336,4.279,16),span+.101,.01)
      if(side>0)close(q.z(x+.323,4.279,16),span+.163,.01)
      else assert.ok(q.z(x,4.279,16)<span-1.23)
    }
    for(const s of sides){
      close(q.z(s*3*bay,4.37,16),span,.005)
      close(q.z(s*3*bay,5.119,16),span-.254,.005)
    }
  }
})

test('门楣两侧的四瓣花环有凹心，花瓣的厚度和中心转折不同',()=>{
  const w=3.646,h=.447,q=probe(m=>lintelRelief(m,w,h))
  for(const s of sides){
    const x=s*(w*.5-.347)
    close(q.z(x,h*.5),.214,.001)
    for(const t of sides){
      close(q.z(x+t*.191,h*.5),.25,.001)
      close(q.z(x,h*(.5+t*.301)),.25,.001)
    }
  }
  close(q.z(0,h*.5),.191,.002)
  assert.ok(q.z(0,h*.781)>.209)
})

test('宋卿最低一层瓦檐的斜脊有头饰、六只分开的坐兽，兽口上下颌留空',()=>{
  const length=3.715
  const q=probe(m=>gymHip(m,t=>[0,0,-length*t]))
  assert.ok(q.y(0,-.063*length)>.463)
  for(let i=0;i<6;i++){
    const t=.163+.081*i
    assert.ok(q.y(0,-t*length+.031)>.411)
    assert.ok(q.y(0,-(t+.041)*length)<.301)
  }
  const a=probe(m=>m.at(.803*length,0,0,Math.PI/2,()=>gymHip(m,t=>[0,0,-length*t])))
  assert.equal(a.z(.331,.382),undefined)
  assert.ok(a.z(.31,.581)>.11)
  assert.ok(a.z(.322,.216)>.11)
  assert.ok(a.y(.414,.11)>.832)
})

test('宋卿上排两端有成对方格，下排有折角和居中小格，檐口端头一圆一方',()=>{
  const q=probe(m=>highWindows(m,0,0,1.326))
  close(q.z(.511,.634),.055,.002)
  close(q.z(.51,.868),.095,.003)
  close(q.z(.688,.63),.0945,.006)
  close(q.z(.815,.63),.055,.003)
  close(q.z(.819,.708),.0945,.005)
  close(q.z(.076,.943),.0945,.004)
  close(q.z(.212,.943),.055,.004)
  const high=probe(m=>highWindows(m,0,0,.886,true))
  close(high.z(.46,.406),.055,.004)
  close(high.z(.904,.406),.0945,.004)
  close(high.z(.904,.301),.055,.004)
  for(const upper of [true,false])for(const s of sides){
    const t=probe(m=>m.at(0,0,-gymSection.lantern,-s*Math.PI/2,()=>clerestoryEnd(m,s,0,-1.208,upper)))
    close(t.z(s*.043,.488),upper?.161:.203,.002)
    close(t.z(s*.043,.488,-1,2,1),upper?-.153:-.142,.002)
    assert.equal(t.z(s*.309,.436)!==undefined,upper)
  }
})
