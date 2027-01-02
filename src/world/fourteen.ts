import { Model, Skin } from './mesh.ts'
import { facade, sides } from './details.ts'
import { verandaRoof } from './villaHip.ts'
import { sashHood } from './villaHoods.ts'
import { badge } from './villaMasonry.ts'
import { panelLeaf, plinth, windowBays, type Bay } from './villaBays.ts'
import { singleArcade } from './verandas.ts'
import * as plan from './fourteenPlan.ts'
import { half, front, projection, depth, span, cx, sill, plinthTop, first, second, belt, high } from './fourteenPlan.ts'
import { grounds14 } from './fourteenGround.ts'

const brick=0x858788,trim=0xebe9e2,red=0x99262a,tile=0x98513b,roof=9.107
const upperLeft=-1.34,right=1.732,narrow=.658,wide=1.183,offset=.236
const small=1.441,tall=1.654,entry=1.121,head=2.219

function openings(side:number){
  const bays:Bay[]=[]
  const window=(x:number,y:number,w=wide,h=tall,lights=2)=>bays.push({x,y,w,h,
    lights,transom:true,bars:2,paint:red,sill:y>belt})
  const door=(x:number,y:number)=>bays.push({x,y,w:entry,h:head,lights:0})
  if(!side){
    bays.push({x:-2.193,y:1.044,w:.873,h:1.221,bars:2,paint:red})
    for(const y of [belt,high])window(-2.198,y)
    for(const y of [sill,first,second])door(cx,y)
  }else if(side===3){
    window(-2.986,belt+offset,.793,small)
    window(upperLeft,high+offset,narrow,small,1)
    window(right,belt)
    window(right,high)
    bays.push({x:right,y:1.106,w:.748,h:1.091,bars:2,paint:red})
  }else if(side===1){
    for(const x of [-1.82,2.161]){
      window(x,belt)
      window(x,high)
    }
    bays.push({x:-1.82,y:1.086,w:.824,h:1.123,paint:red})
  }else{
    door(3.373,first)
    window(-2.127,belt)
    window(-2.127,high)
    window(2.743,high,narrow,small,1)
  }
  return bays
}

// The line across the glass in the oblique view is the fixed transom
// seen through it. The three moving leaves are glazed in a single piece.
function casements(m:Model,x:number,y:number,w:number,h:number,pair:boolean){
  const a=(w-.119)/(pair?2:1),height=h-.472,edge=(w-.119)/2
  const enamel=0xac192b
  m.detail(()=>{
    if(!pair)m.box(x,y+.53,-.161,w-.115,.022,.031,red)
    m.box(x,y+h-.469,-.103,w-.023,.068,.149,enamel)
    for(const s of sides)m.box(x+s*(w-.059)/2,y+.005,-.099,.052,h-.02,.149,red)
  })
  for(const s of pair?sides:[-1]){
    const angle=pair?(s<0?1.257:1.451):1.164
    m.at(x+s*edge,y+.017,-.016,s*angle,()=>{
      const u=-s*a/2
      for(const v of [0,height-.06])m.box(u,v,0,a,.06,.057,enamel)
      for(const k of sides)m.box(u+k*(a-.052)/2,.045,0,.052,height-.091,.052,enamel)
      m.detail(()=>{
        const end=-s*(a-.032)
        for(const k of sides){
          const x=u+k*(a-.117)/2
          m.box(x,.058,0,.013,height-.116,.038,0x642127)
        }
        m.box(end,height*.414,s*.043,.028,.129,.047,0x392b26)
        m.box(end,height*.429,s*.067,.019,.101,.022,0xa19586)
        m.wall(u,.058,.011,a-.104,height-.116,0x738985,Skin.glass,1,1,.61)
        m.at(0,0,-.009,Math.PI,()=>m.wall(-u,.058,0,a-.104,height-.116,0x697572,Skin.glass,1,1,.69))
      })
    })
  }
}

const edge=.661,eave=9.184,pitch=.549

