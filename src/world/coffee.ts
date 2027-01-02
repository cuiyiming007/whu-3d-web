import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { Model, Skin } from './mesh.ts'
import { coffee, courtLevel, porch, door, edge, glassFace, landing, apron, finish, pathLeft,
  pathRight, terrace, first } from './coffeePlan.ts'
import { coffeeGarden } from './coffeeGarden.ts'
import { coffeeStair } from './coffeeStair.ts'

const stucco=0xc9b997,cream=0xebe4cd,block=0xc8bda8,steel=0x646d65,cap=0x4c514a
const glass=0x526c6b,aluminium=0xb7c2b9
const left=-5.734,right=5.786,div=.009,rear=-10.951

function gate(m:Model){
  // The aluminium entrance has its own glass gable, projecting beyond
  // the front doors. A second set of doors is visible in the recess.
  const h=2.311,k=1.189,w=1.097,z=glassFace,e=z+.524
  m.at(door,porch,0,0,()=>{
    m.wall(0,0,.079,w*2,h,0x374344,Skin.glass,3,1)
    for(const s of [-1,1]){
      const x=s*w
      m.at(x,0,z/2,s*Math.PI/2,()=>{
        m.wall(0,0,0,z,h,glass,Skin.glass,2,1)
        m.box(0,.012,0,.073,h,.08,aluminium)
      })
      m.box(x,0,z,.073,h,.104,aluminium)
      m.box(x,0,z/2,.103,.133,z,steel)
      m.box(x,h,z/2,.087,.084,z,aluminium)
      m.box(s*.501,0,z,.058,h,.089,aluminium)
      m.wall(s*.79,0,z-.042,.554,h,0x526865,Skin.glass,1,1)
      m.wall(s*.795,.546,z+.021,.535,.044,aluminium)
      m.wall(s*.795,1.649,z+.021,.535,.039,aluminium)
      m.wall(s*.805,1.014,z+.024,.329,.382,s<0?0x408486:0x3c4542,Skin.panel)
    }
    m.box(0,.012,z,2*w,.058,.174,steel)
    m.box(0,h-.029,z,2*w,.079,.113,aluminium)
    for(const [a,b] of [[-w,0],[0,w]]){
      const l=a===0?h+k:h,r=b===0?h+k:h
      m.quad([a,l,e],[b,r,e],[b,r,0],[a,l,0],0x768984,Skin.skylight,1,3)
      for(const v of [0,z*.53,z,e])m.beam([a,l,v],[b,r,v],.044,steel,4)
    }
    for(const [x,y] of [[-w,h],[0,h+k],[w,h]])m.box(x,y,e/2,.063,.063,e,steel)
    m.tri([-w,h,z],[w,h,z],[0,h+k,z],0x6d8784)
  })
  m.box(4.472,3.561,.944,2.972,.082,1.886,cap,Skin.metal)
  m.wall(4.307,.687,.08,2.451,2.403,0x345648,Skin.screen,4,3)
  m.detail(()=>{
    for(let i=0;i<7;i++){
      m.column(3.183+i*.445,3.275,1.793,.009,.339,cap,4)
      m.ellipsoid(3.183+i*.445,3.254,1.793,.047,.065,.047,0xffdda1,5,3)
    }
    m.box(.048,-.362,.017,.317,4.613,.252,stucco,Skin.panel)
    m.column(-.316,.023,.168,.052,4.871,0xa58c65,7)
    m.wall(-.312,2.291,.049,.221,.148,0x326279)
    m.box(-.937,2.11,.227,.834,.558,.356,0xd7cbb3)
    m.wall(-.932,2.109,.413,.81,.541,0xf4eee4,Skin.compressor,1,1)
  })
}

function studio(m:Model){
  // The upper storey is set back on the right. Tall lights in dark
  // steel frames turn the corner around the planted roof terrace.
  const l=1.662,r=4.957,d=8.918,h=2.897,front=-.246
  const span=r-l,mid=(l+r)/2,z=front-d*.5
  m.box(mid,4.448,z,span,.486,d,block,Skin.render)
  m.box(mid,terrace-.046,z,span,h-.106,d,glass,Skin.glass)
  m.box(mid,terrace+h-.197,z,span+.241,.154,d+.199,cap,Skin.sheet)
  for(const s of [1,-1]){
    m.at(mid,terrace,z+s*d*.5,s===1?0:Math.PI,()=>{
      m.wall(0,.106,.028,span,2.531,0x618082,Skin.glass,3,1)
      for(const i of [-1.5,-.5,.5,1.5])m.box(span*i/3,-.045,.061,.082,2.841,.098,cap)
      for(const y of [.056,1.043,1.741,2.628])m.box(0,y,.068,span+.107,.076,.093,cap)
    })
    m.at(mid+s*span*.5,terrace,z,s*Math.PI/2,()=>{
      m.wall(0,.013,.044,d,2.592,glass,Skin.glass,7,1)
      for(let i=0;i<=7;i++)m.box((i/7-.5)*d,-.042,.064,.081,2.774,.106,cap)
      for(const y of [.067,1.714,2.636])m.box(0,y,.062,d,.063,.114,cap)
    })
  }
  m.box(-1.977,terrace-.11,-7.939,7.202,2.773,6.217,0xb7b7a7,Skin.render)
  m.box(-1.977,terrace+2.59,-7.943,7.417,.141,6.537,cap,Skin.sheet)
  for(let i=0;i<4;i++)m.wall(-4.648+i*1.77,terrace+.669,-4.803,1.253,1.524,glass,Skin.glass,2,1)
}

