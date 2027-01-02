import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { canopy, porchAxis, science } from './sciencePlan.ts'

const teal=0x30817e,iron=0x484e51
const span=canopy[1]-canopy[0]
const eave=3.241,outer=1.825,stone=0xbeaf98

// The soft corners of the brackets are cut back in three steps. There
// is air between the bottom of the fascia and the top of each beam.
function post(m:Model,x:number) {
  m.column(x,.052,porchAxis,.158,eave-.221,limestone,16,.129,Skin.render)
  m.column(x,.067,porchAxis,.179,.101,stone,16)
  m.detail(()=>{
    for(const s of sides){
      const step=(a:number,b:number,level:number,h:number)=>
        m.box(x+s*(a+b)*.5,level,porchAxis,b-a,h,.208,limestone,Skin.render)
      step(.072,.549,2.483,.067)
      step(.072,.419,2.417,.071)
      step(.071,.297,2.357,.09)
      step(.072,.209,2.328,.051)
    }
    m.box(x,eave-.321,porchAxis,.208,.15,.547,cement,Skin.render)
  })
}

function light(m:Model){
  const a=span*.5-.006,b=porchAxis-.066
  m.box(0,.054,0,span+.017,.158,2*b+.011,stone,Skin.render)
  for(const s of sides){
    const pane=(x:number,t:number):[number,number,number]=>[x,.223+.719*t,s*b*(1-t)]
    const p=pane(-s*a,0),q=pane(s*a,0),r=pane(s*a,1),t=pane(-s*a,1)
    m.quad(p,q,r,t,0x66777b,Skin.skylight,6,1)
    m.tri([s*a,.207,-s*b],[s*a,.207,s*b],[s*a,.937,0],cement)
    m.box(0,.206,b*s,span,.075,.068,iron)
    m.box(0,.569,porchAxis*s,span,.028,.034,iron)
    m.box(0,.661,porchAxis*s,span,.031,.043,0x8a4741)
    m.detail(()=>{
      line(21,span-.171,x=>m.box(x,.181,porchAxis*s,.023,.492,.028,iron))
      line(7,2*a,x=>{
        m.beam(pane(x,0),pane(x,1),.026,limestone,4)
        m.beam([x,.323,b*s],pane(x,.548),.018,iron,4)
      })
      // The short end rail protects the glass on the pedestrian side.
      m.box(s*span/2,.663,0,.041,.032,2*porchAxis,iron)
      line(16,2*b,z=>m.box(s*span/2,.18,z,.029,.497,.026,iron))
    })
  }
  m.box(0,.911,0,span+.08,.078,.125,cement)
}

/** A glazed inner bay and a clear cross passage between the second
 * and third pairs of columns. Use the same column axes as the walk. */
export function sciencePorch(m:Model,s:number){
  const {turret,round,first}=science
  const start=turret+round-.554,end=first+.366,mid=(start+end)/2,w=end-start
  for(const t of sides)m.at(s*mid,0,0,t>0?0:Math.PI,()=>{
    const u=s*t
    const a=u*(canopy[0]-mid),b=u*(canopy[2]-mid)
    m.at(0,eave,0,0,()=>{
      tiledSlope(m,(v,x)=>[w*x/2,.549*v+.364*v*v,outer*(1-v)],
        [0,.172,.44,.711,1],teal,12,0xbda888,false,'carved',true)
    })
    m.box(0,eave-.341,outer-.111,w,.233,.164,limestone,Skin.render)
    m.box((a+b)*.5,2.538,porchAxis,Math.abs(b-a)+.714,.219,.221,limestone,Skin.render)
    m.box(0,2.893,porchAxis,w,.19,.203,cement,Skin.render)
    m.box(0,3.062,outer/2,w,.086,outer,0xad9e86,Skin.render)
    for(const x of canopy)post(m,u*(x-mid))
    m.detail(()=>{
      for(const x of [a,(a+b)/2,b])m.box(x,2.884,.623,.223,.182,1.363,stone,Skin.render)
      m.box(0,2.979,outer-.068,w+.014,.031,.101,weathered)
    })
  })
  m.box(s*mid,eave+.911,0,w,.147,.229,cement)
  m.at(s*(canopy[0]+canopy[1])/2,0,0,0,()=>light(m))
}
