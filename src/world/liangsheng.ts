import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { Context } from './collegeParts.ts'
import { officeWindow, coolingUnits } from './campusFittings.ts'
import { hippedTiles } from './campusEaves.ts'
import { pane, wing, roofCap, returnHip, stone, pearl, cap, chalk, tile, edge } from './fengyuanWings.ts'
import { eave, pitch, high } from './fengyuanPlan.ts'
import { fascia, lobby, wingB, wingL, wingR } from './liangshengPlan.ts'
import { squareTower, spine, stair } from './liangshengTower.ts'
import { auditorium } from './liangshengLecture.ts'
import { foyer } from './liangshengEntry.ts'

/** The storey over the grey base is a double bay at the centre and four
 * single windows to either side. Continuous piers stop below the light
 * clerestory on the fifth floor. */
function mainWing(m:Model) {
  const front=7.716,d=front-wingB,w=wingR-wingL,x=(wingL+wingR)*.5,z=front-d/2
  wing(m,wingL,wingR,wingB,front,5,false,'n')
  m.at(x,0,front,0,()=>{
    const bay=(w-.837)/10
    m.wall(0,-.736,.039,w,fascia+.736,stone,Skin.granite,w,fascia+.736,.71)
    m.box(0,fascia-.188,.217,w,.218,.647,0x928b82)
    m.box(0,high-.247,.207,w,.311,.53,pearl,Skin.longSlip)
    m.box(0,high-.041,.257,w+.148,.104,.662,cap)
    line(11,10*bay,(u,i)=>{
      m.box(u,high,.171,.695,4.009,.449,chalk,Skin.longSlip)
      if(i!==5){
        m.box(u,fascia,.171,1.024,high-fascia-.679,.576,pearl,Skin.longSlip)
        m.box(u,high-.704,.23,1.149,.529,.55,pearl,Skin.longSlip)
        m.box(u,high-.711,.264,1.252,.091,.62,cap)
      }
      if(i===10)return
      const p=u+bay*.5
      m.at(p,0,.067,0,()=>pane(m,0,1.923,2.719,3.527))
      pane(m,p,high+.654,3.272,2.629)
      for(let j=0;j<3;j++){
        const y=fascia+.986+j*4.494
        if(i===4)m.at(0,0,.121,0,()=>officeWindow(m,0,y,6.471,2.652,6,0x53716f))
        else if(i!==5)pane(m,p,y,2.576,2.58,(i+j)%3?0x516969:0x657575)
      }
    })
    for(let j=1;j<=2;j++)m.box(0,fascia+j*4.519,.071,w,.077,.253,0xbcb6ab)
    m.box(0,1.123,.089,w,.104,.197,cap)
    m.detail(()=>{
      m.box(-w/2+2,4.144,.74,3.592,.226,1.779,0x9c9f99)
      for(const s of sides)m.beam([-w/2+2+s*1.599,4.147,1.417],
        [-w/2+2+s*1.599,4.812,.144],.044,cap)
    })
  })
  m.at(wingL,0,z,-Math.PI/2,()=>{
    spine(m,high-.292,6.968)
    m.box(0,high-.271,.141,d+.162,.347,.466,pearl,Skin.longSlip)
    m.box(0,high-.047,.186,d+.179,.072,.578,cap)
    line(4,13.686,u=>pane(m,u,high+.534,3.714,2.783))
    line(5,18.176,u=>m.box(u,high,.11,.683,4,.331,chalk,Skin.longSlip))
  })
  m.at(x,eave+.351,z,0,()=>hippedTiles(m,w+3.476,d+3.186,3.633,tile,edge))
}

function wings(m:Model){
  const bottom=eave-pitch
  // Lower connector around the skylights. The long wings and staggered
  // towers rise above it, each with a separate glazed-tile ridge.
  wing(m,-75.276,-17.419,-39.19,-20.698,4,false,'nw','s')
  wing(m,-35.874,-17.431,-48.653,-39.147,4,false,'new')
  m.at(-76.56,bottom+.341,-19.386,Math.PI/2,()=>returnHip(m,30.582,60.374,21.05))
  wing(m,-75.304,-53.689,-20.7,-11.7,3,false,'sw')
  wing(m,-81.809,-75.307,-29.978,-23.177,3,false,'wns')
  wing(m,-17.421,-5.79,-42.012,-29.546,3,false,'n')
  wing(m,-5.824,36.932,-49.216,-30.115,4,true,'swen')
  wing(m,36.889,40.923,-41.603,-30.03,3,false,'n')
  wing(m,-53.695,40.93,-29.491,wingB,3,false,'')
  wing(m,wingR,26.391,wingB,7.653,4,false,'s')
  wing(m,20.569,26.303,7.751,11.133,4,false,'s')
  wing(m,40.81,60.484,-45.665,-26.072,4,true,'enw')
  wing(m,48.704,68.34,-37.688,-17.97,4,true,'ewn')
  wing(m,56.674,76.266,-29.98,-10.256,4,true,'sen')
  wing(m,40.815,56.677,-26.082,-10.122,3,false,'s')
  wing(m,45.098,70.437,-10.271,-4.517,3,false,'w')
  wing(m,45.09,61.347,-4.55,25.061,3,false,'')
  wing(m,61.389,81.165,-4.554,20.579,4,true,'nswe')
  wing(m,61.351,75.182,20.602,25.11,3,false,'e')
  wing(m,26.294,45.065,-7.981,43.546,5,false,'en','w')
  wing(m,45.065,75.174,24.994,43.544,5,false,'en')
  m.at(50.734,0,43.549,0,()=>{
    line(12,43.666,u=>{
      pane(m,u,1.927,2.674,3.58)
      for(let j=0;j<4;j++)pane(m,u,7.189+j*pitch,2.929,2.652)
    })
    line(13,47.63,u=>m.box(u,fascia,.146,.903,high-fascia,.476,chalk,Skin.longSlip))
    m.box(0,high,.056,49.09,.25,.52,cap)
  })
  m.at(25.022,eave+.335,-9.262,0,()=>returnHip(m,51.503,54.064,21.298))
  stair(m)
}

function atrium(m:Model){
  const center=lobby.x
  m.at(center,0,-5.931,0,()=>{
    roofCap(m,18.664,24.588,12.505,.448)
    m.box(0,12.553,-.542,15.675,.651,15.87,0xa9a697)
    m.slab(0,13.218,-.542,15.46,15.682,0x568081,Skin.curtain)
    m.detail(()=>{
      line(7,15.52,u=>{
        m.box(u,13.185,-.542,.143,.196,15.73,edge)
        m.box(0,13.185,-.542+u,15.513,.196,.151,cap)
      })
    })
  })
  m.at(14.528,15.107,-20.589,0,()=>{
    m.box(0,.112,0,3.912,.266,18.969,0x658284,Skin.curtain)
    m.detail(()=>line(12,18.62,z=>m.box(0,.371,z,4.073,.104,.179,cap)))
  })
  m.detail(()=>{
    m.at(51.551,15.653,11.985,Math.PI/2,()=>coolingUnits(m,6))
    m.at(-67.165,15.715,-15.858,0,()=>coolingUnits(m,5))
  })
}

export function economics({m}:Context){
  wings(m)
  mainWing(m)
  auditorium(m)
  squareTower(m)
  atrium(m)
  m.at(lobby.x,0,lobby.z,0,()=>foyer(m))
}
