import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { canted, cement, highlight, limestone } from './heritage.ts'
import { moulding, panel as relief } from './stoneRelief.ts'
import { TAU, type V2, type V3 } from './math.ts'
import { gymDoor, gymWall, gymSection } from './gymPlan.ts'
import { gymEntrance, parapet } from './gymJoinery.ts'

const granite=0xb4ab9c,panel=0x9b8e7b,lip=0xcec1a9
const {north,south,bridge,halfWidth:b,end}=gymWall

// The railing continues along the garden side of the open lightwell.
// A single crossed panel carries each length, with carved corner posts.
function rail(m:Model,n:number){
  m.box(0,-.024,0,n,.343,.172,granite,Skin.granite)
  m.box(0,.313,0,n,.057,.183,lip,Skin.granite)
  m.box(0,.687,0,n,.107,.164,granite,Skin.granite)
  for(const a of sides){
    const q:V2[]=[[a*.106,.36],[a*.154,.36],[-a*.104,.704],[-a*.154,.704]]
    relief(m,q,0,.061,granite,panel)
    m.at(0,0,0,Math.PI,()=>relief(m,q,0,.061,granite,panel))
    m.box(a*.154,.359,0,.063,.348,.133,lip,Skin.granite)
    m.box(a*(n*.5-.247),.359,0,.184,.338,.135,granite,Skin.granite)
    for(const y of [.356,.655]){
      m.box(.187*a,y,0,.097,.046,.141,granite)
      m.box(a*(n*.5-.308),y,0,.157,.044,.143,panel)
    }
  }
  m.detail(()=>{
    for(const s of sides)m.at(0,0,0,s===1?0:Math.PI,()=>{
      m.wall(0,.024,.087,n-.344,.255,panel,Skin.granite)
      for(const t of sides){
        m.wall(.15*t,.377,.081,.024,.296,granite)
        m.wall(.144*t,.361,.077,.047,.321,panel)
        m.wall((.5*n-.153)*t,.048,.092,.057,.246,lip)
      }
      m.wall(0,.047,.093,n-.431,.229,0xa69a89,Skin.granite)
    })
  })
}

// Three staggered courses of curled clouds are wrapped on the same
// cylinder. The outside edge of each curl sits above its dark channel.
function curls(m:Model) {
  const rad=.112
  const wrap=([u,y,d]:V3):V3=>[Math.sin(u/rad)*(d+rad),y,Math.cos(u/rad)*(d+rad)]
  for(let k=0;k<3;k++)for(let i=0;i<5;i++){
    const u=(i+.438*(k%2))*rad*TAU/5,v=.892+.128*k,s=k%2?-1:1
    const path:V2[]=[[u-s*.092,v+.021],[u-s*.061,v+.048]]
    for(let j=0;j<=21;j++){
      const a=1.867-.369*j,r=.056-.00204*j
      path.push([u+s*r*Math.cos(a),v+r*Math.sin(a)])
    }
    moulding(m,path,-.001,.018,.009,0x786d5a,panel,wrap)
    moulding(m,path,.006,.012,.012,0xc1b294,granite,wrap)
  }
}

function post(m:Model){
  canted(m,-.067,.276,.28,.839,.047,granite,Skin.granite)
  canted(m,.766,.279,.279,.066,.049,granite,Skin.granite,.022,.054)
  m.column(0,.824,0,.113,.395,panel,24,.111,Skin.granite)
  m.detail(()=>{
    for(let i=0;i<4;i++)m.at(0,0,0,i*TAU/4,()=>{
      const path:V2[]=[[-.086,.022],[.086,.022],[.086,.676],[.048,.725],[-.048,.725],[-.086,.676]]
      relief(m,path,.135,.144,panel,limestone)
      moulding(m,[...path,path[0]],.14,.013,.008,lip,panel)
    })
    curls(m)
    for(const y of [.827,1.208])m.column(0,y,0,.119,.024,granite,16,.116)
  })
}

export function gymBridge(m:Model,s:number){
  const u=s>0?north:south,d=bridge-u,rise=s>0?0:gymDoor.step
  m.at(s*u,0,0,s*Math.PI*.5,()=>{
    m.at(0,rise,0,0,()=>gymEntrance(m,end*2,s<0?'south':'north'))
    parapet(m,0,gymSection.deck-.087,.341,end*2+.264,gymDoor.pitch)
    m.box(0,gymSection.deck-.23,.09,2*end+.118,.231,.664,0x938974)
    m.box(0,-.442,d*.5,2*b+.271,.444,d+.067,cement,Skin.paving)
    if(rise){
      m.box(0,-.019,.388,3.964,.019+rise*.5,.815,limestone,Skin.granite)
      m.box(0,rise*.5,.221,3.964,.5*rise,.475,highlight,Skin.granite)
    }
    for(const k of sides){
      m.at(k*b,0,(d+.623)*.5,Math.PI*.5,()=>rail(m,d-.623))
      m.at(k*b,0,.623,0,()=>post(m))
      m.at(k*b,0,d,0,()=>post(m))
      m.at(k*(end+b)/2,0,d,0,()=>rail(m,end-b))
      const x=k*(end+b)*.5,w=end-b
      m.box(x,-2.564,d+.196,w,2.566,.532,granite,Skin.render)
      m.box(x,-.096,d+.051,w,.097,.452,limestone)
      // Expose the two sunken wells on either side of the short bridge.
      m.slab(x,-1.083,d/2,w+.185,d+.025,0x756954,Skin.paving)
      m.box(x,-2.169,.109,w,1.173,.228,0x8e826b,Skin.render)
      m.box(x,-1.011,.151,w,.094,.344,cement)
      m.wall(x,-.923,.064,2.433,.711,0x403b36,Skin.grille,19,1)
    }
  })
}
