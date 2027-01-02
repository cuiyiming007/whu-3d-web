import { Model, Skin } from './mesh.ts'
import { doors } from './collegeSites.ts'
import { yupeng } from './advancedPlan.ts'
import { bicycle } from './grounds.ts'
import { type V2, type V3, random } from './math.ts'
import { sides } from './details.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'

// The round tree pits follow the two sides of the fan-shaped apron.
export const studyTrees:V2[]=[
  [27.33,-87.2],[28,-83.61],[24.57,-81.75],[21.5,-79.71],[18.58,-77.89],[14.9,-75.95],
  [-.19,-78.33],[.683,-81.93],[.44,-85.36],[-1.41,-88.51],[-3.18,-91.91],[-5.91,-94.91],
  [-4.27,-80.63],[-5.92,-83.62],[-6.81,-87.07],[-16.9,-90.58],[-20.42,-90.1],[-23.85,-89.38],
  [17.56,-71.77],[20.93,-73.43],
]
export const cornerTrees:V2[]=[
  [24.58,-75.09],[27.58,-76.58],[30.71,-78.04],[34.16,-78.34],[37.17,-78.09],
  [38.62,-65.98],[38.48,-62.16],[38.43,-59.06],[38.83,-55.61],[38.35,-50.36],
]
const sideGarden:V2[]=[[36.46,-67.51],[36.52,-75.58],[32.18,-76.41],[23.53,-71.78],
  [17.38,-63.68],[17.12,-61.69],[24.62,-66.18]]
const westGarden:V2[]=[[-8.56,-65.93],[-17,-80.74],[-28.09,-77.13],[-28.19,-66.72],[-11.97,-64.81]]
const mountain:V2[]=[[14.13,-90.32],[7.41,-92.29],[4.92,-88.89],
  [7.2,-85.65],[5.86,-79.1],[9.29,-78.55],[15.56,-84.21]]

function reliefTable(m:Model){
  const p:V3=[10.164,1.632,-82.92],q:V3=[10.986,1.227,-88.634]
  const v=mountain.map(([x,z]):V3=>[x,.332,z])
  const colors=[0x73a497,0x628b80,0x83afa3,0x699e92,0x66897c,0x72a090,0x89b3ad]
  for(let i=0;i<v.length;i++){
    const a=v[i],b=v[(i+1)%v.length]
    m.tri(a,b,i<3||i===6?q:p,colors[i])
    m.quad([a[0],.137,a[2]],[b[0],.137,b[2]],b,a,0x837968)
    m.beam([a[0],.111,a[2]],[b[0],.111,b[2]],.054,0xe1b055,4)
  }
  m.tri(v[3],p,q,0x70a396)
  m.tri(v[6],q,p,0x79b1a0)
}

