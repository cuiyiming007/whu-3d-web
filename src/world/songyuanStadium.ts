import { Model } from './mesh.ts'
import { stadium,plaza } from './songyuanStadiumPlan.ts'
import { stadiumFront } from './songyuanStadiumFront.ts'
import { stadiumHalls } from './songyuanStadiumHalls.ts'
import { stadiumRoof } from './songyuanStadiumRoof.ts'
import { stadiumSteps } from './songyuanStadiumSteps.ts'

export function songyuanStadium(m:Model){
  m.at(stadium.x,plaza,stadium.z,stadium.yaw,()=>{
    stadiumHalls(m)
    stadiumRoof(m)
    stadiumFront(m)
    stadiumSteps(m)
  })
}
