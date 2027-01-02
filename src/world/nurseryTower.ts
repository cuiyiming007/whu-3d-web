import { line, sides } from './details.ts'
import { type Model, Skin } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { red, turret } from './nurseryPlan.ts'

const cream=0xf5e7c9,railing=0x50575a,shadow=0x453735

// The round holes are open to the gallery. Cut the reveals into the
// developed surface of either a flat pier or the cylindrical stair tower.
function pierced(m:Model,p:number,width:number,radius=0){
  const w=width/2,r=radius?1.036:.979,h=p*.517,depth=.207
  const at=(x:number,y:number,t=0):V3=>radius?
    [Math.sin(x/radius)*(radius+t),y,Math.cos(x/radius)*(radius+t)]:[x,y,t]
  const strip=(l:number,b:number,a:number,u:number,c:number,d:number)=>{
    m.quad(at(l,b),at(u,c),at(u,d),at(l,a),red,Skin.render)
  }
  const pieces=radius?19:1
  for(const side of sides)for(let i=0;i<pieces;i++){
    const x=side*(r+i*(w-r)/pieces),u=side*(r+(i+1)*(w-r)/pieces)
    strip(Math.min(x,u),0,p,Math.max(x,u),0,p)
  }
  for(let i=0;i<20;i++){
    const f=(n:number)=>[-r*Math.cos(n*Math.PI/20),r*Math.sin(n*Math.PI/20)]
    const [l,b]=f(i),[u,c]=f(i+1)
    strip(l,0,h-b,u,0,h-c)
    strip(l,h+b,p,u,h+c,p)
    m.quad(at(l,h-b),at(u,h-c),at(u,h-c,-depth),at(l,h-b,-depth),0x754335)
    m.quad(at(u,h+c),at(l,h+b),at(l,h+b,-depth),at(u,h+c,-depth),0x6d3f34)
  }
  const d=radius?-.468:-.278
  // The railing continues below the sill. Each vertical stops at
  // the lintel behind the outer skin.
  m.box(0,1.596,(radius||0)+d,2.197,.064,.069,railing)
  m.detail(()=>{
    line(13,1.874,x=>m.box(x,.625,(radius||0)+d,.036,.995,.036,railing))
    m.box(0,1.457,(radius||0)+d,2.069,.034,.038,cream)
  })
}

export function roundPier(m:Model,p:number,w:number){
  const h=p*3+.51
  for(let j=0;j<3;j++)m.at(0,p*j,0,0,()=>pierced(m,p,w))
  const peak=h+2.684
  m.box(0,h-.51,-.989,w,.51,1.979,red,Skin.render)
  m.tri([-w/2,h,0],[w/2,h,0],[0,peak,0],red,Skin.render)
  m.tri([w/2,h,-2.002],[-w/2,h,-2.002],[0,peak,-2.002],0x8f473b)
  for(const side of sides){
    const x=side*(w*.5+.128)
    const a:V3=[0,peak+.046,.183],b:V3=[x,h-.135,.183]
    const c:V3=[x,h-.135,-2.103],d:V3=[0,peak+.046,-2.103]
    if(side>0)m.quad(a,b,c,d,0x874c41,Skin.flatTile)
    else m.quad(a,d,c,b,0x874c41,Skin.flatTile)
    m.beam(a,b,.141,cream,4)
    m.box(side*(w/2-.053),0,-.81,.106,h,1.614,0x82463a)
  }
  m.beam([0,h+.822,-.038],[0,h+.822,.056],.206,cream,18)
  // End face of the small round boss in the gable.
  for(let i=0;i<18;i++){
    const t=(j:number):V3=>[.206*Math.cos(j*TAU/18),h+.822+.206*Math.sin(j*TAU/18),.057]
    m.tri([0,h+.822,.057],t(i),t(i+1),cream)
  }
}

export function stairTower(m:Model,p:number){
  const {x,z,r}=turret,h=3*p+.567
  m.at(x,0,z,turret.angle,()=>{
    m.column(0,-.773,0,r,.773,red,48)
    m.column(0,-.08,0,r-.785,h-.05,shadow,36)
    for(let j=0;j<3;j++){
      m.at(0,p*j,0,0,()=>pierced(m,p,TAU*r,r))
      m.column(0,p*j-.107,0,r-.145,.109,shadow,32)
    }
    m.column(0,h-.568,0,r,.616,red,48)
    // Thin cream incisions continue around the return, missing the holes.
    for(const y of [p*.764,p*1.26,p*1.764,p*2.26,p*2.764]){
      const point=(i:number,j:number):V3=>{
        const a=.316+i*(TAU-.632)/45
        return [Math.sin(a)*(r+.012),j,Math.cos(a)*(r+.012)]
      }
      for(let i=0;i<45;i++)m.quad(point(i,y),point(i+1,y),point(i+1,y+.034),point(i,y+.034),0xdfc7a9)
    }
    m.column(0,h-.053,0,r+.198,.363,cream,48,r+.131)
    m.column(0,h+.301,0,r+.134,2.991,0x924e40,48,.062,Skin.flatTile)
    m.column(0,h+1.524,0,1.386,.076,0x6c4138,48,1.329)
    m.column(0,h+3.247,0,.057,.572,0x484c4d,9,.027)
    m.ellipsoid(0,h+3.443,0,.129,.086,.129,0xb39768)
  })
}
