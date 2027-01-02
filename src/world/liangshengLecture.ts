import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V3 } from './math.ts'
import { lecture, arcPoint } from './liangshengPlan.ts'
import { mark } from './liangshengName.ts'
import { ink, ems, name, under } from './liangshengTower.ts'
import { cap, chalk, pearl } from './fengyuanWings.ts'

const {r,x,z,angle,groups}=lecture,open=.102
const g=(angle-open)/groups
const stone=0x9d9c90,shoulder=7.046,lintel=9.514,coping=11.437,rim=12.649
function at(m:Model,a:number,radius:number,fn:()=>void){
  const [u,v]=arcPoint(a,radius)
  m.at(u,0,v,-a,fn)
}
function pt(a:number,y:number,radius=r):V3{
  const [u,v]=arcPoint(a,radius)
  return [u,y,v]
}

function nameBand(m:Model){
  // Keep the lettering on the arc at the right of the drum, by the
  // two open balconies. The emblem is just left of the fourth pair.
  const h=10.432
  at(m,1.038,r+.164,()=>m.at(0,h,0,0,()=>ems(m,.692)))
  for(let i=0;i<name.length;i++){
    const a=.991-i*.039
    // Intersect the sign axis with the polygonal drum, then tangent
    // the back of the raised lettering to that particular tile panel.
    const middle=open+(Math.floor(4*(a-open)/g)+.5)*g/4
    const radial=(r+.141)*Math.cos(g/8)/Math.cos(a-middle)
    const [x,z]=arcPoint(a,radial+.008)
    m.at(x,h,z,-middle,()=>mark(m,i,i===2?1.437:i<2?1.013:.978))
  }
  const chunks=['Economics','and','Management','School']
  const w=[1.936,.735,2.534,1.256]
  let l=.568
  for(let i=0;i<4;i++){
    at(m,l-w[i]/(2*r),r+.195,()=>m.label(0,h+.188,.021,w[i],.456,chunks[i],ink,'transparent'))
    l-=(w[i]+.04)/r
  }
  at(m,.497,r+.212,()=>m.label(0,h-.289,.029,4.19,.443,under,ink,'transparent'))
}

function pair(m:Model,a:number,index:number){
  const width=2*r*Math.tan(g/2)
  at(m,a,r,()=>{
    m.box(0,lintel-.059,.048,width,.13,.483,pearl,Skin.longSlip)
    m.box(0,8.642,.011,width,.058,.272,0x938f86)
  })
  // Divide the arc before placing each window so both jambs sit the
  // same distance from the wall, even at the seam between two segments.
  for(const s of sides)at(m,a+s*g*.25,r,()=>{
    const sill=1.097,h=7.062,step=h/8
    m.wall(0,sill-.039,.027,1.917,h+.159,0x635f57)
    m.wall(0,sill,.061,1.771,h,0x16362d,Skin.glass,1,1)
    m.wall(0,sill,.072,1.771,step*1.74,0x32524b,Skin.glass,1,1)
    m.wall(0,sill+step*6,.069,1.771,step*.428,0x284d43,Skin.glass)
    if(index===1&&s<0)m.wall(0,sill+step*5,.084,1.789,step,0x666960,Skin.louver)
    m.box(0,sill-.118,.08,2.018,.113,.274,0xaaa59c)
    m.detail(()=>{
      for(const t of sides){
        m.box(.918*t,sill,.077,.067,h+.07,.112,0x9f9d86)
        m.box(1.037*t,shoulder,.057,.168,1.449,.192,pearl,Skin.longSlip)
      }
      m.box(0,8.24,.081,2.232,.259,.209,pearl,Skin.longSlip)
      m.wall(0,8.509,.066,2.226,.029,0x938c7d)
      line(7,6*step,y=>m.box(0,y+sill+.5*h,.098,1.829,.064,.087,0x80856b))
    })
  })
  at(m,a-g/2,r+.03,()=>{
    m.box(0,.019,0,.714,shoulder-.019,.316,stone,Skin.smallSlip)
    m.box(0,shoulder,0,.718,lintel-shoulder,.336,chalk,Skin.longSlip)
  })
}

