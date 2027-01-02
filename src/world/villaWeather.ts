import { Model } from './mesh.ts'
import { random, shade } from './math.ts'

// Streaks below a drip edge, or rising from the foot of a baluster.
// Use the same brick bond or render as the face beneath the stain.
export function weathering(m:Model,index:number){
  const seed=random(index)
  return function trail(x:number,y:number,z:number,w:number,h:number,body:number,
    moss:number,material:number,direction=1){
    const a=m.index(),n=Math.ceil(w*43)+2
    for(let j=0;j<=n;j++){
      const t=j/n
      const k=.019+Math.min(1,t*5,(1-t)*5)*(.217+.692*seed())
      for(let i=0;i<3;i++){
        const p=direction<0?2-i:i
        const col=p===0?body:shade(moss,.665+.773*seed())
        const u=x+w*(t-.5),v=y-direction*(1-p/2)*h*k
        m.vertex([u,v,z],[0,0,1],col,material,u,v)
      }
      if(j===0)continue
      for(let i=0;i<2;i++){
        const b=a+3*j+i
        m.face(b-3,b,b+1)
        m.face(b-3,b+1,b-2)
      }
    }
  }
}
