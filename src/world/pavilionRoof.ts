import { Model, Skin } from './mesh.ts'
import { lerp, TAU, type V3 } from './math.ts'
import { pavilionHip } from './pavilionHip.ts'
import { pavilionClay } from './pavilionClay.ts'
import { shift, type Slope } from './heritageRoof.ts'

interface RoofRing {
  n:6|8
  eave:number
  r:number
  neck:number
  rise:number
  lift:number
  tile:number
  crest:number
}

// The water tower's plaster cornice is cast in steps. Blending the
// corner lift all the way down to the wall would bend the level ring
// which bears on the two consoles at each corner.
function towerCornice(m:Model,p:Slope,count:number,lower:boolean) {
  const lip=0xdac99e,stone=0xcaba92,dark=0x968461
  // Radius, drop below the eave, fraction of corner rise, face tint.
  const profile=lower?[
    [8.061,0,1,lip],[8.061,.192,1,lip],[7.921,.201,.934,stone],
    [7.885,.226,.911,dark],[7.642,.284,.779,lip],[7.592,.327,.74,stone],
    [7.271,.345,.473,stone],[7.007,.298,.178,lip],[6.793,.263,.037,lip],
    [6.612,.27,0,stone],[6.487,.381,0,lip],[6.458,.432,0,stone],
    [6.389,.438,0,dark],[6.337,.503,0,lip],[6.029,.514,0,stone],
  ]:[
    [5.78,0,1,lip],[5.78,.196,1,lip],[5.638,.2,.912,stone],
    [5.593,.238,.861,dark],[5.217,.276,.559,lip],[4.858,.257,.193,stone],
    [4.541,.218,.052,lip],[4.336,.224,0,stone],[4.331,.302,0,dark],
    [4.258,.326,0,lip],[4.126,.536,0,stone],[4.066,.576,0,lip],
  ]
  // Scale the section from the projected outside edge, keeping the
  // stepped returns flush with the underside of the fitted octagon.
  const angle=Math.PI/8
  const size=p(0,0)[2]/(profile[0][0]*Math.cos(angle))
  const point=(j:number,u:number):V3=>{
    const [r,drop,scale]=profile[j]
    return [size*r*Math.sin(angle)*u,p(0,u)[1]*scale-drop*size,size*r*Math.cos(angle)]
  }
  for(let i=1;i<=count;i++){
    const a=2*(i-1)/count-1,b=2*i/count-1
    for(let j=1;j<profile.length;j++){
      m.quad(point(j,a),point(j,b),point(j-1,b),point(j-1,a),profile[j][3],Skin.lime,.24,.167,.951)
    }
  }
}

function memorialEaves(m:Model,p:Slope,count:number) {
  const blue=0x2d3147,ochre=0xeaaa46
  const soffit=(t:number,u:number):V3=>{
    const [x,,z]=p(.404*t,u)
    return [x,lerp(p(0,u)[1]-.111,.334,t),z]
  }
  for(let i=1;i<=count;i++){
    const a=2*(i-1)/count-1,b=2*i/count-1
    const l=soffit(0,a),h=soffit(0,b)
    m.quad(l,h,p(0,b),p(0,a),0x5a3334)
    m.quad(soffit(1,a),soffit(1,b),h,l,ochre)
    m.quad(shift(l,-.033),shift(h,-.033),h,l,blue)
    m.quad(shift(l,-.033),shift(h,-.033),soffit(.063,b),soffit(.063,a),0xb27632)
    if(i===1)continue
    // The stepped tails stop behind the fascia. Dark painted sides
    // alternate with the thinner ochre faces under the sweep.
    const shape=[[.027,.016],[.027,-.038],[.454,-.058],[.454,-.117],
      [1,-.1],[1,.015],[.454,.014]]
    const at=(k:number,side:number)=>{
      const [t,depth]=shape[k]
      return shift(soffit(t,a+.019*side),depth)
    }
    for(let j=0;j<5;j++)
      m.quad(at(j,-1),at(j,1),at(j+1,1),at(j+1,-1),j===2?ochre:blue)
    for(const side of [-1,1]){
      m.quad(at(0,side),at(1,side),at(2,side),at(6,side),blue)
      m.quad(at(6,side),at(3,side),at(4,side),at(5,side),blue)
    }
  }
  // A wider diagonal member meets the console over each round post.
  m.at(0,0,0,Math.PI/6,()=>{
    m.box(0,.204,2.724,.113,.162,1.541,blue)
    m.box(0,.196,2.724,.059,.018,1.523,ochre)
    m.box(0,.285,3.047,.107,.139,.892,blue)
  })
}

/** The slab, hips and ceramic courses all meet on the same polygon. */
export function pavilionRoof(m:Model,o:RoofRing) {
  const {n,eave,r,neck,rise,lift,tile,crest}=o
  const s=Math.sin(Math.PI/n),c=Math.cos(Math.PI/n),small=n===6
  const count=small?16:neck>1?27:19
  const rows=[0,.065,.158,.296,.464,.658,.801,.928,1]
  const p=(t:number,u:number):V3=>{
    const radius=lerp(r,neck,t),bow=lift*Math.abs(u)**2.46*(1-t)**2.21
    return [s*radius*u,bow+rise*(.29*t+.71*t*t),c*radius]
  }
  for(let j=0;j<n;j++)m.at(0,eave,0,j*TAU/n,()=>{
    pavilionClay(m,p,rows,count,tile,small)
    if(small)memorialEaves(m,p,count)
    else towerCornice(m,p,count,neck>1)
    pavilionHip(m,p,n,crest)
  })
}
