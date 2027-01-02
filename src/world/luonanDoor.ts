import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'
import { highestGround } from './hillsideWalls.ts'

type Edge=Block['edges'][number]
const green=0x325754,ink=0x2a3432,iron=0x716c60
const sides=[-1,1]

function entrance(m:Model){
  const spring=1.962,r=.938
  const at=(i:number,s:number,z:number):V3=>[s*Math.cos(i*Math.PI/12),spring+s*.946*Math.sin(i*Math.PI/12),z]
  m.box(0,-.59,-.091,2.359,.64,.632,0xb1a191,Skin.granite)
  m.wall(0,.04,0,2*r,spring-.04,ink)
  for(let i=0;i<12;i++){
    m.tri([0,spring,.001],at(i,r,.001),at(i+1,r,.001),ink)
    m.quad(at(i,r+.097,.051),at(i+1,r+.097,.051),at(i+1,r-.038,.051),at(i,r-.038,.051),0xd8cab9)
    if(i%2)m.beam([0,spring,.043],at(i,r,.043),.018,iron,4)
  }
  for(const side of sides){
    m.wall(side*.463,.08,.042,.885,1.132,green,Skin.metal)
    m.wall(side*.463,1.208,.042,.882,.689,green,Skin.grille,3,1)
    m.box(side*.965,.021,.027,.131,spring,.091,0xd8cab9)
    m.beam([1.062*side,2.522,-.103],[1.062*side,3.084,.723],.031,iron)
  }
  m.box(0,.074,.082,.055,spring-.072,.067,green)
  m.box(0,spring-.053,.071,1.843,.063,.054,green)
  m.wall(.101,2.084,.091,.821,.339,0x846e55)
  m.wall(.101,2.096,.103,.796,.313,0xd9c5a3)
  for(let i=-4;i<=4;i++)
    m.wall(.101+i*.071,2.205,.116,.028,.082,0xa16c4d)
  for(const side of sides){
    for(let i=1;i<8;i++)m.wall(.111*i*side,1.194,.071,.028,.718,0x4e6860)
    m.wall(side*.462,1.076,.091,.882,.067,0x405c58)
    m.box(side*.096,.743,.139,.035,.194,.067,0x938871)
  }
  m.box(0,3.041,.35,2.637,.118,.993,0x757679,Skin.sheet)
}

// Small projecting steel enclosures on alternate flats. Triangles of
// angle iron carry the lower ones, without posts down to the pavement.
function cage(m:Model,x:number,y:number,w:number,low:boolean){
  const z=low?.943:.439
  const h=low?1.798:1.562
  const base=low?y-.162:y+.756,top=y+2.355
  m.box(x,base,z*.482,w,top-base-h,z+.043,low?0xc5bcb0:iron,Skin.render)
  m.wall(x,top-h,z-.069,w-.091,h,0x85938f,Skin.glass,3,1)
  for(const side of sides){
    m.box(x+side*(.5*w-.046),top-h,z/2,.094,h,z+.081,iron)
    if(low)m.beam([x+side*w*.411,base-.767,-.02],[x+side*w*.411,base+.01,z-.093],.053,ink,4)
  }
  for(let j=-4;j<=4;j++)m.wall(x+w*j/10,top-h,z+.033,.031,h,iron)
  m.wall(x,top-.625,z+.052,w,.046,iron)
  m.box(x,top,z*.505,w+.198,.093,z+.262,low?0xb8b0a5:0x73838c,Skin.sheet)
}

// A unit takes five window bays. The middle one is the stair. Long
// rows may run along the slope, so measure each doorstep independently.
export function stairRow(m:Model,b:Block,e:Edge,units:number,wall:number){
  const {y,pitch:p,h}=b,step=e.width/units,span=step/5
  const panel=shade(wall,.913)
  for(let i=0;i<units;i++){
    const x=(i+.5-units/2)*step
    const base=highestGround(b,e,x,1.186)+.05
    m.at(x,0,0,0,()=>{
      const w=Math.max(span*.636,2.736)
      m.box(0,b.low-.729,.178,w,h-b.low+1.004,.474,panel,Skin.render)
      m.box(0,h+.186,.23,w+.168,.221,.551,shade(panel,.917))
      const first=base+3.21
      for(let j=1;j<b.floors;j++){
        const bottom=Math.max(first+.12,y+j*p+.241),rise=y+(j+1)*p-.273-bottom
        if(rise<1.38)continue
        const size=w*.68
        m.wall(0,bottom,.437,size,rise,0x6f6252)
        m.wall(0,bottom+.073,.452,size-.118,rise-.146,0xd1c6b1,Skin.screen,size-.119,rise-.144)
        m.box(0,bottom-.066,.445,size+.183,.123,.186,0xb1a395)
      }
      m.detail(()=>{
        m.at(0,base,.487,0,()=>entrance(m))
        for(const side of sides){
          const u=side*span
          const foot=highestGround(b,e,x+u,span*.416)
          const seed=Math.abs(Math.floor(e.frame.x)+i+side)
          m.box(u+side*.429*span,b.low-.117,.048,.123,h-b.low+.146,.131,0xb2a995)
          for(let j=1;j<b.floors;j++){
            const low=j===1&&seed%5!==1
            const sill=y+j*p
            if(sill<foot+1.071||(!low&&(seed+j*3)%5>1))continue
            cage(m,u,sill,span*(low?.85:.618),low)
          }
        }
      })
    })
  }
}
