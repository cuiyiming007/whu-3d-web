import { Model, Skin } from './mesh.ts'
import { protectionMarker as a } from './gymPlan.ts'
import { protectionTablet } from './protectionTablet.ts'

export function gymApproach(m:Model){
  m.slab(-2.48,-.061,20.807,33.366,6.532,0xc7bfab,Skin.grassPaver)
  m.slab(0,-.043,22.841,5.654,10.872,0xc7bca9,Skin.paving)
  m.slab(0,-.134,25.81,21.146,3.613,0xc8bca9,Skin.paving)
  m.slab(-20.486,-.092,20.65,2.604,6.261,0xb9b193,Skin.grassPaver)
  m.at(a.x,-.054,a.z,0,()=>protectionTablet(m,'gym'))
  for(const [x,z] of [[-9.52,18.918],[6.58,18.969]]){
    m.box(x,-.122,z,3.118,.142,2.635,0xbcb397,Skin.granite)
    m.slab(x,.031,z,2.75,2.32,0x788750,Skin.lawn)
  }
}
