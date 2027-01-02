import { Model, Skin } from './mesh.ts'
import { type Context } from './collegeParts.ts'
import { oldFront } from './physicsWest.ts'
import { addition } from './physicsAddition.ts'
import { line, sides } from './details.ts'
import { newFront } from './physicsNew.ts'
import { entry, expansion, labWing } from './physicsPlan.ts'
import { condenser, officeWindow } from './campusFittings.ts'
import { doors } from './collegeSites.ts'

const frame=0x373f42,stone=0xe0dbce,porcelain=0xeae6db
const chalk=0xe5dfcf
const newHeight=21.602

function laboratory(m:Model,l:number,r:number,n:number,s:number,h:number,old:boolean) {
  const w=r-l,d=s-n,x=(l+r)/2,z=(n+s)/2
  const front=s===entry.v,back=n===-42.876
  const returnWing=old&&!back,levels=returnWing?6:5
  const tint=old?0xd2caba:0xeee8de
  m.box(x,-1.546,z-(front?.39:0),w,h+.531,d-(front?.828:0),tint,old?Skin.panel:Skin.slip,.829)
  for(let k=0;k<4;k++){
    if(front&&k===0||k===3&&l<=-50||k===2&&s===38.989&&w<25||k===1&&back||k===2&&s===entry.v)continue
    const width=k%2?d:w,depth=k%2?w:d
    m.at(x,0,z,Math.PI/2*k,()=>m.at(0,0,depth/2,0,()=>{
      const pitch=(h-1.122)/levels
      const cols=Math.max(1,Math.round((width-1.37)/(k%2===1?3.744:3.39)))
      const sep=(width-1.272)/cols
      m.wall(0,-.785,.034,width,h-.114,tint,old?Skin.panel:Skin.slip)
      for(let j=0;j<levels;j++){
        const y=.201+pitch*j,floor=j===0
        m.wall(0,y+.127,.04,width-1.327,.793,old?0xbfae96:0xafa999,Skin.slip)
        m.box(0,y+pitch-.241,.063,width+.018,.163,.149,tint)
        line(cols,sep*(cols-1),(u,i)=>{
          const w=sep*(returnWing?.778:.664)
          m.at(u,0,.052,0,()=>{
            m.wall(0,y+.211,.021,w,.631,old?0xae9c84:0x988e82,Skin.slip)
            officeWindow(m,0,y+.879,w,pitch-1.272,(j===levels-1&&old)?3:2,old?0x536367:0x445766,frame,.729)
            if((i+j*7+k*2)%5===1&&!(front&&floor))condenser(m,-(w+.793)*.5,y+.351,1)
            if(!old)m.detail(()=>{
              m.wall(0,y+1.261,.155,w,.048,0x2b3b3f)
              m.wall(0,y+1.861,.165,w,.061,0x242c32)
              if(floor)line(7,w,u=>m.wall(u,y+1.265,.164,.037,pitch-1.689,0x535449))
            })
          })
        })
      }
      if(!front&&cols%2===0)m.wall(0,0,.066,.453,h-.61,old?0xafa698:0xe4dfd4,Skin.slip)
      for(const s of sides)m.box(s*(width/2-.317),0,.065,.66,h-.329,.19,tint,Skin.slip)
      m.box(0,h-.918,.307,width+.924,.673,.79,old?0x548078:tint,Skin.panel)
      if(returnWing){
        m.detail(()=>{
          for(const a of [.367,.649,.929])m.box(0,h+a,.482,width+.967,.046,.052,frame)
          line(Math.ceil(width/2),width+.953,u=>m.box(u,h-.021,.482,.052,1.027,.056,frame))
        })
        if(!k)line(cols,sep*(cols-1),x=>{
          m.box(x-sep/2,.198,.176,.326,h-1.046,.381,stone,Skin.panel)
          m.wall(x,.096,.481,1.367,.486,0x4e4a46,Skin.louver)
        })
      }
    }))
  }
  m.box(x,h-1.224,z,w+.377,.99,d+.433,tint,Skin.panel)
  m.box(x,h-.382,z,w+1.647,.384,d+1.652,old?0x577c79:porcelain,Skin.slip)
  m.slab(x,h+.012,z,w+.37,d+.364,old?0xc1c2b6:0xa4a198,Skin.paving)
}

