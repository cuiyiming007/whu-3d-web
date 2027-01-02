import { Model, Skin } from './mesh.ts'
import { line } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { labTurn, turnBays, lowLip, tower, wingCorner, wingFoot, wingAngle, slopeRun, wingRoof, wingTop } from './biologyPlan.ts'
import { sash } from './campusFittings.ts'

const belt=0xe4dbcb,white=0xf5f1e8,shade=0x968f88,steel=0x808582,tile=Skin.ceramic

/** Three pairs of bands follow the glass around the tower. Keep the dark
 * mullions behind the white bands, with a continuous granite plinth. */
function roundEnd(m:Model){
  for(let i=0;i<labTurn.length-1;i++){
    const [x,z]=labTurn[i],[u,v]=labTurn[i+1],w=Math.hypot(u-x,v-z)
    const rim=i<turnBays/2?lowLip:wingTop
    m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      m.wall(0,-.914,0,w,2.253,shade,Skin.granite)
      m.box(0,1.257,.028,w+.033,.112,.201,0xb6aca3,Skin.granite)
      m.wall(0,1.347,0,w,rim-1.347,0x3c7e82,Skin.curtain,1,i<turnBays/2?11:12,.42)
      m.box(0,rim-.067,0,w+.063,.119,.161,steel)
    })
    // In the unrolled elevation the stripes are parallel diagonals.
    // They rise with the stair, by just under 2.9 m per half turn.
    const edge=(j:number,y:number):V3=>{
      const [a,b]=labTurn[j],scale=1+.036/tower.r
      return [tower.x+(a-tower.x)*scale,y+2.88*(j/turnBays-1),tower.z+(b-tower.z)*scale]
    }
    for(const y of [5.285,9.676,13.442])for(const a of [y,y+.774]){
      m.quad(edge(i,a),edge(i+1,a),edge(i+1,a+.427),edge(i,a+.427),white)
    }
  }
  const height=4.094,r=1.318
  m.at(tower.x,wingTop,tower.z,0,()=>{
    m.column(0,-1.208,0,r,height+1.208,0xe3e1da,36)
    m.column(0,height,0,2.811,.19,0xc5c6be,36,2.836)
    // The underside of the projecting disc is visible from the foot of
    // the stairs. Radial ribs stop short of its metal drip edge.
    for(let i=0;i<36;i++){
      const p=(j:number):V3=>[Math.sin(j*Math.PI/18)*2.811,height,Math.cos(j*Math.PI/18)*2.811]
      m.tri([0,height,0],p(i+.5),p(i-.5),0xc3bfb7)
    }
    for(let i=0;i<12;i++)m.at(0,0,0,i*Math.PI/6,()=>{
      m.box(0,height-.227,2.033,.139,.249,1.49,0xd0cec7)
      m.detail(()=>m.box(0,height-.244,2.033,.192,.049,1.501,0xb8b5ad))
    })
    m.detail(()=>{
      for(const y of [.613,2.438])m.column(0,y,0,r+.008,.031,steel,36)
      for(let i=0;i<9;i++)m.at(0,0,0,i*Math.PI*2/9,()=>m.wall(0,0,r+.007,.032,height,steel))
    })
  })
}

/** The outer wall runs up to the right stair tower. Together with the
 * sloping wall of the light well it forms a narrow diagonal wing. */
export function curvedEnd(m:Model){
  const end:V2=[24.648,43.675]
  const [x,z]=labTurn[0],[u,v]=wingCorner
  const w=Math.hypot(x-end[0],z-end[1]),angle=Math.atan2(end[1]-z,x-end[0])
  const a=u-slopeRun*Math.cos(wingAngle),b=v+slopeRun*Math.sin(wingAngle)
  const run=(b-z)/Math.sin(angle),back=x-run*Math.cos(angle)
  m.polygon([end,[back,b],[a,b],wingFoot],wingRoof,0x9a9b97,Skin.paving)
  // The outer half of the parapet steps down by a course of glazing.
  const hub:V2=[tower.x,tower.z],mid=(a+back)/2,[p,q]=labTurn[turnBays/2]
  const outer=labTurn.slice(0,turnBays/2+1),inner=labTurn.slice(turnBays/2)
  m.polygon([...outer,hub],lowLip,0xa6a8a2,Skin.paving)
  m.polygon([...inner,hub],wingTop,0xa6a8a2,Skin.paving)
  m.quad([x,lowLip,z],[tower.x,lowLip,tower.z],[mid,wingRoof,b],[back,wingRoof,b],0xa1b3b8,Skin.sheet,4,slopeRun)
  m.quad([tower.x,wingTop,tower.z],[u,wingTop,v],[a,wingRoof,b],[mid,wingRoof,b],0xa1b3b8,Skin.sheet,4,slopeRun)
  m.quad([tower.x,lowLip,tower.z],[p,lowLip,q],[p,wingTop,q],[tower.x,wingTop,tower.z],0x3d7474,Skin.curtain,4,1)
  m.tri([mid,wingRoof,b],[tower.x,lowLip,tower.z],[tower.x,wingTop,tower.z],steel,Skin.sheet)
  roundEnd(m)
  m.at(end[0],0,end[1],angle,()=>{
    m.wall(w/2,-3.542,0,w,wingRoof+3.542,0xb5b0af,tile,w,wingRoof,.81)
    m.tri([w-run,wingRoof,0],[w,wingRoof,0],[w,lowLip,0],0x9d9a98,tile)
    for(let j=0;j<4;j++){
      const y=1.071+j*3.336
      m.wall(w/2,y-.33,.032,w,.621,belt,tile)
      line(12,w-5.354,x=>sash(m,w/2+x,y+.635,4.441,2.079,white,0x425561,undefined,6))
    }
    line(13,w-.77,x=>m.box(w/2+x,.73,.368,.388,wingRoof-.817,.981,belt,tile))
    m.box(w/2,wingRoof-.356,.256,w+.29,.514,1.638,belt,tile)
  })
}
