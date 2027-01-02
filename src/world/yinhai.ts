import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { roofRoom } from './estate.ts'
import { gable } from './outbuildings.ts'

type Edge=Block['edges'][number]
const ivory=0xf2e6c9,salmon=0xba7568,bronze=0x484348
export const stairs=[[-22.186,11.139,11.421,8.776],[.644,-1.724,9.364,7.811],[22.73,-14.213,9.898,7.662]]

// The two outer flats on each of the three south elevations have a
// semicircular balcony. The rail stays inside the rounded slab. A few
// of the balconies in the street photos have been enclosed.
function roundBalcony(m:Model,b:Block,u:number,side:number){
  const n=8,radius=1.634
  const arc=(i:number,l:number,y:number):V3=>{
    const a=(i/n-.5)*Math.PI
    return [u+l*Math.sin(a),y,.071+l*Math.cos(a)]
  }
  for(let j=1;j<=b.floors;j++){
    const y=b.y+b.pitch*j
    const blind=(j+(side>0?1:4))%7===0
    const band=(r:number,base:number,height:number,col:number,skin:number)=>{
      for(let i=0;i<n;i++)
        m.quad(arc(i,r,base),arc(i+1,r,base),arc(i+1,r,base+height),arc(i,r,base+height),col,skin,1,1)
    }
    const rim=(h:number)=>Array.from({length:n+1},(_,i)=>arc(i,radius,h))
    m.cap(rim(y),ivory,Skin.render)
    m.cap(rim(y-.237).reverse(),0x9d8c77,Skin.render)
    band(radius,y-.237,.237,ivory,Skin.slip)
    if(j===b.floors)continue
    band(radius-.095,y,1.061,bronze,Skin.curtain)
    if(blind)band(radius-.126,y+1.061,b.pitch-1.289,0x879796,Skin.curtain)
    m.detail(()=>{
      band(radius-.027,y+1.025,.087,0x5b5250,Skin.metal)
      for(let i=1;i<n;i+=2){
        const [x,,z]=arc(i,radius-.084,y)
        m.box(x,y,z,.054,blind?b.pitch-.236:1.083,.054,blind?0xd4ccba:bronze,Skin.metal)
      }
    })
  }
}

export function yinhaiWall(m:Model,b:Block,e:Edge,s:District,c:number){
  const {width:w}=e,{low,y,h,pitch,floors}=b,base=y+pitch*3
  m.wall(0,low-1.47,0,w,base-low+1.47,salmon,Skin.slip)
  m.wall(0,base,0,w,h+.51-base,s.wall,Skin.slip)
  const windows=(u:number,width:number,n:number,skin:number)=>{
    const red={...b,h:base,floors:3}
    windowBays(m,red,e,n,skin,salmon,u,.025,width)
    // Keep the same UV origin as the red plinth. Restarting at zero
    // gives two first floors in the evening lighting pattern.
    const k=m.index(),l=u-width/2,r=u+width/2,normal:V3=[0,0,1]
    m.vertex([l,base,.025],normal,s.wall,skin,0,3)
    m.vertex([r,base,.025],normal,s.wall,skin,n,3)
    m.vertex([r,h,.025],normal,s.wall,skin,n,floors)
    m.vertex([l,h,.025],normal,s.wall,skin,0,floors)
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
  }
  if(c>.96&&w>14){
    for(const t of [-1,1]){
      const u=w*.284*t
      windows(w*.278*t,w*.444,3,Skin.academic)
      roundBalcony(m,b,u,t)
      m.box(1.044*t,y,.287,.217,h-y+.515,.638,ivory,Skin.slip)
      m.detail(()=>{
        const x=u-t*2.257
        for(let j=1;j<floors;j++){
          m.box(x,y+j*pitch+.129,.342,1.184,.16,.788,ivory,Skin.render)
          if((j+t)%5!==0)m.wall(x,y+j*pitch+.291,.664,.905,.66,0xddd9ca,Skin.compressor,1,1)
        }
      })
    }
    // Narrow, deep landings between the stacks.
    m.wall(0,y,.036,1.959,h-y,0x8e836f,Skin.ceramic)
    for(let j=1;j<=floors;j++)m.box(0,y+j*pitch-.297,.271,2.221,.303,.61,ivory,Skin.slip)
    const sill=highestGround(b,e,0,1.667)+.107
    m.box(0,sill-.534,1.09,3.998,.562,2.271,0xa69889,Skin.granite)
    m.wall(0,sill,.648,2.084,2.673,0x3c4749,Skin.curtain,2,1)
    m.box(0,y+pitch,.913,4.661,.225,1.986,ivory,Skin.render)
  }else if(c<-.91&&w>14){
    windows(0,w-.349,Math.round(w/3.476),Skin.facade)
    for(const t of [-1,1])m.box(w*.304*t,y,.122,.202,h-y+.237,.341,ivory,Skin.slip)
  }else if(w>5){
    windows(w*.156,Math.min(5.441,w*.641),2,Skin.facade)
    m.box(-w*.23,y,.144,.123,h-y+.054,.324,0xada495,Skin.metal)
  }else if(w>3.81)windows(0,3.787,1,Skin.academic)
  m.box(0,h-.189,.072,w+.089,.264,.182,ivory,Skin.slip)
}

export function yinhaiRoof(m:Model,s:District){
  for(const [x,z,w,d] of stairs){
    roofRoom(m,x,z,w-.48,d-.42,2.892,s.wall,0xb58a76)
    m.at(x,3.169,z,Math.PI/2,()=>gable(m,d,w,1.544,0xb84436,ivory,Skin.standingSeam))
  }
  for(const [x,z,w,d] of [[-26.63,1.159,7.541,6.66],[-2.436,-8.424,6.06,4.255],[19.327,-20.65,6.012,4.067]]){
    roofRoom(m,x,z,w,d,1.217,s.wall,0x595856)
  }
}
