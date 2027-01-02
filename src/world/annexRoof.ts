import { hippedTiles } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { type V3, shade } from './math.ts'
import { type Model, Skin } from './mesh.ts'
import { gable } from './outbuildings.ts'

const trim=0xd6d2c6, dark=0x737169
function head(m:Model,x:number,z:number,w:number,d:number,h:number,col:number,cap=dark){
  m.box(x,.071,z,w,h,d,col,Skin.render)
  m.box(x,h+.052,z,w+.196,.124,d+.189,cap,Skin.membrane)
}

function sheet(m:Model,x:number,z:number,w:number,d:number,h:number,rise:number,col:number,angle=0){
  m.at(x,h,z,angle,()=>{
    m.box(0,.07-h,0,w-.307,h-.112,d-.375,0x968d7d,Skin.panel)
    gable(m,w,d,rise,col,0x95978b,Skin.sheet)
  })
}

// A continuous tiled roof around a narrow court on the approach to
// 扬波门. The two valleys turn into different lengths of ridge.
function eastCourt(m:Model,c:number){
  const h=2.522
  const a:V3=[-12.263,.585,-13.23],b:V3=[19.851,.585,-13.23]
  const e:V3=[19.851,.585,12.949],f:V3=[8.049,.585,12.949]
  const g:V3=[8.049,.585,-3.334],i:V3=[.069,.585,-3.334]
  const j:V3=[.069,.585,13.144],k:V3=[-19.924,.585,13.144]
  const l:V3=[-19.924,.585,3.835],n:V3=[-12.263,.585,3.835]
  const u:V3=[-6.117,h,-8.282],v:V3=[13.954,h,-8.282],r:V3=[13.954,h,7.255]
  const s:V3=[-6.117,h,8.49],t:V3=[-15.249,h,8.49]
  const pitch=(x:V3,y:V3,p:V3,q?:V3)=>{
    if(q)m.quad(x,y,p,q,c,Skin.flatTile,Math.hypot(x[0]-y[0],x[2]-y[2]),5.655)
    else m.tri(x,y,p,c,Skin.flatTile)
    m.beam(x,y,.126,0x754a37,6)
    m.beam(x,q??p,.086,shade(c,1.083),6)
  }
  pitch(b,a,u,v)
  pitch(e,b,v,r)
  pitch(f,e,r)
  pitch(g,f,r,v)
  pitch(i,g,v,u)
  pitch(j,i,u,s)
  pitch(k,j,s,t)
  pitch(l,k,t)
  pitch(n,l,t,s)
  pitch(a,n,s,u)
  for(const [x,y] of [[u,v],[v,r],[u,s],[s,t]])m.beam(x,y,.137,0xa96a4f,7)
  m.box(3.811,.265,-8.236,32.12,.315,9.784,trim)
  m.box(13.954,.266,4.754,11.749,.308,16.411,trim)
  m.box(-6.097,.271,4.859,12.257,.294,16.388,trim)
  m.box(-15.974,.233,8.503,7.891,.323,9.132,trim)
}

// A deep, stepped roof over the shops. The lighter sheet facing the
// street ends short of the row of dark, shallow back pitches.
function shops(m:Model){
  sheet(m,28.132,-6.539,38.522,14.707,1.05,1.132,0xbec8b6)
  sheet(m,4.421,-6.478,8.228,14.274,.968,1.019,0x949993)
  sheet(m,-.519,-4.217,12.587,6.798,1.137,.769,0xc9c9a7,Math.PI/2)
  sheet(m,24.028,3.821,46.539,6.76,.879,.515,0x776858)
  head(m,-9.644,6.815,8.581,5.991,2.306,trim,0x756f68)
  head(m,-26.973,8.167,7.49,5.717,1.274,0xb19d83,0x85523b)
  m.slab(-22.014,.102,-4.69,32.922,12.56,0x968b7f,Skin.membrane)
  for(const z of [-10.821,2.042])m.box(-21.875,.081,z,34.732,.409,.235,0xb5b6a8)
  line(3,7.629,x=>{
    m.box(x-14.116,.104,-5.021,2.668,1.529,2.421,0xa7a9a2,Skin.louver)
    m.column(x-14.116,1.629,-5.021,.865,.113,0x727874,15)
  })
  m.box(-25.765,.115,-6.404,8.824,.764,1.223,0xc6c3b7,Skin.panel)
}

