import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { mathRoof } from './leijunRoof.ts'
import { officeWindow } from './campusFittings.ts'
import type { Context } from './collegeParts.ts'
import { bridgeLevel, courtScreens, hallLevel, mathEave, pierFront, pierWidth } from './leijunPlan.ts'
import { technologyGate } from './leijunGate.ts'
import { southGallery, southCorner } from './leijunGallery.ts'
import { robotTower } from './leijunTower.ts'

const white=0xeae9e4,frost=0xd1d2cd,glass=0x405a65,pitch=4.071

// White piers with a horizontal solar screen on the upper two storeys.
// At ground level the glass returns behind the opened colonnade.
function screen(m:Model,w:number,posts:number[]){
  for(let i=1;i<posts.length;i++){
    const u=(posts[i-1]+posts[i])/2,clear=posts[i]-posts[i-1]-pierWidth
    m.wall(u,.137,.024,clear,11.853,glass,Skin.curtain,4,5,.687)
    m.box(u,4.151,.134,clear,.603,.335,frost)
    for(let j=0;j<2;j++){
      const bottom=4.814+j*3.855
      m.wall(u,bottom,.051,clear,3.683,0x677c83,Skin.glass,4,1)
      if(!j)m.box(u,8.081,.067,clear,.416,.231,white)
      for(let k=0;k<8;k++)m.box(u,bottom+k*.481,.728,clear,.128,.438,0xdbdcd8)
    }
    line(5,clear,x=>m.box(u+x,.17,.072,.064,3.975,.124,0x202f33))
    m.box(u,2.931,.098,clear,.069,.094,0x182833)
    m.detail(()=>{
      for(const x of [-.245,0,.245])m.box(u+clear*x,4.714,.478,.047,7.437,.68,0xaaaead)
    })
  }
  for(const x of posts){
    m.box(x,.037,.442,pierWidth,hallLevel-.108,2*(pierFront-.442),white,Skin.panel,.77)
    m.wall(x,.049,pierFront+.011,pierWidth,hallLevel-.125,white,Skin.panel,1,7,.803)
  }
  m.box(0,12.144,.42,w+1.128,2.026,.988,white,Skin.panel)
  m.box(0,hallLevel,.341,w+1.137,.115,1.24,0xb3b4ad)
}

function courtyard(m:Model){
  // Four short galleries on the inside of the mapped court.
  const h=hallLevel
  m.box(-.261,-.681,-17.209,48.406,h+.691,4.227,white,Skin.panel)
  m.box(-26.954,-.523,-1.731,5.213,h+.532,26.928,white,Skin.panel)
  m.box(-11.199,-.58,16.513,37.087,h+.542,9.765,white,Skin.panel)
  m.box(38.036,-.565,.831,28.35,h+.538,23.601,white,Skin.panel)
  m.box(26.016,-.623,-12.394,4.316,h+.679,5.605,white,Skin.panel)
  m.box(38.085,-.68,13.388,16.31,h+.682,3.161,white,Skin.panel)
  for(const {face,posts,width} of courtScreens)
    m.at(face.x,0,face.z,face.yaw,()=>screen(m,width,posts))
  m.at(15.612,0,11.568,Math.PI,()=>{
    line(4,12.131,x=>{
      for(let j=0;j<3;j++)officeWindow(m,x,5.38+pitch*j,1.688,2.421,2)
    })
    m.wall(0,.361,.064,15.342,3.871,glass,Skin.curtain,11,2,.768)
  })
  // Back of the plant screens at the base of the tower.
  for(const v of [-9,5.693]){
    m.box(-27.015,h-.024,v,4.112,2.757,10.579,0xaaafa9,Skin.panel)
    m.at(-24.927,h,v,Math.PI/2,()=>{
      line(6,8.956,x=>m.wall(x,.241,.014,1.564,2.274,0x4e585a,Skin.louver))
    })
  }
  for(const z of [-6.17,6.021])m.box(37.845,h+.011,z,23.463,.37,.241,frost)
}

