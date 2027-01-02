import { Model, Skin } from './mesh.ts'
import { line, sides, facade } from './details.ts'
import { lerp, type V3 } from './math.ts'
import { type Context } from './collegeParts.ts'
import { officeWindow } from './campusFittings.ts'
import { canted } from './heritage.ts'
import { tiledRim } from './tiledRim.ts'
import { angleL, angleR, arc, axis, bays, insideRadius as inner, main, radius } from './sociologyPlan.ts'
import { streetEntrance } from './sociologyDoor.ts'

const ash=0xd4cfc5,light=0xebe6dc,teal=0x208990,iron=0x5a4e4a,top=7.103

function pilaster(m:Model,y:number,h:number){
  canted(m,y,.463,.356,h-y,.057,0xd9d4c6,Skin.granite)
  m.wall(0,h-1.154,.194,.204,1.133,0x8c8a80)
  m.box(0,h-.939,.213,.165,.938,.074,light,Skin.render)
  m.box(0,h-1.111,.213,.143,.127,.069,light)
  for(let j=0;j<3;j++)m.box(0,h-.11*(j+1),.037,1.223-.238*j,.116,.232,ash)
  for(let k=1;k<7;k++)m.wall(0,h-.552*k,.185,.351,.012,0x857f76)
}

// The upper metalwork is open. The unit is a mirrored key with the
// pair repeated up one narrow panel. The same panels guard the low beds.
function railing(m:Model,w:number,lower:boolean){
  const n=Math.round(w/.351),d=w/n,h=lower?.568:.692,a=lower?.126:3.516,z=lower?.536:.995
  const rows=lower?3:4,pitch=h/rows
  m.box(0,a+h,z,w,.034,.041,iron)
  m.box(0,a,z,w,.023,.036,iron)
  line(n+1,w,x=>m.wall(x,a,z,.019,h,iron))
  const stroke=(x:number,y:number,u:number,v:number,width:number,height:number)=>{
    m.wall(x+(u+width/2)*d,y+v*2*pitch,z+.007,width*d,height*2*pitch,0x755347)
  }
  line(n,w-d,x=>{
    m.wall(x,a,z+.004,.021,h,iron)
    for(let j=0;j<rows;j++)for(const s of sides){
      const y=a+pitch*j
      const rect=(u:number,v:number,b:number,t:number)=>stroke(x,y,s>0?u:-u-b,v,b,t)
      rect(.011,.013,.409,.034)
      rect(.352,.046,.068,.339)
      rect(.111,.349,.242,.036)
      rect(.111,.142,.069,.209)
      rect(.177,.142,.087,.037)
      rect(.207,.172,.057,.088)
      rect(.011,.46,.475,.039)
    }
  })
}

function offices(m:Model,w:number){
  const span=w-.562
  m.wall(0,-.647,-.159,w,top+.702,ash,Skin.render)
  m.wall(0,.012,.012,w,.799,0x978877,Skin.granite)
  for(const y of [.799,3.922]){
    const h=y<1?1.911:2.286
    m.at(0,0,-.143,0,()=>officeWindow(m,0,y,span,h,4,0x354950,0x393939,.707))
    m.box(0,y+h+.013,-.083,w,(y<1?3.865:top)-y-h,.17,ash,Skin.render)
    for(const s of sides)m.box(s*(w/2-.121),y-.077,-.08,.242,h+.095,.162,ash,Skin.render)
  }
  m.wall(0,2.774,.009,w,1.088,ash,Skin.render)
  m.box(0,3.351,.514,w+.063,.161,1.235,light,Skin.weathered)
  m.detail(()=>{
    line(19,w-.684,x=>m.wall(x,.832,.044,.019,1.885,0x747471))
    for(const y of [1.165,2.218])m.wall(0,y,.048,w-.598,.033,0x88837e)
    railing(m,w+.182,false)
    railing(m,w+.081,true)
    m.box(0,.072,.248,w,.084,.592,iron)
  })
}

function gallery(m:Model){
  for(const s of sides){
    const a=s<0?angleL:angleR,b=s<0?bays[0]:bays[1],n=s<0?3:4
    for(let i=0;i<=n;i++){
      const t=lerp(a,b,i/n),[x,z]=arc(radius,t)
      m.at(x,0,z,t,()=>pilaster(m,.037,top-.244))
      if(i===n)break
      const k=lerp(a,b,(i+.5)/n),r=(b-a)/(n*2),w=2*radius*Math.abs(Math.sin(r))
      const [u,v]=arc(radius*Math.cos(r),k)
      m.at(u,0,v,k,()=>offices(m,w+.021))
      const [l,y]=arc(inner*Math.cos(r),k)
      m.at(l,0,y,k+Math.PI,()=>{
        m.wall(0,-.611,0,inner*w/radius+.108,top+.733,0xc9c3b3,Skin.academic,1,2)
      })
    }
  }
  // Four equal slit windows in the arc above the entrance. Only the
  // central two can be seen in full through the letters on the coping.
  line(4,3*1.163,u=>{
    const yaw=axis+Math.asin(u/radius)
    const [x,z]=arc(radius,yaw)
    m.at(x,0,z,yaw,()=>{
      m.wall(0,3.116,0,1.241,top-3.089,ash,Skin.render)
      officeWindow(m,0,4.129,.488,2.034,1,0x38434b,0x312c28,.636)
    })
  })
  m.at(main.x,0,main.z,axis,()=>{
    m.wall(0,3.188,-8.37,3.22,4.533,ash,Skin.render)
    for(const s of sides)m.box(s*2.801,-.398,-.599,.844,3.931,.917,ash,Skin.render)
    streetEntrance(m)
  })
}

