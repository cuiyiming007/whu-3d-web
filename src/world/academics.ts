import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { CENTRAL } from './sites.ts'
import { wings, vestibule, type Span } from './centralPlan.ts'
import { podium, stacks } from './centralStacks.ts'
import { courts, upperCourt } from './centralGardens.ts'
import { porticoes } from './centralPorches.ts'
import { crown, atriumRoof, roofPlant, corners, type Crown } from './centralRoof.ts'
import { tiledRim } from './tiledRim.ts'

export const limestone=0xede4cf, porcelain=0xf5f1e4, grey=0xb9b4a6
export const frame=0x495e60
const plaster=0xe3ded3,trim=0xf2efe5,slate=0x665e57,pane=0x475866,jade=0x2e6c5d

function opening(m:Model,x:number,y:number,w:number,h:number,n:number) {
  m.wall(x,y-.033,.023,w+.094,h+.083,slate)
  m.wall(x,y,.046,w,h,pane,Skin.glass,n,1)
  m.wall(x,y+h*.724,.057,w,.074,0x433931)
  m.detail(()=>{
    for(let i=1;i<n;i++)m.wall(x+(i/n-.5)*w,y,.076,.058,h,0x504638)
    m.wall(x,y-.108,.058,w+.164,.103,0xd4ccbb)
  })
}

/** Deep window reveals, a band of short transoms and paired slender
 * pilasters. Outer stair bays have a much sparser pattern of openings. */
function windows(m:Model,w:number,h:number,n:number,bays:number,outer=true) {
  const width=outer?w-12.584:w-.829,pitch=width/bays
  for(let j=0;j<n;j++) {
    const y=(j+.2)*(h-.52)/n,high=(h-.52)*.58/n
    line(bays,width-pitch,x=>{
      opening(m,x,y,pitch*(outer?.393:.647),high,3)
      if(!outer)return
      for(const s of sides)opening(m,x+s*pitch*.298,y,pitch*.094,high,1)
      m.box(x,y+high*.592,.117,pitch*.737,.41,.284,trim,Skin.render)
      m.detail(()=>m.wall(x,y+high*.589,.267,pitch*.717,.038,0xbcb3a9))
    })
    if(outer)for(const s of sides)opening(m,(width*.5+1.199)*s,y,1.449,high*.816,2)
  }
  if(!outer)return
  line(bays,width-pitch,x=>{
    for(const s of sides)m.box(x+s*pitch*.229,.428,.186,.217,h-1.251,.513,trim,Skin.ceramic)
  })
  for(const s of sides) {
    const x=s*(w/2-2.014)
    m.box(x,.046,.124,4.237,h+1.104,.611,plaster,Skin.ceramic)
    m.at(x,0,.435,0,()=>{
      m.box(0,h+1.047,0,4.36,.213,.417,0xc4bfb7)
      for(const side of sides)opening(m,.494*side,h-4.067,.653,1.721,1)
      if(w>46)for(const side of sides)opening(m,.494*side,h-1.981,.653,.885,1)
      for(const y of w>46?[h-7.42]:[h-1.87,h-5.583,h-9.336]){
        m.box(0,y,.063,2.174,1.191,.153,0xddd6cc,Skin.render)
        m.wall(0,y+.083,.149,2.019,1.042,0xebe6db)
      }
    })
  }
}

function attic(m:Model,l:number,r:number,n:number,s:number,h:number,rise:number,kind:Crown='hut'){
  const w=r-l,d=s-n,top=h+rise,open=kind==='gallery'
  if(!open)m.box((l+r)/2,h-.092,(n+s)/2,w,rise+.092,d,plaster,Skin.ceramic)
  m.at((l+r)/2,h,(n+s)/2,0,()=>{
    facade(m,w,d,(width,i)=>{
      const bays=kind==='reading'&&!(i%2)?6:Math.max(2,Math.round((width-.528)/3.982))
      const spacing=(width-.527)/bays
      if(!open)line(bays,spacing*(bays-1),x=>{
        const broad=kind==='south'||kind==='north'
        const y=broad?.17:.394,height=rise-(broad?.752:1.183)
        opening(m,x,y,spacing*(broad?.568:.531),height,3)
        for(const sign of sides)m.box(x+spacing*.133*sign,y,.11,.179,height,.27,trim,Skin.render)
        if(!broad)m.box(x,.202,.083,spacing*.713,.164,.235,trim,Skin.render)
      })
      line(bays+1,width-.527,x=>{
        m.box(x,-.115,.037,.352,rise-.151,.497,trim,Skin.ashlar)
        m.box(x,rise-.722,.259,.481,.365,.682,0xd8d1c6)
      })
    })
    if(open)m.box(0,rise-.575,0,w,.621,d,plaster)
  })
  crown(m,[l,r,n,s],top,kind)
}

/** A, B, C and D each have three separate green-tiled attic roofs over
 * a rectangular reading hall. On A the long side is turned ninety degrees. */
