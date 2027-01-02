import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin, unit, normal } from './mesh.ts'
import { shade, type V3 } from './math.ts'

/** Hammered metal lettering. Lift the middle of each thin stroke and
 * round its lip. Share the edge midpoints across adjacent triangles so
 * the shallow dome does not split at the counters or at a stroke joint. */
export function raisedScript(m:Model,form:number[][][],color:number,rise:number,
  place:(u:number,v:number)=>Vector2,tilt=0){
  // The top of an inclined sign recedes into the wall. Rotate its
  // normals with the hammered face so the glints follow its rake.
  const c=Math.cos(tilt),s=Math.sin(tilt)
  const incline=(v:V3):V3=>tilt?[v[0],v[1]*c+v[2]*s,v[2]*c-v[1]*s]:v
  for(const strokes of form){
    const rings=strokes.map((r,j)=>{
      const pts:Vector2[]=[]
      for(let k=0;k<r.length;k+=2)pts.push(place(r[k],r[k+1]))
      if(ShapeUtils.isClockWise(pts)===(j===0))pts.reverse()
      return pts
    })
    const outline=rings.flat(),n=outline.length
    const lip=rise*.582
    const project=(p:Vector2,h:number):V3=>incline([p.x,p.y,h])
    type Corner={index:number,p:V3,n:V3}
    const mid=new Map<number,Corner>()
    function point(p:V3,n:V3){
      const index=m.index()
      m.vertex(p,n,color,Skin.patina)
      return {index,p,n}
    }
    // When a very thin ear crosses the crown of the stroke, its slope
    // can exceed the tangent at the outer lip. Split the shading across
    // that crease without moving the shared midpoint of the two faces.
    function triangle(a:Corner,b:Corner,c:Corner){
      const face=normal(a.p,b.p,c.p)
      function corner({index,p,n}:Corner){
        const dot=n[0]*face[0]+n[1]*face[1]+n[2]*face[2]
        if(dot>=.41)return index
        const r=.456-dot
        return point(p,unit(n[0]+r*face[0],n[1]+r*face[1],n[2]+r*face[2])).index
      }
      m.face(corner(a),corner(b),corner(c))
    }
    const segs:[Vector2,Vector2][]=[]
    const key=(a:number,b:number)=>Math.min(a,b)*n+Math.max(a,b)
    const brass=shade(color,.615)
    const rim:Corner[]=[],faces=ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    for(const ring of rings){
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],c=ring[(i+ring.length-1)%ring.length]
        const v=b.clone().sub(a).normalize(),u=a.clone().sub(c).normalize()
        const normal=unit(u.y+v.y,-u.x-v.x,1.636)
        rim.push(point(project(a,lip),incline(normal)))
        m.quad(project(a,0),project(b,0),project(b,lip),project(a,lip),brass,Skin.patina)
        segs.push([a,b])
      }
    }
    function split(i:number,j:number){
      const id=key(i,j),stored=mid.get(id)
      if(stored!==undefined)return stored
      const p=outline[i].clone().lerp(outline[j],.5)
      let gap=Infinity,nx=0,ny=0
      for(const [a,b] of segs){
        const dx=b.x-a.x,dy=b.y-a.y
        const t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)))
        const dist=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)
        if(dist<gap){gap=dist;nx=dy;ny=-dx}
      }
      const weight=Math.max(0,1-gap/(rise*.481))
      const scale=weight/(Math.hypot(nx,ny)||1)
      const height=rise-(rise-lip)*weight*weight
      const v=point(project(p,height),incline(unit(nx*scale,ny*scale,.844)))
      mid.set(id,v)
      return v
    }
    for(const [i,j,k] of faces){
      const a=split(i,j),b=split(j,k),c=split(k,i)
      triangle(rim[i],a,c)
      triangle(a,rim[j],b)
      triangle(c,b,rim[k])
      triangle(a,b,c)
    }
  }
}
