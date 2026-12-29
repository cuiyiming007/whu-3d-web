import { Vector3 } from 'three'
import { Model, Skin } from './mesh.ts'
import { MUSEUM, museumBase, museumSteps, museumRun, museumHalf, museumApron, museumLevel as court,
  museumEntry, museumSign, museumRails } from './sites.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { bench, visitor } from './grounds.ts'

const silver=0xcccac4, ash=0xa4a097, mullion=0x35494a
const mix=(a:V3,b:V3,t:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
const span=(a:V3,b:V3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const xz=([x,,z]:V3):V2=>[x,z]
const atHeight=([x,,z]:V3,h:number):V3=>[x,h,z]

// Roof outline follows the mapped footprint, starting at the glazed end.
// The lower edge slopes all the way down to the plaza on BOTH flanks.
const rim:V3[]=[[-9,24.35,4.8],[12.4,25.35,-4.6],[24.8,24.3,-53.5],[32.1,18.65,-59.5],
  [36.5,17.65,-73.4],[3.4,27.7,-93.9],[-12.4,28,-81.7],[-21.7,24.9,-63.9]]
const foot=museumBase.map(([x,z]):V3=>[x,court,z])
const shell:V3[]=[[-10.95,13.22,-.81],[8.91,13.57,-9.26],...foot.slice(4,10)]
const soffit:V3[]=[[-9.23,8.76,-25.8],[5.38,9.03,-20.1],[10.43,8.72,-25.99],[11.08,5.22,-40.9],
  ...foot.slice(4,10),[-13.07,7.22,-34.55]]

// Align the lettering to the inclined triangular face, including its roll.
// Placing it on a vertical plane would bury part of the name in the metal.
function monogram(m:Model) {
  const origin=new Vector3(...rim[1])
  const right=new Vector3(...rim[2]).sub(origin).normalize()
  const up=new Vector3(...rim[1]).sub(new Vector3(...shell[1]))
  const normal=right.clone().cross(up).normalize()
  up.crossVectors(normal,right)
  const pos=(x:number,y:number,depth=.075):V3=>origin.clone()
    .addScaledVector(right,8.04+x).addScaledVector(up,y-3.18)
    .addScaledVector(normal,depth).toArray()
  const points=[[-2.39,.847],[-1.5,-.847],[-.53,.847],[.48,-.847],[1.43,.847],[2.35,-.847]]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[a,b]=points[i]
    for(const h of [.025,.145]) {
      m.quad(pos(x-.38,y,h),pos(x+.38,y,h),pos(a+.38,b,h),pos(a-.38,b,h),h<.1?0x383028:0x534b41)
    }
    for(const s of sides)m.quad(pos(x+s*.38,y,.025),pos(a+s*.38,b,.025),
      pos(a+s*.38,b,.145),pos(x+s*.38,y,.145),0x82715d)
  }
  const axes:[V3,V3]=[right.toArray(),up.toArray()]
  m.label(...pos(0,-1.69),7.37,1.22,'Wanlin Art Museum','#392f28','transparent',axes)
  m.label(...pos(0,-2.73),6.36,.94,'万 林 艺 术 博 物 馆','#43372c','transparent',axes)
}

function cladding(m:Model) {
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length
    const a=shell[i],b=shell[j],c=rim[j],d=rim[i]
    const w=span(c,d),h=(span(a,d)+span(b,c))*.5
    if(i===0){
      m.quad(a,b,c,d,0x35636e,Skin.curtain,16,2,.69)
      // Deep, thin fins follow the backward rake of the glass.
      line(17,1,x=>{
        const p=mix(a,b,x+.5),q=mix(d,c,x+.5)
        const lift=(v:V3):V3=>[v[0]+.103,v[1]-.104,v[2]+.22]
        m.quad(p,q,lift(q),lift(p),mullion)
        m.beam(lift(p),lift(q),.046,0x9dacab,4)
      })
      m.beam(a,b,.25,0x4b4740,5)
      m.beam(a,d,.24,silver,5)
      m.beam(b,c,.24,silver,5)
      m.beam(mix(a,d,.58),mix(b,c,.58),.065,mullion,4)
    }else{
      m.quad(a,b,c,d,i%3===1?silver:0xbcbcbc,Skin.metal,w,h,.84)
      m.beam(a,b,.075,ash,5)
    }
    m.beam(d,c,.089,0xe1e0d9,4)
  }
  monogram(m)
  // A folded, continuous soffit ends at the flared lobby glazing. There is
  // daylight under the front span and no rectangular podium through the side.
  const [a,b,c,d,e,,,,,j,k]=soffit
  const skin=Skin.metal
  m.quad(shell[1],shell[0],a,b,0xb09f8e,skin,22,24,.94)
  m.tri(shell[1],b,c,0xa59888,skin)
  m.quad(shell[1],c,d,e,0xa29485,skin,16,32)
  m.quad(a,shell[0],j,k,0xb19f8a,skin,23,27)
}

