import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { labs } from './songyuanRows.ts'
import { hydroL,hydroR,hydroN,hydroS } from './songyuanLabsPlan.ts'

const light=0xd8dbda,trim=0xc1c1bb,base=0x96958b
const glass=0x40535d,deck=0x71716c,strip=0x6388b9,metal=0x8e9899
const west=-115.938,end=8.837,eave=23.693,peak=24.486

/** Low, uninterrupted hall behind No. 6. Seven long blue strips cross
 * the two shallow roof planes. Small service rooms wrap the west end. */
function longHall(m:Model){
  const mid=(west+hydroR)/2,z=(end+hydroN)/2
  const w=hydroR-west,d=end-hydroN
  m.box(mid,5.727,z,w,eave-5.727,d,light,Skin.panel)
  m.box(mid,5.599,z,w+.144,6.147,d+.118,base,Skin.washed)
  for(const s of sides){
    m.at(mid,0,z,s>0?0:Math.PI,()=>{
      const a=w/2+.442,b=d/2+.591
      const pitch=2*a/14
      for(let j=0;j<14;j++){
        const u=pitch*j-a,v=u+pitch
        m.quad([u,eave,b],[v,eave,b],[v,peak,0],[u,peak,0],(s>0?j:13-j)%2?strip:trim,Skin.standingSeam,pitch,b)
      }
      m.box(0,eave-.182,b,2*a,.216,.157,metal,Skin.metal)
      m.box(0,eave-.313,b-.267,2*a-.087,.187,.545,trim)
      m.box(0,eave-1.343,b-.42,w+.399,.118,.377,metal)
      if(s<0)m.box(0,21.099,b-.311,w+.152,2.314,.246,light,Skin.panel)
      m.wall(0,15.48,d/2+.043,w-.82,5.981,glass,Skin.glass,28,3)
      line(15,w-.729,x=>m.box(x,12.442,d/2+.116,.358,9.939,.291,light,Skin.panel))
      for(const y of [15.279,18.425,21.42])
        m.box(0,y,b-.478,w,.176,.257,trim,Skin.metal)
      m.detail(()=>{
        line(7,w-1.341,x=>m.column(x,10.866,b-.437,.079,12.698,metal,6))
        for(const y of [16.884,19.884])m.wall(0,y,d/2+.071,w-.715,.063,edgeTint)
      })
    })
    m.at(mid+s*w/2,0,z,s*Math.PI/2,()=>{
      m.tri([-d/2,eave,0],[d/2,eave,0],[0,peak,0],trim,Skin.panel)
      for(let i=0;i<3;i++)m.box(0,eave-i*3.107-.117,.071,d,.092,.151,trim)
      for(const k of sides)
        m.beam([k*(d/2+.625),eave,.427],[0,peak,.427],.095,metal,4)
    })
  }
  m.box(mid,peak-.066,z,w+.973,.137,.307,metal,Skin.metal)
}

const edgeTint=0x929d9c
function annex(m:Model,l:number,r:number,n:number,s:number,h:number){
  const x=(l+r)/2,z=(s+n)/2,w=r-l,d=s-n
  m.platform(x,5.311,z,w,h-5.311,d,light,Skin.render,deck,Skin.membrane)
  for(const k of sides){
    m.box(x,h-.121,z+k*d/2,w+.263,.457,.249,trim,Skin.render)
    m.box(x+k*w/2,h-.12,z,.245,.452,d+.147,trim,Skin.render)
  }
}

export function hydraulicLab(m:Model){
  m.at(labs.x,0,labs.z,labs.yaw,()=>{
    longHall(m)
    const h=22.684,z=(hydroS+hydroN)/2
    annex(m,hydroL,west,hydroN,hydroS,h)
    annex(m,west,hydroR,end,hydroS,18.486)
    annex(m,hydroL+.057,west+4.162,4.669,hydroS-.216,26.84)
    m.at(hydroL,0,z,-Math.PI/2,()=>{
      line(9,27.917,x=>{
        for(let j=0;j<4;j++)m.wall(x,9.331+j*3.164,.075,1.864,2.196,glass,Skin.glass,2,2)
      })
    })
    m.at((west+hydroR)/2,0,hydroS,0,()=>{
      line(13,42.531,(x,i)=>{
        if(i>1)m.wall(x,14.479,.059,2.124,2.521,glass,Skin.glass,2,2)
        if(i===5){
          m.wall(x,7.842,.073,3.391,5.802,0x666e6f,Skin.louver)
          m.box(x,7.521,.18,3.671,.531,.409,base,Skin.granite)
          for(const s of sides)m.box(x+1.788*s,7.753,.118,.191,5.931,.246,trim,Skin.panel)
          m.box(x,13.657,.703,4.16,.262,1.63,trim,Skin.washed)
        }else m.wall(x,10.66,.053,2.179,2.67,glass,Skin.glass,2,1)
        m.detail(()=>{
          if(i>1)m.box(x,14.387,.103,2.274,.103,.228,trim,Skin.washed)
          if(i===5)return
          m.box(x,10.567,.103,2.317,.103,.228,trim,Skin.washed)
          m.wall(x,12.542,.079,2.154,.057,deck)
          m.wall(x,10.674,.079,.057,2.636,deck)
        })
      })
    })
    m.at(west+3.98,0,4.668,Math.PI,()=>{
      m.box(6.138,25.411,.083,12.493,.183,.148,trim)
      m.wall(3.144,23.656,.132,1.081,1.523,metal,Skin.louver)
      m.column(4.884,22.413,.168,.087,4.515,deck,6)
    })
    m.at(west+4.163,0,13.077,Math.PI/2,()=>{
      m.wall(.282,24.086,.061,1.281,1.69,glass,Skin.glass,2,1)
      m.box(1.322,26.176,.079,3.655,.231,.158,trim)
    })
    m.box(-116.62,26.851,10.683,4.873,1.947,3.721,0x77736c,Skin.louver)
    m.detail(()=>{
      for(const k of sides){
        for(const y of [27.481,28.119]){
          m.box(-116.62,y,10.683+k*1.869,4.987,.071,.125,metal)
          m.box(-116.62+k*2.449,y,10.683,.114,.071,3.756,metal)
        }
        line(5,4.774,x=>m.box(x-116.62,26.832,10.683+k*1.902,.084,1.991,.117,trim))
        line(4,3.663,x=>m.box(-116.62+k*2.447,26.832,x+10.683,.112,1.991,.081,trim))
      }
    })
    m.box(-116.62,28.809,10.683,5.115,.106,3.912,trim)
  })
}
