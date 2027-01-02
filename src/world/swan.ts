import { Model, Skin } from './mesh.ts'
import { pave } from './pavement.ts'
import { swanFront as f } from './swanPlan.ts'
import type { Block } from './contextPlan.ts'
import type { Skyline } from './skylinePlan.ts'
import type { V2, V3 } from './math.ts'
import { gable } from './outbuildings.ts'

const blue=0x1d6c8f,canopy=0x864639,beige=0xd6c3ad,frame=0xc7b6a3,glass=0x5b7175
const sign='汉庭酒店'

/** Arched recess above a rectangular pane. Radius, sill and spring are
 * kept separate because the ground floor transom has no sill. */
function light(m:Model,x:number,y:number,r:number,h:number){
  const arc=(a:number,j:number):V3=>[x+a*Math.cos(j*Math.PI*.1),y+h+a*Math.sin(j*Math.PI*.1),.062]
  if(h)m.wall(x,y,.047,2*r,h,glass,Skin.glass,2,1)
  for(let j=0;j<10;j++){
    m.tri([x,y+h,.062],arc(r,j),arc(r,j+1),0x4c5e61)
    m.quad(arc(r,j),arc(r+.103,j),arc(r+.103,j+1),arc(r,j+1),frame)
  }
  m.wall(x,y,.079,.058,h+r,0x829194)
}
export function swanGround(m:Model,b:Block,e:Block['edges'][number],s:Skyline){
  const {y,h,low}=b,{width:w,frame:f}=e
  const a=b.frame,cos=(a.c*f.c+a.s*f.s)*(a.c<0?-1:1)
  m.wall(0,low-1.47,0,w,y-low+1.47,0x8a786c,Skin.ashlar)
  m.wall(0,y,0,w,h+.51-y,s.wall,Skin.panel)
  if(w<4)return
  const entry=cos>.87&&w>20
  m.wall(0,y+.142,.032,w-.359,2.416,entry?0x494343:glass,Skin.curtain,Math.round(w/1.229),1)
  const n=Math.max(1,Math.round(w/3.139))
  for(let i=0;i<n;i++)light(m,((i+.5)/n-.5)*w,y+3.854,1.046,0)
  m.box(0,y+2.476,.131,w,1.422,.391,0x7c6758,Skin.panel)
  if(entry){
    const x=w*.218
    m.box(x,y+2.458,.291,7.318,1.442,.475,blue,Skin.sheet)
    m.label(x,y+3.152,.538,5.695,1.152,sign,'#f7f8f2','transparent')
    m.box(x,y+2.422,.413,7.451,.09,1.187,0xd7bf92,Skin.metal)
    m.wall(x,y+.078,.096,6.876,2.319,0x716459,Skin.curtain,7,1)
    for(const t of [-1,1])m.box(x+t*3.374,y-.27,.196,.233,2.761,.476,frame,Skin.panel)
  }else if(w>7&&cos>.859){
    m.at(0,y+2.301,0,0,()=>{
      const a=w*.488
      m.quad([-a,0,1.697],[a,0,1.697],[a,.608,0],[-a,.608,0],canopy,Skin.sheet,w,2)
    })
  }
}

export function hotelWalk(m:Model,b:Block){
  pave(m,b.relief,[f.world(-22.61,9.862),f.world(2.926,8.848),f.world(3,16.201),f.world(-22.61,16.201)],.087,0xb6b2a6,Skin.paving)
  pave(m,b.relief,[f.world(2.931,4.118),f.world(24.666,4.118),f.world(24.666,16.196),f.world(3.004,16.196)],.087,0xb6b2a6,Skin.paving)
}

function balcony(m:Model,w:number,h:number,levels:number){
  // The second and third arched windows share one projecting screen.
  const slots=[-15.277,-11.572,-7.85,-4.551,-1.291,1.109,4.527,7.896,11.121,14.612]
  const fins=(x:number,y:number,length:number)=>{
    m.box(x,y-.126,.324,length,.143,.721,beige,Skin.panel)
    m.wall(x,y+.031,.677,length,.691,0xa69a88,Skin.louver)
    for(const j of [-1,1])m.box(x+j*(length*.5-.046),y+.017,.351,.093,.731,.679,frame,Skin.metal)
    m.box(x,y+.714,.364,length,.07,.74,frame,Skin.panel)
  }
  for(const [i,x] of slots.entries()){
    for(let j=0;j<levels;j++){
      const sill=j*h/levels+.591
      if(i<3)m.wall(x,sill,.034,1.764,1.834,glass,Skin.glass,2,2)
      else{
        light(m,x,sill,.746,1.26)
        if(i!==5)m.detail(()=>i===4?fins(-.091,sill,4.351):fins(x,sill,1.924))
      }
    }
  }
  // A band of blue ribbed metal follows the outside of the turn.
  const span=w*.638
  const axis=(w-span)*.5
  m.box(axis,h-.096,.205,span,2.705,.504,blue,Skin.sheet)
  for(let i=1;i<74;i++)m.wall(w*.5-i*span/74,h-.061,.477,.062,2.651,0x1b5474,Skin.metal)
  for(let j=0;j<4;j++)
    m.label(axis+(j-1.5)*3.183,h+1.241,.551,2.163,2.155,sign[j],'#fafaf3','transparent')
  m.box(axis,h+2.594,.211,span,.186,.601,0x294456,Skin.metal)
}