function rear(m:Model) {
  const {width:w,front,landing,glass:v,rise}=doors.physics
  const y=.087+rise
  m.at(entry.u,0,entry.v,0,()=>{
    m.box(0,-.233,(landing+v)/2,w,.233+y,landing-v+.11,0xc7baab,Skin.granite)
    m.box(0,-.148,(landing+front)/2,w+.061,.235,front-landing,0xbbb5aa,Skin.granite)
    m.box(0,-.442,v-.183,5.18,4.125,.364,0x5f5750)
    m.wall(0,y+.032,v+.019,3.293,2.968,0x26363b,Skin.curtain,4,1)
    m.box(0,2.571,v+.027,3.367,.107,.15,frame)
    line(5,3.278,u=>m.box(u,y+.024,v+.043,.069,2.986,.124,frame))
    for(const s of sides){
      m.box(s*.111,1.004,v+.159,.046,.747,.054,0xb6aa98)
      m.box(s*1.991,.023,-.289,.687,3.872,.831,porcelain,Skin.slip)
    }
    m.box(0,3.198,-.249,3.359,.739,.741,stone,Skin.slip)
    m.box(0,3.838,1.297,6.943,.399,2.738,0xebe6da,Skin.slip)
    m.box(0,4.211,1.268,7.064,.139,2.862,0xb4afa5)
    m.box(0,4.329,1.261,7.104,.074,2.882,porcelain)
    m.box(0,3.783,1.224,.531,.061,.572,0xe8e5e0)
  })
}

function eastCampus(m:Model) {
  laboratory(m,expansion.r,61.426,23.013,entry.v,newHeight,false)
  laboratory(m,42.287,61.406,-2.22,23.034,newHeight-.024,false)
  laboratory(m,2.114,54.715,-17.319,-2.172,newHeight-.207,false)
  m.box(33.228,newHeight-.141,-9.722,40.74,.216,13.176,0x777570,Skin.paving)
  m.box(7.424,newHeight-.102,-12.204,4.379,1.573,4.319,chalk,Skin.slip)
  m.box(7.424,newHeight+1.411,-12.204,4.682,.242,4.576,0xc9c6b4)
  m.box(51.562,newHeight-.11,16.926,9.74,2.625,8.935,stone,Skin.slip)
  m.box(51.562,newHeight+2.482,16.926,10.398,.287,9.433,porcelain)
  m.wall(51.565,newHeight+.327,21.409,6.67,1.815,0x67757a,Skin.curtain,6,2)
  for(let i=0;i<8;i++){
    const v=24.003+i*2.369
    m.box(52.231,newHeight+.037,v,17.194,.291,1.083,0x7b786e,Skin.grille)
    m.quad([43.741,newHeight+.16,v+.981],[60.652,newHeight+.16,v+.981],
      [60.652,newHeight+.88,v-.85],[43.741,newHeight+.88,v-.85],0x404c54,Skin.metal,14,2)
  }
  newFront(m,newHeight)
  rear(m)
}

function westCampus(m:Model) {
  oldFront(m)
  m.at(labWing.r+.018,.141,-2.238,Math.PI/2,()=>{
    for(let j=0;j<5;j++)line(13,45.544,x=>{
      m.wall(x,.972+3.969*j+2.317,.016,2.206,2.397,0x526471,Skin.curtain,2,2)
      m.wall(x,.211+3.969*j+2.317,.031,2.206,.645,0xaea396,Skin.slip)
    })
  })
  laboratory(m,-51.064,-11.074,-42.876,-26.984,20.562,true)
  laboratory(m,-53.962,expansion.l,22.509,38.989,20.733,true)
  // Return towards the garden, and the smaller hall by the covered passage.
  m.box(-11.858,-.381,16.982,21.813,12.753,12.226,stone,Skin.panel)
  m.box(-11.858,12.202,16.982,22.079,.623,12.672,0x64837b)
  for(let i=0;i<3;i++)
    m.at(-11.972,.34+i*3.88,10.81,Math.PI,()=>officeWindow(m,0,.613,19.09,2.433,14))
  for(const [x,z,w,d,h] of [[-9.41,-20.031,17.58,15.373,6.988],[-5.91,-27.537,10.678,9.16,7.393]]){
    m.box(x,-.48,z,w,h+.37,d,0xe5dcc8,Skin.slip)
    m.box(x,h-.183,z,w+.317,.43,d+.313,0x79918d)
    m.slab(x,h+.254,z,w-.061,d-.09,0xb5b5a6,Skin.paving)
    for(let i=0;i<2;i++){
      m.at(x,h*i*.47,z+d/2,0,()=>officeWindow(m,0,.951,w-1.734,1.996,10))
      m.at(x+w/2,h*i*.47,z,Math.PI/2,()=>officeWindow(m,0,.941,d-1.516,1.953,8))
    }
  }
  m.box(-12.487,20.729,29.78,18.577,2.383,6.331,0xe9e2d2,Skin.panel)
  m.box(-12.487,23.079,29.78,18.681,.194,6.478,0xc7c0af)
  line(4,14.389,u=>m.wall(u-12.487,21.098,32.962,2.155,1.671,0x616e71,Skin.louver))
}

export function physics({m}:Context) {
  westCampus(m)
  eastCampus(m)
  addition(m)
}
