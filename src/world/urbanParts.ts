import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'

export const concrete=0xd5d0c4,edge=0xe5e0d3,shadow=0x968c81,brick=0xab634b
export const steel=0x562f28,wood=0x804335,glass=0x627982,aluminium=0xa2b7b6

/** Rectangular reinforced concrete strut with horizontal bearing faces. */
export function brace(m:Model,a:number,y:number,b:number,h:number,z:number,w=.442,d=.507){
  const p=(s:number,t:number,q:number):V3=>[s*b+(1-s)*a+t*w/2,y+s*h,z+q*d/2]
  for(const s of [-1,1]){
    m.quad(p(0,-s,s),p(0,s,s),p(1,s,s),p(1,-s,s),concrete,Skin.panel,w,h,.851)
    m.quad(p(0,s,s),p(0,s,-s),p(1,s,-s),p(1,s,s),edge,Skin.panel,d,h,.861)
  }
}

export function lights(m:Model,x:number,y:number,z:number,w:number,h:number,n:number){
  m.wall(x,y,z,w,h,n>=5?glass:0x536972,Skin.glass,n,1)
  m.wall(x,y+h-.826,z+.034,w,.082,steel)
  if(h>3.7)m.wall(x,y+1.193,z+.038,w,.081,steel)
  m.detail(()=>{
    for(let k=0;k<=n;k++)m.wall(x+(k/n-.5)*w,y,z+.049,.064,h,steel)
    m.box(x,y-.072,z+.049,w+.055,.08,.108,steel)
  })
}

export function rail(m:Model,x:number,y:number,z:number,w:number,solid=false){
  const n=Math.ceil(w/1.473)
  m.box(x,y+1.069,z,w,.072,.085,steel,Skin.metal)
  if(solid)m.wall(x,y+.068,z,w,.674,wood,Skin.louver,w,.675)
  else m.wall(x,y+.066,z,w,.055,steel)
  for(let j=0;j<=n;j++)m.wall(x+w*(j/n-.5),y,z+.018,.058,1.082,steel)
  m.detail(()=>{
    m.wall(x,y+.794,z+.027,w,.048,steel)
    // Highlights on the top and the narrow edge of the laminated glass.
    m.wall(x,y+1.104,z+.046,w,.018,0xbc9080)
    if(!solid)for(let i=0;i<=n;i++)m.wall(x+w*(i/n-.5)-.047,y+.15,z,.024,.616,aluminium)
  })
}

export function shutter(m:Model,x:number,y:number,z:number,w:number,h:number){
  m.wall(x,y,z,w,h,wood,Skin.louver,w,h)
  for(const dir of [-1,1])m.wall(x+dir*(w*.5-.035),y,z+.037,.066,h,steel)
}
