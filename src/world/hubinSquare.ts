import { Model, Skin } from './mesh.ts'
import { type V2, type V3, lerp, random, shade } from './math.ts'
import { doors } from './collegeSites.ts'
import { pave } from './pavement.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'
import { line } from './details.ts'
import { music, ground, podium, flight, step, stepZ, landing, foot, leftEdges, rightEdges, limits,
  rise, seatZ, hallSteps, hallStep, hallFlight, mid,
  towerL, towerR, front, classrooms, terraces, stepsAtLake, slope, annex, lightSlot, rearExit } from './hubinPlan.ts'

const stone=0xc2bfba,edge=0xe4e0d5,chrome=0x7c827d
const steps=2*flight

function handrail(m:Model,x:number,z:number,y:number,b:number,h:number,fine=false){
  const p=(t:number,dy:number):V3=>[x,lerp(y,h,t)+dy,lerp(z,b,t)]
  for(const a of [.063,1.026])m.beam(p(0,a),p(1,a),.03,chrome,6)
  const n=Math.ceil((b-z)/(fine?.131:1.88))
  for(let j=0;j<=n;j++)m.beam(p(j/n,0),p(j/n,1.039),fine?.014:.035,chrome,5)
}

function stair(m:Model,l:number,r:number,z:number,d:number,n=steps,start=podium){
  for(let i=0;i<n;i++){
    const y=start-i*step,a=z+d*i/n,b=z+d*(i+1)/n
    m.box((l+r)/2,-.035,(a+b)/2,r-l,y+.035,b-a+.003,stone,Skin.granite,.68)
    m.box((l+r)/2,y-.033,b-.028,r-l,.032,.088,edge)
  }
}

type Insert=[left:number,right:number,garden?:boolean]
// Facing the doors from the plaza. Two to three different inserts share a
// single course in the snow view. Leave bare stone between the timber runs.
const leftSeats:Insert[][]=[
  [[-15.97,-14.736],[-14.61,-10.405,true],[-8.731,-4.711]],
  [[-16.08,-13.503],[-13.316,-10.434,true]],
  [[-15.969,-13.681,true],[-10.309,-7.891],[-6.886,-4.111]],
  [[-15.968,-12.91,true],[-8.681,-6.924]],
  [[-12.161,-9.571],[-7.118,-5.244]],
  [[-15.991,-13.731,true],[-8.911,-7.141]],
  [[-15.942,-13.047,true],[-12.637,-10.714]],
  [[-13.812,-13.149],[-10.011,-7.269]],
]
const rightSeats:Insert[][]=[
  [[11.255,12.744,true]],[[8.745,10.482],[11.212,12.744]],
  [[9.099,10.769],[11.053,12.744,true]],[[8.794,10.494],[11.791,12.744,true]],
  [[11.45,12.744]],[[8.892,10.669],[11.477,12.744,true]],
  [[12.173,12.744,true]],[[10.467,11.636]],
]

function seat(m:Model,l:number,r:number,a:number,b:number,y:number,inserts:Insert[]){
  m.box((l+r)/2,-.121,(a+b)/2,r-l,y+.121,b-a+.003,0xc9c6be,Skin.ashlar)
  for(const [x0,x1,garden] of inserts){
    const w=x1-x0,x=(x0+x1)/2
    m.box(x,y-.305,b-.063,w,.326,.178,0xad5828,Skin.decking,.91)
    if(!garden)m.box(x,y-.016,(a+b)/2,w,.043,b-a-.058,0xb5703e,Skin.decking)
    else{
      m.box(x,y-.018,(a+b)/2,w-.104,.182,b-a-.154,0x708236,Skin.foliage)
      m.detail(()=>line(Math.ceil(w/.259),w-.297,u=>
        m.ellipsoid(x+u,y+.159,(a+b)/2,.199,.138,.226,0x859841,6,4,true,Skin.foliage)))
    }
    m.detail(()=>line(Math.ceil(w/.099),w-.071,u=>m.wall(x+u,y-.29,b+.031,.013,.311,0x75361d)))
  }
}

