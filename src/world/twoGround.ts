import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { random, shade } from './math.ts'
import { line, sides } from './details.ts'
import { front, half, outer, entrances, run, sill, path, yard, lamp, board } from './twoPlan.ts'

function instituteSign(m:Model){
  const wood=0x633c24,ink='#fff2d5',p=board.pitch
  m.at(board.x,0,board.z,0,()=>{
    for(const s of sides){
      m.box(s*p/2,path,0,.104,2.577,.11,wood)
      m.box(s*p/2,2.641,0,.123,.051,.131,0x412c1c)
    }
    for(const y of [.244,2.49]){
      m.box(0,y,0,p+.211,.089,.09,wood)
      for(const s of sides)m.box(s*.129,y-.079,-.016,.043,.26,.052,0x332922)
    }
    m.box(0,.39,0,.464,2.008,.085,0x261e19)
    m.box(0,.349,0,.486,.041,.112,wood)
    m.label(.064,1.382,.049,.226,1.874,[...'武汉大学国际法研究所'].join('\n'),ink,'transparent')
    m.label(-.137,1.379,.049,1.865,.069,'WUHAN UNIVERSITY INSTITUTE OF INTERNATIONAL LAW',ink,
      'transparent',[[0,-1,0],[1,0,0]])
  })
}

function garden(m:Model){
  instituteSign(m)
  const x=lamp.x,z=lamp.z
  m.at(x,0,z,0,()=>{
    const {label}=readingBoard(m,.76,.434,.881,1.119,.134,.123,0x583529,0x852922,path)
    label(.208,.623,.116,'珞珈山第二栋','#fff4cf')
  })
  m.detail(()=>{
    line(4,.154,t=>m.beam([x-.284,1.006-(t+.119)*.55,z+t+.119],[x+.284,1.006-(t+.119)*.55,z+t+.119],
      .007,0xe3cfb5,4))
    const rng=random(16639)
    // Clusters in front of each projecting bay, with thin open branches
    // emerging above the lower saturated band of red-leaf shrubs.
    for(let i=0;i<23;i++){
      const u=-5.421+i*.507,v=front+.916+.603*rng()
      m.ellipsoid(u,.267,v,.613,.233+.252*rng(),.531,
        shade(0x517137,.73+.49*rng()),7,4,false,Skin.foliage)
    }
    const shrub=(u:number,v:number,h:number,r:number,c:number,n:number)=>{
      const x=u+.134-.268*rng(),z=v+.116-.232*rng(),y=h*.422
      m.beam([u,path,v],[x,y,z],.019+h*.011,0x4b392d,5)
      for(let j=0;j<n;j++){
        const t=j*2.399+.178*rng(),l=r*Math.sqrt((j+.19)/n)
        const a=x+l*Math.cos(t),b=z+l*.626*Math.sin(t)
        const top=h*(.984-.19*l/r+.156*rng())
        const k=.286+.24*rng(),w=r*(.462+.233*rng())
        const p:[number,number,number]=[a+(x-a)*k,y+(top-y)*.391,b+(z-b)*k]
        m.beam([x,y,z],p,.011+h*.005,0x54372a,4)
        m.beam(p,[a,top,b],.006+h*.003,0x5e4530,4)
        m.ellipsoid(a,top,b,w,.068+w*(.158+.216*rng()),w*.81,
          shade(c,.765+rng()*.439),6,3,false,Skin.foliage)
      }
    }
    for(let j=0;j<18;j++){
      const u=11.923*rng()-5.938,v=yard.wood-.043-.363*rng(),c=shade(0x465b27,.8+.446*rng())
      m.ellipsoid(u,.211,v,.237+.247*rng(),.159+.168*rng(),.193+.115*rng(),c,6,3,false,Skin.foliage)
    }
    shrub(-4.916,4.904,1.761,.546,0x793b43,9)
    shrub(-1.857,5.277,1.81,.546,0x895334,8)
    shrub(.669,5.363,1.736,.953,0x44672c,12)
    shrub(3.863,5.031,1.475,.716,0x7e803a,9)
    shrub(2.29,5.413,2.495,.801,0x4a692d,7)
    for(const [x,z,h,r,c] of [
      [-5.156,5.747,1.071,.497,0x653244],[-4.562,6.092,1.126,.601,0x6b3d53],
      [-3.781,5.938,.933,.55,0x873b4e],[-2.861,5.913,.719,.468,0x683246],
      [-.795,6.151,.841,.611,0x733449],[.162,5.853,1.032,.553,0x743342],
      [1.113,5.673,1.348,.774,0x3b5928],[1.633,5.713,.821,.668,0x7c303f],
      [2.788,6.052,1.014,.698,0x6e2b43],[3.784,6.079,.984,.553,0x823b4c],
      [5.566,5.136,1.055,.517,0x713b49],
    ])shrub(x,z,h,r,c,8)
  })
}

export function grounds2(m:Model){
  const {half:w,near:n,edge:e,wood:b,stripe:d}=yard
  const p=(l:number,r:number,n:number,s:number,c:number,skin:number,y=path)=>{
    m.box((l+r)/2,y-.145,(n+s)/2,r-l,.145,s-n,c,skin)
  }
  const stone=0xb1a899
  m.box(0,-2.377,(n+e)/2,w*2,2.29,e-n,0x978574,Skin.rubble)
  // Pebbled drainage bands and short sections of transverse timber.
  for(const a of sides){
    const mid=outer+2.153
    for(const [l,r,c,skin] of [[half,mid-.223,stone,Skin.paving],[mid-.223,mid+.223,0x78735e,Skin.washed],
      [mid+.223,w,stone,Skin.paving]]){
      p(a>0?l:-r,a>0?r:-l,n,b,c,skin)
    }
    const end=a<0?-half:half
    p(end<0?end:6.099,end<0?-6.099:end,front,b,0x9f9986,Skin.stone)
  }
  p(-6.099,6.099,front,b,0x776449,Skin.lawn,.103)
  for(let j=-5;j<=5;j++){
    const x=j*d
    p(Math.max(-w,x-d/2),Math.min(w,x+.961),b,e,j%2?0x9f816c:0x977960,Skin.decking)
    if(j<5)p(x+.961,x+d/2,b,e,0x87806a,Skin.washed)
  }
  for(const a of sides)m.box(0,path-.018,a<0?b:e,2*w,.024,.092,stone,Skin.stone)
  for(const {x,z,w,west} of entrances)m.at(x,0,z,west?-Math.PI/2:0,()=>{
    const rise=(sill-path)/3
    for(let i=0;i<3;i++){
      const h=sill-i*rise,v=run*(i+.5)/3
      m.box(0,path-.09,v,w-.025,h-path+.054,run/3,0x938976,Skin.ashlar)
      m.box(0,h-.084,v,w+.009,.084,run/3+.005,0xbcb5a6,Skin.ashlar)
    }
  })
  garden(m)
}
