import type { Model } from './mesh.ts'
import { blueMoon } from './blueMoonPlan.ts'
import { blueRoof } from './blueMoonRoof.ts'
import { blueWalls } from './blueMoonWalls.ts'
import { bluePassage } from './blueMoonPassage.ts'

export function blueBuilding(m:Model){
  m.at(blueMoon.x,0,blueMoon.z,blueMoon.yaw,()=>{
    blueWalls(m)
    blueRoof(m)
    bluePassage(m)
  })
}
