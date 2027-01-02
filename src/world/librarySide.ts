import { Model, Skin } from './mesh.ts'
import { line, sides, stairs } from './details.ts'
import { libraryPlan as plan } from './lionPlan.ts'
import { canted, cement, highlight, limestone, reveal, weathered } from './heritage.ts'
import { stoneFret } from './libraryRoom.ts'
import { type V3 } from './math.ts'

const rail=0xd4c7b3,ash=0xb4a78e,step=plan.step,d=plan.landing
const jamb=1.639

function landing(m:Model){
  const w=plan.halfGap*2
  m.box(0,-1.136,d/2,w,step+1.03,d,cement,Skin.ashlar,.73)
  m.platform(0,step-.106,d/2,w,.106,d+.096,limestone,Skin.granite,0xc5b6a1,Skin.paving)
  stairs(m,0,.056,d+plan.sideRun,jamb*2,step-.056,plan.sideRun,plan.sideSteps,false,-.076)
  const run=d+plan.sideRun
  for(const s of sides) {
    const x=s*(jamb+.081)
    const point=(k:number,y:number,z:number):V3=>[x+k*.092,y,z]
    const base=step+.041
    for(const r of sides){
      m.quad(point(r,0,run),point(r,0,d),point(r,base,d),point(r,.116,run),ash,Skin.granite)
    }
    m.quad(point(-1,.116,run),point(1,.116,run),point(1,base,d),point(-1,base,d),highlight)
    m.box(x,0,run,.181,.116,.021,ash)
    // The low arch-shaped openings are set into the vertical face,
    // below a railing with three narrow spans on either side of the stair.
    for(const a of [2.819,4.504,6.383]){
      m.wall(s*a,.025,d+.012,1.16,.367,0x544c47)
      m.ellipsoid(s*a,.375,d+.019,.584,.423,.043,0x463e38,14,4,true)
    }
    m.box(s*4.373,step,d-.122,5.38,.356,.314,rail,Skin.ashlar)
    m.box(s*4.373,step+.731,d-.116,5.413,.117,.194,rail,Skin.granite)
    const start=1.64,w=5.381/3
    for(let j=0;j<4;j++){
      const x=s*(start+j*w)
      m.box(x,step-.064,d-.12,.238,1.238,.29,rail,Skin.granite)
      m.box(x,step+1.031,d-.12,.258,.169,.303,highlight)
      if(j===3)break
      const c=x+.5*w*s
      m.detail(()=>{
        m.wall(c,step+.047,d+.044,w-.389,.257,weathered)
        m.wall(c,step+.064,d+.051,w-.448,.218,limestone)
        for(const t of sides){
          const u=c+.313*t
          m.box(u,step+.346,d-.125,.239,.391,.171,rail)
          m.box(u,step+.458,d-.096,.398,.111,.162,rail)
          m.box(u,step+.448,d-.02,.08,.129,.046,weathered)
        }
      })
    }
  }
}

