import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { sides, stairs } from './details.ts'
import { doors } from './collegeSites.ts'
import type { Context } from './collegeParts.ts'
import { bs } from './banshanPlan.ts'
import { brick, stone, ochre, balcony, glazing, panelDoor, tallWindow, border, plaque, lowerLight, hallLight } from './banshanJoinery.ts'
import { wingRoof, linkRoof, chimney } from './banshanRoof.ts'

const plinth=0x826f58,eave=7.171
const bond=Skin.limeBrick

const returnWall=bs.front-bs.recess

/** The lower glazing and the balcony above share a surround. A central
 * brick pier divides the two doors at the back of each loggia. */
function passage(m:Model,s:number){
  const w=bs.inner-bs.mid,x=s*(bs.mid+w*.5)
  const d=returnWall-bs.back
  m.at(x,0,returnWall,0,()=>{
    m.box(0,-1.113,-d/2,w+.042,1.653,d+.123,plinth,Skin.granite)
    m.box(0,.511,-d/2,w,3.219,d,brick,bond)
    m.box(0,3.721,-(d+1.186)/2,w,3.521,d-1.186,shade(brick,.73),bond,.748)
    m.box(0,6.827,-.477,w,.312,1.411,brick,bond)
    m.box(0,6.805,-.567,w,.026,1.503,0xd9cfbf)
    m.at(0,0,-d/2,0,()=>linkRoof(m,w,d))
    m.at(0,0,-d-.027,Math.PI,()=>{
      for(const y of [1.337,4.712])m.at(0,y,0,0,()=>glazing(m,w*.672,2.088,8,5))
    })
    const cx=-s*.038,opening=3.234
    for(const t of sides){
      const to=cx+t*opening/2
      m.box((to+t*w/2)/2,3.756,-.598,Math.abs(to-t*w/2),3.079,1.193,brick,bond)
      m.at(cx+t*.612,3.741,-1.201,0,()=>panelDoor(m,.892,0,true))
    }
    m.at(cx,0,0,0,()=>{
      m.at(0,.563,.041,0,()=>border(m,opening,6.108,.104,false,.156))
      m.at(0,1.424,.009,0,()=>lowerLight(m,opening))
      m.box(0,1.302,.102,opening+.022,.15,.268,stone)
      m.box(0,3.528,.084,opening,.118,.241,ochre)
      for(const x of [-.863,.863]){
        m.column(x,6.755,-.577,.149,.056,0x796f60,14)
        m.column(x,6.734,-.577,.128,.026,0xe8d8b7,14)
      }
      balcony(m,opening)
    })
  })
}

function entrance(m:Model){
  const {width,front,rise,run,landing,glass}=doors.banshan
  const step=.087+rise,{reveal,porch,outer,tread,cheek}=bs
  m.box(0,-.421,landing/2,2*outer,step+.421,landing,0x9b8b78,Skin.granite)
  stairs(m,0,.087,front,width,rise,run,bs.count,false,-.057)
  // Narrow transom above the red paired doors, set behind the windowed porch.
  m.at(0,step,glass-.11,0,()=>panelDoor(m,1.272,0))
  m.box(0,step,glass*.366,1.554,2.798,.379,0x42312d)
  m.box(0,3.146,.897,1.36,.039,1.134,0xdbc8a6)
  m.box(0,3.18,porch/2,outer*2,.517,porch,brick,bond)
  for(const s of sides){
    const w=outer-reveal
    m.box(s*(outer-.112),step,.655,.224,3.161,1.311,brick,bond)
    m.at(s*outer,1.605,.701,s*Math.PI/2,()=>{
      border(m,.603,1.485,.07,true,.146)
      glazing(m,.603,1.485,2,5)
    })
    m.box(s*(outer+reveal)/2,step,porch-.121,w,3.061,.244,brick,bond)
    m.box(s*1.063,step,.749,.447,2.582,.711,0x9e8b73,Skin.render)
    const x=s*(tread+cheek/2)
    m.box(x,0,(landing+porch)/2,cheek,step+.212,landing-porch,stone,Skin.granite)
    const top=(t:number)=>step+.212-rise*t*t*(2.475-1.475*t)
    for(let j=0;j<7;j++){
      const a=landing+run*j/7,b=landing+run*(j+1)/7
      const y=top(j/7),v=top((j+1)/7)
      const l=x-cheek/2,r=x+cheek/2
      m.quad([l,v,b],[r,v,b],[r,y,a],[l,y,a],stone,Skin.granite,cheek,b-a)
      m.quad([r,0,b],[r,0,a],[r,y,a],[r,v,b],stone,Skin.granite,b-a,y)
      m.quad([l,0,a],[l,0,b],[l,v,b],[l,y,a],stone,Skin.granite,b-a,y)
    }
    m.wall(x,.034,front,cheek,top(1)-.034,stone,Skin.granite)
  }
  m.at(0,step,porch+.015,0,()=>border(m,2*reveal,2.548,.068,false,.193))
  plaque(m,porch)
  m.at(0,4.733,.013,0,()=>hallLight(m))
  m.box(2.179,.073,.283,.577,2.976,.148,0xb06133,Skin.render)
  m.box(2.179,3.037,.283,.416,.093,.148,0xb06133)
  m.label(2.179,1.51,.369,.424,2.264,[...'科技与产业学院'].join('\n'),'#311f19','transparent')
  m.label(2.179,2.76,.37,.422,.134,'武汉大学','#311f19','transparent')
}

function vent(m:Model){
  m.wall(0,.191,.084,.277,.164,0x645341)
  m.wall(0,.216,.089,.232,.118,0x251f18,Skin.louver,1,4)
  m.box(0,.332,.096,.251,.017,.043,0x6e5846)
}

/** North façade of the former staff quarters. The two end wings
 * have blank return walls facing the forecourt. The middle wing has
 * a full-height sash around each corner as well as the front light. */
export function banshan({m}:Context){
  for(const s of [-1,0,1]){
    const side=!!s,z=bs.front+(side?bs.advance:0),d=z-bs.back
    const w=side?bs.end-bs.inner:2*bs.mid,x=side?s*(bs.inner+w/2):0
    m.at(x,0,z,0,()=>{
      m.box(0,-1.186,-d/2,w+.154,1.713,d+.157,plinth,Skin.granite)
      m.box(0,.51,-d/2,w,eave-.51,d,brick,bond,.818)
      m.at(0,0,-d/2,0,()=>wingRoof(m,w,d))
      if(side){
        tallWindow(m,1.095,true)
        vent(m)
      }
      else entrance(m)
      m.at(0,0,-d,Math.PI,()=>tallWindow(m,1.136))
      for(const t of sides){
        if(!side)m.at(w/2*t,0,-1.352,t*Math.PI/2,()=>{
          tallWindow(m,1.004)
          vent(m)
        })
        else if(t===s)for(const u of [-2.036,-7.439])
          m.at(w/2*t,0,u,t*Math.PI/2,()=>tallWindow(m,.85))
      }
      if(side)chimney(m,-s*.778,-4.431,10.02,true)
      else for(const t of sides)chimney(m,t*2.397,-3.839,9.78,false)
    })
  }
  for(const s of sides)passage(m,s)
}
