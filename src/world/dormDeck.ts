import { dormWorld, dormNormal, westJoint, westBack } from './dormPlan.ts'
import { Model, Skin, type Paint } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V3 } from './math.ts'
import { AVENUE, DORM, LIBRARY } from './terrain.ts'

import { sealDrip, tileEnd } from './roofOrnaments.ts'
import { roofPanel, tiledSlope, type Slope } from './heritageRoof.ts'
import { corridor, parapet, sunTerrace, well } from './dormCourts.ts'
import { streetFront } from './dormStreet.ts'
import { doorDepth } from './dormDoor.ts'
import { dormWindow, dormDoors } from './dormHall.ts'
import { archBack } from './dormArch.ts'

const {wellWidth:w,storey,wells,sunEnd,eaveZ,parapetZ,stairHalf:aisle}=DORM
const half=w/2,outer=24.175,street=AVENUE-LIBRARY
const plaster=0xd8cebc,cap=0xc7bdab
const jade=0x31888b

// The short end above each landing also has a glazed face. Its one
// horizontal roll looks down the lane, between two inclined fan drips.
// Local x goes back to the wall, local z points out of the end.
function canopyReturn(m:Model,side:number,width:number) {
  m.at(side*width/2,0,0,side*Math.PI/2,()=>{
    const at=(d:number,h:number,z:number):V3=>[side*d,h,z]
    const stone=0xb6a790
    const edge=[
      [-.117,.365,.128],[-.061,.336,.115],[.018,.312,.098],[.094,.306,.074],[.174,.328,.032],
      [.253,.377,-.037],[.329,.452,-.108],[.409,.545,-.18],[.533,.622,-.246],[.609,.671,-.26]
    ]
    // Flared tip and the reverse curve in the cheek. The inner end
    // dies into the cap stone along the top of the gallery wall.
    for(let j=1;j<edge.length;j++){
      const slab=(i:number,s:number,h:number):V3=>{
        const [d,y,z]=edge[i]
        return at(d,y+h,z+s*(i===0?.041:i<3?.063:.046))
      }
      const a=slab(j-1,-1,0),b=slab(j,-1,0),c=slab(j,1,0),d=slab(j-1,1,0)
      m.quad(a,b,c,d,0xdcccb1,Skin.granite)
      for(const s of sides)m.quad(slab(j-1,s,0),slab(j,s,0),slab(j,s,-.125),
        slab(j-1,s,-.125),s>0?stone:0x91816b,Skin.washed)
      m.quad(slab(j-1,-1,-.125),slab(j,-1,-.125),slab(j,1,-.125),slab(j-1,1,-.125),0x786957)
      if(j===1)m.quad(d,a,slab(0,-1,-.125),slab(0,1,-.125),0xd3c1a6,Skin.granite)
      if(j<7){
        const bottom=(k:number)=>at(edge[k][0],.115+.068*edge[k][0],edge[k][2]-.041)
        m.quad(slab(j-1,1,-.116),slab(j,1,-.116),bottom(j),bottom(j-1),stone,Skin.washed)
      }
    }
    m.detail(()=>{
      m.beam(at(.117,.254,.015),at(.117,.254,.153),.089,stone,14)
      m.beam(at(.117,.254,.153),at(.117,.254,.166),.071,0x94836c,10)
      m.beam(at(.117,.254,.166),at(.117,.254,.175),.05,0xc9bba5,10)
      m.ellipsoid(side*.117,.254,.175,.05,.05,.011,0xccbda9,10,4)
      const jade=0x287a80
      m.beam(at(.266,.045,-.212),at(.266,.013,.179),.105,jade,10,.099,Skin.glazedRoll)
      tileEnd(m,at(.266,.013,.178),null,at(.266,.029,.017),.101,jade,'sakura')
      for(const k of sides){
        const start=.266+k*.143,y=-.009-k*.033
        const rib=(a:number,h:number,z:number)=>at(start+a,y+h-k*a*.324,z)
        for(let j=0;j<3;j++){
          const h=j*.035,z=.157-j*.047
          m.quad(rib(-.116,h,z),rib(.116,h,z),rib(.109,h+.055,-.178),rib(-.109,h+.055,-.178),
            j?0x285d63:0x31868b)
          m.beam(rib(-.111,h,z),rib(.111,h,z),.022,0x24636b,6)
        }
        sealDrip(m,at(start,y,.127),.112,-side*k*.263,true)
      }
    })
  })
}

