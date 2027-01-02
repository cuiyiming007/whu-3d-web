import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { place, findPlaces } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { close, probe } from './measure.mjs'
import {urban, urbanBase as base, passage, joint, north} from '../src/world/urbanPlan.ts'
import {urbanSchool} from '../src/world/urban.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,data)
const {y}=probe(m=>urbanSchool(m,relief))
const at=(u,v,h=75,dir=-1)=>y(...urban.world(u,v),base+h,dir,99)-base

test('城设专教楼分段升高，屋顶留出院子，过街楼只从二楼开始连接',()=>{
  for(const [x,r] of [[-57,15.493],[10,15.641],[23,16.703],[46,19.7]])close(at(x,8),r+.567)
  close(at(passage,-7.9,1,1),3.457)
  close(at(-18,4),surface.floor(...urban.world(-18,4))-base)
  assert.equal(findPlaces('classes','城市设计学院')[0],place('urban'))
  assert.equal(place('urban').group,'classes')
})

test('北侧挑空楼梯每跨上移一层，半圆形休息平台通向上层',()=>{
  for(const [j,i] of [2,5,7].entries()){
    const x=joint(i+.5),h=j*3.834
    close(at(x+2.242,north+.817,h+1.5,1),h+7.668-.376)
    close(at(x-1.106,north+1.42,h+3.834),h+2.117-.212)
  }
})

test('穿过城设院连廊可以双向走完整条坡道，脚下与地砖同高',()=>{
  for(const u of [passage-1,passage,passage+1]){
    for(const [from,to] of [[-16,22],[22,-16]]){
      const a=urban.world(u,from),b=urban.world(u,to)
      const end=surface.move(a,b[0]-a[0],b[1]-a[1])
      close(end[0],b[0])
      close(end[1],b[1])
    }
    for(let v=-14;v<=22;v+=.75){
      const p=urban.world(u,v),h=surface.floor(...p)
      assert.ok(h!==null)
      close(y(...p,h+.2,-1,.5),h)
    }
  }
})
