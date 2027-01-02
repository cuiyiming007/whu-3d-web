import { Model, Skin, unit } from './mesh.ts'
import { clamp, random, shade } from './math.ts'
import { line, sides } from './details.ts'
import { pressedEave } from './villaTiles.ts'
import * as old from './nineteenPlan.ts'
import * as last from './twentyPlan.ts'
import { roundLight } from './villaHoods.ts'

// Both ends rise from the hip, whereas the short, almost square stack
// sits just behind the ridge. The far aerial shows the west cap too.
function stacks(m:Model,brick:number){
  const cream=0xbfb29d
  function pot(x:number,y:number,z:number,h:number){
    m.column(x,y,z,.119,h-.034,0xc1af96,12,.101)
    m.column(x,y+h-.039,z,.112,.039,0xd4c2aa,12)
    m.column(x,y+h,z,.071,.004,0x564b44,12)
  }
  function cap(x:number,y:number,z:number,w:number,d:number){
    m.box(x,y-2.384,z,w,2.244,d,brick,Skin.bond)
    m.box(x,y-.151,z,w+.097,.079,d+.116,0x9c8d78,Skin.render)
    m.box(x,y-.083,z,w+.185,.091,d+.202,cream,Skin.render)
  }
  cap(-.279,12.884,-.891,1.061,1.004)
  for(const s of sides){
    const x=s*6.181
    cap(x,12.665,-.226,1.58,.543)
    m.detail(()=>{
      line(4,1.137,u=>pot(x+u,12.665,-.226,.615))
      for(const t of sides)pot(-.279+t*.2355,12.884,-.891+s*.2065,.517)
      // A small square cleanout interrupts the long front face.
      m.wall(x+.327*s,11.691,.049,.099,.119,0x463d38)
    })
  }
}

// A band of newer tile does not follow a straight line down a hip.
// Split the slope along laps so that changes of colour follow the
// actual courses. Keep one UV origin over all the repaired sections.
type Patch = (v:number)=>[left:number,right:number,colour:number]
function pitchedSide(m:Model,half:number,edge:number,run:number,peak:number,h:number,body:number,patch?:Patch){
  const n=unit(0,run,h),length=Math.hypot(run,h),slope=h/run
  const step=.312/length,wood=0x673931
  const rand=random(Math.round(371*run))
  const width=(v:number)=>half+(peak-half)*v
  const strip=(from:number,to:number,colour:number,l=-half,r=half)=>{
    const left=Math.max(l,-width(from)),right=Math.min(r,width(from))
    const upperLeft=clamp(left,-width(to),width(to)),upperRight=clamp(right,-width(to),width(to))
    if(right<=left)return
    const k=m.index()
    const pt=(x:number,v:number)=>m.vertex([x,v*h,edge-run*v],n,colour,Skin.pressedTile,x,v*length)
    pt(left,from);pt(right,from);pt(upperRight,to)
    m.face(k,k+1,k+2)
    if(upperRight>upperLeft){
      pt(upperLeft,to)
      m.face(k,k+2,k+3)
    }
  }
  strip(0,step,0x835d52)
  strip(step,2*step,0x82665c)
  if(!patch)strip(2*step,1,body)
  else for(let j=2;j*step<1;j++){
    const lo=j*step,hi=Math.min(1,lo+step)
    const [a,b,colour]=patch(lo)
    // Stagger the ends by one or two whole tiles.
    const snap=(x:number)=>.207*(Math.round(x/.207+rand()*3-1.5)-.215)
    const l=snap(a),r=Math.max(l,snap(b))
    strip(lo,hi,body,-half,l)
    strip(lo,hi,shade(colour,.95+.1*rand()),l,r)
    strip(lo,hi,body,r,half)
  }
  m.at(0,0,edge,0,()=>pressedEave(m,2*half,slope,0x72584e))
  m.box(0,-.178,edge,2*half,.151,.096,wood)
  m.detail(()=>line(Math.round(half*3.57),half*2-.401,u=>m.box(u,-.267,edge-.402,.079,.135,.804,wood)))
}

export function oldResidenceRoof(m:Model,brick:number){
  const a=old.half+old.overhang,b=old.block*.5+old.overhang,y=old.eave
  const h=old.attic,r=old.ridge
  m.at(0,y,old.centre,0,()=>{
    m.box(0,-.151,0,2*a,.15,2*b,0x51342c)
    m.beam([-r,h,0],[r,h,0],.115,0xc9b59e,8)
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>{
        const repair:Patch=v=>[-9.7,8.619*v-5.471,0x9f5441]
        pitchedSide(m,a,b,b,r,h,0x757176,s<0?repair:undefined)
        for(const t of sides)m.beam([t*a,0,b],[t*r,h,0],.091,0xc3af9c,8)
      })
      m.at(0,0,0,s*Math.PI/2,()=>pitchedSide(m,b,a,a-r,0,h,s>0?0x7a7274:0xa05b46))
      // Both pairs lie at nearly the same course. Those at the rear
      // are much closer to one another than those above the courtyard.
      const q=s>0?2.231:2.259
      for(const side of sides)m.at(side*(s>0?2.887:1.622),h*q/b+.039,s*(b-q),
        s>0?0:Math.PI,()=>roundLight(m,0x814c42,h/b))
    }
  })
  m.at(0,old.paving,old.centre,0,()=>stacks(m,brick))
}

// The road photograph gives the silhouette of the west hood against
// the hip. One matching rear hood is hidden by the large tree.
export function attic20(m:Model){
  const a=last.hw+last.overhang,b=last.hz+last.overhang
  const pitch=.664,h=pitch*b,r=a-1.008*b
  m.at(0,last.eave,0,0,()=>{
    m.box(0,-.151,0,2*a,.15,2*b,0x51342c)
    m.beam([-r,h,0],[r,h,0],.117,0xbca792,8)
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>{
        const repair:Patch=v=>v<.751?[1.386-3.18*v,10.411-3.59*v,0x737178]:[-6.19,-.629,0xb49981]
        pitchedSide(m,a,b,b,r,h,s>0?0x9a624a:0x676369,s>0?repair:undefined)
        for(const t of sides)m.beam([t*a,0,b],[t*r,h,0],.088,0xb39379,8)
        const q=s>0?1.958:1.913
        for(const t of sides)m.at(t*(s>0?4.239:4.583),pitch*q+.039,b-q,0,
          ()=>roundLight(m,0x923e3a,pitch,.929))
      })
      m.at(0,0,0,s*Math.PI/2,()=>pitchedSide(m,b,a,a-r,0,h,0x716e72))
    }
  })
}
