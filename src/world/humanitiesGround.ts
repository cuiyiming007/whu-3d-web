import { Model, Skin } from './mesh.ts'
import type { V2, V3 } from './math.ts'
import { sides } from './details.ts'
import { faculties } from './collegeSites.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { bicycle } from './grounds.ts'
import { stoneLion } from './stoneLion.ts'
import { bridge, clockAxis, end, face, landingHeight, lower, stair, well } from './humanitiesPlan.ts'

const concrete=0xa09c91,cap=0xc4c0b4,tread=0xb9b09d,dark=0x454039
function rail(m:Model,a:V3,b:V3,n:number,high=.916){
  const p=(t:number,h:number):V3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t]
  m.beam(p(0,high),p(1,high),.055,cap,6)
  m.beam(p(0,high-.163),p(1,high-.163),.034,dark,5)
  for(let i=0;i<=n;i++)m.beam(p(i/n,-.031),p(i/n,high),.043,dark,5)
}

function sideStair(m:Model,s:number){
  const {edge:a,width:w,run,turn,top,bottom}=stair
  const dz=(well.f-turn)/top,dx=run/bottom,e=a+w,l=a-run,b=turn-w
  for(let i=0;i<top;i++){
    const z=turn+(i+.5)*dz,y=landingHeight+(bridge-landingHeight)*(i+1)/top
    m.box((a+w/2)*s,lower-.079,z,w,y-lower+.079,dz+.006,tread,Skin.granite,.846)
    m.box((a+w/2)*s,y-.034,z-dz/2,w,.036,.075,cap)
  }
  m.box((a+w/2)*s,lower-.08,turn-w/2,w+.024,landingHeight-lower+.08,w+.011,tread,Skin.granite)
  for(let i=0;i<bottom;i++){
    const x=l+(i+.5)*dx,y=lower+(landingHeight-lower)*(i+1)/bottom
    m.box(x*s,lower-.076,turn-w*.5,dx+.006,y-lower+.076,w,tread,Skin.granite,.866)
    m.box((x-dx/2)*s,y-.034,turn-w/2,.073,.037,w,cap)
  }
  for(const x of [a,e]){
    rail(m,[x*s,landingHeight,turn],[x*s,bridge,well.f],5)
  }
  for(const v of [b,turn]){
    rail(m,[l*s,lower,v],[a*s,landingHeight,v],6)
  }
  for(const [x,z,u,v] of [[a,b,e,b],[e,b,e,turn]]){
    m.box((x+u)*s/2,lower-.079,(z+v)/2,u-x+.176,landingHeight-lower+.883,v-z+.176,concrete,Skin.granite,.763)
    m.box((x+u)*s/2,landingHeight+.803,(z+v)/2,u-x+.239,.067,v-z+.239,cap)
  }
}

function yard(m:Model,s:number) {
  const {l,r,f,b}=well
  const d=f-b
  m.box((l+r)*s/2,lower-.289,(b+f)/2,r-l+.087,.289,d+.021,0xb29982,Skin.paving)
  for(const x of [l,r]){
    m.box(x*s,lower-.128,(b+f)/2,.267,bridge-lower+.133,d+.219,concrete,Skin.granite,.587)
    m.box(x*s,bridge,(b+f)/2,.303,.115,d+.215,cap)
  }
  m.box((l+r)*s/2,lower-.384,b+.036,r-l+.147,.867,.128,concrete,Skin.granite)
  m.box((l+r)*s/2,lower-.204,f+.023,r-l+.184,bridge-lower+.204,.218,concrete,Skin.granite,.757)
  for(const [x,k] of [[l,stair.edge-.031],[stair.edge+stair.width,r]]){
    m.box((x+k)*s/2,bridge,f,k-x,.381,.233,concrete,Skin.granite)
    m.box((x+k)*s/2,bridge+.369,f,k-x,.081,.283,cap)
    const n=Math.round((k-x)/2.091)
    for(let i=0;i<n;i++)m.box((x+(k-x)*(i+.5)/n)*s,bridge+.484,f,(k-x)/n-.102,.576,.137,0xb6afa2,Skin.granite)
    for(let i=0;i<=n;i++)m.box((x+(k-x)*i/n)*s,bridge+.381,f,.074,.711,.22,dark)
  }
  sideStair(m,s)
  // A narrow green edge, not a pair of hedges across the central drive.
  const x=26.056*s,z=32.317
  m.box(x,lower,z,4.375,.53,2.058,concrete,Skin.granite,.644)
  m.box(x,lower+.426,z,4.163,.268,1.927,0x637350,Skin.lawn)
  m.column(x,lower+.564,z,.106,2.136,0x493d34,6)
  for(let i=0;i<3;i++)m.ellipsoid(x,lower+2.713+i*1.165,z,1.173-i*.176,1.27,1.024-i*.121,
    0x456034,8,5,false,Skin.foliage)
  m.wall(s*21.844,lower+.179,face+.031,1.372,2.731,0x453e37,Skin.glass,2,2)
}

