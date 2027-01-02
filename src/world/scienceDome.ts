import { Model, Skin, unit } from './mesh.ts'
import { TAU, lerp, shade, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { drumWindows } from './scienceDrum.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { science } from './sciencePlan.ts'

const {dome}=science
const rim=0xd5c8b1,patina=0xaea38e,glass=0xacc6d3,lead=0x45413e,base=0x605950
const at=(a:number,r:number,h:number):V3=>[r*Math.sin(a),h,r*Math.cos(a)]

// Narrow lights on the flat terraces, distinct from the glazing set into
// the green tile above the four splayed window bays.
export function roofLight(m:Model,w:number,d:number,y:number,h:number,panes:number,clear=false) {
  const a=w/2,b=d/2
  const p=(x:number,t:number):V3=>[x,y+h*(1-t)+.131,(2*t-1)*b]
  m.box(0,y-.027,0,w+.088,.16,d+.11,lead)
  m.quad(p(-a,1),p(a,1),p(a,0),p(-a,0),clear?0x809fab:glass,Skin.skylight,panes,clear?2:1)
  m.wall(0,y+.12,-b,w,h+.012,base)
  for(const s of sides){
    m.tri(p(a*s,0),p(a*s,1),[a*s,y+.126,-b],lead)
    m.beam(p(a*s,1),p(a*s,0),.058,cement,4)
    m.beam(p(a,s<0?0:1),p(-a,s<0?0:1),.049,lead,4)
  }
  m.detail(()=>{
    line(panes+1,w-.057,x=>m.beam(p(x,0),p(x,1),.037,limestone,4))
    if(clear)m.beam(p(-a,.67),p(a,.67),.029,highlight,4)
  })
}

// Profile in a vertical plane of each of the 24 concrete buttresses.
// The toe stands vertically above the tar upstand. The thin coping turns
// down onto it from a small square head just under the cornice.
function buttress(m:Model) {
  const toe=11.373,r=9.865
  const pt=(j:number,s:number):V3=>{
    const t=j*Math.PI/12
    return [s*(.161+.031*Math.cos(t)),9.492+2.686*(1-Math.cos(t)),toe-(toe-r)*Math.sin(t)]
  }
  const back=([x,y]:V3):V3=>[x,y,9.376]
  m.box(0,8.737,10.387,.385,.762,1.972,0xb6a583,Skin.render,.578)
  m.box(0,8.754,10.455,.411,.299,1.914,base,Skin.render)
  for(let j=0;j<6;j++){
    const a=pt(j,-1),b=pt(j,1),c=pt(j+1,1),d=pt(j+1,-1)
    m.quad(a,b,c,d,rim,Skin.render,.36,.567)
    m.quad(back(a),a,d,back(d),0xb7a589)
    m.quad(b,back(b),back(c),c,0xb7a589)
  }
  m.box(0,12.145,9.685,.397,.287,.534,rim,Skin.render)
  m.detail(()=>{
    for(const s of sides){
      const edge=(k:number):V3=>{
        const [x,y,z]=pt(k,s)
        return [x+s*.011,y-.036,z-.025]
      }
      for(let i=0;i<6;i++)m.beam(edge(i),edge(i+1),.04,limestone,4)
    }
    m.box(0,11.963,9.892,.174,.197,.165,highlight)
    m.wall(0,12.015,9.983,.1,.099,patina)
  })
}

function drum(m:Model){
  const lobes=24,delta=TAU/lobes
  drumWindows(m)
  for(let i=0;i<lobes;i++)m.at(0,0,0,i*delta,()=>{
    m.at(0,0,0,delta*.5,()=>buttress(m))
    if(!(i%6)&&i!==12)m.at(0,0,10.864,0,()=>roofLight(m,1.421,1.66,8.809,.744,1,true))
  })
  for(const [rad,y,h,c] of [[9.76,12.319,.052,0x84735d],[9.843,12.368,.093,rim],
    [9.797,12.458,.088,0x83745e],[9.932,12.543,.089,limestone],[9.863,12.629,.087,0x8c7d68],
    [10.027,12.714,.11,rim]])
    m.column(0,y,0,rad,h,c,72)
}

// The light well is open above, red glazed on its cylindrical wall and
// capped much lower down by a square overhead light. The X at its base
// must not cover the ring, even when viewed from above.
function oculus(m:Model,inner:number,top:number) {
  const rust=0x793b31,panes=16,y=top-1.813
  for(let j=0;j<panes;j++){
    const a=j*TAU/panes,b=(j+1)*TAU/panes
    m.quad(at(b,inner,y),at(a,inner,y),at(a,inner,top-.18),at(b,inner,top-.18),0x40403d,Skin.glass,1,2)
    const [x,,z]=at(a,inner,0)
    m.column(x,y,z,.065,1.68,rust,5)
    m.detail(()=>m.beam(at(a,inner-.036,y+.861),at(b,inner-.036,y+.861),.031,rust,4))
  }
  m.column(0,y-.231,0,inner+.084,.227,0x62584e,36)
  const w=2.693
  m.box(0,y-.008,0,w,.099,w,lead)
  m.slab(0,y+.103,0,w-.212,w-.212,0x939ea0,Skin.skylight)
  m.detail(()=>{
    for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
      const s=w*.5-.082
      m.beam([0,y+.107,0],[s,y+.107,s],.069,lead,4)
      m.box(0,y+.103,s/2,.079,.085,s,lead)
      m.box(0,y+.092,s,w-.128,.108,.082,lead)
      for(const x of [-.618,.618])m.box(x,y+.104,s/2,.034,.041,s,lead)
    })
  })
}

