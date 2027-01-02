import { type V3 } from './math.ts'
import { Model,Skin } from './mesh.ts'
import { hedge,line,sides } from './details.ts'
import { bicycle } from './grounds.ts'
import { song6 } from './songyuanRows.ts'
import { galleryLanding,westGallery } from './songyuanGalleries.ts'
import { pier6,aperture6,wall6,recess6,east6,west6,near6,far6,turn6,stair6,
  pitch6,deck6,bridge6,yard6,posts6 } from './songyuanSixPlan.ts'

const plaster=0xd2ccc0,light=0xe8e2d8,sand=0xc7b59d,foot=0x928a80
const joint=0xa49e96,metal=0x6d7071,dark=0x343639
const top=deck6+pitch6*2,head=3.574

function wing(m:Model,l:number,r:number,n:number,s:number,h:number){
  const w=r-l,d=s-n,x=(l+r)/2,z=(n+s)/2
  m.box(x,-2.781,z,w,3.265,d,foot,Skin.washed,.687)
  m.box(x,.484,z,w,h-.484,d,plaster,Skin.render,.875)
  for(const y of [.517,1.234,2.882,5.019,6.692,8.805,10.453]){
    m.box(x,y,z,w+.024,.018,d+.024,joint)
  }
  m.box(x,h-.212,z,w+.346,.256,d+.346,light,Skin.render)
  m.box(x,h+.042,z,w+.207,.381,d+.207,plaster,Skin.washed)
  m.box(x,h+.421,z,w+.293,.083,d+.293,foot)
  m.slab(x,h+.512,z,w-.23,d-.23,0x79756e,Skin.membrane)
}

function windows(m:Model,x:number,w=1.109,base=0){
  for(let i=0;i<3;i++){
    const y=1.236+i*pitch6+(!i?base:0),h=1.647+(w>1.5?.37:0)
    m.wall(x,y,.019,w,h,0x56534c)
    m.wall(x,y+.04,.029,w-.102,h-.108,i===0?0x393d40:0x525e67,Skin.glass,1,1)
    m.box(x,y-.094,.086,w+.191,.108,.235,0xb2a699,Skin.washed)
    m.detail(()=>{
      m.wall(x,y+.013,.047,.039,h-.527,0xaba8a3)
      m.wall(x,y+h-.547,.046,w,.064,0xa2a6a4)
      m.wall(x,y+h-.078,.053,w,.073,metal)
      for(const s of sides)m.box(x+s*(w-.017)/2,y,.065,.042,h,.104,joint)
      if(i!==0)return
      line(Math.round(w/.145)+1,w-.055,u=>m.wall(x+u,y,.142,.022,h,metal))
      for(const v of [.356,1.293])m.box(x,y+v,.121,w,.037,.061,metal)
    })
  }
}

function plaques(m:Model){
  m.box(0,3.61,.043,1.155,.739,.084,dark)
  m.label(0,3.976,.097,1.134,.713,'工学部6教','#fff8ea','#1c305c',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.strokeStyle='#e4dfd6'
    c.strokeRect(w*.029,h*.047,w*.942,h*.906)
    c.fillStyle='#e8dabd'
    c.beginPath()
    c.arc(.163*w,.26*h,h*.092,0,Math.PI*2)
    c.stroke()
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='bold '+Math.round(h*.06)+'px serif'
    c.fillText('1893',w*.163,h*.269,w*.096)
    c.font='bold '+Math.round(h*.109)+'px serif'
    c.fillText('武汉大学',w*.351,h*.232,w*.26)
    c.fillRect(w*.229,h*.329,w*.241,1)
    c.font='bold '+Math.round(h*.378)+'px "Noto Sans CJK SC",sans-serif'
    c.fillStyle='#fff8ec'
    c.fillText('工学部6教',w*.501,h*.664,w*.84)
  })
  const x=-(pier6+aperture6)/2
  m.box(x,.694,.092,.536,2.295,.139,foot,Skin.metal)
  m.label(x,1.84,.174,.528,2.291,'海绵城市建设水系统科学湖北省重点实验室','#24201b','#e6d9c3',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#262220'
    c.font='bold '+Math.round(h*.061)+'px sans-serif'
    for(const [j,t] of ['水系统科学','海绵城市建设'].entries()){
      for(let i=0;i<t.length;i++)c.fillText(t[i],w*(.316+j*.373),h*(.065+i*.308/(t.length-1)),w*.314)
    }
    const t='湖北省重点实验室'
    c.save()
    c.scale(1.969,1)
    c.font='bold '+Math.round(h*.066)+'px sans-serif'
    for(let i=0;i<t.length;i++)c.fillText(t[i],w*.254,h*(.445+i*.064),w*.364)
    c.restore()
    c.font=Math.round(h*.031)+'px sans-serif'
    c.fillText('（武汉大学）',.5*w,h*.95,w*.743)
  })
  m.detail(()=>{
    m.box(-x,2.907,.043,.404,.279,.052,0x3d556a)
    for(const y of [1.546,1.988]){
      m.box(-x,y,.076,.314,.387,.034,y>1.7?0x474358:0x8c3435)
      m.wall(-x,y+.041,.104,.281,.282,light)
      for(let i=0;i<5;i++)m.wall(-x,y+.069+i*.044,.112,.185+i%2*.062,.014,foot)
    }
  })
}

