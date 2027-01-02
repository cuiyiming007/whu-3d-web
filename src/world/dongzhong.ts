import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import { projection, radius, roundHouses } from './dongzhongPlan.ts'
import { sides } from './details.ts'

// The north wall of the last long block at 珞南二门. The masonry of
// the four rounded stairwells is on the main footprint, so at ground
// level the circular ends do not float over the path.
const warm=0xddd4c6,metal=0x8e887e,dark=0x5a5d56,stone=0xa59a88
export function roundWall(m:Model,b:Block,w:number){
  const {low,y,h,pitch}=b
  m.wall(0,low-1.473,0,w,y-low+1.473,stone,Skin.washed)
  m.wall(0,y,0,w,h+.51-y,warm,Skin.washed)
  m.detail(()=>{
    for(let i=0;i<b.floors;i++)m.wall(0,y+i*pitch+.244,.017,w,.046,0x938d80)
  })
}

function eave(m:Model,x:number,y:number,z:number,r:number,depth:number,n:number){
  m.column(x,y,z,r,depth,0xc7b9aa,n)
  // The exposed ring is also visible from below.
  m.cap(Array.from({length:n},(_,i)=>{
    const a=(.5-i)*2*Math.PI/n
    return [x+r*Math.sin(a),y,z+r*Math.cos(a)]
  }),0xa19b8d)
}

function spine(m:Model,b:Block){
  const z=projection+radius
  // A single pale strip of open blocks follows the full height of
  // each curved wall. Recess the dark backing behind the little webs.
  m.wall(0,b.y+.202,z+.019,.594,b.h-b.y-.181,dark,Skin.screen,1,16)
  m.detail(()=>{
    for(const k of sides)m.box(.288*k,b.y+.157,z+.044,.069,b.h-b.y-.16,.128,0xe5dfd0)
    const dy=(b.h-b.y-.173)/63
    for(let i=0;i<63;i++){
      const y=b.y+.173+i*dy
      m.wall(0,y,z+.069,.516,.051,0xf3eadb)
      m.wall(i%2?.074:-.074,y,z+.067,.052,dy,0xf3eadb)
      m.wall(i%2?-.134:.134,y+dy*.48,z+.068,.246,.046,0xd8cfbd)
    }
  })
  eave(m,0,b.h-.038,projection,radius+.456,.636,28)
  m.column(0,b.h+.593,projection,radius+.38,.053,0xa59a8d,28)
}

// The middle balconies sit lower than the narrow open shelves beside
// them. Alternate a few infill types but keep the structural lines level.
function ledges(m:Model,b:Block,k:number,index:number){
  const {pitch:p,y,h}=b
  const bay=2.85,offset=3.178*k
  const trim=.59
  const {axis,side,centres}=roundHouses[b.id]
  // The uphill pavement partly buries the ground floor, particularly at
  // the west end of the southern block. Keep the tops aligned and raise
  // only the affected sills and window grilles.
  const at=(u:number)=>b.relief.meshHeight(...axis.world(centres[index]+k*u,side+.08))
  const lift=Math.max(0,Math.max(at(2.02),at(4.71),at(6.9))+.288-y-.711)
  m.box(offset,h-.027,.637,bay+.19,.594,1.437,0xc7b8a9)
  eave(m,k*4.446,h-.044,.736,trim,.628,12)
  for(let i=0;i<b.floors;i++){
    const bottom=y+i*p
    const h1=p-.223
    const rise=i?0:lift
    m.wall(k*5.877,bottom+.711+rise,.044,1.596,1.754-rise,0x4d5c60,Skin.glass,2,1,.879)
    m.wall(k*5.877,bottom+1.933,.059,1.578,.058,dark)
    if(!i){
      m.wall(offset,bottom+.731+lift,.036,1.86,1.618-lift,0x435357,Skin.glass,3,1)
      m.box(offset,bottom+2.386,.27,2.261,.097,.568,0x92897a)
      for(let j=-6;j<=6;j++)m.wall(offset+j*.143,bottom+.702+lift,.111,.035,1.691-lift,0x535958)
      continue
    }
    m.box(offset,bottom+.016,.619,bay+.08,.152,1.362,metal)
    const plain=(i+index+k)%4
    m.platform(offset,bottom+.168,.624,bay,.772,1.262,plain?0xe2dbcc:0xa29986,Skin.panel,dark,Skin.plain)
    m.wall(offset,bottom+.94,1.245,bay,h1-.772,plain?0x6b7d7a:0x48565a,Skin.glass,4,1)
    m.wall(offset,bottom+2.344,1.259,bay,.056,plain?metal:dark)
    for(const s of sides)m.at(offset+s*bay/2,0,.618,s*Math.PI/2,()=>
      m.wall(0,bottom+.94,0,1.254,h1-.772,0x5a696c,Skin.glass,2,1))
    m.detail(()=>{
      m.box(k*5.908,bottom+.176,.254,1.973,.099,.603,dark)
      if((i+index+(k+1)*.5)%3){
        m.box(k*5.994,bottom+.309,.304,.913,.647,.435,metal)
        m.wall(k*5.994,bottom+.321,.529,.897,.622,0xceccbd,Skin.compressor,1,1)
      }
      // Steel side braces carry the cantilevered window boxes.
      if(i>1)for(const s of sides){
        const x=offset+s*1.138
        m.beam([x,bottom-.761,.045],[x,bottom+.047,1.18],.042,0x665948,5)
      }
      if(i===1)for(let j=-7;j<=7;j++)m.wall(offset+j*.18,bottom+.188,1.31,.02,p-.248,0x605851)
    })
  }
  m.detail(()=>m.column(k*4.979,y-.84,.142,.074,h-y+.854,0x877d70,7))
}

export function roundDetails(m:Model,b:Block){
  const {y,h,pitch:p}=b
  const {axis,centres,half,side}=roundHouses[b.id]
  m.at(axis.x,0,axis.z,axis.yaw,()=>{
    for(const k of sides){
      m.at(half*k,0,0,k*Math.PI/2,()=>{
        m.box(0,y+2*p+.047,.082,side*2,.214,.185,0x707174)
        m.box(0,h-.012,.209,side*2+.473,.541,.568,0xc0b2a2)
      })
      m.box(0,h-.024,side*k,2*half+.578,.566,.67,0xbeb0a0)
    }
    for(const [i,x] of centres.entries()){
      m.at(x,0,side,0,()=>{
        spine(m,b)
        for(const k of sides)ledges(m,b,k,i)
      })
      m.at(x,0,-side,Math.PI,()=>{
        for(const k of sides){
          m.wall(k*5.794,y,.02,2.634,p*b.floors,0xdacfc2,Skin.facade,1,b.floors)
          m.wall(k*2.138,y,.02,4.117,p*b.floors,0xded4c4,Skin.loggia,1,b.floors)
          m.detail(()=>{
            for(let j=1;j<b.floors;j++)m.box(k*2.123,y+j*p,.234,4.247,.122,.527,0xaca091)
          })
        }
      })
    }
  })
}
