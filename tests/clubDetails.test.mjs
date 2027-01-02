import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { Model, Skin } from '../src/world/mesh.ts'
import { clubCourts } from '../src/world/clubCourts.ts'
import { clubEaveRun } from '../src/world/clubEaveRun.ts'
import { stoneTitle } from '../src/world/clubStoneTitle.ts'
import { close, probe } from './measure.mjs'
import { hallWindows, sideWall } from '../src/world/clubWindows.ts'
import { clubBody } from '../src/world/clubPlan.ts'
import { clubPier } from '../src/world/clubBridge.ts'

test('礼堂七组下层亮窗有回折的格心，五组上层气窗为整片玻璃',()=>{
  for(const upper of [true,false]){
    const face=probe(m=>hallWindows(m,upper))
    const n=upper?2:3,pitch=upper?4.836:4.849,w=(upper?3.702:3.671)/3
    const z=upper?3.999:7.936,y=upper?10.629:6.619
    for(let i=-n;i<=n;i++){
      const x=i*pitch
      for(const j of [-1,0,1]){
        const u=x+w*j
        close(face.z(u,y+.232),z-.103,.003)
        for(const s of [-1,1]){
          close(face.z(u+s*.098,y+.232),z-(upper?.103:.0715),.003)
          close(face.z(u+s*.294,y+.232),z-(upper?.103:.0715),.003)
          close(face.z(u+s*.294,y+.447),z-.103,.003)
        }
      }
      for(const s of [-1,1]){
        close(face.z(x+s*.5*w,y+.242),z-.054,.003)
        close(face.z(x+s*(w*1.5+.022),y+.242),z,.003)
      }
      close(face.z(x,y+(upper?.644:1.083)),z,.003)
    }
  }
})

test('饭厅南面四间各有四扇红窗，窗下是凸出的通长窗台',()=>{
  const face=probe(m=>sideWall(m,false))
  const w=(2.434-.053)/4
  for(const i of [-3,-1,1,3]){
    const x=2*clubBody.arcade/7*i
    for(const j of [-1.5,-.5,.5,1.5]){
      const u=x+w*j
      close(face.z(u,2.128,12),10.678,.003)
      for(const s of [-1,1])close(face.z(u+s*.114,2.128,12),10.7135,.003)
    }
    for(const s of [-1,1])close(face.z(x+s*1.535,1.653,12),10.9295,.003)
  }
})

test('桥梯上口石柱有方底、收颈和四面凸起的方饰',()=>{
  const pier=probe(m=>clubPier(m,0,0,0,1.688))
  close(pier.z(0,.066),.12,.003)
  close(pier.z(0,.455),.107,.003)
  close(pier.z(0,1.563),.094,.003)
  close(pier.z(0,1.662),.1295,.003)
  close(pier.z(.087,1.662),.112,.003)
  close(pier.y(.018,.004),1.801,.003)
})

test('南北入口各有一块 WHU1893 门牌，三扇门的实心下板高于窗扇下框',()=>{
  for(const north of [false,true]){
    const m=new Model()
    sideWall(m,north)
    const labels=m.labels.filter(l=>l.words==='WHU1893')
    assert.equal(labels.length,1)
    close(labels[0].pos[0],0)
    const face=probe(null,[m]),pitch=(2.882-.106)/3
    for(const x of [-pitch,0,pitch]){
      const wood=face.z(x,.958,12),glass=face.z(x,1.654,12)
      close(wood,10.73,.004)
      close(glass,10.696,.004)
      assert.ok(face.z(x,1.894,12)>glass+.023)
    }
  }
})

test('角梁旁的筒瓦按同一列穿过屋面，遇到两边的斜脊就结束',()=>{
  const p=(t,u)=>[u*(5.3-2.22*t),.65*t+.38*t*t,3.1*(1-t)]
  const m=new Model()
  clubEaveRun(m,p,[0,.103,.19,.321,.46,.65,.81,1],24,[-1,1])
  const centers=new Set()
  for(const {mesh} of m.chunks(new MeshBasicMaterial(),'白椽')){
    const {surface,position}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++)if(surface.getZ(i)===Skin.glazedRoll){
      const x=position.getX(i),z=position.getZ(i)
      const column=Math.floor((x+5.3)/.265),cx=-5.3+(column+.5)*.265
      assert.ok(Math.abs(x-cx)<.089)
      assert.ok(Math.abs(cx)<=5.301-2.22*(1-z/3.1))
      centers.add(column)
    }
  }
  assert.equal(centers.size,38)
  assert.ok(!centers.has(0)&&!centers.has(39))
})

test('题名石的六个金字各自有起伏，纹理穿过正面和石肩相接处',()=>{
  const label=new Model()
  stoneTitle(label)
  const letters=new Set()
  for(const {mesh} of label.chunks(new MeshBasicMaterial(),'金字')){
    const {position}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),k=Math.round((x-.216)/.492+2.5)
      assert.ok(Math.abs(x-(k-2.5)*.492-.216)<.219)
      if(position.getZ(i)>.488)letters.add(k)
    }
  }
  assert.deepEqual([...letters].sort(),[0,1,2,3,4,5])
  const courtyard=new Model()
  clubCourts(courtyard)
  let high=0
  for(const {mesh} of courtyard.chunks(new MeshBasicMaterial(),'北院')){
    const {position,surface}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++)if(surface.getZ(i)===Skin.veinedRock){
      high=Math.max(high,position.getY(i))
      assert.ok(surface.getY(i)>=position.getY(i)-.002)
    }
  }
  close(high,1.773)
})