function entry(m:Model){
  const l=pier6,r=west6,z=-recess6
  // Recess the dark doors to the rear of the vestibule. The short
  // pilasters flank the opening, clear of the pavement in front.
  m.platform((r-l)/2,-.417,(yard6+wall6)/2,r+l,.417,yard6-wall6,joint,Skin.render,0xbcb6ac,Skin.paving)
  m.platform(0,-.438,(z+wall6)/2,2*l,.438,wall6-z,joint,Skin.render,0x978c7d,Skin.paving)
  m.box(0,head,z/2,2*l,top-head+.367,-z,0xc2b198,Skin.washed,.791)
  for(const s of sides){
    const x=s*(l+aperture6)/2,w=l-aperture6
    m.box(x,-.186,z/2,w,head+.186,-z,sand,Skin.washed,.837)
    m.box(x,.042,-1.183,w+.019,.693,2.407,0xb6a389)
    for(const y of [.709,1.967,2.437,3.261])m.box(x,y,-1.146,w+.027,.023,2.351,foot)
    m.box(x,2.437,-.437,w+.044,.161,.995,sand,Skin.render)
    m.box(s*(aperture6-.017),.781,-1.285,.025,head-.759,2.066,0xe1d7c7,Skin.render,.89)
    m.box(s*.816,0,z+.039,.068,2.596,.126,dark)
  }
  m.box(0,head-.007,-1.248,2*aperture6,.013,2.1,light,Skin.render)
  m.box(0,2.533,z+.042,1.673,.072,.142,dark)
  m.wall(0,2.034,z+.061,1.61,.493,0x363d42,Skin.glass,4,1)
  m.box(0,1.937,z+.09,1.609,.092,.144,0x252525)
  m.wall(0,0,z+.044,1.629,1.946,dark)
  for(const s of sides){
    m.box(s*.396,.031,z+.088,.772,1.909,.104,0x433e39,Skin.metal)
    m.detail(()=>{
      for(let i=0;i<4;i++)m.wall(s*.396,.157+i*.446,z+.146,.66,.368,0x383635)
      m.box(s*.082,.784,z+.191,.031,.336,.071,0xb3aea0)
    })
  }
  galleryLanding(m,deck6,pitch6)
  plaques(m)
  m.at(0,0,wall6,0,()=>{
    for(const x of [3.273,5.539,7.807,10.061])windows(m,x,1.028)
    m.column(1.764,-.271,.136,.078,top+.27,light,7)
    m.detail(()=>{
      for(let i=0;i<4;i++)m.column(1.764,.982+3.249*i,.138,.117,.054,metal,7)
      for(const [x,c] of [[4.256,0x873930],[8.716,0x3b5864]])
        m.at(x,.001,.635,Math.PI/2-.081,()=>bicycle(m,c,false))
    })
  })
  westGallery(m,bridge6,deck6,pitch6,pier6)
}

