import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin } from './mesh.ts'
import { panel } from './stoneRelief.ts'
import type { V2, V3 } from './math.ts'
import { highlight } from './heritage.ts'

// Traced on the north gable after rectifying the view from the bridge.
// Coordinates run from the centre of each seal towards the outer eave.
const upper:V2[]=[
  [-.891,.394],[-.746,.394],[-.746,.517],[-.629,.517],[-.629,.637],[-.473,.637],
  [-.473,.735],[.332,.735],[.332,.651],[.441,.651],[.441,.537],[.541,.537],
  [.541,.422],[.696,.422],[.696,-.473],[.592,-.473],[.592,-.573],[.258,-.573],
  [.258,-.717],[-.322,-.717],[-.322,-.635],[-.503,-.635],[-.503,-.549],
  [-.588,-.549],[-.588,-.271],[-.701,-.271],[-.701,-.195],[-.891,-.195],
]
const low:V2[]=[
  [-.858,.324],[-.768,.324],[-.768,.577],[-.657,.577],[-.657,.708],[.426,.708],
  [.426,.593],[.566,.593],[.566,-.463],[.481,-.463],[.481,-.592],[.326,-.592],
  [.326,-.724],[-.573,-.724],[-.573,-.614],[-.743,-.614],[-.743,-.27],[-.858,-.27],
]
const headKey:V2[]=[
  [-.571,-.048],[-.571,.239],[-.439,.239],[-.439,.333],[.165,.333],
  [.165,.279],[.229,.279],[.229,-.277],[.156,-.277],[.156,-.327],
  [-.362,-.327],[-.362,.081],[-.062,.081],
]
const footKey:V2[]=[
  [-.702,.063],[-.702,-.154],[-.581,-.154],[-.581,-.319],[-.318,-.319],
  [-.318,-.383],[-.186,-.383],[-.186,-.436],[.149,-.436],[.149,-.361],
  [.242,-.361],[.242,.433],[.17,.433],[.17,.512],[-.121,.512],[-.121,.464],
  [-.321,.464],[-.321,.351],[-.443,.351],[-.443,.062],[-.308,.062],[-.308,-.091],
  [-.024,-.091],[-.024,.176],[.053,.176],
]

// Square returns. Cut the spiral all the way through the facing course
// so the vertical sides and the bottom remain visible in a grazing view.
function channel(path:V2[]){
  const edge=(s:number)=>path.map(([x,y],i):V2=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)]
    return [x+s*Math.sign(b-d),y+s*Math.sign(c-a)]
  })
  return [...edge(.021),...edge(-.021).reverse()]
}

function carvedFace(m:Model,points:V2[],key:V2[]){
  const hole=channel(key)
  const ring=points.concat(hole)
  const pt=(i:number):V3=>[...ring[i],.286]
  const vector=([x,y]:V2)=>new Vector2(x,y)
  panel(m,hole,.233,.236,0x807969,0x9a9386)
  for(const [a,b,c] of ShapeUtils.triangulateShape(points.map(vector),[hole.map(vector)]))
    m.tri(pt(a),pt(b),pt(c),0xe4e0d4,Skin.render)
  for(const loop of [points,hole])loop.forEach(([x,y],i)=>{
    const [a,b]=loop[(i+1)%loop.length]
    m.quad([x,y,.232],[a,b,.232],[a,b,.286],[x,y,.286],loop===hole?0x847d71:0xb7b09f)
  })
}

function finial(m:Model,s:number){
  const x=-s*.052,a=.35
  for(const [y,w,h,col] of [[.665,.819,.076,highlight],[.739,.657,.127,0xbab4a8],
    [.855,.74,.055,0xc8c3b6],[.905,.776,.056,0xa9a397],[.951,.749,.056,highlight]])
    m.box(x,y,-.081,w,h,w,col,Skin.washed)
  m.box(x,1.003,-.081,.7,.672,.7,0xdfdbcf,Skin.washed)
  for(let j=0;j<4;j++)m.at(x,1.339,-.081,j*Math.PI*.5,()=>{
    const end:V3=[0,0,a+.048],z=a+.004
    m.tri([-.318,.307,z],[-.318,-.307,z],end,0xc7c2b5)
    m.tri([-.318,-.307,z],[.318,-.307,z],end,0xb9b1a4)
    m.tri([.318,-.307,z],[.318,.307,z],end,0xd8d5c7)
    m.tri([.318,.307,z],[-.318,.307,z],end,0xebe6dc)
  })
}

export function gymSeal(m:Model,s:number,high:boolean) {
  m.at(s*(high?6.93:10.16),high?12.346:9.082,0,0,()=>{
    const mirror=(p:V2[])=>p.map(([x,y]):V2=>[s*x,y])
    const points=mirror(high?upper:low)
    const outline=(f:number)=>points.map(([x,y]):V2=>[f*x,f*y])
    panel(m,outline(1.107),-.313,.142,0xe1dcce,0xc0b9a9,undefined,Skin.granite,true)
    panel(m,outline(1.047),.141,.218,0xd2cdbe,0x9a9386)
    panel(m,points,.217,.233,0xd4cdbf,0xb7b09f)
    if(high)finial(m,s)
    m.detail(()=>carvedFace(m,points,mirror(high?headKey:footKey)))
  })
}
