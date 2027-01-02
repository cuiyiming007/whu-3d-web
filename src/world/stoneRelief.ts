import { ShapeUtils, Vector2 } from 'three'
import { reliefStroke } from './reliefStroke.ts'
import { Model, Skin } from './mesh.ts'
import type { V2, V3 } from './math.ts'
import { cement, highlight } from './heritage.ts'

type Placement=(p:V3)=>V3
const face:Placement=p=>p

// Shallow cast relief on a vertical plane, in the local frame of a wall.
// The two colours distinguish a cut groove from the projecting moulding.
export function panel(m:Model,points:V2[],back:number,z:number,stone:number,edge=cement,place:Placement=face,skin:number=Skin.granite,closed=false){
  const pt=(i:number,d:number):V3=>place([...points[i],d])
  for(const [a,b,c] of ShapeUtils.triangulateShape(points.map(p=>new Vector2(...p)),[])){
    m.tri(pt(a,z),pt(b,z),pt(c,z),stone,skin)
    if(closed)m.tri(pt(a,back),pt(c,back),pt(b,back),stone,skin)
  }
  const reverse=ShapeUtils.isClockWise(points.map(p=>new Vector2(...p)))
  for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length
    const a=reverse?j:i,b=reverse?i:j
    m.quad(pt(a,back),pt(b,back),pt(b,z),pt(a,z),edge)
  }
}

export function moulding(m:Model,points:V2[],z:number,w:number,h:number,col=highlight,dark=cement,place:Placement=face) {
  if(points.length<2)return
  let prev:V3[]=[]
  const rows=reliefStroke(points,()=>w)
  points.forEach(([x,y],i)=>{
    const {u,v,left,right}=rows[i]
    const p=[place([x+u*left,y+v*left,z]),place([x,y,z+h]),place([x-u*right,y-v*right,z])]
    if(i)for(let j=0;j<2;j++){
      m.quad(prev[j],prev[j+1],p[j+1],p[j],j?dark:col)
    }
    prev=p
  })
}
