import { Model, Skin } from './mesh.ts'
import { engineeringPortal } from './engineeringPortal.ts'
import { type V3 } from './math.ts'
import { ADMIN, ADMIN_BASE } from './terrain.ts'
import { engineering as plan } from './engineeringPlan.ts'
import { facade, line, sides, stairs, turns, windowBay } from './details.ts'
import { canted, cement, cloudRail, limestone } from './heritage.ts'
import { glassTop, engineeringLights, galleryEdge, postLines } from './engineeringRoof.ts'
import { galleryRail } from './engineeringGallery.ts'
import { observatory } from './engineeringTowers.ts'
import { steelWindows } from './engineeringWindows.ts'
import { streetGarden } from './engineeringGardens.ts'
import { stairRail } from './engineeringStairs.ts'
export { engineeringWings } from './engineeringWings.ts'

const {half,entry,deck,front,bottom,stair,width,tower,towerZ}=plan
const wall=0xd9cbb5,pier=0xe1d5bf,stone=0xc6b7a1,metal=0x4f5353
const centerZ=plan.center,halfDepth=entry-centerZ

function atrium(m:Model) {
  m.at(0,0,centerZ,0,()=>{
    const w=half*2,d=halfDepth*2
    canted(m,16.085,w,d,.806,1.792,wall,Skin.washed,.744,1.234)
    canted(m,16.891,w-1.42,d-1.42,.221,1.237,cement)
    canted(m,17.112,w-1.522,d-1.522,.39,1.236,pier)
    facade(m,w,d,(width,i)=>{
      const cut=1.792,a=width/2-cut,cap=16.085,base=deck-.386
      m.quad([a,base,0],[a+cut,base,-cut],[a+cut,cap,-cut],[a,cap,0],wall,Skin.washed,cut*Math.SQRT2,cap-base,.858)
      if(i===2) {
        m.wall(0,base,0,2*a,cap-base,wall,Skin.washed,2*a,cap-base,.858)
        line(7,20.769,x=>windowBay(m,x,13.138,0,1.873,1.803,metal,3,2))
        return
      }
      const front=i===0
      for(const s of sides)steelWindows(m,s*(front?6.368:6.579),front?6.144:6.478,front)
      const x=front?0:(i===1?.31:-.31)
      m.at(x,0,0,0,()=>engineeringPortal(m,front,-a-x,a-x,cap,wall))
      if(!front){
        m.wall(0,14.613,.017,6.413,.184,cement)
        m.wall(0,14.777,.019,width-15,.228,pier)
      }
    })
    m.box(0,17.482,0,23.134,3.459,23.134,stone,Skin.render)
    facade(m,23.134,23.134,()=>{
      const z=galleryEdge-11.567
      engineeringLights(m,false)
      galleryRail(m,z)
      for(const x of postLines){
        m.box(x,17.459,z-.778,.248,2.911,.239,stone)
        m.box(x,20.22,z-.774,.428,.248,.462,pier)
      }
      line(42,24.238,x=>m.box(x,20.378,.835,.197,.246,1.292,cement))
    })
    glassTop(m)
  })
}

function lamp(m:Model) {
  const black=0x3d4142
  m.column(0,.068,0,.177,.412,black,10,.123)
  m.column(0,.474,0,.1,3.213,black,8,.064)
  m.column(0,3.586,0,.118,.992,black,10,.061)
  m.ellipsoid(0,4.732,0,.224,.227,.224,0xffedd1,10,6)
  for(const yaw of turns)m.at(0,0,0,yaw,()=>{
    m.beam([0,3.935,0],[0,4.037,.628],.048,black,5)
    m.column(0,4.029,.629,.084,.166,black,6,.116)
    m.ellipsoid(0,4.35,.629,.196,.201,.196,0xfff4df,9,5)
    m.detail(()=>{
      m.beam([0,3.64,0],[0,3.98,.469],.034,black,5)
      m.beam([0,3.972,.536],[0,3.833,.649],.024,black,5)
    })
  })
}

