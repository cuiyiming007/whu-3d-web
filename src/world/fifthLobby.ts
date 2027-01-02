import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { fifthDoor } from './fifthPlan.ts'
import type { V3 } from './math.ts'

const {h}=fifthDoor

function planters(m:Model,s:number) {
  m.box(2.438*s,h,7.076,1.834,.176,.724,0x988e80,Skin.granite)
  m.ellipsoid(2.438*s,h+.17,7.079,.874,.247,.374,0x344525,10,4,true)
  const x=2.723*s,z=7.119
  m.column(x,h+.239,z,.113,.752,0x473627,7,.061)
  m.ellipsoid(x,h+1.193,z,.536,.577,.56,0x223927,8,5)
  const u=3.617*s
  m.column(u,h,8.738,.171,.398,0x263855,12,.244)
  m.column(u,h+.359,8.738,.261,.057,0x485266,12)
  m.detail(()=>{
    for(let i=0;i<15;i++){
      const a=i*2.1743,r=.278+.187*Math.cos(4.08*i)
      const p:V3=[u+Math.cos(a)*r,h+1.083+.342*Math.sin(i*3.172)+.166*Math.sin(i*4.028),8.738+Math.sin(a)*r]
      m.beam([u,h+.401,8.738],p,.021,0x39452a,3,.012)
      m.ellipsoid(...p,.177,.256,.188,i%2?0x35492f:0x223a27,5,3)
    }
  })
}

// The lit hall, a flight seen through the centre two pairs, and two
// narrow beds. Stop the flight behind the header. Its run and the
// wall behind it can only be estimated from street-level photographs.
export function fifthLobby(m:Model,front:number){
  const back=1.887,d=front-back,z=(front+back)/2,span=8.383
  m.slab(0,h,z,span,d,0x685f56,Skin.terrazzo)
  m.wall(0,h,back,span,4.616,0x3a3c39,Skin.render,span,4,.671)
  m.wall(0,h,back+.012,span,1.087,0x494641,Skin.render)
  m.box(0,h,back+.069,span,.089,.128,0x282425)
  m.box(0,h+3.012,z,span,.227,d,0x3b3935,Skin.render)
  const foot=6.892,n=12,rise=.163,run=.309
  for(let i=0;i<n;i++){
    const v=foot-(i+.5)*run
    m.box(0,h,v,1.916,(i+1)*rise,run+.005,0x5d5751,Skin.granite,.712,true)
    m.slab(0,h+(i+1)*rise+.003,v+run*.427,1.884,.039,0x363232)
  }
  m.box(0,h+rise*n-.156,2.528,2.131,.156,1.341,0x4c4945)
  for(const s of sides){
    m.box(4.162*s,h,z,.048,3.177,d+.073,0x4b4843,Skin.washed,.721)
    m.box(s*2.984,h,4.614,.682,3.115,.782,0x554c47,Skin.granite,.733)
    m.wall(s*2.984,h+1.046,5.023,.317,.599,0x537281)
    planters(m,s)
    const x=.949*s,y=h+1.003,c=0x737979
    m.beam([x,y,foot],[x,y+n*rise,foot-n*run],.046,0x31415b,9)
    m.beam([x,y,foot],[x,y,foot+.362],.048,0x31415b,9)
    m.column(x,h,foot+.362,.036,y-h,c,9)
    m.detail(()=>{
      for(let j=0;j<=n;j+=2)m.column(x,h+rise*j,foot-run*j,.022,1.003,c,6)
      for(const v of [.273,.71])m.beam([x,y-v,foot],[x,y-v+n*rise,foot-n*run],.016,c,6)
    })
  }
  m.detail(()=>{
    for(const v of [7.283,9.328]){
      line(8,7.041,u=>{
        m.column(u,h+2.973,v,.072,.042,0x786e5d,9)
        m.column(u,h+2.965,v,.057,.011,0xe3d3b6,9)
      })
    }
  })
}
