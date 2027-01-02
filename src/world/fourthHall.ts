import { type Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides, line } from './details.ts'
import { fourthLevel, octagonBay } from './fourthPlan.ts'

const trim=0xc7c0b2,steel=0x31383a
const {entry,inside,door,platform}=fourthLevel
const z=-1.541,clear=1.822

// Two oblique and one frontal view show daylight, low down at the
// end of the passage. Only model the part seen through the centre pair
// of panes. The exact room layout behind the entrance is unknown.
function vestibule(m:Model){
  const end=-6.918,depth=z-end,mid=(z+end)*.5
  m.wall(0,-.162,end,5.368,6.669,0x434442,Skin.render)
  m.slab(0,door,mid,4.81,depth,0x4e504c,Skin.terrazzo)
  m.box(0,4.451,mid,4.804,.217,depth,0x393b39,Skin.render)
  for(const s of sides){
    m.box(2.312*s,door,mid,.23,2.141,depth,0x565651,Skin.washed,.659)
    m.box(2.185*s,door,mid,.076,.919,depth,0x3b403f,Skin.washed)
  }
  m.wall(0,2.858,end+.014,1.814,.836,0x232d2b)
  m.wall(0,2.953,end+.025,1.667,.624,0xb3c59d,Skin.greenhouse,1,1)
  m.detail(()=>{
    m.box(0,2.887,end+.061,1.84,.054,.121,0x6f7362)
    for(const s of sides)m.box(s*.841,2.929,end+.061,.04,.713,.117,0x70705e)
    line(12,1.613,x=>m.box(x,2.919,end+.074,.019,.306,.034,0x414846))
    m.box(0,3.169,end+.086,1.675,.017,.031,0x434942)
    m.box(-.158,4.411,-4.743,.925,.043,.122,0xbec7b1)
  })
}

// Four glass leaves with pulls either side of the two quarter points.
// Preserve the sightline through the central pair. The side panes
// retain the deeper green reflection visible from the side.
function innerDoor(m:Model) {
  vestibule(m)
  m.box(0,4.422,z-.145,5.364,2.127,.209,0x232c2d)
  m.box(0,door+2.303,z+.044,4.391,.666,.349,0x827d72,Skin.panel)
  m.wall(0,door+2.965,z-.032,4.178,.831,0x101f2b,Skin.glass,5,1,.445)
  line(6,4.149,x=>m.box(x,door+2.961,z,.046,.873,.091,steel))
  for(const s of sides){
    m.box(s*2.226,door-.162,z+.039,.329,3.781,.213,0x998f80,Skin.washed,.726)
    m.box(s*1.947,door,z+.054,.253,2.314,.156,0x99978a,Skin.patina)
    m.box(s*clear,door,z+.047,.047,2.319,.131,steel)
    m.wall(s*.75*clear,door,z-.041,clear*.5,2.213,0x122123,Skin.curtain,1,1,.587)
    m.box(s*.5*clear,door,z+.026,.022,2.174,.046,0x63655d,Skin.patina)
    m.box(s*.5*clear,door+.024,z+.059,clear-.011,.068,.051,0x63655c,Skin.patina)
    m.wall(s*.5*clear,3.512,z+.07,clear-.013,.041,0x697472)
  }
  m.box(0,door,z+.031,.037,2.175,.048,0x364440)
  m.box(0,4.421,z+.096,4.13,.068,.093,steel)
  m.box(0,4.769,z+.183,4.202,.132,.222,0x7c7c6e,Skin.metal)
  m.box(0,5.413,z+.176,4.502,.091,.162,0x8b887a)
  m.detail(()=>{
    // Raised shutter. The remaining slats leave the pull handles in view.
    line(4,.243,u=>m.box(0,4.592+u,z+.137,4.184,.021,.071,0x626258,Skin.patina))
    line(7,3.585,x=>{
      m.box(x,4.466,z+.17,.013,.256,.023,0xb4af9d)
      m.box(x,4.851,z+.221,.017,.551,.012,0x605c52)
    })
    for(const s of sides)for(const t of sides){
      const x=(clear*.5+t*.098)*s
      for(const y of [door+.813,door+1.172])
        m.box(x,y,z+.092,.022,.029,.157,0xaaa693)
      m.column(x,door+.729,z+.177,.016,.526,0xa49d8b,8,.016,Skin.patina)
    }
    m.box(0,4.354,z+.189,.612,.138,.043,0x285944)
    m.wall(.048,4.397,z+.216,.264,.038,0xc7d4c2)
    m.wall(-.187,4.381,z+.217,.048,.077,0xd0daca)
  })
}

function insideWall(m:Model,s:number,front:number) {
  const w=front-z
  m.at(s*2.359,0,(front+z)/2,-s*Math.PI/2,()=>{
    m.box(0,.511,-.136,w,5.653,.272,0xa09688,Skin.washed,.739)
    m.box(0,platform+.002,.013,w,.161,.087,0x8a8071,Skin.granite)
    m.detail(()=>{
      for(const y of [3.303,4.679])m.wall(0,y,.006,w,.015,0x83796c)
      if(s>0){
        m.box(-.359,4.264,.078,1.732,1.135,.134,0x272d2e,Skin.metal)
        m.wall(-.359,4.318,.149,1.631,1.036,0x162024)
      }
    })
  })
  // The dark grab rail follows the upper flight, terminating short of
  // the glazing and returning into the wall at the mounting plates.
  const a:V3=[s*2.241,door+.823,entry-.106],b:V3=[s*2.241,platform+.823,inside+.042]
  for(const q of [a,b])m.box(s*2.293,q[1]-.073,q[2],.148,.111,.093,0x503429)
  for(const v of [-.041,.041]){
    m.beam([a[0],a[1]+v,a[2]],[b[0],b[1]+v,b[2]],.064,0x563624,8)
  }
}

export function fourthHall(m:Model){
  const {frame,half}=octagonBay,[x,front]=frame.world(-half,0)
  innerDoor(m)
  for(const s of sides){
    insideWall(m,s,front)
    const outer=s<0?4.997:x
    m.box(s*(outer+2.459)/2,-.268,front/2,outer-2.459,s>0?7.693:6.328,front,
      0xbeb5a7,Skin.washed,.736)
    m.box(s*2.528,platform-.04,front-.076,.293,4.627,.149,trim,Skin.washed)
    for(const y of [2.017,3.434,4.853,6.264]){
      if(s<0&&y>6)continue
      m.wall(s*(outer+2.411)/2,y,front+.007,outer-2.411,.014,0x8c8375)
    }
    m.box(s*2.532,door,z+.747,.288,3.712,1.536,0xb3a898,Skin.washed,.825)
  }
  m.box(0,6.238,-.958,5.116,.168,1.499,0x9a9182,Skin.render)
  m.box(0,5.888,1.23,5.116,.413,2.888,0x9a9182,Skin.render)
  m.box(0,5.772,2.413,5.363,.211,.537,0xbab29f,Skin.render)
  // The narrow red address plate and the third camera are on the right.
  m.wall(3.425,3.142,front+.033,.386,.179,0x99362a)
  m.wall(3.334,3.187,front+.038,.061,.078,0xf2e6cb)
  m.wall(3.489,3.214,front+.038,.141,.031,0xf2e6cb)
  m.detail(()=>{
    m.box(2.798,4.549,front+.092,.153,.239,.265,0x6b6357)
    m.column(2.798,4.512,front+.251,.095,.139,0x968e7d,9)
    m.ellipsoid(2.798,4.486,front+.251,.092,.106,.092,steel,9,4)
  })
}
