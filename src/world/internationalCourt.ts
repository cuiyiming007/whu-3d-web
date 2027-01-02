import { Model, Skin } from './mesh.ts'
import { type V2, random } from './math.ts'
import { doors } from './collegeSites.ts'
import { line } from './details.ts'
import { bicycle } from './grounds.ts'
import { pave } from './pavement.ts'
import { schoolCorner as c, sieDoor } from './internationalPlan.ts'
import type { WalkingSurface } from './walking.ts'
import type { Relief } from './terrain.ts'

const green=0x687737,red=0x843f2c

function standardLamp(m:Model,x:number,z:number){
  const enamel=0xe5dfcf
  m.column(x,.073,z,.133,.341,enamel,8,.077)
  m.column(x,.347,z,.065,3.069,enamel,8,.042)
  m.column(x,3.403,z,.061,.402,0x675f56,9,.287)
  m.column(x,3.789,z,.308,.073,enamel,12,.24)
  m.column(x,3.852,z,.223,.053,0x8e8575,12,.084)
  m.detail(()=>{
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4
      m.beam([x,3.29,z],[x+.259*Math.sin(a),3.807,z+.259*Math.cos(a)],.016,enamel,5)
    }
  })
}

export function sieCourt(m:Model,r:Relief,surface:WalkingSurface){
  const {site}=doors.international,rand=random(57231)
  const w=(x:number,z:number)=>site.world(x,z)
  const stone=(a:number,b:number,l:number,t:number,dy=.062,paint=0xb6b1a4)=>{
    pave(m,r,[w(a,b),w(l,b),w(l,t),w(a,t)],dy,paint,Skin.paving)
  }
  const path=(points:V2[])=>pave(m,r,points.map(([x,z])=>w(x,z)),.067,0x908e83,Skin.road)
  stone(c.x-.05,sieDoor.z,24.773,8.911)
  path([[-10.096,-2.917],[23.916,-2.959],[23.76,8.931],[-10.662,8.939]])
  for(let i=0;i<8;i++){
    const x=sieDoor.x+(i<4?-1:1)*(2.027+(i%4)*2.692)
    stone(x-.042,-2.247,x+.042,2.796,.094,0xf1efe8)
    if(i!==0&&i!==4)stone(x-(i<4?0:2.69),2.72,x+(i<4?2.69:0),2.797,.095,0xecece2)
  }
  stone(c.x,-1.481,-8.968,31.463)
  stone(-33.612,c.z,-13.425,33.033)
  path([[-36.472,31.578],[-10.943,31.578],[-4.424,36.321],[-1.799,44.473],
    [-3.218,49.892],[-9.928,53.384],[-34.361,53.348],[-37.024,48.472]])
  for(const z of [42.514,50.918]){
    for(let i=0;i<=9;i++){
      const x=-32.429+i*2.636
      stone(x-.042,z-2.184,x+.042,z+2.05,.09,0xdedace)
    }
    stone(-32.466,z-2.179,-8.676,z-2.078,.093,0xdedace)
  }
  stone(-49.166,-18.412,-40.983,29.6,.066)
  path([[-10.096,3.946],[-5.236,7.104],[-9.348,13.176],[-13.61,11.805]])
  path([[-13.61,11.805],[-9.348,13.176],[-10.206,36.43],[-14.714,36.439]])
  path([[-51.52,-32.51],[-47.61,-32.29],[-47.446,31.9],[-51.773,31.93]])
  stone(.197,8.816,4.167,29.091)
  stone(-55.036,-40.317,-48.627,-31.613)
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    const hedge=(x:number,z:number,width:number,d:number,color=green,h=.779)=>{
      m.box(x,.025,z,width,.273,d,0xaaa696,Skin.granite)
      m.box(x,.25,z,width-.084,h,d-.08,color,Skin.foliage)
      const n=Math.ceil(width/.814),rows=Math.ceil(d/.761)
      for(let j=0;j<rows;j++){
        const v=z+d*((j+.5)/rows-.5)
        line(n,width-width/n,u=>{
          m.detail(()=>m.ellipsoid(x+u,h+.238,v,.575,.14+rand()*.24,.573,rand()<.6?color:
            color===green?0x748038:0x743828,6,4,true))
          surface.obstacle(...w(x+u,v),.431)
        })
      }
    }
    // A clear, marked approach separates the two parking bays. The
    // clipped parterre starts on the far side of this crossing.
    hedge(16.177,9.659,15.139,1.33,0x8b8538,.542)
    hedge(16.172,11.066,15.133,1.43,red,.749)
    hedge(18.621,12.529,10.235,1.414,0x697738,.67)
    hedge(10.474,12.526,5.764,1.41,0x747935,.565)
    hedge(11.471,13.811,5.737,1.289,red,.564)
    hedge(11.463,15.092,5.765,1.339,green,.493)
    for(const [i,x] of [-18.441,-15.263,-11.557,-8.92,13.101,16.01,19.776,23.148].entries()){
      const z=-3.698
      m.ellipsoid(x,.572,z,1.303,.769,1.023,i%3?0x556838:0x667238,10,7,false,Skin.foliage)
      surface.obstacle(...w(x,z),.935)
    }
    for(const v of [8.016,12.827,17.18]){
      m.ellipsoid(c.x+1.625,.242,v,.997,.924,1.463,0x577241,9,6)
      surface.obstacle(...w(c.x+1.625,v),1.154)
    }
    for(const [x,z] of [[-17.19,14.677],[-27.327,29.137],[-16.795,9.675]]){
      const tall=x< -25
      const t=tall?1.242:1
      m.column(x,.088,z,.096,2.488*t,0x725440,7,.046)
      for(let i=0;i<8;i++){
        const a=i*Math.PI*.25
        const u=x+t*1.057*Math.sin(a),v=z+t*1.031*Math.cos(a),h=(2.216+.12*i)*t
        m.beam([x,1.26*t,z],[u,h,v],.048,0x584437,5,.026)
        m.ellipsoid(u,h,v,1.05*t,.523*t,.986*t,i%2?0x913c34:0xa6422f,9,6,false,Skin.foliage)
        m.detail(()=>m.ellipsoid(u,h+.467*t,v,.816*t,.395*t,.817*t,i%2?0x9f493b:0x822b32,8,6,true,Skin.foliage))
      }
      if(tall){
        m.ellipsoid(x,4.551,z,1.371,.594,1.438,0x88312e,9,6,false,Skin.foliage)
        m.box(x-1.503,.081,z+.33,7.042,.124,3.83,0x687730,Skin.lawn)
        for(const [a,b] of [[.659,1.161],[-1.254,1.174],[-3.247,1.03],[-.33,-.536],[.693,-.667]]){
          m.ellipsoid(x+a,.658,z+b,1.003,1.023,.976,0x514549,10,7,false,Skin.foliage)
          surface.obstacle(...w(x+a,z+b),.837)
        }
        for(let i=0;i<24;i++){
          const u=rand()-.5,b=rand()-.5,v=rand()
          const a=x+u*3.755,h=2.956+v*1.559,d=z+b*3.439
          m.beam([x+u*.74,1.264,z+.11],[a,h,d],.061,0x49342f,5,.028)
          m.ellipsoid(a,h,d,.558+v*.316,.264+v*.174,.706,i%2?0x80312c:0xac493a,8,5,false,Skin.foliage)
        }
      }
      surface.obstacle(...w(x,z),.157)
    }
    for(let j=0;j<5;j++){
      const x=-19.762+1.746*j,z=32.091
      m.column(x,.078,z,.084,.691,0x453c34,9)
      for(const y of [.132,.398,.592])m.column(x,y,z,.086,.113,0xdeac45,9)
      surface.obstacle(...w(x,z),.087)
    }
    for(const [x,z] of [[-6.469,-2.682],[11.321,-2.681],[-16.469,14.527],[-18.489,19.013]]){
      standardLamp(m,x,z)
      surface.obstacle(...w(x,z),.192)
    }
    for(let j=0;j<6;j++){
      const x=-8.646+j*.846,z=.307+.937*rand()
      m.detail(()=>m.at(x,.063,z,.351+.24*rand(),()=>bicycle(m,[0x475050,0x5b7092,0xcac6b6][j%3])))
      surface.obstacle(...w(x,z),.543)
    }
    surface.obstacle(...w(c.x+.617,c.z+.138),.227)
  })
}
