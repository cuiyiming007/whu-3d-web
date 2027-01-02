import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { casements, condensers } from './upperMasonry.ts'
import { first, hz } from './twentyPlan.ts'
import type { V3 } from './math.ts'

const red=0x662e2d

/** Three panes on the return, six facing the street. The slender bars
 * sit inside the thicker red stile and rail frames, behind the outer face. */
export function sash20(m:Model,w:number,h:number,n:number,y:number,cracked:boolean){
  const upper=y>=first,top=h-.438,glass=upper?0x53626a:0x617175
  casements(m,w,h,n,upper,upper?0:n===1?1:2,red,glass)
  if(!upper)return
  m.detail(()=>{
    const a=(w-.124)/n,bars=n===3?7:n===6?2:0
    line(n,a*(n-1),x=>{
      for(const s of sides)
        m.box(x+s*(a-.061)/2,.048,-.155,.032,top-.031,.047,0x532527)
      if(n===3)m.box(x,top+.211,-.162,a-.082,.016,.015,0x3b2a29)
      line(bars,(top-.158)*(bars-1)/(bars+1),u=>{
        m.box(x,top/2+.029+u,-.161,a-.073,.014,.018,0x392e2e)
      })
    })
    if(n===2){
      for(const dy of [.387,.736])m.box(0,dy,-.156,w-.161,.021,.023,0x4f3631)
    }
    if(!cracked)return
    // A small overlap at the meeting rail of the southwest upper pair.
    // The leaf is barely ajar in the March photograph.
    m.at(-a,.055,-.143,-.077,()=>{
      const height=top-.012
      for(const u of [0,height-.05])m.box(a/2,u,0,a,.05,.041,red)
      for(const x of [.024,a-.026])m.box(x,.048,0,.048,height-.094,.041,red)
      m.wall(a/2,.05,.009,a-.095,height-.101,0x69808b,Skin.glass,1,1)
      for(const u of [.331,.683])m.box(a/2,u,.015,a-.089,.011,.012,0x514744)
    })
  })
}

export function westEnd20(m:Model){
  // Unlike the paired units, the one nearer the hill overlaps the belt.
  for(const [x,y] of [[3.274,2.497],[2.229,2.504],[-.857,3.124],[2.041,6.291]]){
    condensers(m,x,y,1,.558)
    m.detail(()=>{
      for(const s of sides){
        const u=x+.293*s
        m.box(u,y-.341,.013,.039,.428,.036,0x4c433c)
        m.beam([u,y-.329,.024],[u,y-.055,.417],.021,0x4f4b43,4)
      }
      // Small service plate and diagonal two-colour stripe.
      m.wall(x+.264,y+.466,.515,.139,.032,0x3c484a)
      m.quad([x+.186,y+.059,.516],[x+.237,y+.059,.516],
        [x+.359,y+.196,.516],[x+.359,y+.244,.516],0x793f39)
    })
  }
  m.detail(()=>{
    const hose=(r:number,c:number,...p:V3[])=>{
      for(let j=1;j<p.length;j++)m.beam(p[j-1],p[j],r,c,6)
    }
    hose(.027,0x9a9487,[-.51,3.131,.275],[-.511,2.861,.122],[-.587,2.624,.087],
      [-.789,2.319,.069],[-1.07,2.09,.062],[-1.353,1.995,.068],[-1.66,1.974,.021])
    hose(.014,0x484035,[-1.656,1.982,.025],[-1.577,1.528,.099],[-1.612,1.201,.139])
    hose(.027,0xb9b1a0,[2.374,6.307,.213],[2.402,6.077,.111],[2.497,5.898,.072],
      [2.748,5.773,.059],[2.917,5.738,.064],[3.162,5.788,.057],[3.507,6.041,.033])
    hose(.017,0x473e33,[2.057,2.51,.177],[2.053,2.168,.115],[2.142,2.08,.104],
      [2.14,2.003,.105],[2.049,1.969,.104],[1.972,2.021,.097],[1.994,2.131,.057],
      [2.121,2.208,.023])
    hose(.012,0x37372e,[2.083,2.115,.064],[2.19,1.629,.037],[2.066,1.136,.044],[2.124,.611,.037])
    hose(.019,0x5a5043,[-hz,first-.283,.065],[hz,first-.283,.065])
    m.at(hz-.083,first-.296,.059,.889,()=>{
      m.column(0,-.101,0,.059,.11,0x847665)
      m.beam([0,-.056,0],[0,-.102,.179],.026,0x594c43)
      m.beam([0,-.051,.095],[0,-.139,.353],.072,0xd0c6b2,8)
      m.beam([0,-.137,.351],[0,-.151,.376],.056,0x3e3731,8)
    })
  })
}
