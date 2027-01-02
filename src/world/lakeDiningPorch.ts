import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { deck, rim, stairWidth, stairX, stops, stopLine } from './lakeDiningPlan.ts'
import { foreStairs, railings } from './lakeDiningSteps.ts'
import { eastEaves } from './lakeDiningEaves.ts'

const ivory=0xe6e0d5,grout=0xc6beb0,wall=0xd9ccb7
const blue=0x47898a,frame=0x303939,glass=0x2b373b

function doors(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,inlet?:string){
  m.at(x,y,z,0,()=>{
    m.wall(0,0,.027,w+.128,h+.092,frame)
    const rail=Math.min(h-.397,h>3.271?2.383:2.176)
    line(n,w-w/n,u=>{
      const k=w/n
      m.wall(u,.084,.041,k-.042,rail-.084,glass,Skin.glass,1,1)
      m.wall(u,rail+.051,.042,k-.044,h-rail-.079,glass,Skin.glass,1,1)
      m.detail(()=>{
        m.box(u,.126,.053,k,.076,.027,frame)
        if(!inlet)m.box(u,1.097,.053,k,.068,.031,grout)
        for(const s of sides)m.box(u+k*s/2,0,.031,.039,rail,.052,frame)
      })
    })
    if(inlet){
      // The side landings have red boards behind yellow letters.
      // Downstairs the blue characters sit directly on the transom.
      const upper=h>3.27
      if(upper)m.box(0,rail+.077,.076,w-.055,h-rail-.133,.056,0x772b2a,Skin.lacquer)
      m.label(0,(rail+h)/2+.014,upper?.116:.079,upper?1.047:.947,.357,inlet,upper?'#f3cf72':'#439eca','transparent')
    }
    m.detail(()=>{
      m.box(0,rail,.064,w+.07,.052,.085,frame)
      for(const s of sides){
        m.box(s*.114,.707,.133,.027,.847,.027,grout)
        for(const v of [.76,1.497])m.box(s*.114,v,.088,.021,.032,.083,grout)
      }
    })
  })
}

function hood(m:Model){
  // A lightweight curved awning over the doors on either side.
  const p=(x:number,t:number):[number,number,number]=>[x,7.031+.318*Math.sin(t),.183+1.253*Math.cos(t)]
  for(let i=0;i<6;i++){
    const a=(i/6-.18)*2.12,b=((i+1)/6-.18)*2.12
    m.quad(p(-2.446,a),p(2.446,a),p(2.446,b),p(-2.446,b),0x79a5a3)
    m.detail(()=>line(6,4.884,x=>m.beam(p(x,a),p(x,b),.022,0xb7bdba,5)))
  }
}

function lower(m:Model){
  // Recess the lower lobby between the two piers. The fascia drops below
  // the slab, with a continuous blue stripe across its outer face.
  const bottom=deck-.693
  m.box(0,deck-.401,rim/2,20.224,.401,rim,ivory,Skin.render,.932)
  m.box(0,bottom,rim-.148,20.224,.292,.296,0xeadfce,Skin.render)
  m.wall(0,deck-.408,rim+.006,20.223,.302,blue)
  m.slab(0,deck+.008,rim/2,20.078,rim,grout,Skin.paving)
  m.wall(0,.023,.076,3.163,deck-.434,0xcbbb9f,Skin.slip)
  m.box(0,-.116,.43,3.017,.123,.914,0xb8ad94,Skin.paving)
  doors(m,0,.019,.117,1.671,2.205,2)
  for(const s of sides){
    m.box(s*5.807,-.256,1.193,8.591,3.28,2.406,wall,Skin.render)
    m.box(s*1.763,0,1.331,.487,deck-.395,2.671,0xd9c4a5,Skin.slip)
    m.wall(s*1.763,0,2.673,.328,deck-.408,0xe3cfaf,Skin.slip)
    m.wall(s*1.763,.011,2.674,.013,deck-.424,0xb5a48d)
    doors(m,s*4.131,.024,2.414,4.113,2.833,5,s>0?'入 口':'出 口')
    m.wall(s*8.113,.046,2.408,3.698,2.627,glass,Skin.glass,5,2)
  }
}

