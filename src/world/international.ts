import { mapped, type Context, hip } from './collegeParts.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2 } from './math.ts'
import { sieEntrance, westTower, teachingPorch, ivory, ash, panel, tile, glass } from './internationalDoors.ts'
import { schoolCorner as c, slant, sieDoor as g, rear, wingWest, top, classroomTop } from './internationalPlan.ts'
import { officeWindow, condenser, coolingUnits } from './campusFittings.ts'
import { tileApron } from './campusEaves.ts'
import { tiledRim } from './tiledRim.ts'

const base=0x9b9991, frame=0x3e4344
const pitch=4.107
const z=slant[0][1],corner=slant[0][0]
function facade(m:Model,w:number,n:number,style:'side'|'plain') {
  const span=(w-.264)/n
  for(const h of [4.197,8.233,9.156])m.box(0,h,.044,w,.164,.253,ivory)
  if(style==='side')m.at(0,13.191,1.018,0,()=>tileApron(m,w+.393,.886,.754,tile,ivory))
  line(n+1,n*span,(x,i)=>{
    if(i>0&&i<n){
      m.box(x,.08,.132,.727,8.131,.318,ash,Skin.smallSlip)
      m.box(x,8.176,.145,.81,1.119,.364,panel,Skin.smallSlip)
      m.box(x,9.17,.259,.978,.126,.351,ivory)
      m.box(x,9.247,.115,.705,3.554,.259,panel,Skin.smallSlip)
    }
    if(i<n)for(let j=0;j<4;j++){
      const wide=j===3
      officeWindow(m,x+span*.5,wide?14.018:.968+pitch*j,span-(wide?.926:1.101),wide?1.886:2.469,4,glass,frame)
    }
  })
}

function classroomWindow(m:Model,x:number,y:number,w:number,h:number,bars=false){
  // Top lights are shaded by an off-white projecting concrete blade.
  officeWindow(m,x,y,w,h,3,glass,frame,.713)
  m.box(x,y+h*.703,.163,w+.222,.107,.446,ivory)
  if(bars)m.detail(()=>{
    line(16,w-.071,u=>m.wall(x+u,y,.125,.019,h*.688,0x565251))
    for(const a of [.476,1.112])m.wall(x,y+a,.132,w,.022,0x565251)
  })
}

function courtyardWindows(m:Model,w:number){
  const span=(w-.244)/12
  m.at(0,13.191,1.018,0,()=>tileApron(m,w+.432,.886,.754,tile,ivory))
  for(const s of sides)m.box(s*(w+5.522)/4,1.219,.071,(w-5.522)/2,.104,.312,ivory)
  for(const y of [4.607,5.621,8.678,9.587])
    m.box(0,y,.071,w,.104,.312,ivory)
  for(let i=-6;i<=6;i++){
    const x=i*span
    if(i>-6&&i<6){
      const low=i===0?6.241:.098
      m.box(x,low,.167,1.286,8.727-low,.318,panel,Skin.smallSlip)
      m.box(x,8.734,.178,1.373,.857,.364,panel,Skin.smallSlip)
      m.box(x,9.583,.231,1.469,.138,.418,ivory)
      m.box(x,9.722,.115,.885,3.042,.259,ash,Skin.smallSlip)
      m.detail(()=>{
        for(const s of sides)m.tri([x,8.941,.367],[x+s*.101,9.058,.367],[x,9.201,.367],0x948d86)
      })
      if(i===-4||i===-2||i===2||i===4)m.at(x,0,.241,0,()=>condenser(m,0,10.125))
    }
    if(i===6)continue
    const u=x+span/2
    if(i!==-1&&i!==0)classroomWindow(m,u,1.396,span-1.414,2.39,true)
    classroomWindow(m,u,5.687,span-1.42,2.405)
    classroomWindow(m,u,9.836,span-1.003,2.223)
    officeWindow(m,u,14.079,span-.882,1.731,4,glass,frame,.706)
    if([-6,-3,3,5].includes(i))condenser(m,u-.22,4.754)
  }
}

// Nine pairs of windows across the upper storey continue over the
// through-passage. Their divisions do not line up with the lower piers.
function eastWindows(m:Model){
  const length=c.z-z,d=c.back-z
  m.at(c.x,0,c.z,Math.PI/2,()=>{
    const mid=c.z-c.back+d*.5,step=d/7
    m.at(length/2-.563,12.739,1.183,0,()=>tileApron(m,length+1.283,1.087,.796,tile,ivory,1.113))
    m.box(length/2,12.293,.524,length+.063,.215,1.171,ivory)
    for(const y of [4.079,8.237,8.961])m.box(mid,y,.044,d,.149,.255,ivory)
    for(let i=0;i<7;i++){
      const x=c.z-c.back+step*i
      m.box(x,.078,.129,1.254,8.097,.373,panel,Skin.smallSlip)
      m.box(x,8.17,.186,1.356,.804,.446,panel,Skin.smallSlip)
      m.box(x,8.975,.243,1.459,.107,.516,ivory)
      m.box(x,9.078,.142,1.083,3.301,.356,panel,Skin.smallSlip)
      m.detail(()=>{
        for(const s of sides)m.tri([x,8.409,.416],[x+s*.085,8.558,.416],[x,8.683,.416],0x92867b)
      })
      const u=x+step*.5
      for(let j=0;j<3;j++){
        const y=.791+j*4.227
        classroomWindow(m,u,y,step-(j===2?1.122:1.312),2.415,j===0)
        if((!j&&i%5===0)||(j===1&&(i===0||i===3||i===4||i===6)))condenser(m,u-.523,y+.026,i===0?2:1)
      }
      if([0,3,4].includes(i))m.at(x,0,.361,0,()=>condenser(m,0,9.644,i===0?3:2))
    }
    for(let i=0;i<9;i++){
      const x=(i+.5)*length/9
      officeWindow(m,x,13.679,2.69,1.371,3,glass,frame,.687)
      officeWindow(m,x,15.479,2.69,.717,3,glass,frame,.981)
    }
  })
}

