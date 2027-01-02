import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { Model, Skin } from '../src/world/mesh.ts'
import { sisterRoof } from '../src/world/sisterRoof.ts'
import { close, probe } from './measure.mjs'
import { lawGallery, lawBevel } from '../src/world/lawGallery.ts'
import { lawPier, lawCorner } from '../src/world/lawMasonry.ts'
import { lawRidge } from '../src/world/lawRidge.ts'
import { lawWing } from '../src/world/lawWing.ts'
import { towerBand } from '../src/world/lawTower.ts'
import { courtTrees, sisterHallFloor } from '../src/world/lionPlan.ts'
import { artsPlan, annex, lawPlan } from '../src/world/lionPlan.ts'

test('老法学院檐下三联窗有成对立框，砖墙端窗的两翼向外打开',()=>{
  const h=probe(m=>lawGallery(m,lawPlan.width/2,false,false))
  const pitch=(3.639-.435-.073)/3
  for(const j of [-1,0,1]){
    const x=pitch*j
    close(h.z(x,9.412),.064,.004)
    for(const s of [-1,1])close(h.z(x+s*(pitch-.144)/2,9.413),.115,.004)
    assert.ok(h.z(x,10.115)>.114)
    assert.ok(h.z(x,10.831)<.123)
  }
  for(const s of [-1,1]){
    const x=12.36*s
    close(h.z(x,9.329),.064,.004)
    for(const t of [-1,1])assert.ok(h.z(x+t*1.013,9.329)>.28)
    assert.ok(h.z(x,10.879)>h.z(x+1.247,10.879)+.048)
    assert.ok(h.z(x,8.77)>.247)
  }
})

test('法学院的钢窗窗楣和檐下叠梁之间留有半米多高的青砖，绕过削角',()=>{
  const span=lawPlan.width/2
  const h=probe(m=>lawGallery(m,span,false,false))
  for(const s of [-1,1]){
    const x=12.36*s,bevel=s*(span-lawBevel+.535)
    close(h.z(x,10.894),.2265,.004)
    for(const y of [10.941,11.12,11.33,11.474]){
      close(h.z(x,y),.1315,.004)
      close(h.z(bevel,y),.1295-.535,.004)
    }
    for(const [y,d] of [[11.511,.3195],[11.702,.446]])
      close(h.z(bevel,y),d-.535,.004)
  }
})

test('法学院北翼交接处每边两扇开窗，中缝为实墙',()=>{
  const h=probe(m=>lawGallery(m,lawPlan.width/2,false,true))
  for(const s of [-1,1]){
    const x=7.637*s
    close(h.z(x,9.446),.184,.005)
    for(const t of [-1,1]){
      assert.ok(h.z(x+t*.232,9.477)>.285)
      close(h.z(x+t*.816,9.477),.053,.005)
    }
  }
})

test('法学院窄窗的四根护栏在玻璃前，最末一笔沿回纹右缘上折',()=>{
  const h=probe(m=>lawCorner(m,1,17.17,7.689,12.353,4,false))
  for(const u of [-1.5,-.5,.5,1.5]){
    const x=12.353+u*.997
    for(const t of [-1.5,-.5,.5,1.5]){
      for(const y of [2.558,6.194])close(h.z(x+t*.326/3,y),.126,.006)
    }
    close(h.z(x,6.194),.046,.005)
    close(h.z(x,5.901),.121,.006)
  }
  close(h.z(12.353+2.5*.628,8.157),.239,.005)
  close(h.z(12.353+2.5*.628+.076,8.157),.1645,.004)
})

test('法学院正脊中段为两道横钩，两端有高低两级石卷',()=>{
  const w=21.863,top=17.536
  const h=probe(m=>lawRidge(m,w,top))
  close(h.y(.49,.135),top+.954)
  for(const s of [-1,1]){
    close(h.y(s*1.845,.075),top+.831)
    close(h.z(s*1.947,top+.26),.255,.004)
    close(h.z(s*1.947,top+.353),.2245,.004)
    close(h.y(s*(w/2-.343),.174),top+1.031)
    close(h.y(s*(w/2-1.308),.174),top+.77)
  }
})

test('法学院北翼三组窄窗贯通上下，塔前九扇低窗按同一间距分布',()=>{
  const {width:w,depth:d,tower:t}=annex
  close(annex.z+d/2,-lawPlan.depth/2+.025,.002)
  assert.ok(d>12.12&&d<12.91&&t>2.338&&t<2.859)
  const h=probe(m=>m.at(t/2,0,-w/2,-Math.PI/2,()=>lawWing(m)))
  const run=d-t-1.072
  for(let i=0;i<9;i++){
    const x=run*(i-4)/8
    close(h.z(x,2.616),-.115,.005)
    if(i%3===1){
      close(h.z(x,7.516),-.115,.005)
      close(h.z(x,6.032),.0055,.004)
    }else close(h.z(x,7.516),.031,.004)
    assert.ok(h.z(x+.435,2.616)>0)
  }
})

