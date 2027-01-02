import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { condenser, officeWindow } from './campusFittings.ts'
import { bonnet, bronze, clockTower, join, pane, porcelain, recessed, tiledBand, waist } from './humanitiesTower.ts'
import {
  backWing, clockAxis, eastPads, end, endPier, face, farWall, lower, parapet, raised, recess,
  rearHall, reveal, sideTop, terrace,
} from './humanitiesPlan.ts'
import { humanPorch } from './humanitiesPorch.ts'
import type { Context } from './collegeParts.ts'

const rear=-4.238
const levels=[-3.844,-.361,3.301,6.804,11.246,14.852,18.403,21.948]

// Asymmetrical window positions leave the front of the stair shafts blank.
function westEdge(m:Model,s:number){
  const w=end-endPier,x=(end+endPier)/2*s
  for(let i=1;i<levels.length-1;i++){
    const h=levels[i]
    m.wall((reveal+end)*s/2,h,.028,end-reveal,.046,join)
    if(i<6){
      if(i<=4)officeWindow(m,26.289*s,h-2.615,1.284,1.563,2,pane,bronze)
      if(i>2)officeWindow(m,x,h-2.593,1.298,1.543,2,pane,bronze)
    }
  }
  for(const v of [reveal+1.445,endPier])m.wall(v*s,lower,.018,.043,22.296,join)
  m.wall(s*endPier,18.388,.026,.041,3.741,join)
  officeWindow(m,x,21.338,w-1.879,1.041,5,pane,bronze)
  m.at(x,0,.013,0,()=>waist(m,w,23.131))
  // A sloping return between the tall end tower and the open roof terrace.
  const low=reveal+1.455,high=endPier+.09
  const a=s*low,b=s*high
  const p=terrace,q=23.462
  if(s>0)m.tri([a,p,.017],[b,p,.017],[b,q,.017],porcelain,Skin.ceramic)
  else m.tri([b,p,.017],[a,p,.017],[b,q,.017],porcelain,Skin.ceramic)
  m.beam([a,p-.04,-.103],[b,q-.04,-.103],.169,porcelain,4)
  m.beam([a,p-1.086,.044],[b,q-1.085,.044],.021,join,4)
  m.wall(s*(low+reveal)/2,18.63,.052,.032,1.102,join)
}

function endTower(m:Model,s:number){
  const span=end-endPier,x=s*(end+endPier)/2,depth=7.273,z=face-depth/2
  m.box(x,terrace-.229,z,span,5.154,depth,porcelain,Skin.ceramic,.911)
  for(const i of sides)for(const j of sides)
    m.box(x+i*(span/2-.433),23.24,z+j*(depth/2-.504),.995,sideTop-23.24,1.173,porcelain,Skin.ceramic)
  m.at(x,0,z,0,()=>bonnet(m,span-.443,depth-.46,sideTop+1.007,1.419,1.228,1.771))
  m.at(s*end,0,z,s*Math.PI/2,()=>officeWindow(m,0,21.211,5.384,1.141,5,pane,bronze))
  m.at(s*endPier,0,z,-s*Math.PI/2,()=>{
    for(const j of sides)officeWindow(m,j*1.253,21.16,2.033,1.151,2,pane,bronze)
  })
}

function lowTower(m:Model,s:number){
  const x=s*33.808,z=27.94,w=6.898,d=6.282
  m.box(x,-.31,z,w,4.107,d,porcelain,Skin.ceramic,.767)
  for(const i of sides)m.box(x+(w/2-.567)*i,-.315,z,1.175,5.989,d+.092,porcelain,Skin.ceramic,.764)
  m.at(x,0,z,0,()=>bonnet(m,w-.449,d-.435,5.961,1.335,.897,1.781))
  m.at(x,0,z+d*.5,0,()=>{
    officeWindow(m,0,1.121,4.372,.937,6,pane,bronze)
    m.box(0,3.144,.044,4.782,.607,.291,porcelain,Skin.ceramic)
  })
}

