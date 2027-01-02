import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import type { V2, V3 } from './math.ts'
import { panel, moulding } from './stoneRelief.ts'
import { libraryCrown } from './libraryCrown.ts'

const edge=0xcbb292,flat=0xb6a184,cut=0x8b765e,shadow=0x695642,coping=0xddcdb2
const metal=0x70655d

// Cast border with a flat top and a dark, bevelled inner edge.
function frame(m:Model,x:number,y:number,z:number,w:number,h:number,d:number) {
  m.wall(x,y,z,w,h,cut,Skin.granite)
  m.wall(x,y+.104,z+.027,w-.208,h-.208,flat,Skin.granite)
  for(const s of sides) {
    m.box(x,y+(s<0?0:h-.077),z+.5*d,w,.077,d,edge,Skin.granite)
    m.box(x+s*(w-.076)/2,y+.073,z+.5*d,.076,h-.146,d,edge,Skin.granite)
  }
}

function lattice(m:Model) {
  frame(m,0,.049,.284,.954,.649,.105)
  m.wall(0,.141,.321,.768,.479,shadow)
  for(const s of sides){
    for(let i=0;i<3;i++)m.box(s*.317,.163+.156*i,.363,.087,.107,.064,flat,Skin.granite)
    for(const j of sides){
      const x=.074*j
      m.beam([x-.18,.389-.169*s-.071*s*j,.366],[x+.18,.389+.169*s-.071*s*j,.366],.027,edge,4)
    }
    for(let i=0;i<3;i++)m.box(s*.665,.122+i*.168,.264,.342,.079,.102,edge,Skin.granite)
  }
  m.box(0,.614,.361,.177,.088,.113,cut)
}

function key(m:Model,at:number,s:number) {
  const scroll:V2[]=[[.523,.063],[-.311,.063],[-.311,.122],[-.411,.122],[-.411,.206],
    [-.469,.206],[-.469,.787],[-.413,.787],[-.413,.854],[.255,.854],[.255,.784],
    [.341,.784],[.341,.301],[-.198,.301],[-.198,.619],[.113,.619],[.113,.486],[-.016,.486]]
  const path=scroll.map(([x,y]):V2=>[s*(at+x),y])
  moulding(m,path,.323,.059,.024,cut,shadow)
  moulding(m,path,.34,.021,.021,flat,cut)
}

function end(m:Model,half:number) {
  // Flat stepped shoulders with return moulding over the bargeboard.
  const outline:V2[]=[[-1.746,-.081],[-1.746,.765],[-1.659,.765],[-1.659,.924],
    [-.856,.924],[-.856,1.067],[-.782,1.067],[-.782,1.225],[-.661,1.225],[-.661,1.313],
    [.162,1.313],[.162,1.268],[.344,1.268],[.344,1.146],[.438,1.146],[.438,-.466],
    [-.126,-.466],[-.126,-.081]]
  m.at(half,0,0,0,()=>{
    panel(m,outline,-.323,.323,flat,cut,undefined,Skin.granite,true)
    m.column(-1.34,.91,0,.139,.218,flat,12,.154)
    m.column(-1.34,1.115,0,.176,.088,edge,12)
    m.column(-.273,1.297,0,.139,.106,edge,12)
    m.column(-.273,1.38,0,.108,.088,0x813934,12,.097)
    m.ellipsoid(-.273,1.452,0,.099,.079,.099,0x963732,10,4)
    m.detail(()=>{
      for(const s of sides) {
        const face=([x,y,z]:V3):V3=>[x,y,s*z]
        const rim:V2[]=[[-.736,.025],[-.736,.984],[-.664,.984],[-.664,1.122],
          [-.564,1.122],[-.564,1.19],[.124,1.19],[.124,1.081],[.234,1.081],[.234,.998],
          [.314,.998],[.314,-.361],[.116,-.361],[.116,.651],[.027,.651],[.027,.847],[-.44,.847]]
        moulding(m,rim,.322,.062,.066,coping,cut,face)
      }
      m.at(.438,0,0,Math.PI/2,()=>{
        frame(m,0,-.374,0,.594,1.548,.046)
        m.box(0,-.375,.061,.554,.082,.08,flat)
      })
    })
  })
}

function lineWire(m:Model,half:number) {
  const points:V2[]=[[0,.766],[.69,.836],[.89,.759],[1.657,.723],[2.379,.789],
    [2.559,.992],[half-1.095,1.006],[half-.696,1.365],[half-.273,1.39],[half+.237,1.376],[half+.33,1.655]]
  for(let i=1;i<points.length;i++)
    m.beam([...points[i-1],.137],[...points[i],.137],.012,metal,5)
}

export function libraryRidge(m:Model,half:number){
  const side=half-1.718
  m.box(0,-.171,0,2*side,.788,.392,flat,Skin.granite)
  m.box(0,-.174,0,2*side,.207,.569,edge,Skin.granite)
  m.box(0,-.168,0,1.01,.888,.562,edge,Skin.granite)
  for(const s of sides) {
    m.at(0,0,0,s<0?Math.PI:0,()=>{
      end(m,half)
      m.box(.688,-.12,0,.411,.804,.498,flat,Skin.granite)
      m.box(.665,.584,0,.333,.101,.593,edge,Skin.granite)
      m.column(.736,.664,0,.109,.082,cut,8,.078)
      m.detail(()=>{
        lineWire(m,half)
        lattice(m)
        for(const j of sides) {
          frame(m,j*(side+.841)/2,-.016,.198,side-.848,.663,.074)
          key(m,half-1.27,j)
        }
      })
    })
  }
  libraryCrown(m)
}
