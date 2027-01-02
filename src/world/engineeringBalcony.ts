import { Model, Skin, unit } from './mesh.ts'
import { TAU, type V2, type V3 } from './math.ts'
import { facade, line, sides } from './details.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { reliefStroke } from './reliefStroke.ts'
import { moulding, panel } from './stoneRelief.ts'

const stone=0xd1c7b4,light=0xe1d8c5,edge=0xb5a895

// Lay out the alternating handed scrolls on the unrolled column. Each
// has a rounded centre and widens where the tail meets the next cloud.
// A shared crest normal keeps the moulding round in raking light.
const curl:V2[]=[
  [-TAU*.126/12,-.019],[-.049,-.015],[-.038,.001],[-.033,.018],[-.022,.031],
  [-.006,.036],[.012,.033],[.027,.023],[.036,.007],[.035,-.012],
  [.024,-.027],[.008,-.033],[-.006,-.029],[-.016,-.019],[-.018,-.005],
  [-.011,.006],[.001,.009],[.01,.004],[.01,-.005],[.005,-.011],
]
const cloud:V2[]=[
  [-.068,-.028],[-.042,-.037],[-.015,-.049],[.02,-.052],[.046,-.033],
  [.064,-.014],[.058,.014],[.043,.033],[.011,.049],[-.025,.046],
  [-.051,.03],[-.067,.006],
]
const section=reliefStroke(curl,i=>i<4?.019:i<11?.0155:i<16?.0128:.0115)
function cloudCap(m:Model){
  const count=6,rows=5
  for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
    const phase=TAU*(j+.41*(i%2))/count
    const centre=1.081+.1014*(i+.5)
    const dir=(i+j)%2?-1:1,vertical=i%2?-1:1
    const face=(a:number,b:number,c:number)=>dir===vertical?m.face(a,b,c):m.face(a,c,b)
    const first=m.index()
    m.vertex([Math.sin(phase)*.135,centre,Math.cos(phase)*.135],
      [Math.sin(phase),0,Math.cos(phase)],0xc1b19b,Skin.carving)
    for(let k=0;k<cloud.length;k++){
      const [x,y]=cloud[k]
      for(const rim of [false,true]){
        const d=rim?1:.839,a=phase+dir*x*d/.126
        const c=Math.cos(a),s=Math.sin(a),r=rim?.124:.133
        const h=rim?.639:.973,u=dir*x*(rim?12.086:3.318),v=vertical*y*(rim?14.98:3.922)
        m.vertex([s*r,centre+vertical*y*d,c*r],unit(h*s+u*c,v,h*c-u*s),rim?0x8b7c68:0xc3b49e,Skin.carving)
      }
      const a=first+1+2*k,b=first+1+2*((k+1)%cloud.length)
      face(first,a,b)
      face(a,a+1,b)
      face(b,a+1,b+1)
    }
    for(let k=0;k<curl.length;k++){
      const [x,y]=curl[k],{u,v,left,right}=section[k]
      const end=k===curl.length-1
      const ridge=end?.133:k===0?.142:.145+(k>14?.005:0)
      const start=m.index()
      for(let t=-1;t<=1;t++){
        const q=t<0?left:t>0?-right:0
        const a=phase+dir*(x+u*q)/.126
        const c=Math.cos(a),s=Math.sin(a),r=t?.129:ridge
        const d=dir*(t<0?.867:t>0?-.867:0),h=t?.498:1
        const p:V3=[s*r,centre+vertical*(y+v*q),c*r]
        m.vertex(p,[h*s+d*u*c,dir*vertical*d*v,h*c-d*u*s],t?0x9f937f:0xcabda7,Skin.carving)
      }
      if(k)for(const v of [start,start+1]){
        face(v-3,v-2,v)
        face(v,v-2,v+1)
      }
    }
  }
  m.column(0,1.58,0,.13,.017,limestone,20,.119)
}

export function engineeringPost(m:Model,carved:boolean){
  m.box(0,-.018,0,.292,1.117,.291,stone,Skin.render)
  if(carved)m.column(0,1.08,0,.126,.514,0xafa18d,22,.126,Skin.carving)
  else m.column(0,1.083,0,.13,.469,cement,14,.124,Skin.carving)
  m.detail(()=>{
    facade(m,.292,.291,()=>{
      m.wall(0,.037,.009,.166,.939,edge)
      m.wall(0,.078,.015,.128,.869,light)
      const cap:V2[]=[[-.079,.934],[-.079,.988],[-.056,.991],[-.023,1.028],[.024,1.028],[.047,.994],[.082,.99],[.082,.935]]
      panel(m,cap,.008,.021,light,cement)
      moulding(m,[[-.108,1.019],[-.071,1.023],[-.043,1.066],[.042,1.066],[.071,1.022],[.108,1.015]],.013,.022,.011)
    })
    if(carved)cloudCap(m)
  })
}

