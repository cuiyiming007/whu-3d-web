import { Model, Skin } from './mesh.ts'
import { angularWing, blue, cornice, frame, glassRow, grey, limestone, porcelain } from './academics.ts'
import { facade, line, railing, roof, sides, stairs } from './details.ts'
import { bicycle, visitor, bench } from './grounds.ts'
import { T1, T2, T3, T4, T5, T6, type Site } from './sites.ts'
import type { CampusData } from './terrain.ts'

const chalk=0xf2eddc, tile=0x586369, brick=0x8e4e39, gateRed=0x7b372b
function hall(m:Model,w:number,d:number,levels:number,y:number,col:number,trim:number,step=3.95) {
  const h=step*levels+y
  m.box(0,-2.1,0,w,h+2.1,d,col,Skin.stone,.85,true)
  m.box(0,.03,0,w+.29,y+.43,d+.29,grey,Skin.stone)
  facade(m,w,d,(size,i)=>{
    const bays=Math.max(2,Math.round(size/(i%2?4.7:3.91)))
    for(let j=0;j<levels;j++) {
      const a=j*step+y
      glassRow(m,0,a+.92,0,size-1.84,step*.567,bays,porcelain,0x47636b,1.12)
      if(j>0)m.wall(0,a,.057,size,.18,trim)
    }
    m.box(0,h-.42,0,size+.43,.41,.73,trim)
  })
  m.box(0,h,0,w+.73,.21,d+.73,limestone)
  m.slab(0,h+.221,0,w-.58,d-.58,0x999d98,Skin.paving)
}

function doors(m:Model,w:number,h:number,col:number,y=.08) {
  m.box(0,y,.13,w+.46,h+.21,.29,col)
  const n=Math.round(w/2.5)
  line(n,w-w/n,x=>{
    m.wall(x,y+.06,.29,w/n-.17,h-.13,0x37525f,Skin.glass,2,2)
    m.box(x,y+.08,.33,.1,h-.12,.09,col)
    m.box(x,y+h*.73,.31,w/n,.106,.085,col)
    m.detail(()=>{for(const s of sides)m.box(x+s*.18,y+.93,.46,.049,.53,.052,0xe6bf80)})
  })
}

function planter(m:Model,x:number,z:number,w:number) {
  m.box(x,.08,z,w,.41,2.13,0xb8aa95,Skin.stone)
  m.box(x,.47,z,w+.17,.14,2.29,limestone)
  line(Math.floor(w),w-1,u=>m.ellipsoid(x+u,.6,z,.81,.74,1.08,0x70904d,7,4,true,Skin.foliage))
}

function first(m:Model) {
  hall(m,42.2,16.8,3,.29,0xe3d3b6,limestone,4.25)
  cornice(m,42.2,16.8,13.28,1.69,0x3a746b)
  m.slab(0,.068,14.7,45.3,13.55,0xd3c6ae,Skin.paving)
  m.at(0,0,8.4,0,()=>{
    line(10,40.4,x=>{
      m.box(x,.06,2.16,.63,12.86,.66,limestone,Skin.stone,.7)
      m.box(x,.06,2.16,.92,.95,.99,grey,Skin.stone)
      m.box(x,12.19,2.16,.95,.62,.93,porcelain)
    })
    for(const y of [4.38,8.63,12.88]) {
      m.box(0,y,1.52,42.52,.43,3.24,porcelain)
      if(y<10)railing(m,[-20.12,y+.42,2.62],[20.12,y+.42,2.62],.96,2.19)
    }
    m.box(0,12.94,1.5,42.84,.41,3.86,0x38635e)
    m.box(0,4.34,2.1,13.76,.73,4.72,limestone,Skin.stone)
    m.label(0,5.24,4.54,6.7,1.62,'教 一 楼','#8c3626','#ecdec2')
    doors(m,8.62,3.67,gateRed)
    for(const s of sides)planter(m,s*13.56,5.71,10.47)
    visitor(m,3.58,.074,8.33,.2,0x418074)
  })
}

