import { Model, Skin } from './mesh.ts'
import { hippedTiles, tileApron } from './campusEaves.ts'
import { sides } from './details.ts'
import { goldLetters } from './songyuanLettering.ts'
import { schoolBadge } from './songyuanNineSign.ts'
import type { Block } from './contextPlan.ts'
import { practice, pad, apron, deck, pitch, recess, centre, entrance, windowHalf } from './practicePlan.ts'

const wall=0xc3c6c5,grey=0x9ba1a2,base=0xaca7a0,glass=0x596663,chrome=0x888e8d
const dark=0x323b40,roof=0x48596b,aluminium=0x929a9c,top=19.887

function ribbon(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,screen=false){
  m.wall(x,y,z,w,h,dark)
  m.wall(x,y+.044,z+.014,w-.081,h-.088,glass,Skin.glass,n,1)
  m.detail(()=>{
    const step=w/n,transom=y+h*.747
    for(let i=1;i<n;i++){
      const u=x-w*.5+i*step
      m.box(u,y,z+.03,.048,h,.064,chrome)
      if(i%3===1&&n!==6){
        m.wall(u+step*.48,y+.091,z+.047,step*.815,h*.633,0x607379,Skin.glass,1,1)
        m.box(u+step*.938,y+.08,z+.068,.037,h*.647,.04,chrome)
      }
    }
    m.box(x,transom,z+.044,w,.038,.037,chrome)
    m.box(x,y-.034,z+.032,w+.06,.068,.141,dark)
    if(screen)for(let i=0;i<n*6;i++)
      m.box(x+w*((i+.5)/(6*n)-.5),y,z+.103,.023,h,.026,0x424740)
  })
}

function vents(m:Model,x:number,y:number,z:number,w:number){
  m.box(x,y,z,w,1.22,.386,0x676f78,Skin.louver)
  m.detail(()=>{
    for(let i=0;i<=4;i++)m.box(x+w*(i/4-.5),y,z+.207,.052,1.225,.073,aluminium)
    for(let i=0;i<=10;i++)m.box(x,y+i*.118,z+.212,w,.046,.089,i===0||i===10?chrome:0x909699)
  })
}

function wings(m:Model){
  // Each recessed end of the window strip turns into a bank of louvres.
  // The wall beside the low window continues up the outside of the wing.
  for(const s of sides){
    const x=centre+s*(windowHalf+3.197)
    m.box(x,deck-.114,8.86,6.414,top-deck+.12,.273,wall,Skin.render)
    for(let i=0;i<5;i++){
      const y=deck+.737+i*pitch
      ribbon(m,x,y,9.015,4.776,2.036,5,i===0)
      if(i===4)continue
      vents(m,x,y+2.076,9.19,6.423)
      m.at(centre+s*windowHalf,0,7.245,-s*Math.PI/2,()=>{
        ribbon(m,0,y,.016,3.587,2.042,3)
        vents(m,0,y+2.067,.186,3.878)
      })
    }
    m.box(centre+s*(windowHalf+.252),deck-.209,7.211,.504,top-deck+.212,3.573,wall,Skin.panel)
    m.box(x,top-.158,9.041,6.453,.236,.83,grey,Skin.metal)
    m.box(centre+s*16.658,deck-.354,8.901,12.734,.278,.328,grey,Skin.granite)
    m.box(centre+s*16.648,.257,8.87,12.621,.065,.151,base,Skin.granite)
  }
}

