import { school, sjc } from './peisongInk.ts'
import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { doors } from './collegeSites.ts'
import { corner, plaza, highStair, lowerPlaza, peisong } from './peisongPlan.ts'
import { line, sides } from './details.ts'
import { pave } from './pavement.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'

const {half,n,topRun,bottomRun,tread,foot,landing,x,stone}=highStair
const mid=plaza-n*tread,base=lowerPlaza-.27,iron=0x717782,railing=0xabb3be

// The engraved face is pitched like a lectern. All four lines and the
// little circular seal at the left sit in the same tilted plane.
function tablet(m:Model){
  const d=topRun*.8,h=8*tread,k=Math.hypot(d,h),a=plaza+.201
  const front=landing+d,bottom=a-h
  const basalt=0x59616d
  const p=(u:number,t:number,offset=0):V3=>[x+u,bottom+(h*t+d*offset)/k,front+(h*offset-d*t)/k]
  m.quad(p(-stone,0),p(stone,0),p(stone,k),p(-stone,k),basalt,Skin.granite,stone*2,k,.92)
  m.wall(x,mid,front,2*stone,bottom-mid,0x312f32,Skin.granite)
  m.wall(x,plaza,landing,2*stone,a-plaza,basalt,Skin.granite)
  for(const s of sides){
    const u=x+stone*s
    m.quad([u,mid,front],[u,mid,landing],p(s*stone,k),p(s*stone,0),0x37383c,Skin.granite,d,h)
  }
  const axes:[V3,V3]=[[1,0,0],[0,h/k,-d/k]]
  const inscription=(i:number,u:number,t:number,w:number,size:number,words:string)=>
    m.label(...p(u,t,.019),w,size,words,'#e2e0db','transparent',axes,school(i,words))
  inscription(0,0,k*.838,2.118,.545,'武汉大学')
  inscription(1,0,k*.596,4.371,.637,'新闻与传播学院')
  inscription(2,.198,k*.314,3.602,.394,'SCHOOL OF JOURNALISM')
  inscription(3,.198,k*.18,2.856,.365,'& COMMUNICATION')
  m.label(...p(-1.868,k*.273,.019),.634,.637,'SJC','#dddfda','transparent',axes,sjc)
  m.detail(()=>{
    const joint=(a:V3,b:V3)=>m.beam(a,b,.009,0x2b292a,4)
    joint(p(0,0,.004),p(0,k,.004))
    m.wall(x,bottom-.052,front+.007,stone*2,.049,0x434245)
    for(const u of [-1.524,0,1.521])m.wall(x+u,mid,front+.011,.012,bottom-mid,0x171619)
    for(const t of [.263,.573,.809])joint(p(-stone,t*k,.004),p(stone,t*k,.004))
  })
}

function stairs(m:Model){
  const run=foot-bottomRun-landing-topRun
  m.box(x,base,foot-bottomRun-run*.5,2*half,mid-base,run+.012,0xc6bdad,Skin.paving)
  for(const [start,z,depth] of [[plaza,landing,topRun],[mid,foot-bottomRun,bottomRun]]){
    for(let i=0;i<n;i++){
      const y=start-i*tread,d=depth/n,v=z+d*i
      m.box(x,base,v+d*.5,2*half,y-base,d+.007,0xbfb5a8,Skin.granite,.823,true)
      m.box(x,y-.042,v+d-.014,half*2,.044,.075,0xddd4c7,Skin.granite)
      m.detail(()=>{
        for(const dz of [.021,.041,.06]){
          const a=v+d-dz
          m.slab(x,y+.003,a,half*2,.009,0x797266)
        }
        line(15,2*half*.883,u=>{
          m.wall(x+u,y-tread,v+d+.008,.014,.124,0x756d63)
          m.wall(x+u,y-.041,v+d+.025,.012,.044,0x928a80)
          m.slab(x+u,y+.004,v+d*.5,.012,d+.026,0x8e8578)
        })
      })
    }
  }
  for(const s of sides){
    const u=x+s*(half-.134)
    for(const [y,v,b,f,num] of [[plaza,landing,mid,landing+topRun,4],
      [mid,landing+topRun,mid,foot-bottomRun,2],[mid,foot-bottomRun,lowerPlaza,foot,4]]){
      const at=(t:number,h:number):V3=>[u,y+(b-y)*t+h,v+(f-v)*t]
      m.beam(at(0,.963),at(1,.963),.047,railing)
      for(const h of [.274,.748])m.beam(at(0,h),at(1,h),.027,railing)
      for(let i=0;i<num;i++)m.beam(at(i/num,-.095),at(i/num,1.025),.039,iron)
      m.detail(()=>{
        for(let i=0;i<num*7;i++)m.beam(at(i/num/7,.258),at(i/num/7,.754),.013,iron,4)
      })
    }
    m.column(u,lowerPlaza,foot,.049,1.031,iron)
  }
  tablet(m)
}

