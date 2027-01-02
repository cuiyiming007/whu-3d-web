import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { cement, limestone } from './heritage.ts'
import { moulding, panel } from './stoneRelief.ts'
import type { V2 } from './math.ts'

const light=0xe3d2ba,stone=0xc9b89e,dark=0x816e58

// Viewed square on, the middle pair are long rectangular hooks with
// the free ends pointing outwards. Each has a second turn down to the
// bed of the ridge on the outside of the panel.
function hook(m:Model,s:number) {
  const x=s*1.944
  m.box(x,-.034,.006,1.126,.814,.437,stone,Skin.granite)
  m.box(x,.752,.007,1.092,.079,.479,light,Skin.granite)
  m.detail(()=>{
    const at=([u,y]:V2):V2=>[x+s*u,y]
    const path:V2[]=[[.532,.009],[.532,.26],[-.414,.26],[-.414,.557],[-.3,.557],
      [-.3,.616],[.33,.616],[.33,.423],[.014,.423],[.014,.513]]
    moulding(m,path.map(at),.226,.039,.029,dark,light)
    m.box(s*1.384,.022,.226,.041,.727,.049,light)
  })
}

// The end closer to the hip has a high spiral with stepped shoulders.
// Its lower neighbour faces it and dies away into the level coping.
function pair(m:Model,s:number,half:number) {
  const at=([u,y]:V2):V2=>[s*(half+.224-u),y]
  const silhouette:V2[]=[[0,-.015],[0,.748],[.07,.748],[.07,.885],[.158,.885],[.158,.968],
    [.251,.968],[.251,1.031],[.965,1.031],[.965,.979],[1.054,.979],[1.054,.89],
    [1.131,.89],[1.131,.794],[1.18,.794],[1.18,.726],[1.298,.726],[1.298,.77],
    [1.724,.77],[1.724,.715],[1.812,.715],[1.812,.647],[1.873,.647],[1.873,-.015]]
  panel(m,silhouette.map(at),-.202,.241,light,cement,undefined,Skin.granite,true)
  m.detail(()=>{
    const groove=(points:V2[])=>moulding(m,points.map(at),.242,.04,.03,dark,0xf0dec2)
    groove([[.05,.133],[.987,.133],[.987,.661],[.927,.661],[.927,.786],[.817,.786],
      [.817,.857],[.283,.857],[.283,.79],[.199,.79],[.199,.423],[.284,.423],[.284,.336],
      [.699,.336],[.699,.582],[.644,.582],[.644,.652],[.446,.652],[.446,.505],[.53,.505]])
    groove([[1.134,.713],[1.134,.289],[1.215,.289],[1.215,.176],[1.65,.176],[1.65,.259],
      [1.731,.259],[1.731,.562],[1.634,.562],[1.634,.617],[1.415,.617],[1.415,.426],[1.513,.426]])
    m.box(s*(half-.939),.041,.245,.054,.174,.073,cement)
  })
}

export function lawRidge(m:Model,width:number,top:number){
  m.at(0,top,0,0,()=>{
    // Keep the bed continuous under the ornaments. A raised upper lip
    // and a narrow darker joint distinguish the copings from the field.
    m.box(0,-.055,0,width+.254,.775,.349,limestone,Skin.render)
    m.box(0,.695,0,width-2.91,.088,.425,light,Skin.granite)
    m.box(0,-.043,.025,2.771,.932,.451,stone,Skin.granite)
    m.box(0,.862,.019,2.711,.092,.496,light)
    m.detail(()=>{
      m.wall(0,.664,.187,width-3.212,.031,0x887565)
      m.wall(0,.796,.255,2.667,.046,0xa8947c)
      m.wall(0,.034,.181,width-3.27,.036,cement)
    })
    for(const s of sides){
      hook(m,s)
      pair(m,s,width*.5)
    }
  })
}
