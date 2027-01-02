import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { place } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { hall, flights, pit, shops, street, tables, terrace, treeFlight, portal, staff, shades, shadeDepth, glassLine, columnX, columnZ } from '../src/world/meiDiningPlan.ts'
import { meiDining } from '../src/world/meiDining.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,JSON.parse(read('campus.json')))
const model=probe(meiDining)
const local=([u,v])=>hall.world(u,v)

test('梅园食堂的两条街高差、平屋面采光带、曲面前檐和后排楼层分开',()=>{
  const p=place('meiyuan'),ground=q=>surface.floor(...local(q))
  for(const {walk} of [p,p.detail.start,...p.detail.parts.map(v=>v.start)])assert.ok(Number.isFinite(surface.floor(...walk)))
  const high=(x,z)=>model.y(...local([x,z]))-terrace
  close(high(-39.4,-5.78),6.29)
  close(high(-46.1,-5.78),5.088)
  close(high(2,-7.23),6.071)
  close(high(2,6.145),shops+10.483)
  close(high(-17.721,14.19),shops+6.998)
  close(ground([19.114,21.78]),terrace+shops)
  close(ground([-20.222,-24.421]),terrace+street+.156)
  for(const p of [pit,...tables,[-22.1,-18.693],[-20.918,-9.472],[27.533,-17.386]])assert.equal(ground(p),null)
})

test('梅园树池两侧、东侧折返梯与上街梯段每一级都能落脚，步行面与石材顶面相合',()=>{
  for(const {f,n,run,low,high} of flights)for(let j=0;j<n;j++){
    const offset=f===treeFlight.f?[-1.566,1.566]:[0]
    for(const x of offset){
      const p=local(f.world(x,run*(j+.52)/n))
      const level=terrace+low+(high-low)*(j+1)/n
      assert.ok(relief.meshHeight(...p)+.15<level)
      close(surface.floor(...p),level)
      close(model.y(...p,level+.312),level)
    }
  }
})

test('从两侧上平台、由弧窗绕行到梅园二路，步行不被台阶和栏杆接头拦截',()=>{
  const paths=[
    [[-20.352,-28.42],[-20.352,-19.68],[-18.018,-19.68],[-18.018,-15.186],[-22.496,-15.186],[-22.496,-12.042],[-21.014,-11.973],[-21.014,-10.023]],
    [[-23.622,-25.625],[-23.622,-19.666],[-28.693,-19.666]],
    [[-21.015,-11.927],[-15.084,-11.927],[-8.103,-14.923],[3.613,-18.55],[14.322,-19.928],[27.433,-19.655],[35.412,-18.418],[50.106,-15.879],[57.26,-14.49],[57.26,23.136],[17.422,23.44],[17.422,14.285]],
    [[41.437,-40.085],[41.437,-25.37],[47.771,-25.191],[47.771,-21.315],[35.672,-21.314],[35.412,-18.418]],
    [[49.647,-34.507],[43.485,-26.094],[41.438,-25.37]],
    [[57.223,28.099],[57.142,22.43],[51.162,22.43],[32.528,22.169],[-52.11,22.172]],
    [[-60.118,-20.184],[-60.118,-4.648],[-56.672,-4.648]],
  ]
  for(const path of paths){
    let p=local(path[0])
    for(const stop of path.slice(1)){
      const q=local(stop)
      p=surface.move(p,q[0]-p[0],q[1]-p[1])
      close(p[0],q[0],.046)
      close(p[1],q[1],.046)
    }
  }
})

test('学生门廊的柱脚、额枋和浮雕墙互相独立，门前可站到方柱内侧',()=>{
  const at=(x,z)=>local(portal.world(x,z))
  for(const s of [-1,1]){
    const x=s*columnX
    assert.equal(surface.floor(...at(x,columnZ)),null)
    close(surface.floor(...at(x-s*.93,columnZ)),terrace)
    close(model.y(...at(x,columnZ+.423),terrace+.58),terrace+.391,.013)
    close(model.y(...at(x,columnZ+.37),terrace+2.397),terrace+2.23)
    assert.ok(model.y(...at(x,columnZ))>terrace+3.17)
  }
  close(model.y(...at(4.821,1.372)),terrace+5.108)
  assert.equal(surface.floor(...at(4.821,1.372)),null)
  close(surface.floor(...at(4.824,2.332)),terrace)
})

test('弧窗外能沿木台走，台面、高脚凳与地面在玻璃内侧依次退进',()=>{
  const z=glassLine[6][1], x=(glassLine[6][0]+glassLine[7][0])/2
  for(const [d,h] of [[.376,1.093],[.974,.738],[1.416,.026]]){
    const p=local([x,z+d])
    close(model.y(...p,terrace+1.296),terrace+h,.012)
    assert.equal(surface.floor(...p),null)
  }
  for(let i=-5;i<=5;i++)close(surface.floor(...local([x+i*.49,z-.862])),terrace)
})

test('教工食堂五把伞分别落在砖地上，伞外的阴凉步道可连续通行',()=>{
  const at=(x,z)=>local(staff.world(x,z))
  assert.equal(shades.length,5)
  for(const x of shades){
    const p=at(x,shadeDepth+.221)
    assert.equal(surface.floor(...p),null)
    close(model.y(...p,terrace+1),terrace+.755)
    const q=at(x,shadeDepth+.414)
    assert.ok(model.y(...q,terrace+2.576)>terrace+2.136)
    close(surface.floor(...at(x,shadeDepth+1.625)),terrace)
  }
  for(let i=0;i<30;i++){
    const p=at(-6.2+i*.419,4.212)
    close(model.y(...p,terrace+.35),surface.floor(...p),.013)
  }
})

test('梅园斜梯与折返梯的栏杆接头给转身留有净宽',()=>{
  for(const d of [-.344,-.172,0,.086,.172,.344]){
    const pts=[[49.647+d*.48,-34.507],[43.904+d*.481,-26.429],[43.326+d*.516,-25.928],[41.438,-25.37+d]]
    for(const path of [pts,[...pts].reverse()]){
      let p=local(path[0])
      for(const q of path.slice(1).map(local)){
        const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.13)
        const dx=(q[0]-p[0])/n,dz=(q[1]-p[1])/n
        for(let j=0;j<n;j++)p=surface.move(p,dx,dz)
        close(p[0],q[0],.001)
        close(p[1],q[1],.001)
      }
    }
  }
})
