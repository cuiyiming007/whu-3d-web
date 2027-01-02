import { Model, Skin } from './mesh.ts'
import { shade, type V2 } from './math.ts'
import { studyName, serviceSign } from './studyName.ts'
import { line, sides } from './details.ts'
import { deckHeight, floors, glassHall, northEnd, stairDrum, serviceDoor } from './advancedPlan.ts'

const steel=0x515957,pale=0xcfdbd6
export function onLine(m:Model,[x,z]:V2,[u,v]:V2,draw:(length:number)=>void) {
  m.at((u+x)/2,0,(v+z)/2,Math.atan2(z-v,u-x),()=>draw(Math.hypot(u-x,v-z)))
}

// Translucent channel glass. In the lower storeys the recessed casements
// interrupt only the long runs of glass. The curved rooms have no such gaps.
export function channelGlass(m:Model,w:number,j:number,casements=false,arc?:number) {
  const y=floors[j],top=floors[j+1],h=top-y
  const n=Math.max(1,Math.round(w/.243))
  if(arc===undefined)m.wall(0,y,.029,w+.013,h,j%2?0xb9c5c9:0xacbec7,Skin.channelGlass,n,1,.784)
  else{
    const tint=0x9badc3
    // The channel glass diffuses the daylight. The slabs and stair
    // landings read as soft, darker strips behind the vertical joints.
    const light=.986-.158*Math.cos(arc*1.479+.078)+.086*Math.cos(arc*4.25)
    const bands=[.036,.174,.632,.862,1],tones=[.562,.81,1.122,.967,.688]
    const k=m.index(),dz=.029,half=(w+.013)/2
    bands.forEach((v,i)=>{
      const tone=shade(tint,light*tones[i]*(j?.986:.827))
      for(const s of sides)m.vertex([s*half,y+v*h,dz],[0,0,1],tone,Skin.channelGlass,s<0?0:n,v)
      if(i){
        const a=k+(i-1)*2
        m.face(a,a+1,a+3);m.face(a,a+3,a+2)
      }
    })
  }
  m.wall(0,y,.067,w+.011,.225,steel)
  m.wall(0,top-.083,.073,w+.021,.083,pale)
  if(casements){
    const count=Math.max(1,Math.round(w/6.64))
    line(count,w-w/count,x=>{
      m.wall(x,y+.179,.066,.831,h-.346,steel)
      m.wall(x,y+.248,.082,.687,h-.509,0x395365,Skin.curtain,1,3)
    })
  }
  m.detail(()=>{
    m.box(0,y+.033,0,w,.108,.204,0x484847)
    m.wall(0,y+.217,.074,w+.012,.063,0x879398)
    m.wall(0,top-.109,.042,w+.01,.02,0xe0e6e8)
  })
}

function roundRoom(m:Model,wall:V2[]) {
  m.polygon(wall,deckHeight,steel)
  wall.forEach((a,i)=>{
    const b=wall[(i+1)%wall.length],angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    onLine(m,a,b,w=>{
      for(let j=0;j<5;j++)channelGlass(m,w,j,false,angle)
      const count=Math.max(1,Math.round(w/.243))
      m.detail(()=>{
        // Standing joints catch a strip of light on the curved glass,
        // particularly beside the dark returns at the floor edges.
        line(count,w-w/count,u=>m.wall(u,.109,.079,.023,deckHeight-.16,0xd2dcdc))
      })
    })
  })
}

/** At either end of the short corridor sit two curved rooms of
 * different radii. The larger seminar room faces the plaza. */
export function curvedEnd(m:Model) {
  roundRoom(m,glassHall)
  roundRoom(m,stairDrum)
  const taupe=0xb3b1aa
  // A narrow, conventionally glazed link is visible between the end
  // of the curved room and the opaque gable, recessed under the roof.
  m.box(33.98,-.124,-59.559,3.788,deckHeight+.164,5.174,steel)
  m.at(34.011,0,-62.169,Math.PI,()=>{
    for(let i=0;i<5;i++){
      const h=floors[i+1]-floors[i]
      m.wall(0,floors[i]+.053,0,3.839,h-.477,0x415365,Skin.curtain,5,3)
      m.box(0,floors[i]+h-.41,0,3.844,.383,.21,steel)
    }
  })
  m.box(32.369,-.192,-52.83,7.324,deckHeight+.213,9.195,taupe,Skin.slip)
  m.box(33.126,-.184,-48.11,6.015,deckHeight+.218,.331,taupe,Skin.slip)
  for(const y of floors.slice(1)){
    m.box(21.518,y-.493,-56.265,15.897,.473,2.782,0x686665)
    if(y>=deckHeight)continue
    for(const s of sides)m.detail(()=>{
      m.column(16.811+s*1.161,y-.551,-56.248,.245,.066,0x434347,12)
      m.column(16.811+s*1.161,y-.557,-56.248,.196,.017,0xe8deb9,12)
    })
    for(const s of sides){
      m.box(21.512,y-.139,-56.291+s*1.296,15.866,1.223,.194,0x855c4c,Skin.panel)
      m.box(21.513,y+1.076,-56.291+s*1.296,15.945,.067,.213,0x503a32)
    }
  }
  serviceEntry(m)
  m.wall(32.879,.019,-47.909,4.875,deckHeight-.234,0xb2b2a6,Skin.screen,8,22)
  for(let i=1;i<5;i++)m.box(32.895,5.01+(i-1)*3.99,-47.864,5.03,.316,.138,taupe)
  m.at(29.781,0,-47.891,0,()=>serviceSign(m))
  // The projecting characters face both the outer pavement and the opening
  // under the roof, on opposite sides of the end wall.
  m.box(northEnd,-.16,-57.021,.494,23.498,18.907,taupe,Skin.slip)
  for(const s of sides)m.at(northEnd,0,-63.869,s*Math.PI/2,()=>{
    studyName(m)
    if(s<0)return
    m.wall(-12.057,1.807,.259,4.828,19.61,0xb4aea3,Skin.screen,9,23)
    for(let j=0;j<5;j++)m.box(-12.067,2.32+j*3.964,.26,4.985,.238,.06,taupe,Skin.slip)
  })
}

function serviceEntry(m:Model) {
  const {x,z,width,depth}=serviceDoor
  m.at(x,0,z,0,()=>{
    m.box(0,-.221,-1.422,4.499,deckHeight+.401,2.836,0x67727a)
    m.wall(0,.104,.047,4.373,3.794,0x26363e,Skin.curtain,4,3)
    for(let j=0;j<=4;j++)m.box((j-2)*1.039,.097,.088,.066,3.894,.09,steel)
    m.box(0,3.283,.094,4.269,.091,.103,steel)
    m.detail(()=>{
      for(const s of sides)m.box(s*.146,1.019,.194,.034,1.232,.042,pale)
    })
    for(let i=0;i<3;i++){
      m.box(0,.041+i*.122,(depth-i*.423)/2,width,.127,depth-i*.423,0xb4b3af,Skin.granite)
    }
    for(const y of floors.slice(1)){
      if(y>=deckHeight)continue
      m.box(0,y-.335,1.433,4.448,.343,3.17,0xa7a59b)
      m.wall(0,y+.048,.031,4.322,3.667,0x485c67,Skin.curtain,4,3)
      m.box(0,y+1.071,2.975,4.406,.059,.082,0x373c42)
      m.detail(()=>line(22,4.126,u=>m.box(u,y,2.951,.029,1.071,.036,0x30373b)))
    }
  })
}
