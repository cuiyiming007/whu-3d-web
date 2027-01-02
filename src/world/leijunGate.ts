import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { colonnade, hall, hallLevel } from './leijunPlan.ts'
import { TAU, type V3 } from './math.ts'

const white=0xecebe7,post=0xe8e7df,dark=0x272f33
const names=['机器人学院','数学与统计学院','武汉数学与智能研究院','湖北应用数学中心']
const words='MATHEMATICS  WISDOM'

function lettering(ctx:CanvasRenderingContext2D){
  const {width:w,height:h}=ctx.canvas
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='900 '+h*.932+'px sans-serif'
  Array.from(words).forEach((c,i)=>{
    const x=(i+.5)*w/words.length
    for(const k of [2,1,0]){
      ctx.fillStyle=k===2?'#303335':k===1?'#676764':i===1||i===14?'#275488':c==='S'?'#b84b21':'#c8c8c6'
      ctx.fillText(c,x-h*.017*k,h*(.474+.041*k),w/words.length*.931)
    }
  })
}

function polyhedron(m:Model){
  const ring=(i:number,sign:number):V3=>{
    const a=(i+(sign>0?0:.5))*TAU/5
    return [.736*Math.sin(a),sign*.37,.736*Math.cos(a)]
  }
  const apex:V3=[0,.821,0],base:V3=[0,-.821,0]
  for(let i=0;i<5;i++){
    const a=ring(i,1),b=ring(i+1,1),c=ring(i,-1),d=ring(i-1,-1)
    m.tri(a,b,apex,i%2?0xc4c5c9:0xdfe2e6)
    m.tri(c,b,a,i%2?0xa7abaf:0xe5e5e2)
    m.tri(c,a,d,i%2?0xbcbec4:0x969a9d)
    m.tri(c,base,d,i%2?0x878b8d:0x717576)
    for(const v of [b,c,d,apex])m.beam(a,v,.019,0x585c5e,4)
    for(const v of [d,base])m.beam(c,v,.019,0x585c5e,4)
  }
  for(const s of sides){
    m.beam([s*.52,-1.479,.271],[s*.52,.223,.271],.021,0x74787b,4)
    m.beam([s*.52,-1.479,.271],[-s*.52,-.309,.271],.021,0x74787b,4)
  }
}

function plaques(m:Model) {
  for(const [i,u] of colonnade.entries()){
    // The plate covers only the middle of each stone pier. Two of the
    // four signs have a smaller red university heading on the same plate.
    m.box(u,.36,.551,1.216,12.154,1.074,post,Skin.panel,.84)
    m.wall(u,.36,1.103,1.215,12.156,post,Skin.panel,2,6)
    m.box(u,1.681,1.145,.913,4.705,.077,0x999992)
    m.box(u,1.716,1.183,.868,4.635,.059,0xf6f4ee)
    const title=names[i].split('').join('\n')
    m.label(u,i<2?3.132:4.037,1.221,.742,i<2?2.702:4.209,title,'#21221d','#f6f4ee')
    if(i<2)m.label(u,5.316,1.221,.742,1.611,'武\n汉\n大\n学','#712e22','#f6f4ee')
  }
  m.label(.661,hallLevel-.203,.326,19.861,1.195,words,'#b8b8b6','transparent',undefined,lettering)
  m.detail(()=>{
    m.at(colonnade[0],14.132,.713,0,()=>polyhedron(m))
    line(words.length,18.821,(x,i)=>{
      if(words[i]!==' ')m.box(x+.661,hallLevel-.482,.179,.082,.794,.156,0x838583)
    })
  })
}

function glazing(m:Model,width:number,h:number,door:boolean) {
  const w=width-.033
  const panes=door||w<6?5:6
  m.wall(0,h,0,w,11.931,0x354850,Skin.curtain,panes,4,.72)
  line(panes+1,w,u=>m.box(u,h,.061,.074,11.932,.127,dark))
  for(const y of [2.943,4.314,5.779,7.48,8.269,9.146,10.267,11.524]){
    if(door&&y<3)continue
    m.box(0,y,.078,w,.078,.133,dark)
  }
  if(door){
    const d=w/4
    line(4,w-d,u=>{
      m.wall(u,h,.145,d-.063,2.967,0x33454a,Skin.glass,1,1,.733)
      m.detail(()=>{
        for(const s of sides){
          m.box(u+s*(d/2-.036),h,.172,.072,2.973,.078,0x889398)
          m.box(u+s*(d/2-.175),1.09,.253,.038,1.131,.051,0xd7d0b4)
        }
      })
    })
    m.box(0,3.326,.174,w,.141,.119,0x807868)
  }
  for(let i=0;i<13;i++){
    const y=7.559+i*.384
    if(y<8.67||y>9.126||w<6)m.box(0,y,.399,w,.104,.704,0xd1d4d2)
  }
}

export function technologyGate(m:Model) {
  const {u,v,glass,width:w,rise,apron,run}=hall,h=.087+rise
  m.at(u,0,v,0,()=>{
    const l=-17.761,r=17.974,c=(l+r)/2
    m.box(c,-.77,-3.151,r-l,hallLevel+.77,6.335,white,Skin.panel,.77)
    m.box(c,12.281,-.023,r-l,hallLevel-12.281,.183,white,Skin.panel)
    m.box(r+1.537,-.45,-3.699,3.088,hallLevel+.403,5.168,0xdedfdc,Skin.panel)
    m.wall(c,12.284,.081,r-l,hallLevel-12.284,white,Skin.panel,34,1)
    m.box(0,-.32,glass+apron/2-.061,w,h+.32,apron+.158,0xcdc6b6,Skin.granite)
    for(let i=0;i<2;i++){
      const a=h-rise*i/2,z=glass+apron+run*(i+.5)/2
      m.box(0,-.146,z,w,a+.146,run*.506,0xb5b3aa,Skin.granite)
      m.box(0,a-.044,z+run*.22,w,.047,.104,0xe1ded0)
    }
    const x=[l-.592,...colonnade,r+.586]
    for(let i=1;i<x.length;i++)
      m.at((x[i]+x[i-1])/2,0,glass,0,()=>glazing(m,x[i]-x[i-1]-1.214,h,i===3))
    // Translucent canopy below the horizontal sunshades.
    m.box(0,8.914,2.017,27.754,.121,4.017,0xc3d2c9,Skin.glass)
    m.box(0,8.744,4.031,27.863,.422,.192,0xd6d6d1)
    line(23,27.772,x=>m.box(x,8.697,2.017,.128,.416,4.013,0xa7aba6))
    m.detail(()=>{
      for(let i=1;i<3;i++)m.box(0,8.816,i*1.343,27.793,.219,.067,0x9e9d96)
      line(23,27.77,x=>m.box(x,8.733,4.101,.041,.434,.077,0x858588))
      m.box(0,9.031,3.834,27.851,.038,.372,0xe1e3e1)
    })
    plaques(m)
  })
}
