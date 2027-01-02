import { Model, Skin, unit } from './mesh.ts'
import { TAU, shade, type V2, type V3 } from './math.ts'

// Each tile shows two ribs, with a deeper lap at every second trough.
// Keep the world-space repeat in step with the pressed-tile material.
const width=.207
export function pressedEave(m:Model,span:number,slope:number,tile:number,offset=0){
  m.detail(()=>{
    const k=m.index(),a=span/2,step=width/8,n=unit(0,1,slope)
    const lip=shade(tile,.813),front=shade(tile,.629),shadow=shade(tile,.391)
    // If the lip ends on a sample, emit the corner only once. In world
    // coordinates a gap of a few microns collapses in Float32 buffers.
    const start=Math.floor((offset-a+.00016)/step)
    const end=Math.max(start+1,Math.ceil((offset+a-.00016)/step))
    for(let i=start;i<=end;i++){
      const x=i===start?-a:i===end?a:i*step-offset,u=(x+offset)/width
      const wave=.012*Math.cos(TAU*u*2)+.003*Math.cos(TAU*u)
      const z=.064+.43*wave,y=wave-.055*slope
      const j=m.index()
      m.vertex([x,.031*slope+.0007,-.031],n,lip,Skin.pressedTile,x+offset,.034)
      m.vertex([x,y,z],n,tile,Skin.pressedTile,x+offset,-.062)
      m.vertex([x,y,z],[0,0,1],front)
      m.vertex([x,y-.031,z],[0,0,1],shadow)
      m.vertex([x,y-.031,z],[0,-1,0],shadow)
      m.vertex([x,-.059,-.034],[0,-1,0],shadow)
      if(j===k)continue
      for(let b=j;b<=j+4;b+=2){
        m.face(b-6,b-5,b)
        m.face(b,b-5,b+1)
      }
    }
  })
}

/** One planar pitch per polygon. The short metal valleys follow the
 * intersection of the two planes. UVs measure length along the slope. */
export function pressedPitch(m:Model,dx:number,dz:number,k:number,pts:V2[],low:number,c:number,rafter:number){
  const start=m.index(),l=Math.hypot(dx,dz),f=Math.hypot(1,l)
  const n=unit(dx,1,dz),down:V3=[-n[0],-n[1],-n[2]]
  for(const [x,z] of pts){
    const h=k-dx*x-dz*z
    m.vertex([x,h,z],n,shade(c,.839+(h-low)*.053),Skin.pressedTile,(dz*x-dx*z)/l,(h-low)*f/l)
    m.vertex([x,h-.134,z],down,rafter)
  }
  const [a,b,d]=pts
  const cw=(b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0])
  for(let i=1;i<pts.length-1;i++){
    const u=start+(cw?i+1:i)*2,v=start+(cw?i:i+1)*2
    m.face(start,u,v)
    m.face(start+1,v+1,u+1)
  }
}