function second(m:Model) {
  const cap=(w:number,d:number,h:number)=>{
    m.box(0,h,0,w+1.53,.28,d+1.65,0x68584b)
    roof(m,0,h+.3,0,w+2.3,d+2.36,3.26,{color:tile,ridge:0x9b9484,lift:.43})
  }
  m.slab(0,.073,11,49.42,16.8,0xccc2ad,Skin.paving)
  m.at(0,0,.35,0,()=>{
    hall(m,26.69,9.5,2,.64,chalk,grey,4.12)
    cap(27.45,9.5,9.02)
  })
  for(const s of sides) {
    m.at(19.15*s,0,0,Math.PI/2,()=>{
      hall(m,18.8,11.7,2,.64,chalk,grey,4.12)
      cap(18.8,11.7,9.05)
    })
    m.box(s*4.32,.18,6.48,.82,8.78,.85,chalk,Skin.stone)
    m.box(s*4.32,.12,6.48,1.12,.96,1.16,grey)
    bench(m,s*10,.076,6.25)
    planter(m,s*15.79,12.11,5.85)
  }
  m.box(0,4.52,6.07,9.52,.38,2.41,chalk)
  m.box(0,4.88,7,9.49,.86,.47,porcelain)
  m.box(0,.02,6,9.48,.63,1.98,grey)
  m.at(0,0,5.19,0,()=>doors(m,6.87,3.47,gateRed,.65))
  stairs(m,0,.074,8.59,9.49,.58,1.62,4,false,0)
  m.label(0,5.19,7.26,4.06,1.09,'教 二 楼','#903920','#e4e0cf')
  visitor(m,-3.5,.08,11.4,.18,0x7a3836)
}

/** Five levels of open corridors, deep eaves and red window frames. */
function third(m:Model) {
  m.slab(0,.081,9,64.7,18.51,0xcfc2ad,Skin.paving)
  const high=21.46
  m.box(0,-1,-3.55,60.8,high+1,9.51,chalk,Skin.stone,.77,true)
  m.box(0,.08,-3.57,61,5.29,9.67,0xbfb19e,Skin.stone)
  m.at(-.36,0,-10.19,0,()=>hall(m,37.32,4,5,.64,limestone,limestone,4.16))
  m.at(19,0,6.57,0,()=>hall(m,4,10.96,5,.61,limestone,limestone,4.15))
  for(const s of sides)m.at(s*25,0,2.25,0,()=>hall(m,10.7,2.26,5,.68,chalk,grey,4.15))
  facade(m,60.8,9.5,(w,i)=>{
    m.at(0,0,i===0?-3.55:i===2?3.55:0,0,()=>{
      if(i%2)return
      for(let k=0;k<5;k++) {
        glassRow(m,0,1.57+k*4.13,.12,w-3.4,2.16,14,grey,0x435869,1.39)
      }
    })
  })
  for(const s of sides)m.at(s*30.4,0,-3.55,s*Math.PI/2,()=>{
    for(let i=0;i<5;i++)glassRow(m,0,1.61+i*4.08,0,8.89,2.14,3)
  })
  for(const y of [5.07,9.18,13.29,17.4]) {
    m.box(0,y,3.26,58.5,.38,4.3,limestone,Skin.stone)
    m.box(0,y+.41,5.27,58,.24,.17,grey)
    m.box(0,y+1.41,5.27,58,.148,.21,porcelain)
    m.box(0,y+1.22,5.27,58,.084,.18,0xb8a478)
    line(31,57.5,x=>m.box(x,y+.61,5.27,.13,.83,.19,limestone))
    m.detail(()=>line(30,55.59,x=>m.box(x,y+.73,5.22,1.57,.31,.11,0xb9b29f)))
  }
  line(13,57.6,x=>{
    m.box(x,0,5.05,.61,high,.54,limestone,Skin.stone,.8)
    m.box(x,5.4,3.16,.54,.34,3.84,limestone)
    m.box(x,high-.62,3.16,.59,.86,4.42,limestone)
  })
  m.box(0,high,-1.24,62.36,.53,15.61,porcelain)
  m.slab(0,high+.55,-1.24,61.6,14.86,0x969e97,Skin.paving)
  m.at(1.1,0,6,0,()=>{
    m.box(0,.08,-2.41,15.6,5.17,4.83,grey)
    m.box(0,5.08,-.64,16.9,.45,5.44,0xb3aa9b)
    m.box(0,5.51,-.64,17.16,.16,5.68,grey)
    doors(m,15.13,4.02,gateRed,.94)
    m.box(0,.074,.65,16.1,.86,1.37,grey)
    line(4,15.18,x=>m.box(x,.9,.4,.59,4.21,.47,limestone,Skin.stone))
    stairs(m,0,.084,3.55,16.19,.85,2.2,5,true,0)
    m.label(0,9.43,-.45,5.48,1.5,'教 三 楼','#942c20','#ece1cd')
  })
  planter(m,-17,9,10)
  visitor(m,5.62,.083,11.38,Math.PI,0x8aafa8)
}

