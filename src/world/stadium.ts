import { Model, Skin } from './mesh.ts'
import { facade, line, sides, stairs } from './details.ts'
import { shade, type V3 } from './math.ts'
import { visitor } from './grounds.ts'
import { frame, grey, limestone, porcelain } from './academics.ts'
import { ANNEX, STADIUM } from './sites.ts'

const jade=0x166966, pine=0x134c4e, timber=0x764637, stone=0xc6c3b7

/** A gable with standing seams, edge beams and five tapered roof lights per slope. */
function roofSpan(m:Model,z:number,w:number,d:number,high:number,lights=false) {
  const run=w*.5, pitch=.284
  for(const s of sides) m.at(0,0,z,s<0?Math.PI:0,()=>{
    const pt=(x:number,v:number,dy=0):V3=>[x,high-x*pitch+dy,v]
    const a=d*.5
    m.quad(pt(0,a),pt(run,a),pt(run,-a),pt(0,-a),jade,Skin.plain,w,d)
    m.quad(pt(0,-a,-.57),pt(run,-a,-.57),pt(run,a,-.57),pt(0,a,-.57),pine)
    for(const v of [-a,a]){
      m.quad(pt(0,v,-.57),pt(run,v,-.57),pt(run,v),pt(0,v),pine)
      m.beam(pt(0,v),pt(run,v),.128,0x65a698,5)
    }
    m.box(run,high-run*pitch-.61,0,.27,.63,d+.37,pine)
    m.box(run+.04,high-run*pitch-.17,0,.31,.19,d+.37,0x61a198)
    line(Math.floor(d/1.37),d-.92,v=>m.beam(pt(0,v),pt(run,v),.085,0x44877f,4))
    if(lights)line(5,47.3,v=>{
      m.quad(pt(3.67,v+1.64,.09),pt(run-5.2,v+.22,.09),
        pt(run-5.2,v-.22,.09),pt(3.67,v-1.64,.09),0x82b6b3,Skin.glass,16,2)
      for(const dir of sides)m.beam(pt(3.6,v+dir*1.65,.14),pt(run-5,v+dir*.22,.14),.105,0x659b95,4)
    })
    if(lights){
      m.quad([0,high+1.12,27.4],pt(3.91,27.4,.32),pt(3.91,-27.4,.32),[0,high+1.12,-27.4],0x9ac2cb,Skin.glass,3,29)
      m.beam(pt(3.91,27.45,.32),pt(3.91,-27.45,.32),.2,pine,5)
      m.beam([0,high+1.22,27.45],[0,high+1.22,-27.45],.2,jade,5)
      for(const v of [-27.4,27.4])m.tri([0,high+1.14,v],pt(3.99,v,.31),pt(0,v),jade)
    }
  })
}

