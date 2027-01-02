import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import { shift } from './heritageRoof.ts'

const ash=0xaaa18e,cap=0xc7bdaa,step=0x918976,iron=0x494846

// Square stone saddle with a stepped, rolled end. The one on the west
// carries a small metal hood. There is no row of ceramic ridge figures.
function stop(m:Model,h:number){
  m.box(0,-.198,0,.487,h+.213,.776,ash,Skin.washed,.759)
  m.box(0,-.073,0,.52,.112,.828,cap,Skin.render)
  m.box(0,h-.155,0,.552,.166,.827,cap,Skin.washed)
  m.detail(()=>{
    for(const s of sides){
      m.box(0,.07,s*.399,.401,h-.255,.079,0x948876,Skin.render)
      m.at(0,0,s*.447,s>0?0:Math.PI,()=>m.wall(0,.094,0,.332,h-.306,ash,Skin.granite))
      const p=(i:number,y:number):V3=>{
        const t=i/8
        return [-.212+.426*t,h+y+.109*Math.sin(t*Math.PI),s*.391]
      }
      for(let j=0;j<8;j++){
        const a=s>0?j:j+1,b=s>0?j+1:j
        m.quad(p(a,-.048),p(b,-.048),p(b,.015),p(a,.015),ash)
        m.beam(p(a,.016),p(b,.016),.037,cap,5)
      }
    }
  })
}

// Vertical weathering takes its direction from the ridge, even at the
// wraparound ends. The antenna foot has left a rusty run in the centre.
function streaks(m:Model,a:number,h:number) {
  const r=random(8687)
  for(const s of sides)m.at(0,0,.257*s,s<0?Math.PI:0,()=>{
    const n=Math.ceil(a*19)
    for(let j=0;j<=n;j++){
      const x=2*a*(j/n-.5),f=r(),rust=Math.abs(x)<.183
      const k=m.index()
      for(const [y,v] of [[.048,.021],[.27+f*.254,.073],[h-.158,.133],[h-.071,.231]]){
        const c=rust?0xac7753:cap
        m.vertex([x,y,0],[0,0,1],shade(c,1.034-v*(.372+.71*r()+1.47*f*f)),Skin.washed,x,y/h)
      }
      if(j)for(let i=k;i<k+3;i++){
        m.face(i-4,i,i+1)
        m.face(i-4,i+1,i-3)
      }
    }
  })
}

export function ridge(m:Model,a:number,y:number,main:boolean){
  const h=main?.832:.28
  m.at(0,y,0,0,()=>{
    m.box(0,-.093,0,a*2+.294,h+.091,.498,cap,Skin.washed,.746)
    m.box(0,h-.06,0,2*a+.359,.093,.577,ash,Skin.granite)
    m.box(0,-.086,0,2*a+.376,.155,.638,step,Skin.washed)
    m.detail(()=>{
      line(22,2*a-.36,x=>m.box(x,-.061,0,.54,.117,.657,ash,Skin.washed))
      if(main)streaks(m,a-.149,h)
    })
    for(const s of sides){
      if(main)m.at(s*a,0,0,0,()=>stop(m,h))
      else {
        m.box(s*a,-.136,0,.456,.487,.567,ash,Skin.washed)
        m.beam([s*a,.29,-.249],[s*a,.29,.249],.124,ash,8)
      }
    }
    if(!main)return
    m.column(0,h-.013,0,.051,5.968,iron,7,.024)
    m.ellipsoid(0,h+5.954,0,.054,.067,.053,iron,8,4)
    m.box(0,h-.163,0,.982,.254,.606,ash,Skin.washed)
    m.box(-a+.078,h+.042,0,.673,.302,.388,iron)
    m.box(-a+.078,h+.331,0,.913,.109,.689,0x3c3e40)
    m.detail(()=>{
      for(const y of [.175,.255])m.box(-a+.078,h+y,0,.707,.045,.458,0x2d2d29)
      for(const s of sides){
        m.box(-a+.078+s*.245,h+.081,0,.048,.308,.469,iron)
        m.box(s*.489,h+.009,0,.127,.103,.658,cap)
      }
      line(26,a*2-.127,x=>m.column(x,h,.095,.014,.126,iron,5))
      m.beam([-a,h+.122,.095],[a,h+.122,.095],.016,iron,5)
    })
  })
}

export function hipCap(m:Model,p:(t:number)=>V3,main:boolean){
  const end=main?.367:.257
  const q=p(end),base=p(1)
  // Stone cheek, projecting rim and the metal strip on the top edge.
  const o=p(0),d=Math.hypot(base[0]-o[0],base[2]-o[2])
  const u=(o[2]-base[2])/d,w=(base[0]-o[0])/d
  const pt=(t:number,v:number,h:number):V3=>{
    const [x,y,z]=p(t)
    return [x+v*u,y+h,z+v*w]
  }
  m.quad(pt(0,-.148,-.071),pt(0,.148,-.071),pt(0,.148,.247),pt(0,-.148,.247),ash)
  for(let j=0;j<10;j++){
    const a=j*.1,b=(j+1)*.1
    for(const s of sides){
      const l=s>0?a:b,r=s>0?b:a
      m.quad(pt(l,s*.148,-.071),pt(r,s*.148,-.071),pt(r,s*.148,.247),pt(l,s*.148,.247),ash,Skin.washed)
    }
    m.quad(pt(a,.148,.247),pt(b,.148,.247),pt(b,-.148,.247),pt(a,-.148,.247),cap,Skin.granite)
    m.beam(shift(p(a),.259),shift(p(b),.259),.072,step,5)
  }
  m.at(...q,Math.atan2(q[0]-base[0],q[2]-base[2]),()=>{
    m.box(0,.012,0,.379,.579,.621,ash,Skin.washed)
    m.box(0,.531,0,.422,.153,.541,step,Skin.washed)
    m.box(0,.636,.097,.472,.09,.366,cap)
    m.detail(()=>{
      m.box(0,.366,.334,.183,.254,.092,step)
      m.box(0,.423,.36,.127,.133,.068,ash)
    })
  })
  m.detail(()=>{
    for(let i=4;i<=10;i++){
      const a=p(i/10)
      m.column(a[0],a[1]+.18,a[2],.019,.264,iron,5)
      if(i>4)m.beam(shift(p(i/10-.1),.431),shift(a,.431),.016,iron,5)
    }
  })
}