function windows(m:Model,width:number,count:number,start=0) {
  line(count,width-width/count,x=>{
    if(!start)officeWindow(m,x,.76,1.739,3.003,2,glass)
    for(let j=Math.max(1,start);j<4;j++)officeWindow(m,x,5.675+(j-1)*pitch,1.607,j===1?2.162:2.719,2,glass)
  })
}

// The opening above the cafe goes back behind two solid window bays. Use a
// separate railing, soffit and panes in the recess instead of a glass stripe.
function southBridge(m:Model){
  const h=bridgeLevel,edge=27.635
  m.box(18.649,-.721,13.386,22.627,h+.744,3.49,white,Skin.panel)
  m.at(0,0,edge,0,()=>southGallery(m))
  m.box(26.83,h-.099,21.138,39.019,.151,13.056,0x9ca1ab)
  m.box(18.433,h-.061,13.365,22.095,.177,3.615,0x9ca1ab)
  for(const [x,z,w,d] of [[26.82,27.51,39.08,.29],[7.544,19.635,.311,16.316],
    [23.904,19.631,.245,16.089],[37.911,14.918,16.32,.262],[18.611,11.715,22.801,.277]])
    m.box(x,h-.091,z,w,.927,d,0xe2e1d9,Skin.panel)
  m.box(15.248,h,17.68,6.212,.916,3.541,0xd6d4cc,Skin.panel)
  for(const u of [11.967,18.493])m.box(u,h+.129,17.691,.247,.574,3.83,0x868f8f,Skin.louver)
  m.box(15.23,h+.913,17.704,6.513,.091,3.736,0xc8ccc9)
}

function mathematicsWing(m:Model) {
  // The green roof turns twice to reach the front corner. The lower white
  // bridge on its left remains flat. The top glass runs just below the tiles.
  for(const [l,r,b,f,dh] of [
    [-29.754,43.394,-36.171,-19.254,0],[27.716,58.942,-29.093,-9.562,.023],
    [52.199,67.018,-24.931,27.593,.054],[46.282,66.997,12.159,27.685,.083],
  ]){
    const w=r-l,d=f-b,h=mathEave+dh
    m.at((l+r)/2,0,(b+f)/2,0,()=>{
      const setback=f>27?.506:0
      m.box(0,-.691,-setback/2,w,bridgeLevel+.685+dh,d-setback,white,Skin.panel,.848)
      m.at(0,bridgeLevel+dh,0,0,()=>{
        m.box(0,-.321,0,w-.536,h-bridgeLevel+.46,d-.536,0x203b41)
        facade(m,w-.445,d-.445,size=>{
          m.wall(0,0,.044,size,h-bridgeLevel-.39,0x324956,Skin.curtain,Math.round(size/1.612),2)
          m.box(0,.217,0,size,.186,.416,0x657a77)
        })
      })
    })
  }
  mathRoof(m)
  m.at(6.842,0,-36.184,Math.PI,()=>windows(m,72.918,17))
  m.at(-.966,0,-19.235,0,()=>windows(m,57.004,14,3))
  m.at(40.042,0,-9.537,0,()=>windows(m,23.945,6,3))
  m.at(51.189,0,-29.113,Math.PI,()=>windows(m,15.284,4))
  m.at(52.192,0,1.266,-Math.PI/2,()=>windows(m,21.537,5,3))
  m.at(67.037,0,1.416,Math.PI/2,()=>windows(m,51.719,13))
  m.at(0,0,27.692,0,()=>southCorner(m))
  m.at(63.217,0,-24.984,Math.PI,()=>{
    m.wall(0,1.041,0,7.258,15.946,0x626e6d,Skin.louver)
  })
}

export function leijun({m}:Context){
  robotTower(m)
  mathematicsWing(m)
  southBridge(m)
  courtyard(m)
  technologyGate(m)
  m.box(-.21,-.091,-1.702,48.661,.192,27.147,0xb9b6ad,Skin.paving)
  for(const s of sides)m.slab(-.254,.113,s*10.398-1.753,47.641,.332,0xaaa79c,Skin.granite)
}
