import { casting, ridge as line } from './castMetal.ts'
import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides } from './details.ts'

// Han Depei seated by the east end of the teaching block. The rails of
// the chair sweep up behind the shoulders and back into the armrests.
const bronze=0x656763,edge=0x747673,shadow=0x3e4040,iron=0x4f5154
function chair(m:Model){
  m.box(0,.493,-.111,.647,.068,.639,iron,Skin.patina)
  m.box(0,.558,-.126,.612,.063,.598,bronze,Skin.patina)
  for(const s of sides){
    const x=.351*s
    line(m,[[x,.005,.305],[x,.316,.283],[x,.629,.314],[x,.779,.298],[x,.844,.259],
      [x,.889,.194],[x,.901,.121],[x,.901,-.221]],.025,iron)
    line(m,[[x,.004,-.411],[x,.321,-.336],[x,.693,-.264],[x,.894,-.24]],.023,iron)
    line(m,[[x,.503,-.319],[x,.809,-.416],[x,1.017,-.508],[x,1.142,-.536],[x,1.223,-.511],
      [x*.97,1.272,-.449],[x*.724,1.313,-.387],[x*.367,1.337,-.354],[0,1.345,-.337]],.029,bronze)
    for(const y of [.251,.741])m.beam([x,y,.299],[x,y,-.343],.017,iron,6)
    m.beam([x,.209,-.343],[0,.208,-.343],.017,iron)
    m.beam([x,.189,.297],[x,.501,-.291],.017,iron)
  }
}
function shoesAndTrousers(m:Model,s:number){
  const x=.145*s,u=s>0?.123:.168,v=s>0?.019:-.029
  m.at(x,0,.538+v,s*.158,()=>{
    casting(m,[[.002,0,.052,.073,.155],[.021,0,.051,.074,.166],[.042,0,.045,.073,.151],
      [.061,0,.039,.069,.142],[.092,0,-.011,.064,.095],[.134,0,-.031,.056,.061]],iron)
    m.box(0,0,-.033,.117,.027,.116,shadow)
    m.ellipsoid(0,.053,.121,.067,.023,.077,bronze,9,4)
  })
  casting(m,[
    [.114,x,.525+v,.087,.091],[.15,x,.521+v,.093,.105],[.294,x,.474+v,.093,.103],
    [.446,x,.411,.103,.107],[.567,u,.354,.109,.131],[.612,u,.333,.12,.15],
    [.681,u,.303,.118,.137],[.714,u,.26,.105,.111],
  ],bronze)
  line(m,[[x,.133,.625+v],[x,.281,.58+v],[x,.446,.521],[u,.598,.48],
    [u,.66,.449],[u,.697,.402]],.006,edge)
  m.beam([.137*s,.667,-.081],[u,.625,.317],.154,bronze,11,.12,Skin.patina)
  m.ellipsoid(u,.627,.317,.118,.124,.136,bronze,11,5)
  for(let i=0;i<3;i++)line(m,[[s*.038,.726-i*.056,.092],[s*.091,.746-i*.046,.209],
    [u,.726-i*.054,.303]],.006,i===0?bronze:iron)
}

function suit(m:Model){
  casting(m,[[.529,0,-.093,.241,.196],[.719,0,-.034,.307,.216],[.856,0,-.061,.291,.216],
    [1.052,0,-.102,.297,.211],[1.195,0,-.137,.326,.192],[1.284,0,-.153,.277,.148],
    [1.332,0,-.159,.148,.097]],bronze,16,.59)
  // Shirt front, knot and tie. The right hand rests over the left wrist.
  m.quad([-.105,.835,.182],[.106,.835,.182],[.081,1.272,.018],[-.081,1.272,.018],iron)
  m.quad([-.042,.84,.197],[.046,.84,.197],[.021,1.218,.058],[-.022,1.218,.058],bronze)
  m.ellipsoid(0,1.227,.055,.029,.044,.027,edge,8,4)
  for(const s of sides){
    const f=(x:number,y:number,z:number):V3=>[s*x,y,z]
    m.tri(f(0,1.271,.039),f(.091,1.271,.017),f(.059,1.192,.085),edge)
    const lapel=[f(.079,.855,.18),f(.21,1.181,.05),f(.167,1.202,.05),f(.218,1.207,.017),
      f(.112,1.299,.012),f(.074,1.246,.046)]
    for(let i=1;i<lapel.length-1;i++)m.tri(lapel[0],lapel[i],lapel[i+1],0x85827c,Skin.patina)
    line(m,lapel,.0045,shadow)
    line(m,[lapel[0],lapel[5]],.009,edge)
    m.tri(f(.238,.775,.076),f(.332,.476,-.091),f(.29,.751,-.239),bronze)
    m.tri(f(.238,.775,.076),f(.332,.476,-.091),f(.301,.528,.254),bronze)
    m.beam(f(.237,1.201,-.124),f(.348,.977,.086),.113,bronze,10,.082,Skin.patina)
    m.ellipsoid(s*.254,1.202,-.119,.101,.094,.113,bronze,10,5)
    m.ellipsoid(s*.336,.982,.079,.091,.094,.092,bronze,9,5)
    const y=s>0?.857:.906
    m.beam(f(.344,.979,.089),f(.092,y,.254),.089,bronze,10,.073,Skin.patina)
    m.beam(f(.129,y+.023,.228),f(.074,y-.009,.259),.08,bronze,9,.083)
    for(let i=0;i<2;i++)line(m,[f(.402,1.024+i*.046,.056),f(.313,1.059+i*.044,.109),
      f(.277,1.07+i*.04,.076)],.011,edge)
    const palm=s>0?.813:.856,v=s>0?.245:.289
    m.ellipsoid(s*.047,palm+.018,v,.069,.056,.042,bronze,9,5)
    for(let i=0;i<4;i++){
      const x=.074-i*.023,dy=i*.012-.018
      line(m,[f(x,palm+dy+.037,v-.012),f(x-.05,palm+dy,v+.04),f(x-.084,palm+dy-.044,v+.047),
        f(x-.092,palm+dy-.062,v+.031)],.011,edge)
    }
  }
}

