import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import { cx, projection, edge, second, belt, high, toe, upper } from './seventeenPlan.ts'
import { weathering } from './villaWeather.ts'

/** A blocked light above the arch and another patch behind the awning.
 * Alternate headers key the lighter brick into the existing courses. */
export function westInfill(m:Model){
  m.detail(()=>{
    for(const [z,y,rows,span] of [[-2.329,6.918,21,1.361],[-4.197,3.951,20,1.343]]){
      for(let i=0;i<rows;i++){
        const x=z+projection/2
        m.wall(x,y+.075*i,.004,span+.11*(i%2),.0753,shade(0xa9a69b,1.016-.016*(i%4)),Skin.bond)
      }
    }
  })
}

export function canopy(m:Model){
  const y=5.982,w=.981,z=1.407,t=5.703,rib=0xb9b7b1
  for(const s of sides){
    const x=s*w
    m.beam([x,y,.017],[x,t,z],.034,rib,6)
    m.beam([x,y-.738,.021],[x,t-.011,z],.026,rib,6)
    m.beam([x,y-.019,.042],[x,y-.757,.042],.027,rib,5)
  }
  m.beam([-w,t,z],[w,t,z],.041,0x83242f,6)
  const n=12,a=w*2/n
  const point=(u:number,k:number):V3=>[u,y+k*(t-y),z*k]
  for(let j=0;j<n;j++){
    const x=-w+j*a,col=j%2?0x922734:0x842435
    m.quad(point(x,1),point(x+a,1),point(x+a,0),point(x,0),col,Skin.sheet,a,z)
    m.quad([x,t-.11,z],[x+a,t-.11,z],point(x+a,1),point(x,1),col)
    m.detail(()=>{
      const p=(i:number):V3=>[x+a*i/8,t-.11-.046*Math.sin(Math.PI*i/8),z]
      for(let i=0;i<8;i++)m.tri([x+a/2,t-.109,z],p(i),p(i+1),col)
    })
  }
}

/** Separate masonry shafts at the ends of the ridge. Both later caps
 * carry one flue. The earlier west view shows no pipe. */
export function stacks(m:Model){
  for(const s of sides)m.at(s*4.014,0,-1.631,s*Math.PI/2,()=>{
    m.box(0,9.174,0,.572,2.672,.911,0x797977,Skin.bond)
    m.box(0,11.748,0,.662,.227,1.012,0xbdb8aa,Skin.ashlar)
    m.box(0,11.964,0,.714,.048,1.061,0xcfc6b4)
    m.column(0,11.996,0,.113,.462,0xbdb7ad,11)
    m.column(0,12.455,0,.098,.009,0x443f38,11)
    m.detail(()=>{
      const foot=9.08+.568*1.2,c=0xb8ab98
      m.box(0,foot-.262,.463,.703,.147,.062,c,Skin.metal)
      const low=foot+.032-.564*.568,high=foot+.032+.557*.568
      m.quad([-.36,low,.564],[.36,low,.564],[.36,high,-.557],[-.36,high,-.557],c,Skin.metal)
    })
  })
}

// There are five square bars on each return. The pots sit on the east
// return, where they are partly hidden behind the corner, not at centre.
export function porchDetails(m:Model,trim:number){
  const end=edge-.037
  m.detail(()=>{
    for(const [h,col] of [[belt,0x9b4035],[high,0x5e4054]]){
      for(const [z,r,c] of [[-toe-.133,.091,col],[-toe-.387,.109,h===belt?0xede1c2:col],[-toe-.638,.076,0xdad8d3]]){
        m.column(end,h,z,r*.684,r*1.42,c,11,r)
        m.column(end,h+r*1.318,z,r*1.099,.029,c,11)
        m.column(end,h+r*1.541,z,r*.856,.009,0x493a30,10)
      }
      const trail=weathering(m,h===belt?171:172)
      trail(-.183,h-.006,.084,1.021,.067,trim,0x979286,Skin.render)
    }
    m.box(0,second-.102,.062,2*edge+.148,.044,.108,0xd2d0c5)
    m.box(0,second-.048,.063,2*edge+.14,.037,.096,0xf2eee1)
    const trail=weathering(m,1715)
    trail(.083,second+.009,.079,.253,.095,trim,0x5c514a,Skin.render,-1)
    // Ring and clips on the light under the upper slab.
    const z=-projection/2
    m.column(0,upper-.068,z,.112,.053,0x55504d,14)
    m.column(0,upper-.077,z,.074,.026,0xafa396,11)
    for(const a of sides)m.beam([a*.101,upper-.04,z],[a*.195,upper-.024,z-.047],.009,0x584f45,4)
  })
}

// The top floor has two casements behind the balustrade. Both balcony
// doors have a wide cream reveal, a single centre stile and a solid base.
export function glazedLeaf(m:Model,y:number,w:number,h:number,trim:number){
  m.box(cx,y+.007,-.119,w-.053,h-.024,.094,0x7c1f29)
  for(const s of sides){
    m.wall(cx+w*.198*s,y+.619,-.069,w*.313,h-.809,0x364249,Skin.glass,1,1)
    m.box(cx+s*(w-.043)/2,y,-.017,.084,h,.075,trim)
    m.detail(()=>m.wall(cx+w*.198*s,y+.106,-.063,w*.311,.418,0x54171d))
  }
  m.box(cx,y+h-.059,-.014,w+.046,.09,.069,trim)
  m.box(cx,y+.644,-.034,.074,h-.769,.089,0x841d2c)
}

export function notice(m:Model){
  const x=cx-.853
  m.box(x,1.737,.024,.308,.448,.059,0x8c2c2b)
  m.wall(x,1.798,.057,.284,.319,0xede5d6)
  m.detail(()=>{
    line(6,.244,(v,i)=>{
      m.wall(x,v+1.954,.059,.242,.006,0x9c7360)
      m.wall(x-.074,v+1.968,.061,.067,.014,i===1?0xa23333:0x584d4b,Skin.grille,3,1)
      m.wall(x+.044,v+1.968,.061,.142,.014,0x625b52,Skin.grille,7,1)
    })
    m.wall(cx-.248,1.628,-.013,.211,.286,0xcebf9d)
    line(7,.217,v=>m.wall(cx-.248,v+1.767,-.009,.168,.008,0xa48f79,Skin.grille,9,1))
    m.box(cx-.278,1.258,-.026,.042,.186,.052,0xb39a71,Skin.metal)
  })
}
