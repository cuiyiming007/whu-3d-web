import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { type V2,type V3 } from './math.ts'
import { front,west,corner,door,yard,left,right,court,lane,rear,landing,linkBack,linkFront,soffit,
  treesFront,treeZ,shore,road,axis,driveHeight } from './blueMoonPlan.ts'
import { cornice } from './blueMoonWalls.ts'

const window=0x566469,bar=0x535551,tile=0xc3c3bd

function bridge(m:Model){
  const a=linkBack(left),b=linkBack(right),c=linkFront(right),d=linkFront(left)
  const h=7.167,t=cornice-h
  const plan:V2[]=[[left,a],[right,b],[right,c],[left,d]]
  m.polygon(plan,h,0xaaa69b,Skin.panel)
  for(const [x,z,u,v] of [[right,b,left,a],[left,d,right,c]]){
    const w=Math.hypot(u-x,v-z)
    m.at((x+u)/2,h,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      m.wall(0,0,0,w,t,tile,Skin.slip)
      m.wall(0,.407,.052,w-.695,t-1.013,window,Skin.glass,11,2)
      m.box(0,-.047,.038,w+.14,.331,.361,0xaaa9a2,Skin.panel)
      m.detail(()=>{
        line(12,w-.695,x=>m.box(x,.411,.081,.064,t-1.03,.084,bar))
        m.box(0,t-.562,.11,w,.141,.282,0xaaadae,Skin.metal)
        m.wall(0,2.648,.086,w-.696,.087,bar)
      })
    })
  }
  const span=right-left
  m.slab((left+right)/2,soffit,(front+court)/2,span,front-court,0xbebcb0,Skin.panel)
  m.wall((left+right)/2,soffit,court,span,cornice-soffit,tile,Skin.slip)
  m.wall((left+right)/2,soffit+.778,court-.044,span-.782,1.76,window,Skin.glass,8,2)
  for(const z of [front-.088,31.461,24.914,court+.081])
    m.box((left+right)/2,soffit-.094,z,span,.271,.228,0xb7b5aa,Skin.washed)
  for(const z of [front-3.23,28.168,21.532,5.562,-2.302]){
    m.box(-17.813,(z>court?soffit:h)-.117,z,1.24,.141,.31,0x7c776f,Skin.metal)
    m.box(-17.813,(z>court?soffit:h)-.121,z,1.138,.034,.24,0xe3dfce)
  }
}

function innerWall(m:Model,s:number){
  const x=s>0?left:right,a=rear(x),d=front-a
  m.at(x,0,(front+a)/2,s*Math.PI/2,()=>{
    const t=(z:number)=>s*((front+a)/2-z)
    m.wall(0,.271,0,d,cornice-.271,tile,Skin.slip,d,(cornice-.271)*1.139)
    // Lower glazing looks out on the lane. Leave masonry piers on the
    // courtyard corners and stop the tall windows short of the deck.
    for(const [lo,hi,n] of [[a+.446,linkBack(x)-.452,2],[linkBack(x)+.523,linkFront(x)-.563,3],
      [linkFront(x)+.419,court-.414,s>0?3:1],[court+.596,front-.107,4]]){
      const size=(hi-lo)/n
      for(let i=0;i<n;i++){
        const z=lo+(i+.5)*size,b=lane(z)+.182,w=size-.432
        const over=lo<court?6.384:soffit-.251
        m.wall(t(z),b,.038,w,over-b,window,Skin.glass,3,3)
        m.box(t(z),b-.079,.041,w+.125,.097,.162,bar)
        m.detail(()=>{
          line(4,w,u=>m.box(t(z)+u,b,.091,.067,over-b,.071,bar,Skin.metal))
          for(const h of [1.713,2.779])m.wall(t(z),b+h,.081,w,.05,bar)
        })
      }
    }
    for(const [lo,hi] of [[linkFront(x),court],[a,linkBack(x)]]){
      const w=hi-lo
      m.wall(t((lo+hi)/2),8.643,.057,w-.947,2.044,window,Skin.glass,Math.ceil(w/1.614),2)
    }
  })
}

// The low end of the ramp fans out from the lakeside access road.
// The two short parking strips at the upper end leave the passage clear.
function aprons(m:Model){
  const at=(x:number,z:number,h=0):V3=>[x,driveHeight(z)+h,z]
  const paving=(x:number,r:number,n:number,s:number,h:number,color:number,skin:number)=>{
    m.quad(at(x,s,h),at(r,s,h),at(r,n,h),at(x,n,h),color,skin,r-x,s-n)
  }
  m.quad(at(left,landing),at(right,landing),at(axis+2.1,shore),at(axis-2.1,shore),
    0xb4afa3,Skin.terrazzo,right-left,landing-shore)
  for(const [x,s] of [[left,-1],[right,1]]){
    const a=axis+s*2.1
    m.quad(at(x,landing,-.316),at(a,shore,-.19),at(a,shore),at(x,landing),0x93928a)
  }
  paving(axis-2.1,axis+2.1,shore,landing,.012,0x948f85,Skin.road)
  paving(west,24.49,yard,road,0,0xaaa79f,Skin.paving)
  paving(axis-2.1,axis+2.1,yard,road,.012,0x948f85,Skin.road)
  for(const [x,r,n] of [[-45.762,-23.331,8],[-10.331,24.268,13]]){
    paving(x,r,44.921,50.388,.018,0x928f88,Skin.road)
    line(n+1,r-x,u=>paving((x+r)/2+u-.047,(x+r)/2+u+.047,45.064,50.364,.031,0xece6d8,Skin.granite))
    paving(x,r,45.064,45.162,.031,0xece6d8,Skin.granite)
  }
  for(const u of treesFront){
    m.slab(u,door+.016,treeZ,1.327,1.327,0x535342,Skin.grille)
    for(const s of sides){
      m.box(u,door,treeZ+.693*s,1.461,.045,.073,0x867f71)
      m.box(u+.693*s,door,treeZ,.073,.045,1.318,0x867f71)
    }
  }
}

function drive(m:Model){
  const ground=0xb4afa3
  m.platform((west+corner)/2,1.514,(front+yard)/2,corner-west,door-1.514,yard-front,0x88847a,Skin.washed,
    0xb7b4aa,Skin.terrazzo)
  const strip=(a:number,b:number,h:number,color:number,skin:number)=>{
    const y=lane(landing)+h,t=lane(front)+h
    m.quad([a,t,front],[b,t,front],[b,y,landing],[a,y,landing],color,skin,b-a,front-landing)
  }
  strip(left,right,0,ground,Skin.terrazzo)
  strip(-19.71,-15.51,.012,0x948f85,Skin.road)
  m.slab(-17.61,door+.012,(front+yard)/2,4.2,yard-front,0x948f85,Skin.road)
  m.wall((left+right)/2,1.204,landing,right-left,lane(landing)-1.204,ground,Skin.washed)
  for(const s of sides){
    const x=-17.61+s*2.123
    strip(x-.084,x+.084,.023,0xb7afa6,Skin.granite)
    const u=s<0?left:right
    m.quad([u,.457,landing],[u,.457,front],[u,door,front],[u,lane(landing),landing],ground,Skin.washed)
  }
}

export function bluePassage(m:Model){
  drive(m)
  aprons(m)
  for(const s of sides)innerWall(m,s)
  bridge(m)
}