function upper(m:Model){
  m.box(0,deck,.009,10.317,4.243,.115,0xbba890,Skin.slip)
  for(const x of [-3.224,.053,3.371]){
    const w=1.737,z=.098,head=deck+3.592
    m.wall(x,deck+.017,z,w+.096,3.567,frame)
    m.wall(x,deck+.096,z+.012,w-.041,2.379,0x405353,Skin.glass,1,1)
    m.wall(x,deck+2.539,z+.012,w-.041,1.003,0x3a4a51,Skin.glass,1,1)
    m.detail(()=>{
      for(const s of sides)m.box(x+s*(w/2+.008),deck+.014,z+.013,.081,3.593,.095,0x554f47)
      m.box(x,deck+2.462,z+.018,w,.086,.105,0x817a6d)
      m.box(x,head-.044,z+.022,w+.163,.088,.109,0x807667)
    })
  }
  m.box(-1.653,deck,.16,.281,4.023,.383,0xb9a58b,Skin.slip)
  m.box(1.701,6.978,.114,1.227,.303,.087,0x93918a)
  m.label(1.701,6.999,.163,1.19,.27,'24小时空调卡自助充值','#282a25','#ecebdf')
  m.box(1.711,6.029,.099,.552,.327,.089,frame)
  m.label(1.711,6.197,.148,.429,.133,'营业时间','#f8f1df','transparent')
  m.detail(()=>{
    for(const x of [1.596,1.825])m.wall(x,6.081,.148,.169,.019,0xe5dac6)
    m.wall(1.734,5.405,.099,.352,.445,0xf3e9da)
    for(let i=0;i<6;i++)m.wall(1.731,5.481+i*.048,.104,.302,.011,0x8a7d6d)
    m.box(1.703,4.89,.173,.52,.356,.217,0x5a5648)
    m.box(1.703,4.941,.291,.306,.22,.05,0x293634)
    m.box(.06,3.479,.231,2.263,1.995,.237,0x625e52,Skin.metal)
    m.wall(.06,3.641,.357,2.153,1.739,0x444841)
    line(10,1.511,u=>{
      m.box(.06,4.467+u,.394,2.131,.072,.109,0xaab0a6,Skin.metal)
      m.box(.06,4.531+u,.457,2.131,.023,.033,0xe2e3d8)
    })
    m.box(.06,3.623,.471,.031,1.755,.058,0xb2ac9d)
    m.box(1.187,3.544,.189,.021,3.452,.021,0xe7e2cb)
  })
}

function front(m:Model){
  lower(m)
  upper(m)
  for(const s of sides){
    m.box(s*7.595,deck,.044,4.968,4.354,.148,0x539b9f,Skin.slip)
    doors(m,s*8.743,deck+.04,.136,1.755,3.291,2,s<0?'出 口':'入 口')
    doors(m,s*5.938,deck+.04,.136,1.315,3.291,2)
    m.at(s*8.213,0,.041,0,()=>hood(m))
    m.at(s*(stairX+stairWidth/2-.067),deck,rim/2,Math.PI/2,()=>railings(m,rim-.173,4))
  }
  m.at(0,deck,rim-.123,0,()=>railings(m,2*stairX-stairWidth+.16,14))
}

function planters(m:Model){
  for(const s of sides){
    m.box(5.085*s,-.079,7.564,3.115,.671,3.263,0xc0c0b7,Skin.granite)
    m.box(5.104*s,.528,7.563,2.957,.796,3.13,0x516439,Skin.lawn,.76)
    m.detail(()=>{
      for(let i=0;i<6;i++)for(let j=0;j<5;j++){
        const x=3.954+i*.458,z=6.373+j*.586
        m.ellipsoid(x*s,1.074,z,.454,.342+.07*Math.cos(x*6-z*8),.469,
          (i+j*3)%5===0?0x697b43:0x516435,7,5,true,Skin.foliage)
      }
    })
  }
}

export function eastPorch(m:Model){
  front(m)
  eastEaves(m)
  foreStairs(m)
  planters(m)
  for(const x of stops)m.at(x,0,stopLine,0,()=>{
    m.beam([-.476,.362,0],[.476,.362,0],.036,0x333431,7)
    for(const s of sides){
      m.beam([s*.543,0,0],[s*.543,.297,0],.036,0x333431,7)
      m.beam([s*.544,.284,0],[s*.463,.362,0],.036,0x333431,7)
      m.detail(()=>m.beam([s*.152,.362,0],[s*.342,.362,0],.038,0xe9bb3d,7))
    }
  })
}