function fourth(m:Model,data:CampusData) {
  const outline=data.buildings.find(([id])=>id===T4.id)![2].map(p=>T4.local(...p))
  angularWing(m,outline,12.9,3,0xe6d8bd,0xb9a58c)
  // A strip of clerestory windows above the common central corridor.
  m.box(1,13.62,-.83,56,1.31,6.8,limestone)
  for(const s of sides)m.at(1,13.87,-.83+3.42*s,s<0?Math.PI:0,()=>{
    m.wall(0,0,0,54,.77,blue,Skin.glass,28,1)
  })
  m.box(1,14.91,-.83,56.83,.31,7.43,0x52867c)
  m.at(-26.35,0,-12.9,Math.PI,()=>{
    m.slab(0,.084,3.1,15.86,9.02,0xcec4ad,Skin.paving)
    m.box(0,3.47,1.4,8.43,.46,3.4,0xd8cfbd)
    m.box(0,3.92,1.4,8.74,.14,3.61,0x526a62)
    m.box(0,0,-.25,6.48,3.6,.7,limestone)
    doors(m,5.9,3.21,frame)
    for(const s of sides)m.column(3.68*s,.08,2.67,.18,3.42,limestone)
    m.label(0,4.03,3.27,5.45,1.08,'教 四 楼','#faf5df','#3b5c56')
  })
}

// Two lines of parked bicycles flank the central opening in front of No. 5.
function bicycles(m:Model) {
  for(const side of sides)for(let i=0;i<16;i++){
    if(i===6||side===1&&i===13||side===-1&&i===3)continue
    const c=[0x407c82,0x956948,0x397ba1,0xe1a52a,0x628a83,0x846756][(i+(side+1))%6]
    m.at(1.2+side*(5.04+i*1.18),.079,22.75+.16*Math.sin(i*4),.29+.15*Math.cos(i*1.8)+(i%4===1?Math.PI:0),()=>{
      bicycle(m,c,i%3!==2)
    })
  }
}