function lobby(m:Model) {
  for(const i of [0,1,2,3,9,10]){
    const j=(i+1)%foot.length
    const a=foot[i],b=foot[j],d=soffit[i],c=soffit[j]
    const n=Math.max(3,Math.round(span(c,d)/1.23))
    m.quad(a,b,c,d,i===0?0x68837b:0x516b66,Skin.curtain,n,1,.68)
    for(let t=0;t<=n;t++){
      const p=mix(a,b,t/n),q=mix(d,c,t/n)
      if(span(p,q)>.12)m.beam(p,q,.067,0xb6b6a7,5)
    }
    m.beam(d,c,.133,0x686967,5)
  }
  // Inset double doors, brushed stainless jambs and the narrow red safety band.
  m.at(museumEntry.x,court,museumEntry.z,museumEntry.yaw,()=>{
    const trim=0xaead9d
    m.box(0,0,.421,6.41,3.85,1.36,0x354644)
    m.wall(0,.03,1.114,6.16,3.17,0x698989,Skin.curtain,6,1)
    m.box(0,3.19,1.17,6.38,.115,.208,trim)
    m.box(0,3.756,1.17,6.41,.105,.208,trim)
    line(7,6.22,x=>m.box(x,.012,1.171,.096,3.18,.129,trim))
    m.box(0,1.297,1.237,6.18,.061,.041,0x9c422e)
    for(const s of sides){
      for(const delta of [.95,1.13]){
        m.box(s*delta,1.09,1.334,.045,.91,.05,0xc8c3a9)
        for(const h of [1.09,1.94])m.box(s*delta,h,1.255,.041,.046,.17,0xc8c3a9)
      }
      m.label(s*1.58,3.503,1.135,1.21,.297,s===1?'入口  IN':'出口  EXIT','#2b3d39','#e5e4da')
    }
    m.slab(0,.028,2.38,6.72,2.52,0x80493d)
    m.slab(0,.039,2.19,5.67,1.72,0x9b8b73)
    m.detail(()=>m.at(-4.2,0,1.86,0,()=>bench(m,0,0,0)))
  })
}

function rail(m:Model,a:V3,b:V3) {
  const top=(p:V3):V3=>atHeight(p,p[1]+1.04)
  m.beam(top(a),top(b),.041,mullion,4)
  const n=Math.ceil(span(a,b)/1.53)
  for(let i=0;i<=n;i++) {
    const p=mix(a,b,i/n)
    m.beam(p,top(p),.035,0x687472,4)
  }
}

/** Recessed roof promenade, folded red paving, glass balustrade and cafe court.
 * The return in the middle follows the mapped outdoor seating footprint. */
function roof(m:Model){
  const lower=21.06
  const lip:V3[]=[[-6.08,23.82,-.38],[7.96,23.82,-7.62],[5.98,23.82,-28.2],
    [20.1,23.82,-48.6],[15.32,24.36,-80.3],[-7.9,24.65,-70.43],
    [-14.69,23.82,-43.96],[-12.36,23.82,-21.85]]
  const [a,b,c,d,e,f,g,h]=lip
  const skin=Skin.metal
  const [A,B,C,D,E,F,G,H]=rim
  m.quad(A,B,b,a,silver,skin,23,4.8)
  m.quad(B,C,d,b,0xc4c5c2,skin,51,5.71)
  m.tri(b,d,c,0xb4b4af,skin)
  m.tri(C,D,d,0xc3c4bf,skin)
  m.quad(D,E,e,d,0xa9adae,skin,22,27)
  m.tri(E,F,e,0xb6b8b9,skin)
  m.quad(F,G,f,e,0xc5c6c4,skin,27,9)
  m.quad(G,H,g,f,0xb6b9b8,skin,25,13)
  m.quad(H,A,a,g,0xd3d1cb,skin,65,6)
  m.tri(g,a,h,0xc3c3be,skin)
  const deck:V3[]=[a,b,c,d,e,f,g,h].map(p=>atHeight(p,lower))
  for(let i=0;i<lip.length;i++){
    const j=(i+1)%lip.length,r=lip[i],s=lip[j]
    m.quad(deck[j],deck[i],r,s,0x526966,Skin.glass,Math.round(span(r,s)/1.53),1)
    m.beam(r,s,.105,silver,5)
    if(i<3||i===7)rail(m,r,s)
    if(i===5||i===4){
      const n=Math.ceil(span(r,s)/1.3)
      for(let k=0;k<=n;k++)m.beam(mix(deck[i],deck[j],k/n),mix(r,s,k/n),.064,silver,4)
    }
  }
  m.polygon(deck.map(xz),lower,0xc4beba,Skin.paving)
  const p:V3=[3.77,lower,-46.8],q:V3=[2.5,lower,-59.94]
  m.polygon([...deck.slice(0,4),p,q,deck[6],deck[7]].map(xz),lower+.035,0xa85750,Skin.paving)
  for(const [r,s] of [[deck[3],p],[p,q],[q,deck[6]]])rail(m,r,s)
  // Two short stepped transitions on the red promenade.
  for(const [x,z,w] of [[.44,-11.32,13.76],[-5.8,-40.1,14.83]]){
    m.at(x,lower+.041,z,.344,()=>{
      for(let i=0;i<6;i++)m.box(0,0,-i*.46,w,.064*(i+1),.468,0x90403c)
      m.box(0,0,-2.76,w,.381,.49,0x9d5044)
    })
  }
  for(let i=0;i<5;i++){
    const x=-3.7+i*3.68,z=-67.84-i*1.88
    m.column(x,lower,z,.083,.7,0x6f6355,6)
    m.column(x,lower+.68,z,.68,.093,0xc59865,12)
    for(const s of sides)m.box(x+s*.96,lower,z,.54,.473,.55,0x715545)
  }
}

