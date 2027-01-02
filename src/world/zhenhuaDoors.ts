import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { doors } from './collegeSites.ts'
import { chinese, doorPost, history, passagePost, philosophy, rampAxis, rampEnd, rampLevel, rampWidth } from './zhenhuaPlan.ts'
import { philosophyName } from './philosophyName.ts'
import { literarySign, philosophySeal } from './zhenhuaLettering.ts'
import { deck } from './zhenhuaRoof.ts'

export const shell=0xebe7dd,vent=0x565555,base=0x928a7e,rail=0x38444b
const dark=0x343b40,glassColor=0x364d52

function glassDoor(m:Model,w:number,h:number,n:number,handles=true){
  m.wall(0,0,-.037,w+.18,h+.071,0x1d2e37)
  m.wall(0,.024,0,w,h,glassColor,Skin.curtain,n,1)
  line(n+1,w,x=>m.box(x,0,.014,.066,h,.073,dark))
  m.box(0,h-.518,.043,w,.083,.111,dark)
  m.box(0,h-.063,.03,w,.083,.094,dark)
  if(handles)m.detail(()=>line(n/2,w*(1-2/n),u=>{
    for(const s of sides)m.box(u+s*.162,.586,.129,.037,1.391,.065,0xacaa9c)
  }))
}

function platform(m:Model,id:'zhenhua'|'philosophy',fill:number){
  const {rise,run,front,landing,width:w,glass,level}=doors[id]
  const y=level+.087
  m.box(0,y-.47,(glass+landing)/2,w,rise+.47,landing-glass,fill,Skin.granite)
  for(let i=0;i<4;i++){
    const h=rise*(i+1)/4
    m.box(0,y-.322,front-run*(i+.5)/4,w+(id==='zhenhua'?(3-i)*.621:0),
      h+.322,run/4+.002,fill,Skin.granite)
    m.box(0,y+h-.034,front-run*i/4,w,.036,.047,0xe0d9cb)
  }
}