export function scienceDome(m:Model){
  const y=12.822,spring=8.714,inner=1.846,lip=3.723
  const square=spring*spring+dome*dome,div=80,rows=9
  const h=(r:number)=>y-spring+Math.sqrt(square-r*r)
  const roll=(r1:number,y1:number,r2:number,y2:number,col:number)=>{
    for(let i=0;i<div;i++){
      const a=i*TAU/div,b=(i+1)*TAU/div
      m.quad(at(a,r1,y1),at(b,r1,y1),at(b,r2,y2),at(a,r2,y2),col,Skin.render,r1*TAU/div,Math.hypot(y2-y1,r1-r2))
    }
  }
  drum(m)
  // One continuous set of normals for the shell. Use only the eight
  // coarse radial joints visible in overhead views, independent of the
  // much more numerous flutes of the drum below.
  const start=m.index()
  for(let j=0;j<=rows;j++){
    const r=lerp(dome,lip,j/rows),v=h(r)
    for(let i=0;i<=div;i++){
      const t=i*TAU/div,q=at(t,r,v),n=unit(q[0],q[1]-y+spring,q[2])
      const tint=.994+.006*Math.sin(t*13)+.009*Math.cos(t*8)+.01*Math.sin(t*31+j*.237)
      // Project out to the springing circle instead of unrolling
      // longitude. Both sides of the seam get identical rain streaks.
      m.vertex(q,n,shade(0xc8bcad,tint),Skin.domeRender,q[0]*dome/r,q[2]*dome/r)
      if(i&&j){
        const k=start+j*(div+1)+i,l=k-div-1
        m.face(l-1,l,k)
        m.face(l-1,k,k-1)
      }
    }
  }
  m.detail(()=>{
    for(let i=0;i<8;i++)for(let j=0;j<rows;j++){
      const t=i*TAU/8,a=lerp(dome,lip,j/rows),b=lerp(dome,lip,(j+1)/rows)
      m.beam(at(t,a,h(a)),at(t,b,h(b)),.014,0xb4aa99,4)
    }
  })
  const cap=h(lip)
  roll(lip+.016,cap-.019,lip-.029,cap+.103,patina)
  roll(lip-.029,cap+.103,inner+.57,cap+.348,0xd3c7b8)
  roll(inner+.57,cap+.348,inner+.53,cap+.385,patina)
  roll(inner+.53,cap+.385,inner+.062,cap+.444,rim)
  roll(inner+.062,cap+.444,inner,cap+.405,limestone)
  roll(inner,cap+.405,inner,cap+.218,cement)
  oculus(m,inner,cap+.405)
}
