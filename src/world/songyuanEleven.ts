import { Model, Skin } from './mesh.ts'
import { song11 } from './songyuanRows.ts'
import { railing } from './details.ts'
import { turns } from './songyuanParts.ts'
import { end, deck, corner, westCorner, edgeAt, far, front, pavement, rear, stairCount, stairDepth, stairL, stairR, stairRise,
  stairWidth, stepEnd, tower } from './westLabsPlan.ts'

const wall=0xcecbc0,cap=0xe0dcd1,border=0x9f9b90,shadow=0x5c6260,frame=0xe7e7df
const H=11.731,canopy=deck+stairRise*stairCount+2.938

function opening(m:Model,x:number,y:number,width:number,h:number,panes:number){
  m.box(x,y-.046,.019,width+.12,h+.097,.098,shadow)
  m.wall(x,y,.083,width,h,0x3b5357,Skin.casement,panes,1)
  m.box(x,y-.132,.079,width+.197,.153,.303,border,Skin.washed)
  m.detail(()=>{
    for(let i=0;i<=panes;i++)
      m.box(x+width*(i/panes-.5),y,.102,.056,h,.078,frame,Skin.metal)
    for(const v of [y,y+h*.764,y+h])
      m.box(x,v-.021,.102,width+.059,.047,.084,frame,Skin.metal)
  })
}

// The eastern projection interrupts two rows of long classroom windows
// on the uphill side. The lowest row faces the parking lane only.
function classrooms(m:Model,l:number,r:number,count:number,downhill=false){
  const w=r-l,span=w/count
  m.box((l+r)/2,downhill?-.24:deck-.533,.021,w,downhill?.94:1.152,.147,0x98958c,Skin.terrazzo)
  for(let j=downhill?0:1;j<3;j++){
    const y=j*deck
    for(let i=0;i<count;i++){
      const u=l+span*(i+.5)
      opening(m,u,y+.924,span*.706,2.279,3)
    }
    m.box((l+r)/2,y+3.463,.049,w,.181,.136,cap,Skin.render)
  }
  for(const x of [l+.25,r-.25]){
    m.beam([x,H,.201],[x,downhill?.22:deck+.228,.201],.071,0x808986,7)
  }
}

function stairBay(m:Model){
  m.at(tower,0,far,0,()=>{
    const t=deck+stairCount*stairRise,w=stairR-stairL
    m.box(0,deck-.181,.021,w,.855,.118,0x88877c,Skin.washed)
    for(const s of turns){
      opening(m,s*4.217,deck+1.072,1.084,1.956,2)
      opening(m,s*4.217,2*deck+.967,1.084,2.136,2)
      m.box(s*2.448,t,.413,.471,canopy-t,.801,border,Skin.terrazzo)
      m.box(s*2.448,t,.411,.638,.391,.946,0x807f77,Skin.granite)
    }
    m.box(0,t,.124,4.411,canopy-t,.291,shadow)
    m.wall(0,t,.304,4.042,2.547,0x3c4d4b,Skin.curtain,4,1)
    for(let i=-2;i<=2;i++)m.box(.996*i,t,.331,.072,2.556,.099,0x535957)
    m.box(0,canopy,.795,5.849,.212,1.781,cap,Skin.washed)
    m.box(0,canopy+.198,1.656,5.95,.148,.229,border,Skin.terrazzo)
    for(const x of [-1.879,0,1.879])opening(m,x,canopy+.951,1.124,2.458,2)
  })
  for(const s of turns)m.at(s>0?stairR:stairL,0,(far+front)/2,s*Math.PI/2,()=>{
    for(const x of [-1.81,1.81]){
      opening(m,x,deck+1.054,1.246,2.068,2)
      opening(m,x,2*deck+1.054,1.246,2.068,2)
    }
  })
  m.platform(tower,deck,(far+stepEnd)/2,2*stairWidth,stairCount*stairRise,stepEnd-far,
    border,Skin.granite,0xbab4a8,Skin.paving)
  for(let i=0;i<stairCount-1;i++){
    m.platform(tower,deck,stepEnd+stairDepth*(i+.5),2*stairWidth,(stairCount-i-1)*stairRise,stairDepth,
      border,Skin.granite,0xc6c1b7,Skin.granite)
  }
}

