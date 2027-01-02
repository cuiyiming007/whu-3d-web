import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { drain, sash } from './campusFittings.ts'
import { westEnd } from './fifthBridge.ts'
import { fifthDoor } from './fifthPlan.ts'

const tile=Skin.ceramic,ivory=0xf3f2ec,white=0xe6e7e1,glass=0x254468
const level=4.166,inner=12.371,pitch=7.708,outer=inner+pitch*4
export const parapetTop=22.917,roof=parapetTop-.762

// The tall units are one case with two separate fans. The ground row
// has dark metal cages and its own clearances at the two little doors.
function unit(m:Model,x:number,y:number,double=false,cage=false) {
  m.detail(()=>{
    const h=double?1.388:.837,steel=0x777872
    m.box(x,y,.337,1.043,h,.531,0xd8d7cc,Skin.render,.891,true)
    for(let i=0;i<(double?2:1);i++)m.wall(x,y+.049+i*.653,.608,1.041,double?.641:.748,0xdad9cd,Skin.compressor,1,1)
    for(const s of sides) {
      const u=x+s*.389
      m.box(u,y-.083,.345,.061,.087,.714,steel)
      if(!cage)m.beam([u,y-.453,.004],[u,y-.062,.564],.021,steel,4)
    }
    if(cage){
      line(8,1.143,u=>m.wall(x+u,y-.116,.737,.023,h+.199,0x4d504d))
      for(const v of [y-.103,y+.396,y+h+.071])m.box(x,v,.709,1.179,.043,.077,steel)
      m.box(x,y+h+.062,.391,1.199,.065,.791,steel)
    }
  })
}

function lights(m:Model,u:number,y:number,w:number,n:number,single=false,opened=-1) {
  const h=single?1.336:2.337,b=single?h:1.418
  m.wall(u,y-.05,.012,w+.122,h+.105,0x757770)
  m.wall(u,y,.032,w,h,glass,Skin.glass,n,1)
  if(!single)m.wall(u,y+b,.086,w,.09,ivory)
  m.detail(()=>{
    m.box(u,y-.104,.087,w+.228,.091,.277,ivory)
    line(n+1,w,(x,i)=>m.wall(u+x,y,.061,i%3?.063:.086,b,ivory))
    if(!single)line(2*n/3+1,w,x=>m.wall(u+x,y+b,.067,.061,h-b,ivory))
    if(opened<0)return
    const dx=w/n
    m.at(u-w/2+opened*dx,y,.085,-1.12,()=>{
      m.wall(dx/2,0,0,dx,b,0x445d6c,Skin.glass,1,1)
      for(const x of [0,dx])m.box(x,0,0,.047,b,.046,ivory)
      for(const v of [0,b])m.box(dx/2,v,0,dx,.055,.05,ivory)
    })
  })
}

function classrooms(m:Model,s:number){
  const width=4*pitch,mid=(inner+outer)*s/2
  m.at(mid,0,10.12,0,()=>{
    for(let i=0;i<4;i++){
      const x=(i-1.5)*pitch
      for(let j=0;j<4;j++){
        const y=fifthDoor.h+level*j+.727
        if(!j&&(i===0&&s<0||i===3&&s>0))lights(m,x-1.692*s,y,3.091,6,false,s<0?4:-1)
        else lights(m,x,y,6.327,12,j===3,(5*i+7*j+s)%4===0?4+2*i:-1)
      }
    }
    line(3,2*pitch,x=>m.box(x,.025,.498,.732,17.247,1.149,white,tile))
    // Soffit of the upper passage and the low guard wall above it.
    m.box(0,17.147,.696,width,1.084,1.566,white,tile)
    m.box(0,18.187,.723,width,.104,1.63,0xcdcfca,tile)
    line(8,width*7/8,x=>{
      m.wall(x,18.579,.017,2.984,1.549,0x66686a)
      m.wall(x,18.653,.036,2.874,1.422,0x233c55,Skin.glass,4,1)
      m.detail(()=>{
        line(5,2.874,(a,i)=>m.wall(x+a,18.648,.063,i===2?.119:.068,1.439,ivory))
        m.box(x,18.534,.052,3.057,.11,.215,white)
      })
    })
    line(9,width,x=>m.box(x,18.274,.686,.423,3.115,1.594,white,tile))
    m.box(0,21.183,.652,width,1.736,1.586,white,tile)
    m.box(0,22.847,.654,width+.027,.093,1.714,0xd9dad3,tile)
  })
  // Recorded from the south-west aerial, in building coordinates so
  // the last gallery units cannot overlap the central inscription.
  m.at(0,0,10.12,0,()=>{
    const low=s<0?[-38.173,-29.273,-26.884,-21.364,-13.781]:[14.148,21.821,27.311,29.423,38.634]
    const gallery=s<0?[-41.753,-36.189,-34.027,-28.66,-26.388,-21.081,-19.067,-13.657]:[14.594,21.774,27.112,34.267,37.219,42.063]
    for(const [i,x] of low.entries()){
      const tall=s<0?i>0&&i<4:i%2===0
      if(!(s<0&&i===0))unit(m,x,.213,true,true)
      for(let j=0;j<3;j++)unit(m,x,(tall?4.077:4.31)+level*j,tall)
    }
    for(const x of gallery)unit(m,x,18.292)
  })
}

