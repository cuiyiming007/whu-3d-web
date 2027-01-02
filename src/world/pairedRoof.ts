import { Model, Skin, unit } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import { sashHood } from './villaHoods.ts'
import { pressedEave } from './villaTiles.ts'
import type { Pair } from './pairedJoinery.ts'
import { half, front, projection, span, centre, wall, depth, eave } from './pairedPlan.ts'

// The outer slope of each projecting gable and the small end hip have
// one continuous pitch. The valleys on their inner sides finish at the
// two corners of the court. No hidden hip passes through the gables.
const edge=.539,a=half+edge,b=depth/2+edge,mid=-projection/2
const rise=.648,low=eave-.211,high=low+rise*b,top=low+rise*(a-centre)
const end=a-b,inner=2*centre-a,frontZ=front+.406,courtZ=wall+edge,backZ=-front-edge
const joint=courtZ-(a-centre)
const fascia=0x7d3628,wood=0x56362a

type RoofPoint=[x:number,z:number]
function slope(m:Model,tile:number,x:number,z:number,pts:RoofPoint[]){
  const n=unit(rise*x,1,rise*z)
  const start=m.index(),length=Math.hypot(1,rise)
  for(const [u,v] of pts){
    const d=x?a-u*x:b-(v-mid)*z
    m.vertex([u,low+d*rise,v],n,shade(tile,.876+d*.044),Skin.pressedTile,z*u-x*v,d*length)
  }
  // Keep the upward winding even on the mirrored slopes.
  const [p,q,r]=pts,sign=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
  for(let j=1;j+1<pts.length;j++)m.face(start,start+j+(sign<0?1:0),start+j+(sign>0?1:0))
}

function lip(m:Model,length:number,tile:number,offset=0){
  m.at(0,low,0,0,()=>pressedEave(m,length,rise,tile,offset))
  m.box(0,low-.138,0,length,.138,.097,fascia)
  m.detail(()=>line(Math.max(1,Math.round(length/.414)),length-.247,x=>{
    m.box(x,low-.226,-.308,.089,.128,.662,wood)
  }))
}

function stack(m:Model,x:number,top:number,z:number,brick:number,count:number){
  m.at(x,0,z,0,()=>{
    const extra=count===4?.455:0
    m.box(0,top-2.609,0,.957+extra,2.501,.685,brick,Skin.bond)
    m.box(0,top-.201,0,1.043+extra,.066,.747,0x70655c)
    m.box(0,top-.135,0,1.156+extra,.102,.831,0xaa9885,Skin.ashlar)
    m.box(0,top-.033,0,1.209+extra,.068,.885,0xb7ad9c)
    m.detail(()=>{
      // Upright pots on the crown, a short apron and two side flashings.
      line(count,count===2?.439:count===4?1.124:.58,u=>{
        m.column(u,top+.031,0,.103,.493,0xa98e70,8,.096)
        m.column(u,top+.507,0,.107,.029,0xb6a189,8)
        m.column(u,top+.534,0,.077,.003,0x33281f,8)
      })
      if(x!==0)return
      const y=(z:number)=>high+rise*(z-mid)+.024
      const mat=0x958777
      for(const s of sides){
        const a:V3=[s*.472,y(z-.521),-.521],b:V3=[s*.722,a[1],a[2]]
        const c:V3=[s*.722,y(z+.472),.472],d:V3=[s*.472,c[1],c[2]]
        m.quad(a,b,c,d,mat)
        m.beam(a,d,.028,0x6c5e56,5)
      }
      m.box(0,y(z-.51)-.012,-.444,1.349,.115,.178,mat)
    })
  })
}

// The rear slope at No. 5 has a darker field broken by pale patches.
// Join adjacent courses along the same lines, with constant tile width.
function mottledPitch(m:Model,tile:number){
  const n=unit(0,1,-rise),rand=random(51931),cols=39
  const length=b*Math.hypot(1,rise),rows=Math.ceil(length/.312)
  const base=m.index()
  for(let j=0;j<=rows;j++){
    const v=Math.min(1,j*.312/length),d=b*v
    for(let i=0;i<=cols;i++){
      const x=(a-d)*(2*i/cols-1)
      const k=rand(),c=k<.121?0xb68e79:k<.512?0x604743:tile
      m.vertex([x,low+d*rise,backZ+d],n,c,Skin.pressedTile,-x,v*length)
      if(!i||!j)continue
      const q=base+j*(cols+1)+i
      m.face(q,q-cols-1,q-cols-2)
      m.face(q,q-cols-2,q-1)
    }
  }
}

