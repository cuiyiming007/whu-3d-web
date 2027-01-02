import { Model,Skin } from './mesh.ts'
import { shade,type V3 } from './math.ts'
import { hoop } from './courts.ts'
import { line,sides } from './details.ts'
import { floor,edge,rail,wall,upper,lower,rise,tread,pause,second,mid,foot,lamp,lampZ,post,postZ } from './songyuanStadiumPlan.ts'

const steel=0xc2cccd,plaster=0xe1ded3,cap=0xc7c5ba
const baseColumn=0xc3b9a9,treadGrey=0x777369,weathered=0x666156

function flight(m:Model,z:number,y:number,n:number){
  for(let i=1;i<n;i++){
    const a=z+(i-1)*tread,b=a+tread,h=y-rise*i
    m.quad([-wall,h,b],[wall,h,b],[wall,h,a],[-wall,h,a],
      shade(treadGrey,.981+.034*Math.sin(i*3.738)),Skin.granite,2*wall,tread)
    m.quad([-wall,h,a],[wall,h,a],[wall,h+rise,a],[-wall,h+rise,a],
      weathered,Skin.washed,2*wall,rise,.764)
    m.detail(()=>m.box(0,h-.024,b-.019,2*wall,.027,.034,0xaaa599,Skin.granite))
  }
  const end=z+(n-1)*tread,h=y-rise*n
  m.quad([-wall,h,end],[wall,h,end],[wall,h+rise,end],[-wall,h+rise,end],weathered,Skin.washed,2*wall,rise)
}

// Two flights, each with a separate tubular return at both ends and
// five uprights. A walker can change lanes on the half landing.
function rails(m:Model,x:number,z:number,y:number,n:number){
  const a=z+.072,b=z+(n-1)*tread-.052
  const point=(u:number,dy:number):V3=>[x,y+dy-rise*(.56+(u-z)/tread),u]
  const tube=(a:V3,b:V3,r=.043)=>m.beam(a,b,r,steel,6,r,Skin.metal)
  line(5,b-a,u=>tube(point((a+b)/2+u,-.243),point((a+b)/2+u,.958),.041))
  tube(point(a,.959),point(b,.959))
  tube(point(a,.355),point(b,.355),.031)
  for(const s of sides){
    const end=s>0?b:a
    let p=point(end,.956)
    for(let j=1;j<=8;j++){
      const t=Math.PI*j/8
      const q=point(end,.656+.301*Math.cos(t))
      q[2]+=s*.257*Math.sin(t)
      tube(p,q)
      p=q
    }
  }
}

function parapet(m:Model,x:number){
  const w=.167
  // The slender side wall has a level section at the landing only.
  const a:[number,number][]=[[edge,floor+1.063],[pause,mid+1.083],[second,mid+1.083],[foot,1.046]]
  for(let i=0;i<3;i++){
    const [z,h]=a[i],[v,g]=a[i+1]
    const base=(i===1?mid:i===0?floor:mid)-.927
    const bot=i===2?-.281:i===0?mid-.917:base
    for(const s of sides){
      const u=x+s*w
      m.quad([u,base,z],[u,bot,v],[u,g,v],[u,h,z],plaster,Skin.smallSlip,v-z,h-base,.86)
      m.quad([u,base+.369,z],[u,bot+.369,v],[u,bot+.465,v],[u,base+.465,z],cap)
    }
    m.quad([x-w,g,v],[x+w,g,v],[x+w,h,z],[x-w,h,z],cap,Skin.granite,2*w,v-z)
    m.quad([x-w,base,z],[x+w,base,z],[x+w,bot,v],[x-w,bot,v],cap)
  }
  m.box(x,-.123,foot-.19,.355,1.219,.411,plaster,Skin.smallSlip)
  m.box(x,mid-.929,(pause+second)/2,.361,2.051,second-pause,plaster,Skin.smallSlip)
}

function flood(m:Model,x:number){
  const green=0x476053
  m.box(x,-.107,lampZ,.424,.558,.424,0x77766c,Skin.washed)
  m.beam([x,.417,lampZ],[x,7.942,lampZ],.114,green,8,.068,Skin.metal)
  for(const i of [-1,0,1])m.at(x,7.837,lampZ,i*.721,()=>{
    m.box(0,0,.46,.081,.107,.917,green)
    m.box(0,.037,.837,.091,.506,.097,green)
    m.box(0,.311,.931,.76,.586,.338,0x394541,Skin.louver)
    m.wall(0,.384,1.116,.628,.417,0xd4d5c6,Skin.glassBlock)
  })
}

export function stadiumSteps(m:Model){
  const w=63
  m.platform(0,-.673,(edge+62.624)/2,w,.673,62.624-edge,0x908d84,Skin.washed,0xb7ae9d,Skin.terrazzo)
  m.at(post,-.128,postZ+14.768,Math.PI,()=>hoop(m,false,true))
  flight(m,edge,floor,upper)
  flight(m,second,mid,lower)
  m.slab(0,mid,(second+pause)/2,2*wall,second-pause,treadGrey,Skin.granite)
  m.quad([-wall,floor-.581,edge],[wall,floor-.581,edge],[wall,mid-.526,pause],[-wall,mid-.526,pause],
    0x978e80,Skin.panel,2*wall,pause-edge)
  m.box(0,-.229,(pause+second)/2,wall*2-.047,mid+.181,second-pause,0x888279,Skin.panel)
  m.wall(0,-.059,edge+.057,wall*2,3.394,0x313434,Skin.glass,18,3)
  line(7,wall*2-.689,x=>m.box(x,-.118,edge+.062,.259,4.697,.285,0xaaa497,Skin.panel))
  for(const s of sides){
    m.tri([s*wall,0,second],[s*wall,0,foot],[s*wall,mid,second],weathered,Skin.washed)
    for(const z of [edge+.057,pause-.063])
      m.box(s*(wall-.327),0,z,.567,z>edge+1?mid-.311:floor-.233,.442,baseColumn,Skin.washed)
    parapet(m,s*wall)
    rails(m,s*rail,edge,floor,upper)
    rails(m,s*rail,second,mid,lower)
    flood(m,s*lamp)
  }
}
