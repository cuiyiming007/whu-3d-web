import { Model, Skin } from './mesh.ts'
import { GATE, gatePiers, HANLIN, type CampusData, type Relief } from './terrain.ts'
import { TAU, random, shade, type V2, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { visitor } from './grounds.ts'
import { surfaceArea, planting, blooms, strip } from './planting.ts'
import { Road, campusRoads } from './streets.ts'
import type { WalkingSurface } from './walking.ts'

const pale=0xe9e4d9, stone=0xd3ccbf, white=0xf2eee4, jade=0x228982
const ink='#2b2d2a'

// Thin, double-sided stone cheek at each foot. The scroll faces along the
// axis of its lintel, so it can still be seen from under the arch.
function cheek(m:Model) {
  const trace:V2[]=[[.21,.1],[1.13,.1],[1.13,.24],[1.08,.33],[1.02,.37],
    [.96,.48],[.93,.68],[.86,.84],[.71,.94],[.62,1.04],[.56,1.19],[.51,1.58],[.22,1.58]]
  for(let i=0;i<trace.length-1;i++){
    const [z,h]=trace[i],[t,k]=trace[i+1]
    m.quad([-.102,h,z],[.102,h,z],[.102,k,t],[-.102,k,t],stone)
    for(const s of sides){
      const u=s*.102
      if(t!==z)m.quad([u,.092,z],[u,.092,t],[u,k,t],[u,h,z],pale,Skin.stone)
    }
  }
  for(const s of sides) {
    const x=s*.108
    m.beam([x,.632,.677],[x+s*.03,.632,.677],.264,stone,16)
    m.detail(()=>{
      const p=(a:number):V3=>[s*.148,.632+.192*Math.sin(a),.677+.192*Math.cos(a)]
      for(let i=0;i<16;i++)m.beam(p(TAU*i/16),p(TAU*(i+1)/16),.018,pale,4)
      m.beam([s*.148,.632,.677],[s*.173,.632,.677],.089,pale,8)
    })
  }
}

function lintel(m:Model,w:number,base:number,crest:number,main:boolean) {
  m.box(0,base,0,w,crest-base,.426,pale,Skin.plain,.91)
  m.box(0,base-.052,0,w,.094,.515,stone)
  m.box(0,base+.031,0,w,.032,.53,white)
  m.box(0,crest-.112,0,w,.146,.55,pale)
  const eave=base+(main?1.42:1.13)
  const tiles=main?26:12
  for(const s of sides)m.at(0,eave,0,s<0?Math.PI:0,()=>{
    m.box(0,.043,.46,w,.134,.61,stone)
    m.box(0,.17,.46,w+.085,.045,.718,white)
    line(tiles,w-.128,x=>m.box(x,0,.54,.106,.071,.44,pale))
    m.quad([-w/2,.21,.83],[w/2,.21,.83],[w/2,.54,.18],[-w/2,.54,.18],jade,Skin.roof,w,.74)
    line(tiles,w-.083,(x,i)=>{
      const c=i%3===2?0x217774:jade
      m.beam([x,.266,.84],[x,.59,.179],.077,c,8)
      m.beam([x,.267,.839],[x,.247,.887],.082,shade(c,.85),8)
      m.detail(()=>m.beam([x,.247,.887],[x,.24,.9],.043,shade(c,1.26),6))
    })
  })
}

export function gate(m:Model) {
  const [u,v]=gatePiers
  m.at(GATE.x,3,GATE.z,GATE.yaw,()=>{
    for(const side of sides) {
      for(const d of gatePiers)m.at(side*d,0,0,0,()=>{
        const h=d===u?8.91:8.06
        m.column(0,.07,0,.455,.14,stone,8)
        m.column(0,.21,0,.421,h-1.35,pale,8,.365,Skin.stone)
        for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>cheek(m))
        for(let i=0;i<3;i++) {
          const y=h-1.14+i*.38
          m.column(0,y,0,.374,.36,stone,16,.386,Skin.stone)
          m.column(0,y+.365,0,.387,.015,white,16)
          m.detail(()=>{
            for(let k=0;k<15;k++) {
              const a=k*TAU/15+i*.23
              m.ellipsoid(.369*Math.sin(a),y+.187,.369*Math.cos(a),.051,.164,.051,pale,5,3)
            }
          })
        }
        for(const s of sides)m.at(0,0,s*.97,0,()=>{
          m.slab(0,.157,0,.49,.45,0xa7a396)
          m.column(0,.159,0,.109,.008,0xd4c8ad,10)
        })
      })
      m.at(side*(u+v)/2,0,0,0,()=>lintel(m,v-u-.47,4.21,6.4,false))
    }
    lintel(m,2*u-.47,4.63,7.19,true)
    m.label(0,5.355,.225,6.26,1.026,'學 大 漢 武 立 國',ink,'transparent')
    m.at(0,0,0,Math.PI,()=>m.label(0,5.355,.225,6.33,1.026,'醫 農 工 理 法 文',ink,'transparent'))
  })
}

