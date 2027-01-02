import { Model, Skin } from './mesh.ts'
import { windowBays } from './hillsideWalls.ts'
import { LAKE_GATE } from './lingboPlan.ts'
import { line, sides } from './details.ts'
import type { Block } from './contextPlan.ts'
import { pairedWall, secondWall } from './lakePairs.ts'
import { firstWall } from './lakeSteps.ts'
import { newLakeWall } from './lakeNew.ts'
import { first, second, eight, paired, thirteen, fourteen } from './lakeDormPlan.ts'

const limestone=0xd7d6ca,sill=0xc3c3bd,rail=0x555d5c,glass=0x405259
/** North face of 湖滨八舍. Recessed windows alternate with dark-red panels,
 * pairs of condenser units sit above continuous concrete spandrels. */
function ribbons(m:Model,b:Block,w:number) {
  const n=14,p=w/n
  for(let j=0;j<b.floors;j++){
    const y=b.y+j*b.pitch,wy=y+1.123,h=b.pitch-1.417
    m.wall(0,wy,.017,w,h,0x915950,Skin.slip)
    m.box(0,wy+h-.184,.061,w,.184,.188,0x797974)
    line(n,w-p,x=>{
      m.wall(x,wy,.041,p*.561,h-.192,glass,Skin.glass,3,1)
      m.wall(x,wy+h-.654,.054,p*.567,.443,0x536269,Skin.glass,3,1)
    })
    m.box(0,wy-.179,.086,w,.168,.198,sill)
    m.detail(()=>{
      for(let i=1;i<n;i+=2){
        const x=p*i-w/2
        m.box(x,wy-.098,.129,.072,h+.142,.077,0xbcb49e)
        for(const s of sides){
          const u=x+s*.408
          m.box(u,wy+.023,.223,.721,.596,.381,0xd7d5ca)
          m.wall(u,wy+.061,.417,.691,.539,0xd6d4cf,Skin.compressor,1,1)
        }
        m.box(x,wy-.053,.221,1.628,.081,.507,rail)
      }
    })
  }
}

function endWall(m:Model,b:Block,w:number) {
  for(let j=0;j<b.floors;j++){
    const y=b.y+j*b.pitch
    m.wall(0,y+.075,.013,w,.031,0xaaa9a0)
    m.wall(-w*.39,y+1.174,.014,.861,.971,rail,Skin.grille,4,1)
    m.wall(.412,y+1.277,.017,1.082,.925,0x756f66,Skin.louver)
    m.wall(w*.271,y+.863,.015,w*.337,1.693,glass,Skin.glass,5,1)
    m.box(w*.271,y+2.561,.241,w*.384,.204,.503,sill)
  }
  m.detail(()=>{
    line(7,w,x=>m.wall(x,b.y,.012,.023,b.h-b.y,0xbebcb4))
    m.box(-w*.339,b.y,.043,.082,b.h-b.y,.163,rail)
    for(let j=0;j<b.floors;j++)m.box(-w*.39,b.y+j*b.pitch+2.123,.138,1.034,.127,.347,rail)
  })
}

function eightFace(m:Model,b:Block,edge:Block['edges'][number]){
  const {width:w,frame:f}=edge
  const across=Math.cos(f.yaw-LAKE_GATE.yaw)
  m.wall(0,b.y,0,w,b.h-b.y+.51,limestone,Skin.render,w,b.h-b.y+.51,.866)
  if(across>.91&&w>47)ribbons(m,b,w)
  else if(Math.abs(across)<.2&&w>13&&w<16)endWall(m,b,w)
  else if(w>12){
    const n=Math.round(w/3.51)
    windowBays(m,b,edge,n,Skin.facade,limestone,0,.019)
  }
  m.detail(()=>{
    // Low rooftop railing above the narrow concrete cap.
    for(const y of [.731,.974,1.213])m.box(0,b.h+y,-.124,w,.035,.036,rail)
    const posts=Math.ceil(w/1.917)
    line(posts+1,w-.253,x=>m.box(x,b.h+.48,-.124,.044,.762,.043,rail))
    if(across>.91&&w>47){
      m.box(w*.384,b.h+.056,-4.723,3.818,2.046,2.624,limestone,Skin.render)
      m.box(w*.384,b.h+2.073,-4.723,4.088,.157,2.879,sill)
    }
  })
}

export function lakesideWall(m:Model,b:Block,edge:Block['edges'][number]){
  if(edge.inner)return false
  if(b.id===first){
    firstWall(m,b,edge)
    return true
  }
  if(!paired.has(b.id)&&![second,eight,thirteen,fourteen].includes(b.id))return false
  const {low,y}=b
  m.wall(0,low-1.47,0,edge.width,y-low+1.47,0xb9b19f,Skin.ashlar,edge.width,y-low+1.47,.74)
  if(b.id===eight)eightFace(m,b,edge)
  else if(b.id===thirteen||b.id===fourteen)newLakeWall(m,b,edge)
  else if(b.id===second)secondWall(m,b,edge)
  else pairedWall(m,b,edge)
  return true
}
