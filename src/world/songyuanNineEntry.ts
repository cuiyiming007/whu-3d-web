import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { stoneLion } from './stoneLion.ts'
import { powerTitle } from './songyuanNineSign.ts'
import { entrances,lawnGate,southGate,courtGate,landing9, type Porch } from './songyuanNinePlan.ts'

const wall=0xddd4c5,ledge=0xe9e1d5,grey=0x999990,granite=0xbebbb1,paving=0xcdc7bd
const light=0xe2dfd8,rail=0xb1afa5,brass=0xb69b65,black=0x413e37

function steps(m:Model,g:Porch){
  const {depth,half,tread,rise,count,landing,upper,spread}=g
  m.platform(0,-.101,depth/2,2*half,rise+.101,depth,grey,Skin.washed,paving,Skin.granite)
  const h=rise*(1-upper/count),end=depth+tread*upper
  if(landing){
    m.platform(0,-.117,end+landing/2,2*(half+spread),h+.117,landing,grey,Skin.washed,paving,Skin.granite)
    for(const s of sides)m.at(s*half,h,landing9+.437,s*-.071,()=>{
      stoneLion(m,s,.839,0xbdbcb6,0x838583,0xd0d0cd)
    })
  }
  for(let i=0;i<count;i++){
    const a=depth+i*tread+(i<upper?0:landing)
    const y=rise*(1-i/count),w=2*(half+(i<upper?0:spread))
    m.platform(0,-.071,a+tread/2,w,y+.071,tread,0xb0ada4,Skin.washed,paving,Skin.granite)
    m.detail(()=>{
      m.box(0,y-.042,a+tread,w+.023,.043,.048,0xd7d1c7,Skin.granite)
      for(let x=.986-w/2;x<w/2;x+=1.164)m.wall(x,y-rise/count,a+tread+.008,.011,rise/count-.047,0x88847c)
    })
  }
  for(const s of sides){
    const x=s*half
    const beam=(a:number,b:number,u:number,v:number)=>{
      for(const [k,t] of [[.138,.161],[.393,.18],[.773,.079]]){
        for(const d of sides){
          const p=x+d*.099
          m.quad([p,u+k-t,a],[p,v+k-t,b],[p,v+k+t,b],[p,u+k+t,a],rail,Skin.washed,b-a,t*2)
        }
        m.quad([x-.1,u+k+t,a],[x-.1,v+k+t,b],[x+.1,v+k+t,b],[x+.1,u+k+t,a],granite,Skin.granite)
        m.quad([x-.1,u+k-t,a],[x-.1,v+k-t,b],[x+.1,v+k-t,b],[x+.1,u+k-t,a],rail)
      }
    }
    beam(.342,depth,rise,rise)
    beam(depth,end,rise,h)
    for(const z of [.431,depth,(depth+end)/2,end]){
      const y=rise-(rise-h)*Math.max(0,z-depth)/(end-depth)
      m.box(x,y-.112,z,.288,1.071,.284,rail,Skin.washed)
      m.box(x,y+.914,z,.3,.077,.296,granite)
    }
  }
}

function lobby(m:Model,g:Porch){
  const {posts,rise:y,height:h}=g
  const d=g.west?.681:.525,span=posts.at(-1)!*2+d
  m.box(0,y,.127,span,h,.254,black)
  for(const x of posts){
    m.box(x,y,.47,d,h,.942,wall,Skin.ashlar)
    m.detail(()=>{
      for(let k=1;k<=4;k++)m.wall(x,y+k*h/5,.949,d,.018,0x9a9083)
    })
  }
  for(let i=1;i<posts.length;i++){
    const x=(posts[i-1]+posts[i])/2,w=posts[i]-posts[i-1]-d
    const door=Math.min(1.973,w-.186)
    m.wall(x,y+.061,.271,w-.035,h-.162,0x384045,Skin.glass,3,1)
    m.box(x,y+2.525,.323,w,.113,.093,brass,Skin.metal)
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*door/2,y,.311,.077,h,.116,brass,Skin.metal)
        m.box(x+s*.134,y+.828,.396,.033,.623,.085,brass)
      }
      m.box(x,y,.301,.074,2.522,.112,brass,Skin.metal)
      m.wall(x,y+1.121,.368,w,.117,0x823d30)
      m.box(x,y+.024,.371,w,.057,.198,0xc5b39e)
    })
  }
}

function canopy(m:Model,g:Porch){
  const {width:w,rise:r,height:h,cap:c}=g,y=r+h,z=g.depth-.447
  m.box(0,y,z/2,w,c,z,wall,Skin.ashlar)
  m.box(0,y+.012,z/2,w+.136,.134,z+.173,granite,Skin.granite)
  m.box(0,y+c-.143,z/2,w+.197,.171,z+.244,ledge,Skin.granite)
  m.box(0,y-.027,z/2,w-.736,.053,z-.543,light)
  const inset=g.west?.382:.162
  if(g.west){
    m.box(0,y+c-inset-.143,z/2,w+.061,.098,z+.23,ledge)
    for(const s of sides){
      for(const x of [4.22,4.37,w/2-.189])m.box(s*x,y+.135,z,.095,c-.638,.143,ledge)
    }
    m.label(g.posts[0],r+1.763,.961,.53,.235,'西门','#45423e','#f1e7d9')
  }
  const n=g.west?3:2
  line(n,w*.497,x=>{
    m.column(x,y-.057,.545*z,.225,.043,0xb6ac98,9)
    m.column(x,y-.064,.545*z,.158,.011,0xfff4d6,9)
  })
  powerTitle(m,y+(c-inset+.105)/2,z+.044,g.west?.966:g===courtGate?.571:.63,g.west?.736:.539,g===southGate)
}

export function powerEntries(m:Model){
  for(const g of entrances){
    const x=g.west?g.wall:g.axis,z=g.west?g.axis:g.wall
    m.at(x,g.base,z,g===lawnGate?-Math.PI/2:0,()=>{
      steps(m,g)
      lobby(m,g)
      canopy(m,g)
    })
  }
}
