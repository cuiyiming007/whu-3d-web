import { schoolName } from './campusLettering.ts'
import { Model, Skin } from './mesh.ts'
import { band, base, foldedRoof, glass, panes, plaster, steel, trim, turns, windows } from './songyuanParts.ts'
import { songyuanCourt } from './songyuanCourt.ts'
import { north, southRise, front, porch, hallWidth, drum, undercroft, piers, pierRows, clearance, gallery, entryWidth, pavilionWidth, pavilions, songyuan } from './songyuanPlan.ts'

function pavilion(m:Model,s:number){
  const x=s*pavilions,z=-51.8535,w=pavilionWidth,d=20.907
  m.box(x,-1.485,z,w,2.025,d,base,Skin.granite)
  m.box(x,.54,z,w,8.986,d,plaster,Skin.panel)
  m.at(x,0,-62.307,Math.PI,()=>{
    windows(m,-s*6.958,.56,9.898,3,2,4.44)
    // Return the projecting window along the side facing the stairs.
    const u=s*6.31
    m.box(u,.073,.105,13.02,8.863,3.063,steel,Skin.panel)
    m.box(s*12.375,.16,-3.654,.82,8.551,4.961,steel,Skin.panel)
    panes(m,u,.366,1.676,12.436,8.284,12,2,true)
    m.at(s*12.827,0,-2.265,s*Math.PI/2,()=>{
      panes(m,0,.366,0,7.798,8.284,7,2,true)
    })
    for(const h of [.025,8.643]){
      m.box(u,h,0,13.373,.384,4.215,plaster,Skin.panel)
      m.box(s*12.19,h,-3.369,2.069,.37,6.208,plaster,Skin.panel)
    }
    m.box(-s*.134,.049,.735,.435,8.755,2.658,trim,Skin.panel)
  })
  for(const k of turns)m.at(x+k*w/2,0,z,k*Math.PI/2,()=>{
    if(k===s)windows(m,0,.51,17.014,4,2,4.422)
    else windows(m,-k*2.478,.51,12.136,3,2,4.422)
  })
  band(m,x,9.521,z,w-.216,d-.216,2.454)
  foldedRoof(m,x,z,12.382,w+3.529,d+3.119,2.109)
  m.box(x-.62,14.013,z,.818,.799,.921,base,Skin.panel)
}

function link(m:Model,s:number){
  // A tall row of fins turns a glazed link into a narrow strip when
  // looking straight through the gateway from the lake.
  const x=30.214*s
  m.box(x,-1.573,-25.13,18.369,10.532,32.583,base,Skin.panel)
  m.box(x,8.901,-25.13,18.664,.313,32.878,trim,Skin.panel)
  m.slab(x,9.221,-25.13,17.312,31.646,0x89a665,Skin.lawn)
  m.box(x,-1.29,-14.152,18.299,9.986,21.137,base,Skin.panel)
  m.slab(x,8.715,-9.37,18.127,11.397,0xbdb8aa,Skin.membrane)
  for(const k of turns){
    const outer=k===s
    m.at(x+k*9.185,0,outer?-22.67:-31.845,k*Math.PI/2,()=>{
      const w=outer?36.901:18.293
      panes(m,0,3.601,.076,w,4.311,Math.round(w/1.989),1,true)
      m.box(0,7.864,.16,w,.631,.481,steel,Skin.panel)
      m.wall(0,.268,.061,w,2.97,plaster,Skin.academic,Math.round(w/3.4),1)
    })
  }
}

