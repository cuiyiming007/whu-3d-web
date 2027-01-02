import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { clubBody } from './clubPlan.ts'

const red=0x923d40,plum=0x592526,wood=0x68342c,frame=0x73332e
export const brick=0x968a7e
const {arcade,south,east,octagon}=clubBody
const pitch=2*arcade/7

// The stone reveal, the double red frame and the lattice each have a
// different octagon. The bars meet at a small open diamond in the centre.
function octagonalLight(m:Model,s:number) {
  const u=octagon*s
  m.at(u,2.709,south,0,()=>{
    const p=(i:number,r:number,z:number):V3=>{
      const a=(i+.5)*Math.PI/4
      return [r*Math.sin(a)/Math.cos(Math.PI/8),r*Math.cos(a)/Math.cos(Math.PI/8),z]
    }
    const extent=(k:number):V3=>{
      const [x,y]=p(k,1.347,0)
      return [Math.abs(x)>1?s>0?(x>0?east-octagon:arcade-octagon):x>0?octagon-arcade:octagon-east:x,
        Math.abs(y)>1?(y>0?2.225:-2.935):y,0]
    }
    for(let i=0;i<8;i++){
      const frame=(r:number,z:number,b:number,f:number,c:number,skin:number=Skin.plain)=>{
        m.quad(p(i,r,z),p(i+1,r,z),p(i+1,b,f),p(i,b,f),c,skin)
      }
      const a=extent(i),b=extent(i+1)
      m.quad(p(i,1.347,0),p(i+1,1.347,0),b,a,brick,Skin.limeBrick)
      if(i%2===0){
        const corner:V3=i%4===0?[b[0],a[1],0]:[a[0],b[1],0]
        m.tri(a,b,corner,brick,Skin.limeBrick)
      }
      frame(1.347,0,1.347,.028,cement)
      frame(1.347,.028,1.234,.037,highlight,Skin.granite)
      frame(1.234,.037,1.234,-.09,limestone)
      frame(1.237,-.09,1.159,-.09,red)
      frame(1.159,-.09,1.159,-.136,plum)
      frame(1.159,-.136,1.056,-.136,red)
      m.detail(()=>{
        m.beam(p(i,1.141,-.124),p(i+1,1.141,-.124),.016,0xa14437,5)
        for(let j=1;j<15;j++){
          const [x,y]=p(i,1.347,0),[a,b]=p(i+1,1.347,0)
          const point=(r:number):V3=>[(x+(a-x)*j/15)*r,(y+(b-y)*j/15)*r,.036]
          m.beam(point(.917),point(.999),.004,0xb3a288,4)
        }
      })
    }
    m.wall(0,-1.193,-.235,2.409,2.387,0x624e41,Skin.glass,1,1)
    m.detail(()=>{
      m.wall(-.71,-.433,-.217,.378,1.038,0xc58238)
      m.wall(-.748,-.431,-.213,.061,1.198,0x684328)
      m.wall(-.34,-.201,-.218,.293,.557,0xe3ad5c)
      m.wall(-.292,-.342,-.207,.043,.846,0x553829)
      m.wall(.312,-.377,-.217,.288,.266,0xb58b5a)
      m.wall(-.031,-.42,-.205,1.727,.045,0x342217)
      m.wall(-.328,.419,-.207,.645,.036,0x4c372a)
      for(const x of [-.43,.133,.753])m.wall(x,-.49,-.205,.035,.99,0x473627)
    })
    const bar=(a:number,b:number,u:number,v:number,r:number,z=-.127)=>{
      m.beam([a,b,z],[u,v,z],r,red,4)
      m.detail(()=>m.beam([a,b+.003,z+r*.905],[u,v+.003,z+r*.905],.007,0x9c493c,4))
    }
    for(const s of sides)for(const t of sides){
      bar(.452*s,0,0,.452*t,.095,-.108)
      bar(.766*s,.088*t,.766*s,.416*t,.039)
      bar(.766*s,.416*t,.456*s,.749*t,.047)
      bar(.456*s,.749*t,0,.749*t,.049)
      bar(.453*s,0,.453*s,.151*t,.041)
      bar(.453*s,.151*t,.846*s,.607*t,.045)
      bar(0,.475*t,.18*s,.475*t,.043)
      bar(.453*s,.007*t,.453*s,.512*t,.043)
      bar(.737*s,.795*t,.21*s,.257*t,.049)
      bar(.545*s,.943*t,.2*s,.492*t,.049)
    }
    for(const s of sides){
      bar(.441*s,0,1.105*s,0,.046)
      bar(0,.441*s,0,1.105*s,.046)
      bar(.764*s,-.119,.764*s,.119,.04)
    }
  })
}

