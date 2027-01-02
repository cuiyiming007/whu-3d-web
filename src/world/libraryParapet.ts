import { extrudeStrokes } from './campusLettering.ts'
import { sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { Model, Skin } from './mesh.ts'

// Bottom of the carved band at the head of the portico roof. The wing
// ridges run north/south and stand a little higher than this tile line.
export const brow={y:13.138,z:-4.992,wing:15.297}
const wash=0xbaa996,edge=0x9b8979,cut=0x64584e

// Trace of the west block, viewed square on. The outline rises in three
// steps. The small cuts beneath the hook do not join the main channel.
const scroll=[
  [0,191,0,37,15,37,15,24,28,24,28,13,45,13,45,0,181,0,181,12,196,12,196,25,208,25,208,34,221,34,221,191],
  [77,35,130,35,130,46,180,46,180,57,121,57,121,46,77,46],
  [62,46,75,46,75,57,62,57],
  [49,58,61,58,61,83,75,83,75,94,128,94,128,105,66,105,66,94,49,94],
  [113,71,141,71,141,96,134,96,134,82,113,82],
  [164,71,179,71,179,122,172,122,172,82,164,82],
  [11,67,23,67,23,99,11,99],
  [10,115,23,115,23,125,35,125,35,137,10,137],
  [56,123,114,123,114,134,56,134],
  [136,124,148,124,148,114,160,114,160,125,151,125,151,135,136,135],
  [173,144,188,144,188,155,173,155],
  [37,167,165,167,165,178,37,178],
  [203,167,216,167,216,178,203,178],
]

function block(m:Model,x:number,flip:number){
  const front=scroll.map(a=>a.map((v,i)=>i%2?v:flip*(v-110.5)))
  // The backing is visible through the incised strokes.
  m.box(x,.006,.009,.835,.689,.043,cut,Skin.granite)
  extrudeStrokes(m,[front],.074,0xcbb9a5,(u,v,d)=>[x+u*.00383,.835-v*.00439,.03+d])
}

function channel(m:Model,s:number,a=2.506,b=13.634){
  const mid=(a+b)*.5
  // The long slot steps down at both ends. Narrow lips cast a shadow
  // along the recessed field, even from the foot of the steps.
  m.box(s*mid,.047,.011,b-a,.729,.043,0x9e8c79,Skin.granite)
  for(const [y,w,h,d,c] of [[.004,0,.061,.103,limestone],[.059,.164,.046,.086,edge],
    [.589,.189,.056,.088,cut],[.641,.12,.064,.117,cement],[.704,0,.072,.156,wash]]){
    m.box(s*mid,y,d/2,b-a-2*w,h,d,c,Skin.granite)
  }
  for(const t of sides)for(let j=0;j<3;j++){
    const x=mid+t*((b-a)/2-j*.061-.031)
    m.box(s*x,.059,.046,.063,.551-.055*j,.093,j?edge:limestone)
    m.box(s*x,.69-.055*j,.044,.063,.027+.055*j,.098,limestone)
    m.box(s*x,.104+j*.039,.109,.065,.05,.042,wash)
  }
}

export function frontParapet(m:Model){
  m.at(0,brow.y,brow.z,0,()=>{
    m.box(0,-.384,-.269,2*brow.wing,.983,.544,0xab9984,Skin.granite)
    m.box(0,-.069,-.116,3.263,.915,.473,0xbda992,Skin.granite)
    for(const s of sides){
      m.box(s*8.458,.381,-.167,13.668,.36,.35,wash,Skin.granite)
      // Only the middle is plain. Each end returns onto a gable;
      // two adjacent scrolls meet at the inside corner.
      m.detail(()=>{
        channel(m,s)
        block(m,s*2.072,-s)
        block(m,s*14.054,s)
        block(m,s*14.912,-s)
      })
    }
    m.detail(()=>{
      m.box(0,-.014,.115,30.591,.073,.104,0x706553,Skin.metal)
      m.beam([-15.27,.047,.171],[15.27,.047,.171],.017,0xd1cbbb,6)
      for(const s of sides)for(const x of [1.622,4.174,7.617,10.538,13.706]){
        m.box(s*x,.019,.165,.036,.118,.071,0x796b58,Skin.metal)
      }
    })
  })
}

// On the short wings the raking stone members meet a flat, narrow end
// plate. The same stepped motif continues around the corner. The long
// horizontal groove sits just below the top arris on both sides.
export function wingParapet(m:Model,half:number,rise:number) {
  m.at(0,rise-.156,0,0,()=>{
    m.box(0,-.091,0,2*half,.705,.344,edge,Skin.granite)
    m.box(0,.556,0,2*half,.178,.366,wash,Skin.granite)
    m.box(0,.704,0,2*half-.129,.067,.415,limestone,Skin.granite)
    for(const s of sides) {
      m.at(s*half,0,0,s*Math.PI/2,()=>{
        m.box(0,-.354,.085,.395,1.183,.246,limestone,Skin.granite)
        m.detail(()=>{
          m.box(0,-.266,.214,.269,.918,.054,edge,Skin.granite)
          m.box(0,-.232,.247,.181,.861,.052,wash,Skin.granite)
          m.box(0,.685,.202,.311,.044,.067,wash)
          for(const t of sides){
            m.box(t*.154,-.282,.196,.044,1.011,.139,cement)
            m.box(t*.145,.739,.219,.055,.046,.062,wash)
          }
        })
      })
      m.detail(()=>m.at(0,0,s*.167,s<0?Math.PI:0,()=>{
        for(const t of sides) {
          block(m,t*(half-.461),-t)
        }
        channel(m,1,.891-half,half-.891)
        m.box(0,.016,.062,half*2-.114,.058,.142,0x685945,Skin.metal)
        m.beam([.045-half,.063,.143],[half-.045,.063,.143],.016,cement,6)
      }))
    }
  })
}

// Rain channel immediately in front of the lowest course. The upper
// halves of the circular tile ends are visible above the folded lip.
export function porticoGutter(m:Model,y:number,z:number){
  m.box(0,y-.198,z,20.804,.137,.156,0x534b40,Skin.metal)
  m.detail(()=>{
    m.box(0,y-.068,z+.079,20.824,.031,.034,0x817e71,Skin.metal)
    m.box(0,y-.207,z+.061,20.812,.029,.052,0x423e39,Skin.metal)
    for(let i=-6;i<=6;i++){
      m.box(i*1.633,y-.216,z+.075,.044,.172,.046,weathered,Skin.metal)
      m.box(i*1.633,y-.222,z-.079,.054,.024,.314,edge,Skin.metal)
    }
  })
}
