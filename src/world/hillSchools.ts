import { Skin } from './mesh.ts'
import { facade, line, railing, roof, sides, stairs, windowBay } from './details.ts'
import { type Context, chalk, mapped, trim, windowWall } from './collegeParts.ts'
import { doors } from './collegeSites.ts'
import { visitor } from './grounds.ts'

/** Former specimen building just east of the College of Science. A deep
 * brown stone portico projects below three storeys of closely set windows. */
export function specimen(ctx:Context) {
  const {m}=ctx
  const clay=0xc7a385,stone=0x615e57
  const top=mapped(ctx,{floors:4,pitch:4.46,bay:3.37,material:clay,stone:0xb09277,cap:0x969689,fins:0})
  m.box(.25,-.22,9.84,52.77,top+.23,.51,clay,Skin.stone)
  m.box(.25,0,10.07,52.85,.82,.43,0x9a8d7a,Skin.stone)
  // Group the middle three bays between thicker piers.
  for(const [x,n,w] of [[-14.51,6,19.27],[1.05,3,8.92],[15.32,6,18.73]]){
    line(n,w-2.1,u=>{
      for(let i=0;i<4;i++){
        if(x===1.05&&i===0)continue
        windowBay(m,x+u,1.13+4.54*i,10.14,x===1.05?2.41:1.82,2.79,0xf0e5d0,2,2)
      }
    })
  }
  line(5,50.64,x=>m.box(.25+x,0,10.26,.53,top-.46,.61,0xd5b79b))
  for(const i of [1,2,3])m.box(.25,4.52*i,10.16,52.75,.23,.55,0xb38d75)
  m.box(.25,top-.69,3.02,53.66,.67,14.75,0x9e907e)
  m.box(.25,top+.03,2.88,53.81,.17,14.95,0xc6b398)
  m.at(2.06,0,9.65,0,()=>{
    const {landing,front,rise,run,width}=doors.specimen
    const plinth=.087+rise
    m.box(0,-.23,.58,width,plinth+.23,2*landing-1.16,trim,Skin.stone)
    stairs(m,0,.087,front,width,rise,run,5,false,0)
    m.box(0,plinth,.14,width-1.32,3.81,.91,stone)
    windowWall(m,0,plinth,.66,4.7,3.31,4,1)
    for(const s of sides){
      m.box(s*3.64,plinth,1.13,2.06,3.67,1.68,stone,Skin.stone)
      m.box(s*3.64,plinth+2.3,1.99,2.12,.12,.12,0xb6bab0)
    }
    m.box(0,4.13,1.61,10.91,.96,3.35,0x575755,Skin.stone)
    m.label(0,4.67,3.305,8.43,.837,'中国边界与海洋研究院','#f0d9a4','transparent')
    m.label(3.7,2.5,2.01,.92,1.36,'标本楼','#51493b','#d9d7c9')
    visitor(m,-3.13,.092,front+.72,2.4,0x875140)
  })
  m.detail(()=>{
    railing(m,[-25.71,top+.2,9.43],[26.14,top+.2,9.43],.76,2.91,stone)
    for(const [x,h] of [[-20,7],[-12,12],[-4,7],[13,11],[20,7]]) {
      m.box(x,h,10.52,1.1,.83,.81,chalk)
      m.wall(x,h+.08,10.95,.87,.62,stone,Skin.grille,8,1)
    }
  })
}

/** Three two-storey grey brick houses linked by recessed balconies.
 * The small tiled roof on the centre block shelters the north entrance. */
export function banshan({m}:Context) {
  const brick=0xa09d8b,stone=0x84837a,wood=0x674e3f
  const tile={color:0x485852,ridge:0x79766b,lift:.38,hip:true}
  for(const [x,w] of [[-10.28,6.07],[-.31,6.18],[10.17,6.04]]){
    m.at(x,0,0,0,()=>{
      m.box(0,-1.2,0,w+.21,1.81,10.94,stone,Skin.stone)
      m.box(0,.6,0,w,6.36,10.69,brick,Skin.stone)
      m.box(0,3.64,0,w+.1,.16,10.82,0xc5bda8)
      m.box(0,6.92,0,w+.36,.19,11,0xe0d9c5)
      roof(m,0,7.07,0,w+1.26,12.05,1.69,tile)
      facade(m,w,10.69,(_,side)=>{
        for(let j=0;j<2;j++){
          if(j===0&&side===0&&x===-.31)continue
          line(side%2?4:2,side%2?7.56:2.89,u=>windowBay(m,u,1.21+j*3.11,0,1.41,1.86,wood,3,4))
        }
      })
    })
  }
  for(const [x,w] of [[-5.33,3.9],[4.95,4.56]]){
    m.box(x,.03,-1.93,w,6.45,6.83,brick,Skin.stone)
    m.box(x,6.48,-1.93,w+.23,.19,6.88,stone)
    for(const y of [.61,3.73]){
      windowBay(m,x,y+.06,1.49,1.62,2.54,wood,3,4)
      m.box(x,y-.3,3.35,w,.32,3.88,0xd1c7ab)
      railing(m,[x-w*.5,y,5.05],[x+w*.5,y,5.05],.89,.89,stone)
    }
    for(const s of sides)m.box(x+s*(w*.5-.35),.11,4.81,.42,3.49,.41,brick,Skin.stone)
  }
  const {front,width,rise,run}=doors.banshan
  m.at(-.31,0,5.34,0,()=>{
    m.box(0,0,.8,width,.577,1.85,stone,Skin.stone)
    stairs(m,0,.087,front,width,rise,run,4,false,0)
    for(const s of sides){
      m.box(.56*s,.57,.34,1.1,2.27,.66,wood)
      windowBay(m,.56*s,1.39,.67,.88,1.22,wood,3,4)
      m.box(s*.21,1.35,.756,.055,.4,.078,0xc4a468)
      m.box(1.42*s,.59,1.32,.22,2.62,.22,wood)
    }
    m.box(0,2.83,.38,3.34,.64,.78,wood)
    m.label(0,3.15,.8,1.71,.54,'半 山 庐','#f0d497','transparent')
    roof(m,0,3.34,1.14,4.39,2.92,.83,{...tile,lift:.23})
    m.label(2.32,1.98,.042,1.24,.55,'科技与产业学院','#664f3d','#e5d9b8')
    visitor(m,2.46,.095,front+.66,3.17,0x4a6057)
  })
}
