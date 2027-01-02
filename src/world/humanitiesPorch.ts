import { Model, Skin } from './mesh.ts'
import { hallSign } from './humanitiesSign.ts'
import { line, sides } from './details.ts'
import { officeWindow } from './campusFittings.ts'
import { bronze, join, pane, porcelain, recessed, tiledBand } from './humanitiesTower.ts'
import {
  bridge, columns, face, farWall, firstStep, hallEntry, lower, parapet,
  portico, raised, recess, reveal, slits, towerSide,
} from './humanitiesPlan.ts'

const granite=0x999188, polished=0xc4bfb6, metal=0x4d4946
const steps=hallEntry.count
function doors(m:Model) {
  // Three pairs of bronze leaves. The stripe on each leaf falls towards
  // the lever handles. Upper glazing is uninterrupted across each pair.
  const bay=1.606,w=bay*9
  const z=portico+hallEntry.glass
  m.at(0,raised,z,0,()=>{
    m.wall(0,-.039,0,w,5.021,0x2d3336,Skin.glass,9,1,.71)
    m.wall(0,3.367,.009,w,1.613,0x1d222a,Skin.glass,9,1,.47)
    line(10,w,x=>m.box(x,0,.014,.082,4.982,.112,bronze))
    m.box(0,2.271,.034,w,.089,.094,bronze)
    m.box(0,4.443,.037,w,.056,.098,bronze)
    for(const s of sides)m.box(s*7.587,0,-.379,.733,5.225,.641,polished,Skin.granite)
    line(9,w-bay,(x,i)=>{
      const door=i>=3&&i<=5
      if(door){
        m.box(x,0,.036,.064,2.291,.086,bronze)
        m.wall(x,.019,.113,bay-.092,.214,bronze)
        m.box(x,2.178,.056,bay-.094,.089,.076,bronze)
        m.detail(()=>m.box(x,2.242,.126,.559,.098,.034,0x24221f))
      }
      m.detail(()=>{
        for(const s of sides){
          if(door){
            const u=x+s*.126
            m.box(u,.852,.168,.042,.842,.057,0x938e7e)
            for(const y of [.904,1.621])m.box(u,y,.109,.039,.038,.119,0x666456)
          }
          for(let j=0;j<2;j++){
            const a=1.389+j*.103,b=a-(door?.237:0)
            const outer=x+s*(bay/2-.044),inner=x+s*(door?.036:0)
            const stripe=j?0xeee9d7:0x378adc
            if(s<0)m.quad([outer,a,.109],[inner,b,.109],[inner,b+.049,.109],[outer,a+.049,.109],stripe)
            else m.quad([inner,b,.109],[outer,a,.109],[outer,a+.049,.109],[inner,b+.049,.109],stripe)
          }
        }
      })
    })
  })
  for(const s of sides){
    m.at(s*towerSide,0,(recess+z)*.5,s*Math.PI/2,()=>{
      m.box(0,lower-.084,-.228,z-recess,9.881,.367,granite,Skin.granite,.636)
      m.wall(-5.853*s,1.21,.023,1.059,3.918,pane,Skin.glass,1,2)
      m.wall(5.131*s,1.21,.024,1.287,3.921,pane,Skin.glass,1,2)
    })
    m.box(s*7.412,lower-.283,16.815,2.536,15.972,11.869,0xc2b9ac,Skin.ceramic,.616)
    m.at(s*8.68,0,17.2,s*Math.PI/2,()=>{
      line(3,7.873,x=>{
        officeWindow(m,x,2.124,1.488,2.033,2,pane,bronze)
        officeWindow(m,x,7.472,1.318,1.871,2,pane,bronze)
      })
    })
  }
}

function stair(m:Model) {
  const w=2*reveal+.006
  m.box(0,lower-.287,(recess+face)/2,w,bridge-lower+.287,face-recess,0xa79e91,Skin.granite,.67)
  m.box(0,bridge-.016,(recess+firstStep)/2,w,raised-bridge+.016,firstStep-recess+.008,polished,Skin.paving)
  for(let i=0;i<steps;i++){
    const run=hallEntry.run/steps,z=firstStep+run*(i+.5)
    const h=raised-(raised-bridge)*i/steps
    m.box(0,bridge-.101,z,w,h-bridge+.101,run+.006,0xbab4a8,Skin.granite)
    m.box(0,h-.061,z+run*.5,w,.065,.075,0xd6cfc1,Skin.granite)
  }
  for(const s of sides){
    // Concrete panels are fitted between posts. The centre is left open
    // at drive level for entry into the covered porch.
    const x=s*14.317
    for(const z of [face-.189,10.079]){
      const y=z>20?bridge:raised
      line(4,7.106,u=>m.box(x+u,y+.106,z,2.256,.904,.185,0xc0b9a9,Skin.granite,.839))
      line(5,9.469,u=>{
        m.box(x+u,y,z,.109,1.153,.217,metal)
        m.box(x+u,y+1.14,z,.139,.072,.256,0xa8a496)
      })
    }
    m.wall(x,lower+.539,face+.025,8.63,.048,join)
    for(const q of sides)m.wall(x+q*2.739,-1.695,face+.022,1.39,.541,pane,Skin.glass,2,1)
  }
}

