import { boundsOf, lerp, type V2 } from './math.ts'
import { type Model, unit } from './mesh.ts'
import { cell, xs, zs, type Relief } from './terrain.ts'

/** Clip a convex patch to a half plane ax + bz <= d, retaining its winding. */
function cut(p:V2[],a:number,b:number,d:number) {
  if(!p.length)return p
  let u=p[p.length-1],i=a*u[0]+b*u[1]-d
  const out:V2[]=[]
  for(const v of p) {
    const j=a*v[0]+b*v[1]-d
    if((j>0)!==(i>0)) {
      const t=i/(i-j)
      out.push([lerp(u[0],v[0],t),lerp(u[1],v[1],t)])
    }
    if(j<=0)out.push(v)
    u=v
    i=j
  }
  return out
}

/** Split at grid edges AND at the terrain diagonal. Merely sampling the corners
 * would bury the middle of wide stripes, especially on the mountain roads. */
export function pave(m:Model,relief:Relief,pts:V2[],dy:number,color:number,skin:number) {
  const {l,r,n,s}=boundsOf(pts),endX=cell(xs,r),endZ=cell(zs,s),startZ=cell(zs,n)
  const h=relief.heights,row=xs.length
  for(let i=cell(xs,l);i<=endX;i++) {
    const x=xs[i],dx=xs[i+1]-x
    const slab=cut(cut(pts,-1,0,-x),1,0,x+dx)
    if(slab.length<3)continue
    for(let j=startZ;j<=endZ;j++) {
      const z=zs[j],dz=zs[j+1]-z
      const q=cut(cut(slab,0,-1,-z),0,1,z+dz)
      if(q.length<3)continue
      const k=i+j*row,corner=x*dz+z*dx+dx*dz
      for(let t=0;t<2;t++) {
        const part=t?cut(q,-dz,-dx,-corner):cut(q,dz,dx,corner)
        if(part.length<3)continue
        let area=0
        for(let n=0;n<part.length;n++) {
          const [ax,az]=part[n],[bx,bz]=part[(n+1)%part.length]
          area+=ax*bz-az*bx
        }
        if(Math.abs(area)<1e-6)continue
        const normal=unit((h[k+t*row]-h[k+t*row+1])/dx,1,(h[k+t]-h[k+t+row])/dz)
        const start=m.index()
        for(const [u,v] of part)m.vertex([u,relief.meshHeight(u,v,i,j)+dy,v],normal,color,skin,u,v)
        for(let n=2;n<part.length;n++) {
          if(area<0)m.face(start,start+n-1,start+n)
          else m.face(start,start+n,start+n-1)
        }
      }
    }
  }
}
