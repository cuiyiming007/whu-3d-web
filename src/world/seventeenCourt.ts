import { Model, Skin } from './mesh.ts'
import { facade, line, palm, sides } from './details.ts'
import { tiled } from './villaMasonry.ts'
import { pressedPitch, pressedEave } from './villaTiles.ts'
import { panelLeaf, plinth, windowBays, type Bay } from './villaBays.ts'
import { first, front, annex, garden, link, post, path, passageLevel, pathLevel } from './seventeenPlan.ts'

const trim=0xe0dcd5,wood=0x57332a,footing=0x9d988f
const top=6.736

function rail(m:Model,w:number,y:number,rise=0){
  m.beam([-w/2,y+.865,0],[w/2,y+.865+rise,0],.059,wood,4)
  m.beam([-w/2,y+.076,0],[w/2,y+.076+rise,0],.047,wood,4)
  const n=Math.max(1,Math.round(w/.129))
  line(n,w-w/n,u=>m.box(u,y+.069+rise*(u/w+.5),0,.062,.812,.053,wood))
}

/** The far eave can be seen over the link from both sides. On the east
 * the plinth continues around the corner as two courses of light stone.
 * The door and window frames are set behind the timber guardrail. */
function wing(m:Model,brick:number,tile:number){
  const {x,z,w,d,recess,level:y}=annex,f=link.front,h=top-y
  const l=-2.59,r=3.431
  m.at(x,y,z,0,()=>{
    m.box(0,-1.773,0,w,1.758,d,footing,Skin.ashlar)
    m.box(0,-.135,0,w+.008,.135,d+.012,0xc3bdb2,Skin.paving)
    facade(m,w,d,(span,k)=>{
      if(!k)return
      const bays:Bay[]=k===2?[{x:1.712,y:.772,w:1.14,h:1.436},{x:-2.192,y:.772,w:1.14,h:1.436}]:[]
      windowBays(m,-span/2,span/2,h,brick,bays)
      plinth(m,-span/2,span/2,.495,.781)
    })
    tiled(m,w,d,h,tile,.577,true,.558,1)
  })
  for(const [a,b] of [[x-w/2,l],[r,x+w/2]])m.at(0,y,f,0,()=>{
    m.wall((a+b)/2,0,0,b-a,h,brick,Skin.bond)
    plinth(m,a,b,.495,.781)
    const left=b===l
    m.at(left?b:a,0,-recess/2,left?Math.PI/2:-Math.PI/2,()=>{
      m.wall(0,0,0,recess,h,brick,Skin.bond)
      plinth(m,-recess/2,recess/2,.495,.781)
    })
  })
  m.at(0,y,f-recess,0,()=>{
    const door=-1.332
    windowBays(m,l,r,h,brick,[{x:door,y:.018,w:1.235,h:2.196,lights:0},
      {x:.362,y:.847,w:1.36,h:1.289,bars:2,paint:wood},{x:2.31,y:.847,w:1.373,h:1.289,bars:2,paint:wood}])
    panelLeaf(m,door,.018,1.235,2.196,wood)
    for(const s of sides)m.box(door+s*.626,0,-.021,.111,2.283,.109,trim)
    m.box(door,2.193,-.003,1.347,.104,.083,trim)
    m.box((r+l)/2,h-.37,.446,r-l,.144,recess+.736,trim)
  })
  const a=link.east,b=1.973
  for(const u of [a,b])m.box(u,y,f-.071,.131,h-.318,.129,wood)
  for(const [u,v] of [[a,b],[b,r]])m.at((u+v)/2,0,f-.071,0,()=>rail(m,v-u,y))
  m.box((a+r)/2,top-.486,f-.071,r-a,.134,.169,wood)
}

