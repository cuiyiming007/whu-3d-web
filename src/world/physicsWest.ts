import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { cycad } from './centralPorches.ts'
import { tileApron } from './campusEaves.ts'
import { portalBay, portalPier, soffit } from './physicsPorch.ts'
import { condenser } from './campusFittings.ts'
import { labWing, firstPier, lastPier, westFoot, westGlass, westPhysics, westPitch, westRise, westRun, westTop } from './physicsPlan.ts'

const jade=0xa5b7b8,skin=0xe8dfca,white=0xece9df,iron=0x38454a
const landing=.087+westRise

function entrance(m:Model){
  const x=(lastPier+firstPier)/2,w=lastPier-firstPier+.843
  m.box(x,-.552,(westTop+westGlass)/2,w,landing+.552,westTop-westGlass,0xb4ac9f,Skin.granite)
  for(let k=0;k<5;k++){
    const y=.087+(k+1)*westRise/5
    m.box(x,-.193,westFoot-(k+.5)*westRun/5,w,y+.193,westRun/5+.002,0xb5b0a6,Skin.granite)
    m.box(x,y-.032,westFoot-k*westRun/5,w+.008,.032,.041,0xddd4c7)
  }
  const depth=20.917,run=1.181,rise=1.063,lip=1.822,span=w+1.516
  const end=lip-depth,roof=9.548
  m.box(x,-.681,(westGlass+end)/2-.074,w,soffit+.685,westGlass-end,0xe6decc,Skin.render)
  for(let j=0;j<=7;j++){
    const u=firstPier+j*westPitch
    portalPier(m,u,j)
    if(j)portalBay(m,u-westPitch/2,j)
  }
  for(const u of [firstPier,lastPier])
    m.box(u,-.633,(end-.371)/2,.829,soffit+.641,-.37-end,0xe1dccb,Skin.render)
  m.box(x,soffit,(end+lip)/2,span,.71,depth,0xd8d4c9,Skin.render)
  // A smooth metal valance below the short pitch of cylindrical tiles.
  const skirt=(w:number)=>{
    m.box(0,soffit,-.143,w-.008,roof-soffit,.301,jade)
    m.wall(0,soffit,.016,w,roof-soffit,jade,Skin.panel,Math.round(w/2.65),1)
    m.at(0,roof,0,0,()=>tileApron(m,w,run,rise,0x68c6b5,0x87aaa2,run,run))
  }
  m.at(x,0,lip,0,()=>skirt(span))
  for(const s of sides)m.at(x+span/2*s,0,(end+lip)/2,s*Math.PI/2,()=>skirt(depth))
  m.at(x,0,end,Math.PI,()=>skirt(span))
  m.slab(x,soffit+.72,(end+lip)/2,span-.523,depth-.595,0xaea999,Skin.paving)
  for(const s of sides)cycad(m,s*westPitch,-1.267,0x4f4936,landing,.726)
}

/** The two bands run past the end walls. On the north return a ladder
 * rises to the parapet. The aerial sits behind the line of glazing. */
function instrumentCabin(m:Model) {
  const w=15.041,d=5.845,top=6.131,bottom=4.125
  const fascia=0x729897
  m.box(0,-.016,0,w,bottom+.079,d,skin,Skin.render)
  facade(m,w,d,(a,i)=>{
    if(i%2){
      for(const y of [1.993,2.228,2.465,3.056])m.wall(0,y,.024,a,.026,0xb5ac98)
      if(i===3)m.detail(()=>{
        const x=-a/2+.486
        for(const s of sides){
          const u=x+s*.246
          m.column(u,.09,.172,.023,bottom-.085,iron,6)
          for(const t of [.511,1.476,2.647,3.783])m.box(u,t,.094,.044,.037,.18,iron)
        }
        line(12,3.559,y=>m.box(x,1.986+y,.167,.512,.036,.041,0x7a7972))
      })
      return
    }
    m.wall(0,.088,.016,a-.31,3.164,0x313e45)
    m.wall(0,.124,.039,a-.442,3.049,0x32586c,Skin.curtain,16,1)
    line(17,a-.404,x=>m.box(x,.107,.063,.064,3.13,.109,iron))
    m.box(0,2.005,.12,a,.246,.254,0xddd6c3)
    for(const s of sides){
      for(const t of [1.773,2.892,3.949,6.246,7.322])
        m.box(s*t,.01,.126,t===2.892?.456:.248,3.274,.32,white)
      for(const t of [2.896,7.168])
        m.box(s*t,3.682,.329,.252,.586,1.872,0xe2d9c7)
    }
    m.box(0,3.219,.036,a,.841,.181,0xded6c5)
    if(!i){
      m.box(.839,0,.083,1.534,2.046,.168,white)
      m.wall(.839,.042,.18,1.093,1.877,0x843e36,Skin.lacquer)
      m.wall(1.226,.834,.201,.058,.307,0xdec99e)
    }
    m.detail(()=>{
      for(const x of [0,-4.825,4.825]){
        m.column(x,bottom-.057,.831,.147,.11,0xae956b,11)
        m.column(x,bottom-.071,.831,.092,.042,white,10)
      }
    })
  })
  m.box(0,bottom,0,17.869,top-bottom-.136,8.424,0xcaccc4)
  facade(m,17.972,8.514,(span,i)=>{
    for(const y of [bottom,bottom+1.164]){
      m.box(0,y,-.029,span,.842,.143,fascia)
      m.wall(0,y,.057,span,.846,fascia,Skin.panel,i%2?4:8,1)
    }
  })
  m.slab(0,top,0,17.732,8.253,0xb2b1a1,Skin.paving)
  m.column(0,top-.194,.067,.077,7.607,0x575b5c,7,.037)
  m.column(0,top+7.345,.067,.097,.083,iron,6)
  m.detail(()=>{
    for(const s of sides)m.beam([0,top+7.273,.067],[s*7.891,top+.006,s*3.176],.009,0x90928a,4)
    for(const z of [.864,1.355])m.column(-8.417,top-.198,z,.023,.649,iron,6)
  })
}

