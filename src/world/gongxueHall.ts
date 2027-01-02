import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { east,west,entry,westDoor,porch,edge as lobby,westPorch,hi,lo,patio,walkEnd,storey,pivot,outer } from './gongxuePlan.ts'
import { thirdTitle } from './songDiningName.ts'

export const white=0xdedcd4,wall=0xd4d1c6,pale=0xc6c3b8,metal=0x414546,glass=0x394852
const edge=0x898b88,beam=0x777979

export function windows(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,k:number,c=glass){
  m.wall(x,y,z,w,h,c,Skin.glass,n,k)
  m.detail(()=>{
    line(n+1,w,a=>m.box(x+a,y,z+.026,.066,h,.063,metal,Skin.metal))
    line(k+1,h-.035,a=>m.wall(x,y+h/2+a-.03,z+.059,w,.061,metal))
    m.box(x,y-.074,z+.079,w+.102,.092,.204,edge,Skin.washed)
  })
}

function doors(m:Model,x:number,z:number,w:number,h:number){
  m.box(x,0,z-.132,w+.236,h+.136,.277,beam,Skin.metal)
  windows(m,x,.073,z+.042,w,h,6,1)
  m.wall(x,2.733,z+.115,w,.086,metal)
  m.detail(()=>{
    m.wall(x,1.272,z+.122,w,.103,0x4c8b81)
    for(const s of sides){
      for(const a of [.123,w/3-.129,w/3+.129])m.box(x+s*a,.978,z+.157,.037,.774,.088,pale,Skin.metal)
    }
  })
}

function basin(m:Model,x:number,z:number,w=1.814){
  m.box(x,.708,z+.299,w,.187,.624,0xe8ebe2,Skin.ceramic)
  m.box(x,.895,z+.322,w-.219,.016,.377,beam,Skin.metal)
  for(const s of sides){
    m.box(x+s*w*.451,0,z+.371,.071,.721,.064,beam)
    m.box(x+s*.334,.909,z+.113,.069,.22,.081,metal)
    m.box(x+s*.334,1.109,z+.213,.076,.061,.212,edge)
  }
}

// Glazed doors at the two ends of the upper gallery.
function upperDoors(m:Model,x:number,z:number){
  windows(m,x,storey+.076,z,outer-pivot-.087,3.211,2,1,0x4d5f66)
  m.box(x,storey+2.653,z+.075,outer-pivot,.091,.081,metal)
  m.detail(()=>{
    m.wall(x,storey+1.255,z+.079,outer-pivot-.13,.091,0x507e70)
    for(const s of sides)m.box(x+s*.124,storey+.892,z+.122,.036,.938,.071,pale,Skin.metal)
  })
}