function fifth(m:Model) {
  // The concentric red inlay starts beyond the strip used for bicycles,
  // not at the door. Its end meets the short path to the round flowerbed.
  const brickRed=0xb86560
  const p=(r:number,a:number,h=.115):[number,number,number]=>
    [1.23+r*Math.sin(a),h,23.96+1.063*r*Math.cos(a)]
  m.slab(0,.075,20.39,108.8,7.41,0xbeb6a9,Skin.paving)
  m.slab(0,.073,13.8,107.1,6.79,0xc6bdac,Skin.paving)
  m.detail(()=>bicycles(m))
  const radii=[0,3.67,4.11,8.9,9.82,14.05,15.11,18.71,19.62,23.66,24.64]
  const segments=72
  for(let j=0;j<segments;j++) {
    const a=Math.PI*(j/segments-.5),b=a+Math.PI/segments
    for(let i=0;i<radii.length-1;i++){
      const r=radii[i],s=radii[i+1],c=i%2?brickRed:0xd5c4b3
      if(!i)m.tri(p(0,a),p(s,a),p(s,b),c)
      else m.quad(p(r,a),p(s,a),p(s,b),p(r,b),c,Skin.paving)
    }
  }
  for(let i=-4;i<=4;i++){
    const a=i*Math.PI/8
    const lo=i%2?9.35:19.2,hi=i%2?14.56:24.52
    const band=(l:number,r:number,b:number)=>{
      const q=(r:number,t:number)=>p(r,t,.136)
      m.quad(q(l,b-.413/l),q(l,b+.413/l),q(r,b+.413/r),q(r,b-.413/r),brickRed)
    }
    band(lo,hi,a)
    if(i%2)band(19.23,24.39,a)
  }
  m.slab(1.23,.081,51.63,3.25,4.31,0xd3c8b7,Skin.paving)
  for(const side of sides)for(const a of [1.387,1.021]){
    const [x,,z]=p(23.17,a*side)
    m.at(x,0,z,side*a,()=>{
      m.box(0,.115,0,6.87,.49,2.01,0x918477,Skin.stone)
      m.box(0,.598,0,6.79,.42,1.93,0x664a3c)
    })
  }
  m.at(1.1,0,-26.7,0,()=>{
    hall(m,20.2,31.6,6,.16,limestone,grey,3.93)
    m.box(0,23.87,-7,10,3.23,9.74,porcelain)
    m.box(0,27.1,-7,10.43,.32,10.12,grey)
    m.slab(0,27.44,-7,9.73,9.25,0x9a9e96)
  })
  m.at(0,0,-.35,0,()=>{
    hall(m,107.2,20.9,6,.06,chalk,porcelain,3.93)
    for(const s of sides)m.at(31*s,0,10.45,0,()=>{
      // Recessed window strips and the white ribs of the two wings.
      for(let j=0;j<5;j++){
        m.box(0,1.11+j*3.93,.26,38.34,2.54,.55,porcelain,Skin.stone)
        m.wall(0,1.19+j*3.93,.55,38.12,2.18,0x446574,Skin.glass,38,2)
        m.box(0,.99+j*3.93,.44,38.63,.18,.82,grey)
        m.detail(()=>line(6,37.97,x=>{
          m.box(x,.95+j*3.93,.95,.84,.56,.63,0xdcd6c5)
          m.wall(x,1.1+j*3.93,1.27,.52,.28,0x7d847d,Skin.grille,5,1)
        }))
      }
      line(6,38.39,x=>m.box(x,.23,.5,.96,19.59,.59,porcelain,Skin.stone))
      m.box(0,19.64,.26,39.02,.57,1.27,limestone,Skin.stone)
      m.box(s*18.16,23.82,-9.4,6,2.37,8.8,porcelain)
      m.box(s*18.16,26.19,-9.4,6.2,.18,9.1,0x687b71)
      line(4,25,x=>m.box(x,23.81,-13.8,3.22,.71,1.87,0xb7b7ac))
      m.detail(()=>line(9,30,x=>m.column(x,23.75,-5.71,.091,1.32,0xaaa594,6)))
    })
  })
  m.at(0,0,10.25,0,()=>{
    const jade=0x187771
    m.box(0,.08,.26,21.95,23.91,1.09,porcelain,Skin.stone)
    for(const s of sides) {
      m.box(s*9.97,0,.75,2.28,25.72,1.98,limestone,Skin.stone)
      m.box(s*9.97,25.62,.75,2.61,.32,2.32,porcelain)
      for(let j=0;j<6;j++)m.wall(s*9.97,2.2+j*3.92,1.76,.93,1.19,0x425c62,Skin.glass,2,1)
    }
    m.wall(0,.51,.84,16.83,15.06,0x466467,Skin.glass,13,8,.71)
    line(12,16.8,x=>m.box(x,0,1,.099,15.52,.21,frame))
    for(let i=0;i<4;i++)m.box(0,4.9+i*3.5,1,16.89,.15,.23,frame)
    m.box(0,4.62,2.2,16.52,1.52,4.69,jade)
    m.box(0,4.47,2.21,16.72,.18,4.84,limestone)
    m.box(0,6.14,2.21,16.78,.15,4.82,limestone)
    m.box(0,21.38,.63,17.56,4.21,1.25,jade)
    m.box(0,25.57,.6,17.93,.25,1.58,limestone)
    m.label(0,19.95,.857,13.71,2.14,'自  强     弘  毅','#604127','transparent')
    m.label(0,17.38,.857,13.71,2.14,'求  是     拓  新','#604127','transparent')
    m.label(0,5.4,4.59,9.12,1.39,'第 五 教 学 楼','#fae2a1','transparent')
    m.at(0,0,1.25,0,()=>doors(m,15.9,3.42,gateRed,.995))
  })
  m.box(0,.06,13.63,17.3,.93,4.58,0xd1c6b6,Skin.paving)
  stairs(m,0,.079,18.74,17.25,.91,2.87,7,false,.076)
  for(const s of sides) {
    m.box(s*25.5,.02,14.04,28,.57,6.43,0xb0a89b,Skin.stone)
    m.box(s*25.5,.58,14.04,28.26,.19,6.74,limestone)
    m.slab(s*25.5,.79,14.04,27.49,6.23,0x738543,Skin.foliage)
    m.box(s*25.5,.775,17.03,27.66,.47,.57,0x587339,Skin.foliage)
    line(6,23,u=>m.ellipsoid(s*25.5+u,.78,14.08,1.81,1.18,1.81,0x749044,8,4,true,Skin.foliage))
    bench(m,12.85*s,.085,18.05)
    visitor(m,3.1*s,.12,21.8+s*1.37,-s*.3,s===1?0x326675:brick)
  }
}

