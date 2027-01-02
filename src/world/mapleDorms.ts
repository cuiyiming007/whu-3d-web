import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { mapleThreeWall } from './mapleThree.ts'
import { mapleBalcony, doubleBlock, mapleThree, mapleThreeFace, mapleFourteen, mapleCourt, forecourt, mapleTwo, mapleTwelve } from './mapleDormPlan.ts'
import { pave } from './pavement.ts'
import { shade } from './math.ts'

const ash=0x989991,iron=0x727779,light=0xebece7,cement=0xb9bab5
type Edge=Block['edges'][number]

// The renovated balcony frame spans a pair of rooms. A shallow
// partition stops short of the front rail, and a square concrete
// corbel marks the dividing line on the outside of the slab.
function summerRooms(m:Model,b:Block,e:Edge,n:number){
  const {y,h,pitch:p,floors}=b
  const cool=b.id===mapleTwo
  const edge=cool?0xc6c9ce:light,face=cool?0xe1e2df:0xe7e5de
  const bay=e.width/n,front=cool?1.182:1.316
  for(let i=0;i<n;i++){
    const x=bay*(i+.5-n/2)
    const grade=highestGround(b,e,x,bay*.5)-y
    const first=Math.max(1,Math.ceil((grade+.463)/p))
    const lo=y+first*p-.231
    if(first>=floors)continue
    for(const sign of sides){
      const a=x+sign*(bay/2-.072)
      m.box(a,lo,front/2,.143,h-lo+.065,front+.135,edge,Skin.render)
    }
    for(let j=first;j<floors;j++){
      const v=y+j*p
      m.box(x,v-.216,front/2,bay,.237,front+.116,edge,Skin.render)
      m.box(x,v+.004,front,bay-1.201,.741,.103,face,Skin.render)
      m.box(x,v+.729,front,bay-.191,.059,.157,edge,Skin.weathered)
      m.box(x,v-.304,front+.079,.164,.42,.192,ash,Skin.render)
      m.detail(()=>{
        m.box(x,v+.012,(front-.194)/2,.118,p-.218,front-.194,light,Skin.render)
        for(const s of sides){
          // Narrow slots, not a solid band, at the ends of the sill.
          const a=x+s*(bay/2-.351)
          line(3,.314,u=>m.wall(a+u,v+.017,front-.029,.041,.724,iron))
          const u=x+s*bay*.248
          m.wall(u,v+.106,.046,.824,1.916,0x495d65,Skin.glass,1,2)
          m.box(u,v+2.301,front-.059,bay*.5-.303,.024,.027,iron)
          m.box(u,v-.272,.319,.109,.073,.54,ash)
          m.column(u,v+p-.267,.618,.119,.053,0xfbf2df,7,.158)
        }
        if(j===1){
          // Alternate the joints in the second-floor grille. All
          // openings remain open between the bars.
          const span=bay-.291,count=Math.round(span/.144)
          line(count+1,span,(u,k)=>{
            m.wall(x+u,v+.761,front+.034,.032,p-.952,light)
            if(k===count)return
            for(const dy of [1.297,2.026])
              m.wall(x+u+span/count/2,v+dy+k%2*.362,front+.041,span/count+.011,.031,light)
          })
          m.box(x,v+p-.243,front+.029,span,.046,.044,light)
        }else{
          for(const s of [-1,0,1])m.wall(x+s*(bay/2-.23),v+.764,front,.032,.268,iron)
          m.box(x,v+1.011,front,bay-.26,.039,.039,iron)
        }
      })
    }
    if(cool&&first===1){
      for(const s of sides){
        const u=x+s*bay*.253
        if(b.doors.some(d=>d.wall===e&&Math.abs(u-d.center)<d.width*.5+.974))continue
        m.detail(()=>{
          line(12,1.896,a=>m.wall(u+a,y+.776,.159,.024,1.769,iron))
          line(6,1.749,v=>m.wall(u,y+1.66+v,.163,1.93,.023,iron))
        })
      }
    }
  }
  m.box(0,h-.122,.733,e.width+.71,.346,1.946,light,Skin.render)
  m.box(0,h+.171,1.674,e.width+.717,.21,.185,edge)
}

function services(m:Model,b:Block,e:Edge,n:number){
  const {h,pitch:p,floors}=b
  const step=e.width/n
  for(let i=0;i<n;i++){
    const x=step*(i-(n-1)/2)
    const z=x+step*.116
    const grade=highestGround(b,e,x,step*.489)
    const nearDoor=b.doors.some(d=>d.wall===e&&Math.abs(x-d.center)<d.width*.5+step*.564)
    for(let j=0;j<floors;j++){
      const v=b.y+j*p
      if(v+.164<=grade||nearDoor&&v<grade+3.717)continue
      m.wall(z,v+.207,.484,.839,.561,0xc8c8bf,Skin.compressor,1,1)
      m.detail(()=>{
        m.box(z,v+.169,.218,.872,.607,.46,light,Skin.render)
        m.box(z,v+.146,.246,.977,.05,.485,iron)
      })
    }
    if(i%2)m.detail(()=>{
      const height=h-grade-.247
      m.column(x-.413*step,grade+.236,.131,.064,height,cement,6)
      for(let j=1;j<=floors;j++){
        const v=b.y+j*p-.324
        if(v>grade+.348)m.column(x-.413*step,v,.131,.084,.047,iron,6)
      }
    })
  }
}

