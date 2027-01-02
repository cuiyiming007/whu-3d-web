import { type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides, stairs } from './details.ts'
import { highlight, limestone, cement, weathered } from './heritage.ts'
import { protectionTablet } from './protectionTablet.ts'
import { hydroDoor as door, hydroDrop as drop, hydroRun as run, hydroTop as top,
  hydroEdge as edge, hydroLeft, hydroRight, hydroHalf, hydroSteps, waterPots, waterTablet, hydroYard, hydroPaving } from './heritageSites.ts'

const level=.114,steel=0x96a2a1
const l=-40.49,r=40.773

// Square caps, narrow joints in the posts and a shallow recessed panel.
// The west run is carried on an exposed retaining wall with basement vents.
function stoneFence(m:Model,n:number,len:number){
  m.box(0,level,0,len,.212,.224,cement,Skin.granite)
  m.box(0,.959,0,len,.103,.201,limestone,Skin.granite)
  line(n+1,len,x=>{
    m.box(x,level,0,.181,.821,.197,cement,Skin.washed)
    m.box(x,.877,0,.22,.324,.219,weathered,Skin.granite)
    m.detail(()=>{
      m.box(x,.9,0,.199,.273,.236,limestone,Skin.granite)
      m.box(x,1.195,0,.247,.054,.241,highlight,Skin.granite)
      m.box(x,1.247,0,.162,.031,.153,cement)
    })
  })
  m.detail(()=>line(n,len-len/n,x=>{
    const w=len/n-.19
    m.box(x,.321,0,w,.155,.152,limestone,Skin.granite)
    for(const s of sides)m.box(x+s*(w*.5-.11),.469,0,.115,.492,.124,limestone,Skin.granite)
  }))
}

function guard(m:Model,len:number,n:number){
  // Behind the flower boxes the stone rail changes to a low metal one.
  m.box(0,.025,0,len,.151,.197,cement,Skin.granite)
  m.beam([-len/2,1.186,0],[len/2,1.186,0],.043,steel,7)
  line(n+1,len,x=>m.column(x,.162,0,.029,1.031,steel,7))
  m.detail(()=>line(4,.609,y=>m.box(0,.655+y,0,len,.022,.022,steel)))
}

function boxes(m:Model){
  for(const x of waterPots){
    m.at(x,level,16.796,0,()=>{
      m.box(0,0,0,1.064,.539,.421,0x4c3933,Skin.decking,.76)
      m.box(0,.53,0,1.077,.049,.435,0x2c251f)
      m.box(0,.579,0,1.108,.092,.466,0x493934,Skin.decking)
      m.box(0,.665,0,1.002,.022,.398,0x372f23)
      line(5,.855,(u,i)=>{
        const h=[.318,.243,.387,.271,.309][i]
        m.ellipsoid(u,.673,.027*Math.sin(i*7),.162,h*.86,.176,i%2?0x698438:0x657936,7,4,true,Skin.foliage)
      })
      m.detail(()=>{
        for(let j=0;j<42;j++){
          const k=.421*Math.cos(j*2.577),z=.139*Math.sin(j*1.346)
          const tip=.764+.184*Math.sin(4.695*j)**2
          m.ellipsoid(k,.739,z,.059,tip-.64,.05,j%3===1?0x83954c:0x89a454,5,3,true,Skin.foliage)
        }
        m.ellipsoid(0,.329,.215,.101,.102,.008,0xe5deca,12,5)
        m.ellipsoid(0,.33,.219,.087,.087,.009,0x6b6356,12,5)
        line(4,.093,t=>m.wall(t,.296,.23,.019,.049,highlight))
        m.wall(0,.356,.231,.139,.018,highlight)
        m.wall(0,.284,.231,.131,.009,highlight)
      })
    })
  }
}