function flank(m:Model,s:number){
  const d=face-rear,w=end-reveal,c=(end+reveal)*.5*s
  const v=(face+rear)/2
  // The long return steps up behind the front wing. Its inner wall has
  // paired cooling units on the two rows just above the west bridge.
  m.box(c,lower-1.346,v,w,terrace-lower+1.123,d,porcelain,Skin.ceramic,.795)
  m.slab(c,terrace-.209,v,w,d,0xada9a1,Skin.membrane)
  for(const j of sides){
    m.box(c+s*j*(w*.5-.098),terrace-.287,v,.21,.288,d,porcelain)
    m.box(c,terrace-.285,v+j*(d/2-.089),w,.292,.192,porcelain)
  }
  m.at(0,0,face,0,()=>westEdge(m,s))
  const run=face-16.168
  m.at(reveal*s,0,face-run*.5,-s*Math.PI/2,()=>{
    for(const y of [parapet+.128,15.072]){
      line(4,10.038,x=>{
        officeWindow(m,x,y+.593,1.33,1.781,2,pane,bronze)
        condenser(m,x+.123,y+.227,1,true)
      })
      m.wall(0,y-.081,.022,run,.051,join)
    }
    for(const z of [17.412,21.374,26.045])m.at((z-face+run*.5)*s,0,0,0,()=>{
      m.wall(0,raised,.022,2.857,3.265,pane,Skin.glass,2,2)
      m.box(0,raised+3.314,.047,2.986,.239,.338,bronze)
    })
    const j=s>0?'政治与公共管理学院':'艺术学院'
    m.label((21.374-face+run*.5)*s,4.38,.221,2.903,.196,j,'#e9d5a3','transparent')
  })
  m.at(end*s,0,v,s*Math.PI/2,()=>{
    for(let j=0;j<7;j++){
      const h=levels[j],y=h+(levels[j+1]-h)*.5
      if(j<6)m.wall(0,h,.016,d,.041,join)
      line(9,29.626,(u,i)=>{
        const x=s*u
        if(i===0&&(j<3||j===6))return
        if(i===1&&j===0)return
        if(j===6){
          if(i===1||i===4||i===7)
            officeWindow(m,x+1.019*s,20.649,6.052,1.902,5,pane,bronze)
          return
        }
        if(j===5&&i>4&&i<8){
          if(i===6)officeWindow(m,x,y-.946,9.614,1.877,10,pane,bronze)
          return
        }
        officeWindow(m,x,y-.82,1.402,1.585,2,pane,bronze)
        if((i+j*2)%5<2)condenser(m,x+.489,y-1.45)
      })
    }
    for(let i=1;i<9;i++)m.wall((i-4.5)*3.713,lower,.023,.029,21.991,join)
  })
  m.at(c,0,rear,Math.PI,()=>{
    for(let j=0;j<7;j++){
      const y=levels[j]+.928
      if(j===6)officeWindow(m,0,y,11.763,1.948,10,pane,bronze)
      else line(4,10.367,x=>officeWindow(m,x,y,1.425,1.624,2,pane,bronze))
    }
    m.at(0,22.817,.152,0,()=>tiledBand(m,w+.028,1.326))
  })
  // Shallow roof courts are open almost to the inside of each end tower.
  // Only the narrow outer spine continues back at the higher level.
  const z=23.391,span=end-endPier,hx=s*(end+endPier)/2
  const upper=(l:number,r:number,b:number,f:number)=>{
    const x=(l+r)/2*s,v=(b+f)/2
    m.box(x,18.394,v,r-l,4.866,f-b,porcelain,Skin.ceramic,.926)
    m.slab(x,23.276,v,r-l-.058,f-b-.047,0xaeadac,Skin.membrane)
  }
  upper(endPier,end,rear,z)
  upper(reveal,endPier,rear,farWall)
  m.at(hx,0,(rear+z)/2,0,()=>{
    const d=z-rear
    for(const i of sides){
      m.at(i*(span/2-.168),0,0,Math.PI/2*i,()=>{
        if(i!==s){
          for(const [b,f] of [[rear,recess],[farWall,z]]){
            const x=i*((rear+z-b-f)/2)
            m.at(x,22.931,.326,0,()=>tiledBand(m,f-b,1.271))
            m.box(x,23.126,.038,f-b,1.098,.262,porcelain,Skin.ceramic)
          }
          m.at(i*(rear-farWall)/2,0,.168,0,()=>
            officeWindow(m,0,20.041,z-farWall-.369,1.927,7,pane,bronze,.678))
        }else{
          m.at(0,22.931,.325,0,()=>tiledBand(m,d,1.271))
          m.box(0,23.126,.038,d,1.098,.262,porcelain,Skin.ceramic)
        }
      })
    }
  })
  m.at(s*(endPier+reveal)/2,0,farWall,0,()=>{
    m.at(0,22.65,.196,0,()=>tiledBand(m,endPier-reveal+.009,1.418))
    m.box(0,23.193,-.113,endPier-reveal,.796,.246,recessed)
    m.box(0,23.194,recess-farWall,endPier-reveal,.811,.247,recessed)
  })
  m.detail(()=>{
    for(const x of [reveal+.144,endPier-.173])
      m.box(s*x,terrace-.199,(face+farWall)/2,.191,.19,face-farWall,0x97958f,Skin.granite)
    for(const k of [face-.21,farWall+.206])
      m.box(s*(reveal+endPier)/2,terrace-.202,k,endPier-reveal,.21,.256,0x95948e)
    m.box(s*reveal,23.212,(recess+rear)/2,.358,.911,recess-rear+.13,0x355253,Skin.roof)
  })
  endTower(m,s)
  m.at(c,0,rear,Math.PI,()=>{
    for(const sign of sides){
      const xx=sign*(w/2-.247)
      m.box(xx,-3.74,.068,.191,26.466,.191,recessed,Skin.ceramic)
    }
  })
  lowTower(m,s)
}

