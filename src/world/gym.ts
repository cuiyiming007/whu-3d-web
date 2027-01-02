import { Model, Skin } from './mesh.ts'
import { sides, stairs } from './details.ts'
import { cement } from './heritage.ts'
import { gymArcade } from './gymArcade.ts'
import { gymEntrance, gymLintels, parapet, plaster, dado } from './gymJoinery.ts'
import { gymApproach } from './gymMarker.ts'
import { gymBridge } from './gymBridge.ts'
import { forecourt, GYM, gymDoor, gymSection, gymWall, hallFloor, stair } from './gymPlan.ts'
import { upperHall } from './gymEndWindows.ts'
import { gymRoof } from './gymRoof.ts'
import { gymWings } from './gymWings.ts'

const {half,span,spring,deck}=gymSection
const {north,south,end,bridge,west,east,eastHall,westHall,eastTip}=gymWall
const lower=forecourt-hallFloor,apron=0xc3b7a2

function fieldSide(m:Model) {
  m.at(0,lower,0,0,()=>{
    m.box(-.656,-.576,-24.05,39.582,.576,21.126,0xcabca7,Skin.paving)
    m.box(0,-.449,-15.814,29.688,.468,4.427,0xbfb4a0,Skin.paving)
    m.slab(0,.029,-17.978,29.156,.165,0x635e54,Skin.grille)
    m.detail(()=>{
      for(const s of sides)for(const i of [7.114,10.863]){
        m.box(s*i,.052,-14.413,1.123,.728,.631,0xc9c6b7)
        m.at(s*i,.39,-14.744,Math.PI,()=>{
          m.wall(0,-.283,0,1.019,.578,cement,Skin.grille,14,1)
          m.ellipsoid(-.158,.013,.013,.244,.241,.031,0x615d5c,10,5)
        })
      }
    })
  })
}

function paths(m:Model) {
  const {foot,head,mid,width,count}=stair
  m.box(0,-.374,(east+17.46)*.5,eastHall*2,.374,17.46-east,apron,Skin.paving)
  m.box(26.334,-4.153,-12.44,2.376,4.154,12.144,plaster,Skin.ashlar)
  m.slab(26.334,.012,-12.44,2.378,12.146,apron,Skin.paving)
  m.box(26.72,-4.162,-19.544,1.571,4.162,2.227,plaster,Skin.ashlar)
  m.slab(26.72,.011,-19.544,1.596,2.241,apron,Skin.paving)
  m.box(31.137,-.43,.149,5.718,.427,4.089,0xd4c8b2,Skin.paving)
  for(const s of sides){
    m.box(s*(bridge+28.46)*.5,-3.419,0,28.46-bridge,3.423,2*end+.006,apron,Skin.paving)
    m.box(s*(eastTip+28.46)*.5,-3.72,end+2.416,28.46-eastTip,3.687,4.836,0x799456,Skin.lawn)
  }
  m.at(foot,lower,mid,-Math.PI/2,()=>{
    stairs(m,0,0,0,width,-lower,head-foot,count,false,-.46)
    for(const s of sides)m.beam([s*width*.47,.082,0],[s*width*.47,-lower+.112,foot-head],.127,dado,4)
  })
  fieldSide(m)
}

function hall(m:Model){
  // Cross-shaped base. Leave the gallery wall open for its middle doors.
  const core=west-1.291
  m.box(0,lower-.817,(east-core)*.5,2*eastHall,deck-lower+.63,east+core,plaster,Skin.render,.781)
  // Stop the core at the back of the small north vestibule. A solid
  // block up to the front line would be visible through the open leaf.
  const back=north-gymDoor.depth
  m.box((back-south)*.5,lower-.633,0,back+south,deck-lower+.449,2*end,plaster,Skin.render,.817)
  const halfDoor=gymDoor.width*.5
  for(const s of sides)m.box((back+north)*.5,lower-.651,s*(end+halfDoor)*.5,
    gymDoor.depth,deck-lower+.449,end-halfDoor,plaster,Skin.render,.832)
  m.box((back+north)*.5,gymDoor.head,0,gymDoor.depth,deck-gymDoor.head-.15,gymDoor.width,plaster,Skin.render)
  m.box((back+north)*.5,lower-.761,0,gymDoor.depth,-lower+.769,gymDoor.width,plaster,Skin.render)
  for(const s of sides){
    m.box(s*(westHall+eastHall)*.5,lower-.693,-core/2,westHall-eastHall,deck-lower+.475,core,plaster,Skin.render)
    m.at(s*half,0,0,s*Math.PI*.5,()=>gymLintels(m,'end'))
    m.at(0,0,s*span,s>0?0:Math.PI,()=>gymLintels(m,s>0?'east':'west'))
  }
  m.box((north-south)/2,deck-.227,0,north+south,.228,2*end,cement,Skin.paving)
  m.box(0,deck-.234,0,eastHall*2,.234,2*east,cement,Skin.paving)
  m.box(0,deck-.263,-(west+end)*.5,2*westHall,.261,west-end,cement,Skin.paving)
  upperHall(m)
  m.box(0,6.239,0,2*half,spring-6.239,2*span,0xbdb7a6)
  m.at(0,0,east,0,()=>{
    gymEntrance(m,eastHall*2,'east')
    parapet(m,0,deck,.431,2*eastHall)
    m.box(0,deck-.264,.293,2*eastHall,.264,.672,0x9e907a)
  })
}

/** Songqing Gymnasium. The 35.05 × 21.34 m clear span belongs to the
 * elevated hall. North and south bridges sit above pairs of lightwells. */
export function songqing(m:Model){
  m.at(GYM.x,hallFloor,GYM.z,GYM.yaw,()=>{
    hall(m)
    for(const s of sides){
      gymBridge(m,s)
      for(const westSide of [true,false])gymWings(m,s,westSide)
    }
    gymArcade(m)
    paths(m)
    gymApproach(m)
    gymRoof(m)
  })
}
