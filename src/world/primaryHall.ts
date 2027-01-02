import { line, sides } from './details.ts'
import { type Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'
import { arch, passage, inner, threshold } from './primaryPlan.ts'
import { games } from './primaryMural.ts'

const blue=0x697fa2,frame=0x363f50,ivory=0xdedccd,rose=0xcc9281,glass=0x77939f
const half=12.306604,wide=passage+.843,spring=1.063,head=4.287

// Model the front ring, the underside of the arch and the reveal into the
// U-shaped inner court together. The two faces do not share a centreline.
function through(m:Model){
  const tunnel=(x:number,y:number):V3=>[x,y,inner(x)]
  const at=(t:number,outer=false):V3=>{
    const x=2*t-1
    const y=spring+Math.pow(1-Math.abs(x)**1.87,.663)*(outer?2.859:2.056)
    return [x*(outer?wide:passage),y,outer?.212:.041]
  }
  m.wall(0,-4.8,0,2*half,4.8,0x6b7381,Skin.ashlar)
  m.quad(tunnel(6.169,-4.8),tunnel(-5.249,-4.8),tunnel(-5.249,0),tunnel(6.169,0),0x968677)
  for(const s of sides){
    m.wall(s*(half+wide)/2,0,0,half-wide,head,blue,Skin.render)
    m.box(s*(passage+wide)/2,-.014,.086,wide-passage,spring+.014,.258,rose,Skin.washed)
    const x=s*passage,left=s<0?-5.249:x,right=s<0?x:6.169
    m.quad(tunnel(right,0),tunnel(left,0),tunnel(left,head),tunnel(right,head),0xc78268,Skin.render)
    const a:V3=[x,0,.05],b:V3=[x,spring,.05]
    if(s<0)m.quad(a,tunnel(x,0),tunnel(x,spring),b,0xb78973,Skin.terrazzo,6.7,spring)
    else m.quad(tunnel(x,0),a,b,tunnel(x,spring),0xb78973,Skin.terrazzo,6.7,spring)
  }
  for(let i=0;i<30;i++){
    const a=at(i/30),b=at((i+1)/30)
    const c=at(i/30,true),d=at((i+1)/30,true)
    const [x,y]=a,[u,v]=b
    m.quad(a,b,d,c,i%3?rose:0xc18a7f,Skin.washed)
    m.quad(c,d,[d[0],head,.002],[c[0],head,.002],blue,Skin.render)
    // These quads are visible from underneath. The arch is continuous
    // right up to the rose-coloured reveal in the shaded courtyard.
    m.quad(a,tunnel(x,y),tunnel(u,v),b,0xbc8a70,Skin.render,6.7,Math.hypot(u-x,v-y))
    m.quad(tunnel(u,v),tunnel(x,y),tunnel(x,head),tunnel(u,head),0xbf7961,Skin.render)
  }
  m.box(0,-.419,-3.456,passage*2+.014,.419,7.118,0xac9781,Skin.terrazzo)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*(wide+.934),.259,.051,1.433,.618,.128,0xbda981,Skin.metal)
      for(let i=0;i<8;i++)m.box(s*(wide+.934),.369+i*.055,.132,1.148,.023,.042,0x806b54)
    }
    for(const z of [-1.1,-3.12,-5.14])m.box(0,2.996,z,.767,.065,.216,0xf5e3b7)
  })
}

// Small arched lights over the glazed band. The crown is recessed above
// these openings, with a cut-out facing the playing field.
function light(m:Model,x:number,y:number,w:number,h:number){
  const r=w/2,c=y+h-r
  m.at(x,0,0,0,()=>{
    m.wall(0,y,.063,w,h-r,glass,Skin.glass,3,1)
    m.box(0,y-.064,.096,w+.146,.087,.158,ivory)
    const p=(j:number,a:number):V3=>[a*Math.cos(j*Math.PI/12),c+a*Math.sin(j*Math.PI/12),.064]
    for(let j=0;j<12;j++){
      m.tri([0,c,.064],p(j,r),p(j+1,r),glass)
      m.quad(p(j,r),p(j,r+.106),p(j+1,r+.106),p(j+1,r),frame)
    }
    for(const s of sides)m.box(s*(r+.038),y,.063,.094,c-y,.097,frame)
    m.detail(()=>{
      m.box(0,c-.039,.102,w,.067,.083,ivory)
      for(const s of sides)m.box(s*.181,y,.089,.036,c-y,.069,frame)
    })
  })
}