function lamp(m:Model){
  m.box(0,0,0,.729,.816,.729,concrete,Skin.granite)
  m.column(0,.802,0,.191,3.926,dark,7,.088)
  m.column(0,4.374,0,.161,.333,dark,8,.212)
  for(let i=0;i<5;i++){
    m.at(0,4.547,0,i*Math.PI/2+.372,()=>{
      const x=i===4?0:.459,h=i===4?.597:.192
      m.beam([0,-.011,0],[x,h-.159,0],.067,dark,5)
      m.column(x,h-.18,0,.13,.167,dark,7)
      m.ellipsoid(x,h+.181,0,.204,.219,.204,0xffe6ac,8,5)
    })
  }
}

export function renwenCourt(m:Model,r:Relief,surface:WalkingSurface) {
  const hall=faculties.humanities
  const world=(x:number,z:number)=>hall.world(x+clockAxis,z)
  const rect=(l:number,b:number,k:number,f:number):V2[]=>[world(l,b),world(l,f),world(k,f),world(k,b)]
  const [a,b]=world(0,0)
  m.at(a,hall.base,b,hall.yaw,()=>{
    m.box(0,bridge-.45,(face+39.39)/2,2*well.l,.45,39.39-face+.018,0xb5ac9d,Skin.paving)
    for(const s of sides) {
      yard(m,s)
      m.box(9.283*s,bridge-.005,34.919,.401,.292,8.744,concrete,Skin.granite)
      rail(m,[9.274*s,bridge+.249,face],[9.274*s,bridge+.249,39.29],6,.783)
      m.at(9.596*s,.159,39.129,-.12*s,()=>stoneLion(m,s,.569,0xbdbab1,0x89827a,0xc3bcae))
      m.at(10.166*s,0,37.655,.056*s,()=>lamp(m))
      m.box(10.166*s,lower,37.655,.762,-lower,.755,concrete,Skin.granite)
      for(const u of [3.267,6.203])m.slab(u*s,bridge+.019,35.073,.094,8.43,0x9d9586,Skin.paving)
      for(const z of [31.979,35.128,38.273]){
        if(s===1)m.slab(0,bridge+.018,z,17.985,.094,0x9d9586,Skin.paving)
        m.detail(()=>m.at(8.179*s,bridge,z-.142,1.212+.137*s,()=>bicycle(m,s>0?0x70777e:0x496c6b)))
        surface.obstacle(...world(8.18*s,z-.142),.629)
      }
      for(const x of [s*24.94,s*26.067,s*27.17])surface.obstacle(...world(x,32.312),1.047)
      m.box(9.75*s,-.137,39.192,1.123,.297,1.217,tread,Skin.granite)
    }
  })
  pave(m,r,rect(-32.27,37.846,33.527,43.603),.046,0x908f86,Skin.road)
  for(const s of sides) {
    const x=end*s+1.27
    pave(m,r,rect(x-2.046,30.68,x+2.046,65.17),.068,0x97948a,Skin.road)
    pave(m,r,rect(10.243*s,43.61,31.638*s,63.16),.051,0x809858,Skin.lawn)
    pave(m,r,rect(5.477*s,43.513,10.087*s,63.327),.06,0xb2aa95,Skin.paving)
    for(let j=0;j<8;j++){
      const v=43.663+j*2.765
      pave(m,r,rect(5.533*s,v,10.032*s,v+.134),.074,0xf6e9d1,Skin.paving)
    }
  }
  pave(m,r,rect(-5.47,43.512,5.46,63.51),.076,0x98988f,Skin.road)
}