function tallWindow(m:Model) {
  // Five stacked tiers. At the top, diagonal mullions cut off the
  // two outer corners. A full height middle bay leads to the doors.
  const w=1.231,h=1.447,z=.203
  m.box(0,step,.004,7.531,7.814,.323,0xcabda7,Skin.granite)
  m.wall(0,step,z,6.45,h*5+.134,0x77726a)
  for(let j=0;j<5;j++){
    const y=step+j*h
    line(5,4*w,(u,i)=>{
      const corner=(i===0||i===4)&&j===4
      const door=!j&&i===2
      m.wall(u,y+.038,z+.036,w-.053,h-.024,door?0x284d5a:0x546b7d,Skin.glass,door?2:3,3)
      if(corner){
        const s=Math.sign(u),a=u+s*w*.5,b=u-s*w*.5
        m.tri([b,y+h,z+.141],[a,y+h,z+.141],[a,y,z+.141],0xcabcaa,Skin.granite)
        m.beam([b,y+h,z+.163],[a,y,z+.163],.088,limestone,4)
        m.detail(()=>{
          m.tri([b+.38*s,y+h-.115,z+.156],[a-.099*s,y+h-.115,z+.156],[a-.099*s,y+.455,z+.156],0xb0a18b)
        })
      }else m.detail(()=>{
        for(const s of sides){
          m.wall(u+s*.194,y+.069,z+.059,.014,h-.087,0xc3b098)
          m.wall(u,y+.5*h+s*.216,z+.077,w-.057,.018,0xccbca4)
          if(i===0||i===4)m.wall(u+s*.464,y+.074,z+.045,.165,h-.118,0x734649,Skin.grille,4,1)
        }
      })
    })
    if(j>0)m.box(0,y,z+.114,6.328,.113,.149,limestone)
  }
  line(6,w*5,x=>m.box(x,step,z+.116,.136,h*5+.117,.161,limestone,Skin.granite))
  m.box(0,step+5*h,z+.124,6.371,.143,.197,limestone,Skin.granite)
  for(const s of sides){
    m.box(s*3.298,step,z,.287,7.546,.151,0xc7baa3,Skin.granite)
    const x=s*5.213
    m.box(x,step,.063,1.399,3.162,.183,0xc8baa4,Skin.granite)
    m.box(x,step,.13,.96,2.192,.171,reveal)
    m.wall(x,step,.229,.864,2.084,0x265277)
    m.wall(x,step+1.611,.248,.691,.384,0x687572,Skin.glass,4,3)
    m.box(x,step+2.199,.089,1.346,.094,.279,highlight)
  }
  m.box(0,step,.32,1.202,2.29,.243,0x3e5360,Skin.glass)
  for(const s of sides){
    m.wall(s*.282,step+.194,.456,.516,1.994,0x445666,Skin.glass,2,4)
    m.box(s*.069,step+.799,.483,.034,.457,.077,0x967d54)
  }
  m.box(0,step+1.407,.471,1.179,.054,.034,0x9b927e)
  line(3,6.211,(x,j)=>m.wall(x,11.989,.047,j===1?4.04:1.822,.359,reveal,Skin.grille,j===1?24:11,1))
}

function oriel(m:Model){
  // Hanging narrow-windowed bay on the return of each south wing.
  m.at(0,4.664,0,0,()=>{
    canted(m,-.676,.74,.74,.651,.173,cement,Skin.render,-.839,.413)
    canted(m,-.112,2.653,2.661,.313,.469,limestone,Skin.granite)
    canted(m,.196,2.485,2.486,2.752,.485,0xcebb9e,Skin.brick)
    canted(m,2.891,2.696,2.698,.176,.474,0x995f53,Skin.granite)
    canted(m,3.051,2.533,2.536,.122,.462,cement)
    for(let i=-2;i<=2;i++){
      m.at(0,0,0,i*Math.PI/4,()=>{
        m.detail(()=>{
          m.at(0,-.111,i%2?1.555:1.332,0,()=>stoneFret(m,i%2?.667:1.703,i%2?2:5))
          if(i%2){
            m.box(0,.156,1.441,.674,2.789,.061,0xc78876,Skin.granite)
            for(const h of [.176,.394,2.757])m.box(0,h,1.463,.693,.108,.131,0xb37161)
          }
        })
      })
    }
    for(const yaw of [0,-Math.PI/2,Math.PI/2])m.at(0,0,0,yaw,()=>{
      m.box(0,.414,1.245,.415,2.171,.093,limestone)
      m.wall(0,.498,1.302,.281,1.962,0x566972,Skin.glass,2,6)
      m.box(0,.39,1.288,.454,.117,.166,0xc58773)
      m.detail(()=>{
        line(5,1.347,y=>m.wall(0,1.456+y,1.31,.293,.027,0xa99e8e))
      })
    })
  })
}

export function sideEntry(m:Model,s:number) {
  landing(m)
  tallWindow(m)
  m.at(-s*6.474,0,.995,0,()=>oriel(m))
}
