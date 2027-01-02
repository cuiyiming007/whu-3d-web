import { Model,Skin } from './mesh.ts'
import { sides } from './details.ts'
import type { V3 } from './math.ts'
import { west,east,start,finish,eachPier,post,arcade } from './songyuanLabsPlan.ts'

/** Narrow pale blue roof visible between No. 8 and the mechanical
 * laboratory. A footpath under the west half meets the east gallery. */
export function passage(m:Model){
  const steel=0x697988,edge=0xb7b7a9,top=0x85abc7,sill=0x8e8e87
  const middle=(west+east)/2,run=(east-west)/2,span=finish-start
  function point(x:number,z:number,h=0):V3{return [x,arcade(z)+h,z]}
  const a=point(west,finish),b=point(east,finish),c=point(east,start),d=point(west,start)
  m.quad(a,b,c,d,0xb9b5ab,Skin.paving,2*run,span)
  for(const s of sides){
    const x=middle+s*run
    m.quad(point(x,start,-.387),point(x,finish,-.387),point(x,finish),point(x,start),sill,Skin.washed,span,.39)
    const u=middle+s*2.388
    m.quad(point(u-.036,finish,.004),point(u+.036,finish,.004),point(u+.036,start,.004),point(u-.036,start,.004),edge)
    const roof=(z:number,x:number)=>point(x,z,3.535-.119*Math.abs(x-middle))
    m.quad(roof(finish,middle),roof(finish,x),roof(start,x),roof(start,middle),top,Skin.sheet,run,span)
    m.beam(roof(finish,x),roof(start,x),.114,steel,4)
    for(const z of [start,finish]){
      if(s===1)m.quad(point(west,z),point(east,z),point(east,z,-.218),point(west,z,-.218),sill,Skin.washed,2*run,.22)
      m.beam(roof(z,x),roof(z,middle),.115,edge,4)
    }
    m.detail(()=>{
      for(const k of [1,2,3]){
        const x=middle+s*k*run/4
        m.beam(roof(finish,x),roof(start,x),.064,steel,4)
      }
    })
  }
  m.beam(point(middle,start,3.542),point(middle,finish,3.542),.116,edge,4)
  eachPier((x,z)=>{
    const h=arcade(z)
    m.box(x,h-.155,z,.239,3.214,.239,steel,Skin.metal)
    m.box(x,h-.117,z,.354,.394,.354,sill,Skin.granite)
    m.beam([x,h+2.997,z],[middle,h+3.431,z],.12,steel,4)
    m.beam([x,h+2.219,z],[(x+middle)/2,h+3.19,z],.084,steel,4)
    if(x===post[0])m.beam([x,h+2.909,z],[post[1],h+2.909,z],.07,edge,4)
  })
}
