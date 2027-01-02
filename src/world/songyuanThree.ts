import { Model,Skin } from './mesh.ts'
import { type V2,TAU } from './math.ts'
import { line,sides } from './details.ts'
import { moulding } from './stoneRelief.ts'
import { stoneRange,stoneWindows,fretPanel,condenser,drain,wall,pale,ledge } from './engineeringStone.ts'
import { song3,song5 } from './songyuanRows.ts'
import { threeEntry } from './songyuanThreeEntry.ts'
import { half3 as h,first3 as first,face3 as face,west3 as west,return3 as turn,back3 as back,
  inner3 as inner,east3 as east,far3 as far,out3 as out,inset3 as inset,link3 as link,linkAxis,
  hallLeft,hallRight,hallRear,hallCorner,hallFront,hallEnd } from './songyuanThreePlan.ts'
import { deck5,pitch5 } from './songyuanFivePlan.ts'

const peak=24.412,high=21.174,collar=17.412,sill=5.719,pitch=3.807
const bay=2.924,low=1.717,rise=4.104

/** Two cusped diamonds set in a recessed oblong. At the end of
 * each return the same relief turns the corner with the cornice. */
function diamond(m:Model,x:number,y:number,w=3.117){
  const light=0xdacbb4
  m.wall(x,y,.016,w,2.286,0xcdc1ad,Skin.washed)
  m.detail(()=>{
    for(const s of sides){
      m.box(x+s*(w-.038)/2,y,.063,.064,2.29,.116,light)
      m.box(x,y+1.12+s*1.125,.063,w,.073,.116,light)
      const points:V2[]=[]
      for(let i=0;i<=32;i++){
        const a=TAU*i/32
        const r=.899+.062*Math.cos(4*a)+.049*Math.cos(8*a)
        points.push([x+s*.237*w+.216*w*r*Math.sin(a),y+1.146+.958*r*Math.cos(a)])
      }
      moulding(m,points,.026,.035,.021,pale,0xb19f88)
    }
  })
}

function tower(m:Model){
  stoneRange(m,-h,h,-18.876,0,peak,20.278)
  m.at(0,0,0,0,()=>{
    line(3,5.012,x=>{
      stoneWindows(m,x+.132,sill,4,pitch,1.372,2.372)
      stoneWindows(m,x+.132,20.861,1,0,1.396,2.212)
      for(let i=0;i<3;i++)fretPanel(m,x+.132,sill+2.424+i*pitch)
    })
    for(const s of sides)diamond(m,5.448*s,20.751)
    for(let i=0;i<3;i++)m.box(0,20.074-.074*i,.125,2*h,.049,.147,ledge)
  })
  m.at(h,0,0,Math.PI/2,()=>{
    for(const x of [2.739,5.317]){
      stoneWindows(m,x,sill,4,pitch,1.306,2.372)
      stoneWindows(m,x,20.861,1,0,1.328,2.197)
      for(let i=0;i<3;i++)fretPanel(m,x,sill+2.424+i*pitch)
    }
    diamond(m,8.787,20.73)
    for(let i=0;i<3;i++)stoneWindows(m,11.714+i*2.454,21.04,1,0,1.247,2.179)
  })
  m.at(-h,0,-8.711,-Math.PI/2,()=>{
    line(5,11.289,x=>stoneWindows(m,x,21.767,1,0,1.358,1.387))
  })
  m.at(0,0,-18.876,Math.PI,()=>line(4,8.906,x=>stoneWindows(m,x,21.661,1,0,1.363,1.396)))
  threeEntry(m)
}

function flutes(m:Model,x:number){
  m.detail(()=>{
    m.box(x,17.832,.047,1.344,2.333,.093,wall,Skin.washed)
    line(5,1.103,t=>{
      m.box(x+t,17.919,.119,.094,2.181,.108,0xe3d3bb)
      m.wall(x+t+.074,17.956,.106,.053,2.114,0xad9d87)
    })
  })
}

