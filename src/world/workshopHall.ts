import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { apron, balcony, count, landing, outer, side, turn, run } from './workshopPlan.ts'
import { frame, tile, white } from './workshopFront.ts'

const dark=0x4b4847,shutter=0x544039,screen=0xceccc1,sign=0x844935
const east=-40.969
function flight(m:Model){
  const x=(side+outer)/2,w=outer-side
  m.box(-33.043,-.397,4.998,15.851,.396,3.801,0xb7af9c,Skin.paving)
  m.box(x,-.118,landing/2,w,balcony+.118,landing,tile,Skin.brick)
  for(let i=0;i<count;i++){
    const z=landing+run*(i+.5),y=balcony*(count-i)/count
    m.box(x,-.101,z,w,y+.101,run,0x91877b,Skin.terrazzo)
    m.box(x,y-.059,z,w-.045,.059,run+.021,0xd4ccba)
  }
  for(const u of [side,side+.118]){
    const p:V3=[u,.043,turn],q:V3=[u,balcony-.461,apron],a:V3=[u,balcony+.838,apron],b:V3=[u,1.089,turn]
    if(u===side)m.quad(p,b,a,q,sign,Skin.metal)
    else m.quad(p,q,a,b,sign,Skin.metal)
  }
  m.beam([side+.06,1.089,turn],[side+.06,balcony+.838,apron],.067,0x96614d,4)
  m.box(outer-.12,0,1.384,.246,2.336,2.777,tile,Skin.brick)
  for(const z of [3.451,6.293])m.box(outer-.092,.012,z,.093,2.041,.092,sign,Skin.metal)
  // The upper landing faces west. The lower flight comes up from the avenue.
  m.at(side,0,1.644,Math.PI/2,()=>{
    m.box(0,balcony,.004,1.683,2.482,.062,frame)
    m.wall(0,balcony+.079,.041,1.529,2.381,0x692f26,Skin.curtain,2,1)
    m.box(0,4.966,.034,.672,.148,.074,0xe9d7a4)
  })
  m.box(x,-.134,turn+.311,w,.134,.621,0xbdbaa8,Skin.paving)
  m.box((east+side)/2,-.198,turn,side-east,.433,.223,0xa6967f)
  m.box((east+side)/2,1.061,turn,side-east,.069,.075,0x89857e,Skin.metal)
  for(let i=0;i<=11;i++)m.box(east+(side-east)*i/11,.235,turn,.051,.85,.049,0x8e918b)
  m.detail(()=>{
    for(let i=0;i<79;i++)m.box(east+(side-east)*(i+.5)/79,.24,turn,.017,.82,.017,0x797870)
  })
}

function foldedScreen(m:Model){
  const l=side,r=side+2.064,a=.067,b=apron,y=5.235,h=11.525
  // The fold and its seams run down the side of the hall. The face sign
  // below is parallel to the stair, perpendicular to the long north facade.
  m.quad([l,h,b],[r,y,b],[r,y,a],[l,h,a],screen,Skin.panel)
  m.quad([l,h-.031,a],[r,y-.031,a],[r,y-.031,b],[l,h-.031,b],shade(screen,.627),Skin.panel)
  m.box(r,y-.062,(b+a)/2,.108,.112,b-a,0xf0ecdf)
  for(let j=0;j<=3;j++){
    const z=a+(b-a)*j/3
    m.box((r+l)/2,y-.114,z,r-l,.091,.055,0xe6e4de,Skin.metal)
  }
  m.beam([l,7.021,b-.071],[r,y,b-.071],.017,white)
  m.detail(()=>{
    for(let j=0;j<=24;j++)m.beam([r,y,b-(b-a)*j/24],[l,h,b-(b-a)*j/24],.029,0xf1efea,5)
  })
}

function workshopBadge(m:Model){
  m.box(0,2.002,-.097,6.288,1.755,.166,sign,Skin.panel)
  m.ellipsoid(-1.997,2.901,.008,.449,.449,.105,0x266f5a,24,6)
  m.label(-1.997,2.901,.121,.886,.886,'武汉大学校徽','#edf4e9','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.scale(w/100,h/100)
    c.fillStyle='#f5f5e5'
    c.strokeStyle=c.fillStyle
    c.lineWidth=2.3
    for(const r of [32,48]){
      c.beginPath();c.arc(50,50,r,0,Math.PI*2);c.stroke()
    }
    const words='WUHAN UNIVERSITY'
    for(let i=0;i<words.length;i++){
      c.save()
      c.translate(50,50)
      c.rotate((i-7.5)*.161)
      c.font='bold 7px serif'
      c.fillText(words[i],-2.1,-37.3)
      c.restore()
    }
    c.fillRect(29,48,42,9)
    c.fillRect(34,40,32,2.9)
    c.fillRect(39,35,22,4)
    c.fillRect(45,30,10,4)
    c.fillRect(27,58,46,2.5)
    c.font='bold 13px serif'
    c.textAlign='center'
    c.fillText('1893',50,73)
    c.fillText('武汉大学',50,91,41)
  })
  m.label(-.146,3.094,.014,1.976,.462,'创客工场','#e7f4ff','transparent')
  m.label(-.146,2.654,.014,1.994,.261,'武大科技园创业沙龙','#edf5ff','transparent')
}

export function makerHall(m:Model){
  const w=side-east,x=(side+east)/2,start=-18.815,d=apron-start,z=(apron+start)/2
  m.box(x,-2.183,z,w,11.788,d,tile,Skin.brick)
  m.box(x,9.601,z,w+.095,1.468,d+.111,dark,Skin.panel)
  m.box(x,11.051,z,w-.357,.121,d-.472,0xc4956b,Skin.standingSeam)
  for(const s of [-1,1]){
    const u=x+(w/2-3.486)*s
    m.wall(u,4.552,apron+.041,2.086,4.454,0x363333,Skin.louver)
    for(let i=0;i<=7;i++)m.box(u,4.552+.617*i,apron+.064,2.119,.12,.131,shutter)
  }
  m.wall(x,7.824,apron+.042,w-9.841,1.182,0x38484c,Skin.glass,4,1)
  m.at(east,0,z,-Math.PI/2,()=>{
    for(const i of [-7.317,7.317])m.wall(i,2.231,.042,1.544,6.271,0x37383c,Skin.louver)
    m.wall(0,7.966,.037,10.616,1.015,0x525e65,Skin.glass,6,1)
  })
  for(let j=0;j<4;j++)m.box(-37.551+j*1.046,2.015,apron+.441,.917,1.887,.912,0x535150,Skin.compressor)
  flight(m)
  foldedScreen(m)
  m.at(outer,0,3.32,Math.PI/2,()=>workshopBadge(m))
}
