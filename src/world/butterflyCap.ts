import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { panel } from './stoneRelief.ts'
import { reliefStroke } from './reliefStroke.ts'
import { type V2 } from './math.ts'
import { jamb } from './butterflyPlan.ts'

const lime=0xd4c6af,stone=0xc7baa5,shade=0x978674

// On the east entrance four turns make a repeat. The two short inside
// strokes point up and their longer neighbours point down.
function keys(m:Model,w:number,front:boolean){
  const half=[[6,5],[6,2],[8,2],[8,8],[2,8],[2,0],[10,0],[10,8],[18,8],[18,0],[12,0],[12,6],[15,6],[15,2]]
  const cells=front?3:1.5,pitch=(w-.072)/cells
  for(let i=0;i<cells*2;i++){
    const s=i%2?-1:1
    const u=-w/2+.036+pitch*Math.floor(i/2)
    const path:V2[]=half.map(([x,y])=>[u+(s<0?39-x:x)*pitch/39,11.733-y*.0511])
    const points:V2[]=[],other:V2[]=[]
    const thickness=front?.03:.026
    reliefStroke(path,j=>j&&j<path.length-1?thickness*Math.SQRT2:thickness).forEach(({u,v,left,right},j)=>{
      const [x,y]=path[j]
      points.push([x+u*left,y+v*left])
      other.push([x-u*right,y-v*right])
    })
    panel(m,points.concat(other.reverse()),.054,.118,0xd8cbb5,0x958472)
  }
}

// A broad rounded roll below the straight parapet on the returns.
// The central arch rises without a projecting cornice on this entrance.
function roll(m:Model,w:number,y:number,depth:number){
  const profile:V2[]=[
    [0,.027],[.035,.117],[.09,.143],[.168,.183],[.236,.207],
    [.306,.218],[.373,.206],[.416,.179],[.451,.117],[.461,.064],
  ]
  for(let i=1;i<profile.length;i++){
    const [a,z]=profile[i-1],[b,r]=profile[i]
    const l=w*.5+z*.298,u=w*.5+r*.298
    m.quad([-l,y+a,z],[l,y+a,z],[u,y+b,r],[-u,y+b,r],stone,Skin.weathered)
    for(const s of sides){
      m.quad([s*l,y+a,s<0?-depth:z],[s*l,y+a,s<0?z:-depth],
        [s*u,y+b,s<0?r:-depth],[s*u,y+b,s<0?-depth:r],stone,Skin.weathered)
    }
  }
}
export const westCap=11.296

export function butterflyFrieze(m:Model,w:number,main:boolean,front=false) {
  if(!main){
    m.box(0,8.972,-.137,w+.054,.098,.427,lime,Skin.granite)
    m.box(0,9.022,-.093,w+.057,.931,.31,stone,Skin.washed,.924)
    m.box(0,9.874,-.046,w+.124,.081,.364,lime,Skin.granite)
    m.box(0,9.942,-.139,w+.041,.455,.341,shade,Skin.granite)
    roll(m,w,9.948,.341)
    m.box(0,10.389,-.054,w+.172,.097,.628,shade,Skin.granite,.788)
    m.box(0,10.48,-.127,w+.225,.173,.784,stone,Skin.granite)
    m.box(0,10.642,-.236,w+.047,westCap-10.642,.59,0xbbaf9b,Skin.washed)
    m.box(0,westCap-.042,-.244,w+.091,.044,.652,lime,Skin.granite)
    return
  }
  m.box(0,10.972,-.114,w+.061,.157,.424,lime,Skin.granite)
  m.box(0,11.095,-.092,w+.046,.824,.313,stone,Skin.render,.834)
  m.box(0,11.884,-.086,w+.127,.113,.451,lime,Skin.granite)
  m.box(0,11.976,-.145,w+.073,.507,.334,0xc1b19a,Skin.washed,.82)
  roll(m,w,11.979,.294)
  m.box(0,12.437,-.066,w+.185,.074,.522,shade,Skin.granite)
  m.box(0,12.492,-.091,w+.205,.168,.617,stone,Skin.granite)
  m.box(0,12.646,-.143,w+.228,.265,.777,0xbbae99,Skin.granite,.813)
  m.box(0,12.901,-.168,w+.239,.038,.831,lime)
  m.detail(()=>{
    keys(m,w,front)
    line(Math.round(w/.81),w-.729,x=>m.wall(x,12.664,.249,.009,.219,0x867969))
  })
}

// The little pediment stops short of both outer corners, leaving two
// short level shoulders on the coping. The western entrance has none.
export function butterflyPediment(m:Model){
  const foot=12.928,width=1.854,peak=13.535
  const veil=0xb8aa96
  m.tri([-width,foot,.026],[width,foot,.026],[0,peak,.026],veil,Skin.washed)
  m.tri([width,foot,-.974],[-width,foot,-.974],[0,peak,-.974],veil)
  for(const s of sides){
    const x=width*s
    const a=s>0?-.974:.026,b=s>0?.026:-.974
    m.quad([x,foot,a],[0,peak,a],[0,peak,b],[x,foot,b],stone,Skin.granite)
    m.detail(()=>{
      m.beam([0,peak,.026],[x,foot,.026],.023,lime,5)
      m.box(s*(jamb-.007),12.911,-.127,.067,.073,.824,stone,Skin.granite)
      m.wall(.445*s,foot+.018,.031,.009,.419,shade)
    })
  }
}
