import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { engineering } from './engineeringPlan.ts'

const iron=0x475158,steel=0x727a7d,stone=0xd4c9b6
const bottom=5.447,levels=[bottom,8.061,11.733,14.165]
const depth=.814,face=depth-.044
const curtain=[0xa4b7c1,0x9dafbc,0xb4bfc2,0x93a6b4,0xa9b9c2,0x8fa4b4]

// Open and shut positions on the north facade vary between photographs.
// Use the same reference for all three floors, left to right in each row.
const openings=[
  [[.704,0,.568],[.931,0,.226],[0,1.155,0]],
  [[0,0,0],[0,0,0],[0,.933,0]],
]

// The centre three lights form a horizontal pivot window. Both side
// strips stay fixed. In the open position the top half swings inside
// the recess and exposes a dark strip above and below the pivot.
function swingingSash(m:Model,x:number,y:number,w:number,h:number,angle:number) {
  const c=Math.cos(angle),s=Math.sin(angle)
  const p=(u:number,t:number):V3=>[x+u*w/2,y+h*(.5+c*t*.5),face-.5*h*s*t]
  m.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),angle>.99?0x7f929d:0xabbdc4,Skin.glass,3,2)
  m.detail(()=>{
    for(const j of sides){
      m.beam(p(j,-1),p(j,1),.025,iron,4)
      m.beam(p(-1,j),p(1,j),.031,iron,4)
      m.beam(p(j/3,-1),p(j/3,1),.009,steel,4)
      m.box(x+j*w*.5,y+h*.5-.027,face,.073,.054,.078,steel)
    }
    m.beam(p(-1,0),p(1,0),.017,iron,4)
  })
}

function lights(m:Model,x:number,y:number,w:number,h:number,rows:number,glass:number,angle:number){
  const dy=h/rows,dx=w/5
  if(angle){
    for(const s of sides)m.wall(x+s*2*dx,y,face,dx,h,glass,Skin.glass,1,rows)
    m.wall(x,y,face,3*dx,dy,glass,Skin.glass,3,1)
    m.wall(x,y+3*dy,face,3*dx,h-3*dy,glass,Skin.glass,3,rows-3)
    m.wall(x,y+dy,.149,3*dx,dy*2,0x303639)
    swingingSash(m,x,y+dy,3*dx-.026,2*dy,angle)
  }else m.wall(x,y,face,w,h,glass,Skin.glass,5,rows,.94)
  m.detail(()=>{
    for(const s of sides){
      m.box(x+s*w*.5,y-.031,face,w*.0185,h+.062,.053,iron)
      m.box(x+s*dx*1.5,y,face+.012,.046,h,.055,steel)
      m.box(x,y+h*(s+1)*.5-.023,face+.009,w,.046,.055,iron)
    }
    for(const k of rows===6?[1,3,4]:[1,3]){
      m.box(x,y+k*dy-.032,face+.014,3*dx,.068,.072,iron)
      m.wall(x,y+k*dy+.011,face+.052,3*dx,.017,steel)
    }
  })
}

/** Three separate oriels on either side of each door. The mullions are
 * pale stone, with two short panes across the depth of each end return. */
export function steelWindows(m:Model,x:number,w:number,front:boolean){
  const side=x<0?0:1
  const height=levels[3]-bottom,step=w/3
  m.box(x,engineering.deck,depth*.5,w+.068,bottom-engineering.deck,depth,limestone,Skin.washed)
  m.box(x,bottom,depth*.065,w-.083,height,depth*.13,0x424849)
  for(let i=0;i<3;i++){
    const px=x+(i-1)*step
    for(let j=0;j<3;j++){
      const y=levels[j]+.093,h=levels[j+1]-levels[j]-.181,rows=j===1?6:4
      const angle=front?openings[side][j][i]:j===1&&i===side?.412:0
      const glass=curtain[(i+side*3+j*4)%curtain.length]
      lights(m,px,y,step-.242,h,rows,glass,angle)
    }
  }
  for(const s of sides){
    const at=x+s*(w/2+.003)
    m.at(at,0,depth/2,s*Math.PI/2,()=>{
      for(let j=0;j<3;j++){
        const y=levels[j]+.093,h=levels[j+1]-levels[j]-.181,rows=j===1?6:4
        m.wall(0,y,.015,depth-.059,h,0x829ba7,Skin.glass,2,rows)
        m.detail(()=>{
          m.box(0,y,.023,.029,h,.039,steel)
          for(const q of sides)m.box(q*(depth/2-.029),y,.023,.045,h,.041,iron)
          for(const k of rows===6?[1,3,4]:[1,3])m.wall(0,y+k*h/rows-.017,.028,depth-.062,.034,iron)
        })
      }
    })
    m.box(x+s*step/2,bottom,depth*.49,.212,height,depth+.017,stone,Skin.render)
    m.box(x+s*(w/2-.058),bottom,face,.093,height,.068,steel)
    m.detail(()=>m.wall(at-s*.076,bottom,face+.037,.023,height,iron))
  }
  for(const [i,y] of levels.entries()){
    const edge=i===0||i===3
    m.box(x,y-.09,depth*.497,w+(edge?.163:.116),.18,depth+.118,edge?limestone:stone,Skin.render)
    m.detail(()=>{
      m.box(x,y-.093,depth+.015,w+.129,.018,.095,weathered)
      m.box(x,y+.073,depth+.043,w+.112,.032,.058,cement)
    })
  }
}
