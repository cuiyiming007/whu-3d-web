import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import type { V3 } from './math.ts'
import { axis,south,summit,west } from './songDiningPlan.ts'
import { tile,teal,metal,joint,panes } from './songDiningFront.ts'

// The green hip surrounds a large, level crown. It is set well back
// from the front eave, with another storey of windows tucked below it.
export const eave=16.571,ridge=eave+4.407
const a=14.476,b=13.389,hip=5.304,center=1.948
function slope(m:Model,u:number,v:number){
  const p:V3=[-u,eave,v],q:V3=[u,eave,v],r:V3=[u-hip,ridge,v-hip],s:V3=[hip-u,ridge,v-hip]
  m.quad(p,q,r,s,teal,Skin.flatTile,2*u,Math.hypot(hip,ridge-eave),.83)
  m.beam(p,s,.112,0x618989,6)
  m.box(0,eave-.166,v-.086,u*2,.184,.206,0x436972,Skin.flatTile)
  m.box(0,ridge-.082,v-hip,u*2-2*hip+.107,.172,.263,0x676f6d,Skin.washed)
  m.detail(()=>{
    m.beam([-u,eave+.117,v+.028],[u,eave+.117,v+.028],.036,0xa8aea6,5)
    m.beam([hip-u,ridge+.18,v-hip],[u-hip,ridge+.18,v-hip],.029,joint,5)
    line(15,2*u-.35,x=>m.box(x,eave-.332,v+.051,.043,.471,.051,0xadb6ae,Skin.metal))
    line(9,2*(u-hip)-.388,x=>m.box(x,ridge-.069,v-hip,.046,.272,.038,joint))
  })
  const extent=u-.684
  for(let i=-2;i<=2;i++){
    const n=extent*.4,x=n*i
    m.box(x,summit+.031,v-.741,n*.078,eave-summit-.1,.284,tile,Skin.smallSlip)
    for(const sign of sides){
      panes(m,x+n*.24*sign,summit+.877,v-.779,n*.382,3.87,3,3)
    }
  }
}

function stairHead(m:Model){
  // The short service tower just above the student-centre link. Its
  // diamond and the band of vents remain visible at street level.
  const x=west+1.926,z=-8.714,w=3.869,d=7.863,y=14.812
  m.platform(x,9.062,z,w,y+.337-9.062,d,tile,Skin.smallSlip,joint,Skin.membrane)
  m.box(x,y+.314,z,w+.288,.181,d+.288,joint,Skin.washed)
  m.box(x+2.437,9.867,z+d/2-1.123,6.051,3.58,2.19,tile,Skin.smallSlip)
  for(const h of [11.944,12.514,13.087])
    m.box(x+3.359,h,z+d/2,6.054,.153,.297,joint,Skin.washed)
  m.at(west-.049,0,z,-Math.PI/2,()=>{
    line(3,d*.679,q=>m.wall(q,y-.351,.089,d*.304,.666,metal,Skin.louver,3,1))
    for(const s of sides){
      m.box(s*2.842,10.129,.062,.127,4.238,.134,joint)
      for(const t of sides)m.tri([0,12.521+t*1.255,.04],[.798*s,12.521,.04],[0,12.521,.264],
        s>0?0xada699:0xe1e0d9)
    }
  })
}

export function canteenRoof(m:Model){
  stairHead(m)
  m.at(axis+.232,0,center,0,()=>{
    m.box(0,summit-.212,0,2*a-1.714,eave-summit-.058,2*b-1.714,tile,Skin.smallSlip)
    m.box(0,eave-.528,0,2*a-.213,.273,2*b-.213,metal,Skin.louver)
    m.box(0,eave-.23,0,2*a-.156,.109,2*b-.156,joint,Skin.washed)
    for(const s of sides){
      m.at(0,0,0,s<0?Math.PI:0,()=>slope(m,a,b))
      m.at(0,0,0,s*Math.PI/2,()=>slope(m,b,a))
    }
    m.slab(0,ridge-.047,0,2*(a-hip),2*(b-hip),0x837972,Skin.membrane)
  })
  for(const s of sides){
    const z=south-1.956
    m.box(s*16.973,10.091,z,9.375,.343,4.115,0x8e8375,Skin.membrane)
    m.box(s*16.973,10.411,z,8.969,.524,3.942,0xb4ada2,Skin.panel)
    m.detail(()=>line(6,6.986,x=>m.box(x+s*16.973,10.928,z,1.219,.093,3.507,metal,Skin.louver)))
  }
  for(const [x,z,w,d,h] of [[-24.147,-14.372,7.063,5.336,1.98],[24.756,-9.517,7.681,10.968,2.083],
    [24.867,7.998,4.086,6.443,1.41],[1.774,-22.113,12.497,3.871,1.257]]){
    m.platform(x,8.926,z,w,h,d,tile,Skin.smallSlip,0xa69884,Skin.membrane)
    m.wall(x,9.473,z+d/2+.036,w-.737,h*.287,metal,Skin.louver)
  }
  line(4,38.533,x=>{
    m.box(x,9.149,-20.39,2.802,1.599,2.123,0x9d9d93,Skin.compressor)
    m.slab(x,10.751,-20.39,3.116,2.462,0x72899b,Skin.sheet)
  })
}
