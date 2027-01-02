import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { spray } from './planting.ts'
import { clubStone, clubTables, clubGuide } from './clubPlan.ts'
import { brick } from './clubWindows.ts'
import { stoneTitle } from './clubStoneTitle.ts'

// Sawn face towards the road. The high part above 作 has a deep hollow
// on its left. The reverse is rough and slopes back into the court.
function stone(m:Model) {
  const rim=[
    [-2.019,-2.134,1.016,.209],[-1.977,-2.054,1.113,.282],[-1.806,-1.887,1.151,.305],
    [-1.433,-1.398,1.17,.352],[-1.263,-1.24,1.222,.339],[-1.175,-1.166,1.365,.29],
    [-1.108,-1.106,1.576,.276],[-1.06,-1.038,1.702,.27],
    [-.938,-.897,1.773,.241],[-.639,-.654,1.718,.313],[-.326,-.332,1.701,.265],
    [-.159,-.109,1.722,.31],[.112,.09,1.659,.269],[.318,.276,1.611,.279],[.622,.58,1.501,.347],
    [.881,.849,1.463,.352],[1.272,1.244,1.436,.326],[1.572,1.527,1.329,.342],
    [1.946,1.923,1.19,.266],[2.045,2.061,1.089,.191],[2.093,2.107,.921,.081],
  ]
  const n=rim.length,face=0x9e917e,rock=0x8e8275
  const rand=random(812)
  const section=rim.map(([x,u,h,z],i)=>{
    const y=[.021,.044,.074,.056,.03][i%5],s=i===0||i===n-1 ? .194 : .479
    const b=.491*rand()+.226
    return [[x,y,-b],[x,y,.334],[x,y+.046,s],[u,h-.144,s],[u,h,z],
      [u-.004,h-.041,-.169-rand()*.131],[u-.046,h*.71,-b-.076]] as V3[]
  })
  for(const s of sides){
    const q=section[s>0?n-1:0]
    for(let j=0;j<q.length;j++){
      m.tri([s>0?2.123:-2.146,.557,-.059],q[j],q[(j+1)%q.length],rock,Skin.granite)
    }
  }
  for(let i=1;i<n;i++){
    const p=section[i-1],q=section[i]
    for(let j=0;j<p.length;j++){
      const k=(j+1)%p.length
      const c=j===2?shade(face,.954+rand()*.084):shade(rock,.795+rand()*.323)
      m.folded(p[j],q[j],q[k],p[k],c,Skin.veinedRock,rim[i][0]-rim[i-1][0],rim[i][2],.831)
    }
  }
  stoneTitle(m)
  m.box(0,-.168,0,4.446,.24,1.368,0x928978,Skin.granite)
  m.box(-5.903,-.166,.081,6.061,.848,.426,brick,Skin.limeBrick)
  m.box(-5.903,.665,.081,6.106,.071,.476,0xb5ab91,Skin.granite)
}

const steel=0x8e918b
function chair(m:Model) {
  m.box(0,.404,0,.509,.059,.484,0xa97549)
  m.wall(0,.45,.218,.541,.398,0x78685a,Skin.grille,16,1)
  for(const s of sides){
    const x=.268*s
    m.beam([x,0,-.218],[x,.671,-.246],.022,steel,5)
    m.beam([x,0,.256],[x,.869,.233],.022,steel,5)
    m.beam([x,.657,-.267],[x,.661,.24],.024,0xc08d5d,6)
  }
  m.beam([-.274,.864,.23],[.274,.864,.23],.022,steel,5)
}

function parasol(m:Model) {
  m.column(0,0,0,.311,.084,steel)
  m.column(0,0,0,.038,3.467,steel,8)
  m.box(0,.712,0,1.273,.08,1.001,0xb68558,Skin.decking)
  const p=(i:number,d:number,h:number):V3=>[Math.cos(i*TAU/8)*d,h,Math.sin(i*TAU/8)*d]
  for(let i=0;i<8;i++){
    const a=p(i,1.972,2.46),b=p(i+1,1.972,2.46)
    m.tri([0,2.914,0],b,a,0xf7f6ee,Skin.membrane)
    m.detail(()=>{
      m.beam([0,2.879,0],p(i,1.972,2.429),.019,steel,5)
      m.beam([0,3.423,0],a,.006,steel,4)
      m.beam(a,b,.018,0xe4ddca,4)
      m.beam(a,p(i,2.026,2.457),.024,0xb5834f)
    })
  }
  m.detail(()=>{
    for(const s of sides)for(const k of sides)
      m.at(s*.407,0,k*.837,(k<0?Math.PI:0)+s*k*.145,()=>chair(m))
    m.column(0,3.394,0,.093,.074,steel)
    m.column(0,2.159,0,.087,.387,0xebe5ca)
    m.column(0,2.167,0,.193,.284,steel,10,.069,Skin.grille)
  })
}

function cafe(m:Model) {
  m.box(.61,-.153,21.46,30.717,.192,5.69,0x957e67,Skin.decking)
  m.wall(.61,.018,24.186,30.717,.91,steel,Skin.grille,249,1)
  m.box(.61,.925,24.186,30.717,.052,.067,0xc7c7bc)
  line(14,30.638,x=>m.box(x+.61,0,24.186,.073,1.006,.078,steel))
  for(const [i,[x,z]] of clubTables.entries()){
    m.at(x,.04,z,(i-2)*.113,()=>parasol(m))
    m.at(x+1.414,0,z-2.041,0,()=>{
      m.box(0,-.1,0,2.15,.189,.939,0x6a5d45)
      m.ellipsoid(0,.176,0,1.1,.213,.433,0x78854c,8,3,false,Skin.foliage)
      m.detail(()=>{
        const rand=random(84+i)
        for(let j=0;j<32;j++) {
          const x=rand()*1.949-.982,z=rand()*.819-.413,h=.397+rand()**3
          spray(m,[x,h*.573,z],.273,h*.614,j%4?0x7b913a:0xa97e44,rand)
          if(j%5===0)m.ellipsoid(x,h*.875,z,.071,.058,.074,0xe5bd64,5,3)
        }
      })
    })
  }
}

export function clubCourts(m:Model){
  m.at(clubStone.x,0,clubStone.z,clubStone.yaw,()=>stone(m))
  // Slim freestanding wayfinding panel beside the foot of the north flight.
  m.at(clubGuide.x,0,clubGuide.z,clubGuide.yaw,()=>{
    m.box(0,0,0,.72,.089,.422,steel)
    for(const s of sides)m.box(s*.332,.081,0,.03,2.064,.071,steel)
    m.box(0,.215,0,.652,1.921,.043,0x607075,Skin.metal)
    m.wall(0,1.461,.026,.641,.663,0xafbabc,Skin.metal)
    m.detail(()=>{
      m.wall(0,1.734,.033,.398,.134,0x555e61)
      for(let i=0;i<5;i++)m.wall(0,1.681-.029*i,.032,.349,.016,steel)
    })
  })
  cafe(m)
}
