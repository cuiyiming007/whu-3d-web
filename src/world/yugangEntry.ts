import { Model, Skin } from './mesh.ts'
import { type V2, type V3, lerp, random } from './math.ts'
import { line, sides } from './details.ts'
import { doors } from './collegeSites.ts'
import { eastDoor, eastRamp, eastRise, plantingBeds, piers, pierDepth, canopyTop, soffit, front, rear, passages, westApproach, eastApproach } from './yugangPlan.ts'
import { pave } from './pavement.ts'
import { donorSign } from './yugangSign.ts'
import { visitor } from './grounds.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'

const cladding=0xf4eee3,stone=0xbab3a7,frame=0x292f32
const h=.087+eastDoor.rise

function glazedDoor(m:Model){
  const {glass}=doors.yugang
  m.at(0,h,glass,0,()=>{
    // Three fixed lights on either side. Each pair of door leaves
    // aligns with one of the four wider panes above the lintel.
    const gap=1.147,leaf=.892,edge=gap/2+leaf*4,w=edge*2+6*gap,lintel=2.864
    m.wall(0,0,.021,w,8.069,0x2e4b5a,Skin.curtain,1,1,.79)
    m.wall(0,4.021,.039,w,1.018,0x65a2b2,Skin.curtain,1,1)
    for(const y of [lintel,4.006,5.039,6.159,7.382])
      m.box(0,y,.079,w,.071,.119,frame)
    for(const s of sides) {
      const x=(gap/2+leaf*2)*s
      for(const u of [gap/2,gap/2+2*leaf,edge,edge+gap,edge+2*gap,edge+3*gap])
        m.box(u*s,lintel,.082,.065,8.109-lintel,.117,frame)
      m.wall(x,.014,.166,leaf*4,lintel,0x273c44,Skin.curtain,4,1)
      line(5,leaf*4,u=>m.box(x+u,.019,.188,.073,lintel-.034,.133,0x494b48))
      for(let i=0;i<3;i++){
        const pane=gap,a=(edge+pane*(.5+i))*s
        m.wall(a,0,.076,pane,lintel,i?0x546e7d:0x638991,Skin.curtain,1,2)
        m.box(a,lintel/2,.132,pane,.057,.099,frame)
        m.box(a+s*pane*.5,0,.128,.084,lintel,.117,frame)
      }
      m.detail(()=>{
        for(const j of sides)for(const t of sides){
          const u=x+leaf*j+.119*t
          m.box(u,.827,.341,.043,.794,.053,0xcbc9be)
          for(const a of [.864,1.594])m.box(u,a,.266,.043,.039,.146,0xcbc9be)
        }
      })
    }
    m.box(0,lintel-.032,.157,8.423,.109,.214,0x727376)
    m.wall(0,.009,.182,gap-.082,lintel-.061,0x263a49)
    m.wall(0,1.416,.194,gap-.081,1.38,0x577593,Skin.panel,1,1)
    m.label(0,2.084,.204,.747,1.185,'东\n门','#cad4e3','transparent')
    m.detail(()=>{
      line(76,w-.05,u=>m.wall(u,5.124,.045,.025,1.007,0x5d655f))
      m.box(0,6.104,.084,w,.049,.082,0x444547)
      // The vent above the sign is tipped outward, leaving a dark gap.
      const u=gap/2+leaf*3
      m.wall(u,6.191,.078,leaf*2-.092,1.178,0x14252b)
      m.quad([u-leaf+.044,6.422,.394],[u+leaf-.044,6.422,.394],
        [u+leaf-.044,7.349,.093],[u-leaf+.044,7.349,.093],0x325264,Skin.curtain)
      m.box(u,6.385,.384,leaf*2-.054,.069,.08,0x4c5960)
    })
  })
}

function canopy(m:Model){
  for(const [i,x] of piers.entries()){
    m.box(x,.063,pierDepth/2,1.001,soffit,pierDepth,cladding,Skin.panel)
    m.box(x,1.438,pierDepth+.032,.897,5.862,.084,0xfffcf4)
    m.label(x,6.172,pierDepth+.094,.771,2.237,'武\n汉\n大\n学','#9d1e2c','transparent')
    m.label(x,3.28,pierDepth+.096,i?.677:.746,3.26,
      (i?'地球与空间科学技术学院':'电子信息学院').split('').join('\n'),'#222427','transparent')
  }
  // The raised cap projects on all three sides. Keep the front edge
  // continuous where the six coffers meet the two engaged columns.
  m.box(0,soffit+.348,1.476,17.04,1.007,3.012,cladding,Skin.panel)
  m.box(0,canopyTop-.487,1.635,17.674,.487,3.384,0xf7f1e5,Skin.panel)
  m.box(0,9.646,3.134,17.495,.079,.302,0xb4a995)
  m.box(0,9.409,3.089,17.263,.087,.169,0xc6bfb3)
  line(7,16.711,x=>m.box(x,soffit,1.476,.247,.371,2.946,cladding))
  m.box(0,soffit,2.937,17.043,.371,.32,cladding,Skin.panel)
  donorSign(m)
}

