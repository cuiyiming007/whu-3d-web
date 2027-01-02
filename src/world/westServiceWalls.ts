import { diningName } from './tianyuanName.ts'
import { Model, Skin } from './mesh.ts'
import { windowBays } from './hillsideWalls.ts'
import type { Block } from './contextPlan.ts'
import { sides } from './details.ts'
import { hallLevel, healthLevel, landing, lobby, slopeEnd, slopeStart, rampHeight } from './westServicesPlan.ts'

type Edge=Block['edges'][number]
const facing=0xf0e3cc,brick=0xaf593d,glass=0x476067,bar=0x3e4644
const white=0xe5e3d8,steel=0xb6bcb5,stone=0xb4ada0,stucco=0xc8c9bd

function panes(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,frame=bar,transom=.73){
  m.wall(x,y,z,w,h,frame,Skin.panel)
  m.wall(x,y+.068,z+.013,w-.14,h-.141,glass,Skin.glass,n,1)
  m.detail(()=>{
    for(let i=1;i<n;i++)
      m.box(x+w*(i/n-.5),y+.03,z+.037,.049,h-.068,.059,frame,Skin.metal)
    m.box(x,y+h*transom,z+.035,w,.047,.065,frame,Skin.metal)
    m.box(x,y-.046,z,w+.119,.071,.192,stone,Skin.granite)
  })
}

function airUnit(m:Model,x:number,y:number){
  m.detail(()=>{
    for(const s of sides)m.box(x+s*.33,y-.075,.246,.053,.079,.585,bar)
    m.box(x,y,.257,.898,.627,.463,0xd2cdbd,Skin.panel)
    m.wall(x,y+.031,.497,.82,.551,0xc7c8b9,Skin.compressor)
    m.box(x+.43,y+.226,.099,.159,.126,.176,0xa5a48e)
  })
}

function steps(m:Model,w:number,z:number,y:number){
  m.box(0,-.26,z*.5,w,y+.26,z,stone,Skin.granite)
  for(let i=0;i<3;i++){
    const h=y-.148*(i+1)
    m.box(0,-.113,z+.165+.33*i,w,h+.113,.331,0xb7af9c,Skin.granite,.747)
    m.detail(()=>m.box(0,h-.022,z+.328+.33*i,w,.026,.045,0xd0c9ba))
  }
}

// The white surround of the long dining room stops at the change
// of roof height. Its transoms continue independently around the corner.
export function canteenWall(m:Model,b:Block,e:Edge){
  const w=e.width
  if(w<48){
    m.wall(0,b.y,0,w,b.h-b.y,brick,Skin.bond)
    const entry=b.entries.find(d=>d.wall===e)
    const count=Math.max(1,Math.round(w/3.604))
    for(let j=0;j<2;j++)for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5)
      if(j===0&&entry&&Math.abs(entry.center-x)<entry.width/2+1.777)continue
      panes(m,x,b.y+j*b.pitch+.734,.039,w/count*.753,2.455,3)
    }
    m.box(0,b.h-.179,.11,w,.236,.338,facing,Skin.render)
    return
  }
  m.at(0,hallLevel,0,0,()=>{
    const left=-16.135,right=14.443,edge=.411,cap=b.h-hallLevel
    m.wall(0,.222,0,w,cap-.222,brick,Skin.bond)
    m.box(0,-.405,.176,w,1.227,.525,0xcbbba2,Skin.ashlar)
    m.box((left+right)/2,.201,.211,right-left,cap-.201,.422,brick,Skin.bond)
    m.box((left+right)/2,-.231,.391,right-left,1.049,.209,0xcbbba2,Skin.ashlar)
    for(const [a,c] of [[-12.58,-9.68],[-9.103,-4.236],[-3.714,1.103],
      [1.711,5.843],[6.282,10.486],[10.917,14.173]]){
      const top=a<1.2?7.846:7.147
      const x=(a+c)/2,n=c-a>4.4?4:3
      m.box(x,5.244,edge+.047,c-a+.577,top-5.051,.152,facing,Skin.render)
      panes(m,x,5.373,edge+.139,c-a,top-5.373,n)
    }
    for(const [a,c] of [[-12.61,-9.81],[-9.143,-4.337],[-4.104,-2.316],
      [2.187,5.799],[6.288,10.482],[10.941,14.158]]){
      m.box((a+c)/2,3.462,.513,c-a+.422,.119,.221,facing)
      panes(m,(a+c)/2,.883,.505,c-a,2.596,Math.ceil((c-a)/1.36))
    }
    m.box(-12.94,.699,.505,.339,7.37,.238,facing,Skin.render)
    m.box(-5.726,7.855,.553,14.756,.257,.692,facing,Skin.render)
    m.box(8.021,7.312,.528,12.958,.211,.674,facing,Skin.render)
    m.box(1.42,5.177,.501,.42,2.895,.353,facing,Skin.render)
    m.box(0,cap-.248,.208,w,.317,.659,facing,Skin.panel)
    m.box(-7.303,cap-.102,.314,17.774,.388,.575,white,Skin.render)
    m.box(-7.303,cap+.351,.31,17.887,.177,.812,white,Skin.render)
    diningName(m,true)
    for(const s of sides){
      const l=s>0?right:left,r=w*.5*s
      const count=Math.round(Math.abs(r-l)/3.27)
      for(let i=0;i<count;i++)for(let j=0;j<2;j++){
        const x=l+(r-l)*(i+.5)/count
        panes(m,x,1.169+4.103*j,.061,2.278,2.181,3)
      }
    }
  })
}

