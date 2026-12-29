import { Model, Skin } from './mesh.ts'
import { TAU, random, shade, type V2, type V3 } from './math.ts'
import { CONSERVATORY as site } from './sites.ts'
import { line, sides } from './details.ts'
import type { CampusData, Relief } from './terrain.ts'
import { surfaceArea } from './planting.ts'

const enamel=0xe9e5d9, steel=0x98a6a4, mullion=0xe2e6dc, dark=0x455951
const circle=(a:number,r:number,h:number):V3=>[r*Math.sin(a),h,r*Math.cos(a)]

/** The teaching greenhouse is two half-circles on one diameter, with the
 * larger, glazed fan facing the lawn. The smaller arc is the rear workroom. */
export function conservatory(m:Model) {
  const rand=random(319)
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    const bayCount=10, step=Math.PI/bayCount
    const front=17.12, back=9.32
    m.column(0,-.17,0,back,3.34,0xb7b2a7,48,back,Skin.stone)
    m.column(0,3.16,0,9.56,.33,enamel,48)
    m.column(0,3.49,0,9.22,.065,0x867c71,48)
    // A sheltered door and ribbon windows under the circular eave.
    for(let i=0;i<14;i++){
      const a=Math.PI*(.5+(i+.5)/14)
      const door=i===7||i===8
      const h=door?.11:.82
      m.at(0,0,0,a,()=>{
        m.wall(0,h,9.33,2.03,2.86-h,door?0x436066:0x72888c,Skin.glass,door?2:4,2)
        m.box(-1.026,.04,9.34,.16,3.1,.31,enamel)
        if(!door)m.box(0,.74,9.41,2.06,.11,.25,mullion)
      })
    }
    for(let i=0;i<28;i++){
      const a=Math.PI*(.5+i/28),b=a+Math.PI/28
      m.quad(circle(a,9.63,.13),circle(b,9.63,.13),circle(b,9.63,.03),circle(a,9.63,.03),steel)
      m.quad(circle(a,9.63,.14),circle(b,9.63,.14),circle(b,9.22,.14),circle(a,9.22,.14),0xcabda9)
    }
    for(let i=0;i<bayCount;i++){
      // Each pane is a genuine trapezoid. Raised seams and end plates make
      // the individual cultivation bays legible from the walkway.
      const a=-Math.PI/2+i*step,b=a+step
      const p=circle(a,front,2.88),q=circle(b,front,2.88)
      const u=circle(a,9.36,4.42),v=circle(b,9.36,4.42)
      m.quad(circle(a,front,-.3),circle(b,front,-.3),circle(b,front,.53),circle(a,front,.53),0xb4ab98,Skin.stone)
      const panel=shade(0x86ada1,.87+rand()*.23)
      m.quad(circle(a,front,.53),circle(b,front,.53),q,p,panel,Skin.greenhouse,6,3,.63)
      m.quad(p,q,v,u,shade(0xb7d3cd,.9+rand()*.13),Skin.greenhouse,5,7,.87)
      m.quad(u,v,circle(b,9.36,3.16),circle(a,9.36,3.16),steel)
      m.beam(p,q,.112,mullion,5)
      m.beam(u,v,.1,enamel,6)
      m.beam(p,u,.126,enamel,5)
      m.beam(circle(a,front,0),p,.132,mullion,6)
      for(const side of i===bayCount-1?[a,b]:[a]) {
        m.quad(circle(side,front,.045),circle(side,9.28,.045),
          circle(side,9.28,4.44),circle(side,front,2.92),enamel,Skin.stone,7.8,3,.86)
      }
      m.detail(()=>{
        const between=(p:V3,q:V3,t:number):V3=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])]
        for(let j=1;j<5;j++)m.beam(between(p,q,j/5),between(u,v,j/5),.031,mullion,4)
        for(let j=1;j<4;j++)m.beam(between(p,u,j/4),between(q,v,j/4),.046,mullion,4)
        for(let j=1;j<6;j++){
          const x=between(p,q,j/6)
          m.beam([x[0],.51,x[2]],x,.039,mullion,4)
        }
        for(const f of [.53,1.83])m.beam([p[0],f,p[2]],[q[0],f,q[2]],.052,mullion,4)
        for(const t of [0,1]) {
          const o=t?p:q
          m.beam([o[0]*1.007,.08,o[2]*1.007],[o[0]*1.007,2.88,o[2]*1.007],.048,steel,5)
        }
      })
    }
    // Low, curved metal hood over the circular service court. An open
    // roof, an exhaust stack and an external stair replace a generic dome.
    m.column(0,3.55,0,5.07,1.28,0xded9ca,40)
    m.column(0,4.83,0,4.78,.08,0xa39380,40)
    for(let j=0;j<34;j++){
      const a=-1.87+j*.11,b=a+.11
      const skin=0xcacdc4
      m.quad(circle(a,6.65,3.74),circle(b,6.65,3.74),circle(b,5.09,5.07),circle(a,5.09,5.07),skin,Skin.metal,1,2)
      m.quad(circle(a,6.65,3.51),circle(b,6.65,3.51),circle(b,6.65,3.74),circle(a,6.65,3.74),steel)
      m.quad(circle(a,5.09,4.75),circle(b,5.09,4.75),circle(b,5.09,5.07),circle(a,5.09,5.07),enamel)
      m.detail(()=>m.beam(circle(a,6.67,3.74),circle(a,5.09,5.08),.031,enamel,4))
    }
    for(let i=0;i<48;i++) {
      const a=i*TAU/48,b=a+TAU/48,y=Math.cos(a)>0?4.5:3.59
      m.beam(circle(a,9.19,y+.71),circle(b,9.19,y+.71),.045,dark,4)
      m.beam(circle(a,9.19,y-.14),circle(a,9.19,y+.71),.039,steel,4)
      m.detail(()=>m.beam(circle(a,9.19,y+.32),circle(b,9.19,y+.32),.029,steel,4))
    }
    m.column(.38,4.89,-1.39,.83,3.99,0xe4e4dd,18)
    for(let i=0;i<10;i++)m.column(.38,5.12+.405*i,-1.39,.88,.066,0xb4b6ae,18)
    m.column(.38,8.9,-1.39,.86,.074,0x85857c,18)
    m.column(.38,8.98,-1.39,.7,.02,dark,18)
    for(const s of sides) {
      m.box(3.49*s,3.56,-5.4,1.51,1.22,1.46,steel)
      m.box(3.49*s,4.77,-5.4,1.56,.14,1.57,enamel)
      m.wall(3.49*s,3.7,-4.65,1.29,.96,dark,Skin.grille,1,6)
    }
    m.at(-10.3,0,-.88,Math.PI,()=>{
      for(let i=0;i<19;i++)m.box(0,i*.182,.24*i,1.69,.19,.29,0x86604b)
      for(const s of sides)m.beam([.84*s,.9,0],[.84*s,4.28,4.36],.049,steel)
    })
  })
}

