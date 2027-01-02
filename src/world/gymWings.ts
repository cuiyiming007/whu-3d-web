import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { casements, cement, highlight, limestone, reliefBand, timber } from './heritage.ts'
import { TAU, type V3 } from './math.ts'
import { forecourt, gymSection, gymWall, hallFloor } from './gymPlan.ts'
import { gymWindow, parapet, plaster, dado, cap, shadow } from './gymJoinery.ts'

const {deck}=gymSection
const {width:edge,eastTip,westTip,eastHall,westHall,end}=gymWall
const borderStone=0xb6ae9b,pane=0x37404a,lower=forecourt-hallFloor
function porthole(m:Model,x:number,y:number,z:number) {
  const pt=(i:number,r:number,d:number):V3=>[x+Math.sin(TAU*(i+.5)/8)*r,y+Math.cos(TAU*(i+.5)/8)*r,z+d]
  for(let i=0;i<8;i++){
    m.tri([x,y,z+.027],pt(i+1,.684,.027),pt(i,.684,.027),0x36424a)
    m.quad(pt(i,.662,.039),pt(i+1,.662,.039),pt(i+1,.737,.092),pt(i,.737,.092),shadow)
    m.beam(pt(i,.737,.096),pt(i+1,.737,.096),.029,dado,4)
    if(i%2===0)m.beam(pt(i,.664,.072),pt(i+2,.664,.072),.037,0x633a34,4)
  }
  for(const s of sides)m.beam([x-s*.438,y-.438,z+.083],[x+s*.438,y+.438,z+.083],.039,0x573e3a,4)
}

// The two little stair enclosures sit back from the western corners.
// Their short, square pyramids are made of the same cast stone as the walls.
function turret(m:Model,s:number) {
  m.at(s*23.428,deck,9.538,0,()=>{
    m.box(0,0,0,3.136,2.351,3.523,plaster,Skin.render,.762)
    m.box(0,2.291,0,3.249,.173,3.683,shadow)
    m.box(0,2.462,0,3.463,.156,3.795,dado)
    gymWindow(m,0,1.157,1.772,1.826,.475,4,'light')
    m.at(-1.571*s,0,0,-s*Math.PI/2,()=>gymWindow(m,0,.016,.022,1.105,1.997,2,'door'))
    for(let j=0;j<4;j++)m.at(0,0,0,j*Math.PI/2,()=>{
      const a=j%2?2.12:1.949,b=j%2?1.949:2.12
      m.tri([-a,2.52,b],[a,2.52,b],[0,3.168,0],cement,Skin.render)
      m.beam([a,2.503,b],[0,3.231,0],.096,limestone,5)
      m.beam([-.33*a,2.52,b],[-a,2.737,b],.06,limestone,4)
      m.beam([.33*a,2.52,b],[a,2.737,b],.06,limestone,4)
    })
    m.column(0,3.082,0,.233,.697,borderStone,8,.204)
    m.column(0,3.753,0,.244,.136,cap,8,.145)
  })
  if(s<0)m.at(-24.35,deck,16.448,0,()=>{
    m.box(0,0,0,1.082,3.108,1.067,cement,Skin.render)
    m.box(0,2.981,0,1.274,.281,1.216,limestone)
    m.box(0,3.257,0,1.095,.369,1.095,shadow)
    for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
      line(3,1.074,x=>m.box(x,3.24,.552,.218,.435,.187,cement))
      m.tri([-.834,3.8,.834],[.834,3.8,.834],[0,4.096,0],limestone)
      m.beam([.834,3.899,.834],[0,4.119,0],.056,highlight,4)
    })
    m.box(0,3.632,0,1.496,.172,1.498,cap)
    m.column(0,4.038,0,.128,.332,limestone,7)
  })
}

