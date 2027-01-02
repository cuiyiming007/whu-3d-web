import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'

// The market by the western gate and the red-tile shops on 八一路 are
// different buildings. The long aisle here has a raised metal roof with
// clear strips across the slope, and a lower covered aisle at either end.
const sheet=0xe5dfcf,steel=0x5c6263,blue=0x316482,plaster=0xe5c68d
const line=0x665846

export function westMarketRoof(m:Model){
  const l=-18.154,r=22.817,c=(l+r)/2,w=r-l,n=-18.656,s=14.143,z=(s+n)/2
  const e=1.96,ridge=3.534
  m.box(c,.068,z,w,e-.069,s-n,0xe1c499,Skin.render)
  m.at(c,0,z,0,()=>{
    for(const angle of [0,Math.PI])m.at(0,0,0,angle,()=>{
      const a=w/2,b=(s-n)/2
      m.wall(0,.642,b+.011,w-.071,.741,line,Skin.louver)
      m.wall(0,1.383,b+.017,w-.049,.493,0xe7dfd0,Skin.panel)
      m.box(0,e-.156,b+.342,w+.73,.153,.779,steel)
      m.tri([a,e-.002,b],[a,e-.002,-b],[a,ridge,0],plaster,Skin.panel)
      m.quad([-a-.363,e,b+.694],[a+.363,e,b+.694],[a+.363,ridge,0],[-a-.363,ridge,0],
        sheet,Skin.sheet,w+.726,b+.694)
      for(let i=-5;i<=5;i++){
        const x=i*w/10,d=.336
        m.quad([x-d,e+.024,b+.688],[x+d,e+.024,b+.688],[x+d,ridge+.024,0],[x-d,ridge+.024,0],
          0x9eaaab,Skin.skylight,1,9)
        m.beam([x,e-.424,b+.047],[x,e-.041,b+.658],.034,steel,4)
        m.box(x,.607,b+.063,.072,1.311,.147,steel)
      }
    })
    m.box(0,ridge-.01,0,w+.786,.124,.379,0xaca89c)
  })
  for(const [x,a,b,d] of [[-22.708,8.966,-1.838,32.927],[25.063,4.924,.014,37.197]]){
    m.box(x,.417,b,a,.211,d,0xcac3b3,Skin.sheet)
    const bays=Math.round(d/3.29)
    for(let j=0;j<bays;j++)m.slab(x,.638,b+d*((j+.5)/bays-.5),a-.133,.263,0x8f9491,Skin.metal)
  }
}

// The two mapped doors face different roads. Only the one on the east
// side, looking up the lane, has the split sign and printing shop.
export const marketFront=(e:Block['edges'][number])=>e.frame.s>.9

export function westMarketWall(m:Model,b:Block,e:Block['edges'][number]){
  const w=e.width
  m.wall(0,b.y,0,w,b.h-b.y,plaster,Skin.render)
  m.wall(0,b.y,.023,w,.423,0x98765b,Skin.smallSlip)
  const sign=b.doors.find(d=>d.wall===e&&marketFront(e))
  if(sign){
    const a=sign.center-1.94,left=-w/2+.11
    const n=10,step=(a-left)/n
    for(let i=0;i<n;i++){
      const x=left+(i+.5)*step
      m.wall(x,b.y+.919,.052,2.34,1.107,0x73685a,Skin.glass,4,1)
      m.box(x,b.y+2.153,.331,2.963,.087,.719,blue,Skin.sheet)
      m.box(x,b.y+.799,.119,2.551,.131,.253,0xe6c994)
      m.detail(()=>{
        for(let k=-4;k<=4;k++)m.box(x+k*.247,b.y+.88,.102,.022,1.198,.048,0x564f4a)
        m.box(x-1.608,b.y-.167,.123,.127,b.h-b.y+.447,.151,0x887761)
      })
    }
  }else if(w>14){
    const n=Math.round(w/4.38)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(b.doors.some(d=>d.wall===e&&Math.abs(x-d.center)<3.9))continue
      m.wall(x,b.y+2.015,.017,w/n-.513,1.012,0x8d8274,Skin.louver)
      m.box(x-w/n*.5+.181,b.y-.243,.082,.245,b.h-b.y+.792,.203,0xd2aa78)
    }
  }
}

function awning(m:Model,x:number,y:number,w:number,d:number){
  m.box(x,y,d*.5,w,.101,d,blue,Skin.sheet)
  m.box(x,y-.087,d-.104,w-.057,.101,.091,steel)
  const n=w<4.5?1:Math.ceil(w/3.2)
  for(let i=0;i<=n;i++){
    const u=x+(w-.419)*(i/n-.5)
    m.box(u,y-.153,d/2,.078,.151,d-.029,steel)
    m.beam([u,y-.631,.093],[u,y-.119,d-.167],.057,steel,4)
  }
}

export function westMarketDoor(m:Model,front:boolean){
  m.box(0,-.267,.191,3.08,.413,.442,0xb3a185,Skin.granite)
  m.wall(0,.147,.058,2.643,2.711,0x332b25)
  m.wall(.014,.169,.075,2.576,2.651,0x322c24,Skin.render)
  for(const s of [-1,1]){
    m.box(s*1.462,-.189,.086,.338,3.017,.23,plaster,Skin.render)
    m.box(s*1.213,.171,.119,.198,2.568,.089,0x88745b,Skin.louver)
  }
  if(!front){awning(m,0,3.009,3.968,1.255);return}
  m.box(0,2.811,.121,3.912,2.147,.281,plaster,Skin.render)
  for(const [i,words] of ['集贸市场','工学部'].entries()){
    const y=3.277+i*.731,w=i?2.387:3.428
    m.label(.027,y-.039,.269,w,.621,words,'#6f4823','transparent')
    m.label(0,y,.287,w,.621,words,'#b0893c','transparent')
  }
  awning(m,.016,4.663,4.361,1.218)
  m.box(4.381,0,.063,5.295,3.864,.159,plaster,Skin.render)
  m.wall(4.633,.167,.154,4.153,2.441,0x44423b,Skin.glass,4,1)
  m.box(4.466,2.712,.271,5.176,.914,.274,0x9d3329)
  m.label(3.873,3.198,.413,3.361,.669,'华兴印务','#f9d366','transparent')
  awning(m,4.294,3.976,5.579,1.617)
  awning(m,-4.658,2.511,5.464,1.192)
  m.detail(()=>{
    m.box(-2.932,2.92,.317,.924,.611,.615,0xd4c9b1,Skin.metal)
    m.wall(-2.946,2.941,.632,.876,.554,0xc6bda6,Skin.compressor,1,1)
    m.box(-1.99,-.083,.14,.071,4.769,.084,steel)
    for(let i=0;i<8;i++){
      const s=i<4?-1:1,x=s*(1.161-.176*(i%4))
      m.beam([x,2.803,.207],[x+s*.294,.197,.237],.074,i%2?0x907e64:0x726450,5)
    }
  })
}
