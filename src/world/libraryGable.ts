import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { tileEnd } from './roofOrnaments.ts'
import { panel, moulding } from './stoneRelief.ts'
import { cement, limestone } from './heritage.ts'

const sand=0xb6a085,edge=0xc9b496,shadow=0x87755e

// A horizontal sill, a continuous centre post, four pairs of decreasing
// rows of square lights and the small cut panes at the sloping edges.
function lights(m:Model,h:number,z:number) {
  const dx=.501,dy=h*.145,base=.318,l=5*dx,v=base+5*dy
  m.tri([-l,base,z],[l,base,z],[0,v,z],0x504940)
  m.box(0,.062,z+.04,6.19,.283,.45,limestone,Skin.granite)
  m.box(0,.039,z+.107,6.47,.102,.491,cement)
  m.box(0,base,z+.063,.153,5*dy,.231,edge,Skin.granite)
  for(const s of sides) {
    for(let i=0;i<5;i++){
      const w=(5-i)*dx
      m.box(s*w*.5,base+i*dy-.072,z+.073,w,.144,.195,edge,Skin.granite)
      if(i)m.box(s*i*dx,base,z+.078,.144,(5-i)*dy,.203,edge,Skin.granite)
    }
    m.beam([l*s,base,z+.075],[0,v,z+.075],.137,edge,6)
    m.beam([(l+.203)*s,base,z+.028],[0,v+.197,z+.028],.085,sand,6)
  }
  m.detail(()=>{
    for(const s of sides)for(let i=0;i<5;i++){
      const y=base+i*dy
      for(let j=0;j<5-i;j++){
        const a=s*(j*dx+.084),b=s*((j+1)*dx-.084)
        if(i+j===4){
          const q:V3=[a,y+.095,z+.023]
          m.tri(q,[b-s*.115,q[1],q[2]],[a,y+dy-.184,q[2]],0x56606b)
          continue
        }
        const x=(a+b)/2
        m.wall(x,y+.093,z+.022,dx-.186,dy-.179,0x6e5948)
        m.wall(x,y+.129,z+.031,dx-.257,dy-.25,0x475157,Skin.glass,1,1)
        m.box(x,y+.081,z+.044,dx-.159,.033,.124,cement)
      }
    }
  })
}

function stop(m:Model) {
  const profile:V2[]=[[-.128,.936],[.101,1.126],[.473,1.329],[.667,1.423],[.728,1.203],
    [.798,1.204],[.798,.379],[.606,.379],[.606,.117],[.361,.117],[.361,-.072],[-.128,-.072]]
  panel(m,profile,-.224,.224,sand,shadow,undefined,Skin.granite,true)
  m.box(-.104,-.072,0,.149,1.091,.541,edge,Skin.granite)
  m.column(.137,1.037,0,.105,.129,shadow,10,.093)
  m.column(.137,1.156,0,.117,.064,edge,10)
  m.detail(()=>{
    m.at(-.173,0,0,-Math.PI/2,()=>{
      m.wall(0,.034,.013,.361,.894,shadow)
      m.wall(0,.117,.03,.19,.736,sand,Skin.granite)
      m.box(0,-.073,.008,.512,.089,.09,sand)
    })
    for(const s of sides){
      const path:V2[]=[[.69,.582],[.69,1.123],[.517,1.123],[.45,1.026],[.057,1.026],
        [.057,.306],[.345,.306],[.345,.434],[.52,.434],[.52,.815],[.283,.815],[.283,.629]]
      moulding(m,path,.226,.044,.038,edge,shadow,([x,y,z])=>[x,y,s*z])
    }
  })
}

/** The triangular windows sit back from the barge tiles. The end of
 * each barge extends down the large slope past the diagonal hip. */
export function libraryGable(m:Model,half:number,bottom:number,at:(x:number)=>number){
  const face=half-.491,h=at(0)-bottom
  m.at(0,bottom,0,0,()=>{
    const sill=[-half,0,face] as V3
    m.quad(sill,[half,0,face],[half,0,half+.119],[-half,0,half+.119],sand)
    lights(m,h,face+.017)
  })
  for(const s of sides) {
    const z=half-.389,l=half+.325
    // A small second slope runs out from the high stone barge. Its
    // barrel tiles pitch across the gable, perpendicular to the main roof.
    const p=(x:number,h:number,d:number):V3=>[x*s,at(x)+h,d]
    const w=half+.864
    for(let i=0;i<16;i++){
      const a=i*w/16,b=(i+1)*w/16
      for(const k of sides){
        const v=z+k*.174
        m.quad(p(a,-.219,v),p(b,-.219,v),p(b,.699,v),p(a,.699,v),sand,Skin.granite)
        m.beam(p(a,.589,v),p(b,.589,v),.037,shadow,5)
        m.beam(p(a,.167,v),p(b,.167,v),.048,edge,5)
      }
      m.quad(p(a,.645,z-.213),p(a,.645,z+.213),p(b,.645,z+.213),p(b,.645,z-.213),shadow)
      m.quad(p(a,.717,z-.213),p(a,.717,z+.213),p(b,.717,z+.213),p(b,.717,z-.213),edge,Skin.granite)
      for(const k of sides){
        const v=z+.213*k
        m.quad(p(a,.642,v),p(b,.642,v),p(b,.717,v),p(a,.717,v),edge,Skin.granite)
      }
    }
    const n=20
    for(let i=0;i<n;i++){
      const a=i*half/n,b=(i+1)*half/n
      m.quad([a*s,bottom,face],[b*s,bottom,face],p(b,0,face),p(a,0,face),limestone,Skin.granite)
      m.quad(p(a,-.344,face),p(b,-.344,face),p(b,-.432,l),p(a,-.432,l),shadow)
      m.quad(p(a,-.432,l),p(b,-.432,l),p(b,-.181,l),p(a,-.181,l),sand)
      m.quad(p(a,-.181,l),p(b,-.181,l),p(b,.065,z),p(a,.065,z),0x226766)
      m.detail(()=>{
        const x=(a+b)/2
        m.beam(p(x,.026,z+.172),p(x,-.186,l),.094,0x338d8b,8)
        m.beam(p(x,-.025,z+.273),p(x,-.053,z+.337),.102,0x4e9b95,8)
        tileEnd(m,p(x,-.186,l),null,null,.093,0x338f8e)
        m.box(s*x,at(x)-.489,half-.073,.109,.117,.757,cement)
      })
    }
    m.at(s*w,at(w)-.077,z,s===1?Math.PI:0,()=>stop(m))
  }
}
