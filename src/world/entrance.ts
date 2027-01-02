import { Model, Skin } from './mesh.ts'
import { HANLIN, type CampusData, type Relief } from './terrain.ts'
import { TAU, random, shade, type V3 } from './math.ts'
import { sides } from './details.ts'
import { visitor } from './grounds.ts'
import { lampOffset, lampRows, plaza } from './mottoPlan.ts'
import { mottoGarden } from './mottoGarden.ts'
import { surfaceArea, planting, blooms, strip } from './planting.ts'
import { Road, campusRoads } from './streets.ts'
import type { WalkingSurface } from './walking.ts'

export { gate } from './paifang.ts'

const pale=0xe9e4d9, stone=0xd3ccbf

function pillarLamp(m:Model) {
  m.slab(0,.001,0,.504,.504,0x5c5850)
  m.column(0,.002,0,.234,.064,stone,8)
  for(let j=0;j<3;j++)m.column(0,.066+.036*j,0,.238-.009*j,.034,0xbab4ac,8)
  m.column(0,.172,0,.212,2.585,pale,8,.183,Skin.granite)
  m.column(0,2.748,0,.184,.039,stone,8)
  m.column(0,2.786,0,.124,.602,0x524f49,12)
  m.column(0,3.37,0,.157,.028,pale,16)
  // A square fret wraps the octagonal shaft below the slotted lantern.
  m.detail(()=>{
    for(let i=0;i<8;i++)m.at(0,2.579,0,i*TAU/8,()=>{
      m.wall(0,0,.174,.134,.132,0xb3a897)
      m.wall(0,.014,.177,.101,.101,stone)
      m.wall(.014,.034,.18,.072,.015,0xa09889)
      m.wall(.034,.034,.181,.019,.056,0xa09889)
      m.wall(.014,.073,.182,.058,.017,0xa09889)
    })
  })
  for(let j=0;j<4;j++){
    const point=(i:number,top:boolean):V3=>{
      const a=i*TAU/16
      const b=Math.sin(a*2-j*1.675)
      return [.163*Math.sin(a),2.811+j*.145+b*.031+(top?.096-.038*b:0),.163*Math.cos(a)]
    }
    for(let i=0;i<16;i++)m.quad(point(i,false),point(i+1,false),point(i+1,true),point(i,true),pale)
  }
}

// The paths around the court follow the cadastral outline. The joints,
// drains and lamp sockets follow the arch instead. The centre is one
// strip, flanked by bands of narrower stones in a three-by-two pattern.
function squarePaving(m:Model){
  const rand=random(4328),mid=1.475,step=1.761,edge=mid+step*6
  const tile=(x:number,z:number,w:number,d:number,color:number)=>
    m.slab(x,.11,z,w-.012,d-.012,shade(color,.97+rand()*.06),Skin.granite)
  m.slab(0,.102,-20,2*edge,122.4,0x807d75)
  for(let row=0;row<51;row++){
    const z=-80+row*2.4
    tile(0,z,mid*2,2.4,0xbbb6ad)
    for(const s of sides)for(let j=0;j<6;j++){
      const x=s*(mid+(j+.5)*step)
      if(j===0||j>=4)tile(x,z,step,2.4,0xbcb8af)
      else{
        for(let k=-1;k<=1;k++)for(const h of sides){
          tile(x+step*k/3,z+.6*h,step/3,1.2,shade(0xbebbb5,.897+rand()*.19))
        }
      }
    }
  }
  for(const s of sides){
    m.slab((edge+.327)*s,.11,-20,.651,122.4,0xbdb8af,Skin.granite)
    m.slab((edge+.208)*s,.113,-20,.339,122.4,0x595753,Skin.metal)
    m.detail(()=>{
      for(let i=0;i<204;i++)m.slab((edge+.208)*s,.116,-81+i*.6,.34,.058,0x98938b)
    })
  }
  // Bands of small setts run across the square beside the planter.
  for(const z of lampRows.slice(0,6)){
    m.slab(0,.114,z,23.994,.774,0x948e83)
    m.detail(()=>{
      const grit=random(327)
      for(let i=0;i<150;i++)for(let j=-2;j<=2;j++){
        const x=(i-74.5)*.16
        if(Math.abs(x)<3.49&&z< -17&&z> -55)continue
        m.slab(x,.117,z+j*.152,.152,.145,shade(0xc6bfb3,.885+grit()*.192),Skin.granite)
      }
    })
  }
}

export function gateSquare(m:Model,data:CampusData,r:Relief,surface:WalkingSurface) {
  const g=data.garden,rand=random(860)
  mottoGarden(m)
  surfaceArea(m,r,g.forecourt,.095,0xbeb9ae)
  m.at(plaza.x,3,plaza.z,plaza.yaw,()=>{
    squarePaving(m)
    for(const s of sides)for(const z of lampRows){
      m.at(lampOffset*s,.116,z,0,()=>pillarLamp(m))
      surface.obstacle(...plaza.world(lampOffset*s,z),.24)
    }
  })
  m.at(HANLIN.x,3,HANLIN.z,HANLIN.yaw,()=>{
    for(const s of sides) {
      for(let j=0;j<7;j++){
        const x=s*(s<0?6.34+rand()*2.63:5.39+rand()*3.34)
        const z=-29+j*8.3+rand()*4.28+(s>0?2.64:0)
        visitor(m,x,.12,z,rand()*TAU,[0xb8634f,0x436775,0x425666,0xe7cab8,0xe3a03e][(j+(s<0?2:0))%5])
      }
    }
    // A row of low vehicle bollards where the pedestrian square ends.
    for(let i=-8;i<=8;i++) {
      const x=i*1.35
      if(i===0||Math.abs(i)===5||Math.abs(i)===7)continue
      m.column(x,.1,-43.4,.094,.681,0x6e7a73,8)
      m.column(x,.66,-43.4,.098,.051,0xeadca7,8)
      surface.obstacle(...HANLIN.world(x,-43.4),.104)
    }
  })
}

