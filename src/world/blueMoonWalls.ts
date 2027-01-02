import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { left,right,lobby,front,door,west,east,north,soffit,rear } from './blueMoonPlan.ts'
import { low,southProfile } from './blueMoonRoof.ts'
import { blueName } from './blueMoonName.ts'

const tile=0xc5c4bf,trim=0x454747,shadow=0x948d80,glass=0x3c4850
const base=.684
export const cornice=low-.198

type Opening=[x:number,w:number,bottom:number,h:number,panes:number]

// Draw the brickwork up to the window jambs. Wall coordinates are
// continuous across the head and sill, including at the main doorway.
function facing(m:Model,x:number,y:number,w:number,h:number,end=h){
  if(Math.max(h,end)<.001||w<.001)return
  const k=m.index()
  for(const [u,v] of [[x,y],[x+w,y],[x+w,y+end],[x,y+h]]){
    m.vertex([u,v,0],[0,0,1],tile,Skin.slip,u*.989,v*1.139)
  }
  m.face(k,k+1,k+2)
  m.face(k,k+2,k+3)
}

function aperture(m:Model,x:number,w:number,b:number,h:number,n:number){
  const d=n===0?.084:.211
  for(const s of sides){
    m.box(x+s*(w/2+.047),b,-d/2,.099,h,d+.002,shadow,Skin.slip)
    m.box(x,s>0?b+h:b-.088,-d/2,w,.088,d+.003,shadow,Skin.terrazzo)
  }
  if(n===0)return
  m.wall(x,b,-d,w,h,glass,Skin.glass,n,1)
  m.detail(()=>{
    line(n+1,w,u=>m.box(x+u,b,-d+.047,.059,h,.088,trim,Skin.metal))
    for(const s of sides)m.box(x,s>0?b+h-.037:b,-d+.046,w,.041,.087,trim)
    m.box(x,b-.065,-.059,w+.154,.074,.214,0xafa99e,Skin.washed)
    if(n>2)m.wall(x,b+h*.676,-d+.07,w,.053,trim)
  })
}

function row(m:Model,l:number,r:number,y:number,top:number,openings:Opening[]){
  const fill=(x:number,r:number,b:number)=>{
    if(top===cornice)southProfile(x,r,(a,c,p,q)=>facing(m,a,b,c-a,p-b,q-b))
    else facing(m,x,b,r-x,top-b)
  }
  let p=l
  for(const [x,w,b,h,n] of openings){
    const a=x-w/2
    fill(p,a,y)
    facing(m,a,y,w,b-y)
    fill(a,a+w,b+h)
    aperture(m,x,w,b,h,n)
    p=x+w/2
  }
  fill(p,r,y)
}

// The photograph of the unveiling shows a glazed lobby to the left of
// the vertical name. Service traffic goes through the adjacent opening.
function doors(m:Model){
  m.at(lobby,door,-.086,0,()=>{
    const width=9.322,pitch=width/10
    m.wall(0,0,0,width,soffit-door,0x637172,Skin.glass,10,3)
    line(11,width,(u,i)=>{
      if(i!==4&&i!==6)m.box(u,.003,.047,.084,soffit-door,.101,trim,Skin.metal)
    })
    for(const h of [2.513,3.369,soffit-door-.063])m.box(0,h,.038,width,.068,.103,trim)
    m.wall(0,1.093,.109,width,.145,0x3963ad)
    m.detail(()=>{
      line(10,pitch*9,u=>m.wall(u,1.162,.119,.469,.023,0xb5cce1))
      for(const s of sides){
        m.box(.137*s,.834,.197,.033,.828,.063,0xb3b5af,Skin.metal)
        m.box(s*1.851,0,.112,.137,2.539,.078,trim)
      }
    })
  })
}

function south(m:Model){
  const xs=[-40.883,-31.717,-12.831,-3.312,6.025,15.253,24.578,33.787]
  const opening=(x:number):Opening=>[x,6.47,9.294,1.792,6]
  const windows:Opening[]=[...xs.slice(0,2).map(opening),[-22.996,1.551,10.904,1.213,2],
    [-18.792,1.466,10.354,1.198,2],...xs.slice(2).map(opening)]
  m.at(0,0,front,0,()=>{
    // One upper opening runs slightly above the flat wall line.
    row(m,west,east,soffit,cornice,windows)
    row(m,west,left,base,soffit,[[lobby,9.319,door,soffit-door,0]])
    row(m,right,east,base,soffit,[[-8.791,3.621,5.057,2.471,3],
      ...xs.slice(4).map((x):Opening=>[x,6.48,5.202,2.214,6])])
    for(const [l,r] of [[west,lobby-4.661],[lobby+4.661,left],[right,east-.35]]){
      m.wall((l+r)/2,base,.031,r-l,door-base+.371,0x766d64,Skin.slip)
    }
    doors(m)
  })
  blueName(m)
}

function band(m:Model,w:number,n:number){
  const dw=w/n
  m.wall(0,base,0,w,cornice-base,tile,Skin.slip,w,(cornice-base)*1.138)
  m.wall(0,base,.03,w,1.41,0x8a8176,Skin.slip)
  line(n,w-dw,u=>{
    const b=dw*.716
    m.wall(u,9.231,.048,b,1.779,glass,Skin.glass,6,1)
    m.wall(u,5.249,.048,b,2.003,glass,Skin.glass,6,2)
    m.detail(()=>{
      line(7,b,x=>m.wall(x+u,9.22,.066,.057,1.806,trim))
      for(const y of [5.167,9.154])m.box(u,y,.047,b+.243,.091,.233,shadow,Skin.terrazzo)
      m.wall(u,10.45,.073,b,.055,trim)
    })
  })
}

export function blueWalls(m:Model){
  south(m)
  m.at(west,0,(front+north)/2,-Math.PI/2,()=>band(m,front-north,8))
  for(const [l,r] of [[west,left],[right,east]]){
    const a=rear(l),b=rear(r),w=Math.hypot(r-l,b-a)
    m.at((l+r)/2,0,(a+b)/2,Math.atan2(b-a,l-r),()=>band(m,w,Math.round(w/9.112)))
  }
}
