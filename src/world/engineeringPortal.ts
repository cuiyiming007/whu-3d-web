import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone, reveal, weathered } from './heritage.ts'
import { engineering } from './engineeringPlan.ts'
import { engineeringTablet } from './engineeringTablet.ts'
import { transom } from './engineeringTransom.ts'

const {deck,plaque,plaqueH}=engineering
const stone=0xc6b7a1,wood=0x783132,metal=0x384147
const underside=plaque-plaqueH/2-.068

function jamb(m:Model){
  const y=underside-.401
  m.column(0,deck,0,.183,y-deck,stone,16,.159,Skin.render)
  m.column(0,y,0,.174,.337,limestone,16,.237)
  m.box(0,underside-.107,0,.54,.107,.481,limestone,Skin.carving)
  m.detail(()=>{
    m.box(0,deck,0,.463,.328,.44,stone,Skin.render)
    m.box(0,deck+.323,0,.492,.067,.478,cement)
    m.column(0,deck+.39,0,.221,.061,limestone,16,.183)
    for(const [k,r,h] of [[-.056,.181,.038],[-.012,.192,.04],[.043,.197,.039],[.085,.198,.04],
      [.212,.231,.032],[.249,.244,.039]])m.column(0,y+k,0,r,h,limestone,16,r+.009)
    for(let i=-2;i<=2;i++){
      const angle=i*Math.PI/5
      m.at(.211*Math.sin(angle),y+.176,.211*Math.cos(angle),angle,()=>{
        m.ellipsoid(0,0,.017,.029,.041,.028,highlight,7,4)
        m.ellipsoid(.044,0,.011,.016,.036,.016,weathered,6,3)
      })
    }
    m.box(0,underside-.081,.018,.579,.044,.53,highlight)
  })
}

function redDoors(m:Model,w:number,h:number) {
  const step=w/4
  for(let i=0;i<4;i++){
    const x=step*(i-1.5),s=i%2===0?1:-1
    m.box(x,0,0,step-.011,h,.082,wood,Skin.lacquer)
    m.wall(x,.529,.053,step-.149,h-.635,0x47505a,Skin.glass,3,4)
    m.detail(()=>{
      const pane=step-.149
      m.wall(x,.061,.05,pane,.406,0x562422)
      for(const k of sides){
        m.box(x+k*(step/2-.064),.046,.063,.04,h-.091,.032,wood)
        m.box(x+k*pane/6,.535,.061,.019,h-.625,.026,wood)
        m.box(x+k*pane*.36,.071,.064,.024,.369,.021,wood)
      }
      for(const f of [.069,.439,.501,h-.098])m.box(x,f,.06,pane,.037,.034,wood)
      for(let k=1;k<4;k++)m.box(x,.53+k*(h-.635)/4-.02,.062,pane,.035,.033,wood)
      m.box(x,.98,.073,pane,.047,.034,wood)
      for(const a of [.791,1.304])m.box(x+s*(step/2-.108),a,.088,.045,.038,.071,metal)
      m.box(x+s*(step/2-.108),.788,.116,.035,.557,.035,0x987a50)
    })
  }
}

/** Return the wall around the opening. The face glass is recessed
 * behind the masonry. Standing under the oriel reveals the soffit. */
export function engineeringPortal(m:Model,front:boolean,left:number,right:number,crown:number,wall:number) {
  const w=front?3.107:3.312,inset=.338
  const sill=front?deck:deck+.167
  const head=front?6.096:6.303
  const y=head+.217,top=underside-.275
  const a=w/2+.038,base=deck-.386
  m.wall((right+left)/2,underside,0,right-left,crown-underside,wall,Skin.washed)
  m.wall((left-a)/2,base,0,-a-left,underside-base,wall,Skin.washed)
  m.wall((right+a)/2,base,0,right-a,underside-base,wall,Skin.washed)
  m.wall(0,base,-inset-.12,2*a,underside-base,reveal)
  m.box(0,top,-.154,w+.176,underside-top,.553,limestone,Skin.render)
  for(const s of sides){
    m.box(s*a,deck,-.203,.087,underside-deck,.481,stone,Skin.render)
    m.at(s*(a+.24),0,-.007,0,()=>jamb(m))
    m.detail(()=>{
      const px=s*(a+.831),cap=underside-.091
      m.wall(px,deck+.027,.012,.761,cap-deck,cement,Skin.render)
      m.box(px,deck+.059,.022,.696,cap-deck-.068,.048,0xdaccb9,Skin.render)
      for(const k of sides){
        m.box(px+k*.308,deck+.096,.049,.031,cap-deck-.184,.042,limestone)
        m.box(px,cap-.054+k*.035,.042,.686,.024,.063,limestone)
      }
      for(const k of [0,.046,.079])m.box(s*(a-.033+k*.46),deck,-inset+k,.031,top-deck,.037,cement)
    })
  }
  if(!front){
    m.box(0,deck+.002,.562,w+.374,.084,.784,weathered,Skin.granite)
    m.box(0,deck+.083,.321,w+.242,.084,.455,cement,Skin.granite)
    m.box(0,deck,-.169,w+.13,.167,.611,limestone,Skin.granite)
  }
  m.at(0,sill,-inset-.002,0,()=>redDoors(m,w,head-sill))
  m.box(0,head,-.167,w+.071,y-head,.406,cement,Skin.carving)
  m.detail(()=>{
    // The frieze above the red doors is a second, much smaller meander.
    line(6,w*5/6,x=>{
      const a=w/12
      for(const s of sides){
        m.box(x+s*(a-.017),head+.063+s*.028,.048,.033,.115,.041,highlight)
        m.box(x+s*.048,head+.096+s*.061,.05,2*a-.076,.027,.039,highlight)
      }
    })
    m.box(0,top-.064,-.171,w,.072,.489,cement)
    m.box(0,top+.025,-.149,w+.071,.057,.433,limestone)
  })
  m.at(0,y,-inset,0,()=>transom(m,w,top-y))
  engineeringTablet(m,front)
}