// Cast soffit under the six short roofs. Its bottom runs right into
// the side walls, while the tile bed narrows towards the crest.
function canopyBed(m:Model,point:Slope,rows:number[],width:number,pitch:number,run:number) {
  const n=18,stone=0xcaba9e
  roofPanel(m,point,rows,0x636966,n,{origin:-width/2,scale:1/(pitch*3.24),run:0},true)
  const base=(t:number,u:number):V3=>[
    u*(width/2+.087*Math.sin(t*Math.PI*.89)),
    -.188-.133*Math.sqrt(t)+.118*Math.abs(u)**10*(1-t*.704),-run*t]
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    const l=base(0,a),r=base(0,b)
    m.quad(l,r,point(0,b),point(0,a),0x456865,Skin.render)
    m.beam(l,r,.031,0xd2c7ac,6)
    for(let k=1;k<rows.length;k++){
      const t=rows[k-1],v=rows[k]
      m.quad(base(t,b),base(t,a),base(v,a),base(v,b),stone,Skin.render,1,1,.81)
    }
  }
  for(const s of sides){
    for(let k=1;k<rows.length;k++){
      const a=rows[k-1],b=rows[k],q=point(a,s),p=point(b,s)
      m.quad(base(a,s),base(b,s),p,q,0xb6a890,Skin.washed)
    }
    canopyReturn(m,s,width)
  }
}

// Tiled single-pitch canopies over the street windows and the stair
// galleries. The centre of the stair stays open under the cross canopy.
function canopy(m:Model,width:number,run:number,rise:number,lift:number) {
  const pitch=width/Math.round(width/.265)
  const half=(t:number)=>width/2-(lift?pitch*(1-(1-t)**3):0)
  const point=(t:number,u:number):V3=>[u*half(t),rise*(.634*t+.366*t*t)+lift*u**8*(1-t)**2,-run*t]
  const rows=lift?[0,.166,.36,.635,1]:[0,.23,.59,1]
  if(lift)canopyBed(m,point,rows,width,pitch,run)
  else tiledSlope(m,point,rows,jade,2,0xb1a78e,false,width>20?'timber':true)
  m.box(0,rise-.082,-run,half(1)*2+.012,.151,.133,cap)
  if(!lift){
    m.box(0,-.156,-run*.728,width-.032,.317,run*.553,cap,Skin.render)
    for(const s of sides)for(let j=1;j<rows.length;j++){
      const q=point(rows[j-1],s),p=point(rows[j],s)
      m.beam(q,p,.109,cap,5)
      m.quad([q[0],-.196,q[2]],[p[0],-.196,p[2]],p,q,0xb3a68f)
    }
  }
  m.detail(()=>{
    const count=Math.round(width/.265)
    line(count,width-pitch,(x,i)=>{
      // Keep the clay rolls parallel. One shortened roll at each end
      // meets the curved stone cheek on the upper side of the stair.
      const last=lift&&(i===0||i===count-1)?1-Math.cbrt(.5):1
      const color=lift?[0x277a80,0x226e75,0x317c81,0x287885][i%4]:0x318b8e
      const at=(t:number)=>point(t,x/half(t))
      if(lift){
        const lip=at(0)
        const drip=point(0,(x-pitch*.5)/half(0))
        tileEnd(m,[x,lip[1],.039],i?drip:null,at(.101),.091,color)
      }
      const steps=lift?[0,.19,.51,.79,1]:[0,.5,1]
      for(let j=1;j<steps.length;j++){
        const a=steps[j-1]*last,b=steps[j]*last
        m.beam(at(a),at(b),.087,color,lift?7:6,.087,lift?Skin.glazedRoll:Skin.plain)
        if(lift&&j>1&&last===1)m.beam(at(a-.024),at(a+.012),.091,0x245d60,7,.09)
      }
    })
  })
}

export function stairCanopies(m:Model) {
  // The transverse lintel rests between the open landing and the last
  // flight. A gap either side reveals the older roofs when looking up.
  m.at(0,LIBRARY-.235,37.524,0,()=>{
    canopy(m,2*aisle,1.013,.502,0)
    m.box(0,-.506,-1.012,2*aisle,.644,1.751,0xcac1ad,Skin.render,.779)
    m.box(0,-.248,-.094,2*aisle,.14,.147,0x857461)
    m.at(0,0,-2.026,Math.PI,()=>canopy(m,2*aisle,1.013,.502,0))
  })
  for(const s of sides)for(let i=0;i<3;i++) {
    const run=.604,z=(dormDoors[i].z+dormDoors[i+1].z)*.5
    // The last two flights are shorter. The stagger at the gate is
    // long enough for twenty visible rolls, including the short pair.
    m.at(s*(aisle-run),LIBRARY-.044,z,-s*Math.PI/2,
      ()=>canopy(m,i===0?5.205:4.482,run,.653,.155))
  }
}

