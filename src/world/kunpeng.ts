import { Model, Skin, unit } from './mesh.ts'
import { inside, random, shade, TAU, type V3 } from './math.ts'
import { DAIS, KUNPENG, SQUARE_LEVEL, SQUARE_PAVING, type CampusData, type Relief } from './terrain.ts'
import { planting, strip, surfaceArea } from './planting.ts'
import { squarePath } from './trails.ts'
import { sides } from './details.ts'
import { lamp, visitor } from './grounds.ts'
import type { WalkingSurface } from './walking.ts'

const marble=0xeae6dc, recess=0xbebab0, edge=0xf8f4e9

// Horizontal sections of the carving. Each oval can sweep sideways and
// tilt from tail to beak. Use neighbouring sections for smooth normals.
type Section=[y:number,x:number,z:number,rx:number,rz:number,sweep?:number,tilt?:number]
function carve(m:Model,sections:Section[],color=marble) {
  const count=20, last=sections.length-1
  const sample=(i:number,j:number):V3=>{
    const [y,x,z,rx,rz,sweep=0,tilt=0]=sections[i]
    const a=j*TAU/count,c=Math.cos(a)
    return [x+rx*Math.sin(a)+sweep*c,y+tilt*c,z+rz*c]
  }
  for(let i=0;i<=last;i++) {
    const row=m.index()
    for(let j=0;j<count;j++) {
      const a=sample(i,j-1),b=sample(i,j+1),p=sample(Math.max(i-1,0),j),q=sample(Math.min(i+1,last),j)
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
      const n=unit(y*w-z*v,z*u-x*w,x*v-y*u)
      m.vertex(sample(i,j),n,shade(color,.96+n[1]*.055))
      if(i>0) {
        const l=row+j,r=row+(j+1)%count
        m.face(l-count,r-count,r)
        m.face(l-count,r,l)
      }
    }
  }
}

