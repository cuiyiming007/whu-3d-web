import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { west,east,north,bend,side,south,short,stub,spur,face,back,edge,returnX,main9 } from './songyuanNinePlan.ts'
import { cream,steel,stone,rim } from './songyuanCladding.ts'

export const westTop=22.086,southTop=21.237,courtTop=19.773,wingTop=14.387

function cap(m:Model,x:number,z:number,y:number,w:number,d:number){
  m.at(x,y,z,0,()=>{
    m.box(0,-.446,0,w,2.187,d,cream,Skin.ashlar)
    for(const k of sides){
      m.at(0,0,k*d/2,k>0?0:Math.PI,()=>m.wall(0,.293,.031,w-1.364,1.354,steel,Skin.glass,4,1))
    }
    rim(m,0,0,2.055,w,d,true)
  })
}

export function powerRoofs(m:Model){
  rim(m,(west+east)/2,(north+bend)/2,westTop,east-west,bend-north)
  rim(m,(east+edge)/2,(face+back)/2,courtTop,edge-east,face-back)
  rim(m,(edge+returnX)/2,(face-76.37)/2,wingTop,edge-returnX,-76.37-face)
  rim(m,(85.024+short)/2,(side+south)/2,southTop,short-85.024,south-side)
  rim(m,(stub+spur)/2,(-78.362-59.77)/2,courtTop-.088,spur-stub,18.592)
  cap(m,89.274,-58.912,westTop,7.415,7.816)
  cap(m,main9,-92.471,courtTop,13.215,8.972)
  // Long pale ventilator above the west wing, with its return
  // projecting east over the southern branch.
  m.at(82.392,westTop+1.379,-81.253,0,()=>{
    m.box(0,0,0,6.846,.87,36.771,stone,Skin.panel)
    m.box(0,.844,0,7.331,.187,37.347,0xe2e1d9,Skin.sheet)
    m.box(2.937,0,9.409,4.38,.887,7.519,stone,Skin.panel)
    m.box(3.672,.865,9.409,3.172,.184,7.948,0xd8d7cf,Skin.sheet)
    m.box(3.937,.036,-.541,.891,.542,9.286,0x737b7e,Skin.louver)
  })
  m.at(106.238,southTop+1.381,-60.213,0,()=>{
    m.box(0,0,0,25.921,1.365,8.861,0xd0d2d1,Skin.panel)
    line(8,23.45,u=>m.wall(u,.124,4.462,.927,1.012,steel,Skin.glass,2,1))
    m.box(0,1.315,0,26.387,.132,9.214,0xb9b9b5,Skin.sheet)
    m.quad([-13.176,.536,-5.859],[13.176,.536,-5.859],[13.176,1.439,-3.452],[-13.176,1.439,-3.452],0xb0977e,Skin.sheet)
  })
}
