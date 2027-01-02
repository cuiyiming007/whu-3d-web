import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { teachingRoof } from './songyuanFiveRoof.ts'
import { song5 } from './songyuanRows.ts'
import { songGalleries } from './songyuanGalleries.ts'
import { deck5,east5,half5,link5,pitch5,ridge5,span5,west5,wing5 } from './songyuanFivePlan.ts'

const ivory=0xe8decd,trim=0xf6ebd9,base=0x9b9080,shadow=0x6c655f,glass=0x3a444c
const depth=west5-east5,middle=(west5+east5)/2

function shell(m:Model,w:number,d:number,top:number){
  m.box(0,-6.438,0,w,7.092,d,0xb1a693,Skin.washed,.805)
  m.box(0,.654,0,w,top-.651,d,ivory,Skin.render,.857)
  m.box(0,.612,0,w+.137,.153,d+.137,trim)
  for(const h of [5.34,9.405,12.753])m.box(0,h,0,w+.044,.021,d+.044,0x989085)
  m.box(0,top-.212,0,w+.34,.271,d+.34,0xe2d5be,Skin.render)
}

function windowRow(m:Model,x:number,w:number,gable=false,lower=true){
  const h=2.322
  for(let i=0;i<3;i++){
    const y=deck5+.995+i*pitch5
    m.wall(x,y,.027,w,h,0x373b3c)
    m.wall(x,y+.068,.046,w-.115,h-.132,i<1?0x343c41:glass,Skin.glass,1,1)
    m.box(x,y+1.687,.072,w-.048,.085,.096,0x444544)
    m.wall(x,y+1.787,.077,w-.12,.456,0x515f66,Skin.glass,1,1)
    m.box(x,y-.107,.104,w+.204,.104,.256,trim)
    m.detail(()=>{
      m.box(x,y,.073,.052,1.694,.061,0x49484a)
      for(const s of sides)m.box(x+s*(w-.023)/2,y,.107,.063,h,.16,0xafa594)
      m.box(x,y+h-.094,.106,w,.094,.158,shadow)
      if(i===0)line(10,w-.126,u=>m.wall(x+u,y,.202,.022,h-.07,0x2b2c2e))
    })
    if(gable&&i){
      const Q=y-1.607
      m.wall(x,Q,.029,w,1.506,0xe1d2bd,Skin.render)
      m.detail(()=>{
        for(const s of sides){
          m.box(x+s*(w/2-.171),Q+.231,.068,.073,1.026,.092,trim)
          m.box(x,Q+.716+s*.482,.068,w-.329,.065,.092,trim)
        }
        m.box(x,Q,.075,w+.113,.067,.136,base)
      })
    }
  }
  if(lower){
    m.wall(x,-1.865,.028,w-.097,2.077,0x3f4344,Skin.glass,2,2)
    m.box(x,-1.906,.152,w+.147,.106,.299,base)
  }
}

function compressor(m:Model,x:number,i:number){
  m.detail(()=>{
    const y=deck5+.207+i*pitch5
    m.box(x,y,.288,1.015,.701,.589,0xe3dfd9,Skin.compressor)
    for(const s of sides)m.box(x+s*.336,y-.076,.322,.066,.089,.627,shadow)
    m.beam([x+.38,y+.412,.27],[x+1.317,y+.395,.036],.041,0x8a8681,5)
  })
}

function downpipe(m:Model,x:number,h:number){
  m.detail(()=>{
    m.column(x,-3.814,.143,.075,h+2.745,0xbeb2a0,6)
    m.beam([x,h-1.073,.143],[x,h,.981],.078,0xb5a997,6)
    for(let i=0;i<4;i++)m.column(x,1.023+3.417*i,.143,.109,.061,shadow,7)
  })
}

function arm(m:Model,sign:number){
  m.at(sign*wing5,0,middle,0,()=>shell(m,2*half5,depth,ridge5))
  for(const s of sides)m.at(sign*wing5,0,s>0?west5:east5,s>0?0:Math.PI,()=>{
    for(const side of sides)windowRow(m,side*1.854,1.813,true)
    downpipe(m,-half5+.18,ridge5)
  })
  // Outside face looks onto the open stair landing. Two groups of
  // tall windows stop short of the central gallery.
  m.at(sign*(wing5+half5),0,0,sign*Math.PI/2,()=>{
    for(const s of sides){
      const count=s>0?5:7
      for(let i=0;i<count;i++){
        const z=s*(3.859+i*2.799)
        windowRow(m,-sign*z,1.429,false,sign<0||s<0)
      }
      downpipe(m,-sign*s*8.061,ridge5)
      compressor(m,-sign*s*2.541,1)
      compressor(m,-sign*s*11.08,1)
    }
    compressor(m,-sign*14.862,2)
    for(let i=1;i<=2;i++)m.wall(0,deck5+i*pitch5,.028,2.497,2.922,glass,Skin.glass,2,3)
    if(sign<0)m.wall(.522,deck5,.033,2.498,2.931,glass,Skin.glass,2,3)
  })
  m.at(sign*link5,0,0,-sign*Math.PI/2,()=>{
    for(const s of sides){
      for(let i=0;i<(s===1?2:4);i++)
        windowRow(m,s*sign*(10.856+2.776*i),1.412)
    }
  })
}

export function songFive(m:Model){
  m.at(song5.x,song5.level,song5.z,song5.yaw,()=>{
    shell(m,2*link5,2*span5,ridge5-.462)
    for(const s of sides){
      arm(m,s)
      m.at(0,0,s*span5,s>0?0:Math.PI,()=>{
        line(13,35.71,(x,i)=>{
          if(i===6&&s>0){
            for(let j=1;j<=2;j++)m.wall(x,deck5+.642+j*pitch5,.033,1.78,2.574,glass,Skin.glass,2,3)
          }else windowRow(m,x,1.543)
          if(i===3||i===9)downpipe(m,x+1.447,ridge5-.489)
          if(i%4===1)compressor(m,x,1)
        })
      })
    }
    teachingRoof(m)
    songGalleries(m)
  })
}