function west(m:Model){
  const span=windowHalf*2
  // The restored glazing projects in front of the old masonry line.
  m.box(centre,-.501,4.073,span,top+.518,2.276,grey,Skin.render)
  m.box(centre,deck-.02,5.203,span+.027,top-deck,.047,0xb0b2b4,Skin.render)
  for(let i=1;i<=4;i++){
    const y=deck+pitch*i+.767
    ribbon(m,centre,y,recess+.015,span-.069,2.065,17)
    m.box(centre,y-.062,recess+.086,span,.109,.183,i===2?dark:aluminium,Skin.metal)
    m.box(centre,y+2.082,recess+.081,span,.071,.172,dark)
  }
  const height=deck+pitch*2+.147
  m.label(centre-3.573,height,recess+.068,.748,.748,'动力与机械学院院徽','#195a83','transparent',undefined,schoolBadge)
  goldLetters(m,centre+.197,height+.011,recess+.063,1.037,.723,'实验教学中心')

  // Service rooms beneath the raised first floor. The larger door is on
  // the right of the flight when standing in the road.
  for(const x of [-8.793,-7.462,7.76,9.082]){
    ribbon(m,x,apron+1.178,recess+.027,1.131,.83,2,true)
  }
  m.box(5.319,apron,recess+.05,1.956,2.346,.093,0x343137,Skin.lacquer)
  m.detail(()=>{
    for(const s of sides){
      const x=5.319+s*.48
      m.wall(x,.332,recess+.114,.774,1.641,0x413838)
      m.box(5.319+s*.117,1.128,recess+.163,.041,.425,.128,chrome,Skin.metal)
    }
    m.box(5.319,.091,recess+.11,.033,2.311,.073,0x222428)
  })

  const head=deck+2.831
  for(const s of sides){
    const x=entrance+s*3.076
    const to=centre+s*windowHalf,frm=x+s*.24
    m.box(x,deck,recess+.26,.474,head-deck,.782,wall,Skin.granite)
    ribbon(m,(frm+to)/2,deck+.481,recess+.027,Math.abs(to-frm)-.034,2.224,6)
    m.detail(()=>{
      m.box(x,head-.516,recess+.737,.151,.298,.187,dark)
      m.box(x,head-.458,recess+.839,.115,.176,.033,0xe8dab1)
    })
  }
  // Six dark glass leaves with fixed overhead lights, and a metal sill.
  ribbon(m,entrance,deck+.02,recess+.029,5.698,2.78,6)
  m.detail(()=>{
    for(const s of sides){
      m.box(entrance+s*.132,deck+.772,recess+.119,.037,.886,.089,chrome,Skin.metal)
      m.box(entrance+s*.915,deck+.026,recess+.106,.088,2.737,.096,dark)
      m.box(entrance+s*1.879,deck+.026,recess+.093,.076,2.192,.072,dark)
      m.box(entrance+s*.043,deck+.026,recess+.079,.051,2.081,.063,dark)
    }
    m.box(entrance,deck,recess+.159,5.697,.041,.298,0x8d9294,Skin.granite)
  })
}

function caps(m:Model){
  const fascia=0xa5a8a9
  m.at(centre,deck+3.063,recess+2.061,0,()=>tileApron(m,windowHalf*2+.056,1.978,.77,roof,fascia))
  // Shallower roof at the doorway, brought forward over the stair head.
  m.at(entrance,deck+3.21,recess+4.102,0,()=>{
    m.box(0,-.367,-2.067,8.097,.329,3.985,0xd6d6cf,Skin.render)
    tileApron(m,8.162,3.151,.919,roof,fascia,1.422,1.422)
    m.detail(()=>{
      for(const s of sides){
        m.column(s*1.82,-.385,-.982,.169,.031,dark,10)
        m.column(s*1.82,-.389,-.982,.127,.009,0xe7e1cd,10)
      }
    })
  })
  m.at(centre,top+.442,.725,0,()=>hippedTiles(m,20.697,10.949,1.358,roof,fascia))
  m.at(16.443,top+.374,0,Math.PI/2,()=>hippedTiles(m,19.007,14.213,1.943,roof,fascia))
  m.at(-16.808,top,0,0,()=>{
    m.box(0,0,0,13.422,.384,18.53,0xb9b5a7,Skin.render)
    for(const s of sides){
      m.box(s*6.611,.38,0,.167,.497,18.51,grey,Skin.render)
      m.box(0,.38,s*9.163,13.32,.497,.181,grey,Skin.render)
    }
    m.detail(()=>{
      m.box(-1.919,.38,-5.216,6.432,1.812,3.644,wall,Skin.render)
      m.box(-1.919,2.133,-5.216,6.77,.154,3.91,aluminium,Skin.standingSeam)
    })
  })
}

export function practiceCentre(m:Model,b:Block){
  for(const e of b.edges){
    const {x,z,yaw}=e.frame,w=e.width
    const [u,v]=practice.local(x,z)
    m.at(x,pad,z,yaw,()=>{
      const lo=b.low-pad-.571
      m.wall(0,lo,0,w,deck-lo,base,Skin.render)
      m.wall(0,deck,0,w,top-deck,wall,Skin.render)
      if(v>0||w<6)return
      for(let i=0;i<5;i++){
        const y=deck+.783+i*pitch
        if(Math.abs(u)<4)ribbon(m,0,y,.03,w-.714,2.032,16)
        else for(const s of sides)ribbon(m,s*w*.21,y,.032,w*.292,1.933,3,i===0)
        m.box(0,y+2.273,.036,w,.102,.121,grey,Skin.render)
      }
    })
  }
  m.at(practice.x,pad,practice.z,practice.yaw,()=>{
    wings(m)
    west(m)
    caps(m)
  })
}