function openSide(m:Model){
  // The two grey balcony rails stop short of the entrance wall. Both
  // slab ends continue around the flat face before meeting the canopy.
  m.at(x,0,z+r,Math.PI/2,()=>{
    for(let i=0;i<2;i++){
      const y=i*4.511+1.114
      m.box(1.836,y-.519,-1.612,3.861,.524,3.397,stone,Skin.smallSlip)
      m.box(1.74,y,-1.876,3.472,3.635,.206,0x355356,Skin.curtain)
      for(let k=0;k<3;k++)m.box(1.844,y+.342*k+.351,.05,3.669,.066,.071,0x363f3d)
      m.detail(()=>line(5,3.504,u=>m.box(1.806+u,y,.061,.05,1.087,.052,0x394341)))
    }
    m.box(3.541,-.778,-.1,.686,12.129,.231,pearl,Skin.smallSlip)
    m.box(8.845,-1.357,-1.449,10.47,12.591,2.902,stone,Skin.smallSlip)
  })
  for(const y of [1.079,5.575]){
    at(m,open*.5,r,()=>{
      m.box(0,y-.634,-1.527,3.32,.635,3.302,stone,Skin.smallSlip)
      m.box(0,y,-2.814,3.017,4.033,.264,0x304448,Skin.curtain)
      for(let k=0;k<3;k++)m.box(0,y+.342*k+.351,.097,3.149,.066,.071,0x384743)
      line(4,2.917,u=>m.box(u,y,.094,.056,1.134,.081,0x393d36))
    })
  }
}

export function auditorium(m:Model){
  const count=4*groups
  // Concentric stepped caps on the parapet. The low roof behind them
  // slopes gently towards the office wing.
  for(let j=-2;j<count;j++){
    const a=j<0?(2+j)*open/2:open+j*g/4,b=j<0?(3+j)*open/2:open+(j+1)*g/4
    const band=(base:number,y:number,radius:number,col:number,skin:number=Skin.smallSlip)=>{
      m.quad(pt(b,base,radius),pt(a,base,radius),pt(a,y,radius),pt(b,y,radius),
        col,skin,(b-a)*radius,y-base,.906)
    }
    if(j>=0){
      band(-.713,shoulder,r,stone)
      band(1.941,2.017,r+.024,0x777772,Skin.granite)
      band(shoulder,lintel,r,pearl,Skin.longSlip)
      band(8.617,8.706,r+.109,cap)
    }
    band(lintel-.07,coping-.051,r+.141,pearl,Skin.longSlip)
    band(coping-.212,coping,r+.269,cap,Skin.granite)
    band(coping-.23,rim-.058,r-.631,chalk,Skin.longSlip)
    band(rim-.178,rim,r-.49,cap)
    m.quad(pt(b,coping,r+.269),pt(a,coping,r+.269),pt(a,coping,r-.673),pt(b,coping,r-.673),cap)
    m.tri(pt(b,rim,r-.488),pt(a,rim,r-.488),[x,coping-.098,z],0x8e8a80,Skin.granite)
    m.detail(()=>{
      if(j%2===0)m.beam(pt(a,rim+.034,r-.588),[x,coping-.085,z],.045,cap,4)
    })
  }
  m.box(x-13.471,-1.614,z,26.945,coping+1.521,.547,pearl,Skin.smallSlip)
  for(const a of [0,angle]){
    const h=a===0?lintel-.07:.014
    m.quad([x,h,z],pt(a,h,r+.141),pt(a,coping,r+.141),[x,coping-.087,z],pearl,Skin.longSlip,r,coping-h)
    m.tri([x,coping-.1,z],pt(a,coping-.012,r-.59),pt(a,rim,r-.49),pearl)
  }
  m.box(x-.623,-1.11,z+12.846,1.246,coping+.791,25.692,stone,Skin.smallSlip)
  for(let i=0;i<groups;i++)pair(m,open+g*(i+.5),i)
  openSide(m)
  nameBand(m)
}