function auditorium(m:Model){
  const roof=-.686
  for(const [l,r,b,f] of eastPads){
    m.box((r+l)/2,lower-1.148,(b+f)/2,r-l,roof-lower+1.148,f-b,0xd1cfc7,Skin.ceramic,.812)
    m.slab((r+l)/2,roof+.031,(b+f)/2,r-l-.276,f-b-.045,0xbbb7ac,Skin.paving)
    m.box((r+l)/2,roof-.074,b+.081,r-l,.461,.23,recessed)
    for(const s of [l,r])m.box(s,roof-.049,(b+f)/2,.24,.433,f-b,recessed)
  }
  m.at((rearHall.l+rearHall.r)/2,0,rearHall.b,Math.PI,()=>{
    line(8,22.326,x=>officeWindow(m,x,-3.317,1.652,1.519,2,pane,bronze))
    m.box(0,-1.243,.027,26.87,.163,.288,porcelain)
  })
  const [l,r,b,f]=backWing
  const z=(b+f)*.5,x=(l+r)*.5
  m.box(x,lower-1.094,z,r-l,1.628-lower,f-b,porcelain,Skin.ceramic,.697)
  m.box((l+27.57)*.5,lower-1.094,-22.366,27.57-l,1.55-lower,1.729,porcelain,Skin.ceramic)
  m.slab(x,.571,z,r-l,f-b,0x98978f,Skin.paving)
  for(const s of sides){
    m.at(x,0,s>0?f:b,s<0?Math.PI:0,()=>{
      m.box(0,.417,0,r-l,.653,.214,porcelain)
      line(7,20.241,(u,j)=>{
        if(j<=4&&s>0)return
        officeWindow(m,u,-2.826,1.36,1.577,2,pane,bronze)
      })
    })
  }
  m.at(r,0,z,Math.PI/2,()=>line(3,7.934,u=>officeWindow(m,u,-2.283,1.492,1.358,2,pane,bronze)))
}

export function humanities({m}:Context){
  m.at(clockAxis,0,0,0,()=>{
    auditorium(m)
    for(const s of sides)flank(m,s)
    clockTower(m)
    humanPorch(m)
  })
}