function coping(m:Model,h:number){
  const top=h+1.676,y=h-.886,cap=0x909eb0,shadow=0x495777
  const a=1.511
  // The return steps out over the two murals, with rolled corners.
  m.box(0,y,-.337,10.579,top-y,1.752,cap,Skin.panel)
  for(let i=0;i<18;i++){
    const p=(j:number):V3=>[-a*Math.cos(j*Math.PI/18),y+1.134*Math.sin(j*Math.PI/18),.549]
    m.tri([0,y,.549],p(i+1),p(i),shadow)
    m.quad(p(i),p(i+1),[p(i+1)[0],top,.549],[p(i)[0],top,.549],cap,Skin.panel)
  }
  for(const s of sides){
    m.box(s*3.352,y-.018,.327,3.702,.121,.495,shadow)
    m.box(s*7.976,y,-.057,5.667,top-y,2.784,cap,Skin.panel)
    m.box(s*5.324,4.249,.528,.246,h-2.61,1.413,s===1?0x35588f:0x8596b3,Skin.panel)
    for(let j=0;j<12;j++){
      const p=(k:number,z:number):V3=>{
        const t=k*Math.PI/24
        return [s*(10.8+1.898*Math.sin(t)),y+(top-y)*Math.cos(t),z]
      }
      const l=(s<0?j:j+1),r=(s<0?j+1:j)
      m.tri([s*10.793,y,1.335],p(l,1.335),p(r,1.335),cap,Skin.panel)
      m.quad(p(r,1.335),p(l,1.335),p(l,-1.449),p(r,-1.449),cap,Skin.panel)
      m.tri([s*10.793,y,-1.449],p(r,-1.449),p(l,-1.449),cap)
    }
  }
  m.detail(()=>{
    line(6,7.315,x=>m.box(x,top,.23,.058,1.216,.091,shadow))
    m.box(0,top+.263,.233,8.37,.069,.092,shadow)
  })
  m.label(0,top+.844,.33,9.398,1.61,'武 大 一 附 小','#a73339','transparent')
}

export function hallPassage(m:Model,b:Block){
  const h=b.h-threshold
  m.at(arch.x,threshold,arch.z,arch.yaw,()=>{
    through(m)
    m.wall(0,head,0,2*half,h+.51-head,blue,Skin.render)
    for(const s of sides){
      const x=8.754*s
      m.box(x,head-.007,.267,6.943,h-head+.224,.573,0x969076,Skin.render)
      m.label(x,(6.461+h-.857)/2,.595,6.84,h-.857-6.461,
        s<0?'操场北侧壁画':'操场南侧壁画','#e8e0c0','#998972',undefined,games(s))
      light(m,4.768*s,2.541,.624,.737)
    }
    m.box(0,4.096,.08,10.237,.184,.234,shade(blue,.84))
    line(4,7.282,x=>{
      m.box(x,4.768,.038,1.796,1.643,.125,frame)
      m.wall(x,4.877,.122,1.607,1.412,glass,Skin.glass,2,1)
      light(m,x,12.062,1.138,1.303)
    })
    for(const y of [6.926,10.624])m.box(0,y,.134,10.478,.791,.31,0x586b8c,Skin.render)
    m.wall(0,7.729,.173,10.392,2.998,glass,Skin.curtain,12,2)
    m.detail(()=>{
      line(13,10.395,x=>m.box(x,7.706,.203,.071,3.018,.087,frame))
      for(const y of [7.681,9.019,10.645])m.box(0,y,.237,10.369,.082,.086,frame)
      for(const s of sides){
        m.wall(s*4.756,11.678,.069,.612,1.136,ivory,Skin.compressor,1,2)
        m.wall(s*4.08,3.107,.099,.61,.499,ivory,Skin.compressor,1,1)
      }
    })
    coping(m,h)
    // Glazing across the three occupied floors of the link.
    const w=11.406
    m.at(.459,0,inner(.459),Math.PI+.002493,()=>{
      m.wall(0,head,0,w,h+.51-head,0xd1d2c3,Skin.render)
      for(let i=1;i<=3;i++){
        const y=b.pitch*i
        m.wall(0,y+1.016,.037,w-.431,1.974,0x6f8285,Skin.glass,12,2)
        m.box(0,y+.901,.062,w-.291,.137,.21,ivory)
        m.detail(()=>line(13,w-.414,x=>m.box(x,y+1.008,.054,.064,1.994,.083,frame)))
      }
    })
  })
}