export function southGate(m:Model){
  const {glass,rise,w}=chinese
  const h=.087+rise,y=4.406,stone=0xbdb4a8
  const {x:post,w:width,z:face}=doorPost
  const center=(glass+face)/2,depth=face-glass
  m.box(0,-.61,glass-.173,10.74,5.513,.294,dark)
  platform(m,'zhenhua',0x938d82)
  m.slab(0,h+.008,.186,10.062,6.617,0xbbb5ac,Skin.paving)
  m.slab(0,h+.009,3.624,11.254,.447,0xbcb7ad,Skin.paving)
  m.detail(()=>{
    for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)
      m.slab(1.936*i+(j%2?.453:-.453),h+.019,.217+1.477*j,1.013,.413,0x938d83,Skin.granite)
  })
  // Stone lintel returns right back to the door. The soffit and the
  // narrow strip of light are both visible from the east ramp.
  m.box(0,3.591,center+.009,10.122,.767,depth+.036,stone,Skin.panel)
  m.box(0,3.573,-.197,8.312,.409,.397,stone,Skin.panel)
  m.box(0,4.209,-.31,10.055,.224,.593,base,Skin.panel)
  m.box(0,4.019,-.289,9.927,.124,.368,0x493d34)
  m.box(0,4.034,-.047,9.654,.066,.216,0xfff3d1)
  m.slab(0,3.571,center,6.034,depth,0xe1d7c7)
  for(const x of [-1.9,0,1.9])m.column(x,3.532,center,.116,.062,0xfff7d3,9)
  m.at(0,h,glass,0,()=>{
    glassDoor(m,5.982,3.004,4,false)
    m.box(0,2.401,.102,5.976,.071,.064,rail)
    m.wall(0,.04,.093,2.843,2.319,0x102329,Skin.curtain,2,1)
    m.box(0,.026,.125,.043,2.367,.087,dark)
    for(const s of sides){
      m.box(s*.142,.765,.188,.036,1.141,.076,0xdad2ba)
      m.box(s*1.523,.033,.093,.09,2.31,.078,dark)
    }
  })
  for(const s of sides){
    const u=s*post,x=s*6.029
    m.wall(s*4.356,h,glass,1.407,3.081,0x1a3544,Skin.curtain,2,1)
    m.box(s*4.343,2.969,glass+.044,1.424,.059,.092,dark)
    m.box(u,h,center,width,3.255,depth,stone,Skin.panel)
    m.box(x,0,-1.611,1.966,y,3.259,base,Skin.panel)
    if(s>0) {
      m.box(u,1.042,face+.047,.495,2.423,.094,0xb77546)
      m.box(u,1.105,face+.11,.433,2.302,.036,0xd59c61)
      m.label(u,2.258,face+.143,.381,2.208,'武\n汉\n大\n学\n文\n学\n院','#34201c','transparent')
      m.box(5.472,3.22,.11,.174,.489,.267,0x956c47)
      m.ellipsoid(5.484,3.317,.255,.12,.181,.143,0xfff9db,7,5)
    }
    const a=s*w/2,b=s*rampEnd,r=0x726b60
    const l=rampAxis-rampWidth/2,f=rampAxis+rampWidth/2
    const left=Math.min(a,b),right=Math.max(a,b),yl=s===1?h:.087,yr=s===1?.087:h
    m.quad([left,yl,f],[right,yr,f],[right,yr,l],[left,yl,l],0x8b8781,Skin.granite,6,rampWidth)
    for(const z of [l,f]) {
      m.quad([left,0,z],[right,0,z],[right,yr,z],[left,yl,z],r)
      m.beam([a,h+.717,z],[b,.804,z],.041,r,5)
      for(let i=0;i<=6;i++){
        const p=a+(b-a)*i/6
        m.column(p,rampLevel(Math.abs(p))-.066,z,.038,.784,r,6)
      }
      m.detail(()=>line(24,Math.abs(b-a),t=>{
        const x=(a+b)*.5+t
        m.box(x,rampLevel(Math.abs(x)),z,.024,.688,.034,r)
      }))
    }
  }
  m.box(0,y-.173,-.321,10.097,.188,.666,0x8e887f)
  m.wall(0,y-.063,-.593,10.237,deck-y+.063,0x95b6d2,Skin.curtain,6,8,.938)
  for(let i=0;i<4;i++){
    const yy=y+i*(deck-y)/4
    m.box(0,yy+.089,-.543,10.104,.673,.137,0x547891,Skin.curtain)
    m.detail(()=>{
      for(const s of sides){
        m.box(s*2.431,yy+.745,-.377,.073,3.121,.215,0x455054)
        m.wall(s*4.179,yy+1.517,-.354,1.579,1.553,0x2e5268,Skin.curtain,2,2)
        m.wall(s*2.488,yy+.914,-.413,1.585,1.974,0xb0c6d5,Skin.curtain,2,1)
      }
      for(const j of [1.646,2.981])m.wall(0,yy+j,-.269,10.175,.079,0x34464a)
    })
  }
  line(7,10.039,x=>m.box(x,y-.061,-.066,.064,deck-y+.06,.203,rail))
  line(40,deck-y-.197,t=>{
    const b=(y+deck)/2+t-.074
    m.box(0,b,.069,10.163,.062,.218,0x38495d)
    m.detail(()=>{
      m.wall(0,b+.041,.183,10.157,.02,0x91a7ba)
      m.wall(0,b-.012,.184,10.157,.026,0x273649)
    })
  })
  m.box(0,deck-.195,-.756,10.972,1.426,1.445,0xe6dfcc,Skin.panel)
  literarySign(m)
}

