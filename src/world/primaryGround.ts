import type { Block } from './contextPlan.ts'
import { ballCourt } from './courts.ts'
import { sides } from './details.ts'
import { type Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { pave } from './pavement.ts'
import { arch, court, courtBase, entryLevel, field, fieldLevel, front, landing, crossing, upper, riser, stairWidth, steps, threshold, tread } from './primaryPlan.ts'

function playground(m:Model){
  m.at(court.x,courtBase,court.z,court.yaw,()=>{
    m.box(0,-1.011,0,16.506,1.123,30.18,0x478574,Skin.court,.86,true)
    ballCourt(m,true,false,true)
  })
}

export function primaryGround(m:Model,b:Block){
  playground(m)
  shortTrack(m,b)
  courtStairs(m)
  streetStairs(m,b)
  const path=(l:number,r:number,n:number,s:number,h:number,col:number,skin:number)=>
    pave(m,b.relief,[arch.world(l,n),arch.world(r,n),arch.world(r,s),arch.world(l,s)],h,col,skin)
  path(-9.776,12.633,0,16.144,.038,0x619382,Skin.court)
  path(-6.333,6.657,-38.568,-6.597,.036,0xb2a995,Skin.terrazzo)
  path(6.627,9.398,-43.867,-20.582,.037,0xbab0a2,Skin.paving)
  m.at(arch.x,threshold,arch.z,arch.yaw,()=>{
    m.box(0,-3.62,landing/2-.021,stairWidth(0),3.62,landing+.042,0xa89d89,Skin.terrazzo,.794,true)
    for(let i=1;i<=steps;i++){
      const h=-riser*i,w=stairWidth(i),z=landing+tread*(i-.5)
      m.box(0,-3.62,z,w,3.62+h,tread,0xa39783,Skin.terrazzo,.96,true)
      m.detail(()=>{
        m.box(0,h-.053,z+tread/2,w,.047,.029,0xd2c6ac,Skin.washed)
        for(const s of sides)m.box(s*(w/2-.14),h-.054,z,.274,.115,tread,0xbdb19d,Skin.granite)
      })
    }
  })
}

// The four-lane oval has a straight extension towards the school gate.
// Its long axis follows the painted football pitch, not the older assembly hall.
function shortTrack(m:Model,b:Block){
  const white=0xefe8cd,track=0xb76852
  const apron=(l:number,r:number,n:number,s:number,col:number)=>
    pave(m,b.relief,[field.world(l,n),field.world(r,n),field.world(r,s),field.world(l,s)],.054,col,Skin.court)
  apron(-41.731,47.716,-30.307,23.744,0x51877d)
  apron(47.716,62.335,2.211,23.615,0x51877d)
  const extension=(l:number,r:number,n:number,s:number,dy:number,col:number)=>
    pave(m,b.relief,[field.world(l,n),field.world(r,n),field.world(r,s),field.world(l,s)],dy,col,Skin.track)
  extension(41.909,60.214,14.912,19.758,.091,track)
  for(let j=0;j<4;j++)extension(41.916,60.214,15.076+j*1.524,15.134+j*1.524,.136,white)
  m.at(field.x,fieldLevel,field.z,field.yaw,()=>{
    m.slab(0,.084,0,42.726,24.092,0x7a974f,Skin.lawn)
    for(let j=0;j<10;j+=2)m.slab((j-4.5)*4.266,.096,0,4.266,23.862,0x8aa555,Skin.lawn)
    for(const s of sides){
      m.at(s*21.351,0,0,s===1?0:Math.PI,()=>{
        const q=(j:number,r:number,y:number):V3=>[r*Math.cos(j*Math.PI/26),y,-r*Math.sin(j*Math.PI/26)]
        for(let i=-13;i<13;i++){
          m.tri([0,.081,0],q(i,12.055,.081),q(i+1,12.055,.081),0x739450,Skin.lawn)
          m.quad(q(i,18.894,.088),q(i+1,18.894,.088),q(i+1,12,.088),q(i,12,.088),track,Skin.track)
          for(let k=0;k<=4;k++){
            const r=12.121+k*1.64
            m.quad(q(i,r,.115),q(i+1,r,.115),q(i+1,r-.075,.115),q(i,r-.075,.115),white)
          }
        }
        m.slab(-21.351,.085,15.447,42.706,6.894,track,Skin.track)
        for(let k=0;k<=4;k++)m.slab(-21.351,.115,12.084+k*1.64,42.708,.077,white)
        m.slab(-21.351,.104,11.894,42.744,.099,white)
        m.slab(0,.105,0,.119,23.841,white)
        for(const k of sides){
          m.slab(-3.176,.104,k*6.168,6.411,.078,white)
          m.column(0,.092,k*1.686,.077,2.111,white,7)
          m.beam([0,2.167,1.686*k],[.859,1.218,1.686*k],.048,white)
          m.column(.859,.095,k*1.686,.048,1.165,white,6)
        }
        m.box(0,2.14,0,.103,.097,3.483,white)
        m.slab(-6.347,.104,0,.078,12.383,white)
        for(let i=-13;i<13;i++){
          const point=(j:number,r:number):V3=>[-21.351+q(j,r,0)[0],.123,q(j,r,0)[2]]
          m.quad(point(i,3.76),point(i+1,3.76),point(i+1,3.675),point(i,3.675),white)
        }
      })
    }
    m.slab(0,.116,0,.1,23.865,white)
    m.slab(31.741,.092,17.335,20.35,4.842,track,Skin.track)
    for(let k=0;k<4;k++)m.slab(31.741,.132,15.105+1.524*k,20.347,.058,white)
  })
}

function streetStairs(m:Model,b:Block){
  pave(m,b.relief,[front.world(-11.447,.038),front.world(11.19,.038),front.world(11.19,11.263),front.world(-11.447,10.937)],.063,0xbaa997,Skin.paving)
  const wall=0xbfb7a6
  m.at(front.x,entryLevel,front.z,front.yaw,()=>{
    m.box(0,-.624,2.504,19.182,1.554,5.034,wall,Skin.granite,.78,true)
    for(let j=0;j<6;j++){
      m.box(0,-.626,5.18+.318*j,19.182,1.401-.155*j,.318,wall,Skin.granite,.8,true)
      m.box(0,.889,.676+.342*j,10.87,.79-.127*j,.343,wall,Skin.terrazzo)
    }
    m.box(1.888,.931,4.448,4.574,.124,1.079,0x9b9385,Skin.granite)
    for(let i=0;i<2;i++){
      const y=.673-i*.415,z=5.516+i*.921
      m.box(1.888,-.292,z,4.584,y+.281,.951,wall,Skin.granite)
      m.box(1.888,y-.018,z,4.162,.113,.812,0x65804b,Skin.lawn)
      m.detail(()=>{
        m.box(1.888,y-.02,z+.438,4.498,.104,.128,0xaca295)
        for(let j=0;j<12;j++)m.ellipsoid(j*.347-.016,y+.174,z,.264,.217,.347,j%2?0x7e9048:0x728943,7,4)
      })
    }
    for(const s of sides)m.beam([1.888+s*2.233,.213,6.895],[1.888+s*2.233,1.079,5.008],.116,wall,6)
    for(const [l,r] of [[-9.348,-.422],[4.195,9.348]]){
      const n=Math.round((r-l)/.509),w=(r-l)/n
      m.box((l+r)/2,.979,4.561,r-l,.07,.111,0x6e6961)
      m.detail(()=>{
        for(let j=0;j<=n;j++){
          const x=l+j*w
          m.column(x,1.069,4.567,.033,1.372,0x444748,6)
          if(j===n)continue
          for(const k of sides)m.beam([x,1.684+k*.541,4.576],[x+w,1.684-k*.541,4.576],.032,0x6c6b67,5)
        }
      })
    }
  })
}

function courtStairs(m:Model){
  const {x,r,n,s,z,half,count,depth}=crossing
  const step=(upper-fieldLevel-.165)/count
  const stone=0x978f7b
  m.at(field.x,fieldLevel,field.z,field.yaw,()=>{
    const height=upper-fieldLevel
    m.box((r+x)*.5,-.107,(n+s)*.5,r-x,height+.101,s-n,0x818774,Skin.ashlar,.76,true)
    m.slab((r+x)*.5,height,(n+s)*.5,r-x,s-n,0x538d7e,Skin.court)
    m.box((47.61+x)*.5,-.107,(s-8.647)*.5,47.61-x,height+.107,-8.647-s,0x818774,Skin.ashlar,.76,true)
    for(let i=1;i<=count;i++){
      const h=height-i*step
      m.box(x-depth*(i-.5),-.183,z,depth,h+.183,half*2,stone,Skin.terrazzo,.75,true)
    }
    for(const k of sides){
      const edge=k>0?-8.647:n
      const w=k<0?z-half-n:edge-z-half,v=z+k*(half+w*.5)
      m.box(x,height-.135,v,.253,.145,w,0xcebf9d,Skin.washed)
      for(let j=0;j<=6;j++)m.box(x,height,v+(j/6-.5)*w,.079,.978,.075,0x63655c)
      m.box(x,height+.933,v,.09,.082,w,0x686d64)
      m.box(x-.728,-.314,v,1.474,.938,w-.24,0x858671,Skin.ashlar)
      m.box(x-.728,.596,v,1.249,.746,w-.369,0x75884e,Skin.lawn)
      m.detail(()=>{
        for(let j=0;j<16;j++)m.ellipsoid(x-.732,1.274,v+(j/15-.5)*(w-.998),.618,.734+(j%3)*.117,.449,0x768748,8,5)
      })
    }
  })
}
