import { exitA } from './xiaohongshanPlan.ts'
import { zhongkeRoof } from './zhongke.ts'
import { districtRoof } from './districtRoof.ts'
import { stationCover } from './xiaohongshan.ts'
import { yardRoof } from './yardRoofs.ts'
import { wingRoof } from './smallWings.ts'
import { schoolRoof } from './primary.ts'
import { skyline } from './skyline.ts'
import { estateRoof } from './estate.ts'
import { edgeRoof } from './edgeRoofs.ts'
import { westTerrace } from './outbuildingPlan.ts'
import { aboveMoonDeck, outbuildingRoof, westPlatforms } from './outbuildings.ts'
import { localRoof } from './localRoof.ts'
import { boguanDecks, boguanId } from './boguanPlan.ts'
import { boguanRoof } from './boguan.ts'
import { Model, Skin } from './mesh.ts'
import { internationalDorms } from './residencePlan.ts'
import { residenceRoof } from './internationalDorms.ts'
import { mapleFourteen } from './mapleDormPlan.ts'
import { mapleRoof } from './mapleDorms.ts'
import { towerRoof } from './mapleCourt.ts'
import { guiRoof } from './guiDorms.ts'
import { guiyuan } from './guiDormPlan.ts'
import { meiRoof } from './meiDorms.ts'
import { blueEaves, first, fourth, fifth, orientLake, paired, stairBays, thirteen, fourteen } from './lakeDormPlan.ts'
import { firstRoof } from './lakeSteps.ts'
import { lakeRoof } from './lakeNew.ts'
import { tileBand } from './campusEaves.ts'
import { inside, shade, type V2, type V3 } from './math.ts'
import { facing, type Block } from './contextPlan.ts'

const sheet=0x679896
const translucent=0xa2c7c4

export function isGlasshouse(b:Block) {
  return b.info.use==='greenhouse'
}

/** Two pitches with closed gables, an overhanging eave and a ridge. A
 * greenhouse uses the same section, but the bars run up each separate slope. */
function saddle(m:Model,w:number,d:number,rise:number,cap:number,wall:number,glass=false) {
  const a=w*.5,b=d*.5,r=Math.hypot(rise,b)
  const skin=glass?Skin.greenhouse:Skin.flatTile
  const trim=glass?0xe4ebdf:shade(cap,.76)
  m.box(0,-.147,0,w,.147,d,trim)
  for(const s of [0,Math.PI])m.at(0,0,0,s,()=>{
    m.quad([-a,0,b],[a,0,b],[a,rise,0],[-a,rise,0],cap,skin,
      glass?Math.round(w/1.824):w,glass?Math.ceil(r/2):r)
    m.tri([a,0,b],[a,0,-b],[a,rise,0],wall,glass?skin:Skin.render)
  })
  m.box(0,rise-.064,0,w+.086,.161,.24,trim,Skin.plain,1,true)
}

function vault(m:Model,w:number,d:number,rise:number) {
  const a=w*.5,b=d*.5
  const p=(x:number,t:number):V3=>[x,rise*(1-t*t),t*b]
  const n=12
  m.box(0,-.249,0,w,.25,d,0xe4e4d8)
  for(let i=0;i<n;i++){
    const t=1-i*2/n,q=1-(i+1)*2/n
    m.quad(p(-a,t),p(a,t),p(a,q),p(-a,q),sheet,Skin.sheet,w,d/n)
    m.tri(p(a,t),p(a,q),[a,.001,0],0xe0dfcd)
    m.tri(p(-a,q),p(-a,t),[-a,.001,0],0xe0dfcd)
  }
}

/** Only put stair heads on a supported, rectangular slab. The centroid of
 * a U-shaped residence can be outdoors or in the middle of a courtyard. */