function readingHall(m:Model,building:'A'|'B'|'C'|'D') {
  const [l,r,n,s]=wings[building]
  const w=r-l,d=s-n
  const [floors,h,rise]={
    A:[4,18.67,3.19],B:[4,21.629,4.214],C:[4,26.397,4.172],D:[3,20.879,3.882],
  }[building]
  m.at((l+r)/2,0,(n+s)/2,0,()=>{
    m.box(0,-1.619,0,w,h+1.605,d,plaster,Skin.ceramic,.82,true)
    m.box(0,-.391,0,w+.281,.958,d+.273,0xaaa89f,Skin.granite)
    facade(m,w,d,(length,i)=>{
      const outer=i%2===0||building==='A'&&i===1
      const bays=outer?Math.round((length-12.584)/4.278):Math.max(3,Math.round(length/4.644))
      windows(m,length,h,floors,bays,outer)
      m.box(0,h-.157,.047,length+.155,.794,.239,plaster,Skin.ceramic)
      m.box(0,h+.611,.042,length+.211,.107,.36,0xc1bdb5)
    })
    m.slab(0,h+.086,.004,w,d,building==='B'||building==='C'?0x797470:0xc7bfb5,Skin.membrane)
    corners(m,w,d,h,building==='A')
    if(building==='C'){
      // The eastern block has a deep unfenestrated base on its court side.
      m.box(0,-.031,d/2+.422,w-11.851,6.412,.156,plaster,Skin.slip)
      m.box(0,6.372,d/2+.454,w-11.866,.18,.234,0xc1bdb5)
    }
    if(building==='A'){
      attic(m,-12.146,12.146,16.675,d/2-.621,h,rise,'south')
      attic(m,-16.136,16.136,-12.358,12.779,h,rise+1.207,'gallery')
      attic(m,-12.146,12.146,-d/2+.699,-16.162,h,rise,'north')
      return
    }
    const c=(w-26.887)/2
    attic(m,-c,c,-12.919,12.919,h,rise,'reading')
    if(building==='C')roofPlant(m,h+rise)
    for(const sign of sides){
      const u=sign*(w/2-5.38)
      attic(m,u-3.782,u+3.782,-8.128,8.128,h,rise-.522,'stair')
    }
  })
}

function connection(m:Model,[l,r,n,s]:Span,h:number,count:number,open:number[],base=0) {
  const w=r-l,d=s-n
  m.at((l+r)/2,0,(n+s)/2,0,()=>{
    m.box(0,base-.018,0,w,h-base,d,plaster,Skin.ceramic,.78,base<=0)
    facade(m,w,d,(width,i)=>{
      if(!open.includes(i))return
      m.at(0,base,0,0,()=>windows(m,width,h-base,count,Math.max(2,Math.round(width/3.897)),false))
      m.box(0,h-.287,.083,width,.86,.229,plaster,Skin.ashlar)
    })
    m.slab(0,h,0,w,d,0x94938f,Skin.paving)
  })
}

function atrium(m:Model) {
  // The main lobby has one low sheet-metal roof, followed by a higher
  // cross-wing and the B court. No extra floors above the west portico.
  const hall:Span=[-2.72,31.82,5.95,vestibule]
  const h=12.624
  connection(m,hall,h,3,[3])
  m.wall(-.853,.077,vestibule-.031,3.794,h-.123,plaster,Skin.ceramic)
  atriumRoof(m,h)
  connection(m,[-33.43,-15.94,-37.953,-29.44],20.364,3,[0,2])
  connection(m,[12.54,42.83,-30.45,-24.765],21.761,4,[0,2])
  connection(m,[12.54,42.83,-24.765,-16.31],12.238,2,[0])
  connection(m,[-2.72,42.83,-16.31,5.95],12.239,2,[0,3])
  connection(m,[17.243,42.83,-.02,5.95],16.244,1,[0,2],12.238)
  connection(m,[-2.72,17.243,-16.31,5.95],16.441,1,[0,1,2,3],12.238)
  tiledRim(m,[[-2.72,5.95],[17.243,5.95],[17.243,-16.31],[-2.72,-16.31]],
    16.521,1.527,1.423,.138,jade,limestone,0x6e6b67,true,{deck:Skin.membrane,cast:true})
  attic(m,-2.951,3.993,-17.231,-10.293,16.559,5.111)
  upperCourt(m,12.26)
  connection(m,[-51.736,-33.86,-15.066,.081],17.481,3,[1,3])
  m.at(-51.741,0,-11.09,-Math.PI/2,()=>{
    m.wall(0,.035,.141,4.27,3.714,pane,Skin.glass,4,2)
    m.box(0,3.733,1.095,5.331,.263,2.656,limestone,Skin.ashlar)
    m.label(0,4.534,.156,3.413,.92,'图 书 馆','#8f6729','#e9dfc9')
  })
  // Gallery across the garden, standing clear of the stepping stones.
  connection(m,[-33.86,-2.72,-9.535,-2.564],10.586,2,[0,2])
  m.detail(()=>{
    for(const s of sides)line(5,8.177,z=>{
      const x=-45.345+1.516*s,v=z-9.228
      m.box(x,17.523,v,1.267,1.369,1.822,0xc9c7bf)
      m.slab(x,18.902,v,1.197,1.766,0x6a6d71,Skin.compressor)
    })
  })
  m.at(-26.365,0,-37.959,Math.PI,()=>{
    m.wall(0,.042,.133,3.922,3.647,pane,Skin.glass,4,2)
    m.box(0,3.673,.849,5.324,.265,2.111,limestone,Skin.ashlar)
  })
}

export function centralLibrary(m:Model) {
  m.at(CENTRAL.x,CENTRAL.base,CENTRAL.z,CENTRAL.yaw,()=>{
    for(const i of ['A','B','C','D'] as const)readingHall(m,i)
    atrium(m)
    stacks(m)
    podium(m)
    courts(m)
    porticoes(m)
  })
}
