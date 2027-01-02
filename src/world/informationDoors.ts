import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { simName } from './informationName.ts'
import { condenser, officeWindow } from './campusFittings.ts'
import { simGlass } from './informationPlan.ts'

export const greyBrick=0xbdb9b6, simTile=0x3d7063, paleTrim=0xf2efe2
const surround=0xccc7c1, frame=0x343538, blue=0x465860
export const simLintel=14.543,lintelDepth=1.578,innerDepth=2.304
const innerTop=9.884,innerHalf=3.534

function door(m:Model,east:boolean){
  m.box(0,0,.277,7.027,4.428,.601,greyBrick,Skin.smallSlip)
  m.at(0,0,.606,0,()=>officeWindow(m,0,.667,6.884,3.251,8,0x394547,frame,.584))
  m.box(0,0,simGlass-.157,3.918,2.357,.292,0xbcbab4,Skin.panel)
  m.wall(0,.014,simGlass,3.292,2.057,0x253436,Skin.glass,4,1)
  for(let j=-2;j<=2;j++)m.wall(j*.817,.014,simGlass+.027,.041,2.066,0x9c9c98)
  for(const s of sides)m.beam([s*.334,.651,.917],[s*.334,1.457,.917],.025,paleTrim)
  m.box(0,3.954,1.006,7.143,.707,2.089,0xf2f1eb,Skin.render,.774)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*1.782,.024,.838,.289,2.264,.076,0xb6b2a8,Skin.panel)
      m.wall(s*1.504,.071,.875,.065,2.007,0xb8b3ac)
      m.box(s*1.019,2.091,.855,1.944,.211,.066,0xbcb9b2,Skin.panel)
      for(const h of [.691,1.414])m.beam([s*.334,h,.843],[s*.334,h,.927],.022,paleTrim)
      m.column(s*2.592,3.927,1.473,.173,.031,0xbeb9a3,10)
      m.column(s*2.592,3.915,1.473,.136,.024,0xe7e2ce,10)
      m.box(s*1.817,.941,.889,.13,.239,.081,frame)
    }
    m.box(-3.455,.957,1.426,.126,.632,.214,0x42494a)
    if(!east){
      m.box(-4.083,1.312,2.463,.457,.738,.077,0xedb838)
      for(let i=0;i<4;i++)m.wall(-4.083,1.684+i*.068,2.514,.283,.023,0x6a5938)
      m.column(-4.083,0,2.473,.047,1.363,frame)
      m.at(0,0,.594,0,()=>condenser(m,2.849,.197))
      m.at(0,0,1.313,0,()=>condenser(m,1.328,4.668))
    }
  })
}

function stripe(m:Model,u:number,h:number,z:number){
  m.box(u,0,z,.072,h,.084,paleTrim,Skin.render)
}

// A narrow lip turns back into the reveal around each opening. Keep the
// broad jambs flush, so their tile courses continue around the returns.
export function simPortal(m:Model,east:boolean) {
  const a=simLintel,b=innerTop,f=lintelDepth,g=innerDepth
  for(const s of sides){
    const u=8.691*s
    m.box(u,0,(f-.058)/2,2.15,a,f+.058,surround,Skin.smallSlip)
    for(const y of [5.063,9.361]){
      m.wall(u,y,f+.012,1.046,3.105,frame)
      m.wall(u,y+.055,f+.024,.924,2.983,blue,Skin.glass,1,1)
      m.wall(u,y+1.571,f+.048,1.032,.064,frame)
    }
    m.box(s*7.273,0,.62,.886,13.069,1.341,0xc6c3bc,Skin.smallSlip)
    m.box(s*4.153,0,(g-.058)/2,1.238,b,g+.058,greyBrick,Skin.smallSlip)
    m.box(s*4.123,0,.399,.432,12.523,.865,surround,Skin.smallSlip)
    stripe(m,s*4.125,12.448,.848)
    for(const y of [.828,5.526,9.982]) {
      officeWindow(m,5.817*s,y,2.091,2.421,2,blue,frame,.691)
      if(y<1.2)m.detail(()=>{
        for(let j=-7;j<=7;j++)m.wall(s*5.821+.132*j,y,.122,.02,2.458,frame)
      })
    }
    m.at(0,0,.557,0,()=>{
      officeWindow(m,1.794*s,5.712,2.891,2.352,3,blue,frame,.632)
      officeWindow(m,1.953*s,9.982,3.117,2.389,3,blue,frame,.693)
    })
    if(!east)m.box(s*1.734,b-1.583,1.111,.223,.181,2.224,surround)
    m.at(0,0,.071,0,()=>condenser(m,5.488*s,4.563))
    m.detail(()=>{
      for(const [x,y,floor,h] of [[7.656,0,f,13.101],[3.586,0,g,8.492]]){
        m.box(x*s,y,floor+.012,.082,h,.043,0xb5afaa,Skin.smallSlip)
      }
      for(const y of [5.926,10.296])
        m.wall(5.823*s,y,.098,2.031,.028,0x2e3437)
    })
  }
  m.box(0,4.594,.252,7.125,7.911,.59,greyBrick,Skin.smallSlip)
  m.box(0,a-1.473,(f-.058)/2,15.258,1.473,f+.058,surround,Skin.smallSlip)
  m.box(0,a-2.147,.614,14.449,.693,1.356,surround,Skin.smallSlip)
  m.box(0,b-1.434,(g-.058)/2,2*innerHalf+.07,1.434,g+.058,greyBrick,Skin.smallSlip)
  if(east)m.box(0,b-1.591,1.096,.216,.161,2.231,surround)
  m.detail(()=>{
    m.box(0,13.106,f+.015,15.379,.075,.037,0xb5afaa)
    m.box(0,8.488,g+.015,7.249,.075,.037,0xb5afaa)
  })
  door(m,east)
  simName(m,east,a-.797,b-.728,f+.013,g+.014)
  // The vertical nameplate is visible from both approaches in the
  // close-ups, though it is absent in some earlier photographs.
  const sign='武汉大学国家保密学院'
  m.box(4.134,.833,g+.047,.649,4.338,.111,0xf1f0e8)
  m.label(4.134,3.002,g+.121,.571,4.067,sign.split('').join('\n'),'#242630','transparent')
}
