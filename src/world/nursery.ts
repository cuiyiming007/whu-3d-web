import type { Block } from './contextPlan.ts'
import { tileBand, hippedTiles } from './campusEaves.ts'
import { line } from './details.ts'
import { windowBays } from './hillsideWalls.ts'
import { shade, type V3 } from './math.ts'
import { type Model, Skin } from './mesh.ts'
import { nursery, eastShed, playRoom, northHouse, glazedHall, southLodge, red } from './nurseryPlan.ts'

const frame=0xf2eee0,glass=0x51656b,apron=0xede2c7
type Edge=Block['edges'][number]

function light(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,band=true){
  m.wall(x,y-.058,z,w+.108,h+.12,frame)
  m.wall(x,y,z+.023,w,h,glass,Skin.glass,n,band?2:1)
  m.detail(()=>{
    line(n+1,w,u=>m.box(x+u,y,z+.033,.061,h,.057,frame))
    if(band)m.box(x,y+h*.689,z+.038,w,.067,.051,frame)
  })
}

// The three long horizontal bays have a white aluminium transom.
// A semicircular return at the west corner picks up the gallery.
function trackSide(m:Model,b:Block,w:number){
  const {y,pitch:p,h}=b
  m.wall(0,y,0,w,h-y+.51,red,Skin.render)
  const long=-1.853,stair=9.241
  m.box(long,y-.185,.052,18.001,p+.272,.266,0xe0d7c6,Skin.render)
  line(5,17.604,x=>m.box(x+long,y-.762,1.315,.453,p+.776,.56,0xbda282,Skin.render))
  line(4,13.181,x=>{
    light(m,x+long-.757,y+.716,.238,1.804,1.754,3)
    m.box(x+long+1.076,y-.291,.196,1.039,2.868,.143,0x554837)
    m.box(x+long+1.076,y-.135,.278,.869,2.676,.036,0x927f68,Skin.panel)
  })
  m.box(long,y-.591,.873,18.001,.618,1.89,0xa39787,Skin.terrazzo)
  m.box(long,y+p-.25,.832,18.021,.283,1.728,red,Skin.render)
  for(let i=1;i<3;i++){
    const a=y+p*i
    m.box(long,a-.192,.863,18.078,p+.189,1.756,red,Skin.render)
    light(m,long,a+.719,1.749,17.584,1.857,17)
    const s=i===2?'享　珞　珈　之　灵　秀':'育　书　香　之　稚　子'
    m.label(long+.017,a+.199,1.788,9.17,.905,s,'#ead393','transparent')
  }
  for(let i=0;i<3;i++){
    const a=y+i*p
    for(const x of [stair,-15.113,-12.942])light(m,x,a+1.03,.06,x>0?1.118:1.319,1.048,2,false)
    for(const k of [1.051,2.129])m.box(0,a+k,.026,w-.094,.035,.053,0xd6b4a1)
    if(i===0)continue
    const x=14.389,z=1.251
    m.box(x,a-.176,.62,5.918,p+.151,z,red,Skin.render)
    light(m,x,a+.697,z+.018,5.292,1.862,6)
  }
  // Glazed quarter-round at the change in depth.
  m.at(17.24,0,-1.087,0,()=>{
    const r=2.326
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/16,u=r*Math.sin(a),v=r*Math.cos(a)
      m.at(u,0,v,a,()=>{
        const w=2*r*Math.tan(Math.PI/32)
        m.box(0,y+p-.207,-.239,w+.023,2*p+.422,.469,red,Skin.render)
        for(let j=1;j<3;j++)light(m,0,y+j*p+.697,.011,w-.068,1.862,1)
      })
    }
    m.column(0,h+.128,0,r,.11,0x893f33,32)
  })
  // Shadowed gate and visible stair below the curved corner.
  m.wall(14.493,y-.637,.106,6.103,p+.504,0x665547,Skin.render)
  for(let i=0;i<15;i++){
    const u=11.713+i*.227
    m.box(u,y+2.092-.166*i,.337,.288,.18,.729,0xb1ab96)
    m.box(u,y+2.243-.166*i,.651,.038,.948,.038,0x383e3d)
  }
  m.beam([11.681,y+3.228,.652],[14.937,y+.837,.652],.061,0x71382a)
  m.wall(16.192,y-.605,.153,2.14,p+.521,0xf2ebd6)
  light(m,16.101,y+.045,.188,1.821,2.565,2)
  m.column(17.571,y-.76,.192,.27,p+.765,0xb99b75)
  m.box(14.462,y+p-.257,.534,6.189,.11,1.435,0xb78c65)
  m.box(stair,h,-3.014,6.288,2.242,3.998,red,Skin.render)
  light(m,stair,h+.751,-.981,3.638,.798,4,false)
  m.box(stair,h+2.216,-3.014,6.489,.112,4.094,0xceb8a4)
  m.box(-14.536,h+.103,-2.815,7.63,1.079,3.413,0x9b9c8e,Skin.panel)
  m.box(-8.006,h+1.049,-.524,21.763,.061,.054,0x6a6c63)
  m.detail(()=>line(73,21.691,x=>m.box(x-8.006,h+.387,-.524,.038,.714,.042,0x63665e)))
}