export function mapleWall(m:Model,b:Block,e:Edge,col:number){
  const {width:w,frame:f}=e,{low,y,h}=b
  if(b.id===mapleThree&&Math.hypot(f.x-mapleThreeFace.x,f.z-mapleThreeFace.z)<.1)
    return mapleThreeWall(m,b,w)
  const start=low-1.437
  m.wall(0,start,0,w,y-start,shade(col,.769),Skin.ashlar,w,y-start,.815)
  m.wall(0,h,0,w,.51,shade(col,.931),Skin.render)
  const broad=Math.abs(f.c)>.819&&w>11
  const open=broad&&f.c>0&&mapleBalcony(b.info.name!)
  const pairs=Math.max(1,Math.round(w/7.021))
  const n=open?pairs*2:Math.max(1,Math.round(w/(broad?3.536:7.447)))
  if(w<4.636||!broad&&w<9.26)m.wall(0,y,0,w,h-y,col,Skin.render,w,h-y,.844)
  else windowBays(m,b,e,n,Skin.facade,col)
  if(open)summerRooms(m,b,e,pairs)
  else{
    m.box(0,h-.154,.094,w+.39,.271,.712,light,Skin.render)
    if(broad)services(m,b,e,n)
    else if(w>10)m.detail(()=>{
      for(const s of sides)m.box(s*(w/2-.39),low-.28,.08,.381,h-low+.286,.243,shade(col,.9),Skin.smallSlip)
      for(let k=1;k<b.floors;k++)m.wall(0,y+k*b.pitch-.12,.047,w,.072,cement)
    })
  }
  if(b.id===mapleTwo&&f.s< -.91&&w<3.21&&f.z>450){
    // Narrow return against the staircase between the two wings.
    m.box(0,y-.351,.046,w+.015,h-y+.814,.116,0xb7bdc4,Skin.render)
    m.box(.567,y+b.pitch-.22,.045,w+1.186,h-y-b.pitch+.574,.126,0xb7bdc4,Skin.render)
    m.box(.784,h+.139,.071,w+1.707,.264,.861,light,Skin.render)
    m.detail(()=>{
      for(let j=1;j<2*b.floors;j++){
        const d=j>1?1.178:0
        m.wall(d/2,y+b.pitch*j/2,.114,w+d,.021,0x6d7172)
      }
      m.column(w*.371,y-.081,.172,.054,h-y+.24,ash,7)
      for(let j=1;j<b.floors;j++)m.column(w*.371,y+j*b.pitch-.174,.172,.068,.081,iron,7)
    })
  }
  if(w>8&&y-low>2.907){
    // The low end on the downhill side exposes the base of the building.
    line(n,w-w/n,u=>{
      const v=highestGround(b,e,u,.742)
      if(y-v>2.75)m.wall(u,y-1.818,.051,1.453,1.066,0x506162,Skin.glass,3,1)
    })
  }
}

export function mapleRoof(m:Model,b:Block){
  const {id,h}=b
  for(const e of b.edges){
    const {width,frame:f}=e
    if(width<13||Math.abs(f.c)<.805)continue
    const room=(x:number,z:number,w:number,d:number,v:number)=>{
      const [u,q]=f.world(x,z)
      m.at(u,h+.074,q,f.yaw,()=>{
        m.box(0,0,0,w,v,d,0xc8c6bd,Skin.smallSlip)
        m.box(0,v-.051,0,w+.318,.182,d+.299,0xa3a49e,Skin.membrane)
      })
    }
    if(id===mapleTwelve&&f.c<0){
      for(const sign of sides)room(sign*12.896,-3.867,3.741,6.994,1.761)
    }else if(id==='103940887'&&f.c<0&&width>40){
      room(13.11,-6.563,13.621,3.085,.427)
      room(-16.958,-6.283,4.753,5.864,.443)
    }else if(id===mapleThree&&f.c<0&&width>19&&f.x<600){
      room(5.142,-6.422,3.662,5.668,.727)
    }else if(id===doubleBlock&&f.c<0){
      for(const s of sides)room(9.34*s,-4.846,3.416,5.413,.783)
    }else if(['103944697','103944700','103944701'].includes(id)&&f.c<0){
      for(const s of sides)room(4.98*s,-2.465,3.152,3.273,1.179)
    }
  }
}

// Door aprons end at the footprint. Continue across the exposed slope
// to the lane only where there is no mapped footway to that doorway.
const lengths:Record<string,number>={
  '103940887':31.296,'103940892':9.723,'103944703':7.128,'103944704':9.267,
  '103940890':5.887,'103940891':16.645,'103944698':6.294,
}
export function mapleApproach(m:Model,b:Block){
  if(b.id===mapleFourteen){
    const pts=[mapleCourt.world(9.322,forecourt[1]),mapleCourt.world(22.937,forecourt[1]),
      mapleCourt.world(22.937,35.719),mapleCourt.world(9.322,35.719)]
    return pave(m,b.relief,pts,.106,0xaca99e,Skin.paving)
  }
  const far=lengths[b.id]
  if(!far)return
  const {wall,center,role}=b.doors[0],near=role==='main'?3.7:2.337
  const edge=(u:number,z:number)=>wall.frame.world(center+u,z)
  pave(m,b.relief,[edge(-1.264,near),edge(1.264,near),edge(1.264,far),edge(-1.264,far)],
    .066,0xbeb6a8,Skin.paving)
}