function slidingDoors(m:Model,w:number,h:number,metal:number){
  panes(m,0,0,.089,w,h,6,metal,.827)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*w*.18,.113,.153,.093,h*.8,.073,metal,Skin.metal)
      m.box(s*.086,.674,.194,.047,.841,.058,steel,Skin.metal)
    }
  })
}

export function diningEntry(m:Model){
  steps(m,7.281,2.977,landing)
  for(const s of sides)m.box(2.719*s,landing,1.342,.957,2.954,2.017,facing,Skin.terrazzo)
  m.box(0,3.42,1.333,7.307,1.03,2.712,facing,Skin.terrazzo)
  m.at(0,landing,.457,0,()=>slidingDoors(m,4.519,2.844,bar))
  diningName(m,false)
  m.detail(()=>{
    for(let i=-2;i<=2;i++)m.column(i*1.292,3.397,2.075,.075,.03,0xfffae0,8)
    for(const s of sides)m.wall(s*2.735,2.075,2.356,.644,.381,0x4d554e,Skin.panel)
  })
}
export function healthWall(m:Model,b:Block,e:Edge){
  const entry=b.doors.find(d=>d.wall===e),w=e.width
  if(!entry){
    if(w<10)m.wall(0,b.y,0,w,b.h-b.y,stucco,Skin.render)
    else windowBays(m,b,e,Math.round(w/3.617),Skin.academic,stucco)
    return
  }
  m.wall(0,b.y,0,w,b.h-b.y,stucco,Skin.washed,w,1)
  m.at(entry.center,healthLevel,0,0,()=>{
    const l=-w/2-entry.center,r=l+w,h=b.h-healthLevel
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const x=[-5.83,-3.04,.095,3.707,7.047,10.175,13.661,17.386,21.33,25.337][i]
      if(!j&&Math.abs(x)<3.8)continue
      const y=1.157+j*b.pitch
      const width=i===2?2.266:i<3?1.461:1.83
      panes(m,x,y,.055,width,1.945,2,white)
      if(j<2&&(j||i%3===0)&&i!==9&&Math.abs(x)>3.21)airUnit(m,x+1.264,y+.05)
    }
    const mid=(l+r)/2
    m.box(mid,-.277,.062,w,.947,.257,0xaeac9f,Skin.render)
    m.box(mid,h-.126,.406,w+.639,.162,1.181,0xbbbaad,Skin.granite)
    m.box(mid,h+.077,.283,w+.398,.408,.862,0xcac6b7,Skin.washed)
    for(const x of [-7.277,-2.08,1.619,5.511,18.968,27.781]){
      m.box(x,.676,.089,.102,h-.757,.208,0xc3c3bb)
      for(let i=0;i<3;i++)m.box(x,1.45+b.pitch*i,.145,.151,.067,.128,0xaca697)
    }
  })
}

// Two freestanding steel columns carry the deep blue-green fascia.
// The ramp returns to the right, parallel to the row of plane trees.
export function healthEntry(m:Model){
  const slab=0x08767e,ink='#fff6e2'
  steps(m,5.38,2.746,lobby)
  for(const s of sides)m.column(s*2.344,lobby,2.294,.184,3.527,steel,16,.184,Skin.metal)
  m.at(0,lobby,0,0,()=>slidingDoors(m,4.107,3.376,steel))
  m.box(0,3.981,1.424,7.987,.226,2.945,0xcecabc,Skin.panel)
  m.box(0,4.094,1.443,8.144,3.252,2.973,slab,Skin.panel)
  m.wall(0,4.198,2.932,7.998,3.026,0x10777b,Skin.panel,8,4)
  m.label(0,5.12,2.955,7.414,.801,'武汉大学社区卫生服务中心',ink,'transparent')
  m.label(0,4.524,2.954,7.339,.261,'WUHAN UNIVERSITY COMMUNITY HEALTH SERVICE CENTER',ink,'transparent')
  m.label(0,5.921,2.954,2.528,.326,'武昌区珞珈山街',ink,'transparent')
  m.detail(()=>{
    for(let i=-4;i<=4;i++)m.box(i*.995,4.122,2.937,.018,3.166,.012,0x166168)
    for(let i=1;i<4;i++)m.box(0,4.123+.794*i,2.936,7.986,.021,.012,0x166168)
    m.box(0,6.287,2.951,.155,.49,.034,white)
    m.box(0,6.448,2.952,.49,.155,.046,white)
    for(const s of sides){
      m.beam([0,7.053,2.96],[s*.674,6.76,2.96],.029,white,5)
      m.box(s*.514,6.202,2.962,.047,.61,.034,white)
    }
  })
  const a=slopeStart,b=slopeEnd,w=b-a
  for(const s of sides){
    const z=1.443+s*.982
    const start=s>0?a:b,end=s>0?b:a
    m.quad([start,-.19,z],[end,-.19,z],[end,rampHeight(end),z],[start,rampHeight(start),z],
      0xbab1a1,Skin.ashlar,w,.625)
    for(let i=0;i<=6;i++){
      const x=a+w*i/6
      m.column(x,rampHeight(x)-.038,z,.034,1.001,steel,6)
    }
    for(const h of [.275,.963])m.beam([a,lobby+h,z],[b,rampHeight(b)+h,z],.043,steel,7)
    m.detail(()=>{
      for(let i=0;i<36;i++)if(i%6){
        const x=a+w*i/36
        m.column(x,rampHeight(x)+.275,z,.014,.685,steel,5)
      }
    })
  }
  m.quad([a,lobby,2.425],[b,rampHeight(b),2.425],[b,rampHeight(b),.461],[a,lobby,.461],
    0xc5b9a7,Skin.granite,w,1.964)
  m.quad([b,-.172,2.425],[b,-.172,.461],[b,rampHeight(b),.461],[b,rampHeight(b),2.425],stone,Skin.ashlar)
}