function longWing(m:Model){
  const mid=(first-h)/2
  stoneRange(m,first,-h,inner,face,high,collar)
  m.at(mid,0,face,0,()=>{
    line(11,10*bay,(x,i)=>{
      stoneWindows(m,x,low,4,rise,1.329,2.447)
      stoneWindows(m,x,17.931,1,0,1.369,2.099)
      if(i<10){
        const a=x+bay/2
        m.box(a,.929,.108,1.462,16.113,.261,wall,Skin.ashlar)
        flutes(m,a)
      }
      m.detail(()=>{
        for(const s of sides)m.box(x+s*.702,.976,.093,.084,15.982,.216,0xbbae99,Skin.washed)
      })
      for(let j=0;j<3;j++){
        const y=low+j*rise+2.562
        m.wall(x,y,.043,1.462,1.299,0xc3b69f,Skin.washed)
        m.wall(x,y-.066,.052,1.363,.094,0xa19584)
      }
    })
    m.box(0,4.941,.102,-h-first,.172,.351,ledge,Skin.washed)
    m.box(0,5.089,.181,-h-first,.094,.223,pale)
    for(const s of sides){
      m.box(16.941*s,1.019,.062,2.657,15.968,.162,wall,Skin.ashlar)
      diamond(m,16.832*s,17.862,2.921)
      drain(m,15.557*s,high-.481)
    }
    drain(m,-bay/2,high-.481)
  })
  m.at(-h,0,0,Math.PI/2,()=>diamond(m,-1.53,17.875,2.468))
  m.at(mid,0,inner,Math.PI,()=>{
    line(11,10*bay,(x,i)=>{
      stoneWindows(m,x,low+rise,4,rise,1.316,2.367)
      if(i%4===1)condenser(m,x,14.527,false)
    })
    for(const x of [-15.648,15.626])drain(m,x,high)
  })
  // A light membrane occupies the north half of the long roof.
  const w=-h-first
  m.slab(mid,high+.079,face-4.387,w-.664,8.533,0xcac8bf,Skin.membrane)
  m.detail(()=>{
    line(5,9.996,x=>{
      m.box(first+7.586+x,high+.084,face-4.263,.351,.319,7.136,0x8e8881,Skin.metal)
    })
  })
}

function westWing(m:Model){
  const a=high-.317,t=turn+.019,b=back+.033
  stoneRange(m,-h,h,turn,-18.876,a,17.125)
  stoneRange(m,h,h+.818,t,-8.704,a,17.125)
  m.at(h+.818,0,(t-8.704)/2,Math.PI/2,()=>{
    line(5,11.998,x=>stoneWindows(m,x,low+rise,4,4.051))
    for(const s of sides)drain(m,s*7.224,a)
  })
  stoneRange(m,-h,west,back,turn,a-.072,17.125)
  m.at((h+west)/2,0,turn,0,()=>{
    line(3,6.037,x=>stoneWindows(m,x+.358,5.409,4,4.027))
    drain(m,4.668,a)
  })
  m.at((west-h)/2,0,back,Math.PI,()=>{
    line(8,20.955,(x,i)=>{
      stoneWindows(m,x,5.489,4,4.043)
      if(i===3||i===6)for(const y of [5.568,13.637])condenser(m,x,y,false)
    })
  })
  m.at(west,0,(b+t)/2,Math.PI/2,()=>{
    line(5,11.892,x=>stoneWindows(m,x,5.411,4,4.026))
    for(const x of [-4.491,4.472])drain(m,x,a)
  })
  m.at(-h,0,(back+inner)/2,-Math.PI/2,()=>line(8,21.133,x=>stoneWindows(m,x,5.403,4,4.022)))
}