// A carved cantilever has a short stepped nose, a scooped underside
// and two small scrolls near the wall. Keep the shadow under the slab open.
function bracket(m:Model,d:number){
  const outline:V2[]=[[-.036,-.204],[d+.096,-.204],[d+.096,-.289],[d+.028,-.289],
    [d+.028,-.367],[d-.092,-.367],[d-.117,-.331],[d-.19,-.331],[d-.266,-.377],
    [d*.607,-.392],[d*.518,-.428],[d*.426,-.491],[d*.381,-.538],[d*.338,-.538],
    [d*.319,-.582],[.029,-.582],[.029,-.543],[-.017,-.543]]
  // x is the distance out from the wall in this profile.
  for(const s of sides){
    const place=([u,v,w]:V3):V3=>[-s*w,v,u]
    const points=outline.map(([u,v]):V2=>[u,v])
    if(s<0)points.reverse()
    if(s>0)panel(m,points,-.157,.157,cement,weathered,place)
    else panel(m,points,.154,.158,stone,cement,place)
    m.detail(()=>{
      const path:V2[]=[[.024,-.297],[.117,-.297],[.117,-.394],[.209,-.394],[.209,-.344],[.15,-.344],
        [.15,-.27],[.276,-.27],[.276,-.451],[.096,-.451],[.096,-.414],[.036,-.414]]
      moulding(m,path,.163,.023,.021,light,edge,place)
      moulding(m,[[.286,-.292],[.37,-.292],[.37,-.347],[.481,-.347],[.481,-.264],
        [.425,-.264],[.425,-.291]],.163,.021,.023,light,edge,place)
      moulding(m,[[.452,-.491],[.527,-.409],[.655,-.341],[d-.291,-.286],[d-.126,-.281]],
        .164,.027,.021,light,edge,place)
    })
  }
  m.detail(()=>{
    m.box(0,-.579,.214,.348,.059,.371,stone)
    line(3,.219,x=>{
      m.box(x,-.369,d-.009,.082,.162,.192,stone)
      m.box(x,-.344,d+.101,.098,.041,.065,highlight)
      m.box(x,-.59,.347,.08,.131,.329,edge)
    })
  })
}

function apron(m:Model,w:number){
  m.box(0,.012,0,w,.359,.176,limestone,Skin.render)
  m.box(0,.771,0,w,.097,.138,light)
  m.detail(()=>{
    const q=w/2-.094
    m.wall(0,.067,.093,w-.137,.253,edge)
    panel(m,[[-q,.129],[-q+.069,.129],[-q+.069,.086],[q-.069,.086],[q-.069,.132],[q,.132],
      [q,.257],[q-.062,.257],[q-.062,.301],[-q+.062,.301],[-q+.062,.253],[-q,.253]],.094,.1,light,cement)
    // Four wedges surround the small open lozenge below the handrail.
    for(const k of sides){
      for(const s of sides) {
        m.beam([0,.568+k*.143,.006],[s*.144,.568,.006],.052,light,4)
        m.beam([s*.172,.565,.012],[s*.172,.568+k*.195,.012],.038,stone,4)
      }
      m.box(0,.544+k*.184,0,.384,.056,.142,limestone)
      for(const z of sides){
        const pts:V2[]=[[.178,.761],[.299,.759],[.336,.719],[.333,.66],[.291,.625],[.249,.641],[.258,.685],[.277,.687]]
        moulding(m,pts.map(([x,y])=>[k*x,y]),z*.059,.032,z*.021,light,cement)
      }
      m.box(k*.246,.65,0,.142,.125,.121,stone)
    }
  })
}

export function engineeringBalcony(m:Model,w:number,y:number,d=1.254){
  m.box(0,y-.207,d/2,w+.423,.212,d+.367,stone,Skin.render)
  m.box(0,y-.226,d/2,w+.347,.066,d+.298,edge)
  m.at(0,y,d,0,()=>apron(m,w-.146))
  for(const s of sides){
    m.at(s*w/2,y,0,0,()=>{
      m.at(0,0,d,0,()=>engineeringPost(m,true))
      m.at(0,0,.139,0,()=>engineeringPost(m,false))
      m.at(0,0,(d+.139)/2,s*Math.PI/2,()=>apron(m,d-.263))
      bracket(m,d)
    })
  }
}