/** Four independent islands, with gaps at the actual pedestrian crossings
 * and the junction with Hongyi Road. Each has a low, clipped central hedge. */
export function approach(data:CampusData,r:Relief,surface:WalkingSurface) {
  const zones:Model[]=[]
  for(const [i,[outline,axis]] of data.garden.islands.entries()){
    const m=new Model()
    const spine=new Road('',axis,0,false)
    planting(m,r,outline,.438,0x749642,0xcac4b6)
    const tint=i%2?0x486c36:0x426a39
    strip(m,r,spine,-.92,.92,.773,tint,Skin.foliage)
    for(const sign of sides) {
      const base=(s:number,h:number,v:number):V3=>{
        const [x,z]=spine.point(s,v*sign)
        return [x,r.meshHeight(x,z)+h,z]
      }
      for(let j=1;j<axis.length;j++){
        const a=spine.along[j-1],b=spine.along[j]
        const n=Math.ceil((b-a)/1.83)
        for(let k=0;k<n;k++){
          const t=a+k*(b-a)/n,u=a+(k+1)*(b-a)/n
          m.quad(base(t,.355,1.06),base(u,.355,1.06),base(u,.777,.92),base(t,.777,.92),tint,Skin.foliage,1,1,.67)
        }
      }
      const s=sign===1?spine.length:0
      m.quad(base(s,.38,-1.06),base(s,.38,1.06),base(s,.775,.92),base(s,.775,-.92),tint,Skin.foliage)
      strip(m,r,spine,1.35*sign,1.81*sign,.487,0x8e4541,Skin.plain)
      blooms(m,r,spine,1.54*sign,.503,i%2?0xe89477:0xe7b754,Math.ceil(spine.length*1.1),.298)
    }
    zones.push(m)
  }
  // A separate oval flowerbed at the bend just beyond No. 5.
  const bed=data.garden.traffic_island
  const island=new Model()
  planting(island,r,bed,.55,0x719545)
  const ring=new Road('',[...bed,bed[0]],0,false)
  blooms(island,r,ring,0,.6,0xe5a041,63,.42)
  zones.push(island)
  // The U-turn and two connectors are unnamed in the street data. They
  // tie both carriageways to the main entrance and to Xuefu East Road.
  const m=new Model()
  for(const index of data.garden.connectors){
    const [w,p]=data.roads[index]
    const road=new Road('',p,w,false)
    const half=w>=6?3.14:2.29
    strip(m,r,road,-half,half,.109,0x858982,Skin.road)
  }
  const joint=new Road('',[HANLIN.world(0,-45.41),HANLIN.world(0,-51.65)],0,false)
  strip(m,r,joint,-11.6,11.6,.104,0xa7a69e,Skin.road)
  const ramp=new Road('',[HANLIN.world(12.3,-44.2),HANLIN.world(12.3,-57.45)],0,false)
  strip(m,r,ramp,-2.21,2.21,.118,0xcfc3ae)
  for(const [x,z,face,name] of [
    [-572.25,565.83,2.016,'校大门'],[-603,566.3,-1.14,'校大门'],
    [-389.3,338.55,2.446,'文理学部五教'],[-407.5,330.9,-.682,'文理学部五教'],
  ] as const) {
    const y=r.meshHeight(x,z)
    m.at(x,y+.08,z,face,()=>{
      m.column(0,-.09,0,.109,2.96,0x435957,6,.077)
      m.box(0,1.18,0,1.25,1.47,.117,0xebeadf)
      m.box(0,.967,0,1.29,.31,.136,0x296354)
      m.box(0,2.56,0,1.59,.65,.151,0x25695e)
      for(const a of [0,Math.PI])m.at(0,0,0,a,()=>{
        m.box(0,1.226,.107,1.25,1.33,.034,0xeee9dc)
        m.label(0,2.89,.093,1.51,.437,name,'#ffefc8','transparent')
        m.label(0,2.307,.132,1.14,.352,'校园巴士','#24554f','transparent')
        m.box(-.42,1.29,.134,.031,.839,.02,0x477a6b)
        for(let j=0;j<5;j++){
          m.box(.033,1.366+.151*j,.134,.741,.032,.022,0x6c857e)
          m.box(-.42,1.366+.151*j,.148,.076,.071,.021,0x945b3a)
        }
      })
    })
    surface.obstacle(x,z,.197)
  }
  zones.push(m)
  for(const road of campusRoads(data)){
    if(road.name!=='自强大道'||road.length<300)continue
    const inward=road.pts[0][0]<-520
    const stops=inward?[20,39,81,123,175,212,253,292]:[45,79,105,163,201,238,281,302]
    for(const [i,s] of stops.entries()){
      const [x,z]=road.point(s,7.98)
      const [u,v]=road.point(s+.5,7.98)
      const a=Math.atan2(u-x,v-z)+(i%3===0?Math.PI:0)
      const group=new Model()
      const tones=[0xc39768,0x426568,0x90423a,0xe3cfad,0x515d73,0x539d8a]
      visitor(group,x,r.meshHeight(x,z)+.15,z,a,tones[i%6])
      if(i%3!==1){
        const [p,q]=road.point(s-.54,7.12)
        visitor(group,p,r.meshHeight(p,q)+.15,q,a-.14,tones[(i+2)%6])
      }
      zones.push(group)
    }
  }
  return zones
}
