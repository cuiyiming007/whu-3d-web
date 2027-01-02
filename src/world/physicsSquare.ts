import { Model, Skin } from './mesh.ts'
import { Frame, type V2, random } from './math.ts'
import { doors } from './collegeSites.ts'
import { bust, expansion, rightGap, westPhysics, westPitch } from './physicsPlan.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import { bicycle } from './grounds.ts'
import type { Relief } from './terrain.ts'
import { board, eastBoard } from './physicsNew.ts'
import { pedestal } from './physicsMemorial.ts'
import type { WalkingSurface } from './walking.ts'

export function physicsForecourts(m:Model,r:Relief,surface:WalkingSurface) {
  const site=doors.physics.site
  const rect=(l:number,n:number,u:number,s:number):V2[]=>[
    site.world(l,n),site.world(u,n),site.world(u,s),site.world(l,s)]
  const path=(l:number,n:number,u:number,s:number,dy=.053,color=0xb9b2a0,skin:number=Skin.paving)=>
    pave(m,r,rect(l,n,u,s),dy,color,skin)
  const hedge=(l:number,n:number,u:number,s:number,tint:number,h:number)=>{
    planting(m,r,rect(l,n,u,s),h,tint)
    for(let a=l+.326;a<u+.12;a+=.731)
      for(let v=n+.306;v<s+.117;v+=.734)surface.obstacle(...site.world(a,v),.399)
  }
  const place=(u:number,v:number,angle:number,draw:()=>void)=>{
    const p=site.world(u,v)
    m.at(p[0],r.meshHeight(...p)+.052,p[1],site.yaw+angle,draw)
  }
  // Paved area 1442753309 and its cutout around the bust.
  path(-93.935,-47.352,-71.699,-22.418)
  path(-79.843,-66.728,-71.557,-47.338)
  path(-83.581,-22.437,-61.798,-3.025,.052)
  path(-71.704,-25.88,-61.784,-22.419,.058)
  path(-93.85,-13.354,-83.517,-3.095,.054)
  path(-80.306,-3.036,-61.825,26.39,.056)
  path(-93.953,-22.364,-83.557,-13.289,.071,0x8c974e,Skin.lawn)
  const [a,b]=bust
  hedge(-93.259,-22.124,-84.073,-20.313,0x8b433b,1.069)
  hedge(-93.259,-15.524,-84.073,-13.545,0x89493b,1.069)
  hedge(-84.519,-20.74,-83.534,-14.863,0x6e7939,.89)
  place(a,b,-Math.PI/2,()=>{
    pedestal(m)
    // Hold the lawn level at the base of the inscription while the
    // pavement drops towards Technology Road. The lamp faces the tablet.
    m.box(0,-.615,3.02,4.781,.496,.309,0xbdb59f,Skin.granite)
    m.box(0,-.138,3.03,4.821,.076,.361,0xe6dcca)
    m.quad([-2.416,-.1,3.015],[2.416,-.1,3.015],[2.416,.074,.582],[-2.416,.074,.582],0x9cac55,Skin.lawn,4.83,2.434)
    m.box(0,-.066,2.916,.373,.147,.076,0x5b6469)
    m.box(0,.035,2.895,.385,.149,.098,0xd0d3cd)
    m.wall(0,-.049,2.966,.301,.055,0xa9a9a3)
  })
  surface.obstacle(...site.world(a,b),1.353)
  for(const dz of [-1.644,-.824,0,.824,1.644])surface.obstacle(...site.world(a-2.51,b+dz),.719)
  for(const v of [-56.538,-45.25,-25.531]){
    place(-78.546,v,-Math.PI/2,()=>{
      m.box(0,-.145,0,2.613,.452,2.595,0xb8ae94,Skin.granite)
      m.slab(0,.315,0,2.365,2.364,0x77633c)
    })
    surface.obstacle(...site.world(-78.546,v),1.023)
  }
  for(let i=-4;i<=3;i++){
    const v=westPhysics.z+i*westPitch
    path(-92.91,v-.075,-73.998,v+.075,.07,0x9c968a)
  }
  path(-1.111,-51.086,2.146,42.512,.067)
  path(-6.113,39.061,-1.082,42.569,.069)
  path(-6.115,42.561,2.136,49.32,.071)
  path(-6.126,49.313,2.116,54.984,.066)
  path(-45.194,7.968,2.075,10.195,.07)
  path(rightGap-.127,9.415,expansion.r,42.579,.064,0x9b958a)
  path(2.088,-12.021,42.238,-2.069,.067)
  path(2.144,42.536,57.968,57.044,.058)
  path(8.237,expansion.s,rightGap-.164,48.921,.072,0x89a65c,Skin.lawn)
  // Grass-block parking between the infill and the south drive.
  for(const [l,t,n,count] of [[8.239,rightGap-.187,48.958,7],[5.418,45.587,61.811,14]]){
    path(l,n,t,n+7.67,.073,0xc6bca2,Skin.grassPaver)
    for(let i=0;i<=count;i++){
      const u=l+(t-l)*i/count
      path(u-.066,n,u+.066,n+7.794,.082,0xebdfbf)
    }
  }
  path(57.904,54.761,63.508,56.886,.061)
  place(board.x,board.z,0,()=>eastBoard(m))
  const bed=new Frame(board.x,board.z,board.edge)
  for(let u=-4.529;u<3.1;u+=.746)for(let v=-1.527;v<2.909;v+=.71)
    surface.obstacle(...site.world(...bed.world(u,v)),.48)
  m.detail(()=>{
    const rand=random(151)
    for(let i=0;i<7;i++) {
      const u=51.937+i*.806,v=46.176+rand()*.791
      place(u,v,.671*rand(),()=>bicycle(m,[0x57595c,0x3e7380,0xa9613b][i%3],i%2===0))
      surface.obstacle(...site.world(u,v),.442)
    }
  })
}