// The white apron and the side flashings must follow the hip rather
// than forming a horizontal ledge above it. The western flue is single.
function chimney(m:Model,east:boolean){
  const w=east?.853:.552,d=.536,cap=east?11.486:11.173
  const foot=eave+pitch*(edge+.267)
  m.box(0,9.107,0,w,cap-9.107,d,0x948d85,Skin.bond)
  m.box(0,cap-.089,0,w+.055,.098,d+.066,0xb1a595,Skin.ashlar)
  m.box(0,cap,0,w+.179,.128,d+.171,0xe0dac9,Skin.ashlar)
  for(const u of east?[-.194,.194]:[0]){
    m.column(u,cap+.117,0,.096,.471,0xe3dfd3,10)
    m.column(u,cap+.582,0,.083,.012,0x5a4f47,10)
  }
  const grey=0xc9c0b1
  m.detail(()=>{
    const a=w/2+.081,b=d/2+.116,f=foot-pitch*b,g=foot+pitch*b
    m.quad([-a,f+.046,b],[a,f+.046,b],[a,g+.046,-b],[-a,g+.046,-b],grey,Skin.metal)
    m.box(0,f-.013,b,2*a,.064,.012,grey)
    m.box(0,foot-pitch*d/2,.271,w+.024,.137,.043,0xdcd5c8,Skin.render)
    for(const s of sides){
      const u=s*(w/2+.013),v=foot-pitch*d/2,t=foot+pitch*d/2
      m.quad([s*a,f-.01,b],[s*a,f+.046,b],[s*a,g+.046,-b],[s*a,g-.01,-b],grey)
      m.quad([u,v,.268],[u,v+.137,.268],[u,t+.137,-.268],[u,t,-.268],grey,Skin.render)
    }
  })
}

function west(m:Model){
  badge(m,upperLeft,6.368,.009,14)
  casements(m,upperLeft,high+offset,narrow,small,false)
  casements(m,right,high,wide,tall,true)
  plinth(m,-depth/2,-.344,3.38,.669)
  plinth(m,-.344,depth/2,plinthTop)
  m.at(-.366,0,-.267,0,()=>chimney(m,false))
}

export function fourteenth(m:Model){
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-3.732,0,2*half,3.552,depth,brick,Skin.bond)
    facade(m,2*half,depth,(w,side)=>{
      const bays=openings(side)
      windowBays(m,-w/2,w/2,roof,brick,bays)
      for(const p of bays)if(p.lights===0){
        panelLeaf(m,p.x,p.y,p.w,p.h,0x722426)
        for(const s of sides)m.box(p.x+s*(entry-.071)/2,p.y,-.024,.097,head,.073,trim)
        m.box(p.x,p.y+head-.066,-.022,entry+.023,.088,.074,trim)
      }
      const stripe=(l:number,r:number)=>m.box((l+r)/2,belt-.139,.036,r-l+.081,.139,.137,trim)
      if(side===3)west(m)
      else if(side===2)plinth(m,-half,2.808,3.38,.669)
      else if(!side){
        plinth(m,-half,cx-entry/2,plinthTop)
        plinth(m,cx+entry/2,half,plinthTop)
      }else plinth(m,-w/2,w/2,plinthTop)
      stripe(-w/2,!side?half-span:side===2?2.777:w/2)
      if(side===2)stripe(3.957,half)
    })
    m.at(half-.267,0,-.386,Math.PI/2,()=>chimney(m,true))
  })
  m.at(cx,0,front,0,()=>singleArcade(m,plan,brick,trim,roof))
  verandaRoof(m,plan,brick,tile,{base:roof+.217,eave,peak:10.654,edge,rake:.346,overhang:.304,pitch})
  // Single rounded light to the west of the gable on the scale model.
  m.at(-2.128,eave+pitch*1.147,plan.wall+edge-1.147,0,()=>sashHood(m,1.186,.613,pitch,red))
  grounds14(m,brick,tile)
}
