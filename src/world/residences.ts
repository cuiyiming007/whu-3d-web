import { Model, Skin } from './mesh.ts'
import { boundsOf, shade, type V2, type V3 } from './math.ts'
import { facade, glass, line, sides, stairs, walnut, windowBay } from './details.ts'
import { HOUSE_18_ID, HOUSE_19_ID, villaIds, type CampusData, type Relief } from './terrain.ts'
import { doors, house6, house18 } from './collegeSites.ts'

const limestone=0xede5cc, ashlar=0xaaa397, redwood=0x763f34

/** Low hipped roofs like those of the houses on the southern slope. */
function tiledRoof(m: Model,w:number,d:number,h:number,clay:number) {
  const a=w/2+.77,b=d/2+.75, ridge=Math.max(.12,a-b*.79)
  const t=h+Math.min(3.4,b*.53)
  m.box(0,h-.28,0,a*2,.28,b*2,walnut)
  m.beam([-ridge,t,0],[ridge,t,0],.104,shade(clay,1.24),6)
  for(const s of sides) m.at(0,0,0,s>0?0:Math.PI,()=>{
    const p:V3=[-a,h,b],q:V3=[a,h,b],r:V3=[ridge,t,0],u:V3=[-ridge,t,0]
    m.quad(p,q,r,u,clay,Skin.roof,2*a,b,.9)
    m.tri(q,[a,h,-b],r,clay,Skin.roof)
    m.beam(q,r,.112,shade(clay,1.19))
    m.beam(p,u,.112,shade(clay,1.19))
    m.detail(()=>{
      m.box(0,h-.16,b,2*a,.1,.11,redwood)
      line(Math.ceil(a*2.6),a*2-.42,x=>m.box(x,h-.41,b-.3,.095,.17,.58,walnut))
    })
  })
}

/** Recessed ground-floor arch with a narrow white band lining its curve. */
function opening(m:Model,span:number,brick:number) {
  const r=span*.5-.36,spring=2.93-r,edge=span/2
  for(const s of sides){
    m.box(s*(edge-.18),-.26,0,.36,3.79,.48,brick,Skin.brick,.78)
    m.box(s*(edge-.18),-.36,0,.39,1.08,.52,ashlar,Skin.stone)
    m.box(s*(edge-.18),.72,0,.43,.12,.58,limestone)
  }
  const arc=(i:number,rad:number,z:number):V3=>[rad*Math.cos(i*Math.PI/12),spring+rad*Math.sin(i*Math.PI/12),z]
  for(let j=0;j<12;j++) {
    const u=arc(j+1,r,.24),v=arc(j,r,.24)
    m.quad(u,v,[v[0],3.53,.24],[u[0],3.53,.24],brick,Skin.brick)
    m.quad(v,u,arc(j+1,r,-.24),arc(j,r,-.24),shade(brick,.72))
    m.quad(arc(j+1,r,.26),arc(j,r,.26),arc(j,r+.13,.26),arc(j+1,r+.13,.26),limestone)
  }
}

function balconyRail(m: Model, span:number, y:number) {
  const length=span-.61
  m.box(0,y,0,length,.18,.21,limestone)
  m.box(0,y+.91,0,length,.15,.23,limestone)
  const n=Math.round(length/.24)
  line(n,length-.16,x=>m.box(x,y+.17,0,.103,.77,.107,limestone))
}

function porch(m:Model,width:number,depth:number,brick:number,stories:number,cap:boolean) {
  m.box(0,-4,-depth/2,width,4.1,depth,ashlar,Skin.stone)
  m.at(0,0,-.24,0,()=>opening(m,width,brick))
  for(const s of sides) m.at(s*(width/2-.24),0,-depth/2,s*Math.PI/2,()=>{
    opening(m,depth,brick)
    for(let k=1;k<stories;k++)balconyRail(m,depth,k*3.19+.18)
  })
  for(let k=1;k<stories;k++) {
    const f=k*3.19+.18
    m.box(0,f-.23,-depth/2,width+.14,.25,depth+.16,limestone)
    balconyRail(m,width,f)
    for(const s of sides)m.box(s*(width/2-.34),f,-.25,.66,3.22,.52,brick,Skin.brick)
  }
  if(cap)m.box(0,.18+stories*3.19-.23,-depth/2,width+.18,.26,depth+.24,shade(limestone,.8))
}

/** The No. 18 south loggia has three bays under one continuous roof.
 * Only the front piers divide the bays, so one can walk across the porch. */
