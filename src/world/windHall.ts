import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { windHall, windBase, windCentral, windDoor, windTrees, walkEdge } from './guiWestPlan.ts'

const half=42.26,depth=13.756,span=2*half/13,eave=7.529
const steel=0xbfc4c2,trim=0x51877c,rim=0x305f55,glass=0x384448,frame=0x283436
const roof=0x91c3b5,wall=0xd9d8ce,pier=0xcfcbbd

function spanRoof(m:Model) {
  const w=half+.473
  // The steel rafters turn at the purlins just inboard of the two rows
  // of roof lights. The short piece at the crown is almost horizontal.
  const profile=[[14.998,0],[10.03,1.249],[4.11,2.167],[1.267,2.342],[0,2.376]]
  for(const s of sides)m.at(0,eave,0,s<0?Math.PI:0,()=>{
    for(let j=1;j<profile.length;j++){
      const [a,h]=profile[j-1],[b,k]=profile[j]
      const length=Math.hypot(a-b,k-h)
      const p=(x:number,z:number,dy=0):V3=>[x,h+(a-z)*(k-h)/(a-b)+dy,z]
      m.quad(p(-w,a),p(w,a),p(w,b),p(-w,b),roof,Skin.metal,2*w/.612,length/8)
      for(const u of sides){
        const x=w*u,l=half*u
        m.quad(p(x,a,-.133),p(x,b,-.133),p(x,b),p(x,a),trim)
        m.quad(p(l,a,-.058),p(l,b,-.058),[l,-.185,b],[l,-.185,a],steel,Skin.metal,(a-b)*5,1)
      }
      if(j===2)line(13,12*span,x=>{
        const l=x-1.791,r=x+1.791,f=7.598,t=5.552
        m.quad(p(l-.087,f+.062,.017),p(r+.087,f+.062,.017),p(r+.087,t-.062,.017),
          p(l-.087,t-.062,.017),trim)
        m.quad(p(l,f,.035),p(r,f,.035),p(r,t,.035),p(l,t,.035),0x85a8a2,Skin.metal,3,1)
        m.detail(()=>{
          for(const u of sides)m.beam(p(x+u*.589,f,.058),p(x+u*.589,t,.058),.033,steel,4)
        })
      })
    }
    m.box(0,-.253,14.397,w*2,.202,1.452,trim)
    m.box(0,-.19,14.969,w*2,.246,.157,rim)
    line(14,2*half,x=>{
      m.box(x,-.357,14.262,.104,.119,1.274,0x707c73)
      m.beam([x,-.829,13.793],[x,-.244,14.806],.058,steel,4)
    })
  })
  m.box(0,eave+2.339,0,w*2+.102,.116,.417,0xb2d2c5)
}

function windows(m:Model,x:number,y:number,w:number,h:number,n=2){
  m.wall(x,y-.066,.024,w+.132,h+.132,pier)
  m.wall(x,y,.047,w,h,frame)
  m.wall(x,y+.069,.061,w-.142,h-.134,glass,Skin.glass,n,1,.776)
  m.detail(()=>{
    m.box(x,y-.08,.065,w+.171,.082,.183,steel)
    m.wall(x,y+.793*h,.091,w,.048,frame)
    for(let j=1;j<n;j++)m.wall(x+w*(j/n-.5),y,.094,.043,h,frame)
  })
}

function entry(m:Model) {
  const w=1.076,door=2.694,cap=3.942
  m.box(0,.075,.123,6.507,cap-.075,.327,0xdddcd8,Skin.granite)
  m.box(0,cap-.038,.223,6.656,.135,.477,0x858276)
  m.wall(0,.084,.301,2*w,door-.082,0x242b2b)
  m.wall(0,.229,.321,1.847,1.612,0x343534,Skin.panel)
  m.box(0,door,.327,2*w+.132,.087,.15,steel)
  for(const s of sides){
    m.box(s*(w+.062),.117,.335,.137,door-.116,.094,0xc9c6bc)
    m.box(s*(w+1.081),.126,.343,2.138,.354,.137,0xb7b2a0,Skin.slip)
    // Both glass wings turn out onto the white stone. A flush wall
    // sign is visible behind the open leaf on the right.
    m.at(s*w,.122,.446,s*1.345,()=>{
      m.box(-s*.492,0,0,.984,door-.138,.053,0x68797b,Skin.glass)
      m.box(-s*.492,.011,.034,.984,.069,.072,steel)
      m.wall(-s*.493,1.467,.035,.982,.212,0x204479)
      m.label(-s*.495,1.573,.048,.916,.186,'武汉大学','#ede9e0','transparent')
      m.box(-s*.943,.894,.058,.033,.927,.047,0xb7aa91)
    })
    const x=s*1.561
    m.box(x,1.522,.331,.702,.974,.046,0x32678f)
    m.detail(()=>{
      m.wall(x,2.332,.366,.431,.071,0xe4eee7)
      for(let j=0;j<7;j++)m.wall(x,1.612+j*.092,.368,.54-(j%3)*.062,.021,0xb1cacc)
    })
  }
  m.slab(0,.147,1.677,3.732,2.935,0x416335,Skin.lawn)
  m.detail(()=>{
    line(7,5.913,x=>m.wall(x,2.783,.292,.014,1.141,0xb7b5aa))
    line(17,6.285,x=>m.box(x,cap+.093,.189,.054,.033,.517,0x766b5c))
    for(const s of sides)m.wall(s*2.177,1.189,.291,2.079,.019,0xb8b6ab)
  })
  line(5,3.536,(x,j)=>{
    m.label(x+.021,3.262,.372,.877,.833,'风雨体育馆'[j],'#674d2b','transparent')
    m.label(x,3.284,.441,.877,.833,'风雨体育馆'[j],'#c2a45c','transparent')
    m.box(x,3.21,.327,.094,.117,.157,0x745c3a)
  })
}