function overpass(m:Model){
  const w=69.223,d=20.388,z=gallery+d/2,top=17.759
  m.box(0,clearance,z,w,top-clearance,d,plaster,Skin.panel)
  for(const s of turns){
    const x=s*(w+entryWidth)/4,a=(w-entryWidth)/2
    m.box(x,-1.33,z,a,clearance+1.404,d,base,Skin.panel)
    m.at(x,0,gallery,Math.PI,()=>{
      windows(m,s*3.831,.091,2.537,1,2,3.779)
      panes(m,s*8.02,.287,.094,5.221,7.487,4,2)
    })
    for(const v of pierRows){
      m.box(s*piers,-.482,v,1.442,clearance+.49,1.534,plaster,Skin.panel)
      m.box(s*piers,0,v,1.509,.653,1.612,base,Skin.panel)
    }
    m.at(s*w/2,0,z,s*Math.PI/2,()=>windows(m,0,8.381,17.914,4,2,4.372))
  }
  m.at(0,0,gallery,Math.PI,()=>{
    for(const s of turns)windows(m,s*26.298,8.16,15.741,4,2,4.437)
    const panel=33.875
    panes(m,0,9.183,.137,panel,6.831,34,2)
    m.box(0,8.662,.097,panel+.577,.414,.741,trim,Skin.panel)
    m.detail(()=>{
      for(const [y,n] of [[11.897,4],[15.365,3]])
        for(let j=0;j<n;j++)m.box(0,y+.218*j,.227,panel,.082,.229,steel)
    })
    m.at(0,13.937,.391,0,()=>schoolName(m,false,1.594,0xcb1c37))
  })
  // The open arch stops at the glazed vestibule. The court behind it
  // remains open to the sky, with dark galleries on all four faces.
  m.box(0,-1.236,(undercroft+drum)/2,30.76,9.479,drum-undercroft,steel,Skin.panel)
  m.at(0,0,undercroft,Math.PI,()=>{
    panes(m,0,.136,.014,28.21,7.882,22,2)
    m.wall(0,3.895,.143,21.33,1.159,plaster,Skin.panel)
    m.label(0,4.445,.15,8.383,.851,'工 学 部 第 一 教 学 楼','#b92834','transparent')
    for(let i=-2;i<=2;i++)m.wall(i*3.396,.11,.16,3.263,3.438,glass,Skin.glass,2,1)
  })
  m.slab(0,top+.014,z,w-.84,d-.844,0x909193,Skin.membrane)
  for(const s of turns){
    m.slab(s*31.368,top+.022,z,4.361,16.849,0x86a45a,Skin.lawn)
    m.box(s*34.493,top-.021,z,.241,.531,d,trim,Skin.panel)
    m.box(0,top-.028,z+s*(d/2-.105),w,.523,.224,plaster,Skin.panel)
  }
  band(m,0,top,-12.039,53.769,16.714,2.394)
  foldedRoof(m,0,-12.039,20.521,57.777,19.899,1.754)
}

function courtyard(m:Model){
  for(const s of turns){
    const x=22.932*s,z=9.244,d=25.763,w=15.712
    m.box(x,-1.36,z,w,18.933,d,plaster,Skin.panel)
    m.slab(x,17.604,z,w-3.127,d-3.118,0x8eae5f,Skin.lawn)
    m.at(x+s*w/2,0,z,s*Math.PI/2,()=>{
      windows(m,0,8.145,23.21,6,2,4.375)
      panes(m,-s*2.07,.026,.05,20.834,7.214,14,2)
    })
    m.at(15.071*s,0,18.747,-s*Math.PI/2,()=>{
      panes(m,0,7.945,.05,40.695,8.339,37,2)
      m.box(0,7.248,.116,40.896,.613,.516,trim)
      m.box(0,16.341,.116,40.72,.789,.462,trim)
    })
  }
  m.at(0,0,-1.897,0,()=>panes(m,0,7.967,.08,30.076,8.272,28,2))
  m.at(0,0,drum,0,()=>panes(m,0,.304,.091,30.886,7.571,24,2))
}