export function squarePanes(m:Model,w:number,h:number,cols:number,rows:number,door=false){
  m.wall(0,0,.011,w,h,plum)
  const pitch=(w-.065)/cols
  line(cols,pitch*(cols-1),x=>{
    const a=door?.408:.076,b=h-.089,d=pitch-.067
    m.wall(x,.024,.024,pitch-.012,h-.046,red)
    m.wall(x,a,.035,d,b-a,0x51535a,Skin.glass,door?1:2,rows,.942)
    m.detail(()=>{
      for(let j=1;j<rows;j++)m.wall(x,a+(b-a)*j/rows-.012,.059,d+.029,door?.039:.028,wood)
      for(const s of sides)m.box(x+s*(d*.5+.022),.061,.057,.044,h-.117,.049,frame)
      if(!door)m.wall(x,a,.051,.023,b-a,red)
      if(door){
        m.wall(x,.062,.029,d,.299,plum)
        m.wall(x,.089,.042,d-.047,.252,red)
      }
    })
  })
}

// Fanlights have a chain of oblong panels connected by small keys.
function fanlight(m:Model) {
  m.wall(0,3.649,.028,4.095,.69,0x403537)
  line(3,2.68,x=>{
    m.wall(x,3.702,.032,1.184,.571,0x625b56,Skin.glass,1,1,.747)
    m.detail(()=>{
      for(const s of sides){
        m.wall(x+s*.387,3.691,.049,.039,.573,wood)
        m.wall(x,3.969+s*.178,.05,1.208,.038,wood)
        for(const t of sides)m.wall(x+s*.493,3.888+t*.122,.054,.051,.179,wood)
      }
    })
  })
}

function diningSashes(m:Model,width:number,h:number){
  const w=(width-.053)/4,clear=w-.151,glass=h-.327
  m.wall(0,0,.011,width,h,plum)
  line(4,w*3,x=>{
    m.box(x,.033,.023,w-.012,h-.069,.044,red,Skin.lacquer)
    m.wall(x,.156,.051,clear,glass,0x615659,Skin.glass,1,1,.918)
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*w*.485,.021,.069,.024,h-.049,.044,frame)
        m.box(x+s*clear*.259,.145,.073,.022,glass+.017,.027,wood)
      }
      for(const t of [.088,.293,.5,.707,.912])m.box(x,.144+glass*t,.074,clear+.022,.02,.025,wood)
    })
  })
}

