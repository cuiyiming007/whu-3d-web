import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2, type V3, shade } from './math.ts'
import { cement, highlight, limestone, reveal } from './heritage.ts'
import { engineering } from './engineeringPlan.ts'
import { panel } from './stoneRelief.ts'

const {radius,glass}=engineering.rear
const frame=0x576262,iron=0x979994,paint=0xc0c0b4,wall=0xd8cbb8

// The panes sit behind two crossing pairs of diagonal stone bars.
// This is a separate assembly from the octagons of the student club.
function octagon(m:Model){
  const a=radius-.143,b=a*(Math.SQRT2-1)
  const edge:V2[]=[[-b,-a],[b,-a],[a,-b],[a,b],[b,a],[-b,a],[-a,b],[-a,-b]]
  for(let i=0;i<8;i++){
    const [x,y]=edge[i],[u,v]=edge[(i+1)%8]
    const p=(t:number,r:number,z:number):V3=>[(x+(u-x)*t)*r/a,(y+(v-y)*t)*r/a,z]
    m.tri([0,0,.024],p(0,a,.024),p(1,a,.024),0x384849)
    m.quad(p(1,a,.024),p(0,a,.024),p(0,a,.191),p(1,a,.191),reveal)
    m.quad(p(0,radius,.191),p(1,radius,.191),p(1,a,.191),p(0,a,.191),limestone,Skin.granite,2*b,.143)
    m.quad(p(1,radius,.191),p(1,radius,0),p(0,radius,0),p(0,radius,.191),cement)
    m.detail(()=>{
      for(let j=0;j<16;j++){
        const t=j/16
        m.quad(p(t,radius,.195),p(t+.007,radius,.195),p(t+.007,a,.195),p(t,a,.195),0x908676)
      }
    })
  }
  // Both ends of each bar are clipped by the bevel of the reveal.
  for(const s of sides)for(const k of sides){
    const z=s===k?.185:.181
    const corners:V2[]=[[-1.536,.658],[-1.381,.813],[.812,-1.381],[.656,-1.536]]
    panel(m,corners.map(([x,y])=>[s*x,k*y]),.042,z,0xdecfb6,cement)
    m.detail(()=>{
      // The outer quarter diamonds continue into the dark corner panes.
      m.beam([s*1.493,0,.075],[s*1.163,k*.332,.075],.019,frame,4)
      m.beam([0,k*1.493,.075],[s*.332,k*1.163,.075],.019,frame,4)
    })
  }
  for(const [x,y] of [[0,0],[-.767,.767],[.767,.767],[-.767,-.767],[.767,-.767]]){
    m.box(x,y-.308,.058,.616,.616,.094,frame)
    m.wall(x,y-.263,.116,.526,.526,0x6b8085,Skin.glass,2,2,.908)
    m.detail(()=>{
      m.box(x,y-.263,.12,.022,.526,.022,iron)
      m.box(x,y-.014,.12,.528,.023,.023,iron)
      for(const s of sides) {
        m.wall(x+s*.292,y-.299,.122,.016,.601,iron)
        m.wall(x,y-.302*s-.009,.122,.598,.018,iron)
        m.beam([x+s*.311,y,.089],[x+s*.678,y,.089],.018,frame,4)
        m.beam([x,y+s*.311,.089],[x,y+s*.678,.089],.018,frame,4)
      }
    })
  }
}

function grille(m:Model){
  const half=2.209,base=1.923,rise=1.018
  const head=(x:number)=>base+rise*(1-(x/half)**2)
  const point=(x:number,d:number,z:number):V3=>[x*(1+d/half),head(x)+d*(1-.355*(x/half)**2),z]
  // Each grey brick turns with the arch. The lower part of the gate
  // is flat, with two hinged leaves and one fixed panel at each side.
  const count=65
  m.wall(0,.102,.024,2*half,base-.102,0x323737)
  for(let i=0;i<count;i++){
    const x=half*(i*2/count-1),u=x+2*half/count
    m.quad([x,base-.003,.024],[u,base-.003,.024],point(u,0,.024),point(x,0,.024),0x43433e)
    m.quad(point(x,0,.028),point(u,0,.028),point(u,0,.218),point(x,0,.218),0x574f44)
    m.quad(point(x,0,.22),point(u,0,.22),point(u,.255,.22),point(x,.255,.22),shade(0x968e82,1+.073*Math.sin(i*4.737)))
    m.quad(point(x,.255,.22),point(u,.255,.22),point(u,.255,0),point(x,.255,0),cement)
    m.detail(()=>{
      m.quad(point(x,0,.226),point(x+.009,0,.226),point(x+.009,.255,.226),point(x,.255,.226),0x675d54)
    })
  }
  for(const s of sides){
    m.box(s*(half+.126),.082,.109,.253,base+.179,.218,0x91897b,Skin.bond)
    m.box(s*2.466,1.217,.104,.21,.063,.177,cement)
    for(const x of [0.039,1.064,2.147])m.box(s*x,.106,.131,.057,head(x)-.11,.059,x===1.064?paint:iron)
    m.box(s*.556,2.172,.154,1.038,.061,.064,paint)
    m.box(s*1.616,1.917,.141,1.079,.054,.064,iron)
    m.detail(()=>{
      for(const j of [0,1]){
        const x=s*(.55+1.063*j),cap=j?1.911:2.162,c=j?iron:paint
        m.wall(x,.141,.06,.961,cap-.138,0x3e4446,Skin.glass,4,3,.816)
        line(5,.741,u=>m.box(x+u,.199,.119,.022,cap-.249,.029,c))
        for(const y of [.128,.368,cap-.341,cap-.106])m.box(x,y,.143,.947,.022,.024,c)
        for(const k of sides){
          const t=x+k*.458
          m.box(t,.146,.139,.024,cap-.207,.032,c)
          for(const y of [.214,cap-.267]) {
            m.wall(t-k*.087,y,.159,.171,.026,c)
            m.wall(t-k*.161,y-.082,.157,.026,.17,c)
          }
        }
      }
      line(2,.194,t=>m.box(s*.142+t*.24,1.09,.184,.033,.265,.072,0xd2ccc1))
    })
  }
  m.detail(()=>{
    line(17,3.866,x=>{
      const floor=Math.abs(x)<1.072?2.206:1.922
      m.wall(x,floor,.105,.026,head(x)-floor,iron)
    })
    for(const y of [1.962,2.207,2.486,2.743]){
      const w=2*half*Math.sqrt((base+rise-y)/rise)
      m.wall(0,y,.124,w,.029,iron)
    }
  })
}

export function engineeringGate(m:Model){
  m.at(0,glass,0,0,()=>octagon(m))
  grille(m)
  for(const s of sides){
    const x=s*3.136
    m.wall(x,2.084,.018,.426,1.157,reveal)
    m.wall(x,2.121,.024,.323,1.073,0x303437,Skin.glass,1,3)
    m.box(x,1.988,.058,.456,.124,.184,cement)
    m.box(x,3.224,.058,.453,.133,.167,cement)
    m.box(x,3.35,.111,.419,.099,.249,limestone)
    m.box(x,3.444,.077,.226,.617,.22,wall,Skin.render)
    m.detail(()=>{
      m.wall(x,3.484,.188,.197,.578,0xbbaa91)
      m.wall(x,3.489,.193,.147,.513,highlight)
      m.box(x,3.242,.145,.49,.046,.172,highlight)
      for(const j of [1,2])m.box(x,2.122+j*.346,.041,.312,.029,.031,iron)
    })
  }
}
