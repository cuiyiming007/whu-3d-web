import { type Model, Skin, unit } from './mesh.ts'
import { pressedEave } from './villaTiles.ts'
import { line, sides } from './details.ts'
import { half, depth, wing, front, rear } from './gengziPlan.ts'

// The tiled roof of the transverse block ends in two short hips. Four
// valleys meet the higher-looking gable above the former assembly hall.
export const eave=6.907
export const rise=2.056
const end=wing+.464,cut=end-4.374,a=half+.536,b=depth/2+.476
const terra=0xae533a,cap=0xba664a,eaves=0x84402f,soffit=0x985e41,board=0xd09464

/** Keep a constant tile width right up to the hips and valleys. */
function slope(m:Model,l:number,r:number,p:number,q:number,run:number){
  const n=unit(0,run,rise),k=m.index(),length=Math.hypot(run,rise)
  m.vertex([l,0,run],n,terra,Skin.pressedTile,l,0)
  m.vertex([r,0,run],n,terra,Skin.pressedTile,r,0)
  m.vertex([q,rise,0],n,terra,Skin.pressedTile,q,length)
  m.face(k,k+1,k+2)
  if(q>p){
    m.vertex([p,rise,0],n,terra,Skin.pressedTile,p,length)
    m.face(k,k+2,k+3)
  }
  const u=(l+r)*.5,w=r-l
  m.at(u,0,run,0,()=>pressedEave(m,w,rise/run,terra,u))
  m.box(u,-.176,run-.034,w+.033,.178,.097,eaves)
  m.detail(()=>{
    m.box(u,-.143,run+.024,w+.02,.064,.021,board)
    line(Math.round(w/.487),w-.293,x=>m.box(x+u,-.321,run-.336,.098,.149,.594,soffit))
  })
}

export function schoolRoof(m:Model,paint:number){
  const h=eave+rise
  m.box(0,eave-.142,-depth/2,2*end,.131,2*b,soffit)
  m.beam([-cut,h,-depth/2],[cut,h,-depth/2],.098,cap)
  const forward=front+.37+depth/2,back=-rear+.37-depth/2
  m.box(0,eave-.147,(rear+front)*.5,2*a,.13,front-rear-.072,soffit)
  m.beam([0,h,rear-.43],[0,h,front+.43],.114,cap)
  for(const s of sides){
    m.at(0,eave,-depth/2,s===1?0:Math.PI,()=>{
      slope(m,-end,-a,-cut,0,b)
      slope(m,a,end,0,cut,b)
      for(const sign of sides){
        m.beam([sign*end,0,b],[sign*cut,rise,0],.089,cap)
        m.beam([sign*a,.008,b],[0,rise,0],.046,eaves)
      }
    })
    m.at(s*cut,eave,-depth/2,s*Math.PI/2,()=>slope(m,-b,b,0,0,end-cut))
    m.at(0,eave,-depth/2,s*Math.PI/2,()=>{
      const left=s===1?forward:back,right=s===1?back:forward
      slope(m,-left,-b,-left,0,a)
      slope(m,b,right,0,right,a)
    })
    m.at(0,eave,s===1?front:rear,s===1?0:Math.PI,()=>{
      const low=rise*(1-half/a)
      m.wall(0,-.054,0,half*2,low+.054,paint,Skin.render)
      m.tri([-half,low,0],[half,low,0],[0,rise,0],paint,Skin.render)
      for(const side of sides){
        m.beam([side*a,0,.372],[0,rise,.372],.113,eaves,4)
        m.beam([side*a,-.126,.368],[0,rise-.126,.368],.094,board,4)
        m.detail(()=>{
          for(let j=1;j<=8;j++){
            const t=j/8.75
            m.box(side*half*t,rise*(1-half*t/a)-.326,.144,.135,.167,.347,soffit)
          }
        })
      }
    })
  }
}
