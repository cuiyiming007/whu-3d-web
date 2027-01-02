import { type V2, type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { glaze } from './heritageRoof.ts'
import { tileDrip, tileEnd } from './roofOrnaments.ts'
import { moulding, panel } from './stoneRelief.ts'
import { clubBody } from './clubPlan.ts'
import { brick, squarePanes } from './clubWindows.ts'

// The short tiled hood below the east bridge stands on its own frieze.
// Its stepped grooves and upturned coping are just visible from the hill.
function frieze(m:Model) {
  const dark=0x7d6454,clay=0xb09981,pale=0xd0b996
  m.box(0,3.12,.098,2.178,.436,.247,clay,Skin.render)
  for(const y of [3.147,3.414]){
    m.box(0,y,.185,2.217,.046,.115,dark)
    m.box(0,y+.018,.194,2.231,.022,.116,pale)
  }
  m.box(0,3.477,.157,2.298,.051,.357,clay)
  m.box(0,3.521,.214,2.442,.058,.438,limestone)
  m.detail(()=>{
    const key:V2[]=[[-.072,.002],[-.072,.229],[.073,.229],[.073,.021],[-.033,.021],
      [-.033,.162],[.021,.162],[.021,.089]]
    line(14,1.986,x=>{
      const groove:V2[]=key.map(([a,b])=>[x+a,b+3.181])
      moulding(m,groove,.222,.015,.008,dark,0x715546)
      moulding(m,groove.map(([x,y])=>[x-.005,y-.005]),.231,.008,.009,pale,clay)
    })
  })
  const talon:V2[]=[[.18,3.916],[1.139,3.928],[1.344,3.969],[1.43,4.074],[1.517,4.251],
    [1.361,4.131],[1.218,4.081],[1.071,4.063],[.144,4.059]]
  m.box(0,3.882,.077,2.346,.176,.178,0xae957e,Skin.render)
  for(const s of sides){
    panel(m,talon.map(([x,y])=>[x*s,y]),-.027,.169,clay,dark)
    m.detail(()=>moulding(m,talon.slice(4).map(([x,y])=>[s*x,y-.034]),.168,.018,.014,pale,dark))
    const edge:V2[]=[[-.037,3.757],[-.027,4.036],[.187,3.937],[.456,3.88],[.634,3.934],
      [.743,4.023],[.737,3.946],[.661,3.876],[.683,3.793],[.716,3.754],[.657,3.671],[.369,3.699]]
    panel(m,edge,-.084,.084,clay,pale,([z,y,w])=>[s*1.294+w,y,z],Skin.render,true)
    m.detail(()=>{
      m.box(s*1.296,3.756,.643,.174,.027,.141,clay)
      m.ellipsoid(s*1.296,3.816,.679,.05,.047,.036,pale,8,4)
    })
  }
  const toe=(i:number):V3=>[i*.217,3.691+.064*(i/6)**8,.593]
  const heel=(i:number):V3=>[i*.217,3.893+.04*(i/6)**8,-.011]
  for(let j=-6;j<6;j++){
    const a=toe(j),b=toe(j+1)
    const low=(q:V3,d=0):V3=>[q[0],q[1]-.117,q[2]-d]
    m.quad(a,b,heel(j+1),heel(j),glaze)
    m.quad(low(a),low(b),b,a,0x426c6b)
    m.quad(low(a,.587),low(b,.587),low(b),low(a),clay)
    m.detail(()=>{
      const p=toe(j+.5),q=heel(j+.5)
      tileEnd(m,p,a,null,.068,glaze)
      m.beam([p[0],p[1],p[2]+.016],q,.068,glaze,9,.066)
      if(j===5)tileDrip(m,b,.07,glaze)
    })
  }
}

const side=8.474,centre=5.032
const openings=[
  [-side,1.317,.433,2.727],[-centre,2.456,1.733,1.11],
  [0,1.906,0,2.852],[centre,2.456,1.733,1.11],[side,1.317,.433,2.727],
]

export function diningEnd(m:Model,front:boolean){
  const half=clubBody.south
  let left=-half
  // Separate reveals, with a narrow door under upright brick voussoirs
  // at each end and a three-light window between it and the portal.
  for(const [x,w,y,h] of openings){
    const l=x-w*.5
    m.box((left+l)/2,-.373,-.19,l-left,5.194,.38,brick,Skin.limeBrick)
    m.box(x,-.373,-.19,w,y+.373,.38,brick,Skin.limeBrick)
    m.box(x,y+h,-.19,w,4.821-y-h,.38,brick,Skin.limeBrick)
    left=x+w*.5
    const window=Math.abs(x)===centre
    m.at(x,y,-.203,0,()=>squarePanes(m,w+.016,h,window?3:2,window?3:5,!window))
  }
  m.box((left+half)/2,-.373,-.19,half-left,5.194,.38,brick,Skin.limeBrick)
  for(const s of sides) {
    m.box(s*centre,1.595,.037,2.685,.142,.236,cement)
    m.box(s*centre,2.842,.018,2.679,.263,.126,limestone,Skin.ashlar)
    m.box(s*side,3.16,.017,1.529,.303,.066,0x77695c)
    m.detail(()=>line(20,1.452,x=>m.box(s*side+x,3.161,.04,.071,.294,.04,brick,Skin.render)))
    if(front)for(let j=0;j<3;j++){
      const d=1.151-j*.33
      m.box(s*side,-.172,d*.5,1.758,.333+.161*j,d,cement,Skin.ashlar)
    }
    m.box(s*1.063,0,-.048,.211,2.873,.223,limestone,Skin.ashlar)
    m.box(s*.949,.004,-.088,.061,2.857,.146,0x72332e)
    m.box(s*1.061,2.78,.033,.264,.084,.177,cement)
  }
  m.box(0,2.854,.027,2.431,.291,.275,limestone,Skin.ashlar)
  m.box(0,3.101,.069,2.465,.059,.311,highlight)
  if(front)frieze(m)
}