// The three leaves have a tall, solid lower panel and three panes
// above it. A separate narrow frame carries the dark band of lights.
function diningDoors(m:Model,w:number,h:number) {
  const pitch=(w-.106)/3,a=.862,b=h-.298,pane=pitch-.201
  m.wall(0,0,.019,w,h,plum)
  line(3,pitch*2,(x,i)=>{
    m.box(x,.021,.036,pitch-.016,h-.177,.049,red,Skin.lacquer)
    m.wall(x,a,.069,pane,b-a,0x52545d,Skin.glass,1,1,.795)
    m.detail(()=>{
      const face=0x993a39
      for(const s of sides){
        m.box(x+s*(pitch-.12)/2,.016,.07,.094,h-.163,.036,face,Skin.lacquer)
        m.box(x+s*(pane+.021)/2,a-.031,.084,.032,b-a+.056,.03,frame)
      }
      for(let j=0;j<4;j++)m.box(x,a+(b-a)*j/3-.018,.088,pane+.036,.034,.029,wood)
      m.box(x,.063,.07,pane+.029,.717,.023,plum)
      m.box(x,.092,.092,pane-.024,.658,.022,face,Skin.lacquer)
      const side=i===2?-1:1
      for(const y of [.183,1.347,2.256])
        m.column(x-side*(pitch*.5-.014),y,.089,.016,.098,0x635548,7)
      if(i===1)m.ellipsoid(x+.359,1.32,.121,.029,.03,.027,0xc1a260,8,5)
    })
  })
  m.box(0,h-.165,.061,w,.139,.069,red,Skin.lacquer)
}

function bay(m:Model,x:number,i:number,north:boolean) {
  const door=north?i===3:i%2===1,w=door?2.882:2.434,sill=door?.514:1.728
  m.at(x,0,south-.333,0,()=>{
    m.box(0,.407,.111,pitch-.23,4.213,.244,0xcebfab,Skin.render)
    m.box(0,.475,.219,pitch-.151,4.178,.243,limestone,Skin.render)
    // Recess the transom and joinery independently between the piers.
    m.at(0,0,.341,0,()=>{
      m.wall(0,sill-.044,.007,w+.142,3.332-sill,0x655340)
      m.at(0,sill,.013,0,()=>{
        if(door)diningDoors(m,w,3.23-sill)
        else diningSashes(m,w,3.23-sill)
      })
      if(!door)m.box(0,1.606,.146,pitch-.285,.124,.339,highlight,Skin.granite)
      for(const s of sides) {
        const n=pitch*.5-w*.5-.148
        m.box(s*(w+n)*.5,.505,.065,n,2.836,.174,limestone,Skin.render)
        m.box(s*2.136,3.58,.085,.182,.883,.22,limestone)
      }
      m.box(0,3.236,.075,pitch-.187,.417,.218,limestone,Skin.render)
      fanlight(m)
      m.box(0,4.336,.105,pitch-.128,.161,.232,limestone)
      if(i===3){
        m.box(0,3.229,.197,1.926,.411,.108,0x412e2c)
        m.detail(()=>{
          for(const s of sides){
            m.box(s*.94,3.241,.252,.031,.385,.016,0x775648)
            m.box(0,3.427+s*.189,.252,1.868,.022,.017,0x775648)
          }
        })
        m.label(0,3.435,.258,1.525,.239,'WHU1893','#fff0d5','transparent')
      }
    })
  })
}

export function sideWall(m:Model,north:boolean){
  for(const s of sides){
    octagonalLight(m,s)
    m.at(s*18.046,0,south+.045,0,()=>{
      m.column(0,.116,0,.041,4.334,0x514e46,7)
      m.detail(()=>line(4,3.425,t=>m.column(0,2.159+t,0,.056,.043,cement,7)))
    })
  }
  line(7,pitch*6,(x,i)=>bay(m,x,i,north))
  line(8,2*arcade,(x,i)=>{
    for(const s of i===0?[1]:i===7?[-1]:sides){
      const p=x+.193*s
      m.box(p,.401,south+.167,.323,4.187,.336,limestone,Skin.render)
      m.box(p,.517,south+.195,.462,.115,.373,cement)
      m.box(p,.62,south+.214,.429,.087,.331,highlight)
      m.box(p,4.164,south+.249,.392,.317,.519,cement,Skin.render)
      m.detail(()=>{
        m.box(p,.711,south+.347,.279,3.431,.036,highlight)
        m.box(p,4.123,south+.267,.418,.086,.527,limestone)
      })
    }
  })
  for(let i=0;i<3;i++){
    const d=1.467-i*.389,h=.171*(i+1)
    m.box(0,-.039,south+d/2,2*arcade+.146,h+.039,d,limestone,Skin.ashlar)
    m.slab(0,h+.004,south+d/2,2*arcade+.148,d+.016,0xd3cab8,Skin.paving)
  }
}

