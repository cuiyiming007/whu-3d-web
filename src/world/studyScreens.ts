import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { opening, screenX, screenFace, screenBack, soffit } from './advancedPlan.ts'
import { cement } from './studyWings.ts'

const grey=0x8b8987,edge=0xa8a5a0
const cap=5.128
const sill=1.31,head=2.281
const windowStart=-56.953,windowEnd=-52.219

/** Open, staggered brickwork. The continuous beds cast the horizontal
 * shadow lines at a distance. The short webs close alternating joints. */
function bricks(m:Model,a:number,b:number,bottom:number,top:number) {
  const rows=Math.max(1,Math.round((top-bottom)/.236))
  const h=(top-bottom)/rows,width=b-a
  const cols=Math.max(1,Math.round(width/.373)),pitch=width/cols
  for(let j=0;j<=rows;j++){
    const y=bottom+h*j
    m.box(0,y-.032,(a+b)/2,.426,.067,width,grey)
  }
  m.detail(()=>{
    for(let j=0;j<rows;j++){
      const y=bottom+j*h+.033,z=y+h-.066
      for(let k=0;k<=(j%2?cols-1:cols);k++){
        const v=a+pitch*(k+.5*(j%2)),p=Math.max(a,v-.059),q=Math.min(b,v+.059)
        // Only the two ends and front/back are visible between the beds.
        m.quad([-.211,y,p],[-.211,y,q],[-.211,z,q],[-.211,z,p],edge)
        m.quad([.211,y,q],[.211,y,p],[.211,z,p],[.211,z,q],edge)
        m.quad([.211,y,p],[-.211,y,p],[-.211,z,p],[.211,z,p],grey)
        m.quad([-.211,y,q],[.211,y,q],[.211,z,q],[-.211,z,q],grey)
      }
    }
  })
}

function partition(m:Model,index:number) {
  const [a,b]=opening
  const piece=(z:number,end:number,y:number,h:number,width=.931)=>
    m.box(0,y,(z+end)/2,width,h,end-z,edge,Skin.render)
  piece(screenFace,screenFace+.441,.026,cap+.317)
  piece(screenFace+.38,-58.521,cap,.288)
  bricks(m,screenFace+.43,a-.294,.057,cap)
  piece(a-.298,a,.036,3.317)
  piece(b,b+.316,.036,3.317)
  piece(a-.298,b+.316,3.177,.383)
  bricks(m,a-.294,b+.316,3.56,cap)
  bricks(m,b+.318,-59.055,.057,cap)
  bricks(m,-59.055,-57.234,.057,1.895)
  // After the bridge the screen steps down to the lower ceiling.
  piece(windowStart-.298,screenBack,3.792,.292)
  piece(-59.055,-57.203,1.875,.283)
  piece(windowStart-.298,windowStart,sill,.967)
  piece(windowEnd,windowEnd+.315,sill,.967)
  piece(windowStart-.298,windowEnd+.315,sill-.256,.256)
  piece(windowStart-.298,windowEnd+.315,head,.301)
  bricks(m,windowStart-.294,windowEnd+.312,.057,sill-.261)
  bricks(m,windowStart-.294,windowEnd+.312,head+.306,3.792)
  bricks(m,windowEnd+.312,screenBack,.057,3.792)
  for(const z of [-66.433,-58.159,-50.872]){
    const bottom=z===-58.159?1.832:z===-50.872?.018:cap+.231
    m.box(0,bottom,z,.759,soffit-bottom,.786,cement,Skin.render)
  }
  if(index!==2){
    const name=index?'武汉大学研究生院':'武汉大学高等研究院'
    m.at(0,0,screenFace,Math.PI,()=>{
      m.box(0,.848,.039,.727,3.491,.057,0xf1efe8)
      m.label(0,2.583,.081,.632,3.314,name.split('').join('\n'),'#282521','transparent')
    })
  }
  m.detail(()=>{
    for(const z of [-65.334,-60.023,windowStart-.206,windowEnd+.211]){
      for(const s of sides){
        m.box(s*.473,1.967,z,.141,.373,.117,0x514338)
        m.box(s*.522,2.033,z,.085,.138,.149,0xf2d097)
      }
    }
  })
}

export function studiesGate(m:Model) {
  screenX.forEach((x,i)=>m.at(x,0,0,0,()=>partition(m,i)))
  // The bridge lines up with the curved stair, leaving the aisles open below.
  m.box(6.12,4.187,-56.313,26.994,.684,3.163,0x685044)
  for(const s of sides){
    m.box(6.12,4.684,-56.313+s*1.506,27.017,1.42,.217,0x855b49,Skin.panel)
    m.box(6.12,6.061,-56.313+s*1.512,27.024,.102,.266,0x593b34)
  }
  for(const x of [-3.689,3.33,10.623,16.775])m.column(x,4.087,-56.319,.229,.109,0xd0c5a7,10)
  // Bridge to the head of the stairs. There is a clear cross passage
  // below the deck, between the rear piers and the retaining walls.
  m.box(2.804,4.163,-48.144,19.958,1.265,12.219,0xabaaa4,Skin.render)
  m.box(2.804,5.392,-48.144,19.958,.15,12.221,0xb0b3aa,Skin.granite)
  m.detail(()=>{
    for(const v of [-52.545,-47.535,-43.175]){
      for(const u of [-4.107,3.377,10.53])m.column(u,4.129,v,.174,.036,0xe9dfba,9)
    }
  })
}
