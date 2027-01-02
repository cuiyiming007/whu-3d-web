import { Model, Skin } from './mesh.ts'
import { Frame, inside, distToSegment, type V2, type V3 } from './math.ts'
import { planting, strip, surfaceArea } from './planting.ts'
import { Road } from './streets.ts'
import type { Relief } from './terrain.ts'

export const courtyard=new Frame(-1000.4128,88.8278,.26396372)
export const courtyardId='1494450079'
const rotary:V2=[15.078,25.822]
// Between retail walls the hard surface reaches both shop thresholds.
const apron:V2[][]=[
  [[23.206,6.556],[19.649,3.606],[30.047,-12.536],[-27.133,-44.884],[-53.946,-45.184],[-53.978,-57.489],[-25.004,-46.144],[39.206,-12.978],[30.838,2.452]],
  [[23.752,8.351],[36.741,-14.11],[59.51,-1.38],[80.052,14.723],[73.832,22.954],[55.394,3.635],[42.512,-6.06],[30.121,15.578],[25.032,16.17]],
]
const lanes:[number,V2[]][]=[
  [7.862,[[38.46,-13.452],[30.355,.644],[20.35,18.842]]],
  [6.088,[[7.8,22.451],[-20.7,3.925],[-30.1,-2.111],[-64.239,-20.756],[-83.161,-48.235]]],
  [5.642,[[-24.7,21.1],[-22.142,15.171],[-21.987,9.782],[-24.785,1.951]]],
  [6.116,[[21.706,30.307],[38.976,49.782],[56.827,72.187],[68.1,80.476],[93.315,80.226],[99.598,75.961],[99.429,44.721],[94.797,33.422],[81.684,19.728]]],
  [6.093,[[9.822,32.021],[-21.806,55.826],[-43.495,70.481],[-49.156,72.351],[-55.195,71.89],[-59.94,68.375],[-65.16,59.813],[-66.3,37.088],[-68.92,28.356],[-83.367,17.993],[-100.251,-8.566],[-111.076,-12.151]]],
  [3.396,[[-46.745,-24.576],[-48.806,-12.336]]],
  [3.304,[[-98.13,-14.058],[-98.989,-5.68]]],
  [3.881,[[-66.028,24.094],[-67.084,34.03]]],
  [3.886,[[-32.65,54.644],[-30.486,61.52]]],
  [3.74,[[-.566,6.949],[-1.175,16.56]]],
  [4.156,[[46.992,33.886],[45.599,43.9],[36.9,47.652]]],
  [3.691,[[74.437,59.583],[67.951,59.736],[66.759,79.649]]],
  [3.115,[[93.055,54.901],[99.167,54.936]]],
]
const sheds=[
  [-49.7,-5.1,-.456,21.708,5.525],[-35.048,-7.923,-.531,17.741,4.589],
  [105.528,65.197,-1.54,24.93,5.885],[96.35,59.651,-1.555,18.37,3.652],
].map(([x,z,angle,w,d])=>({f:new Frame(...courtyard.world(x,z),angle+courtyard.yaw),w,d}))
export function inDrive(x:number,z:number){
  if(Math.abs(x-courtyard.x)>145||Math.abs(z-courtyard.z)>122)return false
  const [u,v]=courtyard.local(x,z)
  if(Math.hypot(u-rotary[0],v-rotary[1])<12.143)return true
  if(apron.some(p=>inside(p,u,v)))return true
  for(const [width,path] of lanes){
    for(let i=1;i<path.length;i++)
      if(distToSegment(u,v,path[i-1],path[i])<width/2+.71)return true
  }
  for(const {f,w,d}of sheds){
    const [a,b]=f.local(x,z)
    if(Math.abs(a)<w/2+1.4&&Math.abs(b)<d/2+1.54)return true
  }
  return false
}

export function starCourt(m:Model,r:Relief){
  const pt=(p:V2)=>courtyard.world(...p)
  for(const [j,[w,points]] of lanes.entries()){
    const path=new Road('',points.map(pt),w,false),h=j<5?.049+.006*j:.087
    strip(m,r,path,-w/2,w/2,h,j<5?0xa9a499:0xc5bbab,j<5?Skin.road:Skin.paving)
  }
  for(const polygon of apron)surfaceArea(m,r,polygon.map(pt),.042,0xbcafa1,Skin.paving)
  const ring=(radius:number)=>Array.from({length:24},(_,i)=>{
    const a=Math.PI*i/12
    return pt([rotary[0]+radius*Math.cos(a),rotary[1]+radius*Math.sin(a)])
  })
  const loop=ring(7.841)
  const road=new Road('',[...loop,loop[0]],6.943,false)
  road.normal[0]=[-courtyard.c,courtyard.s]
  road.normal[loop.length]=road.normal[0]
  strip(m,r,road,-3.471,3.471,.079,0xb6ada0,Skin.paving)
  planting(m,r,ring(4.532),.818,0x608349,0xd4cbbc)
  const f=new Frame(...courtyard.world(28.727,3.322),courtyard.yaw-.501)
  m.at(f.x,r.meshHeight(f.x,f.z),f.z,f.yaw,()=>{
    for(const t of [-1,1]){
      m.box(t*4.652,-.552,0,1.166,4.131,1.821,0x948577,Skin.granite)
      m.box(t*4.652,3.467,0,1.31,.254,2.013,0x514d46,Skin.panel)
      m.box(t*4.652,.376,-.919,.871,2.83,.067,0xb6afa2,Skin.ashlar)
      m.box(t*3.774,-.33,.87,.356,1.413,.318,0x535b59,Skin.metal)
    }
    m.box(-2.944,.753,.748,1.74,.171,.166,0xdabc71,Skin.metal)
  })
  for(const {f,w,d} of sheds){
    const y=Math.max(...[-1,1].map(t=>r.meshHeight(...f.world(t*w/2,0))))+2.296
    m.at(f.x,y,f.z,f.yaw,()=>{
      const at=(x:number,j:number):V3=>[x,.596*Math.sin(j*Math.PI/6),d*(j/6-.5)]
      for(let i=0;i<6;i++)
        m.quad(at(-w/2,i+1),at(w/2,i+1),at(w/2,i),at(-w/2,i),0x5885ae,Skin.sheet,w,d/6)
      for(let j=0;j<=5;j++)for(const t of [-1,1])
        m.box((w-.466)*(j/5-.5),-4.074,t*d*.449,.098,4.233,.098,0x6a797b,Skin.metal)
    })
  }
}
