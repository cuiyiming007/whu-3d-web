import { Model, Skin } from './mesh.ts'
import { shade, type V2, type V3 } from './math.ts'
import { facade, line, sides } from './details.ts'
import { canted, cement, highlight, limestone, metalDome, reveal, weathered } from './heritage.ts'
import { smallTower as t } from './engineeringPlan.ts'
import { moulding, panel } from './stoneRelief.ts'
import { engineeringBalcony } from './engineeringBalcony.ts'

const {half,side,cut,skirt,sill,course,parapet,drum,radius,cap}=t
const wall=0xd9cbb5,edge=0xe1d5bf,stone=0xc6b7a1,metal=0x4f5353,glazing=0x4c5a62
const steel=0xb1b2ab,dark=0x373538

function foot(m:Model,s:number){
  // Each broad face turns into the next at a square corner below, but
  // the next course has a bevel. The triangular transition is not paint.
  const span=2*skirt
  canted(m,-.133,span,span,2.839,.013,stone,Skin.washed)
  canted(m,2.706,span,span,.554,.013,stone,Skin.washed,0,.532)
  canted(m,3.26,span,span,.189,.532,limestone,Skin.render,.114,.613)
  canted(m,3.441,span-.192,span-.192,.103,.62,cement,Skin.render,.217,.539)
  m.at(0,0,skirt,0,()=>{
    const pier=.192,x=.353,w=.322,y=1.367,h=1.439
    const width=2.552
    m.box(0,.086,.081,width,y-.086,.162,edge,Skin.washed)
    m.box(0,y,.081,pier*2,h,.162,edge,Skin.washed)
    m.box(0,y+h,.081,width,.626,.162,edge,Skin.washed)
    for(const a of sides){
      const gap=width/2-pier-w
      m.box(a*(width/2-gap/2),y,.081,gap,h,.162,edge,Skin.washed)
      m.wall(a*x,y,.022,w,h,dark)
      m.detail(()=>{
        m.wall(a*x,y+.042,.034,w-.067,h-.078,0x474242,Skin.glass,1,3)
        m.box(a*x,y-.019,.098,w+.021,.05,.166,cement)
        m.box(a*x,y+h-.064,.099,w+.02,.055,.182,weathered)
      })
    }
  })
  m.at(s*skirt,0,0,s*Math.PI/2,()=>{
    m.wall(0,.086,.023,.956,1.918,0x3c2b28)
    m.wall(0,.089,.037,.768,1.817,0x592f29,Skin.grille,6,1)
    m.box(0,.067,.166,1.158,.134,.381,limestone,Skin.granite)
    m.detail(()=>{
      m.box(-.276,.966,.082,.047,.181,.058,metal)
      for(const a of sides)m.box(a*.508,.095,.023,.083,1.939,.089,stone)
      m.box(0,2.004,.018,1.096,.09,.134,cement)
    })
  })
}

function leaf(m:Model,s:number,ajar:boolean){
  m.at(s*.66,sill+.023,.093,ajar?-1.088:0,()=>{
    const c=-s*.327
    m.box(c,0,0,.648,.339,.057,0x828782)
    m.box(c,2.106,0,.648,.057,.048,steel)
    for(const j of sides)m.box(c+j*.303,.025,0,.054,2.074,.05,steel)
    m.detail(()=>{
      line(4,.37,x=>m.box(c+x,.274,0,.023,1.864,.026,0xc8c8c1))
      for(const y of [.421,2.012])m.box(c,y,.002,.586,.024,.029,metal)
      m.box(c-s*.224,.825,.076,.046,.215,.067,0x89826e)
    })
  })
}

function portal(m:Model,open:boolean){
  const f=5.845,l=6.702
  // Deep, rectangular reveal. The tall steel leaves stop at the fanlight.
  m.wall(0,sill-.019,.011,2.07,3.473,cement,Skin.render)
  m.wall(0,sill,.029,1.422,l-sill,reveal)
  m.wall(0,sill+.018,.043,1.334,f-sill,open?0x343435:glazing,Skin.glass,2,2)
  for(const s of sides){
    leaf(m,s,open&&s<0)
    m.box(s*.99,sill,.096,.095,3.402,.182,wall,Skin.washed)
  }
  const light=(x:number,y:number):V3=>[x*.674,y?l-.056:f+.069,y?.069:open?.289:.099]
  m.quad(light(-1,0),light(1,0),light(1,1),light(-1,1),0x687d87,Skin.glass,1,1)
  m.box(0,f-.044,.072,1.396,.071,.175,metal)
  m.box(0,l-.035,.065,1.432,.067,.079,metal)
  m.box(0,sill+3.359,.096,2.101,.092,.191,wall,Skin.washed)
  m.detail(()=>{
    for(const s of sides){
      m.beam(light(s,0),light(s,1),.034,metal,4)
      m.box(s*.677,sill+.052,.068,.051,2.16,.062,metal)
    }
    m.beam(light(-1,0),light(1,0),.036,metal,4)
    m.box(0,f+.019,.088,1.387,.06,.117,steel)
  })
  engineeringBalcony(m,2.218,sill)
}