function loggia(m:Model,w:number,d:number,depth:number,brick:number) {
  const z=d/2, end=w/2-.53
  const piers=[-end,-2.9,2.9,end]
  m.box(0,-1.4,z-depth/2,w,1.5,depth,ashlar,Skin.stone)
  for(const u of piers) {
    m.box(u,.08,z-.33,1.06,9.61,.67,brick,Skin.brick,.67)
    m.box(u,.08,z-.33,1.13,.78,.78,ashlar,Skin.stone)
    m.box(u,1.43,z-.33,1.16,.12,.78,limestone)
  }
  for(const h of [3.45,6.64]) {
    m.box(0,h-.24,z-depth/2,w,.24,depth-.26,limestone)
    for(const s of sides)m.at(s*end,0,z-depth/2,s*Math.PI/2,()=>balconyRail(m,depth,h))
  }
  for(let i=0;i<3;i++) {
    const a=piers[i],b=piers[i+1],center=(a+b)/2
    const arc=(k:number,r:number,v:number):V3=>{
      const angle=k*Math.PI/20
      return [center+((b-a-1.06)/2+r)*Math.cos(angle),1.49+(1.53+r)*Math.sin(angle),v]
    }
    for(let k=0;k<20;k++){
      const l=arc(k+1,0,z),r=arc(k,0,z),p=arc(k,0,z-.66),q=arc(k+1,0,z-.66)
      m.quad(l,r,[r[0],3.45,z],[l[0],3.45,z],brick,Skin.brick)
      m.quad(p,q,[q[0],3.31,q[2]],[p[0],3.31,p[2]],brick,Skin.brick)
      m.quad(r,l,q,p,shade(brick,.69))
      m.quad(arc(k+1,0,z+.023),arc(k,0,z+.023),arc(k,.19,z+.023),arc(k+1,.19,z+.023),limestone)
    }
    m.at(center,0,z-.16,0,()=>{
      balconyRail(m,b-a-.31,3.45)
      balconyRail(m,b-a-.31,6.64)
    })
  }
  m.box(0,4.35,z,w+.27,.16,.28,limestone)
  m.ellipsoid(2.9,6.01,z+.04,.34,.34,.06,limestone,12,6)
  m.ellipsoid(2.9,6.01,z+.064,.302,.302,.06,0x234775,12,6)
  m.label(2.9,6.01,z+.13,.49,.52,'18','#ffffff','transparent')
  const {front,width,rise,run,landing,localFrame:f}=doors.aais
  m.at(f.x,0,f.z,f.yaw,()=>{
    stairs(m,0,.087,front,width,rise,run,1)
    m.box(0,.087,landing/2,width,rise,landing,ashlar,Skin.stone)
    m.box(0,.24,.51,1.61,2.69,.28,redwood)
    for(const s of sides){
      m.wall(s*.35,.43,.66,.61,1.03,walnut,Skin.grille,2,2)
      m.wall(s*.35,1.62,.66,.61,1.14,glass,Skin.glass,2,3)
      m.box(s*.107,1.2,.69,.036,.43,.062,0xd3b577)
    }
    m.label(-1.64,1.98,.48,1.41,.44,'前沿交叉学科研究院','#4d4136','#e9d5ad')
  })
}

