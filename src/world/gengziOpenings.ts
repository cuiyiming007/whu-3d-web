import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import { entry } from './gengziPlan.ts'
import { eave } from './gengziRoof.ts'
import { piercedFace } from './villaMasonry.ts'

export const paint=0xe5e3d8,edge=0xcecebd,ivory=0xefecdf,brick=0x676d78
const sash=0xd3d4c8,glass=0x465359,reveal=0x9e9d90,iron=0x474645
type Kind='fan'|'light'|'slider'|'window'|'barred'|'slit'|'open'|'roller'
export type Opening=[x:number,y:number,width:number,height:number,kind:Kind]

function sill(m:Model,w:number,d:number,blue:boolean){
  m.box(0,-.086,.074-d/2,w+.116,.082,.148+d,blue?0xb8b39e:edge,Skin.render)
  m.wall(0,-.126,.039,w+.094,.041,reveal)
}

function revealSides(m:Model,w:number,h:number,d:number,tone:number,skin:number,arched:boolean){
  const x=w/2
  m.quad([-x,0,0],[-x,0,-d],[-x,h,-d],[-x,h,0],tone,skin,d,h)
  m.quad([x,0,0],[x,h,0],[x,h,-d],[x,0,-d],tone,skin,h,d)
  if(!arched)m.quad([-x,h,0],[-x,h,-d],[x,h,-d],[x,h,0],shade(tone,.78),skin,d,w)
}

// The blue brick is visible on the intrados. The joinery is well behind
// the outer face, especially on the side photographed from the court.
function roundLight(m:Model,w:number,h:number,fan:boolean,blue:boolean) {
  const r=w/2,c=h-r,n=fan?24:12,d=fan?(blue?.343:.145):.14
  const wall=blue?brick:paint,skin=blue?Skin.bond:Skin.render
  const bar=blue?0x3e3831:ivory
  const p=(t:number,a:number,z:number):V3=>[a*Math.cos(t*Math.PI),c+a*Math.sin(t*Math.PI),z]
  revealSides(m,w,c,d,blue?0x525867:reveal,skin,true)
  m.wall(0,0,-d,w,c,glass)
  for(let i=0;i<n;i++){
    const l=i/n,u=(i+1)/n,a=p(l,r,0),b=p(u,r,0)
    m.tri([0,c,-d],p(l,r,-d),p(u,r,-d),glass)
    m.quad(a,b,p(u,r,-d),p(l,r,-d),shade(wall,.734),skin)
    m.quad(b,a,[a[0],h,0],[b[0],h,0],wall,skin)
  }
  if(fan)sill(m,w,d,blue)
  m.detail(()=>{
    const z=-d+.035
    for(const s of sides)m.box(s*(r-.021),0,z,.048,c,.069,bar)
    for(let i=0;i<n;i++){
      const l=i/n,u=(i+1)/n
      m.quad(p(l,r-.048,z),p(l,r,z),p(u,r,z),p(u,r-.048,z),bar)
      if(fan){
        for(const a of [.37,.695])m.beam(p(l,r*a,z),p(u,r*a,z),.016,bar,4)
        if(blue){
          const col=shade(0x747883,.931+(i*7%11)*.012)
          m.quad(p(l,r,.008),p(l,r+.217,.008),p(u,r+.217,.008),p(u,r,.008),col)
          m.beam(p(l,r,.013),p(l,r+.216,.013),.006,0xaaa899,4)
        }
      }
    }
    m.box(0,c-.032,z+.012,w,.061,.046,bar)
    if(fan){
      for(let j=1;j<10;j++)m.beam(p(j/10,.036,z+.02),p(j/10,r-.016,z+.02),.019,bar,4)
      line(7,.75*w,x=>m.box(x,0,z,.026,c,.046,bar))
      m.box(0,c*.5-.014,z+.007,w,.028,.042,bar)
      m.box(0,.006,z,w,.039,.057,bar)
    }else{
      for(const s of sides)m.box(s*r*.362,0,z,.027,h-.073,.042,sash)
      for(let j=1;j<=3;j++)m.box(0,c*j/4,z+.008,w,.029,.054,sash)
    }
  })
}

// Paired steel casements on the short wall have one deep opening per
// pair. The vertical white strip at the right is the return, not a pier.
export function casement(m:Model,w:number,h:number,d:number,bars=false,small=false){
  const bar=small?0x625c51:sash
  m.wall(0,0,-d,w,h,glass,Skin.glass,2,2,.807)
  m.detail(()=>{
    for(const s of sides)m.box(s*(w/2-.023),0,-d+.032,.047,h,.056,bar)
    m.box(0,0,-d+.04,.052,h,.077,bar)
    m.box(0,h-.041,-d+.036,w,.043,.053,bar)
    if(!small)m.box(0,h*.767,-d+.039,w,.051,.075,ivory)
    if(bars){
      const z=small?-.068:-.043
      line(small?3:9,w-(small?.174:.133),x=>m.box(x,0,z,.026,h,.031,iron))
      const count=small?9:3
      for(let j=1;j<=count;j++)m.box(0,j*h/(count+1),z+.017,w,.022,.037,small?0x848079:iron)
    }
  })
}

function windowBay(m:Model,w:number,h:number,kind:Kind,blue:boolean){
  if(kind==='fan'||kind==='light')return roundLight(m,w,h,kind==='fan',blue)
  const through=kind==='open',small=kind==='slit',roller=kind==='roller'
  const d=through?entry.wall:small?.363:roller?.242:.149
  revealSides(m,w,h,d,blue?(through?0x555b64:0x898780):reveal,blue&&through?Skin.bond:Skin.render,false)
  if(through)return
  if(roller){
    m.wall(0,0,-d,w,h,0x6b6656,Skin.louver,w,h)
    m.slab(0,.002,-d/2,w,d,0x867d69)
    return
  }
  sill(m,w,d,blue)
  if(kind==='slider'){
    m.wall(0,0,-d,w,h,glass)
    m.wall(-w*.226,.021,-d+.011,w*.532,h-.04,0x6b7274,Skin.glass,1,1)
    m.detail(()=>{
      for(const x of [-w/2+.02,.037,w/2-.02])m.box(x,0,-d+.041,.038,h,.07,sash)
      for(const y of [.005,h-.039])m.box(0,y,-d+.041,w,.036,.066,sash)
    })
  }else casement(m,w,h,d,small||kind==='barred',small)
}

export function schoolFace(m:Model,w:number,holes:Opening[],blue=false){
  piercedFace(m,-w/2,w/2,eave,blue?brick:paint,holes,undefined,blue?Skin.bond:Skin.render)
  m.wall(0,-3.627,0,w,3.31,0x998e7d,Skin.washed)
  const base=blue?.418:.578
  function foot(l:number,r:number) {
    if(r-l<.001)return
    m.wall((l+r)/2,-.324,.013,r-l,base+.324,blue?0xc7c7b5:0xaaa08b,Skin.washed)
    if(!blue)m.box((l+r)/2,base,.026,r-l,.061,.121,edge)
  }
  let start=-w/2
  for(const [x,y,width,h,kind] of holes.slice().sort((a,b)=>a[0]-b[0])){
    if(y<=base){
      foot(start,x-width/2)
      start=x+width/2
    }
    m.at(x,y,0,0,()=>windowBay(m,width,h,kind,blue))
  }
  foot(start,w/2)
  if(!blue){
    m.box(0,3.634,.028,w,.042,.095,reveal)
    m.box(0,3.675,.041,w,.064,.141,ivory)
    if(!holes.some(h=>h[4]==='light'))m.box(0,eave-.387,.046,w,.079,.141,edge)
  }
}
