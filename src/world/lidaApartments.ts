import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade } from './math.ts'
import type { Block } from './contextPlan.ts'

const white=0xd5d3ca,plaster=0xc5c2b7,steel=0x615545,glass=0x5e707c
const bay=15.244

// The squares alternate by column. A half unit of offset lets the
// longitudinal joints cross the middle of the neighbouring apertures.
function screen(m:Model,x:number,y:number,h:number,c:number){
  m.wall(x,y,.052,2.237,h,c,Skin.screen,1.755,1.934)
  m.detail(()=>{
    const step=2.237/11,dy=h/7.5
    m.wall(x,y,.072,2.247,h,0x493f37,Skin.washed)
    for(let j=-5;j<=5;j++){
      const u=x+j*step,offset=Math.abs(j%2)*.5
      for(let i=0;i<=7;i++){
        const b=(i+offset)*dy,t=Math.min(h,b+dy-step)
        if(t<=b+.01)continue
        const tone=shade(c,.993+.086*Math.sin(i*2.781+j*4.912))
        m.wall(u,y+b,.204,step+.0001,t-b,tone,Skin.washed)
        m.slab(u,y+t,.14,step,.13,tone)
      }
    }
  })
}

// The apartment row behind the residence. Each checkerboard stairwell
// separates two stacks of balconies, some still open, others glazed in.
export function apartmentWall(m:Model,b:Block,w:number){
  const {y,low,h,floors,pitch}=b
  m.wall(0,low-1.61,0,w,h-low+2.097,plaster,Skin.washed,w,h-low+2.097,.742)
  m.box(0,h-.286,.283,w,.761,.623,0xb2a992,Skin.render)
  for(let j=0;j<floors;j++){
    const a=y+j*pitch
    for(let i=0;i<4;i++){
      const x=-19.826+i*bay,light=j>=floors-2
      m.wall(x,a,.026,2.566,pitch,white,Skin.render)
      screen(m,x,a+.032,pitch-.206,light?0xd2cbbf:0xc0a991)
      m.box(x,a+pitch-.139,.143,2.58,.154,.346,plaster)
      for(const s of sides){
        const u=x+2.988*s,key=i*5+j*7+s
        const open=(key%5===1||key%5===0||j===floors-1)
        const sill=key%3===1?0xb68851:key%4===0?0xba8464:0x948170
        m.box(u,a-.087,.65,3.498,.175,1.314,0xa39583,Skin.render)
        m.box(u,a+.045,1.221,3.273,.674,.135,sill,Skin.washed)
        if(open){
          m.wall(u,a+.064,.12,2.372,2.36,0x45433f,Skin.glass,4,4)
          m.box(u,a+1.016,1.312,3.36,.054,.053,steel)
          m.detail(()=>line(10,3.243,t=>m.box(u+t,a+.492,1.31,.036,.557,.039,steel)))
        }else{
          m.box(u,a+.111,.619,3.387,pitch-.175,1.291,0xbebbb0,Skin.render)
          m.wall(u,a+.713,1.293,3.285,pitch-.853,glass,Skin.glass,4,2)
          m.wall(u,a+pitch-.663,1.302,3.317,.048,white)
          m.detail(()=>line(5,3.326,t=>m.box(u+t,a+.644,1.313,.054,pitch-.793,.047,white)))
        }
        if(j===floors-1)m.box(u,h-.078,.758,3.647,.221,1.546,plaster)
        const v=x+s*6.154
        if(Math.abs(v)+.872>w*.5)continue
        m.wall(v,a+.891,.027,1.713,1.886,key%4?white:0x864735)
        m.wall(v,a+.969,.044,1.567,1.736,glass,Skin.glass,3,3)
        m.detail(()=>{
          m.box(v,a+.826,.079,1.873,.089,.277,white)
          if(key%3!==0){
            m.box(v,a+.099,.285,.88,.633,.517,white)
            m.wall(v,a+.144,.559,.817,.548,0xddd8ce,Skin.compressor)
          }
          if(key%4===2)m.box(v,a+2.768,.337,1.984,.113,.672,steel,Skin.sheet)
          const z=1.903+(key%4)*.081
          for(const t of sides)m.beam([u+1.019*t,a+.482,1.293],[u+1.019*t,a+.952,z],.027,steel,5)
          m.box(u,a+.942,z,2.518,.044,.05,steel)
          if(key%7===1){
            m.box(u-.606,a+.418,z,.416,.53,.029,0xd1ccbe)
            m.box(u-.063,a+.255,z,.48,.69,.029,0x4e6374)
          }
        })
      }
    }
  }
}
