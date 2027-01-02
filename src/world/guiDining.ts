import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { pave } from './pavement.ts'
import { type Relief } from './terrain.ts'
import { lerp, smooth, type V2, type V3 } from './math.ts'
import { dining, diningBase, upperBase, front, east, side, restaurant, planters, sideFloor,
  highPaving, lowPaving, diningTrees, treeLine, curb } from './diningPlan.ts'
import { restaurantEntrance } from './diningFront.ts'
import { diningUpper } from './diningUpper.ts'

const wall=0xe3c89b,base=0x8c8072,metal=0xc6c8c1,window=0x40504d
const left=-32.69,right=12.36,back=-30.33,end=32.713,last=20.62
const mid=(side+left)/2
// The high wall has its crown over the sign, not at the centre of the
// barrel. At the vent stack the parapet drops to a second, lower curve.
function crown(x:number) {
  const t=(x-restaurant)/(x<restaurant?restaurant-left:side-restaurant)
  return 13.036-(x<restaurant?1.528:2.437)*t*t+.327*t*t*(1-t*t)
}
function lower(x:number){
  return 9.313-1.903*smooth(side,side+10.254,x)
}

function curvedFront(m:Model) {
  const p=(u:number,y:number,v=front):V3=>[u,y,v]
  for(const [l,r,profile,n] of [[left,side,crown,32],[side,right,lower,21]] as const){
    const z=front-.551
    for(let j=0;j<n;j++){
      const a=lerp(l,r,j/n),b=lerp(l,r,(j+1)/n)
      const h=profile(a),k=profile(b)
      m.quad(p(a,7.121),p(b,7.121),p(b,k),p(a,h),wall,Skin.washed,b-a,1)
      m.quad(p(a,h),p(b,k),p(b,k,z),p(a,h,z),0xc8bda1)
      m.quad(p(b,7.136,z),p(a,7.136,z),p(a,h,z),p(b,k,z),0xd5c4a6,Skin.render,b-a,(h+k)/2-7.136)
      m.detail(()=>m.beam(p(a,h),p(b,k),.036,0x948168,5))
    }
    for(const y of [3.902,6.332,8.762,11.192]){
      let start:number=l
      for(let i=1;i<=130;i++){
        const x=lerp(l,r,i/130)
        if(profile(x)>y+.087&&i!==130)continue
        const w=x-start-(i===130?0:(r-l)/130)
        if(w>.12)m.wall(start+w/2,y,front+.009,w,.024,0xab9276)
        start=x
      }
    }
  }
  for(const [u,h] of [[left,crown(left)],[side,crown(side)],[right,lower(right)]]){
    const y=u===side?8.944:.246
    m.box(u,y,front-.27,.058,h-y,.543,wall,Skin.render)
  }
  // Set the barrel back behind the counters. On the lane only the
  // low, straight roof edge should show above the porch.
  const ends=east+9.473,z=(front+ends)/2,width=side-left
  for(let j=0;j<22;j++){
    const a=j/11-1,b=(j+1)/11-1
    const x=mid+a*width/2,v=mid+b*width/2
    const h=11.552-2.099*a*a,k=11.552-2.099*b*b
    const f=front-.388,t=ends
    m.quad([x,h,f],[v,k,f],[v,k,t],[x,h,t],0x787a6c,Skin.metal,3.2,4)
    m.quad([v,9.194,t],[x,9.194,t],[x,h,t],[v,k,t],0xe3d2af,Skin.render,v-x,1.731)
    if(j===0||j===21)m.box(j===0?x:v,9.295,z,.152,.129,front-ends+.115,0x898775)
    if(j%6===0)m.box(x,Math.min(h,k)-.006,z,.152,.088,front-ends-.5,0x6c7067)
  }
  // The high south corner of the barrel ends beside the mechanical deck.
  m.box(side-.06,7.488,z,.216,1.961,front-ends-.831,wall,Skin.render)
  m.box(-5.878,9.04,.108,5.908,.271,16.322,0x53759c,Skin.metal)
  for(const x of [-7.918,-3.931])for(const v of [-7.441,0,7.471])m.column(x,8.027,v,.069,1.087,base,6)
}