export function glazedGallery(m:Model,w:number,p:number){
  m.wall(0,0,0,w,3*p+.51,0xbab5ac,Skin.render)
  for(let j=0;j<3;j++){
    const a=j*p
    m.box(0,a+p-.402,.746,w,.421,1.604,j===2?red:apron,Skin.render)
    if(!j){
      light(m,-w*.206,.823,.038,w*.454,1.55,3)
      light(m,w*.272,.176,.048,1.682,2.487,2)
      m.box(0,-.628,.709,w,.697,1.624,0x958877,Skin.terrazzo)
      continue
    }
    light(m,0,a+.093,.679,w-.046,p-.598,Math.max(2,Math.round(w/.88)))
    m.box(0,a+.982,1.454,w,.073,.071,0x55585b)
    m.detail(()=>{
      line(Math.ceil(w/.157),w-.038,x=>m.box(x,a,1.451,.039,1.017,.038,0x8a8580))
      m.box(0,a+.846,1.449,w,.037,.062,frame)
    })
  }
  m.box(0,3*p-.015,.762,w,.525,1.559,red,Skin.render)
}

export function nurserySide(m:Model,b:Block,e:Edge,col:number){
  const {h,y,id,pitch:p}=b,i=b.edges.indexOf(e),w=e.width
  if(id===glazedHall){
    // The return in the long wall faces the small court and stops at the
    // edge of the darker, level part of the roof.
    const n=Math.max(2,Math.round(w/2.691))
    m.wall(0,y,0,w,h-y+.51,col,Skin.render)
    m.wall(0,y+.52,.031,w-.083,h-y-.531,0x688785,Skin.curtain,n*2,2)
    line(n+1,w-.091,x=>m.box(x,y-.217,.095,.097,h-y+.631,.115,0x6a7778))
    m.box(0,h+.239,.087,w,.149,.212,0x7a8987)
    return
  }
  if(id===nursery){
    if(i===4)return trackSide(m,b,w)
    if(i===6){
      m.wall(0,y,0,w,h-y+.51,0x92665b,Skin.render)
      return
    }
    if(i===2){
      // The garden side bows out over the road in the aerial view.
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.064
        m.at(-.622+27.8*Math.sin(a),y,1.632+27.8*(Math.cos(a)-1),a,()=>{
          m.box(0,-1.261,-.963,1.821,1.651+3*p,1.898,red,Skin.render)
          for(let n=0;n<3;n++)light(m,0,n*p+.836,.035,1.637,1.822,2)
        })
      }
    }
    if(i===0)m.at(2.8,y,.563,.357,()=>{
      m.box(0,-.728,-.554,5.786,h-y+.877,1.398,red,Skin.render)
      for(let j=0;j<3;j++)light(m,0,j*p+.731,.184,5.053,1.951,5)
    })
  }
  if(id===eastShed&&i===1){
    m.wall(0,y,0,w,h-y+.51,col,Skin.render)
    line(9,23.534,(x,i)=>{
      light(m,x,y+.854,.055,1.248,1.823,2)
      m.detail(()=>{
        line(9,1.297,u=>m.box(x+u,y+.715,.195,.023,2.087,.026,0x66695e))
        for(const t of [0,.619,1.414,2.05])m.box(x,y+t+.723,.186,1.357,.041,.035,0x66695e)
        if(i%3===0)m.box(x+1.319,y+1.89,.214,.765,.642,.518,0xb5b5a9,Skin.compressor)
      })
    })
    m.box(0,y+3.207,.076,w,.164,.179,0xc2b7a2)
    m.box(0,y+.182,.073,w,.136,.165,0x796e63)
    return
  }
  if(id===playRoom&&(i===0||i===3)){
    m.wall(0,y,0,w,h-y+.51,0xb2a38f,Skin.render)
    light(m,0,y+.748,.048,w-.248,2.383,13)
    light(m,0,y+p+.293,.051,w-.317,2.856,16)
    m.box(0,y+p-.229,.341,w,.453,.774,0x924c42,Skin.render)
  }else if(w<5.2)m.wall(0,y,0,w,h-y+.51,col,Skin.render)
  else{
    windowBays(m,b,e,Math.round(w/(id===eastShed?4.795:3.356)),Skin.academic,col)
    m.wall(0,h,0,w,.51,col,Skin.render)
    for(let j=1;j<=b.floors;j++)m.box(0,y+p*j-.126,.047,w,.126,.128,shade(col,.863))
  }
}