function sideSlit(m:Model){
  m.wall(0,4.879,.018,.658,1.559,reveal)
  m.wall(0,4.925,.047,.576,1.473,0x5d6e75,Skin.glass,1,4,.863)
  m.box(0,4.821,.019,.697,.075,.141,stone)
  m.detail(()=>{
    m.box(0,6.426,.023,.719,.097,.141,wall)
    for(let i=1;i<4;i++)m.box(0,4.925+.366*i,.054,.591,i===2?.054:.026,.028,metal)
    for(const s of sides)m.box(s*.337,4.903,.036,.061,1.565,.094,cement,Skin.render)
  })
}

function scroll(m:Model,s:number){
  const profile:V2[]=[[.051,0],[-.038,.113],[-.038,.22],[.072,.317],[.293,.317],[.375,.238],
    [.434,.156],[.538,.199],[.668,.199],[.761,.103],[.762,0]]
  panel(m,profile.map(([x,y])=>[-s*x,y]),-.13,.048,limestone,cement)
  const path:V2[]=[[.044,.191],[.104,.247],[.239,.247],[.239,.136],[.142,.136],[.142,.185],[.193,.185],
    [.194,.169]]
  moulding(m,path.map(([x,y])=>[-s*x,y]),.055,.028,.022,highlight,weathered)
  moulding(m,[[0,.041],[-s*.294,.041],[-s*.388,.136],[-s*.472,.048],[-s*.659,.048],
    [-s*.659,.126],[-s*.581,.126],[-s*.581,.093]],.057,.022,.022,edge,weathered)
}

function rim(m:Model){
  const w=2*half,d=2*side
  canted(m,parapet-.139,w+.123,d+.123,.168,cut,cement)
  canted(m,parapet,w+.196,d+.196,.254,cut,limestone)
  canted(m,parapet+.244,w+.117,d+.117,.097,cut,stone)
  facade(m,w+.196,d+.196,width=>{
    m.wall(0,parapet+.042,.013,width-2*cut,.185,0x9f998d,Skin.grille,(width-2*cut)*14,1)
    m.detail(()=>{
      for(const s of sides){
        m.at(s*(width/2-cut+.027),parapet+.237,.016,0,()=>scroll(m,s))
        // Small square uplights sit inboard of the cast scrolls.
        m.at(s*(width/2-cut-.758),parapet+.289,-.128,0,()=>{
          m.column(0,0,0,.028,.155,metal,6)
          m.box(0,.087,0,.193,.134,.108,metal)
          m.slab(0,.233,0,.181,.11,0xaca79b)
        })
      }
    })
  })
  for(const s of sides)for(const k of sides){
    m.at(s*(half-.5*cut+.09),parapet,k*(side-.5*cut+.09),Math.atan2(s,k),()=>{
      m.box(0,.222,-.058,.801,.333,.232,limestone)
      m.box(0,-.479,-.141,.219,.417,.221,cement)
      m.detail(()=>{
        m.wall(0,.303,.066,.669,.192,weathered)
        m.wall(0,.322,.078,.621,.139,edge)
        m.box(0,-.404,-.084,.246,.079,.151,stone)
        m.box(0,-.279,-.066,.258,.06,.185,highlight)
        line(3,.141,x=>m.box(x,-.423,-.056,.028,.122,.151,edge))
      })
    })
  }
}

function dome(m:Model){
  // Narrow overhanging seam above a pale drum and a dark base flashing.
  m.column(0,parapet+.313,0,radius,.408,cement,40)
  m.column(0,drum-.163,0,radius+.063,.127,0x4b4747,40,radius+.039)
  m.column(0,drum-.042,0,radius+.04,.076,0x787573,40,radius)
  metalDome(m,drum,radius,cap-drum,0x79797e)
  m.detail(()=>{
    const r=radius-.019
    m.column(0,drum+.14,0,r+.036,.069,0x484748,40,r+.058)
    m.column(0,drum+.201,0,r+.062,.028,0x837d78,40,r+.023)
  })
}

export function observatory(m:Model,s:number){
  foot(m,s)
  canted(m,3.468,2*half,2*side,parapet-3.468,cut,wall)
  canted(m,3.677,2*half,2*side,.166,cut,shade(0xd1c4b1,.849),Skin.render,-.103,cut)
  canted(m,3.841,2*half+.207,2*side+.207,course-3.841,cut,stone)
  canted(m,course-.022,2*half+.223,2*side+.223,.047,cut,limestone)
  m.at(0,0,side+.109,0,()=>portal(m,s>0))
  for(const k of sides)m.at(k*half,0,.043,k*Math.PI/2,()=>sideSlit(m))
  rim(m)
  dome(m)
}
