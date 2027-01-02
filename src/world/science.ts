import { Model, Skin } from './mesh.ts'
import { sides, stairs } from './details.ts'
import { cement } from './heritage.ts'
import { sciencePorch } from './sciencePorch.ts'
import { SCIENCE } from './terrain.ts'
import { northHall } from './scienceNorth.ts'
import { scienceCore } from './scienceCore.ts'
import { rearLab } from './scienceWings.ts'
import { earlyLab } from './scienceLab.ts'
import { northeastDoor } from './scienceDoor.ts'
import { science } from './sciencePlan.ts'
import { scienceCourts } from './scienceCourts.ts'
import { carvedRail, scienceTerraces } from './scienceStairs.ts'

const {offset,first,last,side,wall,rear,rearFront,entry,end}=science
const stone=0xbeaf98

export function scienceHall(m:Model){
  m.at(SCIENCE.x,SCIENCE.base,SCIENCE.z,SCIENCE.yaw,()=>{
    m.at(0,0,offset,0,()=>{
      scienceCore(m)
      scienceCourts(m)
      scienceTerraces(m)
      northHall(m)
      for(const s of sides)sciencePorch(m,s)
    })
    // The flight down from the avenue to the stadium has a separate axis.
    m.platform(0,-13.573,63.335,10.86,.657,1.682,stone,Skin.stone,cement,Skin.paving)
    m.platform(0,-9.076,53.949,11.543,1.236,.982,stone,Skin.ashlar,cement,Skin.paving)
    stairs(m,0,-12.92,62.56,11.54,5.1,8.14,30,false,-13.68)
    for(const s of sides)carvedRail(m,[5.717*s,-12.833,62.56],[5.717*s,-7.744,54.42],3)
  })
}

export function* laboratories(){
  for(const s of sides){
    const x=entry[+(s>0)]
    for(const north of [false,true]){
      const m=new Model('deferred')
      const [a,b]=north?[(x+end)/2,(rear+rearFront)/2]:[(first+last)/2,(side+wall)/2]
      const [u,v]=SCIENCE.world(a*s,b+offset)
      m.at(u,SCIENCE.base,v,SCIENCE.yaw,()=>north?rearLab(m,s):earlyLab(m,s))
      if(north&&s>0)m.at(SCIENCE.x,SCIENCE.base,SCIENCE.z,SCIENCE.yaw,()=>northeastDoor(m))
      yield m
    }
  }
}
