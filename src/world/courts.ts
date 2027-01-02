import { Model, Skin } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { sides } from './details.ts'

const paint=0xf6f1df,metal=0xf1efe6,rim=0xd45e38

/** Painted tubular supports bend towards the court, with a pair of
 * braces carrying the upper corners of the glass backboard. */
export function hoop(m:Model,mei:boolean,song=false) {
  const pole=song?0x2a6a90:mei?0x2554a0:0x397966
  const trim=song?0x303a37:metal
  const post=14.768,board=12.8,ring=12.425
  const p=(i:number):V3=>[0,2.879+.582*Math.sin(i*Math.PI/12),post-.582*(1-Math.cos(i*Math.PI/12))]
  if(song){
    m.column(0,.127,post,.122,2.697,pole,9,.105,Skin.metal)
    m.beam([0,2.465,post],[0,3.104,board],.109,pole,7)
    for(const s of sides)m.beam([0,2.439,post],[s*.83,3.994,board],.043,pole,5)
  }else{
    m.column(0,.129,post,.128,2.75,pole,9,.117,Skin.metal)
    for(let i=0;i<6;i++)m.beam(p(i),p(i+1),.119,pole,8,.119,Skin.metal)
    m.beam(p(6),[0,3.461,board],.119,pole,8,.105,Skin.metal)
  }
  m.box(0,3.031,board,1.803,1.049,.064,song?0xd8d8ce:0x7e9a94,song?Skin.panel:Skin.glass)
  for(const s of sides){
    m.box(.882*s,3.008,board,.05,1.098,.084,trim)
    m.box(0,s>0?4.049:3.008,board,1.813,.052,.085,trim)
  }
  m.box(0,3.133,12.727,.124,.058,.246,rim)
  m.detail(()=>{
    m.column(0,.119,post,.197,.062,pole,10,.197,Skin.metal)
    for(const s of sides){
      if(!song){
        m.beam([0,3.457,14.04],[s*.79,4.012,12.846],.03,pole,5)
        m.beam([0,3.46,13.611],[s*.746,3.078,12.839],.037,pole,5)
      }
      m.box(s*.288,3.16,12.761,.042,.459,.021,trim)
      m.box(0,s>0?3.588:3.15,12.761,.618,.04,.021,trim)
    }
    const point=(i:number,r:number,y:number):V3=>[r*Math.cos(i*TAU/12),y,ring+r*Math.sin(i*TAU/12)]
    for(let i=0;i<12;i++){
      const a=point(i,.224,3.178)
      m.beam(a,point(i+1,.224,3.178),.017,rim,5)
      for(const s of sides){
        const b=point(i+s,.172,2.941)
        m.beam(a,b,.009,metal,3)
        m.beam(b,point(i+s*2,.134,2.779),.009,mei?rim:metal,3)
      }
    }
  })
}

function net(m:Model) {
  for(const s of sides)m.column(s*5.14,.13,0,.061,2.567,0x6f7973,8)
  m.box(0,2.497,0,10.283,.069,.041,metal)
  m.box(0,1.545,0,9.623,.048,.026,paint)
  m.detail(()=>{
    const cord=0x404843
    for(let i=0;i<=80;i++)m.wall((i-40)*.12,1.582,0,.011,.919,cord)
    for(let j=1;j<=7;j++)m.wall(0,1.565+.118*j,.003,9.60,.011,cord)
    for(const s of sides){
      m.box(s*4.8,1.546,0,.041,.997,.038,metal)
      m.beam([s*4.8,1.552,0],[s*5.14,1.513,0],.012,cord,4)
    }
  })
}

/** Court coordinates are centred on the playing lines. Keep the same
 * basket and volleyball post offsets as the walking surface. */
export function ballCourt(m:Model,basket:boolean,mei=false,school=false){
  const w=basket?15:9,d=basket?28:18
  const red=school?0x9a5c50:mei?0xc46057:0xce5442
  const color=school?0x556c9b:mei?(basket?0x427d6c:0x54816a):(basket?0x437e7a:0x518a7f)
  m.slab(0,.128,0,w+(mei?.19:1.51),d+(mei?.196:2.18),color,Skin.court)
  const circle=(z:number,r:number,angle=0)=>{
    const n=angle?20:26,span=angle?Math.PI-2*angle:TAU
    const q=(i:number,t:number):V3=>[t*Math.cos(angle+i*span/n),.173,z-t*Math.sin(angle+i*span/n)]
    for(let i=0;i<n;i++)m.quad(q(i,r),q(i+1,r),q(i+1,r-.077),q(i,r-.077),paint)
  }
  m.slab(0,.172,0,w,.079,paint)
  if(basket){
    m.column(0,.13,0,1.8,.011,red,24)
    circle(0,1.8)
  } else net(m)
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    m.slab(0,.161,d/2,w+.086,.086,paint)
    m.slab(w/2,.162,0,.079,d+.086,paint)
    if(basket){
      m.slab(0,.132,11.1,4.9,5.8,red,Skin.court)
      m.slab(0,.167,8.2,4.9,.076,paint)
      for(const k of sides){
        m.slab(k*2.45,.17,11.07,.077,5.8,paint)
        m.slab(k*6.562,.17,12.478,.077,3.056,paint)
      }
      circle(8.2,1.81)
      circle(12.425,6.75,Math.acos(6.6/6.75))
      hoop(m,mei)
    }else m.slab(0,.167,3,w,.076,paint)
  })
}
