import { Model } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { universityCharacter } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'

const navy='#243855',cream='#f4f2e6'

export function lingboBadge(m:Model) {
  const n=60
  function pt(i:number,d:number,r:number):V3 {
    return [Math.sin(i*TAU/n)*r,Math.cos(i*TAU/n)*r,d]
  }
  for(let i=0;i<n;i++){
    const a=pt(i,0,.287),b=pt(i+1,0,.287)
    const u=pt(i,.052,.287),v=pt(i+1,.052,.287)
    const j=pt(i,.061,.282),k=pt(i+1,.061,.282)
    m.quad(a,u,v,b,0x1c293d)
    m.quad(u,j,k,v,0x344965)
    m.tri([0,0,.061],k,j,0x243855)
  }
  m.label(0,0,.064,.568,.568,'WUHAN UNIVERSITY\n1893\n武汉大学',cream,'transparent',undefined,c=>
    universitySeal(c,navy,navy,cream))
}

/** Set each character independently. 大 is only half the height of 武. */
export function lingboName(m:Model){
  const centers=[3.083,2.554,2.142,1.732]
  const heights=[.451,.447,.485,.478]
  centers.forEach((y,i)=>m.at(0,y,0,0,()=>universityCharacter(m,i,heights[i],0xb32b3a)))
}