function upperApron(m:Model){
  const {near,far,half,door,ramp}=hydroYard
  const point=(u:number,v:number):V3=>[u,hydroPaving(u,v),-v]
  function apron(a:number,b:number,w:number,c:number){
    const p=point(-w,a),q=point(w,a),r=point(w,b),t=point(-w,b)
    m.quad(p,q,r,t,c,Skin.granite,2*w,b-a)
    m.quad([w,-.147,-a],[w,-.147,-b],r,q,cement,Skin.render)
    m.quad([-w,-.147,-b],[-w,-.147,-a],p,t,cement,Skin.render)
    m.quad([w,-.147,-b],[-w,-.147,-b],t,r,weathered,Skin.render)
  }
  apron(near,far,half,0x978f81)
  // Project the door's centre line to the ramp sides. These two
  // vertices share their elevation with the navigable centre surface.
  const p=(u:number,v:number):V3=>[u,hydroPaving(0,v),-v]
  const q=p(door,near),r=p(door,ramp),t=p(-door,ramp),l=p(-door,near)
  m.quad(l,q,r,t,0xaaa394,Skin.granite,door*2,ramp-near)
  m.tri(point(door,near),r,q,cement)
  m.tri(point(-door,near),l,t,cement)
  m.detail(()=>{
    for(const s of sides){
      const a=door+.19
      m.box(s*(a+half)*.5,.122,-11.077,half-a,.092,.154,0x665f55,Skin.render)
      for(let i=0;i<3;i++){
        const x=(1.572+i*3.867)*s
        const y=(v:number)=>point(x,v)[1]+.003
        m.quad([x-.011,y(near),-near],[x+.011,y(near),-near],
          [x+.011,y(far),-far],[x-.011,y(far),-far],0x756e61)
      }
    }
  })
}

export function waterTerrace(m:Model){
  const slab=(a:number,b:number,n:number,s:number)=>{
    m.box((a+b)/2,-4.761,(s+n)/2,b-a,4.757,s-n,0xa39683,Skin.rubble,.58,true)
    m.box((a+b)/2,-.027,(s+n)/2,b-a,level+.027,s-n,0xcdc1ac,Skin.paving)
  }
  slab(l,r,-12.156,edge)
  upperApron(m)
  slab(hydroLeft,hydroRight,edge,top)
  line(4,19.89,u=>{
    const x=u+24.35
    m.box(x,-1.416,edge+.052,2.397,.962,.104,cement,Skin.granite)
    m.wall(x,-1.331,edge+.116,2.178,.751,0x343732,Skin.louver,10,3)
    m.detail(()=>line(8,1.91,t=>m.wall(x+t,-1.328,edge+.137,.061,.749,0x77766f)))
  })
  for(const s of sides){
    const end=s<0?l+.164:r-.163,corner=s<0?hydroLeft+.136:hydroRight-.136
    const x=door+s*hydroHalf,d=Math.abs(corner-x)
    m.at((corner+end)/2,0,edge-.136,0,()=>stoneFence(m,16,Math.abs(end-corner)))
    m.at(end,0,(edge-10.823)/2,Math.PI/2,()=>stoneFence(m,15,edge+10.55))
    m.at(corner,0,(edge+top)/2,Math.PI/2,()=>guard(m,top-edge,2))
    m.at((x+corner)/2,0,top-.094,0,()=>guard(m,d,4))
    m.beam([x,.164,top],[x,.164-drop,top+run],.146,cement,4)
    m.beam([x,1.161,top],[x,1.161-drop,top+run],.041,steel)
    for(let i=0;i<=4;i++)m.column(x,level-i*drop*.25,top+i*run*.25,.033,1.048,steel,6)
  }
  stairs(m,door,level-drop,top+run,hydroHalf*2-.059,drop,run,hydroSteps,false,-3.42)
  for(let i=0;i<hydroSteps;i++){
    const h=level-i*drop/hydroSteps
    m.box(door,h-drop/hydroSteps,top+(i+.5)*run/hydroSteps,.462,drop/hydroSteps+.009,run/hydroSteps+.012,limestone,Skin.granite)
  }
  boxes(m)
  const [x,z]=waterTablet
  m.at(x,level,z,Math.PI,()=>{
    m.box(0,0,0,3.451,.11,1.186,cement,Skin.granite)
    m.slab(0,.112,0,3.312,1.051,0x766445,Skin.lawn)
    m.at(0,.114,0,0,()=>protectionTablet(m,'hydraulics'))
    for(const s of sides)line(12,3.143,(t,i)=>{
      m.ellipsoid(t,.113,s*.409,.147,.144+(i%3)*.043,.137,0x637a40,6,3,true,Skin.foliage)
    })
  })
}