function labLights(m:Model,w:number,h:number) {
  // The continuous narrow band below the sill masks the guard rail.
  // Recessed vents are in the plinth, not an extra storey of glazing.
  const pitch=5.767,sill=6.378,rise=3.695,clear=2.894
  for(let k=0;k<5;k++){
    const y=sill+k*rise
    for(const offset of [-.047,clear+.046])m.wall(0,y+offset,.062,w,.023,0xb8ae9d)
  }
  for(let j=0;j<=13;j++){
    const x=-w/2+.219+j*pitch
    const behind=j<4
    for(let k=behind?1:0;k<5;k++){
      const y=sill+k*rise
      for(const s of sides){
        if(j===0&&s<0||j===13&&s>0)continue
        const u=x+s*.622,bottom=y+.808
        const paint=[0x55718b,0x59798d,0x4d6e88,0x536b82][(j*3+k*7+s+4)%4]
        m.wall(u,y-.044,.081,.854,clear+.081,iron)
        m.wall(u,y,.108,.776,clear,paint,Skin.curtain,1,1)
        if(!j&&k>2)m.at(u,y-.283,.161,0,()=>condenser(m,0,0))
        m.detail(()=>{
          const dark=0x313b42
          m.wall(u,y,.143,.776,.793,0x7190a4,Skin.grille,1,.757)
          for(const a of [.761,2.011])m.wall(u,y+a,.149,.817,.066,dark)
          for(const a of sides)m.wall(u+a*.415,y-.122,.157,.054,clear+.233,0xe7decd)
          if((j+3*k+s)%6>1||!j)return
          m.wall(u,bottom,.154,.793,1.216,0x293a41)
          m.quad([u-.4,bottom,.47],[u+.4,bottom,.47],[u+.4,y+2.065,.169],
            [u-.4,y+2.065,.169],0x7295af,Skin.curtain,1,1)
          m.box(u,bottom-.021,.468,.816,.052,.043,dark)
        })
      }
    }
    if(j&&j<13){
      const start=behind?9.138:4.258
      m.box(x,start,.232,.36,h-start-1.28,.406,0xe4e1d5,Skin.render)
      m.box(x,h-1.666,.732,.442,.582,1.642,0xe1ddd0)
      for(let k=behind?1:0;k<5;k++)m.wall(x,sill+k*rise-.078,.443,.357,.017,0xb9b2a8)
    }
    if(j>4){
      const u=x-pitch/2
      m.box(u,.016,-.162,.224,4.271,.198,0xd8d1c1)
      for(const s of sides)m.wall(u+s*1.026,2.454,-.13,1.11,.506,0x343539,Skin.louver)
    }
  }
}

export function oldFront(m:Model) {
  m.at(westPhysics.x,0,westPhysics.z,westPhysics.yaw,()=>entrance(m))
  const {l,r,n,s,top:h}=labWing
  const w=s-n,d=r-l
  m.at(l,0,(n+s)/2,-Math.PI*.5,()=>{
    m.box(0,-.858,-d/2-.101,w-.279,5.14,d-.198,0xe0d8c1,Skin.render)
    m.box(0,4.24,-d/2,w,h-5.218,d,0xe6decb,Skin.render)
    m.wall(0,4.262,.034,w,h-5.535,0xe6dfcc,Skin.render)
    m.box(0,4.204,-.085,w,.096,.34,0xccc3b0)
    for(const sign of sides){
      m.box(sign*(w/2-.199),4.228,.024,.393,h-5.335,.266,0xdfdbcc)
      m.at(sign*w/2,0,-d/2,sign*Math.PI/2,()=>{
        m.box(0,h-1.252,.311,d+2.177,1.137,.891,0x72928e,Skin.render)
        m.wall(0,4.255,.023,d,h-5.736,skin,Skin.render)
      })
    }
    labLights(m,w,h)
    m.box(0,h-1.377,-d/2,w+2.992,.692,d+2.677,0xd9d7c9)
    m.box(0,h-1.251,1.23,w+2.995,1.263,.38,0x85a29e,Skin.render)
    m.box(0,h-1.252,-d-1.201,w+2.986,1.262,.409,0x709492,Skin.render)
    m.box(0,h-.691,-d/2,w+2.812,.471,d+2.573,0xb3b0a3,Skin.paving)
    m.at(westPhysics.z-.061-(n+s)/2,h-.22,-4.719,0,()=>instrumentCabin(m))
    m.detail(()=>{
      for(const s of sides){
        const v=-d/2+s*(d/2+.579)
        for(const h0 of [.337,.644,.945])m.box(0,h+h0,v,w+1.267,.036,.053,0x525957)
        line(45,w+1.283,u=>m.box(u,h-.232,v,.053,1.217,.065,0x6b746b))
        line(9,d+1.156,t=>m.box(s*(w/2+.648),h-.224,t-d/2,.051,1.202,.045,iron))
        for(const h0 of [.337,.644,.945])m.box(s*(w/2+.645),h+h0,-d/2,.072,.045,d+1.233,0x555a55)
      }
    })
  })
}
