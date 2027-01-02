import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { cement, limestone } from './heritage.ts'
import { panel, moulding } from './stoneRelief.ts'
import type { V2 } from './math.ts'

const stone=0xdac7ae,lit=0xeadcc4,shadow=0x957e69

// The long ridges have three adjacent steps at each end. On both the east
// and south elevations the smaller two share a jog in the lower border.
// Measure towards the middle of the wall from the outside of the hip.
function terminal(m:Model,half:number,s:number){
  const at=([u,y]:V2):V2=>[s*(half+.244-u),y]
  const shape:V2[]=[[0,.058],[0,.881],[.062,.881],[.062,1.01],[.164,1.01],[.164,1.092],
    [.648,1.092],[.648,1.037],[.781,1.037],[.781,.968],[.934,.968],[.934,.886],
    [1.074,.886],[1.074,.789],[1.201,.789],[1.201,.839],[1.49,.839],[1.49,.787],
    [1.638,.787],[1.638,.707],[1.759,.707],[1.759,.745],[2.26,.745],[2.26,.703],
    [2.432,.703],[2.432,.058]]
  panel(m,shape.map(at),-.121,.243,stone,cement,undefined,Skin.granite,true)
  m.detail(()=>{
    const groove=(path:V2[])=>moulding(m,path.map(at),.244,.037,.023,shadow,lit)
    groove([[.134,.154],[.134,.929],[.566,.929],[.566,.882],[.711,.882],[.711,.788],
      [.799,.788],[.799,.646],[.886,.646],[.886,.381],[.323,.381],[.323,.69],[.494,.69],[.494,.593]])
    groove([[1.134,.761],[1.134,.479],[1.463,.479],[1.463,.636],[1.363,.636]])
    groove([[1.786,.631],[2.268,.631],[2.268,.383],[1.962,.383],[1.962,.492],[2.098,.492]])
    groove([[.231,.201],[1.258,.201],[1.258,.256],[1.486,.256],[1.486,.352],
      [1.613,.352],[1.613,.514]])
    groove([[1.424,.106],[1.673,.106],[1.673,.209],[2.368,.209]])
  })
}

export function artsRidge(m:Model,width:number,top:number){
  m.at(0,top,0,0,()=>{
    m.box(0,-.046,0,width+.311,.636,.349,limestone,Skin.render)
    m.box(0,.556,0,width+.341,.075,.414,lit)
    m.box(0,.027,.024,3.132,.768,.438,stone,Skin.granite)
    m.box(0,.772,.004,2.965,.089,.486,lit)
    for(const s of sides){
      terminal(m,width/2,s)
      const x=1.93*s
      m.box(x,.025,.008,.777,.697,.44,stone,Skin.granite)
      m.box(x,.706,.003,.645,.066,.497,lit)
      m.detail(()=>{
        const spiral:V2[]=[[-.297,.061],[.301,.061],[.301,.646],[-.237,.646],[-.237,.213],
          [.142,.213],[.142,.497],[-.091,.497],[-.091,.366]]
        moulding(m,spiral.map(([u,y])=>[x+s*u,y]),.231,.039,.03,shadow,lit)
        m.box(s*1.509,.138,.241,.077,.61,.029,lit)
      })
    }
  })
}