function stoneSteps(m:Model){
  const l=pathLeft,r=pathRight,x=(l+r)*.5,w=r-l
  m.platform((first+right)*.5,-.739,landing/2,right-first,porch+.739,landing,block,Skin.ashlar,0xbfb198,Skin.paving)
  for(let i=1;i<=4;i++){
    const d=(edge-landing)*.25
    m.platform(x,-.687,landing+(i-.5)*d,w,.687+porch*(1-i/4),d+.001,
      0xa3917b,Skin.granite,0xc1b19b,Skin.paving,.774)
  }
  m.platform(x,-.591,(edge+apron)/2,w,.591,apron-edge,block,Skin.render,0xae9e8a,Skin.paving)
  const y=-.761
  m.quad([l,y,finish],[r,y,finish],[r,0,apron],[l,0,apron],0xb2a591,Skin.paving,w,finish-apron)
  m.quad([l,-1.261,apron],[l,-1.261,finish],[l,y,finish],[l,0,apron],block,Skin.render)
  m.quad([r,-1.261,finish],[r,-1.261,apron],[r,0,apron],[r,y,finish],block,Skin.render)
  m.platform(-2.716,-.831,1.731,6.068,.893,3.482,0x8e7c6a,Skin.ashlar,0x6b6a43,Skin.lawn,.816)
  m.wall(x,-1.224,finish,w,.466,0x8e7c6a,Skin.ashlar)
}

function house(m:Model){
  for(const [a,b,h] of [[left,div,terrace],[div,right,4.492]]){
    const x=(a+b)*.5,d=-rear
    m.box(x,-1.232,rear/2,b-a,h+1.124,d,stucco,Skin.render,.869,true)
    const over=a===left?.046:.277
    m.box(x,h-.334,rear/2,b-a+.395,.297,d+2*over,block,Skin.panel)
    m.slab(x,h,rear/2,b-a+.383,d+2*over,0xb6aa93,Skin.decking)
    for(let i=1;i<=2;i++)m.box(x,i*1.798-.514,.017,b-a,.019,.053,0x938367)
    m.at(x,0,rear,Math.PI,()=>{
      for(const i of [-1,1])m.wall(i*1.406,1.937,.022,1.622,1.673,glass,Skin.glass,2,1)
    })
  }
  for(const s of [-1,1]){
    m.at(s<0?left:right,0,rear/2,s*Math.PI/2,()=>{
      for(const i of [-1.5,-.5,.5,1.5]){
        m.box(i*2.588,1.68,.041,1.847,1.901,.11,cream,Skin.panel)
        m.wall(i*2.588,1.788,.109,1.63,1.673,glass,Skin.glass,3,1)
        m.box(i*2.588,1.667,.091,1.952,.133,.314,block)
      }
    })
  }
  m.platform(.923,4.416,-2.472,1.468,terrace-4.418,4.94,block,Skin.panel,0xb6aa93,Skin.decking)
  m.label(-2.931,4.078,.093,4.053,.492,'GREENHOUSE','#79a646','transparent',undefined,ctx=>{
    const {width:w,height:h}=ctx.canvas
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='900 '+Math.floor(h*1.073)+'px sans-serif'
    ctx.fillStyle='#304727'
    ctx.fillText('GREENHOUSE',w*.509,h*.604,w*.951)
    ctx.fillStyle='#82aa3a'
    ctx.fillText('GREENHOUSE',w*.501,h*.53,w*.956)
  })
  m.wall(-5.186,4.004,.064,.381,.368,0x204633)
  for(let i=0;i<4;i++){
    const a=i*1.279-.534
    m.ellipsoid(-5.186+.138*Math.cos(a),4.086+.146*Math.sin(a),.087,.068,.114,.032,
      [0xdba33b,0xb7463f,0x6c982c,0x4783a3][i],6,4)
  }
}

export function gardenCafe(m:Model){
  m.at(coffee.x,courtLevel,coffee.z,coffee.yaw,()=>{
    stoneSteps(m)
    house(m)
    gate(m)
    studio(m)
    coffeeStair(m)
    coffeeGarden(m)
  })
}

export function gardenWalk(m:Model,r:Relief){
  const p=(x:number,z:number)=>coffee.world(x,z)
  pave(m,r,[p(pathLeft,finish-.09),p(.675,15.903),p(3.054,15.986),p(pathRight,finish-.09)],.059,0xb7a698,Skin.paving)
}
