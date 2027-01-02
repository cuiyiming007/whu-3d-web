import type * as T from 'three'

// Most primitives in a building occupy consecutive index ranges. Bound
// short runs in object space, keeping the original index and draw order.
// Only the renderer's immutable geometry uses this cache.
export const batch=256*3
export const blockBytes=(count:number)=>32*Math.ceil(count/batch)
const cache=new WeakMap<T.BufferGeometry,Float32Array|null>()
export function boundsFor(g:T.BufferGeometry) {
  let bounds=cache.get(g)
  if(bounds===undefined){
    bounds=buildBounds(g)
    cache.set(g,bounds)
  }
  return bounds
}

function buildBounds(g:T.BufferGeometry) {
  const p=g.attributes.position.array,idx=g.index!.array
  const table=new Float32Array(blockBytes(idx.length)/4)
  let work=0
  for(let start=0,j=0;start<idx.length;start+=batch,j+=8){
    const end=Math.min(idx.length,start+batch)
    let a=idx[start],b=a
    for(let i=start+1;i<end;i++){
      a=Math.min(a,idx[i]);b=Math.max(b,idx[i])
    }
    // A highly shared vertex (a fan centre, for example) could make each
    // batch revisit the entire mesh. Keep the original path in that case.
    work+=b-a+1
    if(work>g.attributes.position.count*1.28)return null
    let x=p[a*3],y=p[a*3+1],z=p[a*3+2],u=x,v=y,w=z
    for(let k=a*3+3;k<=b*3;k+=3){
      x=Math.min(p[k],x);u=Math.max(p[k],u)
      y=Math.min(p[k+1],y);v=Math.max(p[k+1],v)
      z=Math.min(p[k+2],z);w=Math.max(p[k+2],w)
    }
    table[j]=x;table[j+1]=y;table[j+2]=z;table[j+3]=a
    table[j+4]=u;table[j+5]=v;table[j+6]=w;table[j+7]=b+1
  }
  return table
}
