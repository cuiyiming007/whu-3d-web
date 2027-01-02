import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone } from './heritage.ts'
import { lawScroll } from './lawScroll.ts'
import type { V2 } from './math.ts'

const ash=0xa69989,shade=0x837869,cap=0xc0b39e
const wall=0xe8cd92,iron=0x4b4640
const foot=1.963,low=1.339,high=5.162,head=6.837

// Elevation, projection and return of the horizontal mouldings. The
// hollow below the large block is tangent to its underside, with a
// much gentler sweep at the foot. The heavy plinth splays out below it.
const base=1.881,course=.552,neck=base+11*course
const section=[
  [-.17,.651,.149,shade],[.432,.558,.086,ash],[.486,.552,.08,cement],
  [.534,.496,.032,ash],[.585,.427,-.027,ash],[.668,.35,-.089,ash],
  [.738,.337,-.109,shade],[.801,.344,-.097,shade],[.878,.381,-.062,shade],
  [.927,.439,-.013,shade],[.953,.508,.068,shade],[.976,.563,.117,shade],
  [1.801,.563,.117,0xb6a899],[1.838,.524,.082,0xc9baa8],[base,.398,0,ash],
  [neck,.398,0,0xb9ab99],[7.993,.437,.033,shade],[8.026,.437,.033,cement],
  [8.042,.417,.019,ash],[8.094,.417,.019,shade],[8.121,.48,.072,ash],
  [8.17,.48,.072,cement],[8.195,.466,.063,shade],[8.264,.554,.143,ash],
  [8.594,.554,.143,ash],[8.616,.577,.154,cement],[8.698,.577,.154,cap],
]

export function lawPier(m:Model,x:number,w:number,outer=false,north=false) {
  // At the corner each wing stops short of the perpendicular face.
  // The two returns meet behind the shaft, leaving the arris recessed.
  const step=outer?.231:0
  x-=Math.sign(x)*step*.5
  w-=step
  const point=([y,z,r]:number[],s:number,side=false):[number,number,number]=>{
    const back=outer&&s===Math.sign(x)?r-step:-.024
    return [x+s*(w/2+r),y,side?back:z]
  }
  for(let j=1;j<section.length;j++){
    const a=section[j-1],b=section[j]
    const paint=b[3],skin=b[0]===neck||b[0]===1.801?Skin.washed:Skin.granite
    m.quad(point(a,-1),point(a,1),point(b,1),point(b,-1),paint,skin,1,1,j===1?.763:.967)
    for(const s of sides){
      const p=s===1?a:b,q=s===1?b:a
      m.quad(point(p,s),point(p,s,true),point(q,s,true),point(q,s),paint,skin)
    }
  }
  const top=section.at(-1)!
  m.quad(point(top,-1),point(top,1),point(top,1,true),point(top,-1,true),cap,Skin.washed)
  m.detail(()=>{
    const reveal=outer?.41:.21
    const strip=(u:number,y:number,z:number,width:number,height:number,tint:number)=>
      m.wall(x+u,y,z,width,height,tint)
    for(const s of sides){
      strip(s*(w-reveal)/2,base,.402,reveal,neck-base,0xafa092)
      m.wall(x+s*w*.246,.989,.566,.016,.819,0x827565)
    }
    for(let i=0;i<11;i++){
      const y=base+course*i
      // Five courses of smoother stone carry on above the alternating
      // vertical joints of the rusticated lower blocks.
      if(outer&&!north&&i>=6)m.wall(x,y,.403,w-2*reveal,course,i===10?0xa29889:0x988e7e,Skin.render)
      strip(0,y,.408,w,.013,0x736a5f)
      strip(0,y+.014,.407,w,.009,0xcdbda9)
      const joint=(u:number)=>strip(u,y,.409,.014,course,0x736a5f)
      if(i%2)for(const s of sides)joint(s*(w-2*reveal)*.25)
      else joint(0)
      for(const s of sides){
        if(outer&&(i%2===0||i>=6))joint(s*(w/2-reveal))
        const inside=outer&&s===Math.sign(x)?-step:.037
        m.box(x+s*w/2,y,(.401+inside)*.5,.013,.014,.401-inside,0x736a5f)
      }
    }
  })
}

