import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { annexRoof } from './annexRoof.ts'
import { isAnnex } from './annexPlan.ts'
import { westMarketRoof } from './westMarket.ts'
import { serviceRoof } from './westServiceRoof.ts'
import { westRoof } from './westHousing.ts'
import { sense, westHomes } from './localPlan.ts'
import type { Block } from './contextPlan.ts'

function market(m:Model){
  // Continuous low roof over the long street frontage. A short blue
  // repair on the far side ends before the lighter eastern canopy.
  for(const [l,r,n,s,col] of [[-32.663,16.16,-8.114,8.871,0x985c47],[16.16,25.92,-6.812,8.871,0x985c47],
    [25.92,32.426,-6.812,8.871,0xb3b5a5]]){
    const w=r-l,h=2.097
    m.quad([l,.527,s],[r,.527,s],[r,h,0],[l,h,0],col,Skin.sheet,w,s)
    m.quad([l,h,0],[r,h,0],[r,.527,n],[l,.527,n],l===16.16?0x5a7890:col,Skin.sheet,w,-n)
    // The deck is set lower than the parapet. The ends of the sheet
    // roof stop short of the latter, with a fascia sealing each edge.
    for(const v of [n,s])m.box((l+r)/2,.065,v,w,.468,.082,shade(col,.81))
    m.box((l+r)/2,h-.068,0,w,.147,.211,shade(col,.734))
    for(const x of [l,r]){
      if(x===25.92||x===16.16)continue
      const a:V3=[x,.502,n],b:V3=[x,.502,s],t:V3=[x,h,0]
      m.box(x,.056,(s+n)/2,.092,.451,s-n,0xb7987d)
      if(x<0)m.tri(a,b,t,0xb7987d)
      else m.tri(b,a,t,0xb7987d)
    }
  }
  m.box(16.16,.063,-7.463,.117,.452,1.36,0x774741)
  m.tri([16.16,.49,-8.114],[16.16,2.097,0],[16.16,.49,-6.812],0x774741)
  for(let i=0;i<6;i++){
    const x=-26.693+7.321*i
    m.box(x,.071,-8.617,1.475,.896,.843,0xbebaa4,Skin.metal)
  }
}

/** The upper roof of 东科技楼 curves across an angular ground plan.
 * Leave the northern triangle on the lower deck. */
function science(m:Model){
  const z=(t:number)=>-.316-2.552*t-1.928*4*t*(1-t)
  const s=12.778,n=24
  for(let i=0;i<n;i++){
    const l=(i/n-.5)*43.612,r=((i+1)/n-.5)*43.612
    const a=z(i/n),c=z((i+1)/n)
    m.quad([l,.069,a],[l,1.397,a],[r,1.397,c],[r,.069,c],0xbab4a9,Skin.panel,r-l,1.328)
    m.quad([l,.069,a],[r,.069,c],[r,.069,0],[l,.069,0],0x968c81)
    m.quad([l,1.397,s],[r,1.397,s],[r,1.397,c],[l,1.397,a],0xd7d1c3,Skin.membrane,r-l,s-a)
    m.beam([l,1.41,a],[r,1.41,c],.098,0x757368,4)
  }
  for(const k of [-1,1]){
    const a=z((k+1)/2)
    m.box(k*21.732,.069,(a+s)/2,.186,1.338,s-a,0xd4cab4)
  }
  m.box(0,.069,s,43.655,1.329,.183,0xe2d9c5,Skin.panel)
  m.box(-13.584,1.368,9.864,5.148,2.308,5.031,0xc4bda9,Skin.panel)
  m.box(-13.584,3.64,9.864,5.461,.19,5.376,0xa1a095)
  m.box(3.311,1.35,5.377,7.133,1.051,3.493,0xd0cabb,Skin.panel)
  m.slab(3.311,2.418,5.377,6.824,3.235,0x8d928f,Skin.membrane)
}

function workshop(m:Model){
  // Higher rectangular bay behind a much lower metal-roofed extension.
  m.box(0,.059,-3.989,56.176,3.572,11.43,0xd8dacf,Skin.panel)
  m.slab(0,3.665,-3.989,55.533,10.788,0x737471,Skin.membrane)
  for(const s of [-1,1])m.at(0,1.039,-3.989+s*5.735,s===1?0:Math.PI,()=>{
    m.wall(0,0,0,55.38,1.87,0x536a74,Skin.curtain,30,1)
    for(let j=-5;j<=5;j++)m.box(j*5.013,-.493,.116,.235,2.969,.438,0xdbdcd0)
    m.box(0,2.112,.141,56.502,.292,.619,0xebebdf)
  })
  m.box(-22.489,3.54,-4.218,4.71,1.814,8.684,0x999d98,Skin.render)
  m.box(-16.781,3.517,-1.903,4.769,1.449,4.648,0x82908b,Skin.louver)
  const l=-21.32,r=12.33
  m.quad([l,.58,10.156],[r,.58,10.156],[r,1.319,1.598],[l,1.319,1.598],0xbab9aa,Skin.sheet,r-l,8.56)
  m.box((l+r)/2,.067,9.861,r-l,.512,.691,0xdedbc9)
  m.quad([l,.069,1.598],[r,.069,1.598],[r,.069,10.156],[l,.069,10.156],0x948e7d)
  for(const u of [l,r]){
    const a:V3=[u,.069,1.598],b:V3=[u,1.319,1.598],c:V3=[u,.58,10.156],d:V3=[u,.069,10.156]
    if(u>0)m.quad(a,b,c,d,0xa4a286)
    else m.quad(d,c,b,a,0xa4a286)
  }
}