function house(m: Model,id:string,w:number,d:number,index:number) {
  const cornerPorches=id===HOUSE_19_ID
  const arcade=id===HOUSE_18_ID
  const sixth=id===house6.blocks[0]
  const single=id==='1460728032'
  const stories=cornerPorches||arcade||single||id==='1037341276'||id==='1383212281'?3:2
  const verandah=cornerPorches||single||arcade
  const depth=verandah?Math.min(3.7,d*.43):0
  const width=cornerPorches?4.62:single?3.45:w/3
  const brick=[0xa8a39b,0x9b9991,0x9b9998,0xb2aca2][index%4]
  const cap=[0x925940,0x875647,0xa3694c,0x8c5948][index%4]
  const height=stories*3.19+.38
  if(cornerPorches) {
    m.box(0,-.26,5.84,21.71,.346,8.24,0xcebf9f,Skin.paving)
    m.box(0,-.26,13.49,2.46,.324,7.1,0xcabea4,Skin.paving)
    for(const s of sides){
      m.box(s*5.92,-.2,10.11,9.34,.354,.3,limestone)
      m.box(s*1.33,-.2,12.36,.2,.317,4.58,ashlar)
    }
  }
  m.at(0,0,-depth/2,0,()=>{
    m.box(0,-7,0,w,height+7,d-depth,brick,Skin.brick,.63,true)
    m.box(0,-6.8,0,w+.19,7.47,d-depth+.19,ashlar,Skin.stone,.7,true)
    m.box(0,3.18,0,w+.21,.159,d-depth+.21,limestone)
    m.box(0,height-.56,0,w+.16,.28,d-depth+.16,shade(brick,.79))
    facade(m,w,d-depth,(span,side)=>{
      const count=side%2?Math.max(2,Math.floor(span/3.33)):arcade?5:verandah?6:Math.max(3,2*Math.floor(span/7.1)+1)
      line(count,span-2.97,(x,i)=>{
        for(let k=0;k<stories;k++){
          const base=k*3.19+.18
          const door=!side&&!k&&(cornerPorches?i===0||i===count-1:i===Math.floor(count/2))
          if(door){
            if(arcade||sixth)continue
            m.wall(x,.11,.14,1.31,2.61,redwood)
            m.wall(x,1.97,.15,1.08,.66,glass,Skin.glass,4,2)
            m.wall(x,.34,.15,1.04,1.49,walnut,Skin.grille,5,4)
            continue
          }
          const y=base+(k===0?.91:.63)
          windowBay(m,x,y,0,k===0?1.16:1.34,k===0?1.26:1.81,redwood,3,3,false)
          m.detail(()=>{
            m.box(x,y-.13,.07,1.49,.13,.23,limestone)
            m.box(x,y,.094,.059,k===0?1.26:1.81,.05,redwood)
          })
        }
      })
    })
    if(!arcade)tiledRoof(m,w,d-depth,height,cap)
    const x=w*.31
    m.box(x,height-.81,-.47,1.06,4.22,.73,shade(brick,.88),Skin.brick)
    m.box(x,height+3.35,-.47,1.27,.19,.97,ashlar)
  })
  if(sixth){
    const {localFrame:f,width,run,rise,front,landing}=doors.guoxue
    m.at(f.x,0,f.z,0,()=>{
      const h=.087+rise
      stairs(m,0,.087,front,width,rise,run,3,false,-.15)
      m.box(0,-.25,landing/2,width,h+.25,landing,ashlar,Skin.stone)
      m.box(0,h,.23,2.2,2.55,.66,limestone,Skin.stone)
      m.box(0,h,.59,1.71,2.34,.12,redwood)
      for(const s of sides){
        m.wall(s*.395,h+.19,.656,.71,.9,walnut,Skin.grille,3,3)
        m.wall(s*.395,h+1.21,.657,.71,.99,glass,Skin.glass,2,3)
        m.box(s*1.28,h,1.44,.18,2.35,.18,walnut)
      }
      m.box(0,2.87,.89,3.3,.16,1.96,walnut)
      m.at(0,0,.83,0,()=>tiledRoof(m,2.34,.86,3.19,cap))
      m.label(1.59,2.29,.09,.47,.42,'6','#ffffff','#234775')
    })
  } else if(arcade){
    loggia(m,w,d,depth,brick)
    tiledRoof(m,w,d,height,cap)
  } else if(verandah) {
    const centers=cornerPorches?[-w/2+width/2,w/2-width/2]:single?[w/2-width/2]:[-width,0,width]
    for(const x of centers)m.at(x,0,d/2,0,()=>porch(m,width,depth,brick,stories,cornerPorches))
    if(!cornerPorches)m.at(single?centers[0]:0,0,d/2-depth*.5,0,()=>tiledRoof(m,single?width:w,depth,height,cap))
  }
}

export function residences(m: Model,data:CampusData,relief:Relief) {
  let i=0
  for(const [id,,p] of data.buildings){
    if(!villaIds.has(id)||p.length!==4)continue
    const {x,z}=boundsOf(p)
    const edge=(i:number):V2=>[p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]]
    const a=edge(0),b=edge(1),la=Math.hypot(...a),lb=Math.hypot(...b)
    const [dx,dz]=la>lb?a:b
    const yaw=Math.atan(-dz/dx)
    const build=()=>house(m,id,Math.max(la,lb),Math.min(la,lb),i++)
    const site=id===HOUSE_18_ID?house18:id===house6.blocks[0]?house6:null
    if(site)m.at(site.x,site.base,site.z,site.yaw,build)
    else m.at(x,relief.height(x,z),z,yaw,build)
  }
}
