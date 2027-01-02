import { type Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { type V2 } from './math.ts'
import { tileBand } from './campusEaves.ts'
import { lakeHall, body, base, deck, sideDoor, highGround } from './lakeDiningPlan.ts'
import { redStair } from './lakeDiningSteps.ts'
import { eastPorch } from './lakeDiningPorch.ts'

const wall=0xe2dace,cap=0xe9e7da,trim=0xb9b5a6,teal=0x407c7c
const glass=0x52656b,metal=0xa3aba4,render=0xb0b79c

function kite(m:Model,x:number){
  m.at(x,5.951,2.497,0,()=>{
    m.wall(0,-.419,.042,.776,.842,glass,Skin.glass,2,1)
    m.box(0,-.467,.074,.934,.061,.156,cap)
    for(const a of sides){
      m.box(a*.422,-.431,.046,.043,.933,.106,trim)
      for(const b of sides)m.beam([a*1.072,0,.121],[0,b*1.057,.121],.09,0xcbbda7,4)
    }
  })
}

function cuts(m:Model){
  for(const [l,r,n] of [[-15.883,-10.069,1],[10.069,21.34,3]]){
    const x=(l+r)/2,w=r-l
    m.box(x,-.513,1.234,w,8.406,2.503,wall,Skin.slip,.87)
    m.wall(x,1.19,2.489,w,6.632,wall,Skin.slip,w*.594,3.861,.91)
    m.box(x,-.444,1.251,w,1.653,2.54,render,Skin.render,.796)
    m.box(x,7.769,2.216,w+.098,.241,1.361,cap,Skin.render)
    if(n===3)line(3,7.06,u=>kite(m,u+15.73))
    else kite(m,-13.028)
    m.at(x,7.984,1.411,0,()=>tileBand(m,w+.636,2.841,w-1.081,1.144,.646,teal,Skin.membrane))
    m.at(n===1?l:r,0,1.268,n===1?-Math.PI/2:Math.PI/2,()=>{
      m.wall(0,4.344,.039,1.449,2.271,glass,Skin.glass,2,2)
    })
  }
}

function aircon(m:Model,x:number){
  m.detail(()=>{
    for(const y of [3.78,4.536]){
      m.box(x,y,.282,.944,.709,.466,cap,Skin.panel)
      m.wall(x,y+.026,.529,.912,.662,cap,Skin.compressor,1,1)
      m.box(x,y-.035,.261,1.028,.06,.616,metal)
    }
  })
}

function westEntry(m:Model){
  redStair(m)
  m.wall(0,deck,.051,3.745,3.02,glass,Skin.glass,4,1)
  m.wall(0,deck+2.291,.097,3.675,.713,glass,Skin.glass,3,1)
  m.box(0,deck+2.257,.128,3.798,.066,.192,0x634237)
  line(5,3.756,x=>m.box(x,deck,.094,.061,2.267,.117,0x5e4841))
  m.box(0,6.291,.643,4.763,1.132,1.408,trim,Skin.metal)
  m.box(0,6.315,1.35,4.699,1.072,.063,cap,Skin.render)
  m.label(0,6.842,1.395,4.493,.768,'湖滨风味食堂','#654427','transparent')
  for(const s of sides){
    const u=s*2.363
    m.box(u,highGround-.171,.206,.318,6.059,.454,wall,Skin.slip)
    m.wall(s*3.553,deck+.651,.054,1.486,2.343,glass,Skin.glass,2,2)
    m.box(s*3.553,deck+.567,.121,1.682,.123,.258,trim)
  }
  aircon(m,-2.944)
}

function edge(m:Model,a:V2,b:V2,i:number){
  const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)
  m.at(a[0]+dx/2,0,a[1]+dz/2,Math.atan2(dz,-dx),()=>{
    m.wall(0,-1.147,0,w,9.021,wall,Skin.slip,w,9.021,.823)
    m.wall(0,-1.092,.011,w,1.671,render,Skin.render,w,1.67,.826)
    m.box(0,7.641,0,w+.332,.334,.926,cap,Skin.render)
    m.box(0,7.911,0,w+.199,.654,.268,teal,Skin.sheet)
    if(i===1||i===body.length-1)return
    const n=Math.max(1,Math.round(w/3.727))
    const col=w/n
    line(n,w-col,x=>{
      const entrance=i===5&&Math.abs(x+23.65)<col*.5
      m.wall(x,4.171,.043,col*.619,2.824,glass,Skin.glass,3,2)
      m.box(x,4.052,.092,col*.634,.121,.263,trim)
      m.box(x-col*.5,.116,.069,.286,7.529,.141,wall,Skin.slip)
      if(!entrance&&i!==3){
        const h=i===0&&x< -4||i===2?2.133:1.048
        m.wall(x,h,.06,col*.611,2.914-h,glass,Skin.glass,3,2)
      }
      if(entrance){
        m.wall(x,.002,.088,col*.892,3.097,glass,Skin.glass,4,2)
        m.box(x,3.154,.756,col,.159,1.633,cap,Skin.sheet)
      }
    })
    if(i===0||i===5)line(5,w-4.461,x=>aircon(m,x))
  })
}

function vent(m:Model,x:number,z:number,low=false){
  m.at(x,8.021,z,0,()=>{
    const h=low?.769:1.827,w=low?1.728:1.306
    m.box(0,0,0,w,h,w,wall,Skin.slip)
    for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
      m.wall(0,h-.436,w/2+.021,w-.29,.389,0x3b4745,Skin.louver)
    })
    m.box(0,h,0,w+.234,.122,w+.234,cap,Skin.membrane)
  })
}

export function lakeDining(m:Model){
  m.at(lakeHall.x,base,lakeHall.z,lakeHall.yaw,()=>{
    m.box(2.544,-.365,6.382,37.38,.365,11.186,0xb9b5ac,Skin.paving)
    m.box(0,-.384,.606,19.853,.384,.982,trim,Skin.paving)
    m.polygon(body,7.75,0x918d82,Skin.membrane)
    m.polygon(body,8.518,0x817d71,Skin.membrane)
    for(let i=0;i<body.length;i++)edge(m,body[i],body[(i+1)%body.length],i)
    m.at(sideDoor.x,0,sideDoor.z,sideDoor.yaw,()=>westEntry(m))
    m.at(2.732,7.969,-17.763,0,()=>tileBand(m,37.91,36.319,35.741,34.256,.676,teal,Skin.membrane))
    m.at(8.235,7.938,-51.645,0,()=>tileBand(m,26.997,32.815,24.932,30.711,.711,teal,Skin.membrane))
    for(const z of [-5.481,-18.571,-31.316])vent(m,17.232,z)
    for(const x of [-5.95,5.23])for(const z of [-11.65,-24.498])vent(m,x,z,true)
    cuts(m)
    eastPorch(m)
  })
}
