import { hipCap, ridge } from './yageCrown.ts'
import { Model, Skin } from './mesh.ts'
import { tiledSlope, shift, type Slope } from './heritageRoof.ts'
import { sides, turns, line } from './details.ts'
import { clamp, lerp, type V3 } from './math.ts'

const grey=0x685e5e,slate=0x4b4643,stone=0xc5b9a6,cap=0xcfc5b1,iron=0x424342

// The pale triangular window sits inside the gable. Two crossbars
// divide the lights in thirds, with twelve subdivisions at the sill.
function lattice(m:Model,w:number,h:number,z:number,y:number){
  const a=w*.938,b=h-.388,sill=y+.051,frame=0xd6d6c8
  m.tri([-a,y,z],[a,y,z],[0,y+b,z],0x313f43)
  m.box(0,y-.129,z,2*a+.362,.137,.373,0x72695d,Skin.granite)
  m.box(0,y-.017,z+.086,2*a+.155,.101,.242,frame)
  for(const s of sides){
    m.beam([s*a,y,z],[0,y+b,z],.088,frame,6)
    m.beam([s*(a+.282),y-.042,z+.098],[0,y+b+.171,z+.098],.111,iron,5)
  }
  for(let i=-5;i<=5;i++){
    const u=i/6
    m.box(u*a,y,z+.038,.101,b*(1-Math.abs(u)),.119,frame)
  }
  for(const t of [1/3,2/3])m.box(0,sill+b*t-.068,z+.051,2*a*(1-t),.106,.134,frame)
  m.detail(()=>{
    for(const s of sides){
      m.beam([s*a,y-.012,z+.103],[0,y+b+.025,z+.103],.034,0xece9da,5)
      m.box(s*a*.499,y+.052,z+.087,a,.022,.078,0xe6e4d9)
    }
  })
}

function gutter(m:Model,p:Slope) {
  for(let i=0;i<32;i++){
    const a=p(0,i/16-1),b=p(0,(i+1)/16-1)
    m.quad(shift(a,-.238,.083),shift(b,-.238,.083),shift(b,-.054,.083),shift(a,-.054,.083),iron,Skin.metal)
    m.quad(shift(a,-.242,-.261),shift(b,-.242,-.261),shift(b,-.242,.083),shift(a,-.242,.083),0x454142)
    m.beam(shift(a,-.055,.081),shift(b,-.055,.081),.042,0x958d7f,5)
    m.beam(shift(a,-.218,.079),shift(b,-.218,.079),.038,0x746d65,5)
  }
}

/** On the central block the high ridge between the two short hips is
 * close to two thirds of the width. The projecting wings are transverse,
 * with a long straight crest and a bright triangular fanlight at each end. */
export function agRoof(m:Model,width:number,depth:number,main=false){
  const a=width/2,b=depth/2,rise=main?4.824:4.569
  const u=main?6.932:a-3.968,v=main?7.639:4.694,join=1-v/b
  const flare=main?.482:.361,bend=main?.826:.739
  const height=(t:number,q:number)=>rise*t*(bend+(1-bend)*t)+flare*Math.pow(Math.abs(q),6)*(1-t)**4
  const long:Slope=(t,q)=>[q*lerp(a,u,clamp(t/join)),height(t,q),b*(1-t)]
  const end:Slope=(t,q)=>[q*lerp(b,v,t),height(t*join,q),lerp(a,u,t)]
  const low=[0,.096,.244,.453,.672,.839,1]
  m.box(0,-.469,0,width-2.226,.447,depth-2.198,0xa9a191,Skin.render)
  for(const [i,yaw] of turns.entries())m.at(0,0,0,yaw,()=>{
    const side=i%2===1,p=side?end:long
    tiledSlope(m,p,side?low:[...low.map(t=>t*join),.536,.653,.768,.899,1],grey,24,0x938b82,true,false)
    if(main&&!side)gutter(m,p)
    for(let j=0;j<16;j++){
      const p0=p(0,j/8-1),p1=p(0,(j+1)/8-1)
      m.beam(shift(p0,-.087,.028),shift(p1,-.087,.028),.092,slate,5)
    }
    if(!side){
      for(const s of sides){
        const corner=(t:number)=>long(join*t,s)
        hipCap(m,corner,main)
      }
      return
    }
    const y=height(join,0)-.122
    for(const s of sides){
      const at=(t:number):V3=>[s*b*(1-t),height(t,1),u]
      for(let j=0;j<8;j++){
        const p0=at(lerp(join,1,j/8)),p1=at(lerp(join,1,(j+1)/8))
        const [l,r]=s<0?[p0,p1]:[p1,p0]
        m.quad([l[0],y,u],[r[0],y,u],r,l,main?0x665d54:stone,Skin.render)
        m.beam(shift(p0,.123),shift(p1,.123),.221,stone,6)
        m.beam(shift(p0,.308),shift(p1,.308),.123,cap,5)
        m.beam(shift(p0,-.045,.238),shift(p1,-.045,.238),.051,slate,5)
      }
    }
    m.box(0,y-.045,u,2*v+.21,.139,.413,cap)
    if(!main)lattice(m,v,rise-y,u+.137,y+.129)
    else m.detail(()=>line(15,v*1.862,x=>{
      const h=(rise-y)*(1-Math.abs(x)/v)-.206
      if(h>0)m.box(x,y+.083,u+.029,.081,h,.098,0x8a7d68)
    }))
  })
  ridge(m,u,rise,main)
}
