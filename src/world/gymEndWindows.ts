import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { cornerLights } from './gymClerestory.ts'
import { endBays, endPiers, gymSection } from './gymPlan.ts'

const {half,span,deck}=gymSection
const depth=1.307,head=5.383,sill=3.606,height=head-sill
const mahogany=0x6a332c,bead=0x884a3a,recess=0x432523
const plaster=0xb1a088

/** In the main hall there are five full-height windows toward the field
 * and three toward the bridge. Paired key-pattern lights turn the corner
 * above a high sill. The openings and lintels use the same column grid. */
export function upperHall(m:Model) {
  const bottom=deck-.121,top=6.328,side=-endPiers[0],pitch=gymSection.bay
  const core=-depth/2,run=half-depth
  const border=(width:number)=>{
    m.box(0,head,core,width*2,top-head,depth,plaster,Skin.render,.838)
    m.box(0,bottom,core,width*2,sill-bottom,depth,plaster,Skin.render,.838)
  }
  m.box(0,bottom,0,2*run,top-bottom,2*(span-depth),plaster,Skin.render,.838)
  for(const s of sides){
    m.at(s*half,0,0,s*Math.PI*.5,()=>{
      for(const a of sides)m.box(a*(span+side)/2,bottom,core,span-side,top-bottom,depth,plaster,Skin.render,.838)
      border(side)
      for(const bay of endBays)m.at(bay.centre,sill,0,0,()=>{
        if(bay.corner)return shortWindow(m,bay.opening,bay.span/2,bay.span/2)
        const swing=s>0?(bay.middle?1.038:.883):bay.middle?.518:bay.centre>0?1.036:0
        endWindow(m,bay.span,bay.opening,swing)
      })
    })
    m.at(0,0,s*span,s<0?Math.PI:0,()=>{
      border(run)
      for(let i=-3;i<=3;i++)m.at(i*pitch,sill,0,0,()=>{
        const outer=run-3*pitch
        if(Math.abs(i)===3)return shortWindow(m,2.665,i<0?outer:pitch/2,i>0?outer:pitch/2)
        // Windows above the main arcade open out toward the field.
        // Toward Guiyuan Road both inner leaves are closed.
        endWindow(m,pitch,3.795,s>0?0:[.881,1.129,1.06,.739,1.027][i+2])
      })
    })
  }
}

function shortWindow(m:Model,w:number,left:number,right:number){
  const h=.689,low=height-h,seat=-.381
  m.box((right-left)*.5,0,-depth/2,left+right,low,depth,plaster,Skin.render,.817)
  for(const u of sides){
    const margin=(u>0?right:left)-w/2
    m.box(u*(w+margin)*.5,low,-depth/2,margin,h,depth,plaster,Skin.render,.817)
    m.box(u*(w*.5-.006),low,seat*.5,.018,h,-seat,0x817261,Skin.render)
  }
  m.box(0,low,(seat-depth)/2,w,h,depth+seat,recess)
  m.box(0,low-.032,.5*seat,w,.046,.082-seat,0x978875,Skin.washed)
  m.box(0,height-.045,seat*.49,w,.046,-seat,0x4f4236)
  m.at(0,low,seat+.007,0,()=>cornerLights(m,w,h))
}

function casement(m:Model,w:number,h:number) {
  const a=w-.126,b=h-.157
  m.box(0,.007,0,w-.012,h-.014,.062,mahogany,Skin.render,.859)
  for(const s of sides){
    m.wall(0,.083,s*.037,a,b,0x5c6976,Skin.glass,1,4,.897)
    m.box(s*(w-.077)/2,.006,.004,.068,h-.011,.083,recess)
  }
  m.detail(()=>{
    // Each leaf has two narrow sidelights flanking one broad pane.
    for(const s of sides){
      m.box(s*.258*a,.077,0,.031,b+.012,.105,mahogany)
      m.wall(s*.258*a,.077,.055,.018,b+.012,bead)
      m.box(s*(w-.059)/2,.016,.038,.037,h-.031,.023,mahogany)
    }
    for(let i=1;i<4;i++)m.box(0,.063+i*b/4,0,a,.042,.111,mahogany)
    for(const j of [.061,h-.075])m.box(0,j,.031,w-.073,.029,.042,bead)
  })
}

function endWindow(m:Model,endBay:number,opening:number,angle:number) {
  const a=opening/2,w=opening/4,h=height-.092
  m.wall(0,0,.012-depth,opening+.026,height,0x30282a)
  m.box(0,-.073,-.444,opening+.215,.083,1.301,0xb8aa96,Skin.washed)
  m.box(0,height-.059,-.583,opening+.05,.06,1.425,recess)
  m.box(0,.008,.053,opening+.032,.046,.249,mahogany)
  for(const s of sides){
    m.box(s*(a+(endBay-opening)/4),0,-depth/2,(endBay-opening)/2,height,depth,plaster,Skin.render,.782)
    m.box(s*(a+.017),0,.054,.053,height,.192,recess)
    m.at(s*1.5*w,.036,.064,0,()=>casement(m,w,h))
    m.at(s*w,.036,.126,s*angle,()=>m.at(-s*w/2,0,0,0,()=>casement(m,w,h)))
    m.detail(()=>{
      for(const y of [.291,1.447])
        m.column(s*w,y,.15,.021,.102,0xb4925d,7)
      // A shallow lit reveal and the edge of the dark roof truss seen
      // through the central opening. No view into an unmodelled interior.
      m.box(s*(a-.011),.026,-.63,.036,h,1.324,0x76695a)
      if(angle)m.beam([0,height-.187,-1.15],[s*a,height-.611,-1.15],.064,0x46382d,5)
    })
  }
}
