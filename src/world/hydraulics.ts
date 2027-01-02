import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { highlight, limestone, cement } from './heritage.ts'
import { glaze, tiledSlope } from './heritageRoof.ts'
import { hydroDoor, hydraulics } from './heritageSites.ts'
import { waterTerrace } from './hydroTerrace.ts'
import { random, shade } from './math.ts'
import { waterBay, highRibbon } from './hydroSash.ts'
import { endWing } from './hydroWing.ts'
import { yardDoor } from './hydroDoor.ts'

// Main hall between the two cross wings. Heights are above the terrace.
// The steel sashes are set back behind the paired concrete pilasters.
const wall=0xcbbaa4,low=0xab9985,metal=0x2d3737,glass=0x354649
const edge=7.634,back=-10.624,front=12.206,pitch=3.663,hood=5.514
const left=-28.09,right=28.06,n=15
function window(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,rows:number){
  m.wall(x,y-.046,z,w+.091,h+.098,0x66594b)
  m.wall(x,y,z+.014,w,h,metal)
  m.wall(x,y+.044,z+.027,w-.093,h-.093,glass,Skin.glass,n,rows,.73)
}

function door(m:Model){
  m.box(0,.147,.182,3.796,4.747,.464,limestone,Skin.washed,.87)
  m.box(0,4.703,.232,3.987,.236,.747,cement,Skin.granite)
  m.box(0,4.921,.243,4.152,.139,.813,highlight)
  m.wall(0,.115,.421,2.126,3.951,0x4c403a)
  for(const s of sides){
    const x=s*.457
    m.box(x,.117,.464,.897,2.428,.064,0x6b3c31,Skin.decking)
    window(m,x,.731,.499,.693,1.626,2,4)
    m.box(s*1.352,.12,.43,.586,3.976,.611,wall,Skin.washed)
    m.box(s*1.352,.123,.46,.692,.411,.622,cement,Skin.granite)
    m.detail(()=>{
      m.box(s*.103,1.064,.542,.034,.348,.095,0xab9159)
      m.box(s*1.352,3.924,.45,.638,.145,.664,highlight)
      for(const t of [-1,1])m.box(s*1.352+t*.182,.531,.742,.059,3.365,.063,limestone,Skin.granite)
    })
  }
  window(m,0,2.681,.447,1.805,1.247,5,3)
  m.box(0,4.034,.45,3.353,.134,.647,cement)
  m.box(0,4.156,.421,3.243,.496,.511,limestone,Skin.granite)
  m.box(0,.08,.315,3.937,.085,.919,limestone,Skin.granite)
}

function downpipe(m:Model,x:number){
  const cast=0x383738
  m.column(x,.111,.506,.067,.324,cast,7)
  m.beam([x,.428,.506],[x,.578,.365],.067,cast,7)
  m.column(x,.56,.365,.066,.695,cast,7)
  m.beam([x,1.251,.365],[x,1.452,.254],.067,cast,7)
  m.column(x,1.437,.253,.071,3.313,cast,7)
  m.beam([x,4.737,.252],[x,5.494,.956],.067,cast,7)
  m.detail(()=>{
    for(const [y,z] of [[.21,.506],[.499,.439],[.657,.365],[1.167,.365],[1.603,.254],[4.616,.254]])
      m.column(x,y,z,.086,.084,cast,8)
  })
}

function baseWash(m:Model,a:number,b:number,back:boolean) {
  const n=Math.ceil((b-a)*(back?8:3))
  const seed=random(3641+Math.round(b*971))
  for(let i=0;i<=n;i++){
    const x=a+(i===0||i===n?i:i+(seed()-.5)*.437)*(b-a)/n
    const wet=back?.231+.354*Math.exp(-((x+5.713)**2)/2.37)+.081*Math.sin(x*3.741):.113
    const k=m.index(),body=back?0xcfc1a7:wall
    for(const [y,t] of [[.437,.687],[.573+seed()*.41,.339],[1.174,.071]]){
      const f=1-wet*(t+seed()*.463)
      m.vertex([x,y,.181],[0,0,1],shade(body,f),Skin.render,x,y)
    }
    if(i)for(let j=k;j<k+2;j++){
      m.face(j-3,j,j+1)
      m.face(j-3,j+1,j-2)
    }
  }
}

