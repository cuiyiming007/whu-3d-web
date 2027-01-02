import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { letter } from './campusLettering.ts'
import { tileApron } from './campusEaves.ts'
import { columnX, columnZ, portal } from './meiDiningPlan.ts'

const plaster=0xe1ddd2,light=0xf7f5eb,shadow=0xb2ac9d,edge=0xc7c4ba,dark=0x292e2b
const plum=[
  [[0,56,5,45,13,39,23,34,31,36,39,29,43,20,46,3,49,0,54,1,56,6,53,22,
    56,27,63,18,69,6,77,4,90,9,94,13,89,16,75,15,70,18,55,48,48,69,48,84,42,84,38,78,30,82,23,80,24,73,35,59,
    38,46,35,44,22,51,8,62,3,62]],
  [[62,41,76,38,80,34,90,33,95,38,96,50,105,52,109,56,106,59,95,59,90,70,81,76,67,75,57,71,54,62,50,59,52,55,60,48,65,46],
    [67,43,64,51,72,50,73,44],[80,41,79,49,87,50,86,40],[63,61,66,65,72,64,70,59],[74,60,78,65,83,62,84,57]],
]
const garden=[
  [[0,31,4,33,11,44,10,56,15,64,25,71,39,76,55,75,58,79,50,82,37,83,21,78,10,70,4,60,1,47]],
  [[15,7,26,4,40,0,56,0,67,5,72,14,76,27,77,48,58,44,67,41,69,29,67,18,62,8,56,6,34,6,28,7]],
  [[27,3,34,4,30,17,42,11,44,15,41,19,29,26,29,32,38,29,43,31,47,35,33,42,44,39,
    51,41,48,46,35,51,32,56,41,61,47,73,41,72,32,67,26,58,21,61,16,57,20,51,26,50,31,46,
    24,47,23,44,33,37,26,38,23,34,23,29,17,28,18,25,24,24,25,9]],
  [[39,56,44,49,54,52,59,57,55,59,46,56,39,63]],
]

function ornament(m:Model) {
  m.box(0,.288,-.251,2.474,4.782,.504,plaster,Skin.render)
  m.box(-.048,0,-.251,.843,.288,.493,plaster,Skin.render)
  m.box(.879,0,-.251,.715,.288,.493,plaster,Skin.render)
  m.box(0,5.047,-.217,2.55,.061,.636,edge,Skin.ashlar)
  m.box(0,.276,-.423,2.46,.037,.831,edge)
  m.detail(()=>{
    for(const [strokes,w,h,x,y,scale] of [[plum,109,84,-.079,3.866,.01137],[garden,77,83,.048,2.092,.01221]] as const){
      m.at(x,y,.004,0,()=>{
        letter(m,strokes,.014,-.026,w,h,scale,.011,shadow)
        letter(m,strokes,0,0,w,h,scale,.043,light)
      })
    }
    for(const s of sides)for(const k of sides){
      const x=s*.935,y=k<0?.841:4.696
      // Square fret with an extended hairline on the two outer returns.
      for(const [u,v,w,h] of [[.173,-.013,.025,.403],[.046,.168,.271,.024],[-.015,-.041,.316,.024],
        [-.016,-.067,.025,.28],[-.013,-.193,.31,.025],[-.183,.003,.024,.414],[.09,.02,.024,.158],
        [.05,.066,.103,.026],[-.347,.13,.33,.025],[.087,-.357,.025,.328]]){
        m.wall(x+u*s+.009,y+v*k-.018,.008,w,h,shadow)
        m.box(x+u*s,y+v*k,.006,w,h,.021,light)
      }
    }
  })
  m.box(.541,2.961,0,.161,.176,.026,0xaf2630)
  m.box(-.788,1.304,0,.163,.153,.025,0xa2272c)
  m.label(-.791,1.894,.037,.231,.991,'農\n曆\n丁\n酉\n年','#aba496','transparent')
}

// The square capital has two separate stepped members. Four small
// trapezoids form the bevel above the plinth and the neck underneath.
function porchColumn(m:Model,x:number){
  m.at(x,0,columnZ,0,()=>{
    for(const [y,h,d,col] of [[0,.319,.844,edge],[.318,.064,.879,plaster],[.446,.093,.667,shadow],
      [.603,.176,.791,edge],[.835,1.312,.624,plaster],[2.147,.083,.822,light],[2.23,.421,.563,edge],
      [2.652,.097,.757,light],[2.742,.076,.842,edge],[2.817,.136,.947,plaster]]){
      m.box(0,y,0,d,h,d,col,Skin.render,.887)
    }
    const bevel=(lo:number,y:number,hi:number,Y:number)=>{
      const corner=(j:number,r:number,h:number):V3=>[j%4===0||j%4===3?-r:r,h,j%4<2?r:-r]
      for(let j=0;j<4;j++)m.quad(corner(j,lo,y),corner(j+1,lo,y),corner(j+1,hi,Y),corner(j,hi,Y),plaster,Skin.render)
    }
    bevel(.439,.381,.333,.446)
    bevel(.333,.539,.395,.603)
    bevel(.395,.777,.312,.835)
    m.detail(()=>{
      for(let j=0;j<4;j++)m.at(0,0,0,j*Math.PI/2,()=>{
        for(const side of sides)m.box(side*.196,2.232,.291,.166,.419,.076,plaster,Skin.render)
      })
    })
  })
}