function southWing(m:Model,s:number){
  const x=s*55.833,z=51.0435,w=30.519,d=23.141
  m.box(x,4.997,z,w,7.285,d,base,Skin.granite)
  m.box(x,12.26,z,w,10.761,d,plaster,Skin.panel)
  for(const k of turns){
    m.at(x,0,z+k*d/2,k===1?0:Math.PI,()=>windows(m,0,southRise,25.531,5,4,3.745))
    m.at(x+k*w/2,0,z,k*Math.PI/2,()=>windows(m,0,southRise,19.917,4,4,3.745))
  }
  band(m,x,22.93,z,w-.115,d-.115,2.163)
  foldedRoof(m,x,z,25.389,w+3.314,d+3.226,2.156)
  m.box(s*37.647,5.263,51.262,6.593,16.939,15.085,steel,Skin.panel)
  for(const k of turns)m.at(s*37.647,0,51.262+k*7.542,k===1?0:Math.PI,()=>{
    panes(m,0,southRise,.027,5.5,13.323,5,4)
  })
}

function south(m:Model){
  const w=hallWidth,z=50.449,d=2*(front-z)
  m.box(0,4.816,z,w,7.573,d,base,Skin.granite)
  m.box(0,12.389,z,w,12.597,d,plaster,Skin.panel)
  m.at(0,southRise,front,0,()=>{
    for(const s of turns){
      windows(m,s*21.187,0,17.868,4,1,4.366)
      windows(m,s*14.895,4.146,29.79,7,2,4.146)
      windows(m,s*18.076,12.423,22.739,5,1,4.225)
      for(const x of [31.061,32.517]){
        m.wall(s*x,.553,.068,.748,3.413,glass,Skin.glass,1,1)
        panes(m,s*x,5.383,.081,1.205,10.486,1,3)
      }
      m.box(s*31.759,8.26,.31,4.987,.297,.813,trim)
      m.box(s*11.146,-.263,porch/2,2.62,4.598,porch,base,Skin.granite)
    }
    panes(m,0,13.015,.089,10.216,5.996,8,1)
    m.box(0,4.312,porch/2,24.919,1.193,porch,trim,Skin.panel)
    m.box(0,5.493,porch/2,25.095,.163,porch+.37,plaster)
    m.wall(0,.247,.106,19.362,4.068,glass,Skin.curtain,13,1)
    m.wall(0,.285,.169,10.226,3.162,glass,Skin.glass,8,1)
    m.label(0,4.95,porch+.043,7.257,.831,'工 学 部 第 一 教 学 楼','#ad1f2f','transparent')
  })
  const turn=22.256,end=39.482,span=19.804
  for(const s of turns){
    const x=s*25.013
    m.box(x,1.233,(turn+end)/2,span,23.682,end-turn+.012,plaster,Skin.panel)
    m.at(s*34.964,0,41.81,s*Math.PI/2,()=>windows(m,0,southRise,36.107,8,4,4.118))
    m.at(x,0,turn,Math.PI,()=>windows(m,0,16.846,15.437,4,2,4.013))
    m.at(s*15.095,0,30.56,-s*Math.PI/2,()=>windows(m,0,16.883,14.919,3,2,3.962))
    band(m,x,24.873,32.027,span,19.434,2.578)
    foldedRoof(m,x,31.809,27.816,span+3.066,22.764,2.344)
    southWing(m,s)
  }
  m.at(0,0,end,Math.PI,()=>{
    panes(m,0,8.039,.063,30.21,8.315,26,2)
    windows(m,0,16.823,29.287,6,2,4.002)
    panes(m,0,21.318,.053,9.971,5.681,8,1)
  })
  band(m,0,24.963,z,hallWidth-.257,d-.187,2.447)
  foldedRoof(m,0,z,27.768,hallWidth+2.809,d+2.854,2.438)
}

export function songyuanTeaching(m:Model){
  m.at(songyuan.x,north,songyuan.z,songyuan.yaw,()=>{
    songyuanCourt(m)
    for(const s of turns){pavilion(m,s);link(m,s)}
    overpass(m)
    courtyard(m)
    south(m)
  })
}
