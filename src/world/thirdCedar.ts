import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, TAU, type V3 } from './math.ts'
import { spray } from './planting.ts'
import { thirdBed } from './sites.ts'

const bark=0x534238
const bole=(h:number):V3=>[.059*h-.067+Math.sin(.6*h)*.063,h,.096*h-.127]
const width=(h:number)=>.387-.017*h

// Long arms sag near the tips. Each one has a different spread and
// pitch so that light passes between the tiers, even from directly below.
function limb(m:Model,i:number,angle:number,h:number,length:number,rise:number,fall:number) {
  const rnd=random(4961+i*702)
  const [x,,z]=bole(h),u=Math.sin(angle),v=Math.cos(angle)
  const kink=(rnd()-.5)*.6
  const point=(t:number,lift=0,side=0):V3=>{
    const b=side+kink*Math.sin(t*Math.PI)
    return [x+length*t*u-b*v,h+rise*t-fall*t*t+lift,z+length*t*v+b*u]
  }
  const tint=shade(0x41644a,.785+.41*rnd())
  const span=Math.min(length*.31,1.194)
  for(let j=0;j<4;j++){
    const radius=(t:number)=>span*(.108-.093*t)
    m.beam(point(j/4),point((j+1)/4),radius(j/4),bark,5,radius((j+1)/4),Skin.bark)
  }
  for(let j=0;j<8;j++){
    const t=.361+j*.089,side=(j%2?1:-1)*(.262+.317*rnd())*span
    const end=point(t,span*(.246*rnd()-.035),side)
    const start=point(t-.199)
    const scale=span*(.438+.237*rnd())*(j===7?.681:1)
    m.beam(start,end,.033*span,bark,4,.014*span,Skin.bark)
    m.ellipsoid(...end,scale,.223*scale,scale*.889,tint,6,3,false,Skin.pine)
    m.detail(()=>{
      const rand=random(871*i+317*j+17)
      for(let k=0;k<6;k++){
        const a=k*2.417,dist=scale*(.693+1.056*rand())
        const q:V3=[end[0]+dist*Math.sin(a),end[1]+scale*(.281-rand()*.639),end[2]+dist*Math.cos(a)]
        m.beam(end,q,.019*span,bark,3,.006*span,Skin.bark)
        spray(m,q,.749*scale,.483*scale,tint,rand,true)
        q[1]-=scale*(.254+.648*rand())
        spray(m,q,.376*scale,.543*scale,tint,rand,true)
      }
    })
  }
}

function island(m:Model,r:number){
  m.column(0,-.347,0,r,.828,0x947665,40,r,Skin.granite)
  m.column(0,.473,0,r+.027,.109,0xc3b09b,40)
  m.column(0,.577,0,r-.235,.037,0x688043,40,r-.235,Skin.lawn)
  const rnd=random(3833)
  for(let i=0;i<54;i++){
    const a=i*TAU/54,tint=shade(0x577431,.713+.384*rnd())
    const x=(r-.682)*Math.sin(a),z=(r-.682)*Math.cos(a)
    m.ellipsoid(x,.592,z,.48,.361+rnd()*.133,.489,tint,6,3,true,Skin.foliage)
    m.detail(()=>{
      const rand=random(71341+i)
      for(let j=0;j<11;j++){
        const q:V3=[x+(rand()-.5)*.73,.825+rand()*.184,z+(rand()-.5)*.711]
        spray(m,q,.141,.294,tint,rand)
      }
    })
  }
}

export function thirdCedar(m:Model){
  const {x,z,r}=thirdBed
  m.at(x,0,z,0,()=>{
    island(m,r)
    for(let i=0;i<10;i++){
      const a=.51+i*2
      m.beam(bole(a),bole(a+2),width(a),bark,11,width(a+2),Skin.bark)
    }
    const anchors:V3[]=[[3.718,.544,.677],[1.866,.544,3.331]]
    const saddle=bole(7.194)
    for(const p of anchors){
      m.beam(p,saddle,.068,0x235747,7,.064,Skin.metal)
      m.detail(()=>{
        const foot:V3=[p[0],.532,p[2]]
        m.column(...foot,.162,.245,0xa09a85,8)
        for(const t of [.317,.628]){
          const tie=p.map((u,i)=>lerp(u,saddle[i],t)) as V3
          m.beam(tie,bole(tie[1]),.037,0x375844,5)
        }
      })
    }
    // One low bough bends down towards the doors, above the approach.
    limb(m,0,2.954,7.194,6.437,-.374,2.993)
    limb(m,1,2.469,7.307,4.862,1.793,1.459)
    limb(m,2,-.822,7.624,4.573,1.228,1.731)
    const rand=random(1109)
    for(let i=0;i<26;i++){
      const spread=(6.397-.176*i)*(.802+.231*rand())
      limb(m,i+3,2.371*i+.936,8.343+i*.433,spread,1.26+rand()*1.573,1.003+rand()*1.447)
    }
    m.ellipsoid(...bole(19.638),1.41,1.173,1.417,0x4a6a44,7,4,false,Skin.pine)
  })
}
