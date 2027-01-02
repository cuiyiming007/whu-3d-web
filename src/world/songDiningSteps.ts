import { Model,Skin } from './mesh.ts'
import { shade,type V3 } from './math.ts'
import { sides } from './details.ts'
import { axis,south,lower,upper,rise,run,going,mid,floor,wide,lowEnd,landing,lip,top } from './songDiningPlan.ts'

const post=0xaaa99f,bar=0xbebeb4,panel=0xc2bfb4,edge=0x8c8d86
const granite=0xb6ac99,bed=0x938c80,tile=0xaea69b

// Vertical jambs and sloping panels. The handrail and the sill are
// separated from the two shallow reliefs by narrow daylight slots.
function strip(m:Model,l:number,r:number,a:number,b:number,h:number,d:number,color:number){
  const t=d*.5
  m.quad([l,a,t],[r,b,t],[r,b+h,t],[l,a+h,t],color,Skin.washed,r-l,h,.87)
  m.quad([r,b,-t],[l,a,-t],[l,a+h,-t],[r,b+h,-t],color,Skin.washed,r-l,h,.87)
  m.quad([l,a+h,t],[r,b+h,t],[r,b+h,-t],[l,a+h,-t],color,Skin.granite,r-l,d)
  m.quad([l,a,-t],[r,b,-t],[r,b,t],[l,a,t],edge)
}

function finial(m:Model,x:number,y:number){
  m.box(x,y-.094,0,.163,1.247,.163,post,Skin.granite)
  m.box(x,y+1.082,0,.201,.174,.201,bar,Skin.washed)
  m.detail(()=>{
    m.box(x,y+1.044,0,.213,.052,.213,edge)
    m.column(x,y+1.254,0,.141,.036,bar,4,.099,Skin.granite)
    for(const s of sides){
      m.beam([x,y+1.167,s*.099],[x,y+1.167,s*.104],.076,post,8)
      m.beam([x+.099*s,y+1.167,0],[x+.104*s,y+1.167,0],.076,post,8)
    }
  })
}

export function stoneRail(m:Model,from:V3,to:V3,n:number,first=true,last=true){
  const [x,y,z]=from,[u,t,v]=to
  const w=Math.hypot(u-x,v-z),h=(t-y)/w
  m.at(x,y,z,Math.atan2(z-v,u-x),()=>{
    strip(m,0,w,-.128,t-y-.128,.188,.231,post)
    strip(m,0,w,.934,t-y+.934,.096,.11,bar)
    for(let i=0;i<=n;i++){
      const l=w*i/n,r=l+w/n
      if((first||i>0)&&(last||i<n))finial(m,l,l*h)
      if(i===n)continue
      strip(m,l,r,l*h+.217,r*h+.217,.566,.104,bar)
      m.detail(()=>{
        const c=(l+r)/2
        m.box(c,h*c+.029,0,.124,.926,.112,edge,Skin.granite)
        for(const a of [l,c]){
          const end=a+w/(2*n)
          strip(m,a+.112,end-.112,h*(a+.112)+.312,h*(end-.112)+.312,.377,.116,edge)
          strip(m,a+.133,end-.133,h*(a+.133)+.337,h*(end-.133)+.337,.337,.132,panel)
        }
      })
    }
  })
}

// A central flight carried over a covered footway and two flights
// running parallel to the road. Do not fill the void below the first.
function stairs(m:Model,w:number,h:number,n:number,depth:number,hollow:boolean){
  const d=(n-1)*depth
  for(let i=0;i<n;i++){
    const a=i*depth,b=a+depth,u=h-rise*i,v=u-rise
    m.quad([-w,v,a],[w,v,a],[w,u,a],[-w,u,a],bed,Skin.washed,w*2,rise,.826)
    if(i+1<n)m.slab(0,v,(a+b)/2,w*2,depth,shade(granite,.964+.05*Math.sin(i*2.31)),Skin.granite)
    m.detail(()=>m.box(0,u-.035,a-.012,2*w,.034,.022,0xd0cabc,Skin.granite))
  }
  const base=hollow?h-.547:-.136,end=hollow?mid-.445:-.136
  for(const s of sides){
    const x=w*s
    m.quad([x,base,0],[x,end,d],[x,h-rise*n,d],[x,h,0],tile,Skin.smallSlip,d,Math.max(.441,h))
  }
  if(hollow)m.quad([-w,base,0],[w,base,0],[w,end,d],[-w,end,d],0x9e988d,Skin.panel,2*w,d)
}

function flights(m:Model){
  m.box(0,floor-.491,(top+south-1.441)/2,2*wide,.491,top-south+1.441,granite,Skin.granite)
  m.at(0,0,top,0,()=>stairs(m,wide,floor,upper,going,true))
  m.platform(0,-.18,(landing+lip)/2,2*wide,mid+.18,lip-landing,tile,Skin.smallSlip,granite,Skin.granite)
  stoneRail(m,[-wide,mid,lip],[wide,mid,lip],6)
  for(const s of sides){
    const x=s*wide,u=s*lowEnd
    m.at(x,0,(landing+lip)/2,s*Math.PI/2,()=>stairs(m,(lip-landing)/2,mid,lower,run,false))
    stoneRail(m,[x,floor-.064,south+.068],[x,mid+.062,landing],2)
    for(const z of [landing,lip])stoneRail(m,[x,mid,z],[u,.039,z],3,false)
    // Carved, scalloped return stones at the street-side feet.
    m.detail(()=>{
      for(const [d,h,r] of [[.19,.461,.199],[.463,.308,.171],[.679,.155,.129]]){
        const a=(lowEnd+d)*s
        m.box(a,-.117,lip,.29,h+.117,.181,bar,Skin.granite)
        m.beam([a,h,lip-.096],[a,h,lip+.096],r,bar,12,r,Skin.granite)
        m.beam([a,h,lip+.098],[a,h,lip+.106],r*.69,post,12)
      }
    })
  }
}

export function diningStair(m:Model){
  m.platform(axis,-.726,(south+33.873)/2,31.09,.726,33.873-south,0x978c7e,Skin.washed,
    0xbeb8ac,Skin.terrazzo)
  m.at(axis,0,0,0,()=>flights(m))
}