function stairPair(m:Model) {
  const opening=3.079,inner=stair-width/2
  // A shallow segmental arch ends in two small steps above each pier.
  const arc:V3[]=[]
  const y=3.071
  for(let i=-10;i<=10;i++){
    const f=i/10
    arc.push([f*2.647,y-.313*f*f,front])
  }
  for(const [x,h] of [[2.653,2.633],[2.775,2.578],[2.842,2.511],[2.904,2.418],
    [2.93,2.277],[3.016,2.262],[3.023,2.147],[opening,2.096]]){
    arc.push([x,h,front])
    arc.unshift([-x,h,front])
  }
  const back=([x,h]:V3):V3=>[x,h,17.327]
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i]
    m.quad(a,b,[b[0],deck,front],[a[0],deck,front],wall,Skin.washed)
    m.quad(b,a,back(a),back(b),cement)
    m.beam(a,b,.024,limestone,4)
  }
  m.slab(0,deck,(17.32+front)/2,opening*2,front-17.32,limestone,Skin.paving)
  // The ground-level entrance sits under the landing. Pale plaster
  // splays on either side of a darker metal gate, two risers behind the
  // mouth of the arch. Leave the lower, open approach free of steps.
  m.wall(0,.078,17.35,6.156,3.031,0xbfb7aa,Skin.render)
  m.wall(0,.093,17.353,6.152,.731,0x7b756e)
  m.wall(0,.391,17.371,3.852,2.722,0x32343b)
  line(3,2.533,x=>{
    m.wall(x,.638,17.387,1.174,1.951,0x3d4549,Skin.glass,4,3)
    m.wall(x,2.657,17.388,1.174,.369,0x3a4346,Skin.glass,4,1)
    m.detail(()=>{
      m.wall(x,.425,17.414,1.153,.209,0x434243,Skin.grille,5,1)
      line(6,1.012,u=>m.box(x+u,.525,17.407,.029,2.531,.042,metal))
      for(const h of [.638,1.097,2.582])m.box(x,h,17.425,1.238,.046,.052,0x646462)
    })
  })
  m.box(0,.108,17.606,4.157,.178,.621,0x756f65,Skin.granite)
  m.box(0,.251,17.494,3.976,.188,.376,0x746f69,Skin.granite)
  const r=5.042,b=bottom+.282
  m.slab(0,.128,(front+b)/2,2*r,b-front,0xc2b299,Skin.paving)
  // Bake in the light falloff inside the opening, also visible when
  // distant shadow maps cannot resolve the gap under the arch.
  const tiles=(x:number,w:number,y:number,col:number)=>{
    const k=m.index()
    for(const s of [1,0])for(const f of [-1,1]){
      const z=s?front:17.328
      m.vertex([x+f*w/2,y,z],[0,1,0],s?col:0x6a635b,Skin.paving,w*(f+1)/2,b-z)
    }
    m.face(k,k+1,k+3)
    m.face(k,k+3,k+2)
  }
  tiles(0,opening*2,.128,0xc2b299)
  m.slab(0,.137,(front+b)/2,.448,b-front,0x978877,Skin.granite)
  tiles(0,.448,.137,0x978877)
  m.box(0,deck-.478,front+.019,2*inner,.103,.096,stone)
  m.box(0,deck-.112,front+.018,2*inner,.147,.162,limestone)
  m.wall(-3.912,2.069,front+.063,.769,.507,0x524c43)
  m.detail(()=>{
    m.wall(-3.912,2.123,front+.071,.65,.398,0x443e37,Skin.grille,7,1)
    m.box(3.664,deck-.658,front+.084,.126,.176,.198,limestone)
    m.ellipsoid(3.664,deck-.681,front+.107,.086,.084,.083,metal,9,4)
  })
  stairRail(m)
  for(const s of sides) {
    m.platform(s*(inner+opening)/2,.007,(17.32+front)/2,inner-opening,deck-.007,front-17.32,pier,Skin.ashlar,limestone,Skin.paving)
    const h=deck-.102,run=bottom-front,steps=24,x=stair*s
    for(let i=0;i<steps;i++){
      const z=bottom-(i+.5)*run/steps
      m.box(x,.061,z,width,.041+h*(i+1)/steps,run/steps+.01,0x807971,Skin.granite,.715,true)
    }
    m.at(s*4.178,0,bottom+.059,0,()=>lamp(m))
    m.box(s*6.799,deck-.094,front+.024,3.772,.124,.279,cement,Skin.paving)
    // Two dark strips inlaid in the terrace paving turn towards the
    // landing. These are flush with the paving, never a collision step.
    const stoneBand=(x:number,z:number,u:number,v:number)=>{
      const dx=u-x,dz=v-z
      m.at(s*(x+u)/2,deck+.019,(z+v)/2,Math.atan2(s*dx,dz),()=>{
        m.slab(0,0,0,.287,Math.hypot(dx,dz)+.116,0x786457,Skin.granite)
      })
    }
    stoneBand(4.769,15.043,6.389,19.412)
    stoneBand(6.389,19.412,17.594,19.412)
    stoneBand(17.594,19.412,13.362,13.643)
  }
}