/** Shallow dish on the east end of the flat deck next to No. 8. */
function rooftopDish(m:Model){
  const skin=0xe4e5df,pole=0x83817c
  m.column(0,0,0,.692,.241,foot,14)
  m.column(0,.211,0,.097,1.354,pole,8)
  m.column(0,1.32,0,.233,.296,joint,8)
  const p=(i:number,r:number):V3=>{
    const a=i*Math.PI/10,x=r*Math.cos(a),z=r*Math.sin(a),y=r*r*.121
    return [x,1.585+y*.914-z*.406,z*.914+y*.406]
  }
  for(let i=0;i<20;i++){
    const a=p(i,1.39),b=p(i+1,1.39)
    m.tri(p(0,0),p(i,.694),p(i+1,.694),skin)
    m.quad(p(i,.694),a,b,p(i+1,.694),skin)
    m.beam(a,b,.036,0xafb2ad,4)
    if(i%5===0)m.beam(a,[0,2.424,.379],.022,pole,4)
  }
  m.column(0,2.365,.379,.087,.189,pole,7)
}

export function songSix(m:Model){
  m.at(song6.x,song6.level,song6.z,song6.yaw,()=>{
    // Offset flat roofs of the long block and the return. Small
    // windows near the gallery give way to wider laboratory bays.
    wing(m,east6,-pier6,far6,near6,top-.183)
    wing(m,-pier6,west6,turn6,-recess6,top)
    wing(m,pier6,west6,-recess6,wall6,top+.069)
    wing(m,stair6,-pier6,near6,-6.148,top+.273)
    const mid=(east6-pier6)/2
    m.at((east6+stair6)/2,0,near6,0,()=>{
      line(15,52.982,(x,i)=>windows(m,x,1.866,Math.max(0,7-i)*.262))
    })
    m.at(mid,0,far6,Math.PI,()=>{
      line(16,55.684,(x,i)=>windows(m,x,1.866,Math.max(0,i-9)*.299))
    })
    m.at(east6,0,(near6+far6)/2,-Math.PI/2,()=>line(5,14.856,x=>windows(m,x,1.87,2.161)))
    m.at(west6,0,(wall6+turn6)/2,Math.PI/2,()=>line(9,25.512,x=>windows(m,x,1.516)))
    m.at((west6-pier6)/2,0,turn6,Math.PI,()=>line(4,9.453,x=>windows(m,x,1.631)))
    m.at(stair6,0,-10.689,-Math.PI/2,()=>line(3,5.706,x=>windows(m,x)))
    m.at(-pier6,0,-3.422,-Math.PI/2,()=>line(2,2.574,x=>windows(m,x)))
    m.at((stair6-pier6)/2,0,-6.148,0,()=>windows(m,0,1.386))
    m.box(-5.263,top+.23,-20.776,8.926,2.478,7.293,plaster,Skin.render)
    m.box(-5.263,top+2.704,-20.776,9.421,.173,7.839,foot,Skin.membrane)
    line(4,11.447,u=>m.column(u-6.864,top+.352,-19.117,.179,3.733,light,8))
    m.at(-54.288,top+.329,-25.763,Math.PI,()=>rooftopDish(m))
    entry(m)
    // A short fence and staggered posts separate the trees and parked
    // bicycles from the road, leaving a clear approach to the doorway.
    for(const x of posts6){
      m.column(x,-.267,2.137,.084,.863,dark,8)
      m.detail(()=>{
        for(const y of [.083,.293,.503])m.column(x,y,2.137,.087,.086,0xf0b743,8)
      })
    }
    hedge(m,-8.719,-.791,9.471,.923,.762,-.314)
    m.box(-4.584,-.58,-.541,5.823,.895,.288,foot,Skin.washed)
    m.box(-4.584,.315,-.541,5.917,.087,.347,plaster)
    m.detail(()=>{
      m.box(-4.584,1.314,-.541,5.826,.056,.056,dark)
      line(38,5.633,x=>m.box(x-4.584,.403,-.541,.024,.982,.038,dark))
    })
  })
}