function forecourt(m:Model) {
  const p=museumApron
  m.polygon(p,court,0xbab5ab,Skin.paving)
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    m.quad([x,-.06,z],[u,-.06,v],[u,court,v],[x,court,z],0x776e61,Skin.stone)
  }
  // Broad stone treads with recessed lights, looking across the road to the lake.
  const {x,z,yaw}=museumSteps
  m.at(x,0,z,yaw,()=>{
    const count=19,run=museumRun/count,rise=(court-.115)/count
    for(let i=0;i<count;i++) {
      const h=court-i*rise,v=run*(i+.5)
      m.box(0,-.12,v,2*museumHalf,h+.12,run+.004,i%2?0x9f9b91:0xaaa599,Skin.stone,.8,true)
      m.box(0,h-.038,v+.5*run,2*museumHalf,.038,.072,0xd1c9b7)
      if(i%4===1)line(6,25.2,u=>m.box(u,h-.101,v+.5*run,.236,.074,.024,0xffce7e))
    }
    for(const s of sides){
      const u=(museumHalf+.334)*s
      m.box(u,0,museumRun/2,.67,court+.32,museumRun+.25,0x564e44,Skin.stone)
      m.box(u,court+.317,museumRun/2,.724,.098,museumRun+.32,0x807669)
      m.box(u,court+.345,-.48,.096,.9,1.14,mullion)
    }
  })
  for(const [i,x,z,a] of [[0,-4.18,-11.02,.68],[1,-2.92,-10.58,-1],[2,15.71,-19.5,1.4],[3,19.86,-38.2,-2.43]])
    visitor(m,x,court+.01,z,a,[0xb6854c,0x456a71,0x415365,0x8d4c46][i])
  // The broad-leaved tree at the left corner grows through a paving cutout.
  m.column(-11.7,court,4.94,1.32,.12,0x938f82,24)
  m.column(-11.7,court+.12,4.94,1.19,.024,0x66533e,24)
  m.at(museumSign.x,court,museumSign.z,museumSign.yaw,()=>{
    m.box(0,.03,0,15.68,.16,1.28,0x9c7447)
    m.box(0,.19,0,15.46,.201,1.14,0xb28b57)
    for(let i=0;i<9;i++)m.box(-7.26+i*1.81,.386,0,.086,.059,1.09,0xc6a273)
    m.box(0,.399,-.27,15.74,1.662,.126,0x486575)
    m.label(0,1.363,-.199,9.02,.811,'万 林 艺 术 博 物 馆','#f3eee4','transparent')
    m.label(0,.75,-.197,6.17,.52,'WANLIN ART MUSEUM','#d1d4be','transparent')
  })
  // Low railing at the edge of the embankment.
  for(const [[x,z],[u,v]] of museumRails)rail(m,[x,court,z],[u,court,v])
}

export function wanlin(m:Model) {
  m.at(MUSEUM.x,MUSEUM.base,MUSEUM.z,MUSEUM.yaw,()=>{
    forecourt(m)
    cladding(m)
    lobby(m)
    roof(m)
  })
}
