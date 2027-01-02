import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { highlight, limestone, cement, weathered } from './heritage.ts'
import { periodRoof } from './heritageRoof.ts'

const skin=0xcabea7,iron=0x333638
const eave=8.214

/** Flat jamb, deep return, a stepped head moulding and a steel cross.
 * All sixteen squares on the short walls have actual recessed glass. */
function square(m:Model,x:number,y:number,w:number,h:number) {
  m.box(x,y-.012,-.091,w+.027,h+.035,.109,iron)
  m.wall(x,y+.032,-.031,w-.056,h-.056,0x39494d,Skin.glass,2,2,.83)
  m.detail(()=>{
    m.box(x,y+.018,-.027,.032,h-.025,.026,iron)
    m.box(x,y+h/2-.022,-.019,w,.048,.035,iron)
    m.box(x,y-.038,-.088,w+.092,.037,.237,cement,Skin.granite)
    m.box(x,y+h-.025,-.102,w+.062,.063,.228,weathered)
  })
}

function end(m:Model,w:number) {
  const pitch=1.417,width=1.071,height=1.055,sill=1.469,step=1.363
  const span=pitch*3+width,side=(w-span)*.5
  for(const s of sides)m.box(s*(span+side)*.5,1.285,-.141,side,6.416,.282,skin,Skin.washed,.874)
  m.box(0,1.259,-.101,span,sill-1.259,.317,limestone,Skin.granite)
  for(let i=0;i<4;i++){
    const y=sill+i*step
    line(4,pitch*3,(x,j)=>{
      square(m,x,y,width,height)
      if(j<3)m.box(x+pitch/2,y,-.139,pitch-width,height,.286,limestone,Skin.washed)
    })
    m.box(0,y+height,-.136,span,i===3?.341:step-height,.28,limestone,Skin.washed)
  }
  // Carved panels above the four lights. A second line of recessed
  // blocks turns at the corner and follows the full length of the wall.
  m.box(0,6.899,-.054,span,.646,.239,0x93836b,Skin.granite)
  m.box(0,6.849,.063,span+.093,.093,.239,cement)
  m.detail(()=>line(4,pitch*3,x=>{
    m.box(x,6.946,.139,1.138,.425,.164,weathered)
    for(const s of sides){
      m.wall(x+s*.274,6.971,.224,.49,.381,0x716754)
      m.box(x+s*.274,7.011,.23,.411,.315,.153,cement)
      m.box(x+s*.214,7.051,.298,.276,.241,.096,0xaca089)
    }
  }))
}

function frieze(m:Model,w:number,n:number) {
  m.box(0,7.417,.079,w+.145,.091,.243,cement)
  m.box(0,7.497,.063,w+.098,.312,.231,0x9c907f,Skin.granite)
  const t=(w-.422)/n
  m.detail(()=>line(n,w-.422-t,x=>{
    m.box(x,7.535,.174,t-.099,.23,.072,0xb9ad98)
    m.box(x,7.548,.205,t-.166,.192,.062,0xd1c1a7)
    m.wall(x,7.566,.239,t-.264,.14,cement)
  }))
  for(const s of sides){
    m.box(s*(w/2-.176),7.481,.18,.293,.311,.151,cement)
    m.box(s*(w/2-.176),7.517,.194,.199,.22,.174,limestone)
  }
}

function flank(m:Model,d:number) {
  const span=d-5.356,pitch=span/5,width=2.384
  const side=(d-span-width)/2
  for(const s of sides)m.box(s*(d-side)*.5,1.305,-.151,side,6.208,.307,skin,Skin.washed)
  line(6,span,(x,j)=>{
    if(j<5)m.box(x+pitch/2,1.305,-.174,pitch-width,6.213,.351,skin,Skin.washed)
    m.box(x,1.305,-.151,width,.204,.312,limestone,Skin.granite)
    m.box(x,4.706,-.145,width,.892,.29,skin,Skin.washed)
    m.box(x,6.909,-.142,width,.584,.291,skin,Skin.washed)
    m.wall(x,1.483,-.173,width,3.252,iron)
    m.wall(x,1.509,-.162,width-.067,3.197,0x48595c,Skin.glass,5,6)
    m.wall(x,5.571,-.178,width,1.368,iron)
    m.wall(x,5.598,-.16,width-.064,1.311,0x465556,Skin.glass,5,2)
    m.detail(()=>{
      m.box(x,1.364,.063,2.612,.134,.193,highlight)
      for(let i=0;i<4;i++){
        const u=x+(i-1.5)*(width-.067)/5
        m.box(u,1.504,-.132,.038,3.211,.055,iron)
        m.box(u,5.592,-.119,.038,1.321,.049,iron)
      }
    })
  })
}

export function endWing(m:Model,s:number,back:number){
  const east=s<0,u=east?-33.7:33.91,w=east?11.22:11.7
  const v=east?14.84:13.586,d=v-back
  m.at(u,0,(v+back)*.5,0,()=>{
    // Pull the core in on all four sides. Long glass returns and short
    // punched windows must both read as openings from the terrace.
    m.box(0,0,0,w-.549,7.961,d-.54,skin,Skin.washed,.82,true)
    m.box(-s*(w/2-.151),1.302,0,.302,6.219,d-.177,skin,Skin.washed)
    m.box(0,.112,0,w+.239,1.113,d+.239,limestone,Skin.granite)
    m.box(0,.112,0,w+.591,.227,d+.591,weathered,Skin.granite)
    m.box(0,.337,0,w+.508,.113,d+.508,cement)
    m.box(0,1.169,0,w+.375,.157,d+.375,highlight)
    m.box(0,7.768,0,w+.494,.242,d+.494,cement)
    m.box(0,7.899,0,w+.739,.102,d+.739,highlight)
    for(const sign of sides){
      m.at(0,0,sign*d*.5,sign<0?Math.PI:0,()=>{
        end(m,w)
        frieze(m,w,11)
      })
      m.at(sign*w*.5,0,0,sign*Math.PI/2,()=>{
        if(sign===s)flank(m,d)
        frieze(m,d,23)
      })
    }
    m.at(0,eave,0,Math.PI/2,()=>periodRoof(m,d+2.726,w+2.817,4.732,
      {lift:.467,cut:.507,carved:true,figures:2,gable:'fanlight'}))
  })
}