export function historyGate(m:Model){
  const {w,glass:v}=history,h=3.59
  m.box(0,-.188,.427,w+.133,.274,3.171,0xcac3af,Skin.paving)
  m.box(0,.069,v-.179,w,3.873,.286,dark)
  for(const s of sides){
    m.box(s*3.184,.031,-.396,.924,h+.35,.962,shell,Skin.panel)
    m.at(s*history.leaf,.087,v,0,()=>{
      glassDoor(m,1.909,2.922,2)
      m.box(0,2.31,.078,1.923,.081,.125,rail)
      m.detail(()=>{
        m.box(0,2.333,.144,1.923,.024,.026,0xaba994)
        for(const t of sides){
          m.box(.448*t,.129,.045,.775,.511,.039,0x506272,Skin.curtain)
          m.box(.156*t,1.134,.166,.147,.117,.027,0xefe6d9)
        }
      })
    })
    m.box(s*.654,.033,-.432,.269,h,.914,shell,Skin.panel)
    m.box(s*1.743,3.015,-.411,2.041,.557,.996,shell,Skin.panel)
  }
  m.box(0,.047,-.315,1.013,h+.512,.43,vent)
  line(35,3.616,t=>m.box(0,1.913+t,-.092,.968,.054,.128,0x8c8c86))
  const x=3.229
  m.box(x,.366,.146,.425,2.415,.096,0xb3a382)
  m.label(x,2.277,.204,.295,.791,'武\n漢\n大\n學','#a3342c','transparent')
  m.label(x,1.129,.204,.334,1.343,'歷\n史\n學\n院','#1d211e','transparent')
  m.box(-3.357,2.961,.145,.296,.058,.416,0xe9e5d3)
  m.box(-3.273,2.895,.347,.165,.319,.168,0xefeee7)
  m.ellipsoid(-3.271,2.874,.374,.151,.17,.152,0xebe6da,8,5)
  m.ellipsoid(-3.271,2.811,.448,.102,.091,.129,dark,8,5)
  // Five steel cantilevers support the glass on pairs of point fixings.
  const reach=3.197
  for(const z of [.365,1.394,reach-.151])m.box(0,3.191,z,5.588,.119,.103,rail)
  line(5,5.454,u=>{
    m.box(u,3.138,1.424,.073,.193,3.29,rail)
    for(const s of sides) {
      m.box(u,3.219+s*.083,1.427,.139,.028,3.297,rail)
      for(const z of [.327,1.585,reach-.294]){
        m.beam([u,3.243,z-.196],[u+.132*s,3.398,z],.031,rail,5)
        m.column(u+.132*s,3.352,z,.043,.074,0x7e837d,8)
      }
    }
  })
  m.box(0,3.371,(reach-.14)/2,6.044,.024,reach+.14,0xc4ccc7,Skin.glass)
  m.box(0,3.359,reach,6.05,.024,.03,0x63706b)
  m.detail(()=>line(5,6.021,u=>m.box(u,3.398,reach*.5,.018,.014,reach,0x739086)))
}

