import { Model, Skin } from './mesh.ts'
import { clamp, lerp, shade, type V3 } from './math.ts'
import { sides } from './details.ts'
import { barrel, barrelCourse, roofPanel, shift, type Slope } from './heritageRoof.ts'
import { tileEnd } from './roofOrnaments.ts'

const white=0xeee6d8,shadow=0xcfc6b6
const back=.46,knee=.166,lip=.096,blue=0x258394
type CrossSection=(t:number,u:number)=>V3

// At a corner, four or five deep white rafters spread out on each
// side of the hip beam. Their square ends are wider and more widely
// spaced than the short, regular tails under the straight part.
function tail(m:Model,section:CrossSection,u:number,lift:number){
  const width=.061+.048*lift
  const a=section(back,u),b=section(knee,u),c=section(0,u)
  const height=.09+.083*lift
  const draw=(l:V3,r:V3,lh:number,rh:number,p:number,q:number)=>{
    const pt=([x,y,z]:V3,s:number,d:number,w:number):V3=>[x+width*s*w,y-d,z]
    m.quad(pt(l,-1,lh,p),pt(l,1,lh,p),pt(r,1,rh,q),pt(r,-1,rh,q),0xebe3d5)
    for(const s of sides){
      const edge=[pt(l,s,lh,p),pt(r,s,rh,q),pt(r,s,-.024,q),pt(l,s,-.024,p)]
      if(s>0)edge.reverse()
      m.quad(edge[0],edge[1],edge[2],edge[3],shadow)
    }
    m.quad(pt(r,-1,rh,q),pt(r,1,rh,q),pt(r,1,-.024,q),pt(r,-1,-.024,q),0xf5efe6)
  }
  const lap:V3=[lerp(b[0],c[0],.084),lerp(b[1],c[1],.084),lerp(b[2],c[2],.084)]
  draw(a,lap,height+.028,height+.047,1-.417*lift,1-.112*lift)
  draw(b,shift(c,0,-.036),height+.018,height,1-.131*lift,1)
}

// 'hips' gives the ends of this run cut by a diagonal. On a short
// return the other end is a vertical cut beside the bridge.
export function clubEaveRun(m:Model,p:Slope,rows:number[],segments:number,hips:readonly number[]) {
  const l=p(0,-1)[0],r=p(0,1)[0],width=r-l
  const count=Math.round(width/.265),step=width/count
  const scale=1/(3.24*step)
  const grid=roofPanel(m,p,rows,blue,segments,{origin:l,scale,run:0})
  const section:CrossSection=(t,u)=>{
    const [,lift]=p(0,u)
    const [x,,z]=p(t,u)
    const h=t===0?lift-lip:t===knee?.538*lift-.121:.141*lift-.137
    // Narrow the fan towards its root. Leave the centre of the
    // soffit and the vertical edge against the landing undisturbed.
    return [x+Math.sign(u)*t*lift*(1-Math.abs(u))*width*.314,h,z]
  }
  for(let i=0;i<segments;i++){
    const u=2*i/segments-1,v=2*(i+1)/segments-1
    const a=p(0,u),b=p(0,v)
    m.quad(section(0,u),section(0,v),b,a,white,Skin.render)
    for(const [left,right] of [[knee,0],[back,knee]]){
      m.quad(section(left,u),section(left,v),section(right,v),section(right,u),white,Skin.render)
    }
  }
  m.detail(()=>{
    const course=barrelCourse(p,rows[1],segments)
    for(let i=0;i<count;i++){
      if((i===0&&hips.includes(-1))||(i===count-1&&hips.includes(1)))continue
      const x=l+(i+.5)*step
      const drip=i===1&&hips.includes(-1)?null:course(l+i*step)
      const a=course(x),r=.334*step
      const color=shade(blue,.986+.057*Math.sin(23.716*i))
      tileEnd(m,a,drip,null,r,color)
      barrel(m,p,a,x,r,rows,color,(x-l)*scale+.5/3.24)
    }
    for(const s of sides){
      const cut=hips.includes(s)
      const at=(d:number)=>s*(1-2*d/width)
      const gap=[.436,.943,1.419,1.865,2.262,2.617,2.945]
      if(cut)for(const d of gap)tail(m,section,at(d),clamp(1.174-d*.312))
      const start=cut?12:0
      for(let i=start;i<Math.floor(count/2);i++)tail(m,section,at((i+.5)*step),0)
    }
    if(count%2)tail(m,section,0,0)
  })
  return grid
}
