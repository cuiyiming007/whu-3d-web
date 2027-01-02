import { facade, line, sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { coolingUnits } from './campusFittings.ts'
import type { V3 } from './math.ts'

const steel=0x37575b,edge=0x416763,batten=0x38615e
export const deck=19.968

/** Four squares surround the raised light. Viewed from the atrium, the
 * cross braces inside those squares form the large central diamond. */
function atrium(m:Model) {
  const a=3.906,b=2*a,h=.31,foot=.678,sill=1.649,peak=2.41
  const bar=0x54585a,frame=0x747975
  m.box(0,h-.235,0,2*b,.201,2*b,0x5d686c)
  m.box(0,foot-.065,0,a*2,sill-foot+.055,a*2,0x345065,Skin.glass)
  for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
    // One side of the sloping apron, the corner and its two return rafters.
    const l:V3=[-a,h,b],r:V3=[a,h,b],p:V3=[0,h,b],q:V3=[0,foot,a]
    const u:V3=[-a,foot,a],v:V3=[a,foot,a],c:V3=[b,h,b],t:V3=[b,h,a]
    m.tri(l,p,u,0x8e9da4)
    m.tri(p,q,u,0x6f8894)
    m.tri(p,r,v,0x8ba4af)
    m.tri(p,v,q,0x8699a1)
    m.tri(r,c,v,0x60808f)
    m.tri(c,t,v,0x597a86)
    for(const x of [p,v,c])m.beam(r,x,.057,bar,4)
    m.beam(p,l,.067,bar,4)
    m.beam(p,u,.057,frame,4)
    m.beam(p,v,.053,frame,4)
    m.beam(p,q,.052,frame,4)
    m.beam(v,c,.071,frame,4)
    const lip:V3=[0,sill,a],left:V3=[-a,sill,a],right:V3=[a,sill,a],high:V3=[0,peak,0]
    const tint=[0x617a90,0x7793ab,0x9faeb1,0x839bad][i]
    m.tri(left,lip,high,tint)
    m.tri(lip,right,high,tint)
    m.beam(left,high,.067,bar,4)
    m.beam(lip,high,.054,bar,4)
    for(const s of sides)m.beam(lip,[s*a/2,(sill+peak)/2,a/2],.054,bar,4)
    m.box(0,foot-.078,a,2*a+.081,.113,.149,frame)
    m.box(0,sill-.142,a,2*a+.104,.169,.194,bar)
    m.wall(0,foot+.013,a+.022,a*2,sill-foot-.089,tint,Skin.curtain,6,1)
    line(7,a*2,x=>m.box(x,foot,a+.061,.082,sill-foot,.103,bar))
    m.detail(()=>{
      for(const s of sides)m.beam([s*2.531,sill-.096,a+.136],[0,foot+.042,a+.136],.074,bar,4)
    })
  })
}

const gallery=4.827,low=4.439,top=8.763
const center=-18.816,depth=36.563

function roofSlope(m:Model,half:number,solar:boolean) {
  // The outer steel ring and the slatted plane are separate. The two
  // flights of short members near each end mark the open corners.
  const run=8.962,rise=top-low,span=half-1.846,step=7.809
  const at=(u:number,t:number,dy=0):V3=>[u,low+rise*t+dy,-run*t]
  m.box(0,low-.242,0,2*half,.226,.211,edge)
  m.box(0,top-.316,-run,2*(span-step)+.283,.314,.269,edge)
  for(const s of sides){
    m.beam(at(s*span,0,-.097),at(s*(span-step),1,-.096),.126,steel,4)
    for(let i=0;i<4;i++){
      const t=i/4,a=half-step*t,b=a-step/4
      m.beam(at(a*s,t,-.217),at(b*s,t,-.217),.107,steel,4)
      m.beam(at(b*s,t,-.217),at(b*s,t+.25,-.217),.116,edge,4)
    }
  }
  const reach=span-step
  line(4,reach*2,(x,i)=>{
    m.beam(at(x,0,-.189),at(x,1,-.189),.153,steel,4)
    m.box(x,gallery,-run,.27,top-gallery-.18,.277,steel)
    m.box(x,3.415,-run*.49,.249,rise*.712,.264,steel)
    m.beam([x,3.526,-run*.49],at(x,0,-.244),.142,steel,4)
    if(i===0||i===3)m.box(x,3.571,-run*.34,.212,1.776,.233,steel)
  })
  // The underside has its own, steeper rake. From the square one
  // sees daylight between the fins and the terrace through this row.
  const wall=-3.273
  m.box(0,3.562,wall,span*2-.865,.213,.226,steel)
  m.box(0,3.978,-1.464,span*2-.449,.129,.164,steel)
  line(7,2*reach+6.664,x=>m.beam([x,3.659,wall],[x,4.207,-.061],.114,steel,4))
  for(let i=0;i<=6;i++){
    const t=i/6,a=t>.74?reach:span-step*t
    m.beam(at(-a,t,-.134),at(a,t,-.134),.111,edge,4)
  }
  // Use actual apertures between blades, including on the two short hips.
  const count=Math.round(span/.197)
  line(count*2+1,span*2,(x,j)=>{
    const t=Math.min(Math.abs(x)>reach?.74:1,(span+.043-Math.abs(x))/step)
    if(t<.008)return
    const w=.043
    m.quad(at(x-w,0),at(x+w,0),at(x+w,t),at(x-w,t),j%3===0?0x335654:batten)
    if(Math.abs(x)<span-.79&&j%2===0) {
      const a:V3=[x,low-.163,-.073],b:V3=[x,3.583,wall]
      m.beam(a,b,.046,steel,4)
    }
    m.detail(()=>{
      m.quad(at(x-w,t,-.235),at(x+w,t,-.235),at(x+w,0,-.235),at(x-w,0,-.235),0x273e3e)
      for(const s of sides)m.quad(at(x+w*s,0,-.235),at(x+w*s,0),at(x+w*s,t),at(x+w*s,t,-.235),0x243b3b)
      m.quad(at(x-w,0,-.235),at(x+w,0,-.235),at(x+w,0),at(x-w,0),edge)
    })
  })
  if(solar)line(15,17.627,x=>{
    for(let j=0;j<4;j++){
      const a=.181+.158*j,b=a+.147
      m.quad(at(x-.394,a,.049),at(x+.394,a,.049),at(x+.394,b,.049),at(x-.394,b,.049),
        0x433b4b,Skin.metal,2,4)
    }
  })
  else line(15,21.83,x=>m.beam(at(x,.175,.091),at(x,.811,.091),.076,0x62847b,4))
}