function piers(m:Model) {
  for(const s of sides){
    columns.forEach((x,j)=>{
      m.at(x*s,0,face-.611,0,()=>{
        m.box(0,-.146,-.031,.789,4.362,1.413,granite,Skin.granite,.772)
        m.box(0,4.093,.349,.892,1.828,.888,granite,Skin.granite)
        for(let i=0;i<3;i++)m.box(0,3.838+.127*i,.305+.077*i,.828,.116,.927,polished,Skin.granite)
        if(j<2){
          const name=s>0?['武汉大学政治与公共管理学院','武汉大学社会保障研究中心']:
            ['武汉大学艺术学院','武汉大学艺术教育中心']
          m.box(0,.658,.709,.531,3.083,.077,0x7b6f5e)
          m.label(0,2.208,.757,.502,3.045,name[j].split('').join('\n'),'#372c1f','#d1bc98')
        }
      })
    })
  }
  const lintel=29.977
  m.box(0,4.079,lintel-.314,38.96,.378,.628,0x958f85,Skin.granite)
  m.box(0,4.446,lintel-.007,38.931,.376,.714,0xd9cfb4,Skin.ceramic)
  m.box(0,4.806,lintel-.273,38.931,1.094,.547,0x66655e)
  m.box(0,5.609,face-.383,38.961,.29,.766,granite,Skin.granite,.783)
  m.at(0,4.809,lintel+.239,0,()=>tiledBand(m,38.963,.884))
  m.detail(()=>{
    m.at(0,4.266,lintel+.012,0,()=>hallSign(m))
    line(43,37.95,x=>m.wall(x+.434,4.081,lintel+.004,.009,.361,0x675f57))
    line(97,11.436,x=>m.wall(x,4.457,lintel+.356,.009,.359,0xb8ac94))
  })
  // Shadowed ceiling ribs run between the two faces of the front bridge.
  for(const x of [-15.661,-9.074,-6,6,9.074,15.661]){
    m.box(x,5.069,25.241,.351,.841,8.821,0xafa99d,Skin.render)
  }
  for(const z of [21.372,25.619,28.577])m.box(0,5.405,z,38.814,.592,.358,0xa09a93,Skin.render)
}

function bridgeWall(m:Model){
  const y=5.891,b=21.051,high=parapet-y,w=reveal*2+.037
  m.box(0,y,(b+face-.221)/2,w,high-.204,face-.221-b,porcelain,Skin.ceramic,.854)
  m.at(0,0,face,0,()=>{
    m.wall(0,y,0,w,.857,porcelain,Skin.ceramic)
    m.wall(0,11.265,0,w,parapet-11.265,porcelain,Skin.ceramic)
    m.box(0,parapet-.224,-.106,w,.224,.235,porcelain)
    for(const h of [6.746,11.264])m.wall(0,h-.014,.021,w,.029,join)
    // Only nine slots. The end panels are wider than the inner seven.
    for(let i=0;i<slits.length;i++){
      const x=slits[i],a=i?(slits[i-1]+x)*.5:-reveal,c=i===8?reveal:(x+slits[i+1])*.5
      const l=x-.327,r=x+.327,z=-.216
      m.wall((a+l)/2,6.731,0,l-a,4.538,porcelain,Skin.ceramic)
      m.wall((c+r)/2,6.731,0,c-r,4.538,porcelain,Skin.ceramic)
      m.wall(x,6.731,0,.661,.733,porcelain,Skin.ceramic)
      m.wall(x,10.474,0,.661,.804,porcelain,Skin.ceramic)
      m.wall(x,7.442,z+.039,.659,3.051,0x212531,Skin.glass,1,1)
      m.box(x,8.884,z+.084,.644,.039,.071,bronze)
      if(i===3||i===5)m.detail(()=>{
        for(const s of sides){
          const x0=x+s*.301
          m.beam([x0,7.486,.213],[x0,8.858,z+.104],.024,bronze,4)
        }
        m.quad([l,7.462,.204],[r,7.462,.204],[r,8.88,z+.094],[l,8.88,z+.094],
          0x697472,Skin.glass,1,1)
        m.box(x,7.463,.214,.648,.039,.045,bronze)
      })
      m.wall(x,10.219,z+.051,.638,.241,recessed,Skin.ceramic)
      for(const h of [7.463,10.24,10.469])m.box(x,h,z*.5,.638,.039,.225,bronze)
      m.box(l,7.429,z*.5,.045,3.053,.218,recessed)
      m.box(r,7.429,z*.5,.045,3.053,.218,recessed)
      m.wall(a,y,.024,.034,high,join)
    }
  })
  m.slab(0,parapet-.183,(b+face-.298)/2,w-.046,face-b-.301,0xb4afa6,Skin.paving)
  m.box(0,parapet-.36,b+.078,w,.535,.254,recessed,Skin.ceramic)
  for(const s of sides){
    m.at(0,0,s>0?farWall:recess,s>0?0:Math.PI,()=>{
      for(const sign of sides) {
        const x=sign*13.831
        m.box(9.304*sign,raised,0,.567,4.982,.536,0xabaa9d,Skin.granite,.663)
        for(let i=0;i<5;i++){
          const y=6.189+3.584*i
          if(i<4)officeWindow(m,x,y,10.692,2.011,9,pane,bronze,.589)
          else {
            officeWindow(m,12.196*sign,y-.439,6.882,1.947,7,pane,bronze,.667)
            officeWindow(m,21.413*sign,y-.439,9.795,1.947,10,pane,bronze,.667)
          }
        }
      }
      m.at(0,22.65,.196,0,()=>tiledBand(m,38.933,1.418))
    })
  }
  m.box(0,5.774,(recess+farWall)*.5,38.821,17.797,farWall-recess,porcelain,Skin.ceramic,.793)
  m.slab(0,23.623,(recess+farWall)*.5,38.831,farWall-recess,0x929793,Skin.paving)
}

export function humanPorch(m:Model){
  stair(m)
  doors(m)
  bridgeWall(m)
  piers(m)
}
