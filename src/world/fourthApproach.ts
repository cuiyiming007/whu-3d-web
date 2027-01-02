import { type Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides } from './details.ts'
import { fourthLevel, innerRail, rampAxis, rampBack, rampHead, rampBays, rampLength, rampHalf } from './fourthPlan.ts'

const cement=0xbdb8aa,polished=0xd6cdbd
const {base,platform,door,entry,inside,landing,step}=fourthLevel

function flight(m:Model,back:number,front:number,top:number,low:number,count:number,w:number) {
  const dz=(front-back)/count
  for(let i=0;i<count;i++) {
    const h=low+(top-low)*(i+1)/count,z=front-(i+.5)*dz
    m.box(0,-.24,z,w,h+.238,dz+.006,0xb6ad9b,Skin.granite,.71,true)
    m.box(0,h-.081,z+.005,w,.081,dz+.018,i%2?0xc0b7a6:0xc8beae,Skin.granite,.805)
  }
}

function ramp(m:Model,x:number,a:number,b:number,high:number,low:number,width:number) {
  const l=x-width/2,r=x+width/2
  m.quad([l,low,b],[r,low,b],[r,high,a],[l,high,a],0x9d9584,Skin.render,width,b-a)
  for(const s of sides){
    const u=x+width*s/2
    const p:V3=[u,low,b],q:V3=[u,high,a]
    if(s>0)m.quad([u,-.28,b],[u,-.28,a],q,p,cement,Skin.render,b-a,1)
    else m.quad([u,-.28,a],[u,-.28,b],p,q,cement,Skin.render,b-a,1)
  }
}

function rail(m:Model,x:number,a:number,b:number,high:number,low:number,n:number) {
  const y=(t:number)=>high*(1-t)+low*t
  for(let i=0;i<=n;i++){
    const v=a+(b-a)*i/n
    m.box(x,y(i/n)-.132,v,.199,1.048,.208,cement,Skin.granite,.767)
    m.box(x,y(i/n)+.874,v,.147,.039,.156,0x888173)
    m.box(x,y(i/n)+.913,v,.221,.178,.227,cement,Skin.granite)
  }
  const run=(height:number,thick:number,depth:number,col:number)=>{
    const l=x-depth/2,r=x+depth/2,h=high+height,t=low+height
    m.quad([l,t,b],[r,t,b],[r,h,a],[l,h,a],col,Skin.granite,depth,b-a)
    m.quad([r,t-thick,b],[r,h-thick,a],[r,h,a],[r,t,b],col,Skin.granite,b-a,thick,.857)
    m.quad([l,h-thick,a],[l,t-thick,b],[l,t,b],[l,h,a],col,Skin.granite,b-a,thick,.857)
    m.quad([l,h-thick,a],[r,h-thick,a],[r,t-thick,b],[l,t-thick,b],col)
  }
  run(.855,.152,.171,polished)
  run(.553,.502,.109,0xb8b1a5)
  run(.108,.224,.264,cement)
}


// The small rectangular panels with red vertical bands stand against
// the front face of each cheek wall, just clear of the stair foot.
function cabinet(m:Model,s:number){
  m.at(-s*(rampHalf+.143),base,.817,Math.PI*-s/2,()=>{
    m.box(0,0,0,.488,.821,.237,0x5e5b53,Skin.metal)
    m.wall(0,.077,.126,.426,.669,0x484641)
    m.wall(0,.612,.134,.273,.039,0x883c28)
    m.box(0,.801,.013,.524,.068,.261,0x78766d,Skin.patina)
    m.wall(s*.414,.617,.012,.324,.171,0xd2a535)
  })
}

export function fourthApproach(m:Model) {
  m.box(0,-.224,step-.069,2*innerRail+.369,base+.224,.389,0x878274,Skin.paving)
  m.box(0,-.26,(inside+landing)*.5,2*innerRail,platform+.26,landing-inside,0xbeb5a8,Skin.granite)
  m.box(0,-.26,(entry-1.614)*.5,innerRail*2,door+.26,entry+1.614,0xbcb6a9,Skin.paving)
  flight(m,entry,inside,door,platform,7,innerRail*2)
  flight(m,landing,step,platform,base,6,innerRail*2)
  const [x,z]=rampHead,[u,v]=rampBack
  for(const s of sides) {
    // The sloping cheeks of the six front steps end on the pavement.
    ramp(m,s*innerRail,landing,step,platform,base,.413)
    rail(m,s*innerRail,landing,step,platform,base,1)
    m.box(s*innerRail,-.256,step,.496,base+.343,.417,cement,Skin.granite)
    // A small triangular shoulder on either side of the flat vestibule.
    m.polygon([[s*innerRail,0],[s*u,0],[s*u,v],[s*x,z],[s*innerRail,landing]],
      platform,0xbeb5a8,Skin.granite)
    m.quad([s*innerRail,-.256,landing],[s*x,-.256,z],[s*x,platform,z],[s*innerRail,platform,landing],
      cement,Skin.render,.548,platform)
    m.quad([s*u,-.256,v],[s*u,-.256,0],[s*u,platform,0],[s*u,platform,v],cement,Skin.render,v,platform)
    m.at(s*rampAxis.x,0,rampAxis.z,s*rampAxis.yaw,()=>{
      ramp(m,0,0,rampLength,platform,base,2*rampHalf)
      for(const t of sides)rail(m,t*rampHalf,0,rampLength,platform,base,rampBays)
      m.detail(()=>cabinet(m,s))
    })
  }
}
