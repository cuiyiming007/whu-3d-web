import { Model, Skin, unit } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { science } from './sciencePlan.ts'

const r=science.round,n=14,delta=TAU/n,drum=r*Math.cos(delta/2)
const sash=0x722d28,iron=0x443735,lead=0x5a554c
const cornice=r+.418,lip=5.396,spring=lip+.916,crown=8.268,rim=cornice-.247

// The side stairs have low spherical caps, not the higher profile of the
// main dome. Stop each cap inside the wall of its wing. Above it sits a
// little gridded rooflight, with room along each side for the render.
function roof(m:Model) {
  m.column(0,lip,0,cornice,.597,0x8f867a,56,cornice,Skin.washed)
  m.column(0,lip-.011,0,cornice+.018,.067,0x695e50,56)
  // The bands step in, leaving a narrow shadow below each lip.
  for(let j=0;j<3;j++){
    const edge=cornice-.014-j*.081
    m.column(0,lip+.594+.107*j,0,edge-.039,.044,0x766b5d,56)
    m.column(0,lip+.633+.107*j,0,edge,.069,j===0?cement:0xc4b6a4,56,edge-.042,Skin.render)
  }
  m.detail(()=>{
    for(let j=-7;j<7;j++){
      const a=j*Math.PI/14
      const pt=(d:number,h:number):V3=>[d*Math.sin(a),h,d*Math.cos(a)]
      m.beam(pt(cornice+.003,lip+.011),pt(cornice+.003,lip+.61),.011,lead,4)
    }
  })
  const rise=crown-spring,radius=(rim*rim+rise*rise)/(2*rise)
  const p=(a:number,i:number):V3=>{
    const d=rim*(1-i/6)
    return [Math.sin(a)*d,crown-radius+Math.sqrt(radius*radius-d*d),Math.cos(a)*d]
  }
  const first=m.index()
  for(let i=0;i<=6;i++)for(let j=0;j<=28;j++){
    const a=(j-14)*Math.PI/26,q=p(a,i)
    const d=rim/Math.max(rim/3,Math.hypot(q[0],q[2]))
    m.vertex(q,unit(q[0],q[1]-crown+radius,q[2]),0xb9ae9b,Skin.domeRender,q[0]*d,q[2]*d)
    if(!i||!j)continue
    const k=first+i*29+j
    m.face(k-30,k-29,k)
    if(i<6)m.face(k-30,k,k-1)
  }
  // A two-by-three rooflight follows the dome. Lay the three courses
  // on the same sphere to keep the side silhouette round.
  const grid=(x:number,z:number):V3=>{
    const u=x*.759,v=.236+z*.706
    return [u,crown-radius+Math.sqrt(radius*radius-u*u-v*v)+.05,v]
  }
  for(let j=0;j<3;j++){
    for(const s of sides){
      const u=(s-1)*.5
      m.quad(grid(u,j+1),grid(u+1,j+1),grid(u+1,j),grid(u,j),0x798589,Skin.skylight)
      m.beam(grid(s,j),grid(s,j+1),.062,lead,5)
      m.beam(grid(u,j+1),grid(u+1,j+1),.043,lead,5)
    }
    m.beam(grid(0,j),grid(0,j+1),.036,lead,4)
  }
  m.beam(grid(-1,0),grid(1,0),.043,lead,5)
  m.detail(()=>{
    for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
      const a=i*Math.PI/8
      m.beam(p(a,j),p(a,j+1),.014,weathered,4)
    }
  })
}

// The masonry widens toward the ground. The tall steel lights are set
// well behind the piers. A slight rebate catches the light on each side.
function pier(m:Model) {
  const b=r+.335,t=r+.156,y=lip+.012
  const q=(s:number,k:number,d=0):V3=>[s*(.525-.032*k),k*y,b+(t-b)*k+d]
  m.quad(q(-1,0),q(1,0),q(1,1),q(-1,1),0xb4a797,Skin.washed,.973,1,.79)
  for(const s of sides){
    const z0=.404,z1=.329
    const a=q(s,0),u=q(s,0,-z0),v=q(s,1,-z1),w=q(s,1)
    m.quad(s>0?a:u,s>0?u:a,s>0?v:w,s>0?w:v,0x9e9684,Skin.washed,.343,1,.86)
    m.detail(()=>{
      const p=(k:number,d:number):V3=>{
        const [x,h,z]=q(s,k,-.083)
        return [x+s*d,h,z]
      }
      m.quad(p(0,0),p(0,.067),p(1,.067),p(1,0),cement,Skin.washed,.066,1)
      m.quad(p(0,.067),u,v,p(1,.067),0xb3a490,Skin.washed,.234,1,.755)
    })
  }
}

function windowSash(m:Model){
  m.wall(0,1.822,drum+.017,.726,3.597,0x4c4037)
  m.wall(0,1.867,drum+.039,.675,3.531,sash)
  for(const k of [0,1]){
    const y=1.955+1.722*k
    m.wall(0,y,drum+.061,.511,1.581,0x455c62,Skin.glass,2,2,.713)
    m.detail(()=>{
      m.box(0,y,drum+.085,.029,1.581,.039,iron)
      m.box(0,y+.786,drum+.088,.519,.035,.046,iron)
    })
  }
  m.detail(()=>{
    m.box(0,1.784,drum+.062,.735,.067,.147,cement)
    m.box(0,3.533,drum+.071,.679,.141,.085,sash)
    m.wall(0,3.574,drum+.118,.682,.027,iron)
    for(const s of sides)m.box(s*.304,1.872,drum+.053,.074,3.487,.112,sash)
  })
}

export function stairTurret(m:Model) {
  m.column(0,-.114,0,r,lip+.119,0xb4a696,n,r,Skin.washed)
  m.column(0,-.079,0,r+.011,1.623,0x948574,n,r+.011,Skin.washed)
  m.column(0,1.489,0,r+.067,.042,0x8e8372,n)
  m.column(0,1.531,0,r+.053,.022,limestone,n)
  roof(m)
  for(let j=-3;j<=3;j++)m.at(0,0,0,j*delta,()=>windowSash(m))
  for(let i=-4;i<=3;i++)m.at(0,0,0,(i+.5)*delta,()=>pier(m))
}