// Four tall, subdivided lights and a separate octagon on each end of
// the west gallery. The short return towards the arcade has its own sash.
function fieldWing(m:Model,s:number) {
  turret(m,s)
  const y=lower+.871
  porthole(m,s*16.762,lower+2.123,edge+.009)
  for(let i=0;i<6;i++){
    const h=lower+.763+i*.457
    if(i!==4)for(const k of sides){
      const x=k<0?15.438:18.008
      m.wall(s*x,h,edge+.011,k<0?1.302:.917,.026,0x776450)
    }
  }
  const axis=20.685
  line(4,3.436,u=>{
    const x=s*(axis+u)
    casements(m,x,y,edge+.013,1.064,3.961,2,timber,pane)
    gymWindow(m,x,1.939,edge+.061,1.076,.843,2)
    m.detail(()=>{
      // Pale guards across the middle of the two-storey windows.
      m.wall(x,y+.937,edge+.156,1.063,1.642,0xaca9a4,Skin.grille,12,6)
      for(let k=0;k<7;k++){
        const p=y+1.077+k*.231
        m.wall(x,p,edge+.174,1.04,.022,0x847769)
      }
      m.box(x,y+.891,edge+.093,1.146,.097,.293,dado)
      m.box(x,y+2.557,edge+.087,1.147,.098,.271,plaster)
    })
  })
  m.box(s*axis,lower+.693,edge+.071,4.742,.194,.361,borderStone)
  m.box(s*axis,2.787,edge+.142,4.964,.119,.486,dado)
  m.box(s*16.644,2.061,edge+.013,2.073,.139,.139,limestone)
  for(const [y,h] of [[lower+.141,.714],[1.133,.089]])
    m.box(s*16.629,y,edge+.067,3.662,h,.153,dado,Skin.render)
  m.at(s*westHall,0,edge-1.411,-s*Math.PI*.5,()=>{
    gymWindow(m,0,lower+.775,.016,.847,.912,2)
    gymWindow(m,0,2.053,.02,1.257,.341,3,'light')
  })
}

function returnWall(m:Model,s:number,back:boolean,d:number){
  const w=back?6.038:5.503
  parapet(m,0,deck,.091,d+.281)
  gymWindow(m,.561*s,.904,.033,w,1.583,8)
  m.box(0,.646,.048,d,.146,.291,cement)
  m.box(0,2.728,.021,d,.139,.201,cement)
  if(back)casements(m,0,lower+.764,.027,5.48,1.956,8,timber,pane)
  m.detail(()=>line(31,w-.093,u=>m.box(u+s*.562,.857,.176,.024,1.706,.029,shadow)))
}

function eastWing(m:Model,s:number,cx:number,w:number){
  gymWindow(m,cx,.861,edge+.017,6.051,1.669,9)
  m.box(cx,.69,edge+.037,w,.159,.238,cement)
  m.box(cx,2.736,edge+.067,w,.147,.305,cement)
  m.detail(()=>line(32,6.01,u=>m.box(cx+u,.826,edge+.143,.026,1.742,.04,shadow)))
  // The wing continues towards the door beyond the outer face of
  // the main wall. Its short inner return is visible from Guiyuan Road.
  m.at(s*eastHall,0,(edge+gymWall.east)*.5,-s*Math.PI*.5,()=>{
    gymWindow(m,0,.863,.016,2.078,1.513,3)
    m.box(0,2.501,.103,edge-gymWall.east,.154,.359,ochre)
  })
  m.at(s*23.384,deck,16.29,0,()=>{
    for(let j=0;j<3;j++){
      const w=1.798-.347*j
      m.box(0,j*.081,0,w,.091,w,limestone)
    }
    for(const k of sides)m.at(0,0,0,k>0?0:Math.PI,()=>{
      reliefBand(m,0,.215,.58,1.299,.448,1)
      m.box(.613,.192,0,.126,.472,1.172,borderStone)
    })
    m.box(0,.667,0,1.475,.121,1.475,highlight)
  })
}
const ochre=0xbcac94

export function gymWings(m:Model,s:number,back:boolean) {
  const y=back?lower:0,l=back?westHall:eastHall,r=back?westTip:eastTip
  const cx=s*(l+r)/2,w=r-l,cz=(edge+end)*.5,d=edge-end
  m.at(0,0,0,back?Math.PI:0,()=>{
    m.box(cx,-4.248,cz,w,deck+4.052,d,plaster,Skin.render,.814)
    m.box(cx,y-.281,cz,w+.068,.834,d+.063,dado,Skin.render)
    m.platform(cx,deck-.281,cz,w+.248,.281,d+.243,limestone,Skin.washed,cement,Skin.paving,.781)
    if(back)fieldWing(m,s)
    else eastWing(m,s,cx,w)
    parapet(m,cx,deck,edge+.055,w+.163)
    m.at(s*r,0,cz,Math.PI/2*s,()=>returnWall(m,s,back,d))
    m.at(cx,0,end,Math.PI,()=>{
      parapet(m,0,deck,.071,w+.268)
      const u=back?westTip-gymWall.north:eastTip-gymWall.north
      gymWindow(m,-s*(w-u)*.5,1.159,.013,u-.63,1.189,5)
      m.box(-s*(w-u)*.5,2.401,.066,u,.194,.261,cement)
    })
  })
}