test('削角塔下两对石刻夹一块退后的深色嵌板',()=>{
  const h=probe(m=>towerBand(m,0))
  close(h.z(0,8.679),.322,.003)
  for(const s of [-1,1]){
    for(const u of [.427,.875])assert.ok(h.z(s*u,8.689)>.379)
    assert.equal(h.z(.58*s,8.97),undefined)
    assert.ok(h.z(1.059*s,8.971)>.38)
  }
})

test('法学院石柱脚有外撇、凹弧和挑出的方石，柱身两面在阴角相接',()=>{
  const h=probe(m=>lawPier(m,0,2.74))
  assert.ok(h.z(.343,.11)>h.z(.343,.431))
  assert.ok(h.z(.343,.534)>h.z(.343,.772))
  assert.ok(h.z(.343,.772)<h.z(.343,.925))
  close(h.z(.343,1.532),.563,.002)
  close(h.z(.343,4.362),.398,.003)
  const corner=probe(m=>{
    lawPier(m,17-1.4065,2.813,true)
    m.at(17,0,-17,Math.PI/2,()=>lawPier(m,1.4065-17,2.813,true))
  })
  for(const y of [.762,1.413,4.417]){
    assert.ok(corner.z(17-.601,y)>.309)
    assert.ok(corner.z(17,y)<-.08)
  }
})

test('法学院顶层青砖沿斜线转角，转角下两道卷纹紧挨方形柱颈',()=>{
  const a=lawPlan.width/2
  const h=probe(m=>lawGallery(m,a,false,false))
  for(const s of [-1,1]){
    close(h.z(s*(a-lawBevel-.1),9.909),.1295,.004)
    for(const d of [.127,.516,.93])close(h.z(s*(a-lawBevel+d),9.909),.1295-d,.004)
    const cap=probe(m=>lawCorner(m,s,a,7.689,12.353,4,false))
    assert.ok(cap.z(s*(a-.41),9.434)>.431)
    assert.ok(cap.z(s*(a-1.21),9.051)>.431)
    assert.equal(cap.z(s*(a-1.21),9.342),undefined)
    assert.ok(cap.z(s*(a+.063),9.172)>.34)
  }
})

test('两院柏树落点和支撑杆避开南门通道，近地面不穿树干',()=>{
  for(const [plan,rows] of [[artsPlan,courtTrees.arts],[lawPlan,courtTrees.law]]){
    for(const tree of rows){
      const [x,z]=tree.root
      assert.equal(sisterHallFloor(...plan.frame.world(x,z)),null)
      for(const [dx,dz] of tree.props)
        assert.equal(sisterHallFloor(...plan.frame.world(x+dx,z+dz)),null)
    }
    for(const s of [-.921,0,.921])for(let z=22;z<29;z+=.19)
      assert.notEqual(sisterHallFloor(...plan.frame.world(s,z)),null)
  }
})

test('文、法两院的筒瓦疏密不同，屋面各列对准自己的圆瓦当，斜脊处收短',()=>{
  for(const arts of [false,true]){
    const {width,depth,court}=arts?artsPlan:lawPlan
    const e=arts?3.129:2.131,start=width/2+e,end=depth/2+e
    const count=arts?168:136,spacing=start*2/count
    const m=new Model()
    sisterRoof(m,width,depth,court,arts)
    const rows=new Map()
    for(const {mesh} of m.chunks(new MeshBasicMaterial(),'斜脊')){
      const {surface,position}=mesh.geometry.attributes
      for(let i=0;i<position.count;i++){
        const z=position.getZ(i),x=position.getX(i)
        if(surface.getZ(i)!==Skin.glazedRoll||Math.abs(x)>=start-.015||z<=0)continue
        // On the hip, rolls from the perpendicular face have a
        // different axis. Follow the centre and the last metre here.
        const j=Math.floor((x+start)/spacing)
        if(z<=end+.004&&Math.abs(x)>=10)continue
        const mid=spacing*(j+.5)-start
        assert.ok(Math.abs(x-mid)<.317*spacing)
        if(z>end+.004)rows.set(j,mid)
      }
    }
    assert.equal(rows.size,count-2)
    assert.ok(!rows.has(0)&&!rows.has(count-1))
    close(rows.get(count/2+1)-rows.get(count/2),arts?.241:.284,.003)
  }
})
