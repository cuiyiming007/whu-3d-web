import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { bridgeDoor, bridgeStages, bridgeWidth } from './fifthPlan.ts'
import type { V3 } from './math.ts'

const porcelain=0xe6e5df,cap=0xf3f2e9,stone=0xb1a89c,steel=0x777976
const radius=bridgeWidth/2,wall=.214,top=1.078,soffit=-.536

// The green glass over the landing is recessed between blind, tile-faced
// bays. The storm hood is wider than the door and returns at either end.
export function westEnd(m:Model) {
  const y=bridgeDoor
  for(const s of sides){
    m.box(s*6.451,-.06,.406,8.042,21.637,1.127,porcelain,Skin.ceramic)
    m.box(s*8.713,-.039,.547,3.526,25.468,1.213,porcelain,Skin.ceramic)
    m.box(s*2.298,.04,.509,.473,21.523,1.116,cap,Skin.ceramic)
    for(const h of [12.148,16.278,20.477]){
      m.box(s*4.748,h,.927,4.46,.665,.517,porcelain,Skin.ceramic)
      m.box(s*4.748,h+.648,.943,4.518,.09,.579,cap)
    }
  }
  m.box(0,0,.249,4.336,y,.774,porcelain,Skin.ceramic)
  m.box(0,y+4.734,.263,4.243,7.157,.725,porcelain,Skin.ceramic)
  m.box(0,y-.157,.433,4.416,.157,1.082,stone,Skin.granite)
  m.wall(0,y,.102,4.206,4.793,0x234355,Skin.glass,6,2)
  m.box(0,y+2.577,.402,4.284,.211,1.081,porcelain,Skin.ceramic)
  m.box(0,y+4.669,.479,4.311,.191,1.159,cap,Skin.ceramic)
  m.detail(()=>{
    line(7,4.12,x=>{
      m.box(x,y,.156,.087,2.67,.142,0xa3a69f)
      m.box(x,y+2.731,.136,.067,1.946,.071,0x757d7d)
    })
    for(const h of [.09,2.201])m.box(0,y+h,.138,4.187,.082,.138,0xbcc0ba)
    for(const x of [-1.369,0,1.369])for(const s of sides)
      m.box(x+s*.103,y+.773,.251,.036,.644,.054,steel)
  })
}

function balustrade(m:Model,s:number,a:number,b:number,h:number,k:number,stairs:boolean) {
  const x=radius*s,t=x+s*wall
  function face(i:V3,j:V3,l:V3,p:V3,color:number,skin=0,u=1,v=1) {
    if(s>0)m.quad(i,j,l,p,color,skin,u,v)
    else m.quad(j,i,p,l,color,skin,u,v)
  }
  const run=Math.hypot(b-a,k-h)
  face([x,h+soffit,a],[x,k+soffit,b],[x,k+top,b],[x,h+top,a],porcelain,Skin.ceramic,run,top-soffit)
  face([t,h+soffit,a],[t,h+top,a],[t,k+top,b],[t,k+soffit,b],porcelain,Skin.ceramic,top-soffit,run)
  face([x,h+top,a],[x,k+top,b],[t,k+top,b],[t,h+top,a],cap)
  face([x,h+soffit,a],[t,h+soffit,a],[t,k+soffit,b],[x,k+soffit,b],0xb6b3aa)
  m.detail(()=>{
    // Six courses. Continue their shallow reveals over the sloping returns.
    for(let i=1;i<6;i++) {
      const offset=soffit+(top-soffit)*i/6,p=t+.008*s
      face([p,h+offset,a],[p,h+offset+.022,a],[p,k+offset+.022,b],[p,k+offset,b],0xa8a69c)
    }
    const r=x-.184*s
    if(stairs||k<bridgeDoor){
      m.beam([r,h+.894,a],[r,k+.894,b],.037,steel)
      m.beam([r,h+.371,a],[r,k+.371,b],.021,steel)
      const n=Math.ceil(run/1.36)
      for(let i=0;i<n;i++){
        const y=h+(k-h)*i/n,z=a+(b-a)*i/n
        m.beam([r,y-.032,z],[r,y+.904,z],.028,steel)
      }
    }
  })
}

export function westBridge(m:Model) {
  for(const [a,b,high,low,n] of bridgeStages){
    const count=n||1,depth=(b-a)/count
    for(let i=0;i<count;i++) {
      const y=high-(high-low)*i/count
      m.box(0,y-.39,a+(i+.5)*depth,bridgeWidth,.39,depth+.002,stone,Skin.granite)
    }
    m.quad([-radius,high+soffit,a],[radius,high+soffit,a],[radius,low+soffit,b],[-radius,low+soffit,b],0xbfbcb4)
    for(const s of sides) {
      balustrade(m,s,a,b,high,low,n>0)
      if(!n) {
        const x=s*2.549
        m.box(x,-.24,b-.404,.583,low-.221,.663,0xd3d2c7,Skin.ceramic)
        m.box(x,low-.872,b-.404,.71,.359,.812,porcelain,Skin.ceramic)
      }
    }
  }
  const [,z,,h]=bridgeStages[bridgeStages.length-1]
  for(const s of sides) {
    const r=(radius-.184)*s
    m.box(s*(radius+wall/2),h+soffit,z,wall,top-soffit,.034,porcelain,Skin.ceramic)
    m.beam([r,h-.053,z],[r,h+.893,z],.028,steel)
  }
}
