import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { wingParapet } from './libraryParapet.ts'
import { libraryTablet } from './libraryArts.ts'
import { bracket, flute, libraryBand } from './libraryLintel.ts'
import { cement, limestone, reveal, weathered } from './heritage.ts'
import { periodRoof, trim } from './heritageRoof.ts'
import type { V3 } from './math.ts'

const width=9.95,depth=12.196,pier=.673,bay=1.347
const base=1.42,first=2.051,rail=4.574,top=4.887,bar=6.205,fan=6.82,head=7.365,crown=7.952
const metal=0xc7c4af,wood=0x705345

// A recessed fret runs between the two lights and around the oriel.
// Cut the ends back half a stroke to leave a continuous return.
export function stoneFret(m:Model,w:number,n:number){
  const l=w/n
  for(const s of sides)m.box(0,.124+s*.128,.013,w,.038,.069,limestone)
  line(n,w-l,x=>{
    for(const s of sides){
      const t=x-s*l*.461
      m.wall(t,.062+s*.04,.015,l*.086,.166,0x7a6553)
      m.wall(x-s*l*.109,.138+s*.082,.016,l*.773,.027,0x7a6553)
      m.wall(x+s*l*.239,.099+s*.042,.017,l*.077,.101,0x7a6553)
      m.wall(x+s*l*.024,.136,.019,l*.442,.029,0x73604f)
    }
  })
}

function keyRail(m:Model,w:number,n:number){
  m.box(0,rail,-.067,w,top-rail,.21,0xd0c0a7,Skin.granite)
  m.detail(()=>m.at(0,rail,.038,0,()=>stoneFret(m,w,n)))
}

// Grey lights, with geometric metal strips and curtains inside the glass.
// Only a few of the awning sashes are tilted away from the wall.
function light(m:Model,x:number,pitch:number,i:number,side:boolean,rear:boolean){
  const w=pitch-.172
  const open=side&&[1,3,4].includes(i)
  const glass=[0x788888,0x93a19f,0x657475,0x687878,0x526260][i]
  m.wall(x,first,-.325,w+.123,bar-first,reveal)
  m.wall(x,first+.012,-.286,w,rail-first-.015,side?glass:0x788480,Skin.glass,1,1)
  m.wall(x,top,-.288,w,bar-top,side?0x738386:0x657983,Skin.glass,1,1)
  m.wall(x,fan,-.298,w,head-fan,open?0x49433b:0x7b8c8a,Skin.glass,1,1)
  m.detail(()=>{
    const a=w*.5,b=w*.317
    if(side&&i===2)m.wall(x-w*.181,first+.111,-.264,w*.402,rail-first-.208,0x7b3c42,Skin.grille,7,1)
    if(rear){
      const stripe=i===1
      m.wall(x,first+.061,-.269,w-.093,rail-first-.196,stripe?0x6f3036:0xa0aaa2,Skin.grille,stripe?13:2,1)
      if(!stripe)line(28,1.669,h=>m.wall(x,first+1.497+h,-.254,w-.083,.018,0x727976))
    }
    for(const s of sides){
      m.box(x+s*a,first,-.213,.185,bar-first,.378,0xc5b699,Skin.granite)
      m.box(x+s*a,fan,-.222,.193,head-fan,.371,0xccbba4,Skin.granite)
      m.box(x+s*(a-.011),first+.01,-.191,.022,bar-first-.02,.055,metal)
      m.wall(x+s*b,first+.007,-.223,.036,rail-first-.007,metal)
      m.wall(x+s*b,top+.013,-.219,.039,bar-top-.031,metal)
      m.wall(x+s*(b+a)*.5,first+1.246,-.218,a-b,.038,metal)
      m.wall(x+s*(b+a)*.5,top+.616,-.217,a-b,.039,metal)
      for(const h of [.232,1.04]){
        m.wall(x+s*b*.531,top+h,-.216,b-.021,.03,metal)
        m.wall(x+s*(a+b)/2,top+h+s*.125,-.219,a-b,.028,metal)
      }
      m.wall(x+s*b*.836,top+.279,-.213,.025,.682,metal)
      m.wall(x+s*b*.63,top+.548,-.213,b*.457,.027,metal)
      for(const h of [first+.146,rail-.33])m.wall(x+s*b*.331,h,-.202,.033,.207,metal)
      if(!open)m.wall(x+s*b*.694,fan+.032,-.218,.027,.358,metal)
    }
    for(const y of [first+.065,first+.319,rail-.33,rail-.112,top+.034,bar-.056])
      m.wall(x,y,-.209,w,.035,metal)
    for(const h of [top+.019,top+1.051])m.wall(x,h,-.211,.037,.211,metal)
    for(const h of [.361,.631,.978])for(const s of sides)
      m.wall(x+s*(a+b)*.5,top+h,-.204,a-b,.03,metal)
    if(!open){
      m.wall(x,fan+.391,-.209,w,.028,metal)
      return
    }
    const point=(t:number,r:number):V3=>[x+t*(a-.07),head-.04-.39*r,-.208+.285*r]
    m.quad(point(-1,1),point(1,1),point(1,0),point(-1,0),0x759798,Skin.glass)
    for(const t of sides){
      m.beam(point(t,1),point(t,0),.023,metal,4)
      m.beam([x+t*(a-.07),fan+.086,-.197],point(t,.746),.013,wood,4)
    }
    for(const r of [0,.61,1])m.beam(point(1,r),point(-1,r),.022,0x645a4c,5)
  })
}