/** Above the wider shops, one rounded end has ribbon windows, the
 * opposite one has projecting balconies. The western arm is oblique. */
export function swan(m:Model,s:Skyline,above:number,levels:number){
  const h=above-4.079,pitch=h/levels,pts:V2[]=[]
  type Face='front'|'rear'|'angle'|'curve'|'green'|'end'
  function side(a:V2,b:V2,face:Face){
    const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz)
    pts.push(a)
    m.at((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,Math.atan2(-dz,dx),()=>{
      const band=face==='curve'
      m.wall(0,-.495,0,width,h+.757,s.wall,Skin.panel)
      if(band||face==='green'){
        for(let j=0;j<levels;j++){
          const y=pitch*j
          if(band){
            m.wall(0,y+.21,.04,width,pitch-.513,glass,Skin.curtain,1,2)
            m.box(0,y-.102,.353,width+.145,.214,.964,beige,Skin.panel)
            m.wall(0,y+.112,.809,width+.172,.949,0x66635b,Skin.grille)
            m.box(0,y+1.043,.789,width+.164,.077,.112,0x5c5850,Skin.metal)
          }else if(j<levels-1)
            m.wall(0,y+.471,.053,width,pitch-1.016,0x7f9891,Skin.curtain,1,1)
        }
        if(band){
          m.box(0,h-.11,.202,width+.163,2.72,.506,blue,Skin.sheet)
          m.box(0,h+2.594,.222,width+.167,.19,.642,0x394857,Skin.metal)
        }
        return
      }
      if(face==='front')return balcony(m,width,h,levels)
      const n=Math.max(1,Math.round(width/3.676))
      for(let k=0;k<n;k++){
        const x=width*((k+.5)/n-.5)
        for(let j=0;j<levels;j++){
          const y=j*pitch+.743
          m.wall(x,y,.045,1.483,1.756,glass,Skin.glass,2,1)
          if(face==='angle'||face==='rear')m.detail(()=>{
            m.box(x-.394,y-.478,.251,1.231,.648,.61,0xbeb5a9,Skin.louver)
          })
        }
      }
      if(face==='angle'){
        m.box(-.056*width,h-2.671,.125,width*.739,2.811,.418,blue,Skin.sheet)
        m.label(-.056*width,h-1.273,.351,11.679,1.993,sign,'#ffffff','transparent')
      }
    })
  }
  const arc=(x:number,z:number,r:number,a:number,b:number,face:Face)=>{
    const p=(j:number):V2=>[x+r*Math.sin(a+(b-a)*j/9),z+r*Math.cos(a+(b-a)*j/9)]
    for(let i=0;i<9;i++)side(p(i),p(i+1),face)
    return [p(0),p(9)]
  }
  const [l,k]=arc(-19.662,5.67,3.941,-2.185,-.036,'green')
  side(k,[15.341,8.357],'front')
  const [,r]=arc(15.341,3.784,4.573,0,Math.PI/2,'curve')
  const east:V2=[19.914,-10.73],west:V2=[-.849,-10.73]
  side(r,east,'end')
  side(east,west,'rear')
  side(west,l,'angle')
  m.polygon(pts,h,0x8e8277,Skin.membrane)
  m.quad([3.004,-.459,4.161],[12.963,-.459,4.161],[12.963,-.459,8.438],[3.004,-.459,8.781],0xb9ab98,Skin.panel)
  for(const [x,z,w,d,a] of [[9.325,-3.888,18.932,9.872,.019],[-10.136,.475,22.874,8.607,.584]]){
    m.at(x,h+.68,z,a,()=>{
      m.box(0,-.712,0,w-.549,.799,d-.587,s.wall,Skin.panel)
      gable(m,w,d,1.598,0x575558,s.wall,Skin.standingSeam)
    })
  }
  m.platform(1.122,h-.09,1.632,5.612,3.616,6.557,s.wall,Skin.panel,0x878487,Skin.membrane)
  m.box(1.12,h+3.471,1.63,5.981,.253,6.817,0x666568,Skin.metal)
}
