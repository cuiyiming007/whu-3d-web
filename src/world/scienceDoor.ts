import { Model, Skin } from './mesh.ts'
import { doors } from './collegeSites.ts'
import { band, bronze, glass, light, sides, stairs, stone, walnut, wood } from './details.ts'

export function northeastDoor(m:Model){
  // A side entrance to the northeastern wing, sharing the historic walls.
  const {localFrame:f,front,landing,width,rise,run}=doors.durham
  m.at(f.x,0,f.z,f.yaw,()=>{
    stairs(m,0,.087,front,width,rise,run,4,false,-.23)
    m.box(0,-.23,landing/2,width,.317+rise,landing+.025,band,Skin.stone)
    m.box(0,.62,.21,3.74,3.49,.77,band,Skin.stone)
    for(const s of sides){
      m.box(1.47*s,.67,.62,.41,3.38,.44,light,Skin.stone)
      m.box(1.47*s,.67,.62,.53,.41,.54,stone)
      m.box(.58*s,.68,.62,1.15,2.41,.07,wood)
      m.wall(.58*s,1.56,.665,.98,1.38,glass,Skin.glass,3,4)
      m.box(.11*s,1.45,.71,.046,.39,.05,bronze)
    }
    m.box(0,3.06,.6,2.57,.58,.21,walnut)
    m.wall(0,3.14,.72,2.35,.39,glass,Skin.glass,8,1)
    m.box(0,3.79,.51,4.17,.3,1.06,stone)
    m.box(0,4.09,.56,4.39,.13,1.15,light)
    m.box(0,3.44,.72,3.07,.48,.14,walnut)
    m.label(0,3.67,.81,2.91,.46,'武汉大学杜伦大学联合学院','#f1e1ae','transparent')
  })
}