export function stairHeads(b:Block){
  const {pts,holes,frame,w,d,style:s}=b
  const out:{x:number,z:number,width:number,depth:number}[]=[]
  if(s.outbuilding||s.mei||s.gui||s.hu||s.feng||paired.has(b.id)||holes.length||pts.length!==4||b.fill<.954||b.floors<3||w<23||d<8.8||s.hillside)return out
  const width=Math.min(w*.124,5.034),depth=Math.min(d*.251,3.52)
  const z=-.274*d
  const x=w*.265
  for(const u of w>45?[-x,x]:[0]){
    if([-1,1].every(i=>[-1,1].every(j=>
      inside(pts,...frame.world(u+i*(width/2+.29),z+j*(depth/2+.29))))))
      out.push({x:u,z,width,depth})
  }
  return out
}

// Mitre the copings towards the slab. Building up each edge as a separate
// centred box used to overhang the light wells and flicker at the corners.
export function terrace(m:Model,b:Block,wall:number,roof:number,apron?:number){
  const {frame:f,h}=b
  // Triangulate the same positions the GPU reads. On long wings a
  // nearly collinear edge can otherwise change winding after upload.
  const local=(ring:V2[])=>ring.map(([x,z])=>f.local(Math.fround(x),Math.fround(z)))
  const deck=h+.074,top=h+.51
  m.at(f.x,0,f.z,f.yaw,()=>m.polygon(local(b.pts),deck,roof,Skin.membrane,b.holes.map(local)))
  for(const [index,ring] of [b.pts,...b.holes].entries()){
    const p=orientLake(b.id,facing(ring,index>0))
    const n=p.map(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],w=Math.hypot(u-x,v-z)
      return [(v-z)/w,(x-u)/w] as V2
    })
    const inset=p.map(([x,z],i)=>{
      const [a,c]=n[(i+p.length-1)%p.length],[u,v]=n[i]
      const offset=1/Math.max(.43,1+a*u+c*v)
      return (y:number,d=.239):V3=>[x+(a+u)*offset*d,y,z+(c+v)*offset*d]
    })
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,c]=p[j],[u,v]=p[i]
      m.quad([a,top,c],[u,top,v],inset[i](top),inset[j](top),wall)
      m.quad(inset[i](deck),inset[j](deck),inset[j](top),inset[i](top),shade(roof,.872),Skin.plain,1,1,.66)
      if(!index&&(apron!==undefined||blueEaves.has(b.id))){
        const w=Math.hypot(u-a,v-c),blue=apron??(paired.has(b.id)?0x466087:0x4b5261)
        const stairs=stairBays(b.id,j,w)
        // At either end retain the mitred corners. Cut back to the
        // stair jambs on the two walls with an arched head.
        const edge=(s:number)=>Math.abs(s)>=w/2?inset[s<0?j:i]:(y:number,d:number):V3=>{
          const [x,z]=b.edges[j].frame.world(s,-d)
          return [x,y,z]
        }
        for(const [l,r] of stairs?.spans??[[-w/2,w/2]]){
          const L=edge(l),R=edge(r)
          m.quad(L(h,-.314),R(h,-.314),R(top+.357,1.556),L(top+.357,1.556),blue,Skin.sheet,r-l,1.94)
          m.quad(L(h-.172,-.314),R(h-.172,-.314),R(h,-.314),L(h,-.314),apron===undefined?0x295078:shade(blue,.79))
          m.quad(R(deck,1.556),L(deck,1.556),L(top+.357,1.556),R(top+.357,1.556),0x7c919e)
        }
      }
    }
  }
}

