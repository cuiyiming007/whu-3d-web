import { type Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { entry, depth, wing } from './gengziPlan.ts'
import { casement, edge, ivory, type Opening, schoolFace } from './gengziOpenings.ts'
import { eave } from './gengziRoof.ts'

// The narrow white band on the court wing has a row of shallow V-shaped
// corbels. Each pair falls from the higher course and returns to it.
export function cornice(m:Model,w:number){
  const y=eave-.683
  m.box(0,y,.055,w,.426,.171,ivory,Skin.render)
  m.box(0,y+.361,.104,w,.077,.217,edge)
  m.box(0,y+.301,.158,w,.058,.147,ivory)
  m.detail(()=>{
    const count=Math.round(w/.518),dx=w/count
    for(let j=0;j<count;j++){
      const x=dx*(j+.5)-w/2
      for(const s of sides){
        m.beam([x,y+.097,.151],[x+s*dx/2,y+.214,.151],.053,edge,4)
        m.beam([x,y+.13,.171],[x+s*dx/2,y+.247,.171],.041,ivory,4)
      }
    }
  })
}

// Stand on the playing field looking towards the short end. The upper
// barred pair is directly above the lower pair by the open doorway.
export function courtEnd(m:Model){
  const holes:Opening[]=[[-depth/2-entry.z,entry.floor,entry.side,entry.soffit-entry.floor,'open']]
  for(const x of [-.543,2.346])holes.push([x,1.268,1.249,1.355,'slit'])
  holes.push([-.543,4.524,1.248,1.333,'slit'])
  schoolFace(m,depth,holes,true)
  cornice(m,depth)
  m.detail(()=>{
    for(const x of [-1.573,3.911]){
      m.column(x,.038,.115,.05,6.658,ivory,8)
      m.beam([x,eave-.254,.112],[x,eave-.081,.384],.053,ivory)
      for(const y of [.633,3.817,6.207])m.box(x,y,.104,.128,.053,.146,edge)
    }
    for(const y of [1.485,2.277]){
      m.box(3.775,y,.291,.938,.687,.486,0xc9c5b6,Skin.compressor)
      for(const s of sides)m.box(3.775+s*.29,y-.066,.214,.067,.071,.551,0x6c685e)
    }
    m.box(-4.065,3.07,.106,.297,.473,.237,0xababa4)
    m.column(-3.963,3.578,.168,.043,.653,ivory,7)
    m.beam([-3.963,4.194,.17],[-3.322,4.194,.421],.042,ivory,6)
    m.column(-3.32,4.012,.422,.104,.161,ivory,9)
    m.ellipsoid(-3.32,4.017,.422,.091,.106,.091,0x57544f,9,5)
    for(const x of [-3.876,-2.352])m.box(x,3.639,.147,.206,.102,.347,0x4c4842)
  })
}

export function courtPorch(m:Model){
  const {x,z,wide,side,wall,returnX,back,floor,soffit}=entry
  const mid=(returnX+wing)/2,w=wing-returnX,h=soffit-floor
  const sideWall=0xa6a390,inside=0xb4b1a1
  m.box(mid,-.019,back/2,w,.019+floor,-back,0xb3a592,Skin.paving)
  m.box(mid,soffit,back/2,w,.198,-back,0xa6a093,Skin.render)
  m.at(mid,0,back,0,()=>{
    m.wall(0,floor,0,w,h,inside,Skin.render)
    m.wall(0,floor,.024,w,1.153,0xbcbda7,Skin.render)
    m.wall(0,floor,.044,w,.146,0x655649)
    m.box(-.086,1.199,.044,1.687,1.502,.108,0x726b5d)
    m.at(-.086,1.264,.209,0,()=>casement(m,1.563,1.345,.104,true,true))
  })
  m.at(returnX,floor,back/2,Math.PI/2,()=>{
    m.wall(0,0,0,-back,h,sideWall,Skin.render)
    m.wall(0,0,.03,-back,.158,0x625349)
    m.wall(0,1.323,.042,.238,.561,0x885d42)
  })
  // The red cabinet sits against the return, clear of both doorways.
  m.detail(()=>{
    m.box(17.207,floor,-2.532,.611,.643,.389,0xa43726,Skin.metal)
    m.box(17.207,floor+.631,-2.532,.646,.06,.413,0xb43d2a)
    for(const s of sides){
      m.wall(17.207+s*.149,floor+.064,-2.329,.269,.514,0xb03b29)
      m.wall(17.207+s*.147,floor+.337,-2.322,.067,.162,0xe6c59c)
    }
  })
  const inner=(l:number,r:number,x:number,d:number)=>{
    const a=x-d/2,b=x+d/2
    m.wall((a+l)/2,0,0,a-l,h,sideWall,Skin.render)
    m.wall((b+r)/2,0,0,r-b,h,sideWall,Skin.render)
  }
  m.at(0,floor,-wall,Math.PI,()=>inner(-wing,-returnX,-x,wide))
  m.at(wing-wall,floor,0,-Math.PI/2,()=>inner(back,0,z,side))
}