function frontSteps(m:Model){
  const [l,r]=limits
  m.box((l+r)/2,-.076,landing*.5,r-l,podium+.076,landing,stone,Skin.paving)
  for(let j=0;j<leftEdges.length;j++){
    const y=podium-j*rise/leftEdges.length,a=seatZ(j),b=seatZ(j+1)
    const left=leftEdges[j],right=rightEdges[j]
    seat(m,l,left,a,b,y,leftSeats[j])
    seat(m,right,r,a,b,y,rightSeats[j])
    // A seat can end halfway along a tread. Clip each stone along the
    // seat joint rather than shifting the risers or covering the path.
    for(let i=0;i<hallSteps;i++){
      const from=Math.max(a,stepZ(i)),to=Math.min(b,stepZ(i+1))
      if(from>=to-.001)continue
      const h=podium-i*hallStep,w=right-left,x=(left+right)/2
      m.box(x,-.035,(from+to)/2,w,h+.035,to-from+.002,stone,Skin.granite,.774)
      if(to===stepZ(i+1)){
        m.box(x,h-.041,to-.026,w,.042,.078,edge,Skin.granite)
        m.detail(()=>{
          m.wall(x,h-.072,to+.009,w,.037,0x777770)
          line(Math.floor(w/.942),w-1.038,t=>m.wall(x+t,h-.147,to+.008,.012,.11,0x727673))
        })
      }
    }
  }
  for(const x of [l+.079,r-.079]){
    handrail(m,x,0,podium,landing,podium,true)
    const z=stepZ(hallFlight),h=podium-rise/2
    handrail(m,x,landing,podium,z,h,true)
    handrail(m,x,z,h,z+mid,h,true)
    handrail(m,x,z+mid,h,foot,ground,true)
  }
  const a=towerR,b=23.182,w=b-a,d=foot-front
  stair(m,a+1.328,b,front,d)
  for(let i=0;i<flight;i++){
    const y=podium-2*i*step
    seat(m,a,a+1.328,front+d*i/flight,front+d*(i+1)/flight,y,[[a+.058,a+1.273,i%3!==1]])
  }
  for(const x of [a+.031,a+w-.035])handrail(m,x,front,podium,foot,ground,true)
  // Recess at the bottom of the inscribed wall, between two flights.
  m.slab((towerL+towerR)*.5,.101,(foot+front)*.5,towerR-towerL,foot-front,0x827e73,Skin.paving)
}

function studySteps(m:Model){
  for(const [l,r,b,f] of terraces)
    m.box((l+r)/2,-.064,(b+f)/2,r-l,podium+.064,f-b,stone,Skin.paving)
  const s=stepsAtLake
  stair(m,s.left,s.right,s.z,s.depth)
  for(const x of [s.left+.071,s.right-.069])
    handrail(m,x,s.z,podium,s.z+s.depth,ground,true)
  m.at(0,0,slope.top,Math.PI,()=>{
    stair(m,-slope.right,-slope.left,0,slope.top-slope.bottom)
    for(const x of [-slope.right+.072,-slope.left-.076])
      handrail(m,x,0,podium,slope.top-slope.bottom,ground,true)
  })
  const exit=rearExit
  m.at(exit.x,0,exit.z,Math.PI,()=>{
    const w=exit.w/2,p=exit.landing,d=exit.run
    m.box(0,-.121,p/2,2*w,podium+.121,p,stone,Skin.granite)
    stair(m,-w,w,p,d)
    for(const x of [-w+.079,w-.079]){
      handrail(m,x,0,podium,p,podium,true)
      handrail(m,x,p,podium,p+d,ground)
    }
  })
  const slot=lightSlot
  m.box((slot.l+slot.r)/2,.019,(slot.b+slot.f)/2,slot.r-slot.l,.303,slot.f-slot.b,0x555946,Skin.foliage)
  m.at(slot.l,0,slot.f+.021,Math.PI/2,()=>handrail(m,0,0,podium,slot.r-slot.l,podium,true))
  for(const x of [slot.l,slot.r])handrail(m,x,slot.b,podium,slot.f,podium,true)
  // Return the rail along the stepped edges of the upper court. Leave
  // both stair openings clear all the way to the first sloping handrail.
  for(const [x,z,b] of [[s.right-.069,16.189,10.072],[10.072,19.881,20.677],[20.677,23.352,22.365],
    [slope.right-.072,-22.081,classrooms.l],[-17.53,16.189,s.left+.071],[-11.69,-22.081,slope.left+.076]]){
    m.at(x,0,z,Math.PI/2,()=>handrail(m,0,0,podium,b-x,podium,true))
  }
  handrail(m,10.072,16.189,podium,19.881,podium,true)
  handrail(m,20.677,19.881,podium,23.352,podium,true)
  m.at(annex.r,0,-21.633,Math.PI/2,()=>{
    const w=6.786,level=podium-2*step
    m.box(0,-.11,1.071,2*w,level+.11,2.143,stone,Skin.paving)
    stair(m,-w,w,2.143,3.486,14,level)
    for(const x of [-w+.1,w-.1])handrail(m,x,2.143,level,5.629,ground,true)
  })
}

