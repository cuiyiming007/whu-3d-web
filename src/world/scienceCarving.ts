import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides, turns } from './details.ts'

const wine=0x6c2a27,rust=0x903a30,light=0xac4e3e,cut=0x55231c

/** A square of eight triangular recesses and a raised diamond. The tips
 * of the recesses stop short of the diagonal ribs, leaving the timber
 * continuous from each corner to the four points of the diamond. */
function square(m:Model,y:number) {
  const q=.398
  m.box(0,y-q,.059,2*q,.018+2*q,.033,wine)
  for(const t of turns){
    const c=Math.cos(t),d=Math.sin(t)
    const p=(u:number,v:number,z:number):V3=>[u*c-v*d,y+u*d+v*c,z]
    // Each quadrant has two recesses. The sloping cheeks have their
    // own normals so the light comes from the same side on all cuts.
    for(const s of sides){
      const pt=(u:number,v:number,z=.112):V3=>p(s*u,v,z)
      const mid=pt(q/2,q/2)
      const a=pt(0,q),l=pt(.054,q),b=pt(.184,.249),r=pt(.328,q),end=pt(q,q)
      const f=pt(.088,q,.083),g=pt(.185,.287,.083),h=pt(.298,q,.083)
      const tri=(a:V3,b:V3,c:V3,color:number)=>s>0?m.tri(a,c,b,color):m.tri(a,b,c,color)
      tri(mid,a,l,rust)
      tri(mid,l,b,rust)
      tri(mid,b,r,rust)
      tri(mid,r,end,rust)
      tri(f,h,g,0x772f28)
      tri(l,f,g,light)
      tri(l,g,b,light)
      tri(b,g,h,cut)
      tri(b,h,r,cut)
      tri(l,r,h,cut)
      tri(l,h,f,cut)
    }
    const x=(d:number,z:number):V3=>p(d,0,z),u=(d:number,z:number):V3=>p(0,d,z)
    m.quad(u(q,.112),u(.264,.112),x(.264,.112),x(q,.112),rust)
    m.quad(u(.264,.112),u(.221,.078),x(.221,.078),x(.264,.112),cut)
    m.quad(u(.221,.078),u(.186,.099),x(.186,.099),x(.221,.078),light)
    m.tri(u(.186,.099),p(0,0,.099),x(.186,.099),0x983c31)
  }
}

export function carvedLeaf(m:Model,hand:number){
  m.box(0,.624,0,1.004,2.989,.068,wine)
  m.box(0,.663,0,.952,2.882,.094,rust)
  m.detail(()=>{
    for(const yaw of [0,Math.PI])m.at(0,0,0,yaw,()=>{
      for(const s of sides)m.box(s*.442,.647,.08,.099,2.933,.076,rust,Skin.lacquer)
      for(let i=0;i<3;i++){
        const y=1.16+.958*i
        square(m,y)
        m.box(0,y-.48,.084,.804,.089,.071,rust,Skin.lacquer)
        m.box(0,y+.395,.084,.804,.081,.071,rust,Skin.lacquer)
      }
    })
    for(const s of sides){
      m.box(hand*.429,1.636,.179*s,.044,.329,.041,0xba853c)
      for(const y of [1.671,1.898])m.box(hand*.429,y,.14*s,.042,.041,.079,0x9a703e)
    }
    for(const y of [1.124,2.943]){
      m.column(-hand*.511,y,-.011,.031,.213,0xa37644,8)
      m.box(-hand*.479,y+.018,.094,.065,.171,.057,0xbf9853)
    }
  })
}