// Ring-shaped roof. The tile rolls follow radii, so they spread toward
// the outside of the bend. Each row shares a continuous drip edge.
function curvedRoof(m:Model){
  const at=(r:number,t:number,y:number):V3=>{
    const [x,z]=arc(r,t)
    return [x,y,z]
  }
  const angle=(t:number)=>lerp(angleL-.001,angleR+.035,t)
  const edge=radius+1.051
  const rows=36
  for(let i=0;i<rows;i++){
    const a=angle(i/rows),b=angle((i+1)/rows)
    const ring=(r:number,h:number,q:number,y:number,c:number,skin:number=Skin.render)=>
      m.quad(at(r,a,h),at(r,b,h),at(q,b,y),at(q,a,y),c,skin,(b-a)*r,Math.hypot(q-r,y-h))
    ring(inner-.247,top-.249,edge,top-.249,0xc8bfb0)
    ring(edge,top-.249,edge,top+.021,light)
    ring(edge,top+.021,radius+.029,top+.841,teal,Skin.roof)
    ring(radius+.029,top+.828,radius-.083,top+.888,ash)
    ring(radius-.223,top+.872,inner-.224,top+.872,0xbcb6a6,Skin.paving)
    ring(radius+.029,top+.888,radius-.223,top+.888,ash)
    m.quad(at(inner-.246,b,top-.249),at(inner-.246,a,top-.249),at(inner-.224,a,top+.872),
      at(inner-.224,b,top+.872),ash,Skin.render,.493,1.134)
  }
  m.detail(()=>{
    for(let i=0;i<117;i++){
      const a=angle((i+.5)/117),y=top+.033
      m.beam(at(edge,a,y),at(radius+.026,a,top+.839),.077,0x339fac,7,.073)
      m.beam(at(edge-.037,a,y),at(edge+.073,a,y),.091,teal,8,.089)
      m.beam(at(edge+.073,a,y),at(edge+.089,a,y),.089,0x339696,8,.001)
      const b=angle(i/117)
      m.tri(at(edge+.021,b-.004,y-.031),at(edge+.03,b,y-.133),at(edge+.021,b+.004,y-.031),0x267678)
    }
  })
  // A vertical end at the transition to the lower, single-storey wing.
  const t=angle(0)
  m.quad(at(inner-.223,t,3.57),at(edge,t,3.57),at(edge,t,top-.239),at(inner-.223,t,top+.872),light,Skin.render,8.7,3.581)
}

function wing(m:Model,w:number,d:number,h:number,low:boolean){
  m.box(0,-1.671,0,w,h+1.626,d,low?0xe2ddd0:ash,Skin.render,.874)
  facade(m,w,d,(width,i)=>{
    m.wall(0,.048,.018,width,.665,0x999386,Skin.granite)
    const n=Math.max(2,Math.floor(width/3.426))
    line(n,width*(1-1/n),(x,j)=>{
      if(low&&i===0||!low&&i===3&&j>4)return
      officeWindow(m,x,.944,1.932,1.963,3)
      if(!low)officeWindow(m,x,4.197,1.962,2.121,3)
      if(i===2&&j%2)m.box(x,.177,.229,1.408,.619,.492,iron,Skin.louver)
    })
  })
  const a=w/2,b=d/2
  tiledRim(m,[[-a,b],[a,b],[a,-b],[-a,-b]],h,1.439,.913,.041,teal,ash,0xb5aea2,true)
  if(!low)for(const s of sides){
    m.box((a-.011)*s,h+.917,b,.339,.281,.558,0xa69d8b)
    m.box((a-.011)*s,h+.917,b-.412,.31,.163,.37,0xbeb5a9)
  }
}

export function sociology({m}:Context){
  m.at(-13.748,0,-9.013,0,()=>wing(m,13.052,18.708,3.774,true))
  m.at(11.101,0,.163,0,()=>wing(m,13.834,37.009,7.626,false))
  gallery(m)
  curvedRoof(m)
  m.slab(-1.536,.068,.104,11.386,14.611,0xcabca6,Skin.paving)
  m.slab(-1.618,.114,-9.164,8.59,6.461,0x708341,Skin.lawn)
}
