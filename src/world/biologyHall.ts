import { Model, Skin } from './mesh.ts'
import { drum, frontArc, lip, turn } from './biologyPlan.ts'
import { sides } from './details.ts'
import { type V3 } from './math.ts'
import { sash, condenser } from './campusFittings.ts'
import { theatreName } from './biologyName.ts'

const silver=0xc7cccf,steel=0x777a7d,trim=0xe6dfd0,ivory=0xf4f0e7
const joint=Math.PI/72
const step=Math.PI/48,corner=step*4
const at=(a:number,y:number,d=0):V3=>{
  const [x,z]=frontArc(a,d)
  return [x,y,z]
}
const angle=(a:number)=>Math.atan2(drum.rz*Math.sin(a),drum.rx*Math.cos(a))

/** A ten-degree aluminium bay per letter. Small openings at either end
 * of each group of three expose the round posts inside the cladding. */
function signBand(m:Model){
  const lower=8.037,upper=8.936
  for(let i=-36;i<36;i++){
    const a=i*joint,b=(i+1)*joint
    const opening=Math.abs(Math.abs(i+.5)%12-6)<1
    const surface=(lo:number,hi:number,d:number,col:number)=>
      m.quad(at(a,lo,d),at(b,lo,d),at(b,hi,d),at(a,hi,d),col,Skin.plain,1,1,.959)
    const body=i%8?0xcbd0d4:0xc6cccd
    if(!opening)surface(5.71,9.909,0,body)
    else {
      surface(5.71,lower,0,body)
      surface(upper,9.909,0,body)
      surface(lower,upper,-.393,0x5f6462)
      const edge=i%2?a:b
      m.quad(at(edge,lower,0),at(edge,upper,0),at(edge,upper,-.393),at(edge,lower,-.393),0x919797)
      for(const h of [lower,upper])m.quad(at(a,h,0),at(b,h,0),at(b,h,-.393),at(a,h,-.393),steel)
      if(!(i%2)){
        const [x,z]=frontArc(a,-.299)
        m.column(x,lower-.009,z,.293,upper-lower+.026,0xb5b8b3,16)
      }
    }
    m.detail(()=>{
      if(!(i%4))m.beam(at(a,5.708,.009),at(a,9.904,.009),.013,0x858987,4)
      for(const y of [lower,upper])m.beam(at(a,y,.008),at(b,y,.008),.013,0x898d8c,4)
    })
  }
}

function drumWall(m:Model) {
  signBand(m)
  for(let i=-24;i<24;i++) {
    const a=i*step,b=a+step
    const course=(lo:number,hi:number,d:number,c:number,t=d,skin:number=Skin.plain)=>{
      m.quad(at(a,lo,d),at(b,lo,d),at(b,hi,t),at(a,hi,t),c,skin,1,1,.959)
    }
    if(i< -4||i>=4) {
      course(-.214,1.31,.026,steel)
      course(1.307,3.929,0,silver)
    }
    course(3.861,4.015,.062,0xe4ddca,.278)
    course(4.015,4.181,.278,trim)
    course(4.181,4.193,.278,trim,0)
    course(4.193,5.29,0,0xbec3c5)
    course(5.267,5.279,0,steel,.213)
    course(5.279,5.685,.213,trim)
    course(5.685,5.71,.213,trim,0)
    course(9.881,9.899,-.01,steel,.092)
    course(9.898,10.014,.092,steel)
    course(10.014,10.018,.092,steel,.012)
    course(10.014,11.399,.061,0xbfc5c6,.127,Skin.panel)
    m.detail(()=>{
      if(!(i%2)){
        m.beam(at(a,4.192,.012),at(a,5.284,.012),.013,0x858987,4)
      }
      if(i< -4||i>=4)m.beam(at(a,1.117,.007),at(a,3.893,.007),.012,0x8f9391,4)
    })
  }
  for(const s of sides) {
    for(const i of [4,12]){
      const [x,z]=frontArc(step*i*s)
      m.column(x,.822,z,.318,3.098,0xd0d2d1,16)
      m.column(x,3.786,z,.321,.201,0xe9e2d7,16,.36)
    }
    // Tall casements in pairs, divided by a circular pier.
    for(const a of [.662,.912]){
      const [x,z]=frontArc(a*s,.034)
      m.at(x,0,z,angle(a*s),()=>sash(m,0,1.632,2.296,2.169,ivory,0x526673,undefined,3))
    }
    const [x,z]=frontArc(.371*s,.058)
    m.at(x,0,z,angle(.371*s),()=>condenser(m,0,1.151,2,true))
    for(let j=0;j<4;j++){
      const a=s*(1.17+j*.101),[u,v]=frontArc(a,.045)
      m.at(u,0,v,angle(a),()=>condenser(m,0,1.049,1,true))
    }
  }
  // The only opening behind the central pair of columns is a three-light window.
  m.at(drum.x,0,drum.recess,0,()=>{
    const [r,z]=frontArc(corner)
    const half=r-drum.x,depth=z-drum.recess
    m.box(0,drum.landing-.032,-.139,half*2,3.103,.28,0x7e8383,Skin.render)
    for(let i=-4;i<4;i++){
      const a=i*step,b=(i+1)*step
      const r=(u:number):V3=>[drum.rx*Math.sin(u),3.876,drum.z+drum.rz*Math.cos(u)-drum.recess]
      m.quad([r(a)[0],3.876,-.01],[r(b)[0],3.876,-.01],r(b),r(a),0xa5a6a2)
    }
    sash(m,0,1.626,2.37,1.984,0xc9c4b8,0x32454c,undefined,3)
    for(const s of sides) {
      m.box(s*(half+.037),drum.landing-.049,depth/2,.145,3.091,depth,0x747d7c)
      condenser(m,s*1.921,.966)
    }
  })
  theatreName(m)
}

