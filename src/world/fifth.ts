import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { drain, parapet, sash } from './campusFittings.ts'
import { fifthRoof } from './fifthRoof.ts'
import { fifthWings, roof, parapetTop } from './fifthWings.ts'
import { fifthBridge } from './fifthPlan.ts'
import { westBridge } from './fifthBridge.ts'
import { entranceFifth, fifthGarden } from './fifthEntry.ts'

const porcelain=0xe7e6dd, ivory=0xf2f2ea, windowBlue=0x29486b
const level=4.166
const stair=0xd5d4c9

function run(m:Model,x:number,y:number,w:number,divisions:number) {
  // Tall lower leaves. The top third has wider, pivoted lights.
  m.wall(x,y-.055,.018,w+.143,2.563,0x596266)
  m.wall(x,y,.04,w,2.469,windowBlue,Skin.glass,divisions,1)
  m.wall(x,y+1.414,.092,w,.093,ivory)
  m.detail(()=>{
    m.box(x,y-.104,.073,w+.264,.089,.265,ivory)
    line(divisions+1,w,u=>m.wall(x+u,y,.087,.056,2.477,ivory))
    line(divisions,w-w/divisions,u=>m.wall(x+u,y,.089,.054,1.46,ivory))
  })
}

function rearWing(m:Model,s:number) {
  m.at(s*27.783,0,-10.861,Math.PI,()=>{
    for(let j=0;j<5;j++)line(4,23.124,u=>run(m,u,2.046+j*level,6.728,8))
    line(5,30.824,u=>m.box(u,.01,.222,.622,22.067,.589,porcelain,Skin.ceramic))
    for(const k of sides)drain(m,k*9.106,22.071,stair)
  })
}

// A low hall behind the crossing. The tall green eaves visible above the
// rooftop in the south-west view belong to the adjacent lecture rooms of No. 4.
function rear(m:Model) {
  m.at(1.178,0,-26.735,0,()=>{
    m.box(0,-3.12,0,20.106,15.356,31.701,porcelain,Skin.ceramic,.88,true)
    parapet(m,20.278,31.828,12.789,porcelain)
    for(const s of sides)m.at(s*10.055,0,0,s*Math.PI/2,()=>{
      for(const j of [0,1,2]){
        line(5,25.163,u=>sash(m,u,2.13+j*3.843,4.65,2.114,ivory,windowBlue,undefined,5))
      }
      line(4,19.077,u=>m.box(u,.025,.157,.615,12.446,.444,porcelain,Skin.ceramic))
    })
    m.at(0,0,-15.857,Math.PI,()=>{
      for(let j=0;j<3;j++)line(3,12.56,u=>run(m,u,1.877+j*3.843,5.421,6))
    })
  })
  for(const s of sides)m.at(49.069*s,0,-10.861,Math.PI,()=>{
    for(let j=0;j<5;j++){
      sash(m,0,2.029+j*level,4.134,2.219,ivory,windowBlue,undefined,4)
      m.box(0,1.302+j*level,.241,7.32,.491,.778,porcelain,Skin.ceramic)
    }
    for(const k of sides)m.box(k*3.566,.052,.167,.447,21.655,.456,porcelain,Skin.ceramic)
  })
  m.at(0,0,-10.861,Math.PI,()=>{
    for(let j=0;j<2;j++)line(3,13.785,x=>run(m,x,14.154+j*level,5.389,6))
    for(const k of sides)m.box(k*11.534,.052,.169,.643,21.646,.489,porcelain,Skin.ceramic)
  })
}

export function fifth(m:Model) {
  rear(m)
  // Keep the front wall out of the sightline through the glass doors.
  const half=53.3795,opening=4.158
  m.slab(0,roof,-.37,2*half,20.98,porcelain,Skin.ceramic)
  m.at(0,0,-10.86,Math.PI,()=>m.wall(0,-2,0,2*half,roof+2,porcelain,Skin.ceramic,2*half,roof+2,.856))
  for(const s of sides){
    m.at(s*half,0,-.37,s*Math.PI/2,()=>m.wall(0,-2,0,20.98,roof+2,porcelain,Skin.ceramic,20.98,roof+2,.856))
    m.wall(s*(half+opening)/2,-2,10.12,half-opening,roof+2,porcelain,Skin.ceramic,half-opening,roof+2,.856)
  }
  m.wall(0,4.374,10.12,2*opening,roof-4.374,porcelain,Skin.ceramic)
  m.wall(0,-2,10.12,2*opening,3.35,porcelain,Skin.ceramic)
  m.box(0,.03,-.37,106.889,.599,21.16,stair,Skin.granite)
  m.at(0,0,-.37,0,()=>parapet(m,106.805,21.051,parapetTop,porcelain,.762))
  for(const s of sides)rearWing(m,s)
  fifthWings(m)
  fifthRoof(m)
  m.at(fifthBridge.x,0,fifthBridge.z,fifthBridge.yaw,()=>westBridge(m))
  entranceFifth(m)
  fifthGarden(m)
}