function sash(m:Model,x:number,y:number,z:number,w:number,h:number,panes=3,door=false) {
  m.wall(x,y,z+.016,w,h,door?metal:base)
  m.wall(x,y+.067,z+.041,w-.148,h-.122,window,Skin.glass,panes,1,.731)
  m.detail(()=>{
    for(let j=1;j<panes;j++)m.wall(x+w*(j/panes-.5),y,z+.063,.051,h,metal)
    m.wall(x,y+h*.782,z+.069,w,.033,metal)
    for(const s of sides){
      if(door)m.box(x+s*.107,y+.713,z+.173,.033,.794,.057,metal)
      else m.wall(x+s*(w*.5-.187),y+.078,z+.084,.218,h-.16,0x86666c)
    }
  })
}

function services(m:Model){
  // The upper lane terminates at the service door in the south return.
  m.at(side,0,0,-Math.PI/2,()=>{
    sash(m,-27.33,upperBase-diningBase+.08,0,2.425,2.923,2,true)
    sash(m,-21.729,sideFloor(side),0,1.696,2.141,2,true)
    for(const u of [-24.489,-29.212])m.wall(u,4.294,.022,1.281,1.732,0x827f72,Skin.louver)
    m.box(-27.33,5.431,.421,3.175,.187,1.241,metal)
  })
  m.at(left,0,0,-Math.PI/2,()=>{
    sash(m,-10.92,1.16,0,2.493,3.313,2,true)
    for(let i=0;i<12;i++){
      const u=-18.719+i*3.972
      if(i!==2)sash(m,u,2.053,0,2.317,1.961)
      if(i<6)sash(m,u,6.228,0,2.356,1.861)
      else m.wall(u,6.616,.025,1.331,1.247,0xaeac93,Skin.louver)
    }
  })
  m.at(0,0,back,Math.PI,()=>line(9,36.475,u=>{
    sash(m,u-12.143,5.138,0,2.467,1.811)
    m.wall(u-12.143,7.288,.028,2.313,1.368,0x938d76,Skin.louver)
  }))
  m.at(end,0,0,Math.PI/2,()=>line(12,46.41,(u,i)=>{
    sash(m,u+4.844,5.357,0,2.464,2.128)
    if(i<4)sash(m,u+4.844,3.112,0,2.198,1.778)
  }))
  line(4,14.638,u=>sash(m,22.542+u,2.062,last,3.187,3.091))
  for(const [x,z,w,d,h] of [[-1.291,-20.387,12.536,16.925,3.148],[12.264,-22.491,12.557,11.759,2.864],
    [26.319,-4.674,10.548,17.8,1.936],[4.681,3.066,8.809,9.014,2.221],[3.639,20.122,4.416,4.219,1.216]]){
    m.box(x,8.722,z,w,h,d,0xc9b99b,Skin.render,.721)
    m.box(x,8.722+h,z,w+.333,.176,d+.442,0x989280,Skin.granite)
    line(Math.max(2,Math.floor(w/2.811)),w-2.115,u=>m.wall(x+u,8.956,z+d/2+.019,1.146,h*.663,0x827f6b,Skin.louver))
  }
  m.at(side-.093,8.417,front-1.27,0,()=>{
    m.box(0,0,0,1.243,2.863,1.16,0xc4c3b8,Skin.panel)
    m.wall(0,2.224,.59,1.046,.478,0x6f766f,Skin.louver)
    m.box(0,2.837,0,1.524,.104,1.441,0x5c615f)
    m.box(.537,1.255,-.81,.849,2.49,.855,0xa2acae,Skin.sheet)
    m.column(.537,3.71,-.81,.426,.291,0x69726f,12,.436,Skin.louver)
    m.column(.537,3.976,-.81,.797,.129,0x858c85,20,.711)
  })
  for(const [x,z,k] of [[14,-4,1.427],[22,11,1.843],[5,9,1.725]]){
    m.box(x,7.834,z,.987,k,1.176,0xd5d5cb,Skin.panel)
    m.column(x,7.834+k,z,.606,.481,0x959891,12,.606,Skin.louver)
    m.column(x,8.301+k,z,.846,.181,metal,18,.777)
  }
  for(const [x,z,n] of [[8.927,-9,4],[11.075,11,3],[14.944,11,3],[22.288,-24.121,2]]){
    line(n,(n-1)*2.163,u=>{
      m.box(x,8.853,z+u,2.489,1.041,1.732,0xcbcbbf,Skin.louver)
      m.column(x,9.89,z+u,.616,.169,0x6b7572,10)
    })
  }
}

