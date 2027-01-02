import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { limestone, cement, highlight, weathered } from './heritage.ts'
import { engineering as plan } from './engineeringPlan.ts'
import { engineeringPost } from './engineeringBalcony.ts'
import { moulding, panel } from './stoneRelief.ts'

const {front,deck,bottom,width,stair}=plan
const axis=stair-width/2-.179,run=bottom-front
const base=0xd2c5b1,stone=0xded2bc,edge=0xb2a593

// A flat lintel over a narrow door interrupts the sloping cheek wall.
// Work in section (u runs down the stairs, z faces into the opening).
function cheek(m:Model,s:number) {
  const half=.179,head=2.279,a=.181,b=1.275
  const top=(x:number)=>deck+.285-x*(deck-.123)/run
  const length=run-.32
  const pt=(u:number,y:number,z:number):V3=>[u,y,z]
  for(const [l,r,h] of [[0,a,.058],[a,b,head],[b,length,.058]]) {
    const y=top(l),v=top(r)
    for(const s of sides){
      const x=s>0?l:r,w=s>0?r:l
      m.quad(pt(x,h,half*s),pt(w,h,half*s),pt(w,top(w),half*s),pt(x,top(x),half*s),
        base,Skin.render,r-l,(y+v)/2-h,.841)
    }
    m.quad(pt(l,y,half),pt(r,v,half),pt(r,v,-half),pt(l,y,-half),stone,Skin.granite)
  }
  // Return at the low end, and two short returns at the door jambs.
  m.quad([length,.058,half],[length,.058,-half],[length,top(length),-half],[length,top(length),half],cement)
  const x=(a+b)/2
  m.at(x,0,0,s>0?0:Math.PI,()=>{
    m.wall(0,.09,-.098,b-a,head-.088,0x543632)
    m.wall(0,.131,-.084,b-a-.172,head-.211,0x7b3531,Skin.render)
  })
  m.quad([a,head,-half],[b,head,-half],[b,head,half],[a,head,half],weathered)
  for(const u of [a,b]) {
    const z=u===a?half:-half
    m.quad([u,.071,z],[u,.071,-z],[u,head,-z],[u,head,z],cement,Skin.render)
  }
  m.detail(()=>{
    m.box(x,.098,0,b-a,.051,.421,weathered,Skin.granite)
    m.box(x+.337,1.088,-s*.046,.043,.143,.047,0x705c43)
    for(const i of sides)m.box(x+i*.434,.125,-s*.055,.046,2.109,.056,0x6f302c)
  })
}

// The drum stones are upright disks in the plane of the balustrade,
// with a recessed circle on each face and a smaller scroll at the toe.
function drum(m:Model) {
  m.box(.04,.069,0,1.176,.268,.344,cement,Skin.granite)
  m.box(.016,.32,0,1.124,.088,.324,stone)
  const ring=(radius:number,x=0,y=.816,n=28):V2[]=>Array.from({length:n},(_,i)=>{
    const a=Math.PI*2*i/n
    return [x+radius*Math.cos(a),y+radius*Math.sin(a)]
  })
  panel(m,ring(.489),-.122,.122,base,stone)
  panel(m,ring(.117,.465,.469,14),-.12,.12,base,stone)
  m.detail(()=>{
    const p=ring(.436),q=ring(.379)
    for(const s of sides){
      const place=([u,y,z]:V3):V3=>[u,y,z*s]
      for(const [pts,z,w,h,col] of [[p,.119,.044,.038,highlight],[q,.124,.017,.016,cement]] as const)
        moulding(m,[...pts,pts[0]],z,w,h,col,edge,place)
      const path:V2[]=[[.186,.414],[.317,.398],[.401,.448],[.43,.526],[.476,.538],[.528,.491],
        [.511,.44],[.474,.431],[.461,.463]]
      moulding(m,path,.119,.031,.034,stone,edge,place)
    }
  })
}

// The stone rails follow the incline. Keep the stems of the little
// brackets upright, with the tips just touching the underside of the rail.
function span(m:Model,w:number,dy:number){
  const slope=dy/w,y=(x:number)=>x*slope
  for(const [h,r,c] of [[.188,.223,base],[.827,.113,stone]])
    m.beam([0,h,0],[w,h+dy,0],r,c,4)
  m.detail(()=>{
    for(const o of [0,w/2,w]){
      if(o>0&&o<w){
        m.column(o,y(o)+.289,0,.119,.141,limestone,6,.05)
        m.column(o,y(o)+.413,0,.05,.312,base,6,.096)
      }
      for(const s of sides){
        if(o===0&&s<0||o===w&&s>0)continue
        const x=o+s*(o===w/2?0:.111)
        const curl:V2[]=[[.016,.632],[.069,.729],[.156,.729],[.209,.679],[.21,.622],
          [.149,.564],[.104,.587],[.105,.624],[.147,.661]]
        const pts:V2[]=curl.map(([u,v])=>[x+u*s,y(x+u*s)+v])
        for(const z of sides)moulding(m,pts,.028*z,.029,.028*z,stone,cement)
        m.beam([x,y(x)+.7,0],[x+s*.18,y(x+s*.18)+.724,0],.069,base,4)
      }
    }
  })
}

export function stairRail(m:Model) {
  const w=2*axis/5
  for(let i=0;i<=5;i++){
    m.at((i-2.5)*w,deck,front,0,()=>{
      engineeringPost(m,true)
      if(i<5)span(m,w,0)
    })
  }
  for(const s of sides)m.at(s*axis,0,front,-Math.PI/2,()=>{
    cheek(m,s)
    const b=(run-.702)/3,dy=(.384-deck)/3
    for(let i=0;i<3;i++){
      m.at(i*b,deck+i*dy,0,0,()=>span(m,b,dy))
      m.at((i+1)*b,deck+(i+1)*dy,0,0,()=>engineeringPost(m,true))
    }
    m.at(run-.177,0,0,0,()=>drum(m))
    m.beam([0,deck+.133,-3.53*s],[run,.402,-3.53*s],.189,limestone,4)
  })
}
