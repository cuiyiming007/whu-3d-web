import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { booth, boothFloor, mainBank } from './meicaoPlan.ts'

const plaster=0xeddcc0,band=0x798188,base=0x566879
const frame=0x644441,glass=0x344246
const radius=booth.w/2,origin=-booth.bow,floor=2.736,top=6.853
const point=(a:number,y:number,r=radius):V3=>[r*Math.sin(a),y,origin+r*1.061*Math.cos(a)]
const finish=(m:Model,x:number,y:number,z:number,w:number,h:number,bars=false)=>{
  m.wall(x,y,z,w,h,glass,Skin.glass,bars?3:2,bars?5:1)
  m.detail(()=>{
    for(const s of sides){
      m.wall(x+s*w/2,y,z+.023,.064,h,frame)
      m.wall(x,y+(s>0?h-.027:0),z+.024,w,.057,frame)
    }
    if(bars){
      line(9,w-.065,a=>m.wall(x+a,y,z+.043,.019,h,frame))
      line(4,h-.552,b=>m.wall(x,y+h/2+b,z+.057,w,.034,frame))
    }else m.wall(x,y+h*.789,z+.03,w,.043,frame)
  })
}

/** The projection ports sit at alternating heights. Return each reveal
 * back to a dark internal window instead of drawing dots on the cylinder. */
function bow(m:Model) {
  const strip=(a:number,b:number,y:number,h:number,color=plaster)=>{
    m.quad(point(a,y),point(b,y),point(b,h),point(a,h),color,Skin.render,(b-a)*radius,h-y,.966)
  }
  const rim:V2[]=[[-radius,-booth.d]]
  // The fourth port was widened after the earlier pictures. Keep the
  // other five openings small and recessed, with their original spacing.
  const slots=[-.483,-.342,-.147,.019,.203,.345]
  let last=-Math.PI/2
  const arc=(a:number,b:number)=>{
    const [x,,z]=point(a,0)
    rim.push([x,z])
    strip(a,b,top,top+.257,band)
  }
  for(let j=0;j<=slots.length;j++){
    const center=slots[j]??0,wide=j===3,h=wide?.108:.042
    const a=j<slots.length?center-h:Math.PI/2,b=center+h
    const n=Math.ceil((a-last)/.11)
    for(let k=0;k<n;k++){
      const l=last+(a-last)*k/n,r=last+(a-last)*(k+1)/n
      strip(l,r,floor,top)
      arc(l,r)
    }
    if(j===slots.length)break
    const y=wide?4.229:j%2?4.378:4.641,t=y+(wide?.483:.322),r=radius-.238
    strip(a,b,floor,y)
    strip(a,b,t,top)
    arc(a,b)
    for(const v of [y,t]){
      const l=v===y?a:b,q=v===y?b:a
      m.quad(point(l,v),point(q,v),point(q,v,r),point(l,v,r),0xb29e85)
    }
    for(const v of [a,b]){
      const l=v===a?r:radius,q=v===a?radius:r
      m.quad(point(v,y,l),point(v,y,q),point(v,t,q),point(v,t,l),0xa69987)
    }
    m.quad(point(a,y,r),point(b,y,r),point(b,t,r),point(a,t,r),wide?0x354049:0x282728)
    if(wide){
      for(const k of [a+.007,center,b-.007])m.beam(point(k,y,r+.027),point(k,t,r+.027),.018,band,4)
      for(const v of [y,t-.057,t])m.beam(point(a,v,r+.032),point(b,v,r+.032),.024,band,4)
    }
    last=b
  }
  rim.push([radius,origin],[radius,-booth.d])
  m.polygon(rim,top+.257,0x8c8a7d,Skin.membrane)
  for(let i=2;i<rim.length;i++)
    m.tri([0,floor,origin],[rim[i][0],floor,rim[i][1]],[rim[i-1][0],floor,rim[i-1][1]],0xb4a890)
  // A pair of rain hoods and two sets of windows turn around the curve.
  for(const sign of sides){
    for(const [a,w] of [[.995,.619],[1.256,1.071]]){
      const angle=a*sign,[x,,z]=point(angle,0)
      m.at(x,0,z,angle,()=>finish(m,0,4.01,.025,w,1.675,true))
    }
    const angle=sign*.745,[x,,z]=point(angle,0)
    m.at(x,0,z,angle,()=>{
      m.box(0,5.238,.211,.539,.465,.47,0x968979,Skin.render)
      m.wall(0,5.277,.451,.46,.372,0x374141,Skin.louver)
      m.box(0,5.663,.249,.785,.058,.721,0xe3cfaa)
      m.box(0,5.207,.224,.647,.062,.558,0xe3cfaa)
    })
  }
}

function cabin(m:Model) {
  const front=-booth.front,d=booth.d+front,w=2*booth.baseHalf
  m.box(0,-.084,front-d/2,w,floor+.086,d,0xd2bfa0,Skin.render,.79)
  m.box(0,-.094,front-d/2,w+.074,.934,d+.062,base,Skin.render)
  m.box(0,-.027,(origin-booth.d)/2,booth.w,floor+.026,booth.d+origin,0xd7c8b0,Skin.render,.86)
  m.box(0,floor,(origin-booth.d)/2,booth.w,top-floor+.124,booth.d+origin,plaster,Skin.render)
  for(const u of [-2.06,0,2.06])m.box(u,floor-.143,-.137,.216,.154,1.374-Math.abs(u)*.309,0xb4a48e)
  m.box(0,-.04,(origin-booth.d)/2,booth.w+.086,.88,booth.d+origin+.038,base)
  for(const s of sides) {
    finish(m,s*1.378,.842,front+.052,1.048,1.626,true)
    m.at(s*w/2,0,-2.146,s*Math.PI/2,()=>{
      m.wall(0,.041,.048,.921,2.413,frame,Skin.panel)
      finish(m,0,1.139,.061,.763,1.165,true)
      m.wall(.302,.92,.137,.038,.34,0xe9d196)
    })
    m.at(s*radius,0,-booth.d/2+origin/2,s*Math.PI/2,()=>{
      for(const y of [.842,4.01])finish(m,.607*s,y,.081,1.097,1.659,true)
      m.box(-1.173*s,3.045,.239,.91,.667,.491,0xe2dcc6)
      m.wall(-1.173*s,3.107,.491,.791,.566,0xe2dcc9,Skin.compressor,1,1)
    })
    m.box(s*(radius+.021),top,(origin-booth.d)/2,.068,.257,booth.d+origin,band)
  }
  m.box(0,top,-booth.d,booth.w,.257,.083,band)
  bow(m)
  m.box(0,top+.235,.54,.074,.603,.089,frame)
  m.column(-1.239,top+.256,-5.825,.143,.373,band,8)
  m.at(0,top+.757,.631,0,()=>{
    m.beam([0,-.129,-.31],[0,.015,.061],.126,band,12,.296)
    m.beam([0,.015,.061],[0,.024,.101],.268,0xf5f2d5,12)
  })
}

export function projectionRoom(m:Model){
  const [x,z]=mainBank.world(booth.u,booth.v)
  m.at(x,boothFloor,z,mainBank.yaw+Math.PI,()=>cabin(m))
}
