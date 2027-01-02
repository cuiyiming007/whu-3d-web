import { Model, Skin } from './mesh.ts'
import { type V2 } from './math.ts'
import { panel, moulding } from './stoneRelief.ts'

const stone=0xe0d2b7,edge=0xb4a78f,lit=0xf3e4c7,dark=0x867962

// The small spiral stops at the foot of a much larger one, on the
// same plinth. In the south close-up both turn in the same direction.
// Keep the offset at the lower left where the outer turn joins the base.
const outline:V2[]=[
  [0,0],[0,.081],[.038,.081],[.038,.672],[.091,.672],[.091,.747],
  [.141,.747],[.141,.811],[.217,.811],[.217,.887],[.701,.887],
  [.701,.83],[.755,.83],[.755,.764],[.819,.764],[.819,.689],[.88,.689],
  [.88,.332],[.931,.332],[.931,.422],[.984,.422],[.984,.48],
  [1.324,.48],[1.324,.434],[1.384,.434],[1.384,.37],[1.431,.37],
  [1.431,.074],[1.378,.074],[1.378,0],
]
const large:V2[]=[
  [.736,.112],[.636,.112],[.636,.209],[.591,.209],[.591,.404],
  [.651,.404],[.651,.582],[.603,.582],[.603,.651],[.517,.651],
  [.517,.736],[.313,.736],[.313,.678],[.253,.678],[.253,.623],
  [.182,.623],[.182,.55],[.153,.55],[.153,.207],[.474,.207],
  [.474,.373],[.523,.373],[.523,.479],[.47,.479],[.47,.558],
  [.306,.558],[.306,.493],[.27,.493],[.27,.339],[.343,.339],
  [.343,.435],[.393,.435],
]
const small:V2[]=[
  [1.316,.273],[1.249,.273],[1.249,.341],[1.05,.341],[1.05,.286],
  [.994,.286],[.994,.172],[1.049,.172],[1.049,.102],[1.223,.102],
  [1.223,.151],[1.271,.151],[1.271,.214],[1.171,.214],[1.171,.156],
]

export function lawScroll(m:Model,s:number,span:number) {
  const at=([x,y]:V2):V2=>[s*(span-.028-x),8.69+y]
  panel(m,outline.map(at),.092,.442,stone,edge,undefined,Skin.granite,true)
  // A square neck joins the pair on the return. Its shadow runs just
  // above the bottom course, visible in the narrow slot between keys.
  m.box(s*(span+.018),8.608,.104,.278,.089,.536,stone,Skin.granite)
  m.box(s*(span+.048),8.69,.176,.218,.132,.338,edge,Skin.granite)
  m.box(s*(span+.056),8.807,.197,.223,.671,.387,stone,Skin.granite)
  m.box(s*(span+.044),9.459,.174,.196,.066,.328,lit,Skin.granite)
  m.detail(()=>{
    for(const path of [large,small]){
      const scale=path===large?1:.728
      moulding(m,path.map(at),.442,.034*scale,.021*scale,dark,edge)
      moulding(m,path.map(([x,y])=>at([x-.012*scale,y+.013*scale])),.455,
        .016*scale,.019*scale,lit,stone)
    }
  })
}
