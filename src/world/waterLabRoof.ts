import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { east, edge, hall, inner, portal } from './waterLabPlan.ts'
import { turns } from './songyuanParts.ts'

const metal=0xabb6be,fold=0xcfd2d3
export const eave=16.734

// Broad single slopes fold inward to long sunken service courts.
// The central pair share one visor across the entrance.
function hood(m:Model,l:number,r:number,top:number,linked:boolean){
  const n=hall-.269,f=linked?2.547:1.789,q=5.973
  const a=top+.611,b=a+1.263
  function slope(v:V3,w:V3,p:V3,t:V3){
    m.quad(v,w,p,t,metal,Skin.standingSeam,1,q)
    m.beam(v,t,.063,fold,5)
    m.beam(t,p,.092,fold,5)
    m.beam(v,w,.086,fold,5)
  }
  m.box((l+r)/2,top,(f+n)/2,r-l,.601,f-n,0xc1c5c5,Skin.panel)
  m.box((l+r)/2,top+.156,(f+n)/2,r-l+.063,.082,f-n+.062,0x767e84,Skin.metal)
  // Gutter set back inside the folded outer hem.
  const x=(l+r)/2,z=(n+f)/2,w=r-l-2*q,d=f-n-2*q
  m.box(x,top+.61,z,w+.038,.357,d+.063,0x7a7770,Skin.membrane)
  for(const u of [l+q,r-q])m.box(u,a,z,.182,b-a,d,0x929899,Skin.panel)
  for(const v of [f-q,n+q])m.box(x,a,v,w,b-a,.178,0x899195,Skin.panel)
  if(!linked)slope([l,a,f],[r,a,f],[r-q,b,f-q],[l+q,b,f-q])
  slope([r,a,n],[l,a,n],[l+q,b,n+q],[r-q,b,n+q])
  const lo=linked&&l>0?-13.942:f,hi=linked&&r<0?-13.942:f
  slope([l,a,n],[l,a,lo],[l+q,b,lo===f?f-q:lo+q],[l+q,b,n+q])
  slope([r,a,hi],[r,a,n],[r-q,b,n+q],[r-q,b,hi===f?f-q:hi+q])
  m.detail(()=>{
    for(let i=0;i<6;i++){
      const u=x+(i%2===0?-1:1)*.637
      m.box(u,top+.972,z+(i-2.5)*2.94,2.359,1.05,1.845,0x898886,Skin.compressor)
    }
    m.box(x-w*.324,top+1.01,z,.589,.664,d*.89,0x8a8c84,Skin.metal)
    m.box(x+w*.267,top+.967,z,.452,.235,d*.974,0x757c7a,Skin.metal)
  })
}
export function waterLabRoof(m:Model){
  const l=-edge-1.488,r=-portal+1.232,f=2.547,a=eave+.611,b=a+1.263
  hood(m,east-1.143,inner+1.134,eave-.743,false)
  hood(m,l,r,eave,true)
  hood(m,-r,-l,eave,true)
  const rear=-13.942,width=-2*r
  m.box(0,eave,(f+rear)/2,width,.601,f-rear,0xc1c5c5,Skin.panel)
  m.box(0,eave+.156,f-.033,width+.032,.082,.122,0x767e84,Skin.metal)
  for(const s of turns){
    const v=s>0?f:rear,start=s>0?l:r,end=s>0?l+5.973:r-5.973
    m.quad([s*start,a,v],[-s*start,a,v],[-s*end,b,v-5.973*s],[s*end,b,v-5.973*s],
      s>0?metal:shade(metal,1.08),Skin.standingSeam,1,5.973)
    m.beam([start,a,v],[-start,a,v],.088,fold,5)
    m.beam([end,b,v-5.973*s],[-end,b,v-5.973*s],.079,fold,5)
  }
  m.box(0,b-.337,(f+rear)/2,width+11.94,.261,f-rear-11.904,0x47606c,Skin.skylight)
  for(let i=-3;i<=3;i++)m.box(i*5.311,b-.228,(f+rear)/2,.125,.256,f-rear-11.921,fold)
}