export function philosophyGate(m:Model){
  const {level,glass:v,rise}=philosophy,h=level+.087+rise,wood=0xba6d40
  const front=.27,back=-1.342,low=7.933,span=17.948
  platform(m,'philosophy',0xada699)
  // The steps spread sideways behind the wood casing. Light enters on
  // both sides of the landing and through the two screens at the back.
  m.slab(0,level+.083,-.288,13.673,2.444,0xc1b9a8,Skin.paving)
  m.box(0,h-.17,-7.639,span,.166,9.304,0x968e83,Skin.granite)
  m.slab(0,h+.006,-7.639,span,9.292,0xb9b5aa,Skin.paving)
  m.box(0,level-.599,v-.253,5.311,4.887,.427,0x2f3334)
  m.at(0,h,v,0,()=>{
    glassDoor(m,5.126,2.877,6)
    m.detail(()=>{
      for(const s of sides)for(let i=0;i<3;i++){
        const x=s*(.43+.854*i)
        m.wall(x,.716,.034,.741,1.363,0x172c33,Skin.curtain)
        m.wall(x,.353,.039,.73,.279,0x465655,Skin.curtain)
      }
    })
  })
  m.box(0,7.668,-6.384,span,.494,12.864,0xdedacf,Skin.panel)
  for(const z of [-10.976,-7.75,-4.546,-1.348]){
    m.box(0,7.382,z,span,.298,.339,0xdbd6c9)
    m.box(0,7.365,z,span,.063,.417,0xe3ded5)
    for(const side of [-1,0,1])for(const s of sides){
      const x=side*3.225
      m.beam([x,7.419,z],[x+s*.62,7.692,z-.914],.123,0xe7e2d6,4)
    }
  }
  for(const i of [-2,-1,0,1,2])m.box(i*3.225,7.456,-6.89,.22,.241,11.079,0xdad4cc)
  m.detail(()=>line(11,16.073,x=>m.box(x,7.644,-6.491,.041,.033,12.073,0x968c82)))
  for(const s of sides){
    // A pair of freestanding piers and the jambs of the screen behind it.
    m.box(s*passagePost,h,-6.743,.84,3.28,1.04,0x775041,Skin.panel)
    for(const x of [2.911,5.994])m.box(s*x,h,-11.521,.752,3.299,1.706,0x71493a,Skin.panel)
    line(13,2.274,x=>m.box(s*4.449+x,h,-11.136,.078,3.278,.155,0x80553e))
    m.wall(4.81*s,h,-12.895,4.245,3.213,0xaec3c9,Skin.curtain,4,2)
    m.box(4.81*s,h+.119,-12.633,3.968,.577,.087,0xaaa294,Skin.panel)
    m.box(4.998*s,h+.696,-12.614,.481,2.46,.211,0xe1dfd5,Skin.panel)
    m.wall(4.516*s,h+2.335,-12.586,3.248,.274,0xd6d5c7)
    m.box(5.441*s,h+.171,-12.559,1.576,.268,.286,0x527548,Skin.foliage)
    m.box(s*7.631,h,-12.319,3.042,3.279,.649,0xe3dfd3,Skin.panel)
    m.box(s*8.98,h,-6.927,.143,3.267,11.169,0xc7c1ad,Skin.panel)
    m.at(s*8.875,h,-6.241,-s*Math.PI/2,()=>{
      m.wall(0,.166,0,8.334,2.906,0x7b8f90,Skin.curtain,8,2)
      line(5,8.297,x=>m.box(x,.004,.181,.196,3.167,.438,shell,Skin.panel))
    })
    for(let i=0;i<4;i++)m.box(s*6.921,level-.179,-1.5-(i+.5)*.373,4.117,
      .266+rise*(i+1)*.25,.376,0xada699,Skin.granite)
    m.box(s*5.844,level+.042,(front+back)/2,2.032,low-level-.031,front-back,wood)
    m.detail(()=>{
      line(5,1.829,x=>m.wall(s*5.844+x,level+.045,front+.005,.01,4.131,0x834529))
      for(const z of [-1.068,-.561,-.054])m.box(s*4.828,level+.075,z,.017,3.856,.012,0x75422c)
    })
  }
  m.box(0,low,-.534,14.29,1.407,1.744,0x989596)
  m.detail(()=>line(17,13.476,x=>m.wall(x,low+.046,.341,.008,1.328,0x706e6a)))
  m.box(0,low-.018,-.647,13.698,.047,1.779,0x73685f)
  philosophyName(m,8.631,.339)
  for(const [i,x] of [-6.198,-5.863,-5.386,-5.058].entries()){
    m.label(x,6.381+(i%2?-.344:.344),.298,.334,.798,
      ['愛\n智','向\n善','求\n真','致\n美'][i],'#f8edcf','transparent')
  }
  philosophySeal(m)
  line(24,5.137,x=>m.box(9.469+x,level+.049,-.269,.103,4.083,.172,0xa86743))
  m.box(9.496,level+4.096,-.257,5.203,.114,.215,wood)
  for(const s of sides)m.box(8.001*s,level+.055,-1.401,2.297,4.209,.192,0xb4a89a,Skin.louver)
}