export function studyGarden(m:Model,r:Relief,surface:WalkingSurface) {
  const d=doors.advanced,site=d.site,f=site.world.bind(site)
  const toWorld=(poly:V2[])=>poly.map(p=>f(...p))
  const patch=(l:number,v:number,u:number,s:number,d=.046,col=0xbcb8a9)=>
    pave(m,r,toWorld([[l,v],[u,v],[u,s],[l,s]]),d,col,Skin.paving)
  patch(-37.389,-94.473,41.337,-58.612)
  // The banded paving continues through the screens and the cross
  // passage below the terrace, divided at each line of piers.
  for(const u of [-4.108,3.319,10.622,17.656]){
    for(const s of sides){
      const a=u+s*3.033
      patch(a-.079,-73.147,a+.079,-50.431,.069,0x958f85)
      patch(a-.388,-59.204,a+.388,-51.187,.066,0xada596)
    }
    for(const z of [-68.825,-58.295,-51.206,-46.543])
      patch(u-3.387,z-.168,u+3.391,z+.166,.062,0x9b968b)
  }
  for(const u of [-4.38,.436,4.762,9.129,13.413,17.883,22.07,26.583]){
    patch(u-.789,-48.377,u+.792,-43.224,.064,0xaba498)
    patch(u+.823,-46.872,u+1.211,-43.292,.064,0x8e887d)
  }
  patch(-27.193,-58.619,37.803,-33.356,.052)
  patch(-32.41,-37.04,-5.673,11.036,.037)
  patch(17.298,-34.58,39.185,21.622,.047)
  patch(36.15,-65.438,39.238,-55.749,.067)
  patch(-27.133,21.581,36.885,29.575,.037)
  for(let j=0;j<11;j++){
    const z=-93.095+2.894*j
    patch(-34.774,z,-16.905,z+.197,.064,0x9f9e94)
  }
  // Short runs of dark granite offset by a half bay, echoed upstairs.
  for(let i=-4;i<5;i++){
    const x=i*2.648+9.177
    const n=Math.abs(i)>2?4:5
    for(let j=0;j<n;j++){
      const z=-74.185-3.813*j+((i*7+j)%3)*.734
      const a=x-.299*(z+79)
      pave(m,r,toWorld([[a,z],[a+1.152,z],[a+2.212,z-3.523],[a+1.06,z-3.523]]),
        .064,j%3===0?0x959084:0x70716e,Skin.paving)
    }
  }
  for(const p of [sideGarden,westGarden])planting(m,r,toWorld(p),.56,0x84924e,0xb0a995)
  for(const p of [sideGarden,westGarden,mountain]){
    p.forEach(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/.598)
      for(let j=0;j<n;j++)surface.obstacle(...f(x+(u-x)*j/n,z+(v-z)*j/n),.336)
    })
  }
  m.at(site.x,site.base,site.z,site.yaw,()=>reliefTable(m))
  const rand=random(225)
  for(const [u,v] of [...studyTrees,...cornerTrees]){
    const p=f(u,v)
    m.at(p[0],r.meshHeight(...p),p[1],0,()=>{
      m.column(0,.039,0,.689,.352,0xc4bba4,14)
      m.column(0,.37,0,.734,.123,0xd9d1bb,14)
      m.column(0,.479,0,.555,.019,0x625243,12)
    })
    surface.obstacle(...p,.669)
  }
  for(const [x,z] of [[-4.678,-73.729],[12.337,-75.856],[-18.255,-84.229],[22.031,-83.353]]){
    const p=f(x,z)
    m.at(p[0],r.meshHeight(...p),p[1],site.yaw,()=>{
      m.box(0,0,0,.219,1.971,.22,0x514e46)
      m.box(0,1.961,0,.218,.493,.215,0xebe0b9)
      m.box(0,2.439,0,.238,.046,.249,0x554f48)
    })
    surface.obstacle(...p,.344)
  }
  for(const s of sides){
    for(let i=0;i<8;i++){
      const z=-57.195+1.623*i
      const p=f(-.328+s*1.527,z-6.768)
      m.detail(()=>m.at(p[0],site.base+.062,p[1],site.yaw+rand()*.41,()=>{
        bicycle(m,[0xd6c3a2,0x414f51,0x425873][i%3],i%2===0)
      }))
      surface.obstacle(...p,.596)
    }
  }
  for(const s of sides){
    const rect=(a:number,b:number,l:number,h:number)=>toWorld([yupeng.world(a,l),yupeng.world(b,l),
      yupeng.world(b,h),yupeng.world(a,h)])
    const l=s===1?-.621:-28.516,end=s===1?28.825:-.593
    pave(m,r,rect(l,end,13.908,28.59),.057,0xbebcaf,Skin.paving)
    pave(m,r,rect(l,end,-28.04,-14.415),.053,0xafa99c,Skin.paving)
    planting(m,r,rect(6.792*s,12.421*s,22.55,24.318),.61,0x738f4a)
    planting(m,r,rect(19.762*s,22.331*s,22.376,24.318),.53,0x657b3f)
    planting(m,r,rect(25.137*s,22.907*s,1.178,21.821),.57,0x697f3b)
    planting(m,r,rect(25.137*s,22.907*s,-21.475,-4.271),.57,0x687442)
    for(let j=0;j<6;j++)surface.obstacle(...d.world(s*(7.28+j),2.456),1.242)
  }
}