function terrace(m:Model){
  // The south wall projects between two chamfers. The east apron
  // follows the road, the west stops short of the stepped roof next door.
  const t=edgeAt(end),u=edgeAt(-end),d=deck-.651
  m.platform((corner+westCorner)/2,.651,(front+pavement)/2,corner-westCorner,d,pavement-front,
    border,Skin.washed,0xbcb5a8,Skin.paving)
  m.quad([corner,deck,pavement],[end,deck,t],[end,deck,front],[corner,deck,front],
    0xbcb5a8,Skin.paving,end-corner,pavement-front)
  m.quad([corner,.651,pavement],[end,.651,t],[end,deck,t],[corner,deck,pavement],
    border,Skin.washed,end-corner,d)
  m.quad([end,.651,t],[end,.651,front],[end,deck,front],[end,deck,t],border,Skin.washed,t-front,d)
  m.quad([-end,deck,u],[westCorner,deck,pavement],[westCorner,deck,front],[-end,deck,front],
    0xbcb5a8,Skin.paving,end+westCorner,pavement-front)
  m.quad([-end,.651,u],[westCorner,.651,pavement],[westCorner,deck,pavement],[-end,deck,u],
    border,Skin.washed,end+westCorner,d)
  m.quad([-end,.651,front],[-end,.651,u],[-end,deck,u],[-end,deck,front],border,Skin.washed,u-front,d)
  for(const x of [-end,end])railing(m,[x,deck,front],[x,deck,Math.min(edgeAt(x)-.203,front+5.287)],.936,1.783,shadow)
}

function flatRoof(m:Model){
  const z=(front+rear)/2,d=front-rear,w=stairR-stairL,v=(far+front)/2
  m.box(0,H-.284,z,2*end+.619,.302,d+.646,cap,Skin.terrazzo)
  m.box(tower,H-.294,v,w+.657,.305,far-front+.626,cap,Skin.terrazzo)
  m.box(0,H+.018,z,2*end,.049,d,0xa29886,Skin.membrane)
  m.box(tower,H+.012,v,w,.051,far-front+.014,0xa49884,Skin.membrane)
  m.box(0,H+.062,rear,2*end,.331,.196,border,Skin.washed)
  for(const [l,r,f] of [[-end,stairL,front],[stairR,end,front],[stairL,stairR,far]])
    m.box((l+r)/2,H+.06,f,r-l,.337,.194,border,Skin.washed)
  for(const s of turns){
    m.box(end*s,H+.066,z,.199,.336,d,border,Skin.washed)
    m.box(s>0?stairR:stairL,H+.062,v,.194,.345,far-front,border,Skin.washed)
  }
  for(let i=-4;i<=4;i++)m.box(i*5.892,H+.064,z,.067,.072,d-.153,0x8b8476)
  for(const x of [-16.941,-10.456,6.928,20.093]){
    m.column(x,H+.067,-5.964,.144,.427,0x88847c,8)
    m.column(x,H+.494,-5.964,.244,.115,border,8,.193)
  }
}

export function songEleven(m:Model){
  m.at(song11.x,song11.level,song11.z,song11.yaw,()=>{
    m.box(0,-1.344,(front+rear)/2,end*2,H+1.344,front-rear,wall,Skin.render)
    m.box(tower,.121,(front+far)/2,stairR-stairL,H-.121,far-front,wall,Skin.render)
    m.platform(0,-1.371,rear-1.3175,2*end,1.371,2.635,border,Skin.washed,0xaca79a,Skin.paving)
    terrace(m)
    for(const s of turns){
      const v=s*end
      m.at(v,0,(front+rear)/2,s*Math.PI/2,()=>{
        for(const y of [deck,2*deck])for(const x of [-2.468,2.468])
          opening(m,x,y+.969,1.488,2.187,2)
      })
    }
    m.at(0,0,front,0,()=>{
      classrooms(m,-end,stairL,7)
      classrooms(m,stairR,end,4)
    })
    m.at(0,0,rear,Math.PI,()=>classrooms(m,-end,end,14,true))
    stairBay(m)
    flatRoof(m)
  })
}
