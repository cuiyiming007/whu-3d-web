import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { tiledRim } from './tiledRim.ts'
import type { Span } from './centralPlan.ts'

const tile=0x337769,cap=0xebe5da,concrete=0xb9b3a8,iron=0x737573
export type Crown='gallery'|'reading'|'stair'|'north'|'south'|'hut'

/** Looking down the five wings, the repeated green outline encloses
 * three different roofs. Dark rolls run across A and the north stair.
 * On B, C and D the broad centre is divided into large concrete bays. */
export function crown(m:Model,plan:Span,top:number,kind:Crown){
  const [l,r,n,s]=plan,w=r-l,d=s-n
  const open=kind==='gallery',wide=open||kind==='reading'
  const cover=open||kind==='north'
  const depth=wide?2.076:1.37,rise=wide?1.827:1.257
  tiledRim(m,[[l,s],[r,s],[r,n],[l,n]],top,depth,rise,.12,tile,cap,concrete,true,
    {cast:true,deck:false,piers:wide?3.841:undefined})
  const y=top+.12
  const colour=cover?0x655f5e:kind==='stair'?0xcac4ba:concrete
  const columns=wide?5:Math.round(w/4.186)
  m.quad([l,y,s],[r,y,s],[r,y,n],[l,y,n],colour,cover?Skin.membrane:Skin.terrace,
    cover?w:columns,cover?d:Math.round(d/4.6))
  m.at((l+r)/2,y,(n+s)/2,0,()=>{
    if(wide) {
      for(const sign of sides){
        m.box(0,0,(d/2-.35)*sign,w-.547,.113,.192,iron)
        m.box((w/2-.35)*sign,0,0,.194,.114,d-.538,iron)
      }
      // Access hatch just inside the back edge of each large deck.
      if(!open)m.box(0,-.019,-d/2+1.082,1.105,.482,1.189,cap,Skin.weathered)
    }
    if(open){
      m.box(0,-.06,0,w-.772,.234,.226,0x6a6661)
      for(const sign of sides)m.box(0,.142,.092*sign,w-.817,.057,.073,iron)
      m.detail(()=>{
        line(8,w-3.77,x=>line(5,d-3.11,z=>{
          m.box(x,-.023,z,.182,.212,.192,0xb3aca1)
        }))
      })
    }
  })
}

/** The grey corners beside each stair head are open, with raised
 * parapets and small drains. The inner floor lies below the coping. */
export function corners(m:Model,w:number,d:number,h:number,stair:boolean){
  for(const a of sides)for(const b of sides){
    const size=stair?4.98:5.591,deep=stair?5.628:5.733
    m.at((w/2-size/2-.155)*a,h,(d/2-deep/2-.183)*b,0,()=>{
      m.slab(0,.251,0,size,deep,0xb6b1a7,Skin.weathered)
      m.box(0,-.156,0,size,.36,deep,concrete)
      facade(m,size,deep,k=>{
        m.box(0,.133,0,k+.119,1.234,.204,0xd7d2c8,Skin.render)
        m.box(0,1.343,0,k+.2,.098,.266,cap)
      })
    })
  }
}

/** Single plant on the east half of the C roof, with short return
 * pipes. The pipes' exact routes are obscured in the overhead view. */
export function roofPlant(m:Model,top:number){
  m.at(7.742,top+.124,-2.128,0,()=>{
    m.box(0,-.044,0,4.229,.282,3.998,iron,Skin.weathered)
    m.box(0,.233,0,3.957,1.273,3.671,0xf1efe9,Skin.panel)
    m.box(0,1.49,0,4.079,.163,3.779,0xece9e2)
    m.detail(()=>{
      for(const s of sides)line(3,2.224,z=>{
        m.box(.96*s,1.64,z,1.673,.166,.959,0xd2cec5)
        m.quad([s*.96-.834,1.819,z+.473],[s*.96+.834,1.819,z+.473],
          [s*.96+.834,1.819,z-.473],[s*.96-.834,1.819,z-.473],0xa4a198,Skin.compressor,1,1)
      })
      for(const s of sides){
        const z=2.759+s*.152,x=-3.853+.168*s
        m.beam([-.51,.727,1.811],[-.51,.219,z],.097,iron,5)
        m.beam([-.51,.219,z],[x,.219,z],.091,iron,5)
        m.beam([x,.219,z],[x,.219,z+2.553],.091,iron,5)
      }
    })
  })
}

export function atriumRoof(m:Model,h:number) {
  // Standing seams run towards the portico. Four long panels in the
  // foreground and eight short runs beside the upper court.
  const u=12.846,v=32.164
  m.slab(u,h+.092,v,30.624,49.923,0x5b5957,Skin.standingSeam)
  for(const s of sides){
    m.box(u+s*15.267,h-.061,v,.262,.978,50.142,cap,Skin.ashlar)
    m.box(u,h-.051,v+s*24.99,30.47,.966,.28,cap,Skin.ashlar)
  }
  line(6,25.613,x=>line(8,43.673,z=>{
    m.box(u+x,h+.063,v+z,.207,.222,.202,0xa39f94)
  }))
  m.detail(()=>{
    line(5,24.56,x=>m.box(u+x,h+.063,v,.088,.21,49.771,0x454341))
    line(7,36.817,z=>m.box(u,h+.063,v+z,30.34,.208,.094,0x4d4a46))
    line(8,11.197,z=>{
      const x=29.961,t=14.439+z
      m.box(x,h+.021,t,1.992,.849,1.247,0x8f9895)
      m.quad([x-.937,h+.889,t+.586],[x+.937,h+.889,t+.586],
        [x+.937,h+.889,t-.586],[x-.937,h+.889,t-.586],0x9b9a92,Skin.compressor,1,1)
    })
  })
  // The front frame is higher than the inner roof, with eight openings.
  line(9,28.899,x=>m.box(u+x,h+.862,57.231,.232,1.115,.484,cap))
  m.box(u,h+1.964,57.231,29.83,.174,.579,cap)
}
