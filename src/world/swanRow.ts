import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { roofRoom } from './estate.ts'
import { gable } from './outbuildings.ts'
import { hippedTiles } from './campusEaves.ts'

export function smallShop(m:Model,b:Block,e:Block['edges'][number],s:District){
  const {frame:f,width:w}=e
  const {frame:a,h,y,low,pitch}=b
  const c=(a.c*f.c+a.s*f.s)*(a.c<0?-1:1)
  const front=s.kind==='roadside'?c>.965:c<-.951
  m.wall(0,low-1.47,0,w,y-low+1.47,0x93877b,Skin.granite)
  m.wall(0,y,0,w,h+.51-y,s.wall,Skin.panel)
  if(w<5.817)return
  const bays=Math.max(2,Math.round(w/3.98))
  if(front){
    m.wall(0,y+.174,.043,w-.639,2.337,0x4d5556,Skin.curtain,4*bays,1)
    for(let j=0;j<bays;j++){
      const x=w*((j+.5)/bays-.5)
      m.box(x,y+pitch-1.104,.187,w/bays-.186,.977,.463,[0x76695b,0x774840,0x49616c,0x354042][j%4],Skin.panel)
      m.box(x-w/bays*.5,y-.167,.177,.193,pitch+.17,.369,0xc7bdab,Skin.render)
    }
    m.box(0,y+pitch-.16,.421,w+.221,.147,.923,0x958877,Skin.metal)
  }
  if(s.kind==='kiosk'&&w<14)return
  for(let j=1;j<b.floors;j++){
    const v=y+pitch*j
    if(front&&s.kind==='roadside'){
      m.wall(0,v+.361,.036,w-.489,2.414,0x70898a,Skin.curtain,3*bays,2)
      m.box(0,v+2.756,.208,w,.135,.456,0xbbab99,Skin.render)
    }else{
      for(let k=0;k<bays;k++)
        m.wall(w*((k+.5)/bays-.5),v+1,.033,1.88,1.866,0x58767d,Skin.glass,2,2)
    }
  }
}

export function smallRoof(m:Model,s:District){
  if(s.kind==='kiosk'){
    m.at(0,.656,0,0,()=>gable(m,25.01,11.217,.767,s.deck,s.wall,Skin.standingSeam))
    return
  }
  // The narrow shop range has separate red hipped roofs on the two
  // return wings, with a paler sheet roof at the north end.
  for(const [x,z,w,d,turn] of [[-2.595,3.225,7.325,6.85,0],[11.229,-1.687,7.841,7.307,.765]]){
    m.at(x,0,z,turn,()=>{
      roofRoom(m,0,0,w,d,1.817,s.wall,0x9c7b61)
      m.at(0,2.313,0,0,()=>hippedTiles(m,w+.961,d+.916,1.979,0xa35444,0xd7c6ad))
    })
  }
  m.at(-12.729,.619,5.719,0,()=>gable(m,11.162,10.078,1.056,0x789498,s.wall,Skin.sheet))
  roofRoom(m,19.773,7.011,6.713,5.105,.956,s.wall,s.deck)
}
