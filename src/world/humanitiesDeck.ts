import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { clockTop } from './humanitiesPlan.ts'

const rail=0x999f99,iron=0x646f6d,cap=0x233732
const deck=clockTop-.976
const slate=0x23423f

// Hip lengths differ on the end and side elevations. The short dark
// upstand is almost a metre high and partially screens the equipment.
export function clockRoof(m:Model){
  const w=12.161,d=14.876,a=6.042,b=9.436,rise=2.132
  const y=deck-rise
  m.at(0,y,0,0,()=>facade(m,w,d,(span,i)=>{
    const x=span/2,v=(i%2?b:a)/2
    const run=((i%2?w:d)-(i%2?a:b))/2+(i===0?.23:i===2?-.23:0)
    const shift=i===1?.23:i===3?-.23:0,l=shift-v,r=shift+v
    m.quad([-x,0,0],[x,0,0],[r,rise,-run],[l,rise,-run],slate,Skin.standingSeam,span,run,.822)
    m.box(0,-.156,-.159,span+.026,.16,.359,cap)
    m.beam([-x,.012,.01],[l,rise+.011,-run],.061,0x35514b,5)
    m.detail(()=>{
      const n=Math.round(span/.221)
      line(n,span-.178,(u,k)=>{
        const t=u<l?(x+u)/(x+l):u>r?(x-u)/(x-r):1
        m.beam([u,.011,0],[u,rise*t+.014,-run*t],.024,0x3e5c55,4)
        if(t===1&&(k+2)%6===0)m.box(u,rise-.016,-run,.073,.137,.122,0xb4aca0)
      })
    })
  }))
  m.at(0,deck,-.23,0,()=>{
    m.slab(0,.008,0,a+.094,b+.093,0x525852,Skin.membrane)
    facade(m,a,b,span=>{
      m.box(0,-.043,0,span+.13,.988,.167,cap,Skin.panel)
      m.box(0,.921,0,span+.206,.098,.251,0x1b2c27)
      m.detail(()=>{
        const n=Math.round(span/.222)
        line(n,span-.144,x=>m.box(x,.017,.097,.028,.933,.056,0x324640))
        line(5,span-.329,x=>m.column(x,.944,.039,.019,.381,rail,5))
        m.beam([-span/2,1.284,.024],[span/2,1.284,.024],.018,rail,5)
      })
    })
  })
  m.detail(()=>m.at(0,deck,0,0,()=>{
    // In the 2019 aerial the four white cabinets sit at two different
    // heights. The two shorter housings each have two blue circular grilles.
    for(const [x,z,h] of [[.51,-3.983,2.821],[-2.41,-2.46,2.943],[2.401,3.614,2.836],[-2.374,2.949,2.83]]){
      m.at(x,0,z,0,()=>cabinet(m,h,z>0?.751:.231))
    }
    for(const s of sides)m.at(s>0?2.25:-2.46,0,s>0?-4.03:-3.657,s>0?Math.PI:-Math.PI/2,()=>grilles(m))
    m.at(-1.013,0,-3.52,0,()=>mast(m))
    for(const s of sides){
      m.beam([2.537*s,.794,3.124],[.696*s,.206,1.788],.046,iron,5)
      m.beam([.696*s,.206,1.788],[.785*s,.183,-2.161],.051,iron,5)
      m.beam([2.788*s,1.024,2.983],[4.467*s,-.992,4.102],.018,rail,5)
    }
  }))
}

function cabinet(m:Model,h:number,y:number){
  for(const s of sides){
    for(const j of sides)m.box(s*.412,0,.398*j,.055,y,.055,iron)
    m.beam([s*.412,.037,-.392],[s*.412,y,.392],.024,iron,4)
  }
  m.box(0,y,0,.908,h-y-.074,.874,0xdadbd7,Skin.render,.802)
  m.box(0,h-.086,0,1.035,.091,.998,0xe3e4e0)
  m.wall(.049,y+.011,.441,.021,h-y-.086,rail)
  for(const v of [.119,.53,.875])m.box(-.395,y+v*(h-y),.442,.061,.041,.058,iron)
  m.box(-.462,y+.062,-.037,.023,h-y-.193,.025,rail)
}
function grilles(m:Model){
  m.box(0,.043,0,1.11,2.146,.789,0xe7dfc7,Skin.render)
  m.box(0,2.162,0,1.216,.135,.938,0xe1dfd7)
  m.box(.474,.107,0,.166,2.052,.831,0xc49c59)
  for(const y of [.729,1.618]){
    m.wall(-.082,y-.396,.403,.767,.795,0x94b8c2,Skin.louver)
    m.ellipsoid(-.074,y,.418,.347,.346,.017,0x186386,14,6,false,Skin.grille)
    m.ellipsoid(-.074,y,.435,.074,.077,.015,0x27556a,8,4)
    for(let j=0;j<4;j++){
      const x=Math.sin(j*Math.PI/4)*.34,t=Math.cos(j*Math.PI/4)*.34
      m.beam([-.074-x,y-t,.443],[-.074+x,y+t,.443],.011,0x477d95,4)
    }
  }
}
function mast(m:Model){
  m.box(0,.027,0,1.068,.273,.918,0x797876,Skin.granite)
  facade(m,.564,.564,()=>{
    m.box(-.282,.25,0,.049,4.964,.05,rail)
    for(let j=0;j<9;j++){
      const y=.27+.548*j
      m.box(0,y,0,.564,.039,.047,rail)
      m.beam([-.282,y,.001],[.282,y+.549,.001],.021,iron,4)
      m.beam([.282,y,.001],[-.282,y+.549,.001],.021,iron,4)
    }
  })
  m.box(0,5.146,0,.63,.077,.639,rail)
  m.column(0,5.217,0,.073,.567,iron,6)
  m.column(0,5.745,0,.051,1.004,rail,5,.023)
  m.box(0,5.703,0,.274,.081,.238,rail)
  m.box(0,3.293,0,1.432,.092,1.513,0x696a64,Skin.grille)
  m.at(0,3.389,0,0,()=>facade(m,1.421,1.51,w=>{
    line(3,w,x=>m.column(x,-.018,0,.019,.778,rail,4))
    for(const y of [.368,.713])m.beam([-w/2,y,0],[w/2,y,0],.018,rail,5)
  }))
}
