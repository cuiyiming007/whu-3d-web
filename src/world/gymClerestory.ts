import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight } from './heritage.ts'
import { panel } from './stoneRelief.ts'
import { gymSection } from './gymPlan.ts'
import type { V2 } from './math.ts'

const {lantern}=gymSection
const wood=0x743f35,dark=0x492d29,edge=0x915247,stone=0xe0dacc

// In each group the central light is as wide as both sidelights. The
// upper transoms have two small squares at either edge. Further down,
// the lattice turns back around each corner, with a second pair of
// squares on the centre line of the broad pane.
function lattice(m:Model,w:number,h:number,upper=false) {
  const frame=upper?.072:.095,a=w*.5-frame,b=h*.5-frame
  const d=upper?Math.min(b,.172):Math.min(.15,b*.461),t=upper?.039:.044
  m.wall(0,-b,.014,2*a,2*b,0x5c6978,Skin.glass,1,1,.84)
  for(const s of sides){
    m.box(s*(a+frame*.5),-h/2,.041,frame,h,.064,wood)
    m.box(0,s*(b+frame*.5)-frame*.5,.041,2*a,frame,.064,wood)
  }
  m.detail(()=>{
    const x=a-.882*d,y=b-.882*d,inner=x-d
    for(const s of sides){
      m.wall(s*(a+.008),-b,.076,.019,2*b,edge)
      if(upper){
        m.box(s*x,-b,.034,t,2*b,.039,wood)
        m.box(s*(x+a)*.5,-t*.5,.034,a-x,t,.039,wood)
        continue
      }
      m.box(s*inner,-y,.035,t,2*y,.039,wood)
      m.box(0,s*y-t*.5,.035,2*x,t,.039,wood)
      for(const u of sides){
        const z=d*.49
        m.box(s*(inner+a)*.5,u*z-t*.5,.035,a-inner,t,.039,wood)
        m.box(s*x,u>0?z:-b,.035,t,b-z,.039,wood)
        if(w>1.8)m.box(s*d*.5,u>0?y:-b,.035,t,b-y,.039,wood)
      }
    }
  })
}

/** The smaller end bays above the entrance have two broad panes with
 * the same returning bars as the clerestory, set behind the piers. */
export function cornerLights(m:Model,w:number,h:number) {
  m.wall(0,0,.018,w,h,dark)
  for(const s of sides)m.at(s*w/4,h/2,.044,0,()=>lattice(m,w/2,h))
  m.box(0,0,.093,.047,h,.053,wood)
  m.box(0,.003,.05,w,.059,.126,0x61392d)
}

export function highWindows(m:Model,y:number,z:number,h:number,upper=false) {
  m.at(0,y,z,0,()=>{
    m.box(0,-.199,-.085,lantern*2,h+.303,.183,stone,Skin.washed)
    const pitch=2*lantern/5
    line(5,4*pitch,x=>{
      const w=4.244,k=w*.249,a=(w-k)*.5,H=upper?h-.384:h-.404
      m.at(x,upper?.154:.173,0,0,()=>{
        m.wall(0,-.033,.025,w+.086,H+.062,dark)
        m.box(0,-.079,.041,w+.16,.073,.17,highlight)
        m.at(0,H/2,.041,0,()=>lattice(m,w-2*k,H,upper))
        for(const s of sides)m.at(s*a,H/2,.041,0,()=>lattice(m,k,H,upper))
      })
    })
  })
}

/** The lower tier ends in a disc on a stepped return. Higher up a square
 * finial projects above the edge of the roof. Both face the short ends. */
export function clerestoryEnd(m:Model,s:number,z:number,bottom:number,upper:boolean) {
  m.at(s*lantern,0,z,s*Math.PI/2,()=>{
    const shape:V2[]=[
      [.376,bottom+.137],[.23,bottom+.137],[.23,bottom-.011],
      [-.101,bottom-.011],[-.101,bottom+.106],[-.193,bottom+.106],
      [-.193,bottom+.228],[-.29,bottom+.228],[-.29,.186],[-.213,.186],
      [-.213,.253],[-.169,.253],[-.169,.375],[.307,.375],[.307,.29],[.376,.29],
    ]
    const mirror=(path:V2[])=>path.map(([x,y]):V2=>[s*x,y])
    panel(m,mirror(shape),-.129,.137,stone,cement,undefined,Skin.washed,true)
    m.box(-s*.04,bottom+.208,.009,.536,.064,.341,highlight,Skin.washed)
    m.box(-s*.012,.173,.009,.532,.076,.338,highlight)
    if(upper){
      const slab:V2[]=[[-.217,.227],[-.217,.556],[-.141,.556],[-.141,.623],[-.06,.623],
        [-.06,.713],[.185,.713],[.185,.631],[.266,.631],[.266,.556],[.328,.556],[.328,.227]]
      panel(m,mirror(slab),-.153,.161,stone,cement,undefined,Skin.washed,true)
      m.detail(()=>{
        for(let i=1;i<slab.length-2;i++){
          const [x,y]=slab[i],[a,b]=slab[i+1]
          m.beam([s*x,y-.06,.17],[s*a,b-.06,.17],.017,cement,4)
        }
      })
    }else{
      const disc=(r:number,back:number,front:number,colour:number)=>{
        const loop=Array.from({length:24},(_,i):V2=>[
          s*.043+r*Math.cos(i*Math.PI/12),.488+r*Math.sin(i*Math.PI/12)])
        panel(m,loop,back,front,colour,cement,undefined,Skin.washed,true)
      }
      disc(.229,-.142,.157,stone)
      disc(.202,.154,.187,highlight)
      m.detail(()=>{
        disc(.18,.185,.203,stone)
        m.box(-s*.097,.273,.023,.292,.058,.349,cement)
      })
    }
  })
}