export function pairedRoof(m:Model,p:Pair){
  const {brick,tile}=p
  const ridge=shade(tile,1.185)
  m.box(0,low-.107,mid,2*a,.102,2*b,wood)
  m.beam([-end,high,mid],[end,high,mid],.105,ridge)
  if(p.no===5)mottledPitch(m,tile)
  else slope(m,tile,0,-1,[[-a,backZ],[a,backZ],[end,mid],[-end,mid]])
  m.at(0,0,backZ,Math.PI,()=>lip(m,2*a,tile))
  m.at(0,0,courtZ,0,()=>lip(m,2*inner,tile))
  // Split the concave front hexagon along the crown lines.
  slope(m,tile,0,1,[[-inner,courtZ],[inner,courtZ],[centre,joint],[-centre,joint]])
  slope(m,tile,0,1,[[-centre,joint],[centre,joint],[end,mid],[-end,mid]])
  for(const s of sides){
    const x=s*centre
    slope(m,tile,s,0,[[s*a,backZ],[s*a,frontZ],[x,frontZ],[x,joint],[s*end,mid]])
    m.beam([s*a,low,backZ],[s*end,high,mid],.089,ridge)
    m.beam([x,top,joint],[s*end,high,mid],.092,ridge)
    m.at(s*a,0,(frontZ+backZ)/2,s*Math.PI/2,()=>lip(m,frontZ-backZ,tile,-s*(frontZ+backZ)/2))
    // Reflect the other pitch in each gable's own centreline.
    m.at(2*x,0,0,0,()=>slope(m,tile,-s,0,[[-s*a,courtZ],[-s*a,frontZ],[-x,frontZ],[-x,joint]]))
    m.beam([s*inner,low,courtZ],[x,top,joint],.037,0x693f38)
    m.beam([x,top,frontZ],[x,top,joint],.101,ridge)
    m.at(s*inner,0,(frontZ+courtZ)/2,-s*Math.PI/2,()=>lip(m,frontZ-courtZ,tile,s*(frontZ+courtZ)/2))
    m.at(x,0,front,0,()=>{
      const u=span/2,y=top-u*rise
      const k=m.index()
      for(const [v,h] of [[-u,y],[u,y],[0,top]]){
        m.vertex([v,h,0],[0,0,1],brick,Skin.bond,v,h)
      }
      m.face(k,k+1,k+2)
      m.wall(0,eave-.028,0,span,y-eave+.028,brick,Skin.bond,span,y-eave+.028)
    })
    m.detail(()=>{
      for(const t of sides){
        const r=x+t*(a-centre)
        const w=frontZ+.03
        m.quad([r,low-.166,w],[x,top-.166,w],[x,top,w],[r,low,w],fascia)
        m.quad([r,low-.166,w],[x,top-.166,w],[x,top-.166,courtZ],[r,low-.166,courtZ],wood)
        m.beam([x,top,w],[r,low,w],.057,shade(tile,1.279),5)
        m.beam([x,top-.139,w],[r,low-.139,w],.024,0x562c22,4)
      }
    })
    // The three houses below the middle road show red hoods in
    // the aerial. The rear of No. 7 has a light grey metal trim.
    const lower=p.no<=6
    const run=lower?(s>0?2.27:2.065):1.826
    const spacing=lower?(s>0?2.259:1.57):1.617
    const cover=lower?0x9d443c:undefined
    for(const t of sides)m.at(t*spacing,low+run*rise,mid+s*(b-run),s>0?0:Math.PI,()=>{
      sashHood(m,1.933,.919,rise,p.paint,cover)
    })
    stack(m,s*(lower?6.232:6.775),12.438,-front+4.011,brick,p.no<=5?4:3)
  }
  stack(m,0,12.891,mid-(p.no<=6?.638:.99),brick,2)
}