function wing(m:Model,s:number,outside:boolean) {
  const back=outside&&s<0?westBack:30.59,front=66.56,breakZ=archBack
  const extent=outside?outer:27-aisle
  const width=extent-half,wall=s*(extent-.097),centre=s*(extent+half)/2
  const block=(a:number,b:number,limit:number,start=half)=>{
    m.box(s*(start+limit)/2,street-.853,(a+b)/2,limit-start,-street+.853,b-a,plaster,Skin.ashlar,.775,true)
  }
  const recess=doorDepth+.044
  // Leave a pocket for the window returns at both ends of each well.
  const lining=half+.407,[[north,end],[south,sun]]=wells
  block(back,breakZ,outside?outer:extent-recess,lining)
  for(const [a,b] of [[back,north],[end,south],[sun,breakZ]])block(a,b,lining)
  block(breakZ,front,outside?outer:19.178)
  if(!outside) {
    // A cut-back in the otherwise solid wing makes room for each doorway.
    m.box(s*(extent-recess/2),-.059,(back+breakZ)*.5,recess+.012,.081,breakZ-back,plaster)
    m.box(s*(extent-recess/2),-3.349,back+.133,recess+.012,3.357,.273,plaster,Skin.render)
  }
  // The first landing follows the attic wall, with no paving lip
  // suspended over the well above the inner arch.
  const landingEnd=outside?front:breakZ
  m.slab(centre,.045,(back+landingEnd)/2,width,landingEnd-back,0xd7c9b5,Skin.render)
  if(!outside)m.slab(s*(half+19.178)/2,.045,(landingEnd+front)/2,19.178-half,front-landingEnd,0xd7c9b5,Skin.render)
  const run=57.39-(back+.046)
  m.slab(s*18.46,.054,57.39-run/2,2.31,run,0xece2ce,Skin.paving)
  for(const edge of sides)m.slab(s*18.46+edge*1.174,.058,57.39-run/2,.077,run,cap)
  const to=outside?front:breakZ+.068
  parapet(m,wall,(back+to)/2,to-back,Math.PI/2,.807)
  const last=outside?outer-.204:20.988
  parapet(m,s*(last+half)/2,parapetZ,last-half+.14,0,.834)
  m.box(s*(half+19.17)/2,-.47,66.577,19.17-half,.48,.21,cap)
  if(outside) {
    for(let i=0;i<4;i++)dormWindow(m,s*19.73,(i-4)*storey+.668,66.61,1.115,1.642,i===2,false)
    m.at(s*outer,0,48.5,s*Math.PI/2,()=>{
      line(10,31,(u,i)=>{
        for(let j=0;j<4;j++){
          if(j*storey+2<(16+u*s)*.397)continue
          dormWindow(m,u,(j-4)*storey+.684,.039,i%3===0?1.05:1.341,1.633,j===1&&i%3===1)
        }
      })
    })
  }
}

// Apply the plan to every detail, including recessed bays and window
// reveals generated on approach. Supply the adjusted surface normal to
// the stone and brick projection before the vertex gets quantised.
export class WesternDeck extends Model {
  override vertex(p:V3,n:V3,color:Paint,skin=0,u=0,v=0) {
    const f=this.frame,[x,z]=f.world(p[0],p[2])
    if(x>=westJoint)return super.vertex(p,n,color,skin,u,v)
    const [a,b]=f.local(...dormWorld(x,z)),{c,s}=f
    const [dx,dy,dz]=dormNormal(x,z,c*n[0]+s*n[2],n[1],c*n[2]-s*n[0])
    super.vertex([a,p[1],b],[c*dx-s*dz,dy,c*dz+s*dx],color,skin,u,v)
  }
}

export function dormDeck(m:Model,x:number,index:number) {
  m.at(x,LIBRARY,0,0,()=>{
    const [[a,b],[c]]=wells
    for(const [lo,hi] of [[index?30.59:westBack,a],[b+corridor,c]]){
      m.box(0,street-.87,(lo+hi-.407)/2,w,-street+.87,hi-lo-.407,plaster,Skin.stone,.78,true)
      m.slab(0,.045,(lo+hi)/2,w,hi-lo,0xd8c9b4,Skin.render)
    }
    for(const s of sides)wing(m,s,x*s>60)
    for(const i of [0,1])well(m,i,index)
    sunTerrace(m,index)
    streetFront(m,index)
    m.at(0,-storey+.131,eaveZ,0,()=>canopy(m,w+.026,eaveZ-sunEnd,1.329,0))
  })
}