export function guiDining(m:Model,r:Relief){
  const paved=(p:V2[],h:number)=>pave(m,r,p.map(v=>dining.world(...v)),h,0xd1c8b8,Skin.paving)
  for(const [a,b,v] of [[-35.41,-19,28.23],[-19,13.3,28.23],[13.3,35.63,20.572]]){
    paved([[a,v],[b,v],[b,curb(b)],[a,curb(a)]],lowPaving)
  }
  paved([[-30.07,east],[-30.07,-25.317],[side,-25.317],[side,east]],highPaving)
  const grade=(x:number,v:number)=>r.meshHeight(...dining.world(x,v))-diningBase

  m.at(dining.x,diningBase,dining.z,dining.yaw,()=>{
    const z=(front+east)/2
    m.box((right+left)/2,-.462,z,right-left,7.702,front-east,wall,Skin.render,.819)
    m.box(mid,7.214,z-.299,side-left,1.522,front-east-.598,0xdccdb2,Skin.render)
    m.box(mid,8.736,east+4.724,side-left,.143,9.492,0x96937d,Skin.granite)
    m.box(mid,8.733,z+4.4375,side-left,.671,front-east-10.071,0xdccdb2,Skin.render)
    m.box((side+end)/2,-.441,(last+back)/2,end-side,9.354,last-back,0xddcdb0,Skin.render,.732)
    m.box((side+end)/2,8.852,(last+back)/2,end-side+.164,.141,last-back+.174,0x999583)
    m.box((side+right)/2,6.893,(front+last)/2-.268,right-side,.778,front-last-.421,0x9a9283)
    curvedFront(m)
    for(const [l,r] of [[-32.287,-28.503],[-17.864,-14.037],[-13.012,-10.249],[-8.214,-5.351],
      [-3.965,-.496],[.957,4.642],[5.797,9.007],[9.839,12.153]]){
      const w=r-l,x=(r+l)/2
      m.wall(x,.178,front+.021,w,1.009,0x584f4a,Skin.granite)
      m.wall(x,1.152,front+.042,w,2.745,0x5e7477,Skin.glass,1,1,.812)
      m.box(x,1.118,front+.061,w,.084,.148,0xaba497)
      m.detail(()=>{
        for(const s of sides){
          m.wall(x+s*w*.164,1.171,front+.06,.037,2.713,0xa1adaa)
          line(6,.344,v=>m.wall(x+s*(w*.5-.207)+v,1.19,front+.089,.061,2.689,
            v<0?0x8f686d:0x9e7d7b))
        }
      })
    }
    for(const [x,w] of planters){
      const y=grade(x,front+1.318)+lowPaving
      m.box(x,y-.158,front+.998,w,.504,.937,0x976d52,Skin.brick)
      m.box(x,y+.317,front+.951,w-.087,.311,.922,0x527034,Skin.foliage)
      line(Math.ceil(w/.786),w-.652,(u,j)=>{
        m.ellipsoid(x+u,y+.593,front+1.062,.531,.247+.066*Math.sin(u),.518,j%2?0x4b713a:0x658147,7,4,true,Skin.foliage)
      })
    }
    for(const x of [-28.484,-10.018,-4.655,.143,5.225,9.251]){
      const y=grade(x,front+.487)+lowPaving
      m.box(x,y+.228,front+.364,.877,1.242,.556,metal,Skin.compressor)
      m.detail(()=>{
        for(const s of sides){
          m.box(x+.526*s,y,front+.424,.041,1.711,.829,metal,Skin.grille)
          m.box(x,y+.851+s*.839,front+.424,1.056,.032,.854,metal,Skin.grille)
        }
        m.wall(x,y+.011,front+.872,1.053,1.681,0x9ca297,Skin.grille,5,2)
        line(10,1.04,u=>m.box(x+u,y,front+.901,.021,1.708,.029,0xb9b8a9))
        line(4,1.638,u=>m.box(x,y+.849+u,front+.899,1.048,.034,.035,metal))
      })
    }
    restaurantEntrance(m)
    diningUpper(m)
    services(m)
    for(const u of diningTrees){
      const v=treeLine(u)
      const y=grade(u,v)+lowPaving
      m.at(u,y,v,.338,()=>{
        m.box(0,-.238,0,1.747,.308,1.621,0xb9ae96,Skin.granite)
        m.slab(0,.084,0,1.612,1.486,0x6f7250,Skin.foliage)
      })
    }
  })
}