function passage(m:Model,tile:number){
  const {foot,tread,west,east,front:f}=link
  const mid=(west+east)/2,w=east-west+.124,end=-front,t=(f+end)/2,gap=end-f
  const slab=(a:number,b:number,y:number)=>{
    m.box(mid,1.586,(a+b)/2,w,y-1.685,b-a,footing,Skin.ashlar)
    m.box(mid,y-.12,(a+b)/2,w+.015,.12,b-a,0xb6ad9f,Skin.paving)
  }
  slab(foot,end,first)
  for(let i=0;i<4;i++)slab(foot-(i+1)*tread,foot-i*tread,passageLevel(i+1))
  slab(f,foot-4*tread,annex.level)
  const high=6.131,run=w/2+.336,k=.454
  for(const s of sides)m.at(mid,high,t,s*Math.PI/2,()=>{
    const u=gap/2+.069,pitch=k/run
    pressedPitch(m,0,pitch,k,[[-u,run],[u,run],[u,0],[-u,0]],0,tile,wood)
    m.at(0,0,run,0,()=>pressedEave(m,2*u,pitch,tile))
    m.box(0,-.112,run,2*u,.126,.091,wood)
  })
  m.box(mid,high-.197,t,run*2,.116,gap,trim)
  m.beam([mid,high+k,f],[mid,high+k,end],.076,tile)
  for(const u of [west,east]){
    for(const z of [f+.085,foot-.051,path.front+.061,end-.091]){
      const y=z<foot-.1?annex.level:first
      m.box(u,y,z,.124,high-y-.134,.121,wood)
    }
    m.box(u,high-.282,t,.153,.147,gap,wood)
    const segment=(a:number,b:number,y:number,h=0)=>m.at(u,0,(a+b)/2,Math.PI/2,()=>rail(m,b-a,y,h))
    segment(u===east?path.front+.061:foot,end,first)
    segment(foot-tread*4,foot,first,annex.level-first)
    segment(f,foot-tread*4,annex.level)
  }
}

/** The last few paving stones disappear into the hillside. Keep the walk
 * surface and its two small transitions in sync with the visible flags. */
function eastPath(m:Model){
  const {front:f,back,end,steps,tread,grade}=path,d=f-back
  const paving=(a:number,b:number,y:number)=>{
    m.box((a+b)/2,1.643,(back+f)/2,b-a,y-1.761,d,footing,Skin.rubble)
    m.box((a+b)/2,y-.119,(back+f)/2,b-a,.119,d,0xa89f95,Skin.paving)
  }
  paving(link.east+.07,steps,first)
  for(let i=0;i<2;i++)paving(steps+i*tread,steps+(i+1)*tread,pathLevel(i+1))
  const a=end-1.421
  paving(steps+2*tread,a,grade)
  m.quad([a,grade,f],[end,2.166,f],[end,2.166,back],[a,grade,back],0xa89f95,Skin.paving,1.465,d)
  m.quad([a,1.643,f],[end,1.643,f],[end,2.166,f],[a,grade,f],footing,Skin.rubble)
  m.quad([end,1.643,back],[a,1.643,back],[a,grade,back],[end,2.166,back],footing,Skin.rubble)
  m.quad([end,1.643,f],[end,1.643,back],[end,2.166,back],[end,2.166,f],footing,Skin.rubble)
  const pole=0x373431,cap=0x9b9991
  m.at(post.x,2.273,post.z,0,()=>{
    m.column(0,-.098,0,.088,.951,pole,8)
    m.column(0,.814,0,.051,2.912,pole,8)
    m.column(0,3.708,0,.073,.091,cap,8,.053)
    m.detail(()=>{
      m.box(0,3.478,.455,.058,.059,.998,pole)
      for(const z of [.551,.936]){
        m.box(0,3.463,z,.048,.158,.047,pole)
        m.beam([0,3.596,z-.078],[0,3.541,z+.123],.075,cap,6)
        m.beam([0,3.563,z+.049],[0,3.511,z+.156],.049,pole,6)
      }
    })
  })
  palm(m,garden.x,garden.z,4.791,1.228)
  m.detail(()=>{
    for(const [x,z,h] of [[7.888,-5.702,1.916],[10.014,-9.719,2.359],[12.141,-5.473,1.352],[12.358,-9.996,1.746]]){
      m.ellipsoid(x,2.176,z,.978,.793,.851,0x697843,7,4,false,Skin.foliage)
      palm(m,x,z,h,1.729,.622)
    }
  })
}

export function rear(m:Model,brick:number,tile:number){
  wing(m,brick,tile)
  passage(m,tile)
  eastPath(m)
}