function glazedBay(m:Model,x:number,door:boolean){
  const w=4.055
  m.box(x,.421,.044,w+.215,5.692,.106,frame)
  m.wall(x,.575,.103,w,5.421,0x46504d,Skin.glass,6,4,.617)
  m.detail(()=>{
    line(7,w,t=>m.box(x+t,.479,.108,.078,5.571,.085,frame))
    for(const h of [.51,1.957,3.315,4.669,6.004])m.box(x,h,.108,w,.096,.095,frame)
  })
  if(!door)return
  m.box(x,.102,.158,2.503,2.56,.106,0x4a5050)
  m.wall(x,.174,.214,2.377,2.392,0x4d6267,Skin.glass,2,1)
  for(const t of [0,-1.178,1.178])m.box(x+t,.148,.228,.081,2.474,.103,steel)
  m.box(x,2.528,.243,2.759,.151,.539,pier)
  m.box(x,.038,.262,2.759,.114,.601,pier)
}

function front(m:Model) {
  for(const x of [-8.173,windCentral,4.107,10.665])
    glazedBay(m,x,x===windCentral)
  // Pairs of low lights continue beneath the single high strip on
  // both wings. The wide glazed bays interrupt it at centre court.
  for(let i=0;i<8;i++){
    const x=-39.876+i*2.334
    windows(m,x,4.754,1.284,1.706)
    if(i!==3)windows(m,x,1.073,1.397,1.712)
  }
  for(const x of [-20.461,-18.049,-15.636])windows(m,x,1.111,2.13,1.729)
  for(const x of [-39.532,-30.267,-14.106,29.49,38.39])
    m.box(x,.197,.351,1.182,.838,.716,0xadd0c5,Skin.compressor)
  m.at(windDoor,0,0,0,()=>{
    entry(m)
    for(let j=-3;j<13;j++){
      const x=.327+j*1.456+Math.floor((j+1)/4)*.342
      windows(m,x,4.156,.959,1.513)
      if(j>=3)windows(m,x,1.197,1.084,1.605)
    }
  })
  for(const x of [-41.901,-22.184,-11.451,-4.97,1.404,7.361,13.621,22.102,31.942,41.922]){
    m.column(x,.104,.117,.071,6.942,0xc6c7b8,8)
    m.beam([x,7.011,.117],[x,7.37,1.16],.078,steel,8)
  }
}

export function windGym(m:Model){
  m.at(windHall.x,windBase,windHall.z,windHall.yaw,()=>{
    m.box(0,-3.411,0,2*half,3.946,depth*2,0xb6b2a5,Skin.granite)
    m.box(0,.532,0,2*half,eave-.589,depth*2,wall,Skin.render,.845)
    for(const s of sides){
      m.at(0,0,s*depth,s<0?Math.PI:0,()=>{
        m.wall(0,.488,.014,2*half,eave-.641,steel,Skin.metal,2*half/.184,1)
        if(s>0)front(m)
        else line(10,9*span,u=>windows(m,u,4.62,3.162,2.197,3))
      })
      m.at(s*half,0,0,s*Math.PI/2,()=>{
        m.wall(0,.462,.01,2*depth,eave-.618,steel,Skin.metal,2*depth/.184,1)
        if(s<0){
          for(const x of [-10.924,-8.512,-6.104,6.104,8.512,10.924]){
            windows(m,x,4.423,1.352,1.751)
            windows(m,x,1.038,1.396,1.582)
          }
          windows(m,0,.214,5.095,2.559,4)
          m.box(0,2.786,.171,5.397,.142,.511,pier)
        }
        for(const t of sides){
          if(s>0)m.wall(t*7.532,4.976,.038,2.776,1.841,0x737e78,Skin.louver)
          m.box(t*13.622,.526,.037,.157,7.08,.173,trim)
        }
      })
    }
    spanRoof(m)
    m.box(0,-.167,15.758,85.717,.276,4.293,0xbfae98,Skin.paving)
    for(const x of windTrees){
      const z=walkEdge(x)-.689
      m.box(x,.057,z,1.662,.148,1.642,0xac9b86,Skin.granite)
      m.slab(x,.21,z,1.549,1.517,0x72664e)
    }
  })
}
