import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin } from './mesh.ts'
import { inside, random, shade, type V2, type V3 } from './math.ts'
import { pave } from './pavement.ts'
import { Road } from './streets.ts'
import type { Relief } from './terrain.ts'

/** A whole concave garden or plaza cannot be clipped as one convex patch. */
export function surfaceArea(m:Model,r:Relief,p:V2[],height:number,tint:number,skin:number=Skin.paving) {
  const triangles=ShapeUtils.triangulateShape(p.map(a=>new Vector2(...a)),[])
  for(const [i,j,k] of triangles)pave(m,r,[p[i],p[j],p[k]],height,tint,skin)
}

export function strip(m:Model,r:Relief,path:Road,a:number,b:number,h:number,col:number,skin:number=Skin.paving) {
  for(let i=1;i<path.pts.length;i++) {
    const s=path.along[i-1],t=path.along[i]
    pave(m,r,[path.point(s,a),path.point(t,a),path.point(t,b),path.point(s,b)],h,col,skin)
  }
}

/** Cut-stone rim, upright retaining wall and a low continuous mass of leaves.
 * The relief is always sampled in world coordinates, even around curved beds. */
export function planting(m:Model,r:Relief,poly:V2[],h:number,col:number,edging=0xb9aa93,leaf=true) {
  const skin=leaf?Skin.foliage:Skin.plain
  const loop=new Road('',[...poly,poly[0]],0,false)
  for(let j=0;j<2;j++) {
    const v=(loop.normal[0][j]+loop.normal.at(-1)![j])*.5
    loop.normal[0][j]=loop.normal.at(-1)![j]=v
  }
  const pt=(p:V2,level:number):V3=>[p[0],r.meshHeight(...p)+level,p[1]]
  const lip=Math.min(h-.05,.36)
  surfaceArea(m,r,poly,h,col,skin)
  for(let i=0;i<poly.length;i++){
    const a=loop.along[i],b=loop.along[i+1],n=Math.ceil((b-a)/2.7)
    for(let j=0;j<n;j++) {
      const l=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n
      const p=loop.point(l),q=loop.point(u)
      m.quad(pt(p,-.09),pt(q,-.09),pt(q,lip),pt(p,lip),edging,Skin.stone,u-l,lip,.66)
      m.quad(pt(p,lip),pt(q,lip),pt(q,h),pt(p,h),shade(col,.85),skin,u-l,h-lip,.68)
      if(!edging)continue
      for(const side of [-1,1]) {
        const v=side*.105
        const x=loop.point(l,v,i),y=loop.point(u,v,i)
        m.quad(pt(x,lip-.084),pt(y,lip-.084),pt(y,lip+.024),pt(x,lip+.024),edging)
        m.quad(pt(x,lip+.024),pt(y,lip+.024),pt(q,lip+.024),pt(p,lip+.024),shade(edging,1.12))
      }
    }
  }
}

/** A light dusting of small blooms, culled independently from the hedge. */
export function blooms(m:Model,r:Relief,path:Road,offset:number,h:number,c:number,count:number,radius=.19) {
  const rand=random(835+count)
  const a=path.pts[0],b=path.pts.at(-1)!
  const rim=a[0]===b[0]&&a[1]===b[1]
  m.detail(()=>{
    for(let i=0;i<count;i++){
      const s=(i+rand())/count*path.length,d=offset+(rand()-.5)*.61
      // Closed paths follow the top of a wall. Keep blossoms over the bed,
      // whichever direction the outline winds around the traffic island.
      let [x,z]=path.point(s,d)
      if(rim){
        const inset=radius*.514+Math.abs(d)*.37
        ;[x,z]=path.point(s,inset)
        if(!inside(path.pts,x,z))[x,z]=path.point(s,-inset)
      }
      const w=radius*(.71+rand()*.72),y=r.meshHeight(x,z)+h
      m.ellipsoid(x,y-.057,z,w,.112+rand()*.093,w,shade(c,.81+rand()*.28),5,2,true)
    }
  })
}

/** Fixed cut-outs from the same atlas as the avenue trees. Keep the visible
 * edge irregular even when the underlying canopy is a low-detail mesh. */
export function spray(m:Model,[x,y,z]:V3,w:number,h:number,tint:number,rand:()=>number,needles=false) {
  const a=rand()*6.283,c=Math.cos(a),s=Math.sin(a)
  const tilt=rand()*.86,dy=Math.sqrt(1-tilt*tilt)
  const n:V3=[s*dy,tilt,c*dy]
  const i=m.index(),color=shade(tint,.8+.41*rand())
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    m.vertex([x+w*(u*c-v*tilt*s),y+v*h*dy,z-w*(u*s+v*c*tilt)],n,color,
      (needles?Skin.pine:Skin.foliage)+5,.25+u*.249,(needles?.75:.25)+v*.249)
  }
  m.face(i,i+1,i+2)
  m.face(i,i+2,i+3)
}
