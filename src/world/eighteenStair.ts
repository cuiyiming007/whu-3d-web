import { Model, Skin } from './mesh.ts'
import { type V2 } from './math.ts'
import { line } from './details.ts'
import { fieldstone } from './fieldstone.ts'
import { west, half, tread, treadHeight, verge } from './eighteenPlan.ts'

const {low,level,head,foot,north,south,rim,turn,back,exit,count}=west
const dark=0x28282b,mahogany=0x753e32,mortar=0xb8af9f,flag=0xa09e98

// Narrow strips of open Greek key alternate with the plain verticals.
// Each bend is drawn once. The blank spaces remain open to the hillside.
function fret(m:Model,x:number,y:number){
  const path:V2[]=[[4,0],[4,6],[0,6],[0,1],[3,1],[3,5],[1,5],[1,2],[2,2],[2,4]]
  const unit=.021
  for(let j=0;j<6;j++)for(let k=1;k<path.length;k++){
    const [u,v]=path[k-1],[a,b]=path[k]
    const cx=x+((u+a)/2-2)*unit,cy=y+(6*j+(v+b)/2)*unit
    const w=Math.abs(u-a)*unit+.009,h=Math.abs(v-b)*unit+.009
    m.wall(cx,cy-h*.5,.002,w,h,dark)
  }
}

function guard(m:Model,a:number,b:number,y:number,rise:number,n:number){
  const slope=rise/(b-a),panel=(b-a)/n
  for(const [h,t,c] of [[1.071,.043,mahogany],[.896,.021,dark],[.136,.023,dark]])
    m.beam([a,y+h,0],[b,y+h+rise,0],t,c,4)
  line(n+1,b-a,u=>{
    const x=(a+b)*.5+u,v=y+(x-a)*slope
    m.box(x,v-.073,0,.044,1.147,.052,dark)
    m.box(x,v-.004,0,.091,.012,.116,dark)
  })
  m.detail(()=>{
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*panel
      const bars=Math.round(panel/.127)|1
      line(bars,panel*(bars-1)/(bars+1),(u,j)=>{
        const v=y+(u+x-a)*slope
        if(!rise&&j===(bars-1)/2)fret(m,x+u,v+.137)
        else m.box(x+u,v+.117,0,.023,.783,.027,dark)
      })
    }
  })
}

function marker(m:Model){
  const x=head+.708,y=1.768
  m.box(x,y,south+.054,.769,.586,.068,0xe5ded3)
  m.box(x,y+.011,south+.101,.755,.567,.038,0x922430)
  // Preserve the layout of the explanatory plate. The fine text in
  // the oblique 2024 view is too small to transcribe.
  m.detail(()=>{
    m.wall(x-.04,y+.487,south+.122,.547,.022,0xffeee0,Skin.grille,17,1)
    m.ellipsoid(x+.293,y+.492,south+.121,.031,.031,.004,0xf0e2cf,10,4)
    line(9,.351,(u,j)=>{
      const w=j===0?.218:j===4?.399:j===8?.549:.632
      m.wall(x+(w-.632)/2,y+.249+u,south+.122,w,j===8?.014:.007,0xe4c7b2,Skin.grille,w*63,1)
    })
  })
}

/** Approach from the west. The top landing meets the higher terrace
 * on its north edge. Below it the granite treads abut a rubble wall.
 * A much lower retaining wall carries the railing on the south. */
export function hillsideFlight(m:Model){
  // A short return along the downhill edge as seen through the arcade.
  // The gap between the runs leaves the approach from the path clear.
  m.at(0,0,verge.z,0,()=>{
    for(const [a,b] of verge.fences){
      m.box((a+b)/2,-.403,0,b-a+.118,.494,.189,flag,Skin.stone)
      guard(m,a,b,.091,0,Math.round((b-a)/1.793))
    }
  })
  const area=(l:number,r:number,a:number,b:number,y:number)=>{
    const x=(l+r)/2,z=(a+b)/2
    m.box(x,-.23,z,r-l,y+.123,b-a,mortar,Skin.rubble)
    m.box(x,y-.119,z,r-l,.119,b-a,flag,Skin.paving)
  }
  area(rim,-half,back,north,level)
  area(head,-half,north,south,level)
  area(foot-1.033,foot,north,south,low)
  for(let j=0;j<count-1;j++){
    const y=treadHeight(j+1),x=foot+(j+.5)*tread,z=(north+south)/2
    m.box(x,-.25,z,tread,y+.106,south-north,mortar,Skin.rubble)
    m.box(x-.004,y-.161,z,tread+.008,.161,south-north,flag,Skin.stone)
    m.detail(()=>{
      const cut=north+(j%2?.942:.535)
      m.box(x-.009,y-.162,cut,tread+.012,.164,.006,0x6a635a)
    })
  }
  const length=head-foot
  fieldstone(m,rim,head,.024,level-.122,north,181)
  fieldstone(m,head,-half,.018,level-.122,south,182)
  fieldstone(m,foot,head,.017,low-.107,south,183,level-low)
  marker(m)
  m.at(0,0,north-.104,0,()=>guard(m,rim+.041,head,level,0,7))
  m.at(0,0,south-.033,0,()=>{
    guard(m,head,-half,level,0,2)
    guard(m,foot+.046,head,treadHeight(1),level-treadHeight(1),Math.round(length/1.43))
  })
  m.at(rim+.041,0,0,-Math.PI/2,()=>guard(m,turn,north-.104,level,0,2))
  m.at(0,0,back+.054,0,()=>guard(m,exit,-half,level,0,7))
}
