import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { cement, cloudEnd, limestone, weathered, casements } from './heritage.ts'
import { science } from './sciencePlan.ts'
import { northCourt as p, stairCourt } from './scienceTerrace.ts'
import { type V3 } from './math.ts'

const {doorZ,pavilion,entry}=science
const {high}=stairCourt
const {half,top,middle,road,landing,bottom,wall,edge}=p
const stone=0xb9ae9e,basalt=0x978b7a,tread=0xbfb2a0,red=0x74392e

// The roof just behind the dome has a rectangular parapet. The three
// tall side sashes can be seen from the narrow walks past the benches.
function rearPart(m:Model){
  const d=-doorZ-15.928
  m.at(0,0,doorZ+d/2,0,()=>{
    m.platform(0,-.279,0,2*pavilion,9.206,d,0xd4caba,Skin.render,0x655e55,Skin.membrane,.863)
    line(3,d-.553,z=>m.box(0,8.928,z,pavilion*2-.319,.018,.043,0x756e65))
    facade(m,pavilion*2,d,(w,i)=>{
      m.box(0,8.879,-.164,w,.482,.357,limestone,Skin.render)
      m.box(0,9.338,-.14,w+.035,.117,.463,cement,Skin.granite)
      m.wall(0,.732,.009,w,8.155,0xd5c9b8,Skin.washed,w,1)
      m.box(0,.058,.015,w+.104,.968,.129,0xb7a995,Skin.granite)
      m.box(0,1.001,.068,w+.193,.103,.172,cement)
      if(i===0)return
      const side=i%2
      line(side?3:7,w-(side?3.429:3.581),(x,j)=>{
        if(!side&&j===3){
          m.box(0,.081,.151,2.329,3.245,.349,weathered)
          m.wall(0,.097,.361,2.095,3.066,0x352920)
          for(const s of sides) {
            m.wall(s*.506,.126,.381,.982,2.859,red)
            m.wall(s*.506,1.23,.403,.817,1.625,0x536169,Skin.glass,2,3)
            m.box(s*.108,.988,.449,.034,.421,.072,0xa58c54)
          }
          m.box(0,3.262,.527,3.451,.225,1.343,limestone)
        }else casements(m,x,1.293,.051,1.153,2.327,2,red)
        casements(m,x,5.247,.037,1.137,2.54,2,red)
      })
    })
    for(const s of sides)for(const t of sides)
      m.at(s*(pavilion-.524),9.422,t*(d*.5-.312),s>0?Math.PI:0,()=>cloudEnd(m))
  })
}

function stairRun(m:Model,z0:number,z1:number,y0:number,y1:number,n:number){
  const h=(y1-y0)/n,d=(z1-z0)/n
  for(let i=0;i<n;i++) {
    const z=z0+(i+.5)*d,y=y0+i*h
    m.platform(0,road-.527,z,2*half,y-road+h+.526,d+.005,basalt,Skin.ashlar,tread,Skin.granite)
    m.detail(()=>{
      m.box(0,y,z-d*.5,2*half-.123,h,.016,stone,Skin.granite)
      m.box(0,y+h-.038,z-d*.5,2*half-.143,.044,.068,limestone,Skin.granite)
    })
  }
  for(const s of sides){
    const x=half*s
    for(const t of sides){
      const u=x+.149*s*t
      m.quad([u,road-.426,z0],[u,road-.426,z1],[u,y1+.793,z1],[u,y0+.793,z0],stone,Skin.ashlar,z1-z0,3.8,.818)
    }
    const pt=(z:number,y:number,u:number):V3=>[x+u,y+.783,z]
    m.quad(pt(z0,y0,-.177),pt(z1,y1,-.177),pt(z1,y1,.177),pt(z0,y0,.177),limestone,Skin.granite,z1-z0,.354)
    for(const t of sides)m.beam(pt(z0,y0,.145*t),pt(z1,y1,.145*t),.072,cement,4)
    for(const [z,y] of [[z0,y0],[z1,y1]])m.box(x,road-.435,z,.35,y-road+1.288,.293,cement,Skin.granite)
  }
}

function backStairs(m:Model) {
  // Two flights with a short intermediate landing where they cross the
  // retaining wall. Cut through the platform so no flat face spans them.
  const base=road-.853,cap=high-base
  const pave=(x:number,w:number,z:number,q:number,y=high,hue=tread,skin:number=Skin.paving)=>
    m.platform(x,base,(q+z)/2,w,y-base,z-q,stone,Skin.ashlar,hue,skin)
  pave(0,edge*2,-13.895,top)
  for(const s of sides) {
    const a=entry[+(s>0)],w=a-edge
    pave(s*(edge+half)*.5,edge-half,top,wall)
    pave(s*(a+edge)*.5,w,-13.899,wall,high-.046,0x768349,Skin.lawn)
    m.box(s*edge,high-.155,(wall+doorZ)*.5,.172,.182,doorZ-wall,limestone,Skin.granite)
    m.box(s*(a+half)*.5,high-.12,wall+.116,a-half,.272,.243,cement,Skin.granite)
    line(4,doorZ-wall-.251,z=>m.box(edge*s,high-.023,(wall+doorZ)*.5+z,.252,.109,.142,cement))
    m.box(s*(a+half)*.5,base,wall+.118,a-half,cap-.129,.251,weathered,Skin.render)
    m.box(half*s,base,(p.break+landing)/2,.279,middle-base+.783,p.break-landing,stone,Skin.granite)
    m.box(s*half,high-.207,top+.13,.341,.928,.252,cement)
    // Rectangular units against the wall leave the stair clear.
    for(const [x,count] of [[6.084,4],[14.152,5]]){
      m.box(s*x,road-.319,wall-1.461,1.497*count,3.299,2.31,0x817669,Skin.grille)
      line(count,1.452*(count-1),u=>{
        m.box(s*x+u,road+2.968,wall-1.405,1.309,.138,1.721,stone,Skin.granite)
        m.detail(()=>m.column(s*x+u,road+3.093,wall-1.419,.51,.034,0x625f55,10))
      })
    }
  }
  pave(0,2*half,p.break,landing,middle)
  stairRun(m,bottom,landing,road,middle,p.last)
  stairRun(m,p.break,top,middle,high,p.first)
}

export function northHall(m:Model) {
  backStairs(m)
  rearPart(m)
}