export function zall(m:Model) {
  m.at(STADIUM.x,STADIUM.base,STADIUM.z,STADIUM.yaw,()=>{
    // The stepped hall is centred on the two mapped north and south entrances.
    m.box(0,-.48,0,90.3,11.8,90.8,stone,Skin.stone,.7,true)
    m.box(0,2.43,0,81.9,13.1,91.6,0x465152)
    m.box(0,10.1,0,85.3,5.21,86.8,0x664638)
    m.box(0,12.2,0,81,4.6,78.4,pine)
    for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
      m.box(0,.01,47.8,60.3,14.79,7.2,timber)
      m.at(45.32,0,0,Math.PI/2,()=>{
        m.wall(0,2.35,0,89.1,8.7,0x476474,Skin.glass,51,5,.78)
        line(14,86.37,x=>{
          m.box(x,0,.48,1.21,12.7,2.1,limestone,Skin.stone,.74)
          m.box(x,11.96,.68,1.83,.86,2.27,stone)
          m.box(x,2.08,1.72,.29,9.35,.23,grey)
        })
        m.box(0,12.81,-.52,90.3,.87,5.9,stone,Skin.stone)
        m.box(0,13.65,-.52,90.9,.33,6.26,porcelain)
        m.box(0,13.96,-.54,90.85,.13,5.7,0x81969a)
      })
      m.slab(0,.078,61.3,98,22,0xd5cebd,Skin.paving)
      m.box(0,-.48,50.9,92,2.07,12.2,0xb4b0a4,Skin.stone)
      stairs(m,0,.09,67,92,1.5,10,10,false,-.18)
      for(let i=-4;i<=4;i++){
        const x=i*9.49,v=51.4-Math.max(0,Math.abs(i)-2)*2.83
        m.at(x,0,v,0,()=>{
          const h=highAt(x)
          m.box(0,1.59,-3.56,9.55,h-3.69,7.27,Math.abs(i)%2?0x865746:timber,Skin.grille)
          m.wall(0,1.65,.26,8.58,4.78,0x385862,Skin.glass,7,3)
          m.box(0,6.35,1.39,10.08,.9,2.92,limestone,Skin.stone)
          for(const d of sides) {
            m.box(d*4.4,1.59,1.38,.78,4.84,2.89,stone,Skin.stone,.73)
            m.box(d*4.4,1.59,2.85,.83,5.58,.36,porcelain,Skin.stone)
            m.box(d*4.62,7.12,.21,.31,h-8.5,.48,frame)
          }
          m.detail(()=>line(17,8.38,u=>m.wall(u,7.26,.123,.097,h-9,0xb98059)))
        })
      }
      for(let i=-39;i<=39;i+=3) {
        const a=highAt(i-1.5),b=highAt(i+1.5)
        m.quad([i-1.5,13.01,46.1],[i+1.5,13.01,46.1],[i+1.5,b-.6,46.1],[i-1.5,a-.6,46.1],shade(timber,i%2?1:.93))
      }
      m.label(0,12.16,51.93,18.26,3.45,'卓 尔 体 育 馆','#fdcf7d','transparent')
      roofSpan(m,40.3,94,12.35,28.3)
      roofSpan(m,51.15,87.9,11.48,26.65)
      for(const d of sides){
        m.box(44.8*d,.09,62,.62,1.49,10,grey)
        m.box(d*23.72,1.59,54,.41,1,5.72,porcelain)
        m.beam([23.72*d,2.64,57],[23.72*d,1.14,67],.072,frame,5)
        for(let j=0;j<=5;j++)m.column(d*23.72,1.59-.3*j,57+j*2,.063,1.05,frame,5)
      }
    })
    roofSpan(m,0,98.58,70,30.6,true)
    // Paving bands and geometric planting beds in the southern forecourt.
    m.slab(0,.067,96.2,100,58.5,0xd9d2c1,Skin.paving)
    line(10,85.38,x=>m.slab(x,.075,96.2,.56,58.5,0xa39c8a))
    for(const s of sides) {
      for(const x of [18.7,37.63]) for(const z of [91,111.23]) {
        m.slab(s*x,.083,z,17.9,17.75,0xbab098)
        m.slab(s*x,.093,z,16.9,16.75,0x66a48a,Skin.foliage)
      }
      for(let i=0;i<3;i++)visitor(m,s*(1.2+i*1.06),.08,74+s*(i*2+3),s*i*.91, i===1?0xbd5344:0x355178)
    }
  })
}
function highAt(x:number){return 26.65-Math.abs(x)*.284}

export function stadiumAnnex(m:Model) {
  m.at(ANNEX.x,ANNEX.base,ANNEX.z,ANNEX.yaw,()=>{
    m.box(0,-.34,0,40,14.6,44,limestone,Skin.stone,.76,true)
    facade(m,40,44,w=>{
      m.wall(0,.08,.01,w-2,12.75,0x547787,Skin.glass,24,8)
      line(9,w-2.1,x=>m.box(x,.04,.42,.73,13.05,1,stone,Skin.stone))
      for(const y of [4.11,8.37,12.6])m.box(0,y,.2,w+.06,.61,.79,limestone)
    })
    m.box(0,14.2,0,42,.74,45.8,pine)
    m.box(0,14.94,0,40,.18,44,0x819795)
    m.label(0,13.51,1+22,8.19,1.74,'卓尔附馆','#fcd59c','#734832')
  })
}
