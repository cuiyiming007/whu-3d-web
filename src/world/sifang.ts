import { Model, Skin } from './mesh.ts'
import { ADMIN, type Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { line, sides, stairs } from './details.ts'
import { northLobby, southLobby, sifangBase } from './sifangPlan.ts'
import type { V3 } from './math.ts'

// The two courts of relation 19078057. Plan from the survey, roof divisions
// read across the top of the administration building from the playing field.
const north=-46.14,inner=-63.07,south=-93.81,back=-79.12
const chalk=0xd5caba,stone=0xbbaf9f,coping=0xd2d0c5,slate=0x247a80
const wood=0x6e6458,glass=0x415465,metal=0x444d4d,top=11.875

function roof(m:Model,w:number,d:number,h:number,green:boolean){
  m.box(0,h-.289,0,w,.197,d,0x938973,Skin.render)
  m.slab(0,h-.077,0,w,d,green?0x97984c:0xb8b4a6,green?Skin.lawn:Skin.membrane)
  for(const s of sides){
    m.box(0,h-.114,s*(d*.5-.136),w,.331,.224,0x5e5b50,Skin.render)
    m.box(s*(w*.5-.139),h-.114,0,.224,.33,d-.42,0x5e5b50,Skin.render)
    m.box(0,h+.214,s*(d*.5-.137),w+.047,.065,.269,coping)
    m.box(s*(w*.5-.138),h+.214,0,.272,.065,d-.431,coping)
  }
  if(green){
    m.box(0,h-.077,0,w-.324,.04,.736,coping,Skin.granite)
    m.box(w*.154,h-.075,0,.781,.044,d-.385,coping,Skin.granite)
    m.detail(()=>line(6,w-5.764,x=>m.box(x,h-.084,-d*.5+.588,.551,.203,.381,stone,Skin.granite)))
  }else if(w>15){
    m.detail(()=>line(5,w-6.93,x=>m.box(x,h-.083,0,.115,.032,d-.33,0x958f84,Skin.membrane)))
  }
}

// The glazed tiles cover the short eaves, not the broad flat roof inside.
function cornice(m:Model,w:number,peak:number,long:boolean){
  const p=(s:number,t:number):V3=>[s*(w/2+t*.627),peak-.913*t,.018+t*.736]
  m.box(0,peak-1.161,.152,w+.164,.173,.531,stone,Skin.granite)
  m.quad(p(-1,1),p(1,1),p(1,0),p(-1,0),slate,Skin.roof,w,1.213)
  m.box(0,peak-.99,.681,w+1.254,.086,.13,0x265a59,Skin.grille)
  m.box(0,peak-.082,.012,w+.099,.096,.139,coping)
  for(const s of sides)m.beam(p(s,1),p(s,0),.087,coping,6)
  if(long){
    const a=w*.154
    m.beam([a,peak-.929,.78],[a,peak+.011,0],.129,coping,6)
    m.box(a,peak+.032,0,.285,.16,.247,coping)
  }
}

function light(m:Model,x:number,y:number,screen:boolean,ac:boolean){
  m.wall(x,y-.081,.022,1.996,2.088,0x6e655c)
  m.wall(x,y,.036,1.836,1.929,0xb7b8b4)
  m.wall(x,y+.083,.053,1.703,1.81,glass,Skin.glass,2,2,.78)
  m.detail(()=>{
    m.box(x,y-.099,.079,2.012,.094,.148,stone)
    m.wall(x,y+.076,.066,.086,1.835,0xc3c2b4)
    m.wall(x,y+1.457,.07,1.748,.065,0xb7b6ad)
    if(screen){
      for(const s of sides)m.box(x+s*.975,y-.126,.156,.046,2.149,.257,coping)
      line(11,1.99,t=>m.wall(x,y+.926+t,.285,2.01,.029,0xbcb6a5))
      line(4,1.9,t=>m.wall(x+t,y-.085,.288,.025,2.064,coping))
    }
    if(ac){
      const u=x-1.178
      m.box(u,y-.863,.257,.922,.657,.474,0xddd9cb)
      m.wall(u,y-.799,.506,.828,.531,0xcac7bb,Skin.compressor)
      m.beam([u-.397,y-.294,.215],[u-.429,y+.436,.113],.036,wood,5)
      m.box(u,y-.927,.251,.993,.064,.571,0x746458)
    }
  })
}

function wall(m:Model,w:number,n:number,h:number,color:number,screen=false,rear=false,hidden?:[number,number]){
  const pitch=(w-2.231)/n
  m.wall(0,.041,.011,w,h-1.213,color,Skin.washed)
  m.box(0,-.39,.027,w,1.234,.148,0x978878,Skin.washed)
  const joined=(x:number)=>hidden&&x>=hidden[0]&&x<=hidden[1]
  line(n+1,n*pitch,x=>{
    if(joined(x))return
    m.box(x,.719,.086,.494,h-1.795,.207,color,Skin.washed)
    m.detail(()=>{
      m.box(x,h-1.509,.14,.537,.273,.287,coping,Skin.granite)
      m.column(x+.239,-.332,.217,.048,h-.732,0x968e7b,6)
    })
  })
  line(n,pitch*(n-1),(x,k)=>{
    if(joined(x)||joined(x-1.018)||joined(x+1.018))return
    const tall=!rear&&k===n-1
    for(let j=0;j<(h<10?2:3);j++){
      const y=1.232+3.452*j
      if(tall&&j===1)continue
      if(j>0)m.box(x,y-.26,.042,pitch-.335,.086,.112,0xb09f88,Skin.granite)
      if(tall&&j===0){
        m.wall(x,.578,.04,1.984,6.456,glass,Skin.glass,3,8)
        m.box(x,3.532,.11,2.172,.257,.394,stone,Skin.granite)
        continue
      }
      light(m,x,y,screen&&(k+2*j)%7!==5,(k*7+3*j)%5<3)
    }
  })
  cornice(m,w,h,n>=7)
}

function range(m:Model,l:number,r:number,n:number,s:number,green:boolean,frontBays:number,backBays:number){
  const w=r-l,d=s-n
  const hue=green?0xb9ad99:chalk
  m.at((l+r)/2,0,(n+s)/2,0,()=>{
    m.box(0,-3.124,0,w,top+2.824,d,hue,Skin.washed,.81,true)
    roof(m,w,d,top,green)
    // Return the end walls into the two recesses. Keep the upper
    // windows over the lower links, and omit fittings inside the joins.
    for(const side of sides){
      const courtyard=side>0?s!==north:n!==south
      const sealed:[number,number]|undefined=courtyard&&!green
        ? side===1?[-w/2,-26.99-(l+r)/2]:[(l+r)/2+26.99,w/2]
        : undefined
      const bays=side>0?frontBays:backBays
      m.at(0,0,side*d/2,side>0?0:Math.PI,()=>wall(m,w,bays,top,hue,side<0&&!courtyard,courtyard||side<0,sealed))
      m.at(side*w*.5,0,0,side*Math.PI/2,()=>wall(m,d,3,top,hue,n===south,true))
    }
    if(!green&&s===north)m.detail(()=>{
      for(const a of sides)line(a>0?8:5,a>0?18.32:12.16,(x,i)=>{
        const u=x+6.51-(a<0?3.147:0),v=a*(d/2-1.46)
        m.box(u,top-.07,v,.917,.71,.774,0xb4aa97,Skin.membrane)
        m.slab(u,top+.65,v,.794,.644,0xdfdccc)
        if(a>0&&i<6)m.box(u+.261,top-.072,.42,.135,.203,d-4.362,0xa19a89)
      })
    })
  })
}

function cross(m:Model,l:number,r:number,lower:boolean){
  const w=r-l,d=inner-back,h=lower?8.467:top-.043
  m.at((l+r)/2,0,(inner+back)/2,0,()=>{
    m.box(0,-2.91,0,w,h+2.587,d,stone,Skin.washed,.79,true)
    roof(m,w,d,h,false)
    for(const s of sides)m.at(s*w/2,0,0,s*Math.PI/2,()=>wall(m,d,4,h,stone,false,true))
  })
}

function entrance(m:Model,face:number){
  const up=face<0,entry=up?southLobby:northLobby
  const h=8.623,y=up?southLobby.base:northLobby.base+northLobby.rise
  m.at(entry.x,0,entry.front,up?Math.PI:0,()=>{
    m.box(0,-2.26,-2.85,7.306,h+1.88,5.714,stone,Skin.washed)
    m.at(0,0,-2.86,0,()=>roof(m,7.212,5.711,h,false))
    m.at(0,0,-5.706,Math.PI,()=>{
      m.wall(0,4.898,.026,6.117,2.067,glass,Skin.glass,6,3)
      cornice(m,7.118,h,false)
    })
    cornice(m,7.118,h,false)
    m.wall(0,y,.047,6.916,h-y-1.131,0x5b5851)
    m.wall(0,y+.145,.066,6.712,h-y-1.579,glass,Skin.glass,6,up?3:6)
    for(const s of sides){
      const x=s*.672
      m.box(x,y,.125,1.276,2.588,.112,metal)
      m.wall(x,y+.169,.193,1.129,2.286,glass,Skin.glass,2,2)
      m.box(s*1.435,y,.158,.179,h-y-1.123,.223,stone)
      m.box(s*2.553,y,.214,.277,h-y-1.132,.382,stone,Skin.washed)
    }
    if(!up)m.box(0,y+2.68,.566,5.04,.193,1.237,coping)
    m.detail(()=>{
      line(7,6.711,x=>m.box(x,y,.104,.056,h-y-1.196,.067,0xc3bdad))
      for(const s of sides)m.box(s*.137,y+1.03,.236,.049,.493,.055,0xa18a61)
    })
  })
  const a=northLobby
  const run=up?southLobby.depth:a.toe-a.front-a.run
  m.box(entry.x,-1.528,entry.front+face*run/2,6.47,y+1.528,run,0xc6bbae,Skin.paving)
  if(!up)stairs(m,a.x,a.base,a.toe,6.47,a.rise,a.run,a.steps,false,-1.686)
  for(const s of sides){
    const x=entry.x+s*3.245
    m.box(x,y,entry.front+face*run/2,.15,.837,run,stone,Skin.washed)
    m.box(x,y+.833,entry.front+face*run/2,.24,.091,run,coping,Skin.granite)
    if(!up){
      m.beam([x,y+.872,a.toe-a.run],[x,a.base+.872,a.toe],.049,metal,6)
      line(5,a.run,t=>m.column(x,a.base+a.rise*(.5-t/a.run),a.toe-a.run/2+t,.031,.888,metal,6))
    }
  }
}

function yards(m:Model,r:Relief){
  function strip(x:number,z:number,w:number,d:number,height=.063,color=0xc3b9a8,skin:number=Skin.paving){
    pave(m,r,[ADMIN.world(x,z),ADMIN.world(x,z+d),ADMIN.world(x+w,z+d),ADMIN.world(x+w,z)],height,color,skin)
  }
  strip(-7.03,-83.82,10.22,25.42)
  strip(-3.96,-58.41,7.15,1.426)
  strip(-6.23,-83.82,.173,25.42,.073,0x999180,Skin.granite)
  strip(2.24,-83.82,.173,25.42,.073,0x999180,Skin.granite)
  for(const [a,b] of [[-26.99,-11.11],[3.19,25.09]]){
    strip(a,back,b-a,inner-back,.062,0x9ba24d,Skin.lawn)
    for(const z of [back,inner-2.218])strip(a,z,b-a,2.218,.084)
    for(const x of [a,b-1.87])strip(x,back+2.218,1.87,inner-back-4.436,.084)
  }
  strip(-26.99,-72.025,15.88,2.18,.098)
  strip(-3.74,northLobby.toe,6.62,2.8,.046)
  strip(-3.423,-95.912,6.25,2.056,.045)
}

export function sifang(m:Model,r?:Relief){
  if(r)yards(m,r)
  m.at(ADMIN.x,sifangBase,ADMIN.z,ADMIN.yaw,()=>{
    range(m,-43.84,-3.96,inner,north,false,8,8)
    range(m,3.19,42.49,inner,north,true,8,8)
    range(m,-39.21,-3.96,south,back,false,8,9)
    range(m,3.19,35.47,south,back,true,7,8)
    cross(m,-42.21,-26.99,false)
    cross(m,-11.11,-7.03,false)
    cross(m,25.09,35.47,true)
    entrance(m,1)
    entrance(m,-1)
  })
}