export function annexRoof(m:Model,b:Block){
  const {kind,roof,wall}=b.style.local!,{w,d}=b
  switch(kind){
    case 'supplies':
    case 'branch':{
      const office=kind==='supplies'
      head(m,office?1.9:12.5,.374,6.144,6.391,office?2.304:1.841,wall)
      for(const k of sides)sheet(m,k*(w*.25+1.321),.087,w*.5-2.98,d-.715,.416,.625,roof)
      return
    }
    case 'lowLab':
      sheet(m,0,.008,w+.343,d+.578,.61,.848,roof)
      return
    case 'eastClinic':
      m.at(0,.623,0,0,()=>hippedTiles(m,w+.942,d+.887,1.344,roof,wall))
      return
    case 'blueClinic':
      sheet(m,-.016,.104,w+.92,d+.81,.665,1.213,roof)
      return
    case 'backWing':
      sheet(m,13.061,-.185,21.431,6.771,.817,.641,0xa8b7b9,Math.PI/2)
      sheet(m,-2.906,5.452,24.794,7.686,.831,.551,0xc3c6b9)
      head(m,-1.846,-6.245,10.334,4.661,.804,0x978678,0x86664f)
      return
    case 'mapleGallery':
      // Rectangular panel joints on the pale roof behind the main school.
      m.slab(2.392,.114,7.126,40.128,10.704,0xded6ba,Skin.membrane)
      for(const z of [3.145,8.111])m.box(2.387,.109,z,40.147,.037,.096,0x998e7d)
      line(7,33.179,x=>m.box(2.412+x,.11,7.092,.113,.044,10.626,0x938979))
      head(m,20.812,7.253,4.542,10.171,2.517,wall,0xe0dac3)
      head(m,-19.063,-5.167,6.948,11.181,1.587,wall,0xcfc9ac)
      return
    case 'guestHouse':
      head(m,-7.795,-2.208,8.062,9.928,2.543,0xbeb5a4,0x736759)
      for(const [x,a]of [[-18.337,10.941],[10.869,26.953]])
        sheet(m,x,.322,a,7.221,.677,.464,0xd9d3bf)
      head(m,19.229,5.748,9.899,2.856,.896,wall,0xbeb494)
      return
    case 'collection':
      head(m,1.952,9.984,9.513,8.19,1.158,wall,0xb1b0a8)
      head(m,9.428,-3.791,7.714,4.927,1.011,0x988f83,0x897473)
      m.slab(9.686,1.236,-3.589,6.898,4.443,0x80716a,Skin.flatTile)
      return
    case 'blueShop':
      sheet(m,.044,.243,37.096,23.704,.697,1.581,roof)
      line(7,36.852,x=>{
        for(const k of sides)m.beam([x,.733,.243+11.839*k],[x,2.309,.243],.104,0x596e84,5)
      })
      return
    case 'artsWing':
      return eastCourt(m,roof)
    case 'retired':
      // The dark apron projects below the long pale upper deck.
      head(m,-11.771,4.471,10.178,20.491,.815,wall,0x8d6a58)
      head(m,-14.129,5.016,5.216,19.879,1.804,trim,0xb0ac97)
      sheet(m,5.803,-10.009,24.479,11.23,.902,1.346,0x737e82)
      m.at(-6.052,.777,-5.106,-.775,()=>hippedTiles(m,8.849,8.252,1.426,0x768694,trim))
      return
    case 'facultyShops':return shops(m)
  }
}
