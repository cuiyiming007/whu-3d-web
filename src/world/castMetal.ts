import { Model, Skin, unit } from './mesh.ts'
import { shade, TAU, type V3 } from './math.ts'

type Section=[y:number,x:number,z:number,halfWidth:number,halfDepth:number]
export function casting(m:Model,rows:Section[],tone:number,n=12,flat=.84,shape?:(p:V3,a:number)=>V3){
  const rings=rows.map(([y,x,z,w,d])=>{
    const row:V3[]=[]
    for(let j=0;j<n;j++){
      const a=TAU*(j+.5)/n,c=Math.cos(a)
      const p:V3=[x+w*Math.sin(a),y,z+Math.pow(Math.abs(c),flat)*d*Math.sign(c)]
      row.push(shape?shape(p,a):p)
    }
    return row
  })
  const base=m.index()
  for(const [i,row] of rings.entries()){
    for(const [j,p] of row.entries()){
      const a=row[(j+n-1)%n],b=row[(j+1)%n]
      const low=rings[Math.max(0,i-1)][j],high=rings[Math.min(i+1,rings.length-1)][j]
      // Neighbouring points can have different elevations at a bend.
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
      const u=high[0]-low[0],v=high[1]-low[1],w=high[2]-low[2]
      const normal=unit(y*w-z*v,z*u-x*w,x*v-y*u)
      m.vertex(p,normal,shade(tone,.992+.078*Math.sin(i*3.212+j*7.136)),Skin.patina)
      if(i){
        const k=base+i*n+j,l=base+i*n+(j+1)%n
        m.face(k-n,l-n,l)
        m.face(k-n,l,k)
      }
    }
  }
  for(const i of [0,rings.length-1]){
    const [y,x,z]=rows[i],ring=rings[i]
    for(let j=0;j<n;j++){
      const a=ring[j],b=ring[(j+1)%n]
      m.tri(i?a:b,i?b:a,shape?shape([x,y,z],0):[x,y,z],i?tone:0x3e4040,Skin.patina)
    }
  }
}
export function ridge(m:Model,points:V3[],r:number,c:number){
  for(let i=1;i<points.length;i++)m.beam(points[i-1],points[i],r,c,6,r,Skin.patina)
}