export function hubinSquare(m:Model,r:Relief,surface:WalkingSurface){
  const site=doors.socialresearch.site,rand=random(1369415053)
  const patch=(l:number,a:number,x:number,b:number,color:number)=>{
    const points:V2[]=[[l,a],[x,a],[x,b],[l,b]]
    pave(m,r,points.map(p=>site.world(...p)),.063,color,Skin.paving)
  }
  patch(-71.119,17.292,8.414,25.462,0xafa998)
  patch(-4.161,20.547,24.267,28.992,0xb4ae9c)
  patch(21.011,23.038,74.115,35.184,0xc6bda9)
  patch(68.138,-29.768,96.434,30.447,0xb4aea4)
  // The northern drive sits on a gentle crossfall. Let its surface and
  // the white edges around the short lawn strips follow the terrain.
  const lane=(l:number,z:number,u:number,b:number,dy:number,col:number,skin:number)=>
    pave(m,r,([[l,z],[u,z],[u,b],[l,b]] as V2[]).map(p=>site.world(...p)),dy,col,skin)
  lane(11,-39.211,78.12,-28.7,.056,0x878783,Skin.paving)
  lane(13.276,-38.962,76.183,-34.765,.076,0x6b6a64,Skin.granite)
  for(const [x,count,space] of [[15.416,7,5.113],[59.3,2,4.654]]){
    for(let i=0;i<count;i++){
      const l=x+i*space,r=l+space
      lane(l,-34.419,r,-29.603,.084,0xd2cdbc,Skin.paving)
      lane(l+.134,-34.265,r-.141,-29.775,.109,0x768046,Skin.lawn)
      lane(l+space/2-.05,-34.304,l+space/2+.05,-29.676,.126,0xe4dbc6,Skin.paving)
    }
  }
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    studySteps(m)
    // Low planters in front of the lakeside colonnade. Keep the route
    // running along the gallery clear behind the stakes and open at both ends.
    for(const [x,z] of [[27.067,33.217],[40.361,33.496],[52.873,33.768],[63.121,33.335]]){
      m.box(x,.064,z,5.568,.343,2.343,0xb8b1a3,Skin.ashlar)
      m.box(x,.401,z,5.384,.224,2.153,0x66703a,Skin.foliage)
      for(const u of [-2,-1,0,1,2])for(const s of [-.49,.49]){
        m.ellipsoid(x+u,.641,z+s,.719,.34+rand()*.331,.604,rand()<.6?0x697533:0x596633,7,4,true,Skin.foliage)
        surface.obstacle(...site.world(x+u,z+s),.642)
      }
      m.column(x,.419,z,.137,3.521,0x66503b,6,.097)
      for(let i=0;i<5;i++){
        const a=2.399*i,u=x+.896*Math.sin(a),v=z+.941*Math.cos(a)
        const h=3.563+rand()*2.316
        m.beam([x,2.616,z],[u,h,v],.082,0x624f40,5,.039)
        m.ellipsoid(u,h,v,.786,.681,.826,i%2?0x8c9b54:0x5f7842,8,5,false,Skin.foliage)
        if(i<3)m.beam([u,.561,v],[x,1.975,z],.032,0xa08c68,5)
      }
    }
    m.at(music.x,0,music.z,music.yaw,()=>{
      frontSteps(m)
      // Staggered dark and light stone strips beneath the main staircase.
      const tints=[0x575658,0x6b6866,0x797571,0xb3aca5,0xdfdad1]
      const rows=36,d=.534
      for(let i=0;i<rows;i++) {
        const v=foot+d*i,x=-19+rand()*1.062
        for(let j=0;j<28;j++){
          const col=tints[Math.floor(rand()*tints.length)]
          m.slab(x+j*1.378,.086,v+d*.5,1.382,d+.001,shade(col,rand()*.076+.958))
        }
      }
    })
  })
}
