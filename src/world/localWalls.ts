import { isAnnex } from './annexPlan.ts'
import { annexEntrance,collectionWall,facultyShops } from './annexFronts.ts'
import { westMarketWall } from './westMarket.ts'
import { canteenWall, healthWall } from './westServiceWalls.ts'
import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import type { Block } from './contextPlan.ts'
import { residenceFront } from './westHousing.ts'
import { westHomes, type LocalKind } from './localPlan.ts'

type Edge=Block['edges'][number]
// A run of ribs should resume beyond the door reveals. In particular
// the club entrance is a storey above the low end of the site.
const byDoor=(b:Block,e:Edge,x:number)=>
  b.doors.some(d=>d.wall===e&&Math.abs(d.center-x)<d.width/2+.512)
const stone=0xc4b7a3,cream=0xe9e0cf,steel=0x545e5b
const cornice=(m:Model,w:number,h:number,depth:number,col=cream)=>
  m.box(0,h,.134,w+.24,.181,depth,col,Skin.panel,.857)

function shops(m:Model,b:Block,e:Edge){
  const {width}=e,y=b.h-1.483
  // The stalls line the long south wall facing 八一路. The two short
  // sides remain open at street level where the map marks a gate.
  m.wall(0,b.y,0,width,b.h-b.y,0xc8b8a8,Skin.render)
  if(e!==b.doors[0].wall){
    if(width>12)m.wall(0,b.h-1.29,.046,width-1.344,.806,steel,Skin.louver,width-1.344,.66)
    return
  }
  const spans=[-32.35,-27.62,-23.328,-18.334,-6.83,2.71,12.334,21.271,29.751,32.246]
  const fascia=[0x6a794f,0x9c5c41,0x634e44,0x407663,0x93653e,0xb4644e,0x875542,0x486158,0x535658]
  for(let i=0;i<spans.length-1;i++){
    const x=(spans[i]+spans[i+1])/2,w=spans[i+1]-spans[i]
    const h=Math.max(highestGround(b,e,x,w/2),b.low)+.194
    const size=i===3?2.693:Math.min(w-.491,6.92)
    const front=(u:number,d:number)=>{
      m.wall(u,h,.093,d,y+.257-h,0x3b5553,Skin.glass,Math.ceil(d/1.211),1)
      m.wall(u,y-.211,.119,d,.079,steel)
      m.box(u,h-.217,.209,d+.089,.159,.428,stone)
    }
    if(i===3){
      for(const s of [-1,1])front(x+s*4.091,size)
    }else front(x,size)
    m.box(x,y+.367,.232,w-.044,.813,.552,fascia[i],Skin.metal)
    m.box(x,y+.211,.507,w-.024,.184,1.126,shade(fascia[i],.846),Skin.metal)
    m.box(x-w*.5,b.low,.157,.195,y+.332-b.low,.389,stone,Skin.ashlar)
    if(i===3)m.label(x,y+.789,.517,6.623,.816,'八一路生鲜市场','#f6e7bc','transparent')
    m.detail(()=>{
      if(i===3)return
      for(let j=0;j<3;j++){
        const c=x+(j-1)*size/3
        m.box(c,h+.097,.209,size*.304,.711,.542,shade(fascia[i],.698),Skin.decking)
        m.box(c,h+.791,.243,size*.312,.078,.633,0xd2bb9b)
      }
    })
  }
  cornice(m,width,b.h-.235,.887)
}

function post(m:Model,b:Block,e:Edge,col:number){
  const w=e.width
  m.wall(0,b.y,0,w,b.h-b.y,col,Skin.ceramic)
  const door=b.entries.find(d=>d.wall===e)
  if(w>5){
    const n=Math.round(w/2.969)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(door&&Math.abs(door.center-x)<door.width/2+1.18)continue
      const h=Math.max(b.y,highestGround(b,e,x,.996))+.931
      m.box(x,h,.084,1.944,1.694,.184,cream)
      m.wall(x,h+.085,.191,1.812,1.509,steel,Skin.glass,3,1)
      m.box(x,h-.1,.133,2.093,.147,.367,stone)
    }
  }
  m.box(0,b.h-.549,.088,w,.444,.198,0x326354,Skin.panel)
  cornice(m,w,b.h-.096,.739)
}