export function contextRoof(m:Model,b:Block,wall:number,cap:number){
  const {id,h,frame,holes,w,d,info,style:s}=b
  const glass=isGlasshouse(b)
  const deck=h+.51
  const fit=!holes.length&&b.fill>.963
  if(id===exitA)return stationCover(m,b)
  if(s.outer){
    terrace(m,b,wall,cap)
    if(s.outer.kind==='zhongke')return zhongkeRoof(m,b,s.outer)
    return districtRoof(m,b,s.outer)
  }
  if(s.school){
    terrace(m,b,wall,cap)
    return schoolRoof(m,b,wall)
  }
  if(s.skyline){
    terrace(m,b,wall,cap)
    return skyline(m,b,s.skyline)
  }
  if(s.estate){
    terrace(m,b,wall,s.estate.deck)
    return estateRoof(m,b,s.estate,wall,s.estate.deck)
  }
  if(s.edgeRoof){
    terrace(m,b,wall,cap)
    return edgeRoof(m,b,s.edgeRoof,wall)
  }
  if(id===westTerrace){
    terrace(m,b,wall,cap)
    return westPlatforms(m,b)
  }
  if(s.outbuilding?.roof==='deck'){
    terrace(m,b,wall,cap)
    return yardRoof(m,b)
  }
  if(s.outbuilding?.roof==='recess'){
    terrace(m,b,wall,cap)
    return wingRoof(m,b,s.outbuilding)
  }
  if(s.outbuilding?.roof==='lowDeck'){
    terrace(m,b,wall,cap)
    return aboveMoonDeck(m,b)
  }
  if(s.outbuilding)return outbuildingRoof(m,b,s.outbuilding)
  if(s.local?.kind==='service'||s.local?.kind==='westUnion'){
    const {wall,roof}=s.local
    return m.at(frame.x,deck,frame.z,frame.yaw,()=>saddle(m,w+.614,d+1.064,2.644,roof,wall))
  }
  if(s.local){
    terrace(m,b,s.local.wall,s.local.roof)
    return localRoof(m,b)
  }
  if(id===boguanId){
    const {upper,lower,height}=boguanDecks(b)
    terrace(m,{...b,pts:upper},0xded5c5,0x837f73)
    terrace(m,{...b,pts:lower,h:height},0xc4baab,0x908b7e)
    return boguanRoof(m,b)
  }
  if(internationalDorms.has(id)){
    terrace(m,b,wall,cap)
    return residenceRoof(m,b)
  }
  if(s.feng){
    terrace(m,b,wall,cap)
    return id===mapleFourteen?towerRoof(m,b):mapleRoof(m,b)
  }
  if(s.gui){
    if(!guiyuan(b.info.name!).modern)terrace(m,b,wall,cap)
    return guiRoof(m,b)
  }
  if(s.mei){
    if(!s.meiOld)terrace(m,b,wall,cap)
    return meiRoof(m,b)
  }
  if(id===first)return firstRoof(m,b)
  if(id===fourth||id===fifth){
    m.at(frame.x,deck,frame.z,frame.yaw,()=>{
      m.box(0,-.302,0,w+.953,.308,d+.974,0xb5a99c,Skin.render)
      tileBand(m,w+.948,d+.97,w-d*.941,0,d*.207,cap)
      m.box(0,d*.207-.044,0,w-d*.924,.127,.21,shade(cap,.892))
    })
    return
  }
  if(id===thirteen||id===fourteen){
    terrace(m,b,wall,cap)
    return lakeRoof(m,b)
  }
  const roof=info.roof??(glass?translucent:cap)
  const pitch=fit&&(!!info.roof||glass)
  const arch=fit&&s.hall
  if(arch||pitch){
    m.at(frame.x,deck,frame.z,frame.yaw,()=>{
      if(arch)vault(m,w+1.13,d+1.34,d*.137)
      else saddle(m,w+.918,d+.96,Math.min(d*(glass?.205:.164),3.559),roof,wall,glass)
    })
    return
  }
  if(id==='153742405'){
    m.polygon(b.pts,deck,roof,Skin.flatTile)
    // 学生新一栋 has a re-entrant corner. Cover the return separately.
    m.at(frame.x,deck+.12,frame.z,frame.yaw,()=>{
      m.at(3.55,0,-2.593,0,()=>saddle(m,38.7,14.597,1.872,roof,wall))
      m.at(-18.342,.018,1.974,Math.PI/2,()=>saddle(m,16.019,9.02,1.332,roof,wall))
    })
  }else terrace(m,b,wall,roof)
  for(const {x,z,width,depth} of stairHeads(b)){
    const height=1.953
    const [u,v]=frame.world(x,z)
    m.at(u,h+.074,v,frame.yaw,()=>{
      m.box(0,0,0,width,height,depth,wall,Skin.render,.83,true)
      m.box(0,height-.015,0,width+.293,.148,depth+.29,shade(cap,.91))
      m.detail(()=>m.wall(.513,.16,depth*.5+.02,.97,height-.19,0x777977,Skin.louver))
    })
  }
}
