import { Model, Skin } from './mesh.ts'
import { TAU } from './math.ts'
import { sides } from './details.ts'
import { cement, limestone, reveal } from './heritage.ts'
import { science } from './sciencePlan.ts'

const {ledge}=science
const lobes=24,r=9.665,angle=TAU/lobes,wall=r*Math.cos(angle/2),half=r*Math.sin(angle/2)
const bottom=10.354,h=1.062,w=1.547,inset=.176
const stone=0xb7a484,steel=0x515966,edge=0x838a8d,top=bottom+h
const y1=.208,y2=h-.239,dx=w*.25
const glass=0x455664

function sash(m:Model,s:number,turn:number) {
  // Hinged on the outer jamb. The two little leaves only occupy the
  // centre of the light, with narrow horizontal fixed panes above and below.
  m.at(s*dx,y1,-inset+.028,s*turn,()=>{
    const cx=-s*dx/2,height=y2-y1
    m.wall(cx,.019,0,dx-.034,height-.038,turn?0x374655:0x516376,Skin.glass,1,2,.739)
    for(const j of sides){
      m.box(cx+j*(dx-.032)*.5,0,0,.034,height,.042,edge)
      m.wall(cx,j>0?height-.034:0,.022,dx,.034,edge)
    }
    m.box(cx,height*.5-.016,.008,dx,.032,.033,edge)
  })
}

function windowBay(m:Model,turn:number){
  m.wall(0,0,-inset-.084,w,h,0x232d32)
  m.wall(0,0,-inset,w,y1,0x32414e,Skin.glass,3,1,.722)
  m.wall(0,y2,-inset,w,h-y2,0x293745,Skin.glass,3,1,.698)
  for(const s of sides){
    m.wall(s*1.5*dx,y1,-inset,dx,y2-y1,glass,Skin.glass,1,1,.715)
    sash(m,s,turn)
    m.detail(()=>{
      m.box(s*dx,0,-inset+.01,.037,h,.047,steel)
      m.box(s*(w/2-.023),0,-inset+.018,.051,h,.067,steel)
    })
  }
  m.detail(()=>{
    for(const y of [0,y1-.013,y2-.014,h-.041])
      m.box(0,y,-inset+.019,w,y===0||y===h-.041?.042:.029,.054,steel)
  })
}

function section(m:Model,turn:number){
  const d=bottom-ledge
  m.box(0,ledge,-.17,2*half,d,.34,stone,Skin.washed,.692)
  m.box(0,top,-.17,2*half,12.471-top,.34,stone,Skin.washed,.641)
  for(const s of sides)m.box(s*(half/2+w/4),bottom,-.17,half-w/2,h,.34,stone,Skin.render)
  m.at(0,bottom,0,0,()=>windowBay(m,turn))
  m.box(0,bottom-.058,-.049,w+.088,.068,.272,cement)
  m.detail(()=>{
    m.box(0,top-.019,-.109,w,.039,.198,reveal)
    m.box(0,bottom-.031,.028,w+.121,.023,.163,limestone)
    m.box(0,bottom-.071,.081,w+.073,.017,.026,reveal)
    for(const s of sides)m.wall(s*(w*.5+.024),bottom-.042,.012,.041,h+.058,0xad9a81)
  })
}

/** Carry the sill and lintel right round the drum. A smaller dark inner
 * cylinder closes the gaps behind open windows without filling the recesses. */
export function drumWindows(m:Model){
  m.column(0,ledge-.077,0,r-.316,3.928,0x494139,lobes)
  m.column(0,ledge+.007,0,r+.011,.344,0x625950,lobes)
  for(let i=0;i<lobes;i++)m.at(0,0,0,i*angle,()=>{
    // The south light is ajar in the long-lens view facing the entrance.
    m.at(0,0,wall,0,()=>section(m,i===0?.653:0))
  })
}
