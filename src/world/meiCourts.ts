import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import type { CampusData } from './terrain.ts'
import { COURTS, low, high, bottom, side, ex, ez, enclosure, meiCourts, boundaries, lanes } from './meiCourtsPlan.ts'
import { ballCourt } from './courts.ts'
import { sides } from './details.ts'

const stone=0xa38b78, coping=0xc3b8a5, green=0x367565

function rail(m:Model,length:number){
  const count=Math.ceil(length/3.12)
  for(let i=0;i<=count;i++)m.column(length*(i/count-.5),.084,0,.059,3.671,green,7)
  for(const y of [.211,1.137,3.675])m.box(0,y,0,length,.058,.071,green)
  m.detail(()=>{
    const n=Math.round(length/.18)
    for(let i=1;i<n;i++)m.wall(length*(i/n-.5),.232,0,.016,3.45,green)
    for(let j=1;j<18;j++)m.wall(0,.236+.19*j,.004,length,.013,green)
  })
}

function access(m:Model){
  for(const [i,{l,r,n,s,n2,s2,y,y2}] of lanes.entries()){
    const a:V3=[l,y,n],b:V3=[l,y,s],c:V3=[r,y2,s2],d:V3=[r,y2,n2]
    m.quad(a,b,c,d,0xb6ad9b,Skin.road, s-n,Math.hypot(r-l,n2-n))
    function edge(p:V3,q:V3,curb=true){
      const w=Math.hypot(p[0]-q[0],p[2]-q[2])
      function raise([x,h,z]:V3,t:number):V3{return [x,h+t,z]}
      const t=curb?-.302:0
      m.quad(raise(p,-6.8),raise(q,-6.8),raise(q,t),raise(p,t),stone,Skin.rubble,w,6.8+t,.767)
      if(!curb)return
      m.quad(raise(p,-.303),raise(q,-.303),q,p,coping,Skin.granite,w,.303)
      m.beam(p,q,.118,coping,5)
      if(i===3)return
      const at=(s:number,t:number):V3=>[p[0]+s*(q[0]-p[0]),p[1]+s*(q[1]-p[1])+t,p[2]+s*(q[2]-p[2])]
      for(const y of [.458,.934])m.beam(at(0,y),at(1,y),.033,green,5)
      const count=Math.ceil(w/2.31)
      for(let j=0;j<=count;j++)m.beam(at(j/count,0),at(j/count,.961),.044,green,5)
    }
    edge(d,a,i!==1)
    edge(b,c)
    if(i===0)edge(a,b,false)
    if(i===1){
      edge(a,[l,y,14.601])
      edge([r,y2,14.945],d,false)
      edge(c,[r,y2,19.149],false)
    }
    if(i===3)edge(c,d,false)
  }
}

function upper(m:Model){
  m.at(enclosure.x,high,enclosure.z,enclosure.yaw,()=>{
    // The enclosure follows the mapped iron fence (1443338271). A cut
    // through either end leads to the path, with no bottom rail in the way.
    m.box(0,-6.31,0,2*ex,6.374,2*ez,stone,Skin.rubble,.713,true)
    m.box(0,-.206,0,2*ex+.13,.298,2*ez+.13,coping,Skin.granite,.84)
    m.slab(0,.105,0,2*ex,2*ez,0x457461,Skin.court)
    boundaries((l,r,n,s)=>m.at((l+r)/2,0,(n+s)/2,r-l>s-n?0:Math.PI/2,
      ()=>rail(m,Math.max(r-l,s-n))))
  })
}

/** Low stone edge, central strip drain and cross aisles are visible in
 * both aerial and court-level views looking towards the row of trees. */
function lower(m:Model){
  m.at(0,low,0,0,()=>{
    m.polygon(bottom,.1,0xb86254,Skin.court)
    m.polygon(side,.098,0x65826a,Skin.court)
    m.slab(4.782,.113,-9.907,12.684,3.163,0xb3b8a2,Skin.court)
    m.slab(-20.335,.121,-.83,.284,65.62,0x947667,Skin.ashlar)
    m.slab(-2.081,.119,-.823,.312,65.41,0xb29882,Skin.ashlar)
    m.slab(-38.256,.118,-.82,.223,65.74,0x8c8373,Skin.ashlar)
    m.detail(()=>{
      for(const x of [-20.335,-2.081])for(let j=0;j<233;j++)m.slab(x,.142,j*.279-33.092,.168,.052,0x544e42)
    })
    m.at(-20.014,0,32.564,.0066,()=>{
      m.box(0,-.23,0,36.388,1.269,.523,stone,Skin.rubble,.76)
      m.box(0,1.036,0,36.483,.14,.571,coping,Skin.granite)
    })
    for(const s of sides){
      m.box(-20.497+s*8.742,-.072,-33.93,15.722,.564,.458,stone,Skin.rubble)
      m.box(-20.497+s*8.742,.49,-33.93,15.81,.104,.503,coping,Skin.granite)
    }
    m.box(11.835,-.26,-9.013,.464,1.412,50.77,stone,Skin.rubble,.693)
    m.box(11.835,1.148,-9.013,.53,.129,50.83,coping,Skin.granite)
    // Locker bank at the southeast end of the lower court.
    m.at(2.088,.095,22.755,Math.PI,()=>{
      m.box(0,0,0,3.423,2.098,.663,0x748881,Skin.metal)
      m.box(0,2.083,0,3.534,.082,.813,0xaab2a4,Skin.metal)
      m.detail(()=>{
        for(let i=0;i<9;i++)for(let j=0;j<4;j++){
          const x=(i-4)*.372
          m.box(x,.102+j*.482,.337,.352,.468,.035,0xd8d6c6,Skin.metal)
          m.wall(x+.114,.323+j*.482,.356,.043,.072,0x475753)
        }
      })
    })
  })
}

export function meiyuanCourts(m:Model,data:CampusData) {
  m.at(COURTS.x,0,COURTS.z,COURTS.yaw,()=>{
    lower(m)
    upper(m)
    access(m)
    for(const {x,z,basket,across,base} of meiCourts(data)){
      m.at(x,base,z,across?Math.PI/2:0,()=>ballCourt(m,basket,true))
    }
  })
}