function terrace(m:Model){
  const y=drum.landing
  const apron=Array.from({length:37},(_,i)=>frontArc((i-24)*step,lip))
  m.polygon([...apron,[apron[36][0],42.997],[apron[0][0],42.997]],y,0xbcb6b0,Skin.granite)
  for(let i=-24;i<12;i++){
    const a=i*step,b=a+step
    m.quad(at(a,.038,lip),at(b,.038,lip),at(b,y,lip),at(a,y,lip),0xaba49c,Skin.granite)
    for(const d of [.741,1.123])
      m.beam(at(a,y+d,lip-.106),at(b,y+d,lip-.106),d>1?.039:.026,steel,6)
    m.beam(at(a,y,lip-.106),at(a,y+1.118,lip-.106),.037,steel,6)
    m.detail(()=>{
      for(let j=1;j<=4;j++){
        const u=a+step*j/5
        m.beam(at(u,y+.083,lip-.106),at(u,y+.754,lip-.106),.013,steel,4)
      }
    })
  }
  m.beam(at(turn,y,lip-.106),at(turn,y+1.121,lip-.106),.037,steel,6)
}

const crown=12.556,fascia=2.976

// Every fourth sheet seam is braced. The two short angles between large
// paired braces stop at the first cross joint, midway under the soffit.
function bracket(m:Model,a:number,twin:boolean) {
  const end=twin?2.628:1.419
  const top=twin?11.385:11.262,foot=twin?10.074:10.412
  const nose=top-(twin?.387:.111)
  const flange=0xb1b2aa,web=0x898e8d
  for(const shift of twin?[-.106,.106]:[0]){
    const p=(r:number,y:number,u=0):V3=>{
      const [x,z]=frontArc(a,r)
      return [x+(shift+u)*Math.cos(a),y,z-(shift+u)*Math.sin(a)]
    }
    // A plate below the thin web, with a return at its lower edge.
    for(const s of sides) {
      m.quad(p(.026,foot+.025,s*.018),p(end,nose+.025,s*.018),p(end,top,s*.018),
        p(.026,11.23,s*.018),web)
      m.quad(p(.026,foot,.069*s),p(end,nose,.069*s),p(end,nose+.025,.069*s),p(.026,foot+.025,.069*s),web)
    }
    m.quad(p(.026,foot,-.069),p(end,nose,-.069),p(end,nose,.069),p(.026,foot,.069),flange)
    m.quad(p(.026,foot+.025,.069),p(end,nose+.025,.069),p(end,nose+.025,-.069),p(.026,foot+.025,-.069),web)
    if(twin) {
      // The outer straps follow the bend over the rolled lip. Separate
      // them by a narrow dark reveal right round to the top face.
      const bend=[[end,nose],[2.969,11.557],[3.031,11.92],[2.997,12.296],[2.867,12.609],[2.459,12.619]]
      for(let j=1;j<bend.length;j++){
        const [r,y]=bend[j-1],[d,h]=bend[j]
        m.beam(p(r,y),p(d,h),.068,steel,6)
      }
      m.quad(p(end,nose),p(2.981,11.549),p(2.991,11.781),p(2.431,11.391),web)
    }else{
      m.beam(p(end,nose),p(end,top+.023),.047,web,5)
    }
  }
}