function upperWindows(m:Model){
  // The upper lights sit to the left of the door centreline. Their
  // lintels and the shadow beneath the thin cornice are continuous.
  m.box(.117,5.953,-.603,7.592,.605,1.312,plaster,Skin.render)
  m.wall(.499,5.746,.098,6.422,.571,0x364144,Skin.glass,8,1)
  for(const [y,h,d] of [[5.311,.078,.221],[5.407,.071,.319],[5.579,.131,.438],[6.326,.09,.777]]){
    m.box(.038,y,d*.481,7.394,h,d,light,Skin.render)
  }
  for(const s of sides)m.box(s*1.389-.119,5.735,.132,.141,.644,.153,edge)
  m.box(.131,6.421,.181,7.887,.185,2.211,plaster,Skin.render)
  m.box(.131,6.573,1.276,7.91,.073,.092,edge,Skin.granite)
  m.box(-3.129,4.058,.269,.617,2.378,.551,plaster,Skin.render)
  for(const [h,r] of [[4.327,.724],[5.286,.739],[5.545,.882]])m.box(-3.129,h,.316,r,.091,r,light)
  line(4,3.034,x=>{
    m.at(x-.432,4.025,.104,0,()=>{
      m.wall(0,0,0,.657,1.083,0x3c494d,Skin.glass)
      m.detail(()=>{
        for(const q of sides){
          m.box(q*.361,-.038,0,.061,1.189,.145,plaster,Skin.render)
          m.box(0,q<0?-.071:1.084,.015,.793,.076,.167,light,Skin.render)
        }
        for(const u of [-.211,0,.211])m.wall(u,0,.012,.027,1.082,plaster)
        for(const y of [.169,.323,.679,.941])m.wall(0,y,.013,.657,.027,light)
        for(const q of sides){
          m.wall(q*.172,.511,.015,.026,.204,light)
          m.wall(q*.126,.507,.016,.118,.027,light)
        }
      })
    })
  })
  m.detail(()=>{
    line(6,6.34,u=>m.box(u+.492,5.757,.113,.043,.535,.064,plaster))
    for(const s of sides){
      m.box(s*2.722-.384,4.032,.112,.977,1.238,.152,plaster,Skin.render)
      for(let j=0;j<2;j++)m.at(s*2.716-.589+j*.415,4.972,.212,0,()=>{
        for(const [a,b,w,h] of [[0,.146,.414,.035],[.176,0,.032,.298],[.034,-.131,.297,.031],[-.105,-.015,.028,.247],[.024,.076,.257,.03],[.134,.046,.03,.089],[.07,.017,.126,.028]]){
          m.box(a,b,0,w,h,.059,light,Skin.render)
        }
      })
    }
  })
}

export function diningDoor(m:Model){
  m.at(portal.x,0,portal.z,portal.yaw,()=>{
    m.box(0,.172,.081,4.828,.126,.763,0xc4beb1,Skin.paving)
    m.at(.223,0,0,0,()=>{
      m.box(0,.298,.025,4.991,2.641,.096,dark)
      m.wall(0,.338,.086,4.853,2.418,0x49504b,Skin.glass,6,1)
      m.box(0,2.244,.137,3.332,.566,.125,0x232622)
      m.label(0,2.53,.216,3.076,.448,'梅 园   学 生 食 堂','#f2eed9','transparent')
      m.detail(()=>{
        for(const s of sides){
          m.box(s*1.629,.317,.108,.063,1.923,.067,dark,Skin.metal)
          for(const j of [-1,1])m.box(s*.802+j*.071,.905,.161,.024,.611,.053,light,Skin.metal)
          m.wall(s*1.198,1.242,.146,2.381,.053,0x73916a)
        }
        line(5,3.236,x=>m.box(x,.313,.11,.049,1.93,.057,0x4b4642,Skin.metal))
        m.box(1.391,2.366,.204,.087,.091,.021,0x953b27)
      })
    })
    for(const s of sides){
      porchColumn(m,s*columnX)
      m.box(s*2.938,.108,.069,.412,2.851,.197,plaster,Skin.render)
    }
    // The blue tiled apron projects further than the front of the sign.
    m.box(-.073,2.938,1.071,7.813,.129,2.391,plaster,Skin.render)
    m.at(-.073,3.209,2.237,0,()=>tileApron(m,7.769,2.232,.825,0x5f8aa8,plaster,.887,.904))
    m.column(0,2.866,1.144,.236,.076,edge,12)
    m.column(0,2.85,1.144,.209,.021,light,12)
    m.at(4.816,0,1.513,0,()=>ornament(m))
    upperWindows(m)
  })
}
