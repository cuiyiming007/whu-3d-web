import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { porchName } from './computerName.ts'
import { visitor, bicycle } from './grounds.ts'
import { doors } from './collegeSites.ts'
import { approachBeds, computerPiers, rampRise, rampSample, rampEdges } from './computerPlan.ts'
import { type V3 } from './math.ts'

const metal=0x949991,plinth=0xaba9a4,frame=0xd5d0c4

function ramps(m:Model){
  for(const s of sides){
    const p=(t:number,u:number,h=0):V3=>{
      const [x,z]=rampSample(t,u)
      return [x*s,rampRise(t)+h,z]
    }
    const [l,r]=rampEdges
    for(let i=0;i<20;i++){
      const a=i/20,b=(i+1)/20
      m.quad(p(a,s*l),p(a,s*r),p(b,s*r),p(b,s*l),0xb6b1a6,Skin.granite)
      for(const u of rampEdges){
        m.quad(p(a,u,-.47),p(b,u,-.47),p(b,u,.069),p(a,u,.069),plinth)
        m.beam(p(a,u,.061),p(b,u,.061),.094,frame,4)
        m.beam(p(a,u,1.023),p(b,u,1.023),.045,metal,5)
        if(i%2===0)m.beam(p(a,u),p(a,u,1.029),.036,metal,5)
        m.detail(()=>{
          for(const y of [.52,.712,.87])m.beam(p(a,u,y),p(b,u,y),.026,metal,4)
        })
      }
    }
    for(const u of rampEdges)m.beam(p(1,u),p(1,u,1.026),.038,metal,4)
  }
}

// The signboards change with the occupants. Use the readable inscriptions
// in the later close-up, leaving the cropped end board unlettered.
const boards=[
  '武汉大学-京东可信人工智能联合研究中心','武汉大学新一代信息技术创新创业中心',
  '武汉大学特色化示范性软件学院','武汉大学人工智能研究院',
  '武汉大学-金山医学大模型联合实验室','小米-武汉大学人工智能联合实验室',
  '武汉大学-OPPO软件创新技术联合实验室','',
]

function plaques(m:Model,x:number,i:number){
  const left=boards[2*i],right=boards[2*i+1]
  m.label(x,2.649,3.729,1.148,2.951,left+'\n'+right,'#1b262b','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    for(const [k,words] of [left,right].entries()){
      const u=w*(k?.827:.173),letters=Array.from(words)
      const shine=c.createLinearGradient(0,0,0,h)
      shine.addColorStop(0,'#eeeade')
      shine.addColorStop(.44,'#aaa9a0')
      shine.addColorStop(1,'#656262')
      c.fillStyle=shine
      c.fillRect(u-.146*w,0,w*.292,h)
      if(!words)continue
      const university=i===1||i===0&&k===1
      const n=letters.length
      c.textAlign='center'
      c.textBaseline='middle'
      for(const [j,ch] of letters.entries()){
        const red=university&&j<4
        const dy=university?(red?.349/4:.579/(n-4)):.9/n
        c.save()
        c.translate(u,(university?(red?.029+dy*(j+.54):.397+dy*(j-3.46)):.057+dy*(j+.54))*h)
        c.scale(.231*w/(h*dy),1)
        c.font='bold '+Math.round(dy*h*.933)+'px "KaiTi","STKaiti","Noto Serif CJK SC",serif'
        c.fillStyle=red?'#ae4530':'#15222b'
        c.fillText(ch,0,0)
        c.restore()
      }
    }
  })
}

function doorsAndLamps(m:Model) {
  const {glass,landing,front,width,rise}=doors.computer
  const y=.087+rise
  m.box(0,-.355,(landing-.63)/2,width+.026,y+.355,landing+.63,plinth,Skin.granite)
  for(let i=0;i<3;i++){
    const d=(front-landing)/3,h=.087+rise*(i+1)/3
    m.box(0,-.181,front-(i+.5)*d,width,.181+h,d+.009,i%2?0xc6c1b8:0xb6b6b1,Skin.granite,.84,true)
    m.box(0,h-.039,front-i*d,width,.044,.061,frame)
  }
  ramps(m)
  m.box(0,0,.617,23.68,6.223,2.502,0x292a2c)
  line(3,15.39,x=>{
    m.at(x,y,glass,0,()=>{
      m.wall(0,.029,-.027,6.74,5.152,0x212731,Skin.glass,6,3)
      m.wall(0,.073,.009,6.622,2.49,0x161f26,Skin.glass,6,1)
      line(7,6.62,(u,i)=>m.box(u,0,.071,i%2?.061:.183,i%2?2.419:5.162,.118,i%2?metal:0xc4c6c5))
      m.box(0,2.253,.073,6.724,.319,.206,0xd7d4c9)
      m.box(0,3.168,.065,6.724,.619,.243,0x807d7d,Skin.panel,.674)
      m.wall(0,4.672,.143,6.741,.081,0x252728)
      m.detail(()=>{
        m.wall(0,1.076,.144,6.522,.104,0x963f47)
        for(const t of [-1,1])line(3,4.41,u=>m.box(u+t*.085,.511,.176,.042,1.067,.047,0xbac1bc))
      })
    })
  })
  // Cross-braced beam in the central bay, below the continuous lintel.
  m.detail(()=>{
    const z=3.427,paint=0xe5e1d8
    for(const h of [4.529,4.778])m.box(0,h,z,6.929,.046,.217,paint)
    line(13,6.864,x=>m.box(x,4.531,z,.033,.256,.218,paint))
    line(6,5.72,x=>{
      for(const s of sides)m.beam([x+s*.572,4.548,z+.108],[x-s*.572,4.79,z+.108],.024,paint,4)
    })
  })
  for(const [i,x] of computerPiers.entries()){
    m.box(x,.172,2.671,1.048,5.601,1.928,0xcfcecb,Skin.panel,.847)
    m.box(x,4.156,2.697,1.196,.538,2.042,0xbebdbd,Skin.granite)
    plaques(m,x,i)
    m.detail(()=>{
      for(const s of sides)m.box(x+s*.376,1.153,3.654,.363,2.993,.121,0x595751,Skin.metal)
      m.box(x,1.038,3.613,.036,3.353,.121,0x8e8a82)
      m.box(x,2.734,3.742,.271,1.337,.198,0x6d5436)
      m.column(x,2.783,3.811,.138,1.204,0xffecb5,8)
      for(const h of [2.823,3.863])m.box(x,h,3.801,.273,.104,.341,0x927e53)
    })
  }
}