// The short wing keeps its level sheet roof. Only the long strip of
// the map outline carries a shallow glazed vault.
function courtRoof(m:Model,w:number){
  const end=w/2+.177,span=4.778,c=0x94b3ad
  m.at(0,.07,-1.783,0,()=>{
    const point=(x:number,i:number):V3=>{
      const u=i/5-1
      return [x,.908*(1-u*u),u*span]
    }
    for(let j=0;j<10;j++){
      m.quad(point(-end,j+1),point(end,j+1),point(end,j),point(-end,j),c,Skin.skylight,10,1)
      for(const s of [-1,1]){
        const x=s*end,first=point(x,j),second=point(x,j+1)
        m.tri(s===1?first:second,s===1?second:first,[x,-.107,0],c,Skin.skylight)
      }
    }
    line(6,2*end,x=>{
      for(let j=0;j<10;j++)m.beam(point(x,j),point(x,j+1),.058,0x788783,5)
    })
    for(const z of [-span,span])m.box(0,-.148,z,w+.494,.21,.203,0x6b7676)
    m.box(0,.867,0,w+.451,.11,.105,0x607371)
    m.box(5.904,-.092,6.557,8.026,.124,3.713,0x827562,Skin.sheet)
  })
}

export function nurseryRoof(m:Model,b:Block){
  const {w,d,id}=b
  if(id===glazedHall)return courtRoof(m,w)
  if(id===southLodge){
    m.box(-3.219,-.277,-.018,8.479,.316,7.474,0xc7bca8,Skin.membrane)
    m.box(4.259,-.279,-1.239,6.786,.269,5.113,0xcfc4b2,Skin.membrane)
    m.box(-2.743,.044,1.442,7.212,.099,.129,0x9c9486)
    return
  }
  if(id===northHouse){
    // Two tile rings around the apparent recess at the middle of the roof.
    m.box(0,-.34,0,w+.99,.366,d+1.17,apron,Skin.render)
    tileBand(m,w+1.041,d+1.253,13.873,8.928,1.86,0x78685d)
    m.at(0,1.846,0,0,()=>{
      tileBand(m,13.921,9.013,5.653,3.288,1.439,0xbb7753)
      for(const k of [-1,1]){
        m.box(k*2.818,-1.807,0,.101,3.25,3.317,0x924e38)
        m.box(0,-1.798,k*1.649,5.644,3.238,.11,0x7e4334)
      }
      m.slab(0,-.469,0,5.658,3.32,0x664839,Skin.membrane)
    })
  }else if(id===nursery){
    m.box(4.065,-.42,-4.687,6.665,.987,5.828,0xb69783,Skin.render)
    m.box(4.066,.556,-4.69,6.867,.089,6.013,0xa8a293,Skin.membrane)
    line(4,6.53,x=>m.box(15.524+x,-.419,1.575,1.291,.626,.752,0xd4cfc4))
  }else hippedTiles(m,w+.954,d+.962,id===eastShed?.998:1.764,id===eastShed?0x858379:0x946c5b,apron)
}