function range(m:Model,yaw:number,z:number){
  const rear=!!yaw,center=rear?0:hydroDoor
  // The wider opening on the uphill side accommodates the second door
  // and its panelled plinth without narrowing any of the fifteen bays.
  const extra=rear?.581:0,half=pitch*.5+extra
  const start=rear?-right:left,end=rear?-left:right
  m.at(0,0,z,yaw,()=>{
    for(const s of sides){
      const a=s<0?start:center+half,b=s<0?center-half:end
      for(const [y,d,h,c] of [[.104,.386,.247,rear?0x68635a:low],[.337,.317,.113,cement],[.437,.173,.765,wall],
        [1.159,.219,.172,limestone],[1.286,.239,.051,cement]])
        m.box((a+b)/2,y,(d-.255)/2,b-a,h,d+.255,c,Skin.washed)
      m.detail(()=>baseWash(m,a,b,rear))
      const gap=s<0?center-pitch*n/2-extra-start:end-center-pitch*n/2-extra
      if(gap>.001)m.box((s<0?start:end)-s*gap/2,1.299,-.08,gap,3.426,.241,wall,Skin.washed)
    }
    m.box(0,4.644,-.084,56.231,.791,.25,0xb09d83,Skin.washed)
    m.box(0,5.216,.094,56.231,.211,.462,0x9f8d75,Skin.granite)
    for(let i=-7;i<=7;i++)m.at(center+i*pitch+Math.sign(i)*extra,0,0,0,()=>{
      if(i)waterBay(m,pitch,i,rear)
      else if(rear)yardDoor(m,2*half)
      else door(m)
    })
    highRibbon(m,rear)
    // The lower eave is a continuous canopy, with a line of pale
    // rafter ends visible in the shadow below its green tile edge.
    m.box(0,hood-.097,.362,56.236,.119,1.147,0x84725d,Skin.grille)
    m.box(0,hood,.292,56.279,.123,1.191,cement,Skin.granite)
    m.box(0,hood+.113,.421,56.28,.082,1.093,metal)
    m.box(0,hood+.187,.762,56.253,.073,.438,0x285e5e,Skin.grille)
    m.quad([-28.1,hood+.235,.947],[28.1,hood+.235,.947],[28.1,hood+.368,-.029],
      [-28.1,hood+.368,-.029],glaze,Skin.roof,87,1.477)
    m.detail(()=>{
      line(169,55.96,x=>{
        m.box(x,hood-.151,.512,.103,.104,.761,0xa8977a)
        m.wall(x,hood-.148,.897,.104,.103,limestone)
      })
      for(const i of [-6.5,-2.5,2.5,6.5])downpipe(m,i*pitch+center+Math.sign(i)*extra)
    })
  })
}
export function hydraulicHall(m:Model) {
  m.at(hydraulics.x,hydraulics.base,hydraulics.z,hydraulics.yaw,()=>{
    waterTerrace(m)
    const mid=(front+back)/2,depth=front-back
    m.box(0,.048,mid,56.296,edge-.32,depth-.424,wall,Skin.washed,.78,true)
    range(m,0,front)
    range(m,Math.PI,back)
    // The gabled roofs cross the central span. The middle section of
    // the ridge is slightly raised between the two transverse tile seams.
    for(const s of sides){
      endWing(m,s,back)
      m.at(0,edge,mid,s<0?Math.PI:0,()=>{
        const depth0=depth/2+.94
        tiledSlope(m,(t,u)=>[u*32.844,t*(3.841+t*.854),(1-t)*depth0],
          [0,.126,.366,.686,1],glaze,12,0xcdc3b3,false,'carved')
        for(const x of [-14.85,14.85]){
          for(let i=0;i<6;i++){
            const p=i/6,q=(i+1)/6
            m.beam([x,p*(3.841+p*.854)+.085,(1-p)*depth0],
              [x,q*(3.841+q*.854)+.085,(1-q)*depth0],.131,limestone,5)
          }
          if(s>0){
            m.box(x,4.589,0,.433,.547,.331,cement)
            m.box(x,5.105,0,.54,.125,.472,highlight)
          }
        }
      })
    }
    m.box(0,edge-.344,mid,56,.248,depth+.371,cement)
    m.box(0,edge+4.575,mid,67.73,.391,.5,cement)
    m.box(0,edge+4.918,mid,67.82,.129,.599,limestone)
    m.box(0,edge+5.047,mid,29.657,.141,.489,0x6c6862)
  })
}