function roomFace(m:Model,w:number,side:boolean,rear:boolean,hand:number){
  const edge=w*.5-.27,outer=edge-pier*.5,inner=outer-bay
  const span=2*inner-pier
  const n=side?5:3,pitch=(span-.109)/n
  const front=(x:number)=>m.at(x,.091,-.063,0,()=>flute(m,0))
  for(const s of sides){
    const mid=s*(inner+outer)/2
    m.box(mid,base,-.362,bay,.611,.37,cement,Skin.granite)
    for(const x of [inner,outer]){
      m.box(s*x,base,-.413,pier,crown-base,.583,0xccbca5,Skin.granite,.828)
      m.box(s*x,base-.035,-.404,pier+.17,.087,.688,trim)
      m.box(s*x,base+.048,-.392,pier+.118,.094,.642,cement)
      m.box(s*x,base+.132,-.386,pier+.165,.061,.671,trim)
      front(s*x)
    }
    for(const y of [bar,head])libraryBand(m,mid,y,-.221,bay-pier,.558)
    m.box(mid,fan,-.283,bay-pier,.528,.063,0x9e8c74,Skin.granite)
    m.detail(()=>{
      for(let j=0;j<9;j++)m.wall(mid,first+j*.482,-.326,bay-pier,.012,0x807361)
      m.wall(mid,bar+.236,-.182,.196,.25,limestone)
    })
  }
  m.box(0,base,-.291,span,first-base-.113,.279,limestone,Skin.ashlar)
  m.box(0,first-.206,-.142,span+.183,.215,.361,cement,Skin.granite)
  line(n,pitch*(n-1),(x,i)=>{
    light(m,x,pitch,i,side,rear)
  })
  keyRail(m,span,side?19:13)
  libraryBand(m,0,bar,-.053,span,fan-bar)
  libraryBand(m,0,head,-.053,span,crown-head)
  if(rear) {
    // Set into the return beneath the canted oriel.
    const x=hand*pitch
    m.box(x,base,-.092,1.544,rail-base,.269,limestone,Skin.granite)
    m.box(x,base,.057,1.224,2.239,.069,0x4c4d48,Skin.metal)
    for(const s of sides){
      m.wall(x+.295*s,base+.091,.103,.522,.591,0x707977,Skin.metal)
      m.wall(x+.295*s,base+.719,.103,.523,1.438,0x825d43,Skin.glass,1,1)
      m.wall(x+.295*s,base+1.899,.106,.518,.251,0x31362f)
      m.box(x+.074*s,base+.783,.13,.017,.149,.083,0x997750)
    }
    m.wall(x,base+2.346,.068,1.174,.461,0x907d69)
    m.wall(x,base+2.346,.075,1.154,.412,0xb5a58f)
  }
  m.box(0,crown,-.516,w-.736,.662,.352,0x705e48)
  const count=side?7:5
  m.at(0,.113,.282,0,()=>line(count,span-.33,(x,j)=>{
    if(!side||j!==3)bracket(m,x,(span-.33)/(count-1))
  }))
  if(side)m.at(0,7.949,.436,0,()=>libraryTablet(m,true))
  m.detail(()=>{
    line(Math.round(w/.236),w-.407,x=>{
      m.box(x,8.47,.234,.113,.156,1.057,0xb49c7f)
      m.box(x,8.611,.433,.117,.129,1.339,0xc4ae91)
    })
  })
}

export function southWing(m:Model,hand:number,eave:number,rise:number){
  m.box(0,-1.472,0,width-.722,eave+1.351,depth-.722,limestone,Skin.granite,.847,true)
  m.box(0,.092,0,width+.053,base-.118,depth+.018,0xc2b099,Skin.granite,.708)
  m.box(0,base-.102,0,width+.073,.109,depth+.019,cement)
  m.box(0,eave-.346,0,width+.221,.357,depth+.254,weathered)
  facade(m,width,depth,(w,i)=>{
    if(i===(hand===1?3:1)){
      m.box(0,base,-.321,w-.396,crown-base,.334,limestone,Skin.ashlar)
      for(const s of sides){
        m.box(s*(w*.5-.623),base,-.333,pier,crown-base,.399,0xd2c3ac,Skin.granite)
        m.at(s*(w*.5-.623),-.051,-.04,0,()=>flute(m,0))
      }
    }else roomFace(m,w,!!(i%2),i===2,hand)
    for(const s of sides){
      const u=s*(w*.5-1.611)
      m.box(u,.094,-.091,2.802,.812,.501,cement,Skin.granite)
      m.box(u,.822,-.014,2.817,.151,.344,weathered)
      m.box(u,.931,.072,2.873,.081,.312,limestone)
    }
  })
  m.at(0,eave,0,Math.PI/2,()=>periodRoof(m,15.118,12.956,rise,
    {figures:'books',lift:1.104,gable:'cross',cut:.432,ridge:wingParapet}))
}