function college(m:Model,b:Block,e:Edge,n:number,kind:LocalKind,col:number){
  const {h,y,pitch,floors}=b,w=e.width,wh=kind==='workshop'
  if(w<5.386)m.wall(0,y,0,w,h-y,col,Skin.ceramic)
  else{
    // Alternate lightly framed rooms and deep vertical concrete ribs.
    windowBays(m,b,e,n,Skin.academic,col)
    for(let j=1;j<floors;j++)m.box(0,y+j*pitch-.155,.075,w,.263,.223,shade(col,.837),Skin.render)
    const jump=wh?2:1
    for(let i=0;i<=n;i+=jump){
      const x=(i/n-.5)*(w-.186)
      if(byDoor(b,e,x))continue
      m.box(x,y-.343,.081,.196,h-y+.357,.34,col,Skin.panel,.779,true)
    }
    m.detail(()=>{
      for(let j=1;j<floors;j++){
        m.box(0,y+j*pitch+.539,.161,w,.118,.426,stone)
        m.box(0,y+j*pitch+.636,.163,w,.081,.448,cream)
      }
    })
  }
  cornice(m,w,h-.23,kind==='science'?.882:.67)
}

export function localWall(m:Model,b:Block,e:Edge){
  const {kind,bay,wall:col}=b.style.local!
  const {h,y,low,pitch,floors}=b,w=e.width
  const n=Math.max(1,Math.round(w/bay))
  m.wall(0,low-1.45,0,w,y-low+1.45,shade(col,.727),Skin.ashlar,w,y-low+1.45,.771)
  if(isAnnex(b.id))annexWall(m,b,e)
  else if(kind==='tianyuan')canteenWall(m,b,e)
  else if(kind==='health')healthWall(m,b,e)
  else if(westHomes.has(kind))residenceFront(m,b,e)
  else if(kind==='westMarket')westMarketWall(m,b,e)
  else if(kind==='market')shops(m,b,e)
  else if(kind==='post')post(m,b,e,col)
  else if(kind==='irrigation'){
    m.wall(0,y,0,w,.63,stone,Skin.render)
    m.wall(0,y+.63,0,w,h-y-.63,0x859c96,Skin.greenhouse,n,2)
    m.box(0,h-.222,.081,w,.139,.185,0x5b6960)
    for(let i=0;i<=n;i+=2){
      const x=w*(i/n-.5)
      if(!byDoor(b,e,x))m.box(x,y+.186,.072,.071,h-y-.16,.182,0xe1dbc9)
    }
  }else if(kind==='science'||kind==='workshop'||kind==='power')college(m,b,e,n,kind,col)
  else{
    const end=w<14&&kind!=='union'
    const hall=kind==='club'&&w>28
    if(end||w<5)m.wall(0,y,0,w,h-y,col,kind==='seminar'?Skin.limeBrick:Skin.ceramic)
    else{
      windowBays(m,b,e,n,hall?Skin.academic:Skin.facade,col)
      if(hall||kind==='office'){
        for(let i=1;i<n;i+=2){
          const x=w*(i/n-.5)
          if(!byDoor(b,e,x))m.box(x,y-.231,.114,.237,h-y+.381,.314,cream,Skin.panel,.834,true)
        }
      }
      m.detail(()=>{
        for(let j=1;j<floors;j++){
          m.box(0,y+j*pitch-.135,.103,w,.154,.239,stone)
          if(kind==='office'||kind==='seminar'||kind==='mingzhu')m.box(0,y+j*pitch+.783,.116,w,.131,.366,cream)
        }
      })
    }
    cornice(m,w,h-.151,kind==='seminar'?1.214:.637)
  }
  m.wall(0,h,0,w,.51,shade(col,.858),Skin.render)
}