function sculpture(m:Model) {
  // The curled wave below the bird forms a continuous stone support.
  carve(m,[
    [0,0,0,.68,.64],[.14,0,-.04,.65,.62],[.31,0,-.15,.53,.53],
    [.46,0,-.29,.37,.4],[.73,0,-.32,.3,.37],[1.14,0,-.3,.275,.365],
    [1.51,0,-.21,.25,.34],[1.82,0,-.1,.27,.39],[2.1,0,.01,.32,.48],
    [2.31,0,.13,.3,.5],[2.53,0,.24,.18,.25],
  ])
  carve(m,[
    [.71,0,-.54,.01,.01],[.86,0,-.62,.07,.16],[1.06,0,-.67,.09,.24],
    [1.36,0,-.62,.085,.27],[1.68,0,-.48,.12,.23],[1.91,0,-.31,.065,.075],
  ],0xd8d5ca)
  carve(m,[
    [1.61,0,.27,.01,.01],[1.67,0,.315,.185,.19],[1.82,0,.34,.283,.295],
    [2.01,0,.305,.322,.41],[2.18,0,.25,.303,.39],[2.36,0,.145,.24,.28],
  ])
  // Full breast, narrowed neck, swept crest and a short hooked beak.
  carve(m,[
    [2.12,0,.31,.12,.16],[2.21,0,.42,.3,.36],[2.35,0,.36,.395,.64,0,-.04],
    [2.51,0,.33,.43,.8,0,-.055],[2.72,0,.34,.39,.84,0,-.08],
    [2.87,0,.54,.27,.62,0,-.06],[2.99,0,.92,.16,.22],
    [3.11,0,.96,.17,.19],[3.23,0,.95,.18,.24],[3.29,0,.89,.145,.26],
    [3.35,0,.85,.02,.055],
  ])
  carve(m,[
    [3.096,0,1.35,.006,.01],[3.168,0,1.32,.052,.07],
    [3.23,0,1.216,.113,.201],[3.28,0,1.149,.094,.205],[3.311,0,1.02,.025,.07],
  ],0xd8d1be)
  for(const s of sides) {
    // Each wing has a thick leading edge, a notch at the elbow and
    // a flared, upturned tip. The two halves diverge in both views.
    const wing:Section[]=[
      [2.29,.19,.26,.095,.32],[2.48,.255,.17,.16,.5,.02,.04],
      [2.81,.326,.105,.167,.5,.016,.05],[3.34,.413,.082,.149,.48,-.008,.061],
      [3.78,.506,.004,.142,.545,-.02,.061],[3.91,.555,-.031,.139,.598,-.03,.06],
      [4.02,.621,-.172,.137,.744,-.062,.08],[4.12,.645,-.184,.14,.745,-.065,.089],
      [4.37,.69,-.172,.14,.751,-.078,.09],[4.58,.747,-.237,.137,.822,-.11,.09],
      [4.79,.826,-.361,.129,.954,-.151,.09],[5.03,.93,-.423,.12,1.036,-.17,.046],
      [5.18,.975,-.441,.096,1.034,-.179,-.012],[5.235,1,-.456,.083,.998,-.192,-.052],
      [5.292,1.07,-.783,.062,.626,-.117,-.107],[5.39,1.17,-1.324,.03,.094,-.01,-.018],
      [5.43,1.18,-1.36,.005,.012],
    ]
    for(const a of wing){a[1]*=s;a[5]=(a[5]??0)*s}
    carve(m,wing)
    m.detail(()=>{
      m.ellipsoid(.166*s,3.218,1.015,.026,.022,.044,0x77766f,8,4)
      m.beam([.11*s,3.22,1.05],[.154*s,3.33,.58],.054,edge,7,.011)
      // Carved spirals where the fish turns under the tail.
      let prev:V3=[s*.305,1.87,.37]
      for(let i=1;i<=18;i++) {
        const t=i*.28,r=.036+t*.057
        const next:V3=[s*(.31-i*.003),1.9-Math.sin(t)*r,.37+Math.cos(t)*r]
        m.beam(prev,next,.024,recess,5)
        prev=next
      }
      for(let j=0;j<3;j++){
        const y=2.31+j*.118
        m.beam([s*.154,y+.23,.13],[s*(.184+j*.026),y-.046,-.77-j*.073],.153,0xd8d6c9,9,.05)
        m.ellipsoid(s*(.184+j*.026),y-.046,-.77-j*.073,.057,.043,.1,0xd8d6c9,8,4)
      }
    })
  }
}

function monument(m:Model) {
  const granite=0xbdb9ac
  // Four shallow risers, a square stepped foot and four courses of granite.
  m.box(DAIS.x,-.13,(DAIS.front+DAIS.back)/2,DAIS.width,DAIS.rise+.13,DAIS.front-DAIS.back,granite,Skin.paving,.74)
  for(let i=0;i<DAIS.count;i++) {
    const z=DAIS.front+DAIS.run*(1-(i+.5)/DAIS.count)
    const h=DAIS.rise*(i+1)/DAIS.count
    m.box(DAIS.x,-.045,z,DAIS.width,h+.045,DAIS.run/DAIS.count+.004,0xccc4b4,Skin.paving,.78)
    m.box(DAIS.x,h-.034,z+DAIS.run/DAIS.count/2,DAIS.width+.016,.035,.041,0xe4dbca)
  }
  m.at(0,DAIS.rise,0,0,()=>{
    m.box(0,0,0,1.87,.095,1.79,0x928d80)
    m.box(0,.095,0,1.79,.26,1.72,granite,0,.78)
    m.column(0,.355,0,1.216,.144,0xd3cfc0,4,.993)
    m.box(0,.499,0,1.405,.041,1.405,0xa6a396)
    m.box(0,.54,0,1.308,3.81,1.308,0x938e82)
    for(let j=0;j<4;j++) {
      const width=1.382-j*.017
      m.box(0,.54+j*.95,0,width,.94,width,j%2?0xc4c2b9:0xcac7bc,0,.93)
    }
    m.box(0,4.34,0,1.479,.069,1.479,0x979285)
    m.box(0,4.409,0,1.416,.22,1.416,0xdedacd)
    // The two columns read top to bottom, from the right. The join in
    // the stone falls between the upper and lower four-character lines.
    for(let j=0;j<2;j++){
      const y=3.006-j*1.166
      m.box(0,y-.579,.69,.975,1.158,.052,0xddd9cc)
      for(const s of sides){
        const phrase=(s===1?['北冥深廣','鯤翼垂天']:['雲摶九萬','水擊三千'])[j]
        m.label(s*.147,y,.723,.229,.99,[...phrase].join('\n'),'#46463e','transparent')
      }
    }
    m.at(0,4.629,0,0,()=>sculpture(m))
  })
}