function podium(m:Model) {
  // Basement plinth open beneath the front landing. The short pair of
  // flights faces the building, the longer return flights face the field.
  const inner=stair-width/2
  const r=plan.rear
  m.platform(0,-.671,(17.32-r.head)/2,92.06,deck+.671,17.32+r.head,0xab9481,Skin.rubble,0xe5dac7,Skin.paving,.77)
  stairPair(m)
  for(const s of sides) {
    m.platform(s*(inner+46.03)/2,-.624,(17.32+front)/2,46.03-inner,deck+.624,front-17.32,
      0xa69783,Skin.rubble,limestone,Skin.paving,.768)
    m.platform(s*20.734,-.371,23.71,12.956,deck+.371,5.336,0xa6927e,Skin.rubble,0x819955,Skin.lawn)
    cloudRail(m,[s*14.654,deck,26.322],[s*27.421,deck,26.322],5)
    for(const z of [-7.968,9.493]){
      const d=z>0?14.924:10.106
      m.platform(s*21.626,deck,z,7.572,.198,d,limestone,0,0x78914a,Skin.lawn)
      for(const k of sides) {
        m.box(s*21.626+k*3.689,deck+.052,z,.194,.183,d,limestone,Skin.granite)
        m.box(s*21.626,deck+.052,z+k*(d/2-.097),7.185,.183,.194,limestone,Skin.granite)
      }
      for(const k of sides) {
        m.box(s*21.626+k*3.049,deck+.219,z,.848,.635,d-.594,0x617c41,Skin.foliage)
        m.box(s*21.626,deck+.219,z+k*(d/2-.723),6.412,.648,.811,0x6b873e,Skin.foliage)
      }
    }
    // Slotted drain in line with the four red leaves of the side door.
    const x=s*30.394,z=plan.alley.axis
    m.quad([x-15.15,deck+.018,z+.114],[x+15.15,deck+.018,z+.114],
      [x+15.15,deck+.018,z-.114],[x-15.15,deck+.018,z-.114],0x67645f,Skin.grille,340,1)
    m.box(44.031*s,-.294,21.162,3.97,deck+.294,.452,limestone)
    stairs(m,plan.path*s,.126,bottom,3.843,deck-.126,bottom-21.385,23,false,-.115)
    m.at(s*r.flight,0,0,Math.PI,()=>{
      stairs(m,0,.103,r.foot,3.821,deck-.103,r.foot-r.head,23,false,-.061)
      cloudRail(m,[-s*1.775,.103,r.foot],[-s*1.775,deck,r.head],3,false)
    })
    const {edge,foot,half,steps}=plan.cross
    m.at(0,0,z,s*Math.PI/2,()=>{
      stairs(m,0,.103,foot,half*2,deck-.103,foot-edge,steps,false,-.137)
      for(const t of sides){
        const u=t*(half-.146)
        // On the east side the garden edge is a low coping. The cloud
        // posts follow the other edge, in line with the gallery rail.
        if(s>0||t>0)cloudRail(m,[u,deck,edge-.135],[u,.103,foot],3,false)
        m.beam([u,deck+.044,edge-.081],[u,.133,foot],.149,limestone,4)
      }
    })
    cloudRail(m,[s*45.846,deck,-r.head],[s*45.846,deck,z-half-.146],6,false)
    cloudRail(m,[s*45.846,deck,z+half+.146],[s*45.846,deck,21.363],6,false)
  }
  m.at(0,0,0,Math.PI,()=>{
    m.slab(0,.074,32.478,84.084,8.51,0xb5ae96,Skin.grassPaver)
    m.slab(0,.093,33.998,8.691,7.614,0xbbb1a2,Skin.paving)
    m.slab(0,.097,30.742,13.358,1.141,0xb1a794,Skin.granite)
  })
}

export function administration(m:Model) {
  m.at(ADMIN.x,ADMIN_BASE,ADMIN.z,ADMIN.yaw,()=>{
    podium(m)
    streetGarden(m)
    atrium(m)
    for(const s of sides)m.at(s*tower,0,towerZ,0,()=>observatory(m,s))
  })
}
