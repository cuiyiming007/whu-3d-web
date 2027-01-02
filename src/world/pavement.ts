import { boundsOf, lerp, type V2 } from './math.ts'
import { type Model, unit } from './mesh.ts'
import { cell, xs, zs, type Relief } from './terrain.ts'

function onGrid(d:number) {
  return Math.abs(d)<1e-9?0:d
}

/** Clip a convex patch to a half plane ax + bz <= d, retaining its winding. */
export function cut(p:V2[],a:number,b:number,d:number) {
  if(!p.length)return p
  let u=p[p.length-1],i=onGrid(a*u[0]+b*u[1]-d)
  const out:V2[]=[]
  for(const v of p) {
    const j=onGrid(a*v[0]+b*v[1]-d)
    // A point exactly on the cut is already emitted by the inside
    // branch. Interpolate only for a strict crossing.
    if(i*j<0) {
      const t=i/(i-j)
      out.push([lerp(u[0],v[0],t),lerp(u[1],v[1],t)])
    }
    if(j<=0)out.push(v)
    u=v
    i=j
  }
  return out
}

/** Convex pieces remaining outside an axis-aligned rectangular opening.
 * Take the outside of each successive plane from only the remainder. */
export function besideRect(p:V2[],l:number,r:number,b:number,f:number) {
  const pieces:V2[][]=[]
  for(const [x,z,h] of [[-1,0,-l],[1,0,r],[0,-1,-b],[0,1,f]]){
    const outside=cut(p,-x,-z,-h)
    if(outside.length>2)pieces.push(outside)
    p=cut(p,x,z,h)
    if(p.length<3)break
  }
  return pieces
}

/** Split at grid edges AND at the terrain diagonal. Merely sampling the corners
 * would bury the middle of wide stripes, especially on the mountain roads. */
export function pave(m:Model,relief:Relief,pts:V2[],dy:number,color:number,skin:number) {
  // On a short bend the two transverse mitres of a road strip can
  // intersect. Feed the clipper two convex pieces meeting at the pinch.
  if(pts.length===4){
    const [a,b,c,d]=pts,x=d[0]-a[0],z=d[1]-a[1],u=c[0]-b[0],v=c[1]-b[1]
    const det=x*v-z*u
    if(Math.abs(det)>1e-9){
      const dx=b[0]-a[0],dz=b[1]-a[1]
      const s=(dx*v-dz*u)/det,t=(dx*z-dz*x)/det
      if(s>0&&s<1&&t>0&&t<1){
        const pinch:V2=[a[0]+s*x,a[1]+s*z]
        pave(m,relief,[a,b,pinch],dy,color,skin)
        pave(m,relief,[pinch,c,d],dy,color,skin)
        return
      }
    }
  }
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
        // A sliver on the grid edge can collapse at float32 precision.
        const x0=Math.fround(part[0][0]),z0=Math.fround(part[0][1])
        for(let n=2;n<part.length;n++) {
          const u=part[n-1],v=part[n]
          if((Math.fround(u[0])-x0)*(Math.fround(v[1])-z0)===(Math.fround(u[1])-z0)*(Math.fround(v[0])-x0))continue
          if(area<0)m.face(start,start+n-1,start+n)
          else m.face(start,start+n,start+n-1)
        }
      }
    }
  }
}
