import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { highestGround } from './hillsideWalls.ts'
import { firstReturn, jointEntrance, fourthEntrance } from './lakeFirstDoors.ts'
import { levels, riseFor, jointLevel, fourthLevel } from './lakeDormPlan.ts'
import type { V2 } from './math.ts'
import { Model, Skin } from './mesh.ts'

const paintTone=0xdccdc2,stucco=0xd6c6b9,concrete=0xbcab9e,frame=0xe3e0d6,grey=0x787675

/** The paths to 湖滨一舍 meet the returns at different levels. A single
 * flat roof would bury the upper wing and put windows in the hillside. */
export function firstWall(m:Model,b:Block,e:Block['edges'][number]){
  const i=b.edges.indexOf(e),rise=riseFor(i)
  const low=b.low-1.47,y=b.y+rise*b.pitch,h=b.h+rise*b.pitch,w=e.width
  const portal=i===15||i===23,west=i===23
  m.wall(0,low,0,w,y-low,0xb4aaa0,Skin.ashlar,w*1.76,(y-low)*2.851)
  m.wall(0,y,0,w,h+.51-y,stucco,Skin.render,w,h-y+.51,.871)
  m.detail(()=>{
    for(let j=1;j<b.floors;j++)m.wall(0,y+j*b.pitch+.233,.01,w,.028,0x948579)
  })
  m.box(0,h-.147,.127,w,.269,.28,concrete)
  if(i===16||i===24){
    const sill=i===24?jointLevel:fourthLevel
    m.wall(0,sill-.224,.015,w,Math.min(h-sill,7.275),paintTone,Skin.panel,1,7)
    firstReturn(m,i===24)
    if(i===16)for(let j=1;j<b.floors;j++)
      m.wall(.129,y+j*b.pitch+1.18,.035,.988,1.371,0x536269,Skin.glass,2,1)
  }
  if(w<4.91)return
  if(!portal&&w>16)m.detail(()=>{
    for(let j=1;j<b.floors;j++){
      const v=y+j*b.pitch-.481
      m.wall(0,v,.017,w,1.358,0xd2bba3,Skin.pebbleDash,w*2.283,3.098)
      m.box(0,v,.022,w,.051,.157,0x928377,Skin.weathered)
      m.wall(0,v+1.327,.021,w,.03,0x957e66)
    }
  })
  const n=w>16?6:w>9?2:1
  const p=(w-.86)/n
  line(n,(n-1)*p,x=>{
    const u=x+(i===15?.81:i===23?.256:0)
    const a=portal?(i===15?1.64:1.292):n===2?.758:n===1?.879:1.017
    const ground=highestGround(b,e,u,a)
    for(let j=portal?1:0;j<b.floors;j++){
      // The first stair light looks over the slab at half a flight.
      const half=west&&j===1,height=half?.817:1.647
      const sill=west?jointLevel+(half?3.708:5.542+(j-2)*b.pitch)
        :i===15?fourthLevel+3.793+(j-1)*b.pitch:y+j*b.pitch+.952
      if(sill<ground+.148)continue
      if(west&&j>1){
        const dy=j===2?.934:1.549
        m.wall(u,sill-dy,.021,2*a+.112,dy-.074,0xcdb397,Skin.pebbleDash,6.148,dy*2.191)
      }
      m.wall(u,sill-.071,.028,2*a+.141,height+.154,frame)
      m.wall(u,sill,.044,2*a,height,0x4c606b,Skin.glass,a>1.1?4:3,1)
      m.detail(()=>{
        m.box(u,sill-.069,.072,2*a+.188,.088,.194,concrete)
        m.wall(u,sill+height*.73,.053,2*a,.057,frame)
        if(j<2||portal||j===2&&i===21){
          line(Math.ceil(2*a/.151),2*a-.053,x=>m.wall(u+x,sill,.079,.019,height-.013,grey))
          for(const t of [.151,height-.206])m.wall(u,sill+t,.086,2*a,.022,grey)
        }
      })
    }
  })
  if(i===15)fourthEntrance(m)
  if(i===23)jointEntrance(m)
}

export function firstRoof(m:Model,b:Block){
  const pts=b.edges.map(e=>e.frame.world(-e.width/2,0))
  for(const [k,{ring,rise}] of levels.entries()){
    const p=ring.map(i=>pts[i]),h=b.h+rise*b.pitch
    m.polygon(p,h+.074,0xc7c0b3,Skin.membrane)
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
      const w=Math.hypot(u-x,v-z)
      m.at((x+u)/2,h,(z+v)/2,Math.atan2(z-v,u-x),()=>{
        // The upper section alone carries the vertical closure over a
        // step. Its short side faces out over the next, lower roof.
        if(k<levels.length-1&&ring[j]===levels[k+1].ring[0]){
          const dy=(rise-levels[k+1].rise)*b.pitch
          m.wall(0,-dy+.059,0,w,dy+.451,stucco,Skin.panel,w/2.256,1)
        }
        m.box(0,.069,-.129,w,.442,.256,concrete)
        m.detail(()=>m.box(0,.496,-.123,w+.044,.073,.321,frame))
      })
    }
    if(k%2)continue
    // Small paired roof vents run down the centres of the four wings.
    const a=p.reduce<V2>((q,[x,z])=>[q[0]+x/p.length,q[1]+z/p.length],[0,0])
    m.at(a[0],h+.074,a[1],b.edges[[2,5,8,11][k/2]].frame.yaw,()=>{
      for(const s of sides)line(5,16,x=>{
        m.box(x,0,s*2.26,.409,.385,.422,grey)
        m.box(x,.355,s*2.26,.557,.109,.563,concrete)
      })
    })
  }
}