function portrait(m:Model){
  // Slight backward tilt with a high forehead, a part over the temple
  // and a thin bridge between the two rectangular spectacles.
  m.column(0,1.229,-.086,.098,.193,bronze,12,.091)
  casting(m,[
    [1.296,0,-.016,.041,.072],[1.326,0,-.041,.078,.105],[1.361,0,-.061,.096,.121],
    [1.417,0,-.073,.109,.135],[1.452,0,-.083,.114,.134],[1.492,0,-.083,.111,.15],
    [1.543,0,-.088,.106,.145],[1.584,0,-.103,.085,.111],[1.611,0,-.113,.043,.056],
  ],edge,18,.636)
  m.ellipsoid(0,1.516,-.139,.113,.111,.129,iron,14,7)
  for(const s of sides){
    const f=(x:number,y:number,z:number):V3=>[s*x,y,z]
    m.ellipsoid(.112*s,1.422,-.096,.019,.041,.026,bronze,8,5)
    m.ellipsoid(.121*s,1.424,-.083,.009,.021,.013,shadow,7,4)
    m.ellipsoid(.051*s,1.447,.049,.034,.009,.006,shadow,8,4)
    line(m,[f(.02,1.474,.062),f(.053,1.479,.062),f(.083,1.468,.051)],.006,iron)
    line(m,[f(.02,1.386,.072),f(.039,1.371,.059),f(.048,1.343,.052)],.004,bronze)
    line(m,[f(.016,1.442,.076),f(.021,1.467,.078),f(.079,1.465,.072),f(.091,1.451,.066),
      f(.083,1.427,.068),f(.07,1.42,.069),f(.035,1.42,.078),f(.016,1.442,.076)],.0038,0x3a393c)
    line(m,[f(.087,1.458,.07),f(.104,1.46,.018),f(.119,1.463,-.094)],.0045,shadow)
    line(m,[f(.021,1.461,.078),[0,1.465,.082]],.005,iron)
    for(let i=0;i<4;i++)line(m,[f(.108,1.477+i*.013,-.075),f(.092,1.529+i*.01,-.052),
      f(.056,1.566+i*.012,.008),f(.001,1.563+i*.013,.019-i*.012)],.009,edge)
  }
  m.ellipsoid(0,1.42,.065,.016,.042,.023,edge,9,5)
  m.ellipsoid(0,1.402,.076,.022,.014,.015,bronze,8,5)
  line(m,[[-.034,1.371,.062],[-.009,1.374,.066],[0,1.373,.066],[.01,1.374,.066],[.036,1.371,.061]],.0034,shadow)
  m.ellipsoid(0,1.361,.057,.026,.009,.01,edge,8,4)
}

export function memorial(m:Model){
  // All four bevels end above the low upright granite course. Three
  // lines of gold lettering share the slope of the front bevel.
  const color=0xb47772
  m.box(0,-.038,0,2.498,.218,2.158,0x9a685d,Skin.granite)
  m.box(0,.178,0,2.526,.046,2.183,color,Skin.granite)
  const top=.561,rise=top-.224,d=.356
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>{
      m.quad([-1.25,.224,1.079],[1.25,.224,1.079],[.938,top,.723],[-.938,top,.723],color,Skin.granite)
    })
    m.at(0,0,0,s*Math.PI/2,()=>{
      m.quad([-1.079,.224,1.25],[1.079,.224,1.25],[.723,top,.938],[-.723,top,.938],0xa56d62,Skin.granite)
    })
  }
  m.slab(0,top,0,1.876,1.446,0xc78c7e,Skin.granite)
  const len=Math.hypot(rise,d)
  function inscription(t:number,w:number,h:number,words:string){
    m.label(0,.236+rise*t,1.089-d*t,w,h,words,'#f5d49d','transparent',[[1,0,0],[0,rise/len,-d/len]])
  }
  inscription(.701,.589,.144,'韩 德 培')
  inscription(.475,.417,.089,'Han Depei')
  inscription(.296,.414,.078,'（1911－2009）')
  m.detail(()=>m.at(0,top,-.13,0,()=>{
    chair(m)
    for(const s of sides)shoesAndTrousers(m,s)
    suit(m)
    m.at(0,0,0,-.099,()=>portrait(m))
  }))
}