// The bars turn back at each corner of the light. Neither the middle
// nor the outer verticals extend the full height of the glazing.
function grille(m:Model,w:number,h:number){
  const paint=0x79544a,rx=w/5,ry=h/5
  const upright=(x:number,y:number,n:number)=>m.box(rx*x,y*ry,.028,.017,n*ry+.009,.023,paint)
  const cross=(x:number,y:number,n:number)=>m.box(rx*x,y*ry-.009,.026,n*rx+.008,.018,.022,paint)
  for(const s of sides){
    upright(s*.5,1,3)
    for(const i of [0,3])upright(s*1.5,i,2)
    for(const i of [2,3])cross(s*1.5,i,2)
  }
  for(const i of [1,4])cross(0,i,3)
}

function highSash(m:Model,w:number,h:number,upper:boolean){
  const a=w-(upper?.213:.243),b=h-(upper?.264:.288),bottom=upper?.112:.127
  m.box(0,.014,-.074,w-.013,h-.03,.176,wood,Skin.lacquer)
  m.box(0,.032,-.046,w-.069,h-.073,.126,red,Skin.lacquer)
  m.wall(0,bottom,.019,a,b,upper?0x8b9aa3:0x5e5659,Skin.glass,1,1,upper?.981:.854)
  m.detail(()=>{
    for(const s of sides){
      m.box(0,bottom+b*.5+s*(b*.5+.024),.024,a+.082,.049,.052,frame)
      m.box(s*(a*.5+.027),bottom,.026,.056,b,.051,frame)
      m.box(0,bottom+b*.5+s*(b*.5+.048),.022,a+.154,.014,.025,red)
    }
    if(upper){
      m.column(-w*.5+.016,h*.344,.045,.018,.127,0x6b3e32,6)
      m.box(w*.5-.027,h*.44,.066,.042,.037,.055,0x4d3733)
    }else m.at(0,bottom,.011,0,()=>grille(m,a,b))
  })
}

// The top band contains five sets of three short ventilators. Below
// them seven sets of taller lights sit in deep, rendered reveals.
export function hallWindows(m:Model,upper:boolean) {
  const n=upper?5:7,h=upper?.732:1.187,wide=upper?3.702:3.671
  const z=upper?3.999:7.936,y=upper?10.517:6.492
  const l=upper?12.1135:arcade-.132,bottom=upper?7.835:5.188,top=upper?11.475:8.11
  const plaster=0xdaceba
  const fill=(a:number,b:number,low:number,high:number)=>
    m.box((a+b)/2,low,z-.113,b-a,high-low,.226,plaster,Skin.render)
  let start=-l
  const pitch=upper?4.836:4.849
  line(n,(n-1)*pitch,x=>{
    const a=x-wide/2,b=x+wide/2
    fill(start,a,bottom,top)
    fill(a,b,bottom,y)
    fill(a,b,y+h,top)
    start=b
    m.at(x,y,z-.122,0,()=>{
      m.wall(0,0,-.094,wide,h,plum)
      line(3,wide*2/3,u=>m.at(u,0,0,0,()=>highSash(m,wide/3,h,upper)))
      m.detail(()=>{
        m.box(0,.016,.029,wide,.053,.085,red,Skin.lacquer)
        for(const s of sides)m.box(s*wide/6,.049,.025,.051,h-.078,.086,frame)
        m.box(0,h-.068,.036,wide,.065,.066,plum)
      })
    })
  })
  fill(start,l,bottom,top)
}
