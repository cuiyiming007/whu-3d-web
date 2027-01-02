import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { panelLeaf, plinth, windowBays, type Bay } from './villaBays.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'
import { tiled } from './villaMasonry.ts'
import { front, half, wall, base, first, wing, court, paths, approach } from './fourteenPlan.ts'

const wood=0x67312a,iron=0x353639,stone=0x9a9083,granite=0xb6b0a9
function slab(m:Model,l:number,r:number,n:number,s:number,y:number){
  const x=(l+r)/2,z=(n+s)/2
  m.box(x,-1.975,z,r-l,y+1.813,s-n,0x8b7864,Skin.rubble)
  m.box(x,y-.171,z,r-l+.012,.171,s-n,stone,Skin.paving)
}

function fence(m:Model,l:number,r:number,y:number,z:number,timber=false){
  const x=(l+r)/2,w=r-l,c=timber?wood:iron
  m.box(x,y+.938,z,w+.056,.075,.092,wood)
  for(const dy of [.113,.836])m.box(x,y+dy,z,w,.045,.052,c)
  const n=Math.max(2,1+Math.round(w/1.71)),t=timber?.128:.069
  line(n,w,u=>m.box(x+u,y,z,t,.97,t,c))
  m.detail(()=>{
    const t=timber?.048:.032
    line(Math.max(1,Math.round(w/(timber?.189:.15))),w-.217,u=>m.box(x+u,y+.12,z,t,.819,t,c))
  })
}

function stairs(m:Model){
  for(const [k,p] of paths.entries()){
    const {x,w,n,foot,end,low,high}=p
    const step=(foot-end)/n,rise=(high-low)/n,c=k?wood:iron
    for(let i=0;i<n;i++){
      const y=low+rise*(i+1),z=foot-step*(i+.5)
      m.box(x,low-.459,z,w-.043,y-low+.37,step+.007,0x837e78,k===1?Skin.bond:Skin.rubble)
      m.box(x,y-.116,z,w,.116,step+.003,granite,Skin.stone)
    }
    if(k===2)continue
    for(const s of sides){
      const u=x+s*(w-.103)/2
      m.beam([u,high+.976,end],[u,low+.976,foot],k?.069:.044,wood,4)
      for(const y of [.143,.882])m.beam([u,high+y,end],[u,low+y,foot],k?.038:.022,c,4)
      if(k)m.beam([u,high-.16,end],[u,low+.037,foot],.095,0xdbd7cc,4)
      for(const j of [0,.5,1])m.box(u,high*(1-j)+low*j,(1-j)*end+j*foot,.117,.994,.126,c)
      m.detail(()=>{
        const cnt=k?11:31
        for(let i=1;i<cnt;i++){
          const t=i/cnt,z=foot+(end-foot)*t
          m.box(u,low+(high-low)*t+.157,z,k?.05:.032,.783,k?.049:.038,c)
        }
      })
    }
  }
}

function kitchen(m:Model,brick:number,tile:number){
  const {left:l,right:r,wall:f,back:b,edge:e,level:y,step,width}=wing
  const x=(l+r)/2,z=(b+f)/2,w=r-l,d=f-b
  m.at(x,y,z,0,()=>{
    facade(m,w,d,(side,k)=>{
      const bays:Bay[]=[],door=(x:number)=>bays.push({x,y:.013,w:.977,h:2.183,lights:0})
      const win=(x:number)=>bays.push({x,y:.908,w:1.197,h:1.441,transom:true,paint:wood})
      if(k===0){
        door(-3.642)
        win(-1.474)
        win(.867)
        door(3.279)
      }else if(k===2)for(const p of [-2.891,2.544])win(p)
      else win(0)
      windowBays(m,-side/2,side/2,2.791,brick,bays)
      for(const a of bays)if(a.lights===0)panelLeaf(m,a.x,a.y,a.w,a.h,wood)
    })
  })
  slab(m,l,r,b,e,y)
  for(const s of sides)m.box(x+s*(w-.424)/2,y,(f+e)/2,.424,2.724,e-f,brick,Skin.bond)
  for(const [a,b] of [[l+.198,step-width/2],[step+width/2,r-.182]])fence(m,a,b,y,e-.045,true)
  for(const u of [l+.126,x-1.106,x+1.264,r-.171])m.box(u,y,e-.19,.151,2.733,.159,wood)
  m.at(x,0,(b+e)/2,0,()=>tiled(m,w,e-b,y+2.721,tile,.496,true))
}

