import { line, sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { casements, cement, highlight, limestone, reveal, weathered } from './heritage.ts'
import { crest, shift, tiledSlope, type Slope } from './heritageRoof.ts'
import { lerp } from './math.ts'

// The rear is lower between the two stacks. There is a narrow canopy
// over the group of upper lights and a separate roof over the low range.
export function northWall(m:Model) {
  m.box(0,.019,.151,26.151,14.313,.603,0xbca999,Skin.granite,.746)
  m.box(0,14.023,-.587,26.474,.408,2.308,weathered,Skin.granite)
  m.wall(0,14.054,.588,26.439,.346,0xaf9f8e,Skin.ashlar,25.16,.77)
  m.box(0,14.431,-.601,26.45,.126,2.442,limestone,Skin.granite)
  m.slab(0,14.561,-.645,26.401,2.318,0xaa8870,Skin.paving)
  for(const s of sides){
    const x=s*10.424
    m.box(x,12.093,.452,1.378,1.113,.127,cement,Skin.granite)
    m.wall(x,12.202,.524,1.098,.856,0x475151,Skin.glass,4,3)
    m.box(x,12.121,.538,1.209,.095,.271,limestone)
    m.box(x,13.121,.516,1.219,.08,.207,highlight)
    m.column(s*7.413,7.374,.539,.086,6.921,0x644f43,9,.086,Skin.metal)
    m.detail(()=>{
      for(let j=0;j<4;j++)m.column(s*7.413,7.954+j*1.812,.539,.103,.085,0x8b7f6f,9)
      for(const t of sides)m.wall(x+t*.273,12.211,.532,.027,.817,weathered)
    })
  }
  line(3,8.378,(x,i)=>{
    const w=i===1?4.529:2.543
    m.box(x,12.924,.429,w+.18,.498,.163,0xa19180,Skin.granite)
    m.wall(x,13.018,.516,w,.291,reveal,Skin.grille,i===1?17:10,1)
    m.box(x,13.319,.539,w+.113,.094,.25,limestone)
    m.detail(()=>line(i===1?15:9,w-.271,u=>m.wall(x+u,13.022,.526,.033,.286,0x9c938a)))
  })
  line(5,5.317,x=>{
    m.wall(x,8.734,.466,.951,1.291,0x49524e,Skin.glass,3,3)
    m.box(x,8.642,.512,1.143,.1,.164,limestone)
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*.49,8.73,.487,.041,1.324,.067,weathered)
        m.wall(x+s*.157,8.741,.484,.028,1.263,0x8a8575)
      }
      m.box(x,9.612,.496,.997,.038,.069,cement)
    })
  })
  m.at(0,10.243,1.453,0,()=>{
    tiledSlope(m,(t,u)=>[u*4.237,.265*t,-1.089*t],[0,.5,1],undefined,18,undefined,false,'carved',true)
    m.detail(()=>line(6,6.666,x=>{
      m.beam([x,-.635,-.997],[x,-.329,-.26],.054,weathered,5)
    }))
  })
  // Leave a strip of masonry between the five lights and the upper
  // edge of the low roof. The eaves project past the ends of both
  // stacks. A continuous soffit spans the recess in between.
  m.box(0,-2.664,1.283,18.721,9.926,2.384,cement,Skin.granite)
  line(6,14.42,x=>casements(m,x,1.561,2.498,1.73,4.72,3,0x7d6750))
  m.at(0,7.275,5.513,0,()=>{
    tiledSlope(m,(t,u)=>[u*9.879,.469*t,-5.129*t],[0,.33,.66,1],undefined,24,undefined,false,true,true)
    m.box(0,-.319,-2.677,19.57,.303,5.192,weathered,Skin.granite)
    m.detail(()=>line(57,19.511,x=>m.box(x,-.428,-1.669,.097,.126,3.136,0xa18869)))
  })
  // A short, lower return connects each long slope to the centre. This
  // leaves a clear flat wall around the drain and square window.
  for(const s of sides){
    const slope:Slope=(t,u)=>[u*lerp(1.856,2.503,t),1.57*(.47*t+.53*t*t)+.208*u*u*(1-t),-3.748*t]
    m.at(s*9.331,10.03,3.469,-s*Math.PI/2,()=>{
      tiledSlope(m,slope,[0,.167,.341,.662,1],undefined,10,undefined,false,'carved')
      const samples=[0,.167,.341,.662,1]
      for(let i=1;i<samples.length;i++){
        const a=slope(samples[i-1],s),b=slope(samples[i],s)
        m.beam(shift(a,.064),shift(b,.064),.117,crest,6)
        m.quad([a[0],-.34,a[2]],[b[0],-.34,b[2]],b,a,limestone,Skin.granite)
      }
    })
    m.box(s*9.625,7.162,2.857,.511,2.873,4.863,0xbead9e,Skin.granite)
    m.detail(()=>m.box(s*9.624,9.688,2.84,.568,.115,4.864,limestone))
  }
}