export function computingEntry(m:Model) {
  const f=doors.computer.localFrame
  m.at(f.x,0,f.z,0,()=>{
    const w=45.36
    m.box(0,-.383,.136,w,7.376,.801,plinth,Skin.panel)
    for(const s of sides) {
      m.box(s*20.255,-.361,1.667,4.813,6.91,3.401,frame,Skin.panel)
      m.box(s*14.976,.426,1.151,6.145,6.621,1.919,0xacaaa4,Skin.panel)
      m.box(s*11.04,.061,7.124,.849,.748,.826,0xd5d1c7)
      m.ellipsoid(s*11.04,1.166,7.124,.743,.733,.755,0x4c643b,10,5)
    }
    doorsAndLamps(m)
    m.box(0,5.736,1.552,w,3.691,4.035,0xc8c8c5,Skin.panel,.96)
    m.box(0,9.364,1.674,w+.153,.231,4.106,0x848581)
    m.box(0,5.662,1.712,w,.157,3.884,frame)
    m.wall(0,5.786,3.58,w,.851,0xc7c7c4,Skin.panel,46,2)
    m.wall(0,8.08,3.58,w,1.278,0xc7c7c4,Skin.panel,46,2)
    line(11,39.28,(x,i)=>{
      if(i===5)return
      m.wall(x,6.649,3.588,2.957,1.424,0x919092,Skin.panel,3,3)
      m.wall(x+Math.sign(-x)*1.964,6.643,3.597,.171,1.431,0x656568)
    })
    m.wall(0,6.619,3.615,6.873,1.47,0xc0bfc0,Skin.panel,7,3)
    for(const h of [6.608,8.096])m.box(0,h,3.592,w,.039,.087,0x6e6b6c)
    m.at(0,0,3.618,0,()=>porchName(m))
    m.label(0,6.878,3.659,6.481,.336,'SCHOOL  OF  COMPUTER  SCIENCE','#8b692b','transparent',undefined,c=>{
      const {width:w,height:h}=c.canvas,words='SCHOOL  OF  COMPUTER  SCIENCE'
      c.textAlign='center'
      c.textBaseline='middle'
      c.font='bold '+Math.round(h*1.031)+'px sans-serif'
      c.fillStyle='#57432a'
      c.fillText(words,w*.503,h*.594,w*.989)
      c.fillStyle='#ebcb7a'
      c.fillText(words,w*.5,h*.49,w*.989)
    })
    visitor(m,-3.093,.098,8.231,2.923,0x5f3c32)
    visitor(m,5.373,.084,10.219,-.356,0x567489)
  })
}

// Looking from the stadium, the three grass rectangles terminate at
// different depths, leaving the two side walks and the road unobstructed.
export function lawns(m:Model){
  let l=-46.16
  for(const [i,[a,b,far]] of approachBeds.entries()){
    const near=84.086,r=b+(i===2?2.61:2.24),z=far+10.118
    m.slab((l+r)/2,.071,(81.74+z)/2,r-l,z-81.74,0xcfc6b3,Skin.paving)
    m.slab((a+b)/2,.213,(near+far)/2,b-a,far-near,i===2?0x799842:0x8ca34a,Skin.lawn)
    for(const x of [a,b]){
      m.box(x,.004,(near+far)/2,.406,.315,far-near,0xb0ada1,Skin.granite)
      m.slab(x,.322,(near+far)/2,.415,far-near,0xc9c4b5)
      if(i<2)m.detail(()=>{
        m.column(x,.237,far-.271,.087,1.434,0x979c92,6)
        m.column(x,1.613,far-.271,.094,.317,0xfdebb6,6)
      })
    }
    for(const v of [near,far]){
      m.box((a+b)/2,.012,v,b-a+.407,.304,.447,0x999993,Skin.granite)
      m.slab((a+b)/2,.32,v,b-a+.43,.451,0xc9c4b5)
    }
    l=r
  }
  for(const x of [-42.91,-34.523,-25.99])m.slab(x,.093,97.691,.697,29.681,0x9d9689,Skin.paving)
  m.detail(()=>{
    for(const [i,x] of [-31.567,-23.08,-21.93,-20.87,-15.23,2.14,3.69,13.52,14.417,16.14].entries())
      m.at(x,.132,82.831,3.227+.168*Math.sin(x),()=>bicycle(m,[0x588ba4,0xd7a132,0x396672][i%3],i%3===0))
  })
}