/** Long gold and wine-coloured wave bed, viewed from the inscription. */
function mottoGarden(m:Model) {
  m.box(0,.11,0,5.51,.39,36.29,0xb3ab9a,Skin.stone)
  m.box(0,.487,0,5.57,.1,36.37,0xefe6d2)
  m.box(0,.576,0,5.21,.11,36.01,0x616931)
  const rand=random(6565)
  const flower=(q:number,v:number)=>{
    const x=q/2.59
    const a=TAU*(v/34+.079),bend=.49*Math.sin(a)
    return Math.abs(x-bend)<.236||Math.abs(x+1.03-bend)<.228||Math.abs(x-1.08-bend)<.221?0x892f48:0xffcf41
  }
  // A continuous mosaic remains at aerial distance. The near mesh adds
  // individual flower heads instead of treating the bed like a flat sign.
  for(let i=0;i<24;i++)for(let j=0;j<128;j++) {
    const x=(i-11.5)*.214,v=(j-63.5)*.281
    const h=.723+rand()*.048
    const c=shade(flower(x,v),.87+.18*rand())
    m.slab(x,h,v,.226,.307,c)
    m.detail(()=>{
      const w=.063+rand()*.069,z=v+rand()*.095
      const p:V3=[x,h+.142,z]
      m.tri([x-w,h,z-.04],[x+w,h,z+.035],p,shade(c,1.06))
      m.tri([x,h,z-w],[x,h,z+w],p,c)
    })
  }
  m.box(0,.12,18.11,3.72,.22,1.31,0x99968b,Skin.stone)
  m.box(0,.34,18.11,3.52,.18,1.14,0xb1aba0,Skin.stone)
  m.box(0,.52,18.12,3.28,1.14,.84,0xd1c6b4,Skin.stone)
  m.box(0,1.658,18.13,3.32,.076,.89,pale)
  m.wall(0,.616,18.549,2.99,.956,0xe7dcc8)
  m.label(0,1.308,18.581,2.41,.448,'自 强   弘 毅','#372d24','transparent')
  m.label(0,.882,18.581,2.41,.448,'求 是   拓 新','#372d24','transparent')
}

function pillarLamp(m:Model) {
  m.column(0,.08,0,.286,.28,stone,8)
  m.column(0,.35,0,.209,3.27,pale,8,.172,Skin.stone)
  m.column(0,3.6,0,.232,.159,stone,8)
  m.column(0,3.753,0,.179,.813,0xffefc0,10)
  for(let i=0;i<5;i++)m.column(0,3.758+.18*i,0,.211,.063,0xa8aca5,8)
  m.column(0,4.535,0,.222,.088,pale,10)
}

export function gateSquare(m:Model,data:CampusData,r:Relief,surface:WalkingSurface) {
  const g=data.garden,rand=random(860)
  surfaceArea(m,r,g.forecourt,.095,0xbeb9ae)
  m.at(HANLIN.x,3,HANLIN.z,HANLIN.yaw,()=>{
    // Staggered slabs, the longitudinal dark drains and two rows of lamps.
    for(let j=0;j<62;j++) {
      const v=-44.5+j*1.97
      const offset=-.23-(v+35)*.011
      for(let i=-7;i<=7;i++) {
        const x=offset+i*1.53
        const tint=shade(i%3?0xc8c6be:0xbebeb8,.95+rand()*.086)
        m.slab(x,.11,v,1.526,1.963,tint)
        m.detail(()=>m.slab(x,.114,v+.016,1.523,.013,0x948f83))
      }
      for(const s of sides)m.slab(offset+s*11.31,.12,v,.145,1.974,0x77766f)
    }
    mottoGarden(m)
    for(const s of sides) {
      for(let i=0;i<12;i++){
        const v=-34.76+i*9.86
        const u=s*10.93-.31-(v+35)*.011
        m.at(u,0,v,0,()=>pillarLamp(m))
        surface.obstacle(...HANLIN.world(u,v),.24)
      }
      for(let j=0;j<7;j++){
        const x=s*(s<0?4.87+rand()*3.66:7.54+rand()*1.37)
        const z=-28+j*8.3+rand()*2.33
        visitor(m,x,.12,z,rand()*TAU,[0xb8634f,0x436775,0x425666,0xe7cab8,0xe3a03e][j%5])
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
