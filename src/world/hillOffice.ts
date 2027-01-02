import { Model, Skin } from './mesh.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'
import { line, sides } from './details.ts'
import { officeWindow, parapet } from './campusFittings.ts'
import { hillOffice, officeBase } from './lodgePlan.ts'

// The three-storey building at the former Luojia Stone House site. Keep
// the two setbacks of way 103751600. Only the upper floor and roof are
// visible above the trees from the sports field. No current office sign.
const wall=0xdbd2be, sill=0xc2b7a2, dark=0x386066, glass=0x354855
const eave=10.973
function range(m:Model,w:number,d:number){
  m.box(0,-3.167,0,w,3.724,d,0xada38d,Skin.granite)
  m.box(0,.551,0,w+.02,eave-.55,d+.02,wall,Skin.render,.823)
  m.box(0,eave-.342,0,w+.365,.343,d+.365,dark,Skin.render)
  m.box(0,eave-.063,0,w+.82,.218,d+.82,wall)
}
function windows(m:Model,w:number,n:number,main=false){
  line(n,w-w/n,(u,i)=>{
    for(let j=0;j<3;j++){
      if(main&&j===0&&i===5){
        m.wall(u,.017,.071,2.652,2.82,0x4b524b,Skin.glass,4,2)
        m.box(u,2.794,.834,3.482,.228,2.168,sill)
      }else officeWindow(m,u,.951+3.462*j,main&&i%4===0?1.431:1.904,1.931,2,glass)
    }
  })
}
function equipment(m:Model,w:number,d:number){
  m.box(0,0,0,w,2.786,d,wall,Skin.render,.791)
  m.box(0,2.671,0,w+.437,.221,d+.425,sill)
  m.wall(0,0,d/2+.024,1.273,2.237,0x70655c,Skin.louver)
  line(3,w-1.837,u=>{
    m.box(u,2.875,0,1.071,.903,.961,0xb4b3a7,Skin.compressor)
    m.column(u,3.77,0,.359,.084,0x757872,8)
  })
}
export function hillOffices(m:Model,relief:Relief){
  // Bridge the short gap from the end of the service road to the entrance.
  pave(m,relief,[[-8.358,11.052],[-4.534,11.052],[-2.354,25.806],[-5.782,26.113]]
    .map(([u,v])=>hillOffice.world(u,v)),.079,0xb6af9b,Skin.paving)
  m.at(hillOffice.x,officeBase,hillOffice.z,hillOffice.yaw,()=>{
    m.at(-2.188,0,3.547,0,()=>range(m,55.399,15.221))
    m.at(-21.042,0,-7.62,0,()=>range(m,17.643,7.16))
    m.at(27.661,0,1.16,0,()=>range(m,4.438,10.498))
    m.at(-2.188,0,11.159,0,()=>windows(m,55.399,13,true))
    m.at(-29.881,0,0,-Math.PI/2,()=>windows(m,22.352,5))
    m.at(29.884,0,1.16,Math.PI/2,()=>windows(m,10.499,2))
    m.at(8.746,0,-4.102,Math.PI,()=>windows(m,42.011,11))
    m.at(-21.037,0,-11.202,Math.PI,()=>windows(m,17.616,4))
    // Lower, open terrace at the eastern end and a recessed roof access.
    m.at(5.936,eave,3.51,0,()=>{
      parapet(m,39.33,15.297,1.182,wall,1.018)
      m.slab(0,.231,0,38.781,14.749,0xd4c9b4,Skin.membrane)
    })
    for(const [x,z,w,d] of [[-21.914,.018,16.142,22.411],[27.775,1.143,4.333,10.331]])
      m.at(x,eave,z,0,()=>parapet(m,w,d,.946,wall,.781))
    m.at(-18.605,eave+.12,-5.444,0,()=>equipment(m,7.491,9.224))
    m.at(18.115,eave+.183,.123,0,()=>equipment(m,8.622,6.127))
    m.at(-25.997,eave+.118,-6.266,0,()=>{
      for(const s of sides)for(const t of sides)m.box(s*3.266,0,t*4.329,.318,2.891,.303,wall)
      m.box(0,2.74,0,7.748,.306,9.839,wall)
    })
  })
}