function approach(m:Model) {
  const {width,landing,front:foot,run}=doors.yugang
  m.box(0,-.254,landing/2,width,.254+h,landing,stone,Skin.granite)
  for(let i=0;i<2;i++){
    const y=.087+eastDoor.rise*(i+1)/2
    m.box(0,-.271,foot-run*(.25+.5*i),width,.271+y,run*.5+.016,i?0xc2bbae:0xbab6ab,Skin.granite)
    m.box(0,y-.038,foot-i*run*.5,width,.04,.068,0xd8d1c7)
  }
  // A ramp to the south side of the steps, with a folded steel handrail.
  const {l:b,r:a,n,s}=eastRamp
  m.quad([b,eastRise(b),n],[b,eastRise(b),s],[a,h,s],[a,h,n],stone,Skin.granite,a-b,s-n)
  for(const z of [n,s]){
    m.quad([b,-.16,z],[a,-.16,z],[a,h,z],[b,eastRise(b),z],0x9b9992)
    const p=(i:number,y:number):V3=>[lerp(b,a,i/5),eastRise(lerp(b,a,i/5))+y,z]
    for(let i=0;i<=5;i++)m.beam(p(i,0),p(i,.929),.037,0xaaab9d,5)
    for(const y of [.355,.92])m.beam(p(0,y),p(5,y),.04,0xb9bbad,6)
  }
}

export function lobby(m:Model){
  m.at(eastDoor.x,0,eastDoor.z,0,()=>{
    approach(m)
    glazedDoor(m)
    canopy(m)
  })
  const ran=random(3481)
  for(const [l,r] of plantingBeds){
    m.slab((l+r)*.5,.157,front+2.419,r-l,4.816,0x788d39,Skin.lawn)
    m.box((l+r)*.5,.01,19.517,r-l,.225,.167,0xaaa294,Skin.stone)
    m.detail(()=>{
      for(let u=l+.703;u<r-.214;u+=.793){
        for(const z of [15.578,18.848])m.ellipsoid(u,.149,z,.631,.634+ran()*.237,.623,
          ran()>.53?0x58753a:0x738d43,7,4,true,Skin.foliage)
        if(ran()>.57)continue
        m.column(u,.086,17.74,.069,1.57,0x5c5444,5)
        m.ellipsoid(u,1.824,17.74,.789,.652+ran()*.38,.736,ran()>.377?0x516a37:0x6d3d3a,8,6,false,Skin.foliage)
      }
    })
  }
  visitor(m,5.627,.081,21.692,1.147,0xd9dace)
  visitor(m,23.968,.071,20.256,2.682,0x9e6846)
}

export function eastGarden(m:Model,r:Relief,surface:WalkingSurface){
  const f=doors.yugang.site
  const path=(pts:V2[],dy=.054,color=0xc9bfab,skin:number=Skin.paving)=>
    pave(m,r,pts.map(p=>f.world(...p)),dy,color,skin)
  const slab=(l:number,a:number,u:number,b:number,dy=.054,tint=0xbab4aa)=>
    path([[l,a],[u,a],[u,b],[l,b]],dy,tint)
  for(const x of [-40.491,-31.121])slab(x-1.882,37.003,x+1.882,42.458,.077,0xd0c7ae)
  slab(-50.338,41.547,-24.278,42.791,.071,0xc2bead)
  slab(-28.73,rear,-9.56,front,.054,0x858884)
  slab(32.187,rear,39.098,front,.054,0x878986)
  path([[-28.642,front],[38.449,front],[39.723,29.822],[-28.615,54.852]])
  // Dark paving under the two spans. The kerbs on the southern drive
  // continue beyond the front row of piers, narrowing at the crossing.
  for(const [j,u] of passages.entries()){
    const w=j?2.047:3.411
    slab(u-w,rear,u+w,front,.081,0x707774)
    for(const s of sides)slab(u+s*w-.086,rear,u+s*w+.08,front,.093,0x5e625f)
  }
  const approach=(pts:V2[],widths:number[])=>{
    for(let i=1;i<pts.length;i++){
      const at=(j:number,s:number):V2=>[pts[j][0]+s*widths[j],pts[j][1]]
      path([at(i-1,-1),at(i-1,1),at(i,1),at(i,-1)],.081,0xafa99e)
    }
  }
  approach(westApproach,[2.1,2.414,3.19,3.411])
  approach(eastApproach,[3.411,3.281,2.937,2.244,2.1])
  approach([[36.4,-45.727],[passages[1],rear]],[2.1,2.047])
  approach([[passages[1],front],[35.9,25.5]],[2.047,2.1])
  path([[-11.562,31.536],[16.617,31.536],[21.313,33.374],[-17.698,46.497],[-15.337,33.25]],.088,0x829b54,Skin.lawn)
  // Recently planted plane trees along the edge of the narrow roadside lawn.
  for(const x of [-14.236,-7.774,-1.843,6.883,13.64]){
    const [a,b]=f.world(x,39.067-x*.323)
    m.at(a,r.meshHeight(a,b)+.061,b,f.yaw,()=>{
      m.column(0,0,0,.096,1.527,0x467262,7)
      m.column(0,1.493,0,.095,1.019,0x948773,7,.075)
      for(const s of sides) {
        m.beam([0,2.228,0],[s*.68,3.385,.24],.067,0x736758,5,.035)
        m.ellipsoid(s*.607,3.715,.24,.926,.899,.839,s>0?0x87a652:0x778e49,8,6,false,Skin.foliage)
      }
      m.ellipsoid(-.16,3.884,-.436,1.213,1.123,1.136,0x739340,9,6,false,Skin.foliage)
    })
    surface.obstacle(a,b,.318)
  }
  // Yellow fire access box in the space between the two planted beds.
  const a=20.01,b=28.852,l=-11.726,u=32.31,gold=0xd5ae51
  for(const x of [l,u])slab(x-.076,a,x+.076,b,.121,gold)
  for(const z of [a,b])slab(l,z-.074,u,z+.074,.121,gold)
  for(const s of sides)for(let j=l-(b-a);j<u;j+=2.38){
    const x=Math.max(j,l),t=Math.min(u,j+b-a)
    const p=(q:number,y:number):V2=>[q,(s>0?a:b)+s*(q-j)+y]
    path([p(x,-.067),p(t,-.067),p(t,.067),p(x,.067)],.122,gold,0)
  }
}
