import { Model, Skin, unit } from './mesh.ts'
import { clamp, shade, type V2 } from './math.ts'

/** A cast relief has a single continuous face. Take the envelope of
 * the masses and the finer strokes before computing the highlights, so
 * a projecting curl neither floats above the field nor cuts its neighbour. */
export class Plaster {
  private z:Float32Array
  constructor(private left:number,private bottom:number,private step:number,
    private w:number,private h:number,private back:number) {
    this.z=new Float32Array(w*h).fill(back)
  }
  private stamp(x:number,y:number,a:number,b:number,depth:(u:number,v:number)=>number) {
    const {w,h,left,bottom,step,z}=this
    const x0=Math.max(0,Math.ceil((x-a-left)/step)),x1=Math.min(w-1,Math.floor((x+a-left)/step))
    const y0=Math.max(0,Math.ceil((y-b-bottom)/step)),y1=Math.min(h-1,Math.floor((y+b-bottom)/step))
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const k=i+j*w
      z[k]=Math.max(z[k],depth(left+i*step-x,bottom+j*step-y))
    }
  }
  oval(x:number,y:number,a:number,b:number,top:number,rise:number) {
    this.stamp(x,y,a,b,(u,v)=>{
      const p=1-(u/a)**2-(v/b)**2
      return p>0?top-rise*(1-Math.sqrt(p)):this.back
    })
  }
  ridge(path:V2[],width:number,top:number,rise:number,end=1,round=true,drop=0) {
    if(round)for(let j=0;j<2;j++){
      const p=[path[0]]
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[a,b]=path[i]
        p.push([.75*x+.25*a,.75*y+.25*b],[.25*x+.75*a,.25*y+.75*b])
      }
      p.push(path[path.length-1])
      path=p
    }
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],a=path[i][0]-x,b=path[i][1]-y,q=a*a+b*b||1
      const pad=width*Math.max(1,end)
      this.stamp(x+a/2,y+b/2,Math.abs(a/2)+pad,Math.abs(b/2)+pad,(u,v)=>{
        const t=clamp((a*u+b*v)/q+.5)
        const progress=(i-1+t)/(path.length-1),r=width*(1+(end-1)*progress)
        const f=1-((u-a*(t-.5))**2+(v-b*(t-.5))**2)/(r*r)
        return f>0?top-drop*progress-rise*(1-Math.sqrt(f)):this.back
      })
    }
  }
  // Each incised line cuts just once, even at the shared ends of the
  // segments defining it. Leave a thin layer over the wall behind it.
  groove(path:V2[],radius:number,depth:number) {
    const cut=new Plaster(this.left,this.bottom,this.step,this.w,this.h,0)
    cut.ridge(path,radius,depth,depth)
    const z=this.z
    for(let i=0;i<z.length;i++)if(cut.z[i])z[i]=Math.max(this.back,z[i]-cut.z[i])
  }
  finish() {
    // A steep bevel joins the raised runs to the wall. Two small
    // smoothing passes soften the creases in the plaster casting.
    const {w,h,step,z}=this
    for(const d of [1,-1]){
      for(let j=d>0?1:h-2;j>0&&j<h-1;j+=d)for(let i=d>0?1:w-2;i>0&&i<w-1;i+=d){
        const k=i+w*j
        z[k]=Math.max(z[k],Math.max(z[k-d],z[k-w*d])-step*5,
          Math.max(z[k-w*d+1],z[k-w*d-1])-step*7)
      }
    }
    for(const d of [1,w,1,w]){
      const p=this.z,z=p.slice()
      for(let k=w;k<z.length-w;k++)z[k]=.162*(p[k-d]+p[k+d])+.676*p[k]
      this.z=z
    }
    return this
  }
  draw(m:Model,side:number,color:number) {
    const {w,h,left,bottom,step,back,z}=this
    const rows=new Int32Array(w*2).fill(-1)
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
      const k=i+j*w,index=i+w*(j%2)
      if(z[k]<=back+.0001){
        rows[index]=-1
        continue
      }
      const d=m.index(),a=rows[i-1+w*(1-j%2)],b=rows[i+w*(1-j%2)],c=rows[index-1]
      rows[index]=d
      const n=unit(side*(z[k-1]-z[k+1]),z[k-w]-z[k+w],2*step)
      let occlusion=0
      for(const r of [3,7]){
        if(i<r||i+r>=w||j<r||j+r>=h)continue
        const v=z[k-r]+z[k+r]+z[k-w*r]+z[k+w*r]
        occlusion+=clamp((v*.25-z[k])/(r*step),-.178,.93)
      }
      const tint=shade(color,.968+.132*n[1]+.049*n[2]-.313*occlusion)
      m.vertex([side*(left+i*step),bottom+j*step,z[k]],n,tint,Skin.carving)
      if(a<0||b<0||c<0)continue
      if(Math.abs(z[k]-z[k-w-1])<Math.abs(z[k-1]-z[k-w])){
        if(side>0){m.face(a,b,d);m.face(a,d,c)}
        else{m.face(a,d,b);m.face(a,c,d)}
      }else{
        if(side>0){m.face(a,b,c);m.face(b,d,c)}
        else{m.face(a,c,b);m.face(b,c,d)}
      }
    }
  }
}