/** The fence follows the mapped horticulture plot, not a circle around the
 * conservatory. The public walk runs just outside its southeast corner. */
export function nursery(m:Model,data:CampusData,r:Relief) {
  const {yard,plots}=data.garden
  surfaceArea(m,r,yard,.039,0xd1c3ad)
  for(const p of plots)surfaceArea(m,r,p,.061,0x91835a,Skin.plain)
  const rand=random(54883)
  const at=([x,z]:V2,h:number):V3=>[x,r.meshHeight(x,z)+h,z]
  for(let i=0;i<yard.length;i++){
    const a=yard[i],b=yard[(i+1)%yard.length]
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/3.3)
    const along=(t:number):V2=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    for(let j=0;j<n;j++){
      const l=along(j/n),q=along((j+1)/n)
      const masonry=i>3&&i<9
      m.quad(at(l,-.1),at(q,-.1),at(q,.29),at(l,.29),0x999687)
      m.beam(at(l,.08),at(l,1.32),masonry?.12:.061,masonry?enamel:dark,5)
      for(const h of [.31,1.22])m.beam(at(l,h),at(q,h),.036,dark,4)
      m.detail(()=>{
        for(let k=1;k<10;k++){
          const p=along((j+k/10)/n)
          m.beam(at(p,.26),at(p,1.23),.016,dark,4)
        }
      })
    }
  }
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    for(let i=0;i<4;i++)for(let j=0;j<6;j++) {
      const x=-29.3+i*2.75,z=-7.6+j*3.84
      if(i>=2&&z<-.1)continue
      m.box(x,.02,z,2.58,.51,3.64,0xc1c1b7)
      m.slab(x,.542,z,2.25,3.27,j%2?0x534532:0x667a46)
    }
    for(let i=0;i<6;i++){
      const z=3.66*i-6.87
      m.box(-24.61,2.41,z,13.03,.16,.17,steel)
      for(const x of [-30.86,-26.68,-22.52,-18.36])m.column(x,.04,z,.064,2.42,steel,5)
    }
    for(let j=0;j<7;j++)m.box(-30.86+j*2.08,2.54,2.21,.134,.125,18.73,enamel)
    for(let i=0;i<10;i++){
      const x=i*2.81-16.31,z=22.02
      const size=i<8?6.9:4.21
      m.box(x,.08,z,2.26,.18,size,0x6d5540)
      for(const s of sides)m.box(x+s*.56,.19,z,.9,rand()*.24+.15,size-.39,i%3?0x607741:0x9da34c,Skin.foliage)
      m.detail(()=>line(7,size-.8,w=>{
        m.ellipsoid(x+rand()-.5,.4,z+w,.53,.37,.46,i%3?0x7b9b4d:0xadc460,6,3,true,Skin.foliage)
      }))
    }
    m.at(-1.93,0,-20.37,Math.PI+.27,()=>{
      for(const s of sides)m.box(s*2.21,.03,0,.4,2.07,.43,0xb5b4a6,Skin.stone)
      m.box(0,.19,0,4.02,1.44,.15,0x4a5a50,Skin.grille)
      m.label(0,1.12,.091,2.53,.62,'植物温室','#f7ecd8','#35584b')
    })
  })
}
