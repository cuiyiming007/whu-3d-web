import { type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { facade, sides } from './details.ts'
import { eave, floor, squareTower, stairLantern } from './fengyuanPlan.ts'
import { cap, chalk, pearl, stone } from './fengyuanWings.ts'

const bronze=0x7f7769,iron=0x3f3c39
/** Looking from the court each landing is behind two columns of six panes.
 * Recess the glass between narrow tiled returns and project the stone sills
 * across both columns. The shorter strip on the west only lights one flight. */
function strip(m:Model,x:number,width:number,bottom:number,top:number,bays:number,deep=false){
  const w=deep?3.986:2.548,step=(top-bottom)/bays
  for(const s of sides){
    const a=x+s*w/2,b=s*width/2
    m.box((a+b)/2,bottom,-.024,Math.abs(b-a),top-bottom,.336,pearl,Skin.longSlip)
  }
  m.wall(x,bottom,-.093,w,top-bottom,0x416264,Skin.curtain,2,6*bays,.827)
  m.box(x,bottom,-.051,.077,top-bottom,.079,bronze)
  for(let i=0;i<=bays;i++){
    const y=bottom+step*i
    if(!deep||i===0)m.box(x,y-.111,.182,w+.462,.139,.533,0x746a5d)
    if(i===bays)break
    m.detail(()=>{
      const t=deep?.049:.063
      for(let k=0;k<6;k++)
        m.box(x,y+k*step/6,-.059,w,t,.066,bronze)
      // Silhouettes of the diagonals and rails visible through the glazing.
      if(i%2!==0||deep){
        for(const s of sides){
          const a=-w/2,b=w/2
          m.beam([x+a,y+step*.479+s*.28,-.08],[x+b,y+step*.514+s*.28,-.08],.017,0x385056,4)
        }
        m.beam([x-w/2,y+.224,-.076],[x+w/2,y+step*.781,-.076],.066,0x2e4950,4)
      }
    })
  }
  for(const s of sides)m.box(x+s*(w/2-.029),bottom,-.064,.074,top-bottom,.12,bronze)
}

function rails(m:Model,x:number,w:number,h:number){
  m.box(x,h+.943,-.227,w+.083,.086,.101,iron)
  m.box(x,h+.092,-.227,w+.021,.061,.076,iron)
  for(const s of sides)m.box(x+s*(w/2-.136),h,-.226,.061,.963,.079,iron)
  m.detail(()=>{
    for(let k=1;k<5;k++)m.box(x,h+.094+.168*k,-.231,w,.036,.058,iron)
    m.box(x,h+.09,-.225,.032,.892,.05,iron)
  })
}

// A pair of voids on every side of the tall stairwell. The rear wall and
// ceiling must remain visible through the railings, including at roof level.
export function squareStair(m:Model){
  const {x,z,w,d,deck,lintel,top}=squareTower
  const ht=top-.077
  m.at(x,0,z-d/2,0,()=>{
    m.box(0,-1.199,0,w-.271,deck+1.198,d-.271,pearl,Skin.longSlip,.798,true)
    m.box(0,-1.224,0,w+.313,floor+1.224,d+.312,stone,Skin.granite)
    m.box(0,.139,0,w+.355,1.334,d+.342,0x888579,Skin.granite)
    m.box(0,floor-.203,0,w+.502,.216,d+.508,0x867e70)
    m.box(0,deck-.236,0,w+.294,.251,d+.293,cap)
    facade(m,w,d,(width,i)=>{
      const offset=width*.235,gap=2.556,sign=i<2?1:-1
      const a=i>=2?1:6,low=deck-a*(deck-floor)/6
      strip(m,sign*offset,width,low,deck,a)
      if(i===0){
        m.wall(offset,2.411,.164,2.511,3.718,0x354c51,Skin.curtain,2,5,.887)
        m.box(offset,2.43,.181,.058,3.672,.049,bronze)
        m.box(offset,2.309,.277,2.811,.157,.35,0x716d61)
        for(let j=1;j<5;j++)m.wall(offset,2.406+.733*j,.209,2.512,.059,bronze)
      }
      if(a<6){
        m.box(0,floor,-.024,width,low-floor,.336,pearl,Skin.longSlip)
        if(i===2){
          m.wall(-offset,low-1.387,.149,1.122,.89,0x453934,Skin.glass,1,1,.751)
          m.box(-offset,low-1.444,.186,1.231,.071,.165,bronze)
        }
      }
      for(const s of sides){
        const a=offset+gap/2,b=width/2+.147
        m.box(s*(a+b)/2,deck-.043,-.171,b-a,lintel-deck+.066,.637,pearl,Skin.longSlip)
        rails(m,offset*s,gap,deck)
        if(i===2||i===1)m.detail(()=>{
          // Mesh panels behind the balustrade on the two rear faces.
          for(let k=-1;k<=1;k++)m.box(offset*s+k*.649,deck+.04,-.491,.072,lintel-deck,.097,bronze)
          for(let k=1;k<6;k++)m.box(offset*s,deck+.605*k,-.489,gap,.066,.073,bronze)
        })
      }
      m.box(0,deck-.012,-.172,offset*2-gap,lintel-deck+.021,.641,pearl,Skin.longSlip)
    })
    m.box(0,lintel,0,w+.295,.484,d+.293,pearl,Skin.longSlip)
    facade(m,w,d,(a)=>{
      m.box(0,lintel+.468,-.025,a+.289,ht-lintel-.457,.347,pearl,Skin.longSlip)
      m.box(0,ht,.02,a+.521,.097,.435,0x665b4d)
    })
    m.slab(0,lintel+.492,0,w-.379,d-.389,0x827f78,Skin.paving)
    m.detail(()=>{
      // Small maintenance fittings, visible between the two west uprights.
      for(const s of sides){
        const u=-2.031+s*.776
        m.column(u,deck,.53,.047,1.763,bronze,6)
        m.box(u,deck+1.368,.529,.165,.497,.169,chalk)
      }
      m.box(-1.98,deck,.411,1.678,.474,.661,0x8f948e,Skin.panel)
      for(let k=0;k<4;k++)m.box(-1.954,deck+.571+.144*k,.515,1.548,.035,.055,iron)
    })
  })
}

// Two rows of dishes on the lower roof. A rolled rim, a curved
// reflecting surface and three supports meet the feed above the centre.
function receivingDish(m:Model,angle:number,r:number){
  const c=Math.cos(angle),s=Math.sin(angle),metal=0x696c6d
  const point=(i:number,t:number):V3=>{
    const a=i*Math.PI/9,y=t*t*.214,z=r*t*Math.sin(a)
    return [r*t*Math.cos(a),1.451+c*y-s*z,s*y+c*z]
  }
  m.box(0,0,0,1.195,.249,1.217,cap,Skin.granite)
  m.column(0,.197,0,.092,1.274,metal,8)
  m.column(0,1.251,0,.209,.216,metal,9)
  for(let i=0;i<18;i++){
    const a=point(i,1),b=point(i+1,1)
    m.quad(point(i,.5),point(i+1,.5),b,a,0xe3e4dd)
    m.tri(point(0,0),point(i+1,.5),point(i,.5),0xd5d9d6)
    m.beam(a,b,.024,0xb5bab8,4)
    if(i%6===0)m.beam(a,[0,1.451+c*.906,s*.906],.023,0x959795,4)
  }
  m.beam([0,1.451+c*.824,s*.824],[0,1.451+c*1.032,s*1.032],.069,metal,7)
}

export function receiverDeck(m:Model){
  const top=19.681
  m.at(37.261,0,-10.628,0,()=>{
    m.box(0,-1.814,0,13.364,top+1.813,21.485,pearl,Skin.longSlip,.787,true)
    m.slab(0,top,0,13.372,21.489,0xa09e96,Skin.paving)
    facade(m,13.364,21.485,(a,i)=>{
      m.box(0,top-.102,-.052,a+.059,1.013,.231,pearl,Skin.longSlip)
      m.box(0,top+.91,-.056,a+.162,.066,.319,cap)
      if(i%2===1){
        m.wall(0,14.611,.037,a,4.716,pearl,Skin.academic,5,1,.864)
        m.box(0,19.466,.071,a,.223,.345,cap)
      }
    })
    m.detail(()=>{
      for(const x of [-2.876,2.116]){
        for(const s of sides)m.box(x+s*.413,top+.014,-.221,.134,.107,18.148,0x828587)
        m.box(x+.412,top+.023,-5.66,.078,.091,9.076,0xb7b7ad)
      }
      for(const [x,z,tilt,yaw,r] of [
        [2.116,-6.098,.446,.656,1.157],[2.116,-1.49,.797,-.412,1.241],
        [2.116,3.044,.987,.419,1.118],[-2.876,-6.081,.448,.521,1.196],[-2.876,-1.521,.463,.582,1.157]
      ])m.at(x,top+.104,z,yaw,()=>receivingDish(m,tilt,r))
      m.wall(.411,top,-10.718,1.181,2.816,0x414442,Skin.panel)
    })
  })
}

export function glazedStair(m:Model) {
  const {x,z,w,d}=stairLantern
  m.at(x,0,z-d/2,0,()=>{
    m.box(0,-1.851,-.12,w,eave+1.855,d-.239,pearl,Skin.longSlip)
    m.at(0,0,d/2,0,()=>{
      strip(m,0,w,1.423,22.91,5,true)
      m.box(0,-1.682,-.031,w,3.106,.353,stone,Skin.granite)
      m.box(0,22.908,-.031,w,eave-22.905,.354,pearl,Skin.longSlip)
      m.box(0,23.641,.048,w+.014,.486,.247,pearl,Skin.longSlip)
    })
    m.slab(0,eave+.012,0,w-.05,d-.07,0x777a79,Skin.paving)
    for(const s of sides){
      m.box(.271,26.707,.119+s*4.327,4.691,.417,.429,pearl,Skin.longSlip)
      for(const t of [-4.204,-1.318,1.567,4.451])
        m.box(.271+s*2.111,eave,t,.431,2.654,.432,pearl,Skin.longSlip)
      m.box(.271+s*2.111,26.712,.118,.432,.401,9.083,chalk,Skin.panel)
    }
  })
}
