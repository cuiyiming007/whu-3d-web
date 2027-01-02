import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import type { Block } from './contextPlan.ts'
import { sides } from './details.ts'
import { hydraulic, hydraulicBase, halfLength as a, halfSpan as b, spring, camber } from './hydraulicPlan.ts'

const plaster=0xccc8bb,stone=0xaca79d,trim=0xdad6c9,frame=0x536166,glass=0x829a9d
const joint=0x494e4c,cap=0x69706a,flash=0x818885
const top=(z:number)=>spring+camber*(1-(z/b)**2)

function barrel(m:Model){
  // Build the tympana, exposed soffits, fascia and roof from the same
  // stations. A pitch break on the centre line would cut across the arch.
  const extent=a+.428,edge=b+.382
  for(let i=0;i<36;i++){
    const l=edge*(i/18-1),r=edge*((i+1)/18-1),u=top(l),v=top(r)
    m.quad([-extent,v,r],[extent,v,r],[extent,u,l],[-extent,u,l],0x535850,Skin.membrane,2*extent,r-l)
    const lo=l*b/edge,hi=r*b/edge
    for(const s of sides){
      const h=a*s,k=extent*s
      const side=(x:number,z:number,y:number):V3=>[x,y,z*s]
      m.quad(side(h,hi,spring-.023),side(h,lo,spring-.023),side(h,lo,top(lo)),side(h,hi,top(hi)),
        plaster,Skin.render,hi-lo,top((hi+lo)*.5)-spring)
      m.quad(side(k,r,v-.321),side(k,l,u-.321),side(k,l,u),side(k,r,v),flash,Skin.metal,r-l,.32)
      m.quad(side(h,l,u-.321),side(k,l,u-.321),side(k,r,v-.321),side(h,r,v-.321),stone)
    }
    m.detail(()=>{
      for(let j=-7;j<=7;j++){
        const x=j*5,w=Math.abs(j)===7?.071:.035
        m.quad([x-w,v+.018,r],[x+w,v+.018,r],[x+w,u+.018,l],[x-w,u+.018,l],joint)
      }
    })
  }
  for(const s of sides)m.box(0,top(edge)-.373,s*(b+.151),2*extent,.386,.501,cap,Skin.metal)
}

function steelWindow(m:Model,x:number,y:number,w:number,h:number,fan:boolean){
  m.wall(x,y,.014,w,h,0x414c50)
  m.wall(x,y+.044,.032,w-.085,h-.087,glass,Skin.glass,w>1.45?4:3,6,.83)
  m.wall(x,y+h/2-.039,.051,w,.08,frame)
  m.detail(()=>{
    const panes=w>1.45?4:3
    for(let i=1;i<panes;i++)m.wall(x+w*(i/panes-.5),y,.059,.026,h,frame)
    for(const j of [1,2,4,5])m.wall(x,y+h*j/6,.054,w,.024,frame)
    if(fan){
      m.wall(x,y,.067,.664,.657,frame)
      m.wall(x,y+.057,.078,.548,.548,0x354346,Skin.louver)
      for(const sign of sides)m.wall(x+sign*.267,y+.075,.088,.024,.536,flash)
    }
  })
}

// The continuous windows stop one pier short of each end. Three
// casements share each of the other bays and the centre one is wider.
function longWall(m:Model,south:boolean){
  m.wall(0,-.717,0,2*a,spring+.717,plaster,Skin.render)
  m.wall(0,-.694,.037,2*a,1.721,stone,Skin.washed)
  for(let i=-7;i<=7;i++){
    const x=i*5
    m.box(x,.014,.031,.347,spring-.224,.284,stone,Skin.render)
    if(i===7||i===-7||i===6)continue
    const c=x+2.5,door=south&&Math.abs(c)===22.5
    for(let j=0;j<3;j++){
      if(door&&j===0)continue
      const y=[1.281,5.114,8.298][j],h=[3.393,2.827,2.89][j]
      steelWindow(m,c-1.614,y,1.187,h,j===2&&i%2===0)
      steelWindow(m,c,y,1.728,h,false)
      steelWindow(m,c+1.614,y,1.187,h,false)
      m.box(c,y-.115,.061,4.531,.116,.244,trim)
    }
    if(door){
      m.box(c,0,.117,4.47,4.749,.215,stone,Skin.washed)
      m.wall(c,.118,.234,4.094,4.409,frame,Skin.louver)
      m.box(c,4.719,.482,4.804,.149,1.027,trim)
      m.box(c,.004,.402,4.47,.114,.794,stone,Skin.granite)
    }
  }
  m.box(0,11.417,.077,2*a,.237,.338,trim,Skin.render)
  m.detail(()=>{
    for(const u of [-30,-15,0,15,30]){
      m.box(u,11.157,.182,.427,.329,.283,flash)
      m.box(u,.096,.217,.135,11.123,.113,cap)
      for(const y of [1.51,4.898,8.121])m.box(u,y,.231,.193,.085,.166,flash)
    }
  })
}

export function modelHall(m:Model){
  m.at(hydraulic.x,hydraulicBase,hydraulic.z,hydraulic.yaw,()=>{
    barrel(m)
    for(const s of sides){
      m.at(0,0,s*b,s===1?0:Math.PI,()=>longWall(m,s===1))
      m.at(s*a,0,0,s*Math.PI*.5,()=>{
        m.wall(0,-.74,0,2*b,spring+.74,plaster,Skin.render)
        m.wall(0,-.712,.029,2*b,1.739,stone,Skin.washed)
        for(let i=-4;i<=4;i++){
          const x=i*5
          m.box(x,.013,.057,.361,top(x)-.544,.224,stone,Skin.render)
        }
        m.box(0,11.409,.061,2*b,.241,.28,trim,Skin.render)
      })
    }
  })
}

export function northShed(m:Model,b:Block){
  const shell=0xc6bfab,metal=0xcfcfc4
  const h=b.h+.246
  // One stepped plan and one continuous bar, meeting at a party wall.
  m.polygon(b.pts,h,metal,Skin.standingSeam)
  for(const {frame:f,width:w} of b.edges){
    m.at(f.x,b.y,f.z,f.yaw,()=>{
      const t=h-b.y
      m.wall(0,-.927,-.009,w,t+.927,shell,Skin.render)
      if(w<9) return
      m.box(0,t-.259,.012,w,.264,.217,metal,Skin.metal)
      const n=Math.round(w/4.57),span=w/n
      for(let i=0;i<n;i++){
        const x=span*(i-(n-1)/2)
        if(f.c>0&&i===1){
          m.wall(x,-.086,.021,span-.645,t-1.034,cap,Skin.louver)
        }else{
          m.wall(x,1.837,.019,span-.805,1.716,frame)
          m.wall(x,1.895,.039,span-.922,1.582,glass,Skin.glass,5,3)
        }
      }
    })
  }
}