function sixth(m:Model) {
  hall(m,52,16.4,4,.34,0xe2dacb,limestone,4.16)
  cornice(m,52,16.4,17.16,1.18,0x526f6e)
  m.slab(0,.082,12.63,52.13,10.84,0xd6c9ad,Skin.paving)
  for(const s of sides)m.at(0,0,8.22*s,s<0?Math.PI:0,()=>{
    for(const d of sides){
      m.box(19.97*d,.12,.34,2.06,17.12,.74,brick,Skin.brick)
      m.wall(19.97*d,1.47,.74,.61,14.1,frame,Skin.glass,1,12)
      m.box(19.97*d,16.75,.4,2.41,.52,1.11,limestone)
    }
    for(const y of [4.58,8.74,12.88])m.box(0,y,.26,40.28,.27,.77,porcelain)
    m.box(0,0,.25,12.4,19.34,1.19,0xb0654a,Skin.brick)
    m.wall(0,1.15,.91,9.51,15.08,0x39636d,Skin.glass,7,7)
    line(6,9.5,x=>m.box(x,0,1,.41,16.82,.46,limestone))
    m.box(0,4.04,1.78,13.38,.52,4.13,porcelain)
    m.box(0,4.55,1.78,13.59,.17,4.29,0x42675f)
    m.box(0,19.09,.29,13,.51,1.8,limestone)
    m.label(0,17.78,.94,7.39,2.39,'教 六 楼','#ffeed3','transparent')
    m.at(0,0,1.22,0,()=>doors(m,9.41,3.79,frame))
    if(s>0)for(const d of sides)planter(m,d*12.99,4.75,9.7)
  })
}

export function* teachingBuildings(data:CampusData) {
  const rooms:[Site,(m:Model,data:CampusData)=>void][]=[[T1,first],[T2,second],[T3,third],[T4,fourth],[T5,fifth],[T6,sixth]]
  for(const [f,draw] of rooms) {
    const m=new Model()
    m.at(f.x,f.base,f.z,f.yaw,()=>draw(m,data))
    yield m
  }
}
