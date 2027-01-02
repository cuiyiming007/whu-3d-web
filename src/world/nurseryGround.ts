import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { type Model, Skin } from './mesh.ts'
import { type V2 } from './math.ts'
import { garden, red } from './nurseryPlan.ts'
import { glazedGallery } from './nursery.ts'
import { roundPier, stairTower } from './nurseryTower.ts'
import { pave } from './pavement.ts'

function gallery(m:Model,p:number){
  // Look into the angle of the court. The first pierced gable faces
  // the track, the second is at right angles and leads into the turret.
  const h=p*3+.51
  m.box(-23.18,-1.36,-9.42,4.586,1.335+h,11.396,0x90463c,Skin.render)
  m.box(-23.24,h-.29,-9.352,4.626,.296,10.754,0x8c8272,Skin.membrane)
  m.at(-12.809,0,-4.096,Math.PI,()=>{
    glazedGallery(m,16.424,p)
    m.at(-.376,0,1.754,0,()=>roundPier(m,p,3.112))
  })
  m.at(-20.799,0,-9.437,Math.PI/2,()=>{
    glazedGallery(m,9.388,p)
    m.at(-.036,0,1.687,0,()=>roundPier(m,p,3.172))
  })
  // The red lintel continues over the first-floor landing to the west wing.
  m.box(-24.081,p-.322,-15.547,4.456,.443,2.887,red,Skin.render)
  m.box(-24.157,p+.132,-14.425,3.927,2.786,.276,0xa79273,Skin.render)
  m.box(-24.03,p*2-.129,-15.552,4.011,.239,2.899,red,Skin.render)
  m.box(-24.201,p+1.024,-16.791,3.344,.069,.082,0x393c3b)
  m.detail(()=>line(22,3.326,x=>m.box(x-24.201,p+.086,-16.791,.041,.957,.041,0x807868)))
  stairTower(m,p)
  // Flanking wall to the left of the curved stair.
  m.box(-4.559,-.812,-6.91,.676,1.226+p*3,3.879,red,Skin.render)
  for(let j=0;j<3;j++)m.box(-4.559,p*j+.785,-8.865,.473,1.788,.064,0x6b6c61,Skin.glass)
  // Shallow tiled shelter between the square western wing and the main block.
  m.box(-27.193,-.776,-5.057,8.464,4.682,2.614,0xbd9771,Skin.render)
  for(const k of sides){
    const z=-5.108+k*1.719
    m.at(-27.173,3.514,z,k<0?Math.PI:0,()=>{
      m.quad([-4.467,0,0],[4.467,0,0],[4.467,.917,-1.719],[-4.467,.917,-1.719],0x805240,Skin.flatTile)
      m.box(0,-.097,0,8.966,.11,.193,0x604539)
    })
  }
}

// The trees, west edge of the loop and paved walk overlap in the cadastral
// drawing. Keep a continuous strip above the rendered terrain triangles.
function track(m:Model,b:Block){
  const paint=(poly:V2[],h:number,c:number,skin:number=Skin.track)=>
    pave(m,b.relief,poly.map(p=>garden.world(...p)),h,c,skin)
  const rect=(l:number,r:number,n:number,s:number,h:number,c:number,skin:number=Skin.track)=>
    paint([[l,n],[r,n],[r,s],[l,s]],h,c,skin)
  rect(-21.47,-3.782,-21.437,-3.855,.149,0x668e99,Skin.court)
  rect(-35.238,-24.281,-41.611,-20.437,.12,0x819393,Skin.court)
  rect(-4.912,34.522,-38.626,-8.622,.146,0x96897e)
  rect(-24.717,-6.189,-35.519,-20.828,.109,0xc4a68a,Skin.court)
  const x=14.151,z=-27.733,run=8.459,inner=5.417
  const ring=(r:number):V2[]=>sides.flatMap(s=>Array.from({length:21},(_,i)=>{
    const a=i*Math.PI/20
    return [x+s*(run+r*Math.sin(a)),z+s*r*Math.cos(a)] as V2
  }))
  paint(ring(inner+4.169),.166,0xbd5543)
  paint(ring(inner),.187,0xd4ab96)
  for(let j=0;j<=4;j++){
    const r=inner+.953*j,l=ring(r-.035),u=ring(r+.035)
    for(let i=0,k=l.length-1;i<l.length;k=i++)paint([l[k],l[i],u[i],u[k]],.203,0xf5e4c5,Skin.plain)
  }
  for(let j=0;j<4;j++){
    const a=x+run-j*1.379,v=z+inner+j*.953
    rect(a-.043,a+.043,v,v+.953,.219,0xffefd4,Skin.plain)
  }
}

export function nurseryGround(m:Model,b:Block){
  track(m,b)
  m.at(garden.x,b.y,garden.z,garden.yaw,()=>{
    gallery(m,b.pitch)
    // Raised flag base at the head of the straight, behind the track.
    const [x,z]=garden.world(12.513,-39.361),a=b.relief.meshHeight(x,z)-b.y+.105
    m.box(12.513,a-.321,-39.361,8.211,.496,2.38,0x7e786e,Skin.ashlar)
    for(let j=0;j<3;j++)
      m.box(12.513,a+.166+.147*j,-39.506-.175*j,7.963,.151,2.051-.35*j,0x989182,Skin.stone)
    m.column(12.513,a+.443,-39.822,.066,8.689,0xb6b7b5,10,.041,Skin.metal)
    m.column(12.513,a+8.42,-39.822,.089,.649,0xc5442c,10,.04)
  })
}
