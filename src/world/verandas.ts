import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { vault } from './villaMasonry.ts'
import { plinth, soffit, balusters } from './villaBays.ts'
import { soldier } from './upperMasonry.ts'

interface Porch {
  projection:number, span:number, edge:number, lowPier:number, pier:number
  toe:number, heel:number, lowHeel:number, base:number, sill:number, plinthTop:number
  under:number, first:number, belt:number, upper:number, second:number, high:number, head:number
}

/** The low front piers taper to a smaller footprint above the arch.
 * The two side arches spring higher and each has its own projecting foot. */
export function singleArcade(m:Model,p:Porch,brick:number,trim:number,roof:number){
  const {projection,span,edge,lowPier,pier,toe,heel,lowHeel,base,sill,plinthTop,
    under,first,belt,upper,second,high,head}=p
  m.box(0,base-.237,-projection/2,span-.052,sill-base+.237,projection,0x908677,Skin.stone)
  const shaft=(x:number,z:number,w:number,d:number,y:number,h:number)=>{
    m.box(x,y,z,w,h-y,d,brick,Skin.bond)
    if(y===base)m.box(x,y,z,w+.014,plinthTop-y,d+.008,0xb0aca4,Skin.ashlar)
  }
  for(const a of sides){
    shaft(a*(span-lowPier)/2,-toe/2,lowPier,toe,base,under)
    shaft(a*(span-pier)/2,lowHeel/2-projection,pier,lowHeel,base,under)
    const l=a<0?-edge:edge-lowPier
    plinth(m,l,l+lowPier,plinthTop)
    m.at(a*edge,0,(-projection-toe+lowHeel)/2,a*Math.PI/2,()=>{
      vault(m,projection-toe-lowHeel,.349,brick,trim,false,under,under-.929,under-.31,brick,.105)
    })
  }
  vault(m,span-2*lowPier,toe,brick,trim,false,under,under-1.271,under-.172,brick,.104)
  m.box(0,under,-projection/2,span,first-under,projection,brick,Skin.bond)
  m.column(0,under-.039,-projection/2,.174,.042,0x8c816e)
  m.column(0,under-.055,-projection/2,.142,.022,0xf3eadc)
  for(const a of sides)for(const [low,top] of [[first,upper],[second,head]]){
    shaft(a*(span-pier)/2,-toe/2,pier,toe,low,top)
    shaft(a*(span-pier)/2,-projection+heel/2,pier,heel,low,top)
  }
  for(const [y,t] of [[first,belt],[second,high]]){
    balusters(m,span-2*pier,span,y,t-y,12,trim,0,.197)
    for(const a of sides)m.at(a*edge,0,-(projection+toe-heel)/2,a*Math.PI/2,()=>{
      balusters(m,projection-toe-heel,projection,y,t-y,5,trim,a*(heel-toe)/2,.214)
    })
  }
  soffit(m,upper,span,projection,second-upper,trim)
  m.box(0,second-.154,-projection/2,span+.183,.128,projection+.177,trim)
  m.at(0,0,-.024,0,()=>soffit(m,head,span-.087,projection-.048,.191))
  m.box(0,head+.006,-projection/2,span,roof-head+.211,projection,brick,Skin.bond)
  soldier(m,0,head,span-2*pier,.224,.009,brick)
  for(const a of sides)m.at(a*edge,0,-(projection+toe-heel)/2,a*Math.PI/2,()=>{
    soldier(m,0,head,projection-toe-heel,.224,.009,brick)
  })
}