export function localCanopy(m:Model,b:Block,entry:Block['entries'][number],h:number){
  const kind=b.style.local!.kind,w=entry.width
  if(isAnnex(b.id))return annexEntrance(m,b,entry,h)
  if(kind==='market'||kind==='irrigation')return
  if(kind==='postdoc'){
    m.box(0,h-.071,.917,5.936,.361,2.034,cream,Skin.panel)
    for(const s of [-1,1])m.box(s*2.603,-.422,1.548,.397,h+.426,.405,stone,Skin.ashlar)
    return
  }
  if(kind==='tianyuan'){
    m.box(0,h-.171,.823,w+1.232,.446,1.724,cream,Skin.terrazzo)
    for(const s of [-1,1])m.box((w/2+.279)*s,-.178,.852,.438,h+.05,.476,cream,Skin.terrazzo)
    return
  }
  const post=kind==='post',power=kind==='power'
  const c=post?0x255842:power?0x42727a:kind==='science'?0x626953:0x887157
  const f=Math.min(entry.wall.width-2*Math.abs(entry.center)-.043,w+(post?.263:1.672))
  if(!post){
    for(const s of [-1,1])m.box(s*(w/2+.218),-.403,.212,.283,h+.414,.51,stone,Skin.ashlar)
  }
  m.box(0,h-.113,.77,f,.257,1.714,c,Skin.panel)
  if(post||power){
    const title=post?entry.role==='main'?'文理学部邮政室':'邮政室':'水电服务大厅'
    m.box(0,h+.178,.123,f,.552,.264,c,Skin.panel)
    m.label(0,h+.47,.269,Math.min(f*.847,title.length*.506),.504,title,'#f5e8c7','transparent')
  }
}

function annexWall(m:Model,b:Block,e:Edge){
  const {kind,bay,wall:col}=b.style.local!,w=e.width
  const {floors,pitch:p,y,h}=b
  const front=b.doors[0].wall===e
  if(front&&kind==='facultyShops')return facultyShops(m,b,e)
  if(front&&kind==='collection')return collectionWall(m,b,e)
  const hall=kind==='blueShop'||kind==='lowLab',guest=kind==='guestHouse'
  const short=w<(guest||kind==='retired'?6.91:8.244)
  const n=Math.max(1,Math.round(w/bay))
  if(short||hall){
    m.wall(0,y,0,w,h-y,col,hall?Skin.render:Skin.ceramic)
    if(hall)for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),a=w/n-.747
      m.box(x,p+y-1.819,.086,a,1.066,.08,0x6e8081,Skin.louver)
      m.box(x-a/2-.161,y-.625,.056,.298,h-y+.765,.286,0xbdb8a9)
    }
  }else{
    const narrow=kind==='branch'||kind==='supplies'||kind==='artsWing'
    windowBays(m,b,e,n,narrow?Skin.facade:Skin.academic,col)
    if(kind==='mapleGallery'){
      m.box(0,h-.453,.085,w,.499,.212,0x5b7167,Skin.flatTile)
      for(let j=1;j<floors;j++)m.box(0,y+j*p-.126,.089,w,.162,.206,cream)
    }
    if(guest||kind==='retired'||kind==='artsWing'){
      for(let k=0;k<n;k++){
        const x=w*((k+.5)/n-.5),r=w/n*.445
        if(byDoor(b,e,x))continue
        const hill=highestGround(b,e,x,r)
        for(let j=1;j<floors;j++){
          const t=y+j*p
          if(t-hill<.45)continue
          if(guest||kind==='artsWing'){
            m.box(x,t-.123,.381,2*r,.162,1.002,cream,Skin.render)
            m.wall(x,t+.018,.876,2*r,.883,shade(col,.822),Skin.grille)
            m.box(x,t+.887,.877,2*r+.133,.074,.085,0x786555)
            m.detail(()=>{
              for(const s of [-1,1])m.box(x+s*r,t-.107,.453,.071,1.061,.969,col,Skin.ceramic)
            })
          }else m.box(x,t+.588,.112,r*1.87,.114,.309,cream)
        }
      }
    }
    if(kind==='eastClinic'||kind==='blueClinic'||kind==='branch'||kind==='supplies'||kind==='backWing')
      m.detail(()=>{
        for(let i=1;i<floors;i++){
          m.box(0,y+i*p-.187,.108,w,.179,.258,shade(col,.88),Skin.ceramic)
          m.box(0,y+i*p+.53,.073,w,.083,.217,cream)
        }
      })
    if(kind==='facultyShops'&&e.frame.c>0){
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        if(y-highestGround(b,e,x,1.025)>2.13)
          m.wall(x,y-1.952,.063,1.909,1.354,0x676963,Skin.louver)
      }
    }
  }
  cornice(m,w,h-.151,kind==='guestHouse'?.875:.497)
}