function end(m:Model,s:number) {
  const center=48.325*s,green=0x365853
  m.at(center,0,10.12,0,()=>{
    for(const k of sides)m.box(k*4.704,-.148,.617,.793,25.793,1.597,white,tile)
    for(let i=0;i<4;i++){
      const y=fifthDoor.h+level*i
      m.box(0,y-.864,.528,8.717,.862,1.227,white,tile)
      for(const t of s<0?sides:[1])sash(m,3.376*t,y+.277,1.607,2.783,ivory,0x21354e,undefined,3)
    }
    if(s<0) {
      for(const x of sides) {
        unit(m,x*1.801,.248,true,true)
        unit(m,x*1.964,9.764)
        unit(m,x*1.637,13.977,true)
      }
      unit(m,3.218,9.764)
      unit(m,0,13.971)
      unit(m,2.004,17.094)
    }
    m.box(0,17.173,.523,8.699,.993,1.231,white,tile)
    m.box(0,18.166,.189,8.693,6.917,.417,white,tile)
    m.at(0,0,.399,0,()=>line(3,3.555,x=>sash(m,x,18.991,.892,1.997,ivory,glass)))
    m.box(0,22.583,.681,8.469,2.431,.682,green,Skin.grille)
    m.box(0,22.437,.818,8.571,.15,.837,ivory,tile)
    m.box(0,24.953,.237,6.23,.318,.56,white,tile)
    for(const k of sides)m.box(k*2.837,25.239,.237,.673,.571,.56,white,tile)
  })
  // The west end has a high landing where the east end has windows.
  m.at(s*53.38,0,-.39,s*Math.PI/2,()=>{
    if(s<0)westEnd(m)
    else for(let j=0;j<5;j++){
      const y=1.333+j*level,door=j===0
      if(door){
        m.wall(0,y,.077,2.837,2.977,0x334451,Skin.glass,4,2)
        line(5,2.837,x=>m.box(x,y,.129,.081,2.977,.136,0xa6a8a4))
        m.box(0,y+2.387,.137,2.877,.086,.131,ivory)
        m.box(0,y+2.978,.464,4.151,.226,1.773,white,tile)
        for(const a of sides)m.box(a*6.291,y-.231,.487,8.331,1.08,1.069,white,tile)
      }else{
        lights(m,0,y+.831,2.389,3)
        m.box(0,y-.231,.487,20.815,1.08,1.069,white,tile)
      }
      for(const t of sides)lights(m,4.683*t,y+.831,5.231,6)
    }
    if(s>0)for(const k of sides) {
      m.box(8.819*k,.012,.476,3.352,25.446,1.116,white,tile)
      m.box(1.573*k,.012,.476,.719,22.022,1.104,white,tile)
    }
    m.box(0,21.527,.456,20.831,3.151,1.12,white,tile)
    m.wall(0,22.446,1.056,16.711,2.059,green,Skin.grille)
    m.box(0,22.372,1.164,16.89,.124,.452,ivory,tile)
    for(const x of [-9.731,9.729])m.at(x,0,1.061,0,()=>drain(m,0,22,white))
  })
}

export function fifthWings(m:Model) {
  for(const s of sides){
    classrooms(m,s)
    end(m,s)
  }
}