function retaining(m:Model,outline:V2[]){
  const y=plaza+.116
  m.polygon(outline,y,0x668051,Skin.lawn)
  for(let i=0;i<outline.length;i++){
    const [u,b]=outline[i],[a,f]=outline[(i+1)%outline.length],w=Math.hypot(a-u,b-f)
    m.at((u+a)*.5,0,(b+f)*.5,Math.atan2(b-f,a-u),()=>{
      m.box(0,-4.573,0,w+.021,y+4.573,.214,0x9d9584,Skin.ashlar,.636,true)
      m.box(0,y,.012,w+.053,.116,.281,0xc6bdab,Skin.granite)
    })
  }
}

function notices(m:Model){
  for(const s of sides)m.at(x+s*(half+2.384),plaza+.116,33.561,-s*Math.PI/2,()=>{
    const brass=0xb29a6d,edge=0x887251
    line(4,8.625,u=>{
      m.box(u,.067,-.035,.139,2.259,.185,brass,Skin.metal)
      m.column(u,-.119,-.031,.051,2.593,brass,8)
      m.box(u,2.328,.286,.116,.092,1.386,edge)
    })
    // Three framed cases and a shallow bowed canopy over the row.
    line(3,5.75,(u,i)=>{
      m.box(u,.639,.054,2.765,1.354,.136,edge,Skin.metal)
      m.wall(u,.683,.127,2.674,1.252,i===1?0x5f847f:0x668c90,Skin.glass,2,1,.835)
      m.box(u,.387,-.04,2.849,.068,.086,edge)
      m.detail(()=>{
        line(4,1.943,(a,j)=>{
          const x=u+a
          m.wall(x,.887,.138,.516,.831,(i+j)%3?0x849d99:0x9eaaa1)
          m.wall(x,1.493,.145,.347,.118,j%2?0x6e868a:0x577776)
          m.wall(x,1.102,.146,.337,.026,0x62837e)
          m.wall(x,1.024,.146,.403,.022,0x71908b)
        })
        m.wall(u,.679,.14,.042,1.266,edge)
      })
    })
    const arch=(x:number,i:number):V3=>[x,2.478-.017*(i-3)**2,-.364+i*.239]
    for(let i=0;i<6;i++){
      m.quad(arch(-4.602,i+1),arch(4.602,i+1),arch(4.602,i),arch(-4.602,i),0xc1b596,Skin.membrane,9.204,.239)
      m.detail(()=>line(10,9.177,u=>m.beam(arch(u,i),arch(u,i+1),.023,edge,4)))
    }
    for(const i of [0,6])m.beam(arch(-4.629,i),arch(4.629,i),.046,brass,6)
  })
}

export function peisongSteps(m:Model,r:Relief,surface:WalkingSurface){
  const f=doors.journalism.site
  pave(m,r,[f.world(-7.66,48.451),f.world(11.2,48.451),f.world(11.3,57.43),f.world(-7.54,57.43)],
    .051,0x898782,Skin.road)
  m.at(f.x,f.base,f.z,f.yaw,()=>{
    const l=x-half,b=x+half
    retaining(m,[...corner,[l,peisong.z],[-14.383,peisong.z],[-14.383,30.22],[-30.277,30.22]])
    retaining(m,[[b,foot],[39.033,48.287],[39.003,29.85],[15.62,29.85],[15.62,peisong.z],[b,peisong.z]])
    m.box(x,base,(landing+peisong.z)/2,half*2,plaza-base,landing-peisong.z,0xcec3b2,Skin.paving)
    stairs(m)
    notices(m)
    for(const s of sides){
      m.box(x+s*(half-.089),plaza-.04,31.559,.178,.182,14.67,0xb8af98,Skin.granite)
      for(let i=0;i<11;i++){
        const u=x+s*(8.677+i*1.473)
        if(s===-1&&i>5)continue
        const z=32.72+(s>0?i%3*4.72:i%2*2.46)
        m.ellipsoid(u,.431,z,1.26,.711,1.215,i%3?0x627740:0x768343,7,4,false,Skin.foliage)
      }
      for(let j=-4;j<=4;j++)surface.obstacle(...f.world(x+s*(half+2.384),33.561+j),.556)
    }
  })
}