function tunnel(m:Model){
  const n=14,d=6.784
  for(const [a,b,c] of [[-24.828,-9.438,0xcad8ce],[-9.438,24.785,0xa0997a]]){
    const p=(x:number,t:number):V3=>[x,.49+1.711*(1-t*t),t*d]
    for(let i=0;i<n;i++){
      const l=1-2*i/n,r=1-2*(i+1)/n
      m.quad(p(a,l),p(b,l),p(b,r),p(a,r),c,Skin.greenhouse,Math.round((b-a)/2.164),1)
      for(const x of [a,b]){
        if(x===-9.438)continue
        const o=p(x,l),q=p(x,r)
        if(x<0)m.tri(o,q,[x,.491,0],c)
        else m.tri(q,o,[x,.491,0],c)
      }
    }
  }
  for(let i=-2;i<=2;i++){
    const t=i/3
    m.box(0,.478+1.711*(1-t*t),t*d,49.797,.102,.089,0xddd9c6,Skin.metal)
  }
}

// Two offset wings immediately above the bend. The dark patch on
// the western deck is an oblique grid, unlike the narrow pale strips
// on the eastern one. No access or use is inferred from the roof.
function staggered(m:Model){
  m.slab(10.646,.134,-3.824,22.954,15.993,0xa0856a,Skin.membrane)
  m.box(-19.251,.061,.981,5.753,1.119,7.716,0x847e70,Skin.stone)
  m.slab(-19.251,1.194,.981,5.926,7.94,0x596c7a,Skin.sheet)
  m.at(-6.932,0,3.264,-.436,()=>{
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const x=j*1.563,z=i*1.633
      m.box(x,.093,z,1.512,.427,1.542,0x80786c,Skin.metal)
      m.slab(x,.536,z,1.322,1.397,0x6f7576,Skin.glass)
    }
  })
  for(const x of [3.461,4.121,8.473,11.872])
    m.box(x,.118,-1.585,.259,.418,4.069,0xd4cbb7,Skin.metal)
}

/** Local geometry starts at the wall head. Most of the roofs show
 * patchwork membranes or separate raised ends, not a repeating penthouse. */
export function localRoof(m:Model,b:Block){
  const {kind}=b.style.local!,{x,z,yaw}=b.frame
  m.at(x,b.h,z,yaw+(sense(b.frame)<0?Math.PI:0),()=>{
    if(isAnnex(b.id))return annexRoof(m,b)
    if(kind==='tianyuan'||kind==='health'||kind==='mingzhu')return serviceRoof(m,kind)
    if(westHomes.has(kind))return westRoof(m,b)
    if(kind==='westMarket')return westMarketRoof(m)
    if(kind==='market')return market(m)
    if(kind==='staggered')return staggered(m)
    if(kind==='science')return science(m)
    if(kind==='workshop')return workshop(m)
    if(kind==='irrigation')return tunnel(m)
    if(kind==='club'){
      m.slab(-9.253,.112,-1.145,15.761,11.35,0xd4c9b9,Skin.membrane)
      m.slab(13.476,.122,-.043,25.749,17.622,0x727f7b,Skin.membrane)
      m.box(-.882,.079,6.582,48.572,.832,4.448,0x938b79,Skin.membrane)
      for(const [a,w] of [[-17.622,6.502],[18.621,3.234]]){
        m.box(a,.069,6.593,w,2.451,5.826,0xb8ac98,Skin.panel)
        m.box(a,2.418,6.593,w+.263,.177,5.929,0x978f7f)
      }
    }else if(kind==='union'){
      m.box(-11.826,.063,-2.257,11.864,1.881,10.361,0x9d9c94,Skin.render)
      for(let i=0;i<7;i++){
        const u=-15.731+i%3*3.35
        m.box(u,1.881,-5.688+Math.floor(i/3)*2.746,1.284,.992,1.738,0xc6c3b7,Skin.louver)
      }
    }else if(kind==='office'){
      for(const s of [-1,1]){
        m.box(s*30.12,.074,0,10.084,1.637,12.422,0xd4cbb8,Skin.render)
        m.box(s*30.12,1.578,0,10.249,.164,12.563,0xe5dcc8)
        m.slab(s*30.12,1.771,0,9.737,11.826,0x797676,Skin.membrane)
      }
    }else if(kind==='power'){
      m.box(10.666,.058,0,6.934,1.334,15.254,0xd4cdbb,Skin.panel)
      m.slab(10.663,1.418,0,6.529,14.905,0xc7b9a3,Skin.membrane)
    }else if(kind==='post'){
      m.box(4.274,.062,.083,6.303,1.012,14.277,0xb9b29e,Skin.panel)
      m.slab(4.253,1.089,.013,5.846,13.748,0x786e5f,Skin.membrane)
    }
  })
}