function northWing(m:Model){
  const a=wingWest,w=corner-a
  m.box((a+corner)*.5,-1.43,(rear+z)*.5,w,top+1.403,z-rear,ash,Skin.smallSlip)
  m.box((a+corner)*.5,-.631,(rear+z)*.5,w+.062,.912,z-rear+.052,base,Skin.granite)
  const l=corner-c.x,center=(c.x+corner)*.5
  m.at(center,0,z,0,()=>courtyardWindows(m,l))
  m.at(g.x,0,z,0,()=>sieEntrance(m))
  m.at((a+corner)*.5,0,rear,Math.PI,()=>facade(m,w,17,'side'))
  const cap:V2[]=[[a,z],...slant.slice(0,-1),[a,rear]]
  tiledRim(m,cap,top,.851,1.016,0,tile,ivory,0xb6b1a7,true,{cast:true})
  m.at(23.691,top+.052,-20.116,Math.PI/2,()=>{
    m.box(0,0,0,5.488,1.406,3.612,ash,Skin.smallSlip)
    m.box(0,1.388,0,5.692,.126,3.88,panel)
  })
  m.at(-30.9,top+.062,-19.84,0,()=>coolingUnits(m,6))
  // Four outward faces along the fold at the east end.
  for(let j=0;j<slant.length-2;j++){
    const [u,v]=slant[j],[x,b]=slant[j+1]
    const width=Math.hypot(x-u,b-v)
    m.at((u+x)*.5,0,(v+b)*.5,Math.atan2(v-b,x-u),()=>{
      m.wall(0,-1.011,0,width,top+1.011,ash,Skin.smallSlip)
      if(width>6)facade(m,width,Math.round(width/3.914),j===0?'side':'plain')
    })
  }
  m.at((corner+30.005)/2,0,rear,Math.PI,()=>{
    m.wall(0,-1,0,30.005-corner,top+1,ash,Skin.smallSlip)
    for(let j=0;j<4;j++)officeWindow(m,0,.972+j*pitch,2.861,2.365,4,glass,frame)
  })
}

function classrooms(m:Model){
  const left=wingWest,r=c.x
  m.box((r+left)/2,-1,(c.back+z)*.5,r-left,classroomTop+.97,c.back-z,ash,Skin.smallSlip)
  m.box((c.inside+left)/2,-1,(c.back+c.z)*.5,c.inside-left,classroomTop+.967,c.z-c.back,ash,Skin.smallSlip)
  m.box((r+c.inside)*.5,12.259,(c.back+c.z)/2,r-c.inside,classroomTop-12.278,c.z-c.back,ash,Skin.smallSlip)
  eastWindows(m)
  m.at((r-32.684)*.5,0,c.z,0,()=>{
    m.at(.466,12.739,1.183,0,()=>tileApron(m,13.629,1.087,.796,tile,ivory,0,1.113))
    m.box(0,12.293,.524,12.267,.215,1.171,ivory)
    for(let j=0;j<3;j++){
      const y=j*3.956+1.363
      officeWindow(m,-3.946,y,2.113,2.128,2,glass)
      m.box(-3.946,y+1.599,.157,2.286,.137,.432,ivory)
    }
    m.wall(-1.397,15.026,.063,.864,.463,0x3c423e,Skin.glass)
  })
  m.at(left,0,(16.96+rear)*.5,-Math.PI/2,()=>facade(m,16.96-rear,10,'side'))
  // End the low roof inside the taller stair block. Continuing its
  // south-west corner would leave a strip of green tile over a landing.
  const plan:V2[]=[[-35.16,c.z],[r,c.z],[r,z],[left,z],[left,19.941],[-35.16,19.941]]
  tiledRim(m,plan,classroomTop,.866,.912,0,tile,ivory,0xada79e,true,{cast:true})
  teachingPorch(m)
  westTower(m)
}

export function international(ctx:Context) {
  const {m,site}=ctx
  northWing(m)
  classrooms(m)
  // Keep the small block by the foreign student residences at its own
  // outline. No current faculty name is attached to its doorway.
  const h=mapped(ctx,{floors:3,pitch:3.67,bay:3.09,material:0xddd5c6,stone:panel},1)
  const [u,v]=site.local(891.7,483.2)
  m.at(u,0,v,-.181-site.yaw,()=>{
    hip(m,-6.44,h,-.908,17.334,16.96,2.635,0x646f61)
    hip(m,8.57,h,.084,12.411,13.567,2.437,0x5d776b)
    m.at(5.36,0,10.39,0,()=>{
      for(const s of sides)m.box(2.227*s,0,.832,.377,3.466,.43,ivory)
      m.box(0,3.358,.547,5.371,.41,1.638,panel)
      m.wall(0,.1,.11,3.645,2.96,0x2d4042,Skin.glass,4,2)
    })
  })
}