function coveredPassage(m:Model,brick:number,tile:number){
  const n=wing.edge,s=-front,d=s-n,z=(s+n)/2
  const w=1.852,x=-3.896,h=7.143
  m.box(x,h-.236,z,w,.193,d+.155,0xd7d0bf)
  m.box(x,h-.121,z,w+.085,.122,d+.307,wood)
  for(const a of sides)m.at(x,h,z,a*Math.PI/2,()=>{
    const t=d/2+.217
    const pitch=.342/.994
    pressedPitch(m,0,pitch,.342,[[-t,.994],[t,.994],[t,0],[-t,0]],0,tile,wood)
    m.at(0,0,.994,0,()=>pressedEave(m,t*2,pitch,tile))
  })
  m.beam([x,h+.344,n-.193],[x,h+.344,s+.193],.064,0x975741,6)
  const mid=court.gate,u=court.opening/2
  const top=6.487
  for(const [a,b] of [[n,mid-u],[mid+u,s]]){
    m.box(court.top,first,(a+b)/2,.256,top-first,b-a,brick,Skin.bond)
    m.at(court.top-.127,0,(a+b)/2,-Math.PI/2,()=>plinth(m,(a-b)/2,(b-a)/2,3.393,.482))
  }
  m.box(court.top,first+2.263,mid,.256,top-first-2.263,u*2,brick,Skin.bond)
  m.box(court.top,top,z,.371,.155,d,granite,Skin.stone)
  m.box(court.top,first+2.213,mid,.264,.088,u*2+.168,0xd8cfc0)
}

function approach14(m:Model){
  for(let i=1;i<approach.length;i++){
    const a=approach[i-1],b=approach[i]
    const p=(t:number[],edge:number,dy=0):V3=>[t[0],t[3]+dy,t[edge]]
    const l=Math.hypot(a[0]-b[0],b[1]-a[1])
    if(b[1]===b[2])m.tri(p(a,2),p(b,2),p(a,1),stone,Skin.paving)
    else m.quad(p(a,2),p(b,2),p(b,1),p(a,1),stone,Skin.paving,l,2.438)
    for(const k of [1,2]){
      if(k===1&&b[1]===b[2])continue
      m.quad(p(a,k),p(b,k),p(b,k,-2.73),p(a,k,-2.73),0x9a8976,Skin.rubble)
      m.beam(p(a,k),p(b,k),.072,granite,4)
    }
  }
}

export function grounds14(m:Model,brick:number,tile:number){
  slab(m,court.left,court.right,wall,court.lip,base)
  slab(m,court.end,court.corner,wing.edge,-front,first)
  slab(m,court.end,-half,-front,court.back,first)
  const p=paths[0]
  for(const [l,r] of [[court.end,p.x-p.w/2],[p.x+p.w/2,-half]])fence(m,l,r,first,court.back)
  const x=(court.end+wing.left)/2,w=wing.left-court.end,y=wing.level
  m.box(x,first-.251,wing.edge-.382,w,y-first+.251,.734,0x957e6a,Skin.rubble)
  m.box(x,y-.109,wing.edge-.389,w+.012,.115,.812,granite,Skin.stone)
  m.detail(()=>line(8,w-.83,u=>m.ellipsoid(x+u,y-.021,wing.edge-.612,1.14,.57,.757,0x617340,8,5,false,Skin.foliage)))
  const south=paths[2]
  for(const [l,r] of [[court.left,south.x-south.w/2],[south.x+south.w/2,court.right]]){
    m.box((l+r)/2,base,court.lip-.092,r-l,.326,.199,brick,Skin.bond)
    m.box((l+r)/2,base+.319,court.lip-.092,r-l+.063,.081,.256,granite,Skin.ashlar)
  }
  m.box(court.right-.086,base,(wall+court.lip)/2,.164,.326,court.lip-wall,brick,Skin.bond)
  m.box(court.right-.086,base+.315,(wall+court.lip)/2,.193,.082,court.lip-wall,granite,Skin.ashlar)
  // Small circular bed at the turn of the approach.
  m.column(-19.105,first,-8.122,2.079,.18,0xb8b0a5,26,2.11,Skin.ashlar)
  m.column(-19.105,first+.179,-8.122,1.889,.045,0x655440,26)
  m.detail(()=>line(6,2.713,u=>m.ellipsoid(u-19.105,first+.268,-7.428+.181*Math.cos(u*2),
    .513,.341,.523,0x78443a,7,4,false,Skin.foliage)))
  stairs(m)
  approach14(m)
  kitchen(m,brick,tile)
  coveredPassage(m,brick,tile)
}
