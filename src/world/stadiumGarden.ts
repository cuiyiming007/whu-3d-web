import { Model, Skin } from './mesh.ts'
import { lerp, shade, random, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { flowerIsland, hallLevel as deck, landing, letterBed, northBeds, northStair, stairHalf, stairsNorth } from './stadiumPlan.ts'

// The middle stair looks north. The blue border is on a visitor's left
// looking up at the golden letters. Its width follows the converging rail.
export function stairFlowers(m:Model){
  const rand=random(6043)
  const blossom=(x:number,y:number,z:number,r:number,col:number)=>{
    m.ellipsoid(x,y,z,r,.111,r*.946,shade(col,.89+rand()*.17),6,2,true)
  }
  const middle=letterBed.stair
  for(const {start,end,high,low} of northStair(middle)){
    line(17,.991,t=>{
      const v=lerp(start,end,t+.5),y=lerp(high,low,t+.5)
      const x=middle.x+stairHalf(middle,v)-.304
      m.ellipsoid(x,y+.134,-v,.337,.318,.282,0x417040,6,2,true,Skin.foliage)
      blossom(x-.174*rand(),y+.371,-v,.183,rand()<.75?0x95b9e7:0xd5e3f2)
    })
  }
  // The western approach has two planted borders. Flower runs alternate
  // with clusters of yellow-green leaves and continue over the landings.
  const west=stairsNorth[0]
  for(const {start,end,high,low} of northStair(west))for(const s of sides){
    const stop=low>.22?end+landing:end
    line(24,.967,(k,i)=>{
      const v=lerp(start,stop,k+.5),t=Math.min(1,(v-start)/(end-start)),y=lerp(high,low,t)
      const x=west.x+s*(stairHalf(west,v)-.391),green=shade(0x6f9536,.821+.31*rand())
      m.ellipsoid(x,y+.123,-v,.456,.287,.376,green,6,2,true,Skin.foliage)
      for(const j of sides){
        const a=x+.209*j,b=-v+.07*(rand()-.5)
        if((i+(s>0?3:0))%12<7)blossom(a,y+.352,b,.19+rand()*.074,rand()<.18?0xf7e5d9:0xe69cae)
        else m.ellipsoid(a,y+.273,b,.268,.25+rand()*.132,.24,rand()<.65?0xc3cd58:0x82aa46,5,2,true,Skin.foliage)
      }
    })
  }
}

function forecourt(m:Model) {
  const rand=random(9691)
  const plant=(x:number,z:number,r:number,h:number,color:number,y=.158)=>{
    m.ellipsoid(x,y,z,r,h,r*.86,shade(color,.874+.218*rand()),7,3,true,Skin.foliage)
  }
  // Curved planting below the sign, with a closed ring of pink flowers
  // around a clipped green mound and a separate narrow yellow border.
  m.polygon(flowerIsland,.153,0x617738,Skin.lawn)
  for(let i=0;i<flowerIsland.length;i++){
    const [x,z]=flowerIsland[i],[u,v]=flowerIsland[(i+1)%flowerIsland.length]
    m.beam([x,.167,z],[u,.167,v],.133,0x796048,4)
  }
  for(let i=0;i<54;i++){
    const a=i*Math.PI/27,r=1.732+rand()*.146
    const x=25.431+Math.cos(a)*r,z=-90.735+Math.sin(a)*r
    plant(x,z,.341,.274,0x457331)
    for(const s of sides){
      const dx=.171*s*Math.cos(a),dz=.171*s*Math.sin(a)
      m.ellipsoid(x+dx,.368+rand()*.072,z+dz,.182,.129,.184,rand()<.167?0xf5d9db:0xe59db7,6,2,true)
    }
  }
  plant(25.431,-90.735,1.643,.681,0x7ea13e)
  for(let i=0;i<28;i++){
    const a=i*2.4
    plant(25.431+.942*Math.cos(a),-90.735+.937*Math.sin(a),.651,.613+rand()*.24,0x74972b)
  }
  for(const [a,b,c,d,green] of [
    [20.356,-94.873,23.345,-91.889,0x46652d],[20.708,-91.351,23.043,-88.208,0x749343],
    [27.532,-89.096,29.067,-87.677,0xb8c753],[22.16,-88.446,26.71,-87.601,0xb6c850],
    [20.918,-85.609,26.295,-85.345,0x547836],[23.78,-86.575,28.019,-86.523,0x9fb340],
    [24.912,-87.021,27.73,-88.123,0x6a893b],[20.366,-92.235,20.936,-86.572,0x728633],
  ])line(17,.994,k=>{
    const x=lerp(a,c,k+.5)+.314*(rand()-.5),z=lerp(b,d,k+.5)+.462*(rand()-.5)
    const h=.347+rand()*.249
    plant(x,z,.492+rand()*.18,h,green)
    if(rand()<.69){
      const flower=green===0xb8c753?0xf5d158:rand()<.17?0xf7efee:0xae9fd5
      m.ellipsoid(x,h+.167,z,.174,.121,.181,flower,5,2,true)
    }
  })
  // The equipment board stands between two narrow posts, clear of
  // the right-hand walking strip. Two vertical panels share one frame.
  m.box(24.13,1.059,-85.014,3.84,2.568,.281,0x999b9a)
  m.column(24.13,.146,-85.014,.191,.976,0x7b8081,8)
  for(const s of sides){
    m.box(24.13+.947*s,1.126,-85.162,1.844,2.425,.052,0x686b6b)
    const x=24.13+2.511*s
    m.box(x,.141,-85.323,.126,1.941,.154,0xd4d0ca)
    m.box(x,1.697,-85.418,.129,.374,.065,0xd6ad59)
  }
  for(const [a,b,c,d] of [northBeds[0],northBeds[2]]){
    for(let i=0;i<39;i++){
      const x=lerp(a+.472,b-.571,rand()),z=lerp(c+.664,d-.721,rand())
      plant(x,z,.691+rand()*.413,.338+rand()*.593,i%3?0x618034:0x97a848)
    }
    for(const t of [.26,.64]){
      const x=lerp(a,b,t),z=lerp(c,d,.578+.148*t)
      m.column(x,.142,z,.123,2.34,0x6d5439,7)
      for(let i=0;i<7;i++){
        m.ellipsoid(x+Math.sin(i*2.29),1.85+rand()*1.29,z+Math.cos(i*2.29),1.512,1.243,1.304,
          i%2?0x5a772b:0x73983f,7,4,false,Skin.foliage)
      }
    }
  }
  line(10,12.23,(u,i)=>{
    const x=2.629+u
    plant(x,-76.188,.917,.794+rand()*.52,i%2?0x5a8731:0x89ab3d,deck+.164)
    plant(x,-77.84,.857,.507,i%3?0x657b3f:0x517a5a,deck+.137)
  })
}

export function serviceCourt(m:Model) {
  const [west,middle,east]=stairsNorth
  for(const [l,r,n,s] of northBeds)m.slab((l+r)/2,.105,(s+n)/2,r-l,s-n,0x81974a,Skin.lawn)
  m.slab(2.711,deck+.106,-74.931,13.94,7.491,0xc7c0ae,Skin.panel)
  m.slab(2.711,deck+.132,-74.931,13.515,7.114,0x889945,Skin.lawn)
  m.slab(24.587,.116,-76.998,8.424,12.537,0xa89880,Skin.flagstone)
  m.at(-1.931,.106,-west.top-.041,Math.PI,()=>{
    m.wall(0,0,0,3.63,3.715,0x393e47)
    m.wall(0,.026,.022,3.428,3.523,0x4b515b,Skin.panel,4,4,.639)
    m.box(0,3.607,.063,3.676,.159,.362,0x949b9a)
  })
  m.at(41.37,.194,-east.top-.042,Math.PI,()=>{
    m.wall(0,0,0,7.393,3.904,0x445966,Skin.curtain,6,2)
    m.box(0,2.537,.097,7.42,.089,.183,0x353f43)
    m.box(0,3.958,.089,7.563,.166,.251,0xb0afb1)
  })
  m.at(24.83,1.981,-middle.top-.036,Math.PI,()=>m.wall(0,0,0,4.117,1.067,0x63777a,Skin.curtain,7,1))
  m.detail(()=>{
    forecourt(m)
    for(const u of [1,2,3,4])for(const v of [1,2,3,4]){
      const x=20.208+u*1.728,z=-74.286-v*1.735
      m.box(x,.141,z,1.249,1.444,1.282,0xb4b9b8,Skin.grille)
      m.box(x,1.485,z,1.317,.229,1.332,0xe0e0da)
      m.column(x,1.708,z,.489,.086,0x626768,10)
      m.column(x,1.782,z,.411,.042,0xa7a59e,9)
      m.box(x,1.489,z-.678,.536,.128,.043,0xdfbc51)
    }
    for(const z of [-72.274,-74.118]){
      m.at(20.433,2.396,z,Math.PI/2,()=>m.wall(0,0,0,1.064,1.072,0x585256,Skin.grille,2,1))
    }
    const a:V3=[20.439,2.209,-75.651],b:V3=[20.439,2.209,-71.263]
    m.beam(a,b,.057,0x8a8986,4)
  })
}