/** The flower beds follow the original six openings of the mapped pavement. */
export function kunpengSquare(m:Model,{kunpeng}:CampusData,r:Relief,surface:WalkingSurface) {
  surfaceArea(m,r,kunpeng.paving,SQUARE_PAVING,0xd7cdbb)
  const half=squarePath.width/2
  strip(m,r,squarePath,-half,half,.081,0xdecfb8)
  for(const s of sides) {
    strip(m,r,squarePath,s*half,s*(half+.17),.092,0xb5a690)
    strip(m,r,squarePath,s*(half-.11),s*half,.087,0xf2e3c7)
  }
  for(const t of [9.5,32.4]) {
    const [x,z]=squarePath.point(t,1.97)
    lamp(m,x,r.meshHeight(x,z),z)
    surface.obstacle(x,z,.18)
  }
  const rand=random(1982)
  for(const bed of kunpeng.beds){
    planting(m,r,bed,.54,0x708d46,0xcabfac)
    m.detail(()=>{
      const xs=bed.map(p=>p[0]),zs=bed.map(p=>p[1])
      for(let x=Math.min(...xs);x<Math.max(...xs);x+=.61)for(let z=Math.min(...zs);z<Math.max(...zs);z+=.59){
        if(!inside(bed,x,z))continue
        const h=.12+rand()*.18
        m.ellipsoid(x,r.meshHeight(x,z)+.475,z,.39,h,.39,shade(0x739244,.75+rand()*.45),6,3,true,Skin.foliage)
      }
    })
  }
  m.at(KUNPENG.x,SQUARE_LEVEL+SQUARE_PAVING,KUNPENG.z,KUNPENG.yaw,()=>monument(m))
  const at=(u:number,v:number,draw:()=>void,block=0)=>{
    const [x,z]=KUNPENG.world(u,v)
    m.at(x,r.meshHeight(x,z)+SQUARE_PAVING,z,KUNPENG.yaw,draw)
    if(block)surface.obstacle(x,z,block)
  }
  // Small ground lights face the stone, with a taller floodlight to its left.
  for(const [u,v] of [[-2.65,2],[1.35,2.92],[-2.12,8.12],[.73,9.4]]) {
    at(u,v,()=>{
      m.column(0,0,0,.139,.46,0x555955,8,.235)
      m.column(0,.46,0,.235,.038,0xd7d7cb,8)
      m.column(0,.5,0,.18,.027,0xfff4d0,8)
    },.2)
  }
  at(-4.22,.58,()=>{
    m.column(0,0,0,.143,9.57,0xb1b5af,8,.072)
    m.beam([0,9.39,0],[.52,9.68,0],.047,0x999f97)
    m.beam([.43,9.75,0],[.65,9.52,.023],.287,0x546465,12,.319)
    m.ellipsoid(.595,9.576,.023,.235,.235,.235,0xffe9be,12,6)
  },.19)
  m.detail(()=>{
    for(const [u,v,a,c] of [[-3.65,13.73,.9,0x476979],[-3.02,14.11,-2.5,0xdfad69],
        [4.36,4.48,2.41,0xdca593],[.31,-4.33,-.98,0xf2e9d7],[-8.96,-2.22,1.53,0x355e68],
        [6.54,16.85,.87,0xb98865],[-10.32,5.56,-1.42,0xeaefe2]])
      at(u,v,()=>visitor(m,0,0,0,a,c))
  })
}
