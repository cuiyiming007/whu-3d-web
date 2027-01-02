import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2 } from './math.ts'
import type { Context } from './collegeParts.ts'
import { officeWindow, condenser } from './campusFittings.ts'
import { tileApron } from './campusEaves.ts'
import { officePortal } from './hongyiPortal.ts'
import { officeLink, officeWings, northOffice, southOffice, officeDoor,
  officeEave as top, officeRim as first, officePitch as pitch, officeLevels, ribbonHeight } from './hongyiPlan.ts'

const white=0xddd8d0,soffit=0xb0a89f,metal=0x626668
const apron=0x267677,roof=0x545b57,tint=0x42515c

// The outer face follows the curve continuously. The window wall and the
// side of the building are recessed separately behind this strip.
function ribbon(m:Model,x:number,w:number,d:number,s:number,y:number,h:number){
  const radius=1.294
  const ring:V2[]=[[x-s*w,0]]
  for(let i=0;i<=6;i++){
    const a=i*Math.PI/12
    ring.push([x+s*(Math.sin(a)-1)*radius,(Math.cos(a)-1)*radius])
  }
  ring.push([x,-d+.058],[x-s*w,-d+.058])
  if(s<0)ring.reverse()
  m.polygon(ring,y+h,0xd2cbbd,Skin.slip)
  m.polygon(ring,y,soffit)
  for(let i=1;i<ring.length;i++){
    const [l,a]=ring[i-1],[r,b]=ring[i],len=Math.hypot(l-r,b-a)
    m.quad([l,y,a],[r,y,b],[r,y+h,b],[l,y+h,a],white,Skin.slip,len,h*.86,.842)
    m.quad([l,y-.042,a],[r,y-.042,b],[r,y+.021,b],[l,y+.021,a],0xbeb8ad)
  }
  m.detail(()=>{
    m.box(x-s*(w*.425),y,.009,.038,h,.039,0xc3bba9)
    m.box(x-s*(w-.616),y,.009,.038,h,.039,0xc3bba9)
    const count=Math.round(w/.073)
    // The top course is turned on end along the parapet.
    m.wall(x-s*(w+radius)*.5,y+h-.128,.018,w-radius,.122,0xd5ccc0,Skin.slip,count/4.89,.064)
    m.wall(x-s*(w+radius)*.5,y+.056,.018,w-radius,.026,0xaaa599)
  })
}

// Stacked outdoor units are concentrated next to the glazed stairwell.
const units=[
  ['10011','00011','01012','00012','02112','01002','00001'],
  ['11000','01000','20001','01000','10000','01011','10000'],
]
function officeWing(m:Model,side:number,w:number,d:number){
  const half=w/2,outer=half*side,windowLine=-.743,extension=side<0?.88:.969
  const bay=(w+extension-1.008)/5,cx=side*(half-1.008-bay*2.5)
  m.box(cx,-.597,(windowLine-d)/2,bay*5+.175,top+.607,d+windowLine,0xbdb8ac,Skin.slip,.859)
  for(let j=0;j<officeLevels;j++){
    const y=j?first+(j-1)*pitch+ribbonHeight:1.631,h=first+j*pitch-y-.083
    m.at(cx,0,windowLine,0,()=>{
      line(5,4*bay,(x,i)=>{
        officeWindow(m,x,y,bay-.389,h,4,tint,0x34373b,.746)
        const n=+units[side<0?0:1][j][i]
        if(n)condenser(m,x+side*(i%2?.884:-.853),y+.037,n)
        if(side<0&&i===4&&j>=2){
          const second=[0,0,2,1,2,2,1][j]
          condenser(m,x-.773,y+.037,second)
        }
        if(side>0&&i===0&&(j===2||j===3))condenser(m,x+.861,y+.037,2)
      })
      line(6,bay*5,u=>m.box(u,y-.076,.094,.406,h+.266,.314,white,Skin.slip,.793))
    })
    m.at(outer-side*.737,0,-d/2,side*Math.PI/2,()=>{
      m.box(0,y-.237,-.26,d-1.635,h+.44,.52,0xbbb8b1,Skin.slip)
      line(4,d-4.871,x=>officeWindow(m,x,y,(d-4.871)/3-.397,h,4,tint))
    })
    m.at(-.451*side,0,-d-.02,Math.PI,()=>{
      line(5,w-4.142,u=>officeWindow(m,u,y,2.441,h,3))
    })
    m.column(outer-side*.934,y-.131,-.874,.424,h+.376,white,9,.424,Skin.slip)
    if(j<officeLevels-1)ribbon(m,outer,w+extension,d,side,first+j*pitch,ribbonHeight)
  }
  ribbon(m,outer,w+extension,d,side,-.622,2.243)
  m.box(0,top-.831,-d/2,w+.037,.951,d+.246,white,Skin.slip)
  m.slab(0,top+.126,-d/2,w,d,roof,Skin.paving)
  for(const s of sides)m.at(0,top+.148,s>0?.508:-d-.206,s>0?0:Math.PI,()=>{
    const end=s===side
    tileApron(m,w+.955,.79,.457,apron,0xdad7c9,end?0:.79,end?.79:0)
  })
  m.at(side*(half+.475),top+.148,-d/2+.149,side*Math.PI/2,()=>
    tileApron(m,d+.712,.79,.457,apron,0xdad7c9,.79,.79))
}

function link(m:Model) {
  m.polygon(officeLink,top+.143,0x777973,Skin.granite)
  for(let i=0;i<officeLink.length;i++){
    const [x,z]=officeLink[i],[a,b]=officeLink[(i+1)%officeLink.length],w=Math.hypot(a-x,b-z)
    m.at((x+a)/2,0,(z+b)/2,Math.atan2(z-b,a-x),()=>{
      m.wall(0,-1,0,w,top+1.157,white,Skin.slip,w,top+1.157,.771)
      if(w>5&&Math.abs(a-x)<2){
        m.wall(0,.861,.023,w-.281,top-1.384,0x44657b,Skin.curtain,5,21,.787)
        for(let j=0;j<officeLevels;j++)m.box(0,first+j*pitch,.076,w,.244,.212,metal)
        m.box(0,top,.106,w+.026,.47,.254,0xe5dece)
      }
    })
  }
  for(const s of sides)m.box(0,top+.155,-25.998+s*5.192,5.383,.807,2.436,0x99998c,Skin.louver)
}

export function hongyi({m}:Context){
  link(m)
  for(const {frame,side,w,depth} of officeWings)m.at(frame.x,0,frame.z,frame.yaw,()=>officeWing(m,side,w,depth))
  for(const f of [northOffice,southOffice])m.at(f.x,0,f.z,f.yaw,()=>{
    const z=officeDoor.glass
    m.box(0,-.803,(z-18.861)/2,11.983,top+.869,18.861+z-.192,white,Skin.slip)
    m.box(0,top-.202,-11.823,12.06,.353,12.918,roof,Skin.paving)
    m.box(0,top-.073,z-.491,10.781,.284,1.551,roof)
    officePortal(m,f===northOffice)
  })
}
