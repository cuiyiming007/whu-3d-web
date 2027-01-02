import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { serviceDoor } from './towerPlan.ts'

// At the foot of the opening. Looking from the hill path one sees the
// back of a dark steel leaf, the crossbar and a pale latch near its edge.
export function ironDoor(m:Model,depth:number){
  const {r,height:h,yaw,width:w,pivot}=serviceDoor
  const steel=0x433d34,frame=0x312c27
  m.wall(0,0,-depth-.117,r*2+.046,h,0x292421)
  for(const s of sides){
    m.box(s*(r-.022),0,-.175,.045,h,.365,frame)
    m.box(s*(r-.034),0,.002,.039,h,.053,steel,Skin.metal)
    m.box(s*(r-.012),h-.029,-.093,.036,.029,.257,steel)
  }
  m.box(0,h-.034,-.033,r*2,.032,.064,steel)
  m.box(0,-.022,-.183,r*2,.022,.258,0x605442)
  m.at(r-.021,.016,pivot,yaw,()=>{
    const height=h-.078
    m.box(-w/2,0,0,w,height,.038,0x463931,Skin.metal)
    m.detail(()=>{
      for(const x of [-w+.027,-.026])m.box(x,0,0,.054,height,.077,frame)
      for(const y of [0,.796,height-.061])
        m.box(-w/2,y,-.006,w-.071,.059,.084,steel,Skin.metal)
      for(const y of [.254,1.322]){
        m.column(0,y,.007,.029,.181,0x615950,8)
        m.box(-.084,y+.022,0,.174,.109,.081,0x322e2c)
      }
      const a=-w+.096
      m.box(a,.728,-.048,.119,.187,.035,0x9e8b55,Skin.metal)
      m.beam([a,.798,-.052],[a,.798,-.112],.016,frame,7)
      m.beam([a,.798,-.111],[a+.132,.798,-.111],.013,0xb29e74,7)
      m.box(a,.729,.034,.077,.134,.049,0x84795e,Skin.metal)
    })
  })
}
