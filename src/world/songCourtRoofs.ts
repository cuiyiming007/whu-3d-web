import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { line, sides, turns } from './details.ts'
import { terrace } from './contextRoof.ts'
import { hippedTiles, tileBand } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'
import { white, room } from './songDormWalls.ts'
import { slate, soffit, tile } from './songCourtWalls.ts'

function penthouse(m:Model,x:number,z:number,w:number,d:number,h:number){
  m.box(x,.072,z,w,h,d,0xe0dccc,Skin.render)
  m.box(x,h,z,w+.318,.216,d+.304,0xcac7ba,Skin.washed)
  m.slab(x,h+.234,z,w-.356,d-.361,0x908f83,Skin.membrane)
  m.at(x,.071,z+d/2,0,()=>{
    m.wall(.171,0,.012,1.289,h-.163,slate,Skin.louver,1,h)
    if(w>4.11)room(m,-1.417,h*.278,.893,h*.514,2)
  })
}

function raisedFloor(m:Model,x:number,z:number,w:number,d:number,pitch:number){
  m.box(x,.051,z,w,pitch,d,0xe4dfd3,Skin.smallSlip)
  const n=Math.round(w/7.662),dx=w/n
  for(const s of sides)m.at(x,0,z+d*.5*s,s<0?Math.PI:0,()=>{
    line(n,w-dx,a=>{
      for(const t of sides){
        room(m,a+t*dx*.164,.921,.283*dx,1.606,3)
        room(m,a+t*dx*.409,.964,.073*dx,1.507,1)
      }
    })
  })
  m.at(x,pitch,z,0,()=>{
    m.box(0,-.237,0,w+.942,.244,d+.978,soffit,Skin.render)
    tileBand(m,w+1.16,d+1.16,w-2.984,d-2.984,.883,tile,Skin.sheet)
    m.box(0,.013,0,w-2.958,.877,d-2.961,0xaeaba1)
    m.slab(0,.908,0,w-3.475,d-3.42,0x7f817a,Skin.membrane)
  })
}

// A concrete raking beam. The soffit is parallel to the top face and
// the vertical ends seat on a horizontal tie at the base of each triangle.
export function rake(m:Model,x:number,y:number,z:number,u:number,h:number,v:number,
    width:number,depth:number,col:number){
  const l=Math.hypot(u-x,v-z)
  m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
    const a=l/2,b=width/2
    const p=(s:number,t:number,k=0):V3=>[s*a,(s<0?y:h)+depth*k,t*b]
    m.quad(p(-1,1),p(1,1),p(1,1,1),p(-1,1,1),col)
    m.quad(p(1,-1),p(-1,-1),p(-1,-1,1),p(1,-1,1),col)
    m.quad(p(-1,1,1),p(1,1,1),p(1,-1,1),p(-1,-1,1),col)
    m.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col)
    m.quad(p(-1,-1),p(-1,1),p(-1,1,1),p(-1,-1,1),col)
    m.quad(p(1,1),p(1,-1),p(1,-1,1),p(1,1,1),col)
  })
}

function roofLantern(m:Model,y:number,w:number,rod=false){
  const post=.473,a=(w-post)/2,tie=y+1.911
  m.box(0,y-.873,0,w+.218,1.266,w+.232,soffit,Skin.render)
  m.slab(0,y+.408,0,w-.357,w-.4,0x828078,Skin.membrane)
  for(const r of turns)m.at(0,0,0,r,()=>{
    m.box(-a,y+.308,a,post,1.796,post,white,Skin.render)
    m.box(0,tie,a,w,.322,post,white,Skin.render)
    rake(m,-a,tie+.089,a,0,tie+2.475,0,.438,.459,white)
  })
  if(rod)m.detail(()=>m.column(0,tie+2.809,0,.049,1.088,0x8d8e87,5))
}

export function courtRoof(m:Model,b:Block){
  const {n,entry:{frame:f}}=b.style.song!
  const worn=n<9
  terrace(m,b,worn?0xd8c6a6:0xc8c4b6,worn?0xacaa98:0x8b897f,worn?undefined:n===12?0x566266:tile)
  m.at(f.x,b.h,f.z,f.yaw,()=>{
    if(n===4){
      m.box(0,.061,-8.957,8.211,.764,16.16,0xada796,Skin.washed)
      m.slab(0,.839,-8.957,7.706,15.675,0x7c7d73,Skin.membrane)
      for(const s of sides)penthouse(m,s*7.493,-11.337,3.399,5.006,1.863)
    }
    if(n===5)penthouse(m,-3.676,-7.663,4.312,3.247,1.487)
    if(n===6)penthouse(m,-4.395,-3.883,3.931,4.106,1.557)
    if(n===9||n===10){
      m.at(34.55,.619,4.976,0,()=>hippedTiles(m,6.331,17.395,1.287,tile,soffit))
      m.at(-14.123,.566,-3.947,0,()=>hippedTiles(m,6.011,19.473,1.237,tile,soffit))
      penthouse(m,7.48,-8.487,4.626,3.243,1.947)
    }
    if(n===12){
      m.at(0,.913,-8.767,0,()=>hippedTiles(m,21.467,10.44,2.468,0x586367,soffit))
      for(const s of sides){
        m.at(s*20.765,.634,-23.721,-s*.745,()=>hippedTiles(m,5.42,3.731,.906,tile,soffit))
        penthouse(m,s*2.425,-14.802,3.884,3.241,1.856)
      }
    }
    if(n===15){
      raisedFloor(m,-.563,-8.784,27.83,17.861,b.pitch)
      for(const s of sides)penthouse(m,s*15.927,-8.906,3.416,5.92,3.818)
    }
    if(n===16){
      m.at(0,0,-4.731,0,()=>roofLantern(m,.931,7.622))
      penthouse(m,.517,-13.867,5.716,4.611,2.481)
    }
    if(n===17){
      raisedFloor(m,-14.56,-9.016,37.839,17.921,b.pitch)
      m.at(-.393,0,-4.198,0,()=>roofLantern(m,b.pitch+.861,7.346,true))
      penthouse(m,6.723,-5.93,3.999,5.562,4.816)
      penthouse(m,-31.286,-9.421,4.212,5.861,4.416)
    }
  })
}
