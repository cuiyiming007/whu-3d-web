import { Model, Skin } from './mesh.ts'
import { random, shade, smooth, type V3 } from './math.ts'

// Exposure varies sharply between the face with the service pipe and
// the adjoining bay. The dark band and the tide mark stop at the jambs.
export function weatheredWash(m:Model,j:number,w:number,z:number,low:number,top:number,lime:number){
  const damp=j===7,cols=damp?29:j===0?18:9,rows=damp?39:j===0?28:14
  const rand=random(8393+j),span=top-low
  for(let k=0;k<=rows;k++){
    for(let i=0;i<=cols;i++){
      const x=w*(2*(i+(i===0||i===cols?0:(rand()-.5)*.483))/cols-1)
      const y=low+span*(k+(k===0||k===rows?0:(rand()-.5)*.483))/rows
      const wave=Math.sin(x*2.424+y*4.351)+Math.cos(y*8.32-x*4.22)
      const v=y+wave*.063,spot=rand()*rand(),u=smooth(w*.724,w,Math.abs(x))
      let stain=.034*u+.117*smooth(top-.255,top,y)+.082*(1-smooth(low,low+.696,v))
      if(damp){
        const patch=smooth(2.178,2.976,v+.163*x)*(1-smooth(4.572,5.116,v))
        stain+=patch*(.071+.318*spot+.055*wave)+.091*spot
      }else if(!j){
        const patch=smooth(2.369,3.253,v)*(1-smooth(3.353,3.944,v))
        stain+=patch*(.032+.204*spot)+.038*spot
      }else stain+=.061*spot
      const n=m.index()
      m.vertex([x,y,z],[0,0,1],shade(lime,.981-stain),Skin.lime,x+w,y-low)
      if(k&&i){
        m.face(n-cols-2,n-cols-1,n)
        m.face(n-cols-2,n,n-1)
      }
    }
  }
}

// Paint is missing in flakes across the lower edge of each rectangle.
// Short runs interrupt the straight brushwork and leave the wash visible.
export function oldPaint(m:Model,x:number,y:number,z:number,w:number,h:number,col:number){
  const r=random(29233+Math.round(x*172)),n=Math.max(8,Math.round(w*26)),d=w/n
  let a:V3=[x,y+.053,z],b:V3=[x+.016,y+h-.036,z]
  for(let i=1;i<=n;i++){
    const k=x+d*i,chip=r()<.114?.128*r():0
    const u:V3=[k,y+(r()-.33)*.041+chip,z]
    const v:V3=[k,y+h+(r()-.62)*.049-.42*chip,z]
    m.quad(a,u,v,b,shade(col,.848+.282*r()),Skin.lime)
    a=u;b=v
    for(let j=0;j<3;j++){
      const x0=k+(r()-.5)*d
      const y0=j===0?u[1]-.04*r():j===1?v[1]-.025*r():u[1]+h*r()*.726
      const e=.004+.012*r(),p=z+.002
      const c=j===0?shade(col,1.31):r()<.46?0xb4aa90:0x7a7366
      m.tri([x0-e,y0,p],[x0+.6*e,y0-e,p],[x0+e,y0+e*2.45,p],c,Skin.lime)
    }
  }
}
