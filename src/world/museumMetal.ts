import { Vector3 } from 'three'
import { Model, Skin } from './mesh.ts'
import { lerp, type V3 } from './math.ts'

export const silver=0xc9c8c5, mullion=0x35494a
export const mix=(a:V3,b:V3,t:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
export const span=(a:V3,b:V3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const atHeight=([x,,z]:V3,h:number):V3=>[x,h,z]

/** Project the joints in metres. The skew direction changes at a fold,
 * while neighbouring triangles in the same plane share a single grid. */
export function plate(m:Model,p:V3[],tone:number,finish:'roof'|'wall'|'east'|'soffit'='roof',datum=p) {
  const origin=new Vector3(...datum[0])
  const relative=(v:V3)=>new Vector3(...v).sub(origin)
  const axis=datum.map(relative)
  const n=relative(p[1]).sub(relative(p[0])).cross(relative(p[p.length-1]).sub(relative(p[0]))).normalize()
  const wall=finish==='wall'||finish==='east',last=axis.length-1
  const u=(wall?axis[last-1].clone().sub(axis[last]):axis[1].clone()).normalize()
  const v=axis[1].clone().cross(axis[last]).cross(u).normalize()
  const k=m.index()
  for(let i=0;i<p.length;i++){
    const point=relative(p[i])
    if(wall)point.sub(axis[last])
    const x=point.dot(u),y=point.dot(v)
    // The letters sit on ten rows at the end of the west facade. On
    // the underside eleven courses run from the arris to the entrance.
    if(finish==='east')m.vertex(p[i],n.toArray(),tone,Skin.hammered,(-x-.581*y)/.652,-y/1.071)
    else if(wall)m.vertex(p[i],n.toArray(),tone,Skin.hammered,(x-.742*y)/.642,-y/.976)
    else if(finish==='soffit')m.vertex(p[i],n.toArray(),tone,Skin.hammered,(x+.381*y)/.625,y/1.155)
    else m.vertex(p[i],n.toArray(),tone,Skin.metal,x/.936,y/1.164)
    if(i>=2)m.face(k,k+i-1,k+i)
  }
}

export function rail(m:Model,a:V3,b:V3,dense=false) {
  const top=(p:V3):V3=>atHeight(p,p[1]+1.04)
  m.beam(top(a),top(b),.044,mullion,4)
  const n=Math.ceil(span(a,b)/1.53)
  for(let i=0;i<=n;i++) {
    const p=mix(a,b,i/n)
    m.beam(p,top(p),.035,0x59605d,4)
  }
  if(!dense)return
  m.detail(()=>{
    m.beam(a,b,.054,mullion,4)
    const count=Math.ceil(span(a,b)/.156)
    for(let i=1;i<count;i++) {
      const p=mix(a,b,i/count)
      m.beam(p,top(p),.013,0x333736,3)
    }
  })
}
