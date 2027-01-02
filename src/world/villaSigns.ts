import { Model, Skin, type Label } from './mesh.ts'
import { sides } from './details.ts'
import { shade, type V3 } from './math.ts'

/** Reading boards with a folded metal edge. Cut the support to the
 * incline of the underside so the top cannot poke through the face. */
export function readingBoard(m:Model,w:number,d:number,low:number,high:number,
  postW:number,postD:number,post:number,paint:number,base=0){
  const rise=high-low,centre=(high+low)/2,len=Math.hypot(d,rise)
  const a=w/2,b=d/2,u=postW/2,v=postD/2,trim=shade(paint,.57),t=.027
  const pole=(x:number,z:number):V3=>[x,centre-z*rise/d-t,z]
  m.quad([-a,low,b],[a,low,b],[a,high,-b],[-a,high,-b],paint,Skin.render)
  m.quad([a,low-t,b],[-a,low-t,b],[-a,high-t,-b],[a,high-t,-b],trim)
  for(const s of sides){
    const p=s*u,r=s*v,y=s>0?low:high
    m.quad([-p,base,r],[p,base,r],pole(p,r),pole(-p,r),post)
    m.quad([p,base,r],[p,base,-r],pole(p,-r),pole(p,r),post)
    m.wall(0,y-t,s*b,w,t,trim)
    m.quad([s*a,low-t,b],[s*a,high-t,-b],[s*a,high,-b],[s*a,low,b],trim)
  }
  // Register signs with the shell. The renderer collects its label
  // list before the optional trim is built for nearby visitors.
  function label(f:number,width:number,height:number,words:string,ink:string,x=0,draw?:Label['draw']){
    const y=centre+f*rise+.009*d/len,z=-f*d+.009*rise/len
    m.label(x,y,z,width,height,words,ink,'transparent',[[1,0,0],[0,rise/len,-d/len]],draw)
  }
  return {label,len}
}
