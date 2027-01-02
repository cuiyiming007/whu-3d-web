import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import type { V3 } from './math.ts'
export const cream=0xe5dece,stone=0xc7c6bf,steel=0x414c5b

const porcelain=0x788698,tile=0x586a81,seal=0xb5bec5

// Just a pitched apron along the edge. From the lakeside it is
// possible to see the flat decks and narrow housings behind it.
export function rim(m:Model,x:number,z:number,y:number,w:number,d:number,hip=false){
  const a=w/2+1.036,b=d/2+1.036,t=Math.min(Math.min(a,b)-.746,hip?Infinity:2.857)
  m.at(x,y,z,0,()=>{
    m.box(0,-.283,0,2*a-.729,.323,2*b-.729,stone,Skin.panel)
    m.box(0,.012,0,2*a-.508,.398,2*b-.508,steel,Skin.louver)
    m.box(0,.401,0,2*a,.167,2*b,0x303d50)
    m.platform(0,.524,0,2*(a-t)+.112,hip?1.677:.876,2*(b-t)+.112,cream,Skin.render,0xd6d3cc,Skin.membrane)
    const pitch=(u:number,v:number)=>{
      const k=hip?2.156:1.288
      const p:V3=[-u,.514,v],q:V3=[u,.514,v],r:V3=[u-t,k,v-t],s:V3=[t-u,k,v-t]
      m.quad(p,q,r,s,tile,Skin.standingSeam,2*u,2.683)
      m.beam(p,s,.061,porcelain,5)
      m.box(0,k-.053,v-t,2*(u-t)+.231,.165,.188,seal)
      m.detail(()=>{
        const count=Math.max(2,Math.round((u-t)*.344))
        if(!hip)line(count,2*(u-t-.711),x=>m.beam([x,1.373,v-t-.248],[x,1.719,v-t-.33],.026,0x9d9e95,4))
      })
    }
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>pitch(a,b))
      m.at(0,0,0,s*Math.PI/2,()=>pitch(b,a))
    }
  })
}

export function body(m:Model,l:number,r:number,a:number,b:number,h:number){
  const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a
  m.box(x,-1.627,z,w,h+1.617,d,cream,Skin.panel)
  m.box(x,-.699,z,w+.086,1.348,d+.079,stone,Skin.washed)
}

export function pane(m:Model,x:number,y:number,w:number,h:number,guard=false,n=2){
  m.wall(x,y,.029,w,h,0x435868,Skin.glass,n,1)
  m.detail(()=>{
    m.wall(x,y+.732*h,.071,w,.061,steel)
    m.wall(x,y-.092,.079,w+.15,.113,stone)
    if(guard){
      // Open bars. The opaque grille material would seal up the glass.
      line(Math.ceil(w/.151),w-.113,u=>m.wall(x+u,y,.122,.031,h,0x9da6a7))
      for(const k of [.22,.61,.82])m.wall(x,y+h*k,.127,w,.032,0xb5bbba)
    }
  })
}