function canopy(m:Model) {
  const section:[number,number,number][]=[
    [.081,11.207,0xa8afb0],[.421,11.231,0xb9bfc2],[1.42,11.267,0xc0c7c9],
    [2.468,11.375,silver],[2.769,11.475,0xc1c8c8],[2.924,11.672,0xcbd1d0],
    [fascia,12.054,0xd4d6d1],[2.904,12.381,0xb5babb],[2.751,crown,0x544d5e],
    [-.205,crown,0x4d445b],
  ]
  for(let i=-36;i<36;i++) {
    const a=i*joint,b=(i+1)*joint
    for(let j=0;j+1<section.length;j++) {
      const [r,y,c]=section[j],[s,h]=section[j+1]
      m.quad(at(a,y,r),at(b,y,r),at(b,h,s),at(a,h,s),c)
      m.detail(()=>{
        m.beam(at(a,y,r),at(a,h,s),.013,j===8?0x7d7284:steel,4)
        if(j<4)m.beam(at(a,y-.005,r),at(b,y-.005,r),.014,0x838888,4)
      })
    }
    if(Math.abs(i)%4===2)bracket(m,a,i%6===0)
  }
  // Flat membrane behind the dome, between the taller laboratory wings.
  m.box(drum.x,0,38.546,30.46,crown-.077,10.968,0x9a999e,Skin.ceramic)
  m.slab(drum.x,crown,38.546,30.476,10.981,0x504a5c,Skin.sheet)
}

// The glass roof is offset towards the terrace. Its centre is not the
// centre of curvature of the drum. Radii and heights are estimates from
// the visible parts of six rings in the aerial view.
const centre=drum.z+2.178
const rings=[
  [13.59,9.951,12.592],
  [11.176,8.281,14.209],
  [8.584,6.423,15.216],
  [5.717,4.329,15.841],
  [4.13,3.164,16.073],
  [2.623,1.97,16.273],
  [.692,.574,16.351],
] as const

function skylight(m:Model) {
  const iron=0x443e50
  const point=(i:number,t:number):V3=>{
    const [rx,rz,y]=rings[i]
    return [drum.x+rx*Math.sin(t),y,centre+rz*Math.cos(t)]
  }
  // The strip between glass and fascia widens towards both ends.
  for(let i=-36;i<36;i++){
    m.tri(at(i*joint,crown,-.204),at((i+1)*joint,crown,-.204),
      [drum.x,crown,drum.z],0x4d445b)
  }
  const slices=72
  for(let j=0;j+1<rings.length;j++) {
    for(let i=0;i<slices;i++) {
      const a=i*Math.PI*2/slices,b=(i+1)*Math.PI*2/slices
      const p=point(j,a),q=point(j,b)
      m.quad(p,q,point(j+1,b),point(j+1,a),i%4?0xd2d6e0:0xc7cddc)
      m.beam(p,q,j===0||j===2?.126:.089,iron,6)
    }
    // Each seam runs to the next ring. The two diagonals of each
    // outer brace share a head and spread towards the lower edge.
    const spokes=[48,48,36,36,24,12][j]
    const da=Math.PI*2/spokes
    for(let i=0;i<spokes;i++){
      const a=(i+(spokes===36?.5:0))*da
      const head=point(j+1,a)
      m.beam(point(j,a),head,j<=1?.092:.077,iron,6)
      if(j===0&&i%4===2){
        for(const s of sides)m.beam(point(j,a+s*da),head,.117,iron,6)
      }
    }
  }
  m.column(drum.x,16.225,centre,.778,.234,iron,24)
}

export function lectureTheatre(m:Model) {
  drumWall(m)
  terrace(m)
  canopy(m)
  skylight(m)
}
