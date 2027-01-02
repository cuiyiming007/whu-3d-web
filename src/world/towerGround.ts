import { Model, Skin } from './mesh.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { radius } from './towerPlan.ts'

type Random=()=>number

// Broad leaves against the north and west sides, shorter grasses below
// the blue patches. Keep a gap around the door and the cable clamps.
function tuft(m:Model,r:Random,x:number,z:number,h:number){
  const wide=r()<.38
  const w=wide?.042:.017
  const leaf=shade(wide?0x627635:0x8c9036,.673+.57*r())
  for(let k=0;k<14;k++){
    const a=2.4*k+r()*.33,s=Math.sin(a),c=Math.cos(a)
    const base=r()*.183,y=h*(.64+.5*r()),l=h*(.359+.536*r())
    const p=(d:number,height:number,v:number):V3=>[x+(base+d)*s+v*c,height,z+(base+d)*c-v*s]
    const crown=y*(1-l*.484),color=shade(leaf,.84+r()*.32)
    const left=p(l*.551,crown,-w),right=p(l*.551,crown,w)
    m.quad(p(0,.006,-w*.417),p(0,.006,w*.417),right,left,color,0,1,1,.467)
    m.tri(left,right,p(l,y*(1.131-l*1.147),0),shade(color,1.059))
  }
}

function earth(m:Model,r:Random,j:number,half:number,z:number){
  const n=26
  const shadeSide=j>1&&j<7
  for(let i=0;i<=n;i++){
    const x=(i/n*2-1)*half
    const spread=shadeSide?.761:j===1?.323:.501
    const w=spread*(.74+.657*r()+.359*Math.cos(i*.7))
    const k=m.index()
    for(const [d,c] of [[0,0x645539],[w*.548,shadeSide?0x747637:0x8e804b],[w,0x948053]]){
      const p:V3=[x*(1+d/z),.009,z+d]
      m.vertex(p,[0,1,0],shade(c,.851+.258*r()),Skin.lawn,x,d)
    }
    if(i)for(let t=0;t<2;t++){
      m.face(k-3+t,k-2+t,k+t)
      m.face(k+t,k-2+t,k+t+1)
    }
  }
}

function litter(m:Model,r:Random,j:number,half:number,z:number){
  for(let i=0;i<113;i++){
    const d=.221+Math.pow(r(),1.45)*3.045
    const x=(r()*2-1)*half*(1+d/z)
    if(j===1&&Math.abs(x)<1.382&&r()<.738)continue
    const a=r()*TAU,s=Math.sin(a),c=Math.cos(a)
    const w=.014+.029*r(),l=w*(1.51+.75*r())
    const leaf=shade([0x875c35,0xad8d49,0x775f40,0x9c853c,0xb49c50][i%5],.793+r()*.347)
    const p=(u:number,v:number,y:number):V3=>[x+u*c+v*s,.014+y,z+d-u*s+v*c]
    const b=p(-l,0,.003),t=p(l,0,.01)
    m.tri(b,p(0,-w,0),t,leaf)
    m.tri(b,t,p(-w*.23,w,r()*.023),shade(leaf,.787))
  }
}

export function tankFoot(m:Model){
  const half=radius*Math.sin(Math.PI/8),z=radius*Math.cos(Math.PI/8)
  const rand=random(19310927)
  for(let j=0;j<8;j++)m.at(0,0,0,j*TAU/8,()=>{
    earth(m,rand,j,half,z)
    litter(m,rand,j,half,z)
    for(let i=0;i<13;i++){
      const x=half*(2*(i+.89*rand())/13-1)
      if(j===1&&Math.abs(x+.12)<1.377||j===0&&Math.abs(x-1.243)<.293)continue
      const h=(j===0||j===1?.261:j===7?.424:.574)*(.461+.685*rand())
      tuft(m,rand,x,z+.14+rand()*.247,h)
    }
  })
}