function eastWing(m:Model){
  const a=high-.649,x=(east+first)/2
  stoneRange(m,east,first,inner,out,a,16.794)
  m.at(x,0,out,0,()=>{
    line(5,11.786,(u,i)=>{
      stoneWindows(m,u,1.612,5,3.924,1.413,2.372,true)
      if(i===3)for(const y of [5.026,9.214,13.123])condenser(m,u,y,false)
    })
    for(const s of sides)drain(m,s*7.143,a)
  })
  m.at(east,0,(inner+out)/2,-Math.PI/2,()=>line(4,8.858,x=>stoneWindows(m,x,1.822,5,3.88)))
  m.at((east+far)/2,0,inner,Math.PI,()=>line(3,6.064,x=>stoneWindows(m,x,1.826,5,3.857)))
  m.at(first,0,(out+face)/2,-Math.PI/2,()=>diamond(m,0,17.856))
  // Leave a break in the low cornice at the bridge. The uppermost
  // door stands above the rest of the roof in a short projecting bay.
  const cut=linkAxis-2.012,depth=1.436
  stoneRange(m,far,inset,link+depth,inner,a+.036,16.794)
  stoneRange(m,far,cut,link,link+depth,a+.034,16.794)
  m.box((cut+inset)/2,0,link+depth/2,inset-cut,a,depth,wall,Skin.ashlar)
  for(const s of sides){
    m.at(s>0?inset:far,0,(inner+link)/2,s*Math.PI/2,()=>{
      line(6,14.967,x=>stoneWindows(m,x,5.558,4,3.906))
      for(const x of [-8.632,8.664])drain(m,x,a)
    })
  }
  const y=song5.level+deck5+pitch5/2-song3.level
  m.at(linkAxis,0,link,Math.PI,()=>{
    // The change of level happens in the little tower mid-span.
    const end=y+3*pitch5
    m.box(0,a-.061,-3.994,3.573,end-a+.061,7.989,wall,Skin.ashlar)
    m.box(0,end-.247,-3.934,4.061,.294,8.323,ledge,Skin.membrane)
    for(let i=0;i<3;i++){
      const b=y+pitch5*i
      m.box(0,b,.049,2.168,3.215,.146,0x473d37)
      m.wall(0,b+.07,.137,1.994,3.017,0x35474b,Skin.glass,2,1)
      m.wall(0,b+2.476,.149,2.165,.071,0xb9b0a4)
    }
    for(const u of [3.291,6.476])stoneWindows(m,u,5.322,4,3.931)
  })
}

/** A low auditorium stands back from the teaching wing. Only its
 * east wall is shared. Keep both passageways to the west open. */
function lectureHall(m:Model){
  const top=11.823,base=2.665
  stoneRange(m,hallLeft,hallCorner,hallRear,hallFront,top,0)
  stoneRange(m,hallCorner,hallRight,hallRear,hallEnd,top-.024,0)
  const w=hallRight-hallLeft
  m.at((hallLeft+hallRight)/2,0,hallRear,Math.PI,()=>{
    line(10,w-3.512,(x,i)=>{
      if(i===1||i===8){
        m.box(x,base,.162,2.155,3.283,.342,0x5a5146)
        m.wall(x,base+.075,.349,1.949,3.085,0x333e40,Skin.glass,2,1)
        m.box(x,base+3.298,.612,2.827,.218,1.234,pale,Skin.washed)
      }
      if(i<9)m.box(x+(w-3.512)/18,base,.118,.432,8.418,.268,wall,Skin.ashlar)
      stoneWindows(m,x,7.612,1,0,1.202,2.722)
    })
  })
  m.at(hallRight,0,(hallRear+hallEnd)/2,Math.PI/2,()=>{
    line(3,6.096,x=>stoneWindows(m,x,7.613,1,0,1.236,2.722))
  })
  m.at((hallLeft+hallCorner)/2,0,hallFront,0,()=>line(7,18.198,x=>stoneWindows(m,x,7.522,1,0)))
}

export function songThree(m:Model){
  m.at(song3.x,song3.level,song3.z,song3.yaw,()=>{
    tower(m)
    longWing(m)
    westWing(m)
    eastWing(m)
    lectureHall(m)
  })
}