function galleryRoof(m:Model){
  const w=33.461,d=34.217
  facade(m,w,d,(length,i)=>{
    const n=Math.round(length/1.697)
    m.wall(0,.078,0,length,gallery-.244,0x4f6262,Skin.curtain,n,2)
    m.box(0,.012,-.128,length,.269,.272,0xb2ac9f)
    m.box(0,2.731,-.106,length,1.989,.344,0xaba79a,Skin.panel)
    m.box(0,2.635,.048,length,.213,.296,0x324543)
    m.box(0,gallery-.234,-.285,length+.362,.232,.898,steel)
    line(1+Math.round(length/6.381),length-.072,x=>
      m.box(x,0,.043,.338,gallery,.363,0xc1bdab,Skin.panel))
    if(i===0){
      m.wall(0,.058,.189,4.218,3.294,0x243337,Skin.curtain,4,2)
      for(const s of sides){
        m.wall(s*1.051,.204,.308,1.743,2.521,0x364742,Skin.curtain,2,2)
        m.box(s*.974,-.024,1.119,.936,.838,.734,0x987256,Skin.panel)
        m.ellipsoid(s*.974,.972,1.119,.489,.442,.343,0x547438,8,4,false,Skin.foliage)
      }
    }
    m.detail(()=>line(n,length-1.641,x=>m.box(x,.281,.061,.095,gallery-.614,.111,steel)))
  })
  m.slab(0,gallery,0,w+.057,d+.034,0x99988f,Skin.paving)
  for(const s of sides)for(const x of [8.377,14.487]){
    m.slab(s*x,gallery+.014,0,.476,d-.082,0xc4bdb2)
    m.slab(0,gallery+.018,s*x,w-.097,.376,0xc4bdb2)
  }
  m.at(-.516,gallery,.621,0,()=>atrium(m))
  m.at(-10.891,gallery+.026,-.783,Math.PI/2,()=>coolingUnits(m,6))
  m.at(1.216,gallery+.073,-8.917,0,()=>{
    m.box(0,.027,0,3.659,2.371,2.22,0xaaa899,Skin.panel)
    m.detail(()=>{
      for(const x of [-1.2,0,1.2])for(const y of [.593,1.781])
        m.ellipsoid(x,y,1.122,.529,.53,.124,0xbcbdb2,7,4)
    })
  })
}

export function literatureRoof(m:Model) {
  m.at(center,deck,depth,0,()=>{
    m.slab(.661,.002,0,40.073,42.921,0xacaea5,Skin.paving)
    galleryRoof(m)
    for(let i=0;i<4;i++)m.at(0,0,0,Math.PI*.5*i,()=>{
      const w=i%2?21.451:20.011,d=i%2?20.011:21.451
      const parapet=d+.673*Math.sin(Math.PI*.5*i)
      m.box(.673*Math.cos(Math.PI*.5*i),-.112,parapet-.157,w*2,1.216,.327,0xd1cbbc,Skin.panel)
      m.box(.673*Math.cos(Math.PI*.5*i),1.084,parapet-.179,w*2,.076,.399,0xe5dfd4)
      m.at(0,0,d-.321,0,()=>roofSlope(m,w-.321,i===0))
    })
    // Tie the four top chords together across the light well.
    for(const s of sides){
      m.box(0,top-.376,12.162*s,21.74,.368,.292,steel)
      m.box(10.73*s,top-.391,0,.315,.381,24.556,steel)
    }
  })
}