function eastEntry(m:Model){
  m.at((outer+pivot)/2,0,lo,Math.PI,()=>upperDoors(m,0,.018))
  const d=lobby-east,c=-entry,w=hi-lo,t=-(hi+lo)/2
  m.at(east,0,0,Math.PI/2,()=>{
    // The upper lobby stands on twin piers astride the lower glass doors.
    m.platform(c,-.468,1.788,7.726,.587,3.601,pale,Skin.washed,0xc9c3b3,Skin.granite)
    for(const s of sides)m.box(c+s*3.018,.079,2.98,.546,4.192,.486,white,Skin.panel)
    m.box(t,4.156,d/2,w,storey-4.156,d,white,Skin.panel)
    m.box(t,4.08,d/2,w-.343,.121,d-.233,0x917e6f,Skin.decking)
    m.at(t,4.921,d+.022,0,()=>thirdTitle(m))
    const inner=porch-east
    m.box(t,storey+.017,inner*.5,w-.182,3.382,inner-.344,metal,Skin.metal)
    windows(m,t,storey+.072,inner-.091,w-.332,3.264,8,3)
    upperDoors(m,t-3.469,inner+.016)
    windows(m,t,storey+.057,d-.062,w-.169,3.266,9,3,0x405869)
    m.box(t,storey+3.358,d/2,w+.421,.204,d+.574,edge,Skin.metal)
    m.box(t,storey+3.548,d*.484,w-.976,.284,d-.713,white,Skin.panel)
    for(const s of sides){
      const extent=s===1?d:inner
      m.at(t+s*(w/2-.072),0,extent/2,s*Math.PI/2,()=>{
        if(s===1){
          // Leave the full width of the north stair free at the landing.
          const cut=d/2
          for(const [l,r] of [[-cut+.109,cut-(outer-east)],[cut-(pivot-east),cut-.109]]){
            windows(m,(l+r)/2,storey+.061,.022,r-l,3.204,l<0?4:1,3)
          }
        }else windows(m,0,storey+.061,.022,extent-.266,3.204,4,3)
      })
      m.box(t+s*(w/2-.148),storey,inner-.063,.183,3.319,.217,white)
    }
    doors(m,c,.324,5.326,3.703)
    windows(m,6.018,.893,.083,5.531,3.202,5,3)
    windows(m,19.956,1.031,.099,7.663,3.086,7,3)
    basin(m,6.584,.137)
    m.detail(()=>{
      // Four top-hinged casements are visibly open beneath the high lights.
      for(const i of [-3,-1,1,3]){
        const a=t+i*(w-.169)/9,l=a-.478,r=a+.478,b=storey+.207,h=storey+1.078
        m.quad([l,b,d+.201],[r,b,d+.201],[r,h,d+.052],[l,h,d+.052],0x73828a,Skin.glass)
        m.box(a,b,d+.213,.981,.068,.081,metal)
        for(const x of [l,r])m.beam([x,b,d+.213],[x,h,d+.056],.034,metal,5)
      }
      line(8,w-.066,x=>m.wall(t+x,4.191,d+.006,.031,2.214,0xb7b6ae))
    })
  })
}

function westEntry(m:Model){
  const d=west-westPorch
  m.at(west,0,0,-Math.PI/2,()=>{
    // The coffee shop is on the right when facing this entrance.
    const c=westDoor
    m.platform(c-.321,-.752,1.51,13.795,.621,3.016,pale,Skin.washed,0xb6b3aa,Skin.granite)
    m.platform(c-.321,-.142,d/2,13.795,.16,d,white,Skin.washed,0xc9c5b9,Skin.granite)
    for(const x of [c-2.78,c+2.563])m.box(x,0,d-.213,.409,4.045,.424,white,Skin.panel)
    m.box(c,4.007,d/2+.021,7.611,1.748,d+.162,white,Skin.panel)
    m.box(c,3.928,d/2,7.481,.102,d,0x836f5f,Skin.decking)
    m.at(c,4.493,d+.121,0,()=>thirdTitle(m,1.188))
    doors(m,c,.312,3.823,2.956)
    windows(m,c-5.381,1.056,.067,4.851,2.804,5,3)
    windows(m,c+5.416,.073,.061,4.677,3.106,4,3)
    m.box(c+5.416,3.175,.108,4.941,.866,.233,metal,Skin.metal)
    m.label(c+5.416,3.726,.247,3.275,.381,'Cotti Coffee','#e2ded0','transparent')
    m.label(c+5.416,3.362,.247,1.741,.283,'库 迪 咖 啡','#e2ded0','transparent')
    m.detail(()=>basin(m,c-2.028,.131,1.594))
    for(const x of [c-10.723,c+10.491])windows(m,x,.903,.068,3.587,2.886,3,3)
    windows(m,c,6.066,.071,25.693,3.48,23,3)
    m.box(c,9.58,.681,28.386,2.874,1.377,white,Skin.panel)
    m.detail(()=>{
      line(9,7.48,x=>m.wall(c+x,4.033,d+.11,.031,1.688,0xbdb9ad))
      line(3,1.334,x=>m.box(westDoor+.81,3.885,1.174+x,5.933,.056,.073,0xcfcabc))
    })
  })
}

export function halls(m:Model){
  eastEntry(m)
  westEntry(m)
  m.platform((patio+east)/2,-.824,(walkEnd-26.122)/2,patio-east,.824,walkEnd+26.122,
    pale,Skin.washed,0xcabfae,Skin.terrazzo)
  m.platform((west+westPorch-1.913)/2,-.935,westDoor-.321,west-westPorch+1.913,.655,13.795,
    pale,Skin.washed,0x878582,Skin.road)
}