// The white strip is continuous between the five repeated rectangular
// turns. A projecting profile casts a fine shadow on the yellow render.
function fret(m:Model,x:number) {
  const unit=.628, h=.878, width=.073
  const path:V2[]=[[0,0],[0,h],[.753,h],[.753,.206],[.502,.206],[.502,.672],[.251,.672],[.251,0],[1,0]]
  m.detail(()=>line(5,4*unit,(u,j)=>{
    if(j===4)m.box(x+u+unit*.5,7.685,.205,width,h+.021,.068,0xf7efdb,Skin.render)
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i]
      const p=x+u+unit*((a+c)*.5-.5),w=Math.abs(a-c)*unit+width,t=Math.abs(d-b)+width
      const y=7.685+Math.min(b,d)-width*.5
      m.wall(p,y-.021,.177,w+.013,t,0xa88b67)
      const vertical=b!==d
      m.box(p,y+(vertical?width*.5:0),.205,w,vertical?t-width:t,.068,0xf7efdb,Skin.render)
    }
  }))
}

// Shallow V joints in the pale infill between each pair of narrow lights.
export function spandrel(m:Model,x:number,bottom=foot+low,top=high,w=.56,z=.171) {
  const h=top-bottom
  m.wall(x,bottom,z,w,h,0xc2c3c0,Skin.render)
  m.detail(()=>{
    for(const s of sides)for(let j=0;j<12;j++){
      const y=bottom+j*h/12,t=Math.min(y+.159,top-.009)
      const a=x+s*(w/2-.004),v=z+.003
      m.quad([a,y,v],[a,y+.009,v],[x,t+.009,v],[x,t,v],0xb3b2af)
    }
  })
}

function slit(m:Model,x:number,y:number,h:number,open:boolean) {
  m.wall(x,y,.026,.557,h,0x473d30)
  m.wall(x,y+.052,.046,.475,h-.115,0x607177,Skin.glass,1,1,.721)
  m.detail(()=>{
    m.box(x,y-.018,.119,.587,.034,.164,0x8f7960)
    for(const r of sides){
      m.box(x+r*.238,y+.011,.079,.037,h-.025,.048,iron)
    }
    line(4,.326,u=>{
      m.box(x+u,y+.036,.115,.016,h-.075,.022,0x716c61)
      m.wall(x+u+.005,y+.045,.129,.006,h-.092,0xbab2a2)
    })
    for(const v of [.144,h-.169])m.box(x,y+v,.131,.486,.022,.019,0x938c7d)
    if(y===high){
      m.box(x,y+.728,.106,.476,.023,.029,0x86847b)
      for(const r of sides)m.box(x+r*.166,y+.712,.136,.042,.043,.03,0x9a9487)
    }
    if(open)m.at(x-.266,y+.026,.114,-1.03,()=>{
      for(const t of [0,h-.11])m.box(.217,t,0,.463,.026,.052,iron)
      for(const t of [.014,.435])m.box(t,0,0,.024,h-.112,.053,iron)
    })
  })
}

export function lawCorner(m:Model,side:number,span:number,field:number,centre:number,count:number,north:boolean) {
  const outer=span-2.813,inner=2*centre-outer,clear=outer-inner
  const x=side*centre,pitch=count===4?.997:1.162
  lawPier(m,side*(span+outer)/2,span-outer,true,north)
  lawPier(m,side*(field+inner)/2,inner-field)
  m.box(x,.447,.036,clear,.968,.252,wall,Skin.render)
  m.box(x,1.374,.084,clear,.455,.281,0xd4b786,Skin.render)
  m.box(x,1.812,.052,clear,.151,.242,wall,Skin.render)
  m.box(x,head,.077,clear,1.801,.175,wall,Skin.render)
  const run=(count-1)*pitch
  line(count,run,(u,j)=>{
    slit(m,x+u,foot,low,false)
    slit(m,x+u,high,head-high,north&&side<0&&j<2)
    spandrel(m,x+u)
    if(j)m.box(x+u-pitch/2,foot,.076,pitch-.551,head-foot,.181,wall,Skin.render)
  })
  for(const t of sides){
    const w=(clear-run-.551)*.5
    m.box(x+t*(clear-w)/2,foot,.076,w,head-foot,.181,wall,Skin.render)
  }
  fret(m,x)
  lawScroll(m,side,span)
  m.box(x,8.638,.069,clear+.242,.171,.306,limestone,Skin.ashlar)
}
