import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { memorial } from './hanDepei.ts'
import { type V2 } from './math.ts'
import { doors } from './collegeSites.ts'
import { han } from './fengyuanPlan.ts'
import { matchingSteps } from './fengyuanSteps.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import { bicycle } from './grounds.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

function light(m:Model){
  m.column(0,0,0,.11,.317,0x90948c)
  m.column(0,.296,0,.058,3.61,0xd9d3c3,7,.044)
  m.column(0,3.77,0,.159,.188,0xf9efd5,10,.235)
  m.column(0,3.945,0,.448,.171,0xe6e2d3,14,.102)
}

export function fengyuanCourt(m:Model,r:Relief,surface:WalkingSurface,law:boolean){
  const d=law?doors.lawschool:doors.languages
  const rect=(l:number,n:number,u:number,f:number):V2[]=>[
    d.world(l,n),d.world(u,n),d.world(u,f),d.world(l,f)]
  const at=(x:number,z:number,yaw:number,draw:()=>void)=>{
    const p=d.world(x,z)
    m.at(p[0],r.meshHeight(...p)+.067,p[1],d.yaw+yaw,draw)
  }
  const path=(l:number,n:number,u:number,f:number,col:number,h=.064)=>{
    pave(m,r,rect(l,n,u,f),h,col,Skin.paving)
  }
  const obstacle=(u:number,v:number,radius:number)=>surface.obstacle(...d.world(u,v),radius)
  const bike=(u:number,v:number,yaw:number,i:number)=>{
    m.detail(()=>at(u,v,yaw,()=>bicycle(m,[0x287c89,0x90a2a5,0xdeb34d,0x27547c][i%4],i%3>0)))
    obstacle(u,v,.521)
  }
  m.at(d.x,d.base,d.z,d.yaw,()=>matchingSteps(m,law))
  if(law){
    path(-24.331,-.201,25.744,15.891,0xbab6ae)
    path(-60.12,15.88,63.662,22.853,0xafaead)
    path(-14.331,6.631,16.44,22.869,0xb9b6b1,.073)
    at(han.x,han.z,han.yaw,()=>{
      memorial(m)
      for(const s of sides){
        const x=.846*s
        for(const v of [1.302,2.714])m.column(x,-.123,v,.032,.737,0x928f87)
        for(const h of [.324,.599])m.beam([x,h,1.277],[x,h,2.749],.026,0xb1aea6,7)
      }
    })
    for(const s of sides)for(let v=1.355;v<2.827;v+=.246){
      obstacle(...han.world(.846*s,v),.088)
    }
    for(const s of sides){
      const b=s>0?16.93:15.854
      const beds=s<0?[[b,b+1.04,8.021,15.536],[b+4.297,b+7.616,8.021,15.536]]:
        [[16.101,20.781,8.013,9.453],[16.412,20.781,12.337,15.634],[20.78,24.526,8.01,15.634]]
      for(const [l,f,n,v2] of beds){
        const v=s===1?l:-f
        planting(m,r,rect(v,n,v+f-l,v2),s>0?.546:.704,0x526635)
        for(let x=v+.288;x<v+f-l;x+=.584)for(let z=n+.311;z<v2;z+=.591)obstacle(x,z,.537)
      }
      for(const z of [8.475,18.71]){
        at(s*16.17,z,0,()=>light(m))
        obstacle(s*16.17,z,.207)
      }
      // A line of low spherical bollards separates the bikes from the forecourt.
      line(8,9.634,x=>{
        const u=x+7.779*s
        at(u,15.26,0,()=>{
          m.column(0,-.063,0,.218,.212,0x979692,8,.183)
          m.ellipsoid(0,.314,0,.236,.222,.236,0xb2aea9,8,5)
        })
        obstacle(u,15.26,.39)
      })
      for(let i=0;i<5;i++){
        bike((8.25+i*.91)*s,17.051+.297*Math.sin(i),.208*s+.084*(i%2),i)
        bike((5.487+i*.84)*s,25.965+.113*Math.sin(i),-.438*s,i+1)
      }
    }
  }else{
    path(-24.794,-.191,29.409,23.044,0xc3bcae)
    path(-57.033,22.847,30.361,34.24,0xbdb8b0,.056)
    for(const s of sides){
      const x=s>0?9.686:-23.818,w=s>0?18.417:14.41
      const q=s>0?5.438:-9.913
      planting(m,r,rect(q,11.642,q+4.327,21.668),.796,s>0?0x5e772c:0x6b792d)
      for(let u=q+.391;u<q+4.35;u+=.829)for(let v=12.14;v<21.712;v+=.901)obstacle(u,v,.626)
      planting(m,r,rect(x,7.274,x+w,21.716),.392,s>0?0x747f41:0x65803a)
      planting(m,r,rect(x,20.338,x+w,21.737),.726,s>0?0x713d36:0x4b5a31)
      for(let u=x+.85;u<x+w;u+=1.723)for(let v=8.134;v<22;v+=1.701)obstacle(u,v,1.169)
      at(8.355*s,22.863,0,()=>light(m))
      obstacle(8.355*s,22.863,.215)
      for(let i=0;i<6;i++)bike(s*(8.38+i*.927),30.99+.197*Math.sin(i),Math.PI-.322*s,i)
    }
    for(let i=0;i<4;i++)bike(-5.649-i*.91,8.546+.334*Math.sin(i),.589,i)
  }
  m.detail(()=>{
    const w=law?14.2:8.825,f=law?22.938:34.238
    for(const x of [-w,w])path(x-.082,7.317,x+.081,f,0x938f86,.086)
    for(let z=8.63;z<f;z+=3.913)path(-w,z,w,z+.102,0xa09f98,.082)
  })
}
