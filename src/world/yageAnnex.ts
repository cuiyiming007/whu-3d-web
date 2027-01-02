import { type Model, Skin } from './mesh.ts'
import { facade, line, sides, turns } from './details.ts'
import { agAnnex as site } from './heritageSites.ts'
import { tileBand } from './campusEaves.ts'
import { sash } from './yageEntry.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'

const ash=0xb3ab98,wall=0xded6c6,lip=0xccc4af,stone=0x9f9684,eave=7.867
const tiles=0x676462,cap=0xd4cbb6

function hip(m:Model){
  const w=22.952,d=18.78,a=12.173,b=8.613,h=2.312
  m.box(0,-.42,0,w-.334,.264,d-.284,ash,Skin.washed)
  m.box(0,-.173,0,w,.174,d,lip,Skin.granite)
  tileBand(m,w,d,a,b,h,tiles)
  // The four light lines seen from above are joined all the way around.
  // The central surface is lower than these ridges.
  m.at(0,h,0,0,()=>tileBand(m,a,b,5.124,1.748,-1.451,0x858076))
  m.box(0,h-1.543,0,5.163,.103,1.768,0x5c5b57,Skin.membrane)
  turns.forEach((yaw,i)=>m.at(0,0,0,yaw,()=>{
    const width=i%2?b:a,depth=i%2?a:b
    m.box(0,h-.064,depth/2,width+.28,.179,.294,cap,Skin.washed)
    m.box(0,h-.031,depth/2,width+.307,.067,.357,stone)
    m.beam([i%2?d/2:w/2,0,i%2?w/2:d/2],[width/2,h,depth/2],.136,cap,6)
  }))
  m.detail(()=>{
    for(const [x,z] of [[1.884,-1.825],[-3.474,1.137]]){
      m.box(x,.673,z,.568,.879,.592,ash,Skin.washed)
      m.box(x,1.527,z,.643,.294,.691,0x494944,Skin.louver)
      m.box(x,1.813,z,.756,.096,.81,stone)
    }
  })
}

// The small western office occupies its own flat-roofed volume. Its two
// narrow courts open out on opposite sides of the connecting passage.
function west(m:Model){
  const x=-17.723,z=.4455,w=10.122,d=15.843,t=6.749
  m.box(x,-.832,z,w,t+.832,d,0xd3cdbe,Skin.render,.738,true)
  m.box(x,-.85,z,w+.073,1.529,d+.074,ash,Skin.washed)
  m.box(x,t-.095,z,w+.54,.204,d+.512,lip)
  m.box(x,t+.096,z,w+.44,.127,d+.396,0x888176,Skin.membrane)
  m.box(x-1.371,t+.217,z-3.928,5.108,1.244,5.88,wall,Skin.render)
  m.box(x-1.371,t+1.447,z-3.928,5.439,.192,6.217,stone,Skin.membrane)
  m.at(x,0,z,0,()=>facade(m,w,d,(_,i)=>{
    line(i%2?5:3,i%2?12.231:6.154,(u,j)=>{
      if(i===1&&j===2)return
      for(const y of [1.342,4.391])sash(m,u,y,0,1.654,1.769)
    })
    if(i===0)m.box(0,3.416,.466,w+.296,.18,1.32,lip)
  }))
  m.box(-11.67,-.311,.551,2.116,3.857,3.152,wall,Skin.render)
  m.box(-11.67,3.542,.551,2.115,.176,3.62,ash)
}

function entrance(m:Model){
  m.box(0,-.377,9.177,4.492,.711,1.462,ash,Skin.washed)
  for(let i=0;i<2;i++)m.box(0,-.285,10.475-i*.378,4.454,.464+i*.155,.378,lip,Skin.paving)
  m.box(0,.334,8.511,2.737,2.586,.111,0x474443)
  m.wall(0,.39,8.585,2.562,2.417,0x4b5758,Skin.glass,4,1)
  for(const s of sides){
    m.box(s*2.042,.334,9.735,.348,2.874,.377,wall,Skin.washed)
    m.box(s*2.042,.31,9.735,.409,.349,.432,stone)
    m.box(s*.109,1.15,8.634,.024,.623,.042,lip,Skin.metal)
    m.box(s*.66,.387,8.6,.064,2.421,.067,0x434340)
  }
  m.box(0,3.184,9.184,5.735,.289,1.729,ash,Skin.washed)
  m.box(0,3.435,9.184,5.884,.113,1.807,lip,Skin.granite)
}

export function agricultureAnnex(m:Model,r:Relief){
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    west(m)
    m.box(0,-.91,0,21.308,8.441,16.956,wall,Skin.render,.772,true)
    m.box(0,-.926,0,21.401,1.977,17.07,ash,Skin.granite,.738,true)
    facade(m,21.308,16.956,(width,i)=>{
      line(i%2?6:7,width-3.268,(u,j)=>{
        if(!((i===0&&j===3)||(i===3&&(j===2||j===3))))sash(m,u,1.295,0,1.618,1.943)
        sash(m,u,4.891,0,1.613,1.934)
      })
      for(const s of sides){
        m.detail(()=>{
          const u=s*(width/2-.442)
          m.column(u,.232,.164,.069,6.887,0x928e84,7)
          m.beam([u,7.119,.164],[u,7.494,.568],.069,0x8d8c85)
        })
      }
      m.wall(0,3.854,.018,width,.118,lip)
      m.box(0,7.185,.064,width+.32,.126,.241,ash,Skin.granite)
    })
    m.at(0,eave,0,0,()=>hip(m))
    entrance(m)
  })
  for(const [l,rgt,n,s] of [[-1.979,1.979,10.664,23.831],[-6.314,-1.979,10.677,13.276],
      [1.979,6.314,10.677,13.276],[10.662,12.574,-8.374,13.284],[6.314,10.662,10.677,13.276]]){
    pave(m,r,site.region([l,rgt,n,s]),.031,0xbeb7a7,Skin.paving)
  }
}
