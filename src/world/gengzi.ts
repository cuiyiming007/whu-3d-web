import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { railing } from './gengziRail.ts'
import { badminton, schoolhouse, entry, half, wing, depth, front, rear } from './gengziPlan.ts'
import { eave, schoolRoof } from './gengziRoof.ts'
import { cornice, courtEnd, courtPorch } from './gengziCourt.ts'
import { edge, type Opening, paint, schoolFace } from './gengziOpenings.ts'

const ash=0x998e7d

function hood(m:Model){
  // The archival entrance had two oval openings and an inscription.
  // The road photograph shows a shutter with a shallow folded hood.
  const iron=0x403e3d
  m.box(0,3.167,.135,2.475,.509,.381,0x665f54,Skin.louver)
  m.box(0,3.67,.262,2.692,.121,.633,ash,Skin.washed)
  m.box(0,3.784,.266,2.741,.111,.668,edge)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*1.104,.047,.052,.077,3.147,.168,iron)
      m.beam([s*1.134,3.378,.181],[s*1.134,3.693,.526],.045,iron)
      m.quad([s*1.345,3.714,.481],[s*1.172,3.253,.361],
        [s*1.172,3.253,.039],[s*1.345,3.714,.02],ash,Skin.render)
    }
    for(let i=0;i<6;i++)m.box(0,3.201+i*.08,.335,2.416,.013,.02,iron)
  })
}

function assemblyHall(m:Model){
  for(const s of sides){
    m.at(0,0,s===1?front:rear,s===1?0:Math.PI,()=>{
      const holes:Opening[]=[]
      line(3,1.716,x=>holes.push([x,5.036,.594,1.237,'light']))
      if(s<0)line(3,5.472,x=>holes.push([x,1.261,1.372,1.878,'window']))
      else holes.push([0,.051,2.194,3.186,'roller'])
      schoolFace(m,half*2,holes)
      m.box(0,4.936,.019,2.549,.097,.346,edge,Skin.render)
      m.box(0,4.894,.053,2.493,.052,.224,0xaba797)
      if(s>0)hood(m)
    })
    m.at(s*half,0,front/2,s*Math.PI/2,()=>{
      const holes:Opening[]=[]
      for(let i=0;i<4;i++){
        const x=s*(1.61+2.751*i-front/2)
        holes.push([x,4.651,1.226,1.502,'slider'],[x,1.352,1.363,1.806,'barred'])
      }
      schoolFace(m,front,holes)
      m.detail(()=>{
        for(const u of [3.168,9.774]){
          const x=s*(u-front/2)
          m.column(x,.312,.132,.074,eave-.556,0x9d9d95,8)
          m.beam([x,eave-.257,.132],[x,eave-.064,.534],.073,0x89877d)
          for(const y of [.728,3.396,5.956])m.box(x,y,.121,.184,.044,.193,ash)
        }
      })
    })
    m.at(s*half,0,(rear-depth)/2,s*Math.PI/2,()=>{
      schoolFace(m,-rear-depth,[[0,1.344,1.386,1.762,'window'],[0,4.572,1.375,1.562,'window']])
    })
  }
}

function wingWalls(m:Model,s:number){
  const w=wing-half,u=s*(wing+half)*.5,blue=s>0
  m.at(u,0,0,0,()=>{
    const holes:Opening[]=[]
    line(4,9.6,(x,i)=>{
      holes.push([x,4.118,1.992,1.576,'fan'])
      if(blue&&i===3){
        holes.push([entry.x-u,entry.floor,entry.wide,entry.soffit-entry.floor,'open'])
        return
      }
      const door=blue?(i===0||i===2):(i===1||i===2)
      holes.push([x,door?.143:1.066,1.986,door?2.805:1.882,'window'])
    })
    schoolFace(m,w,holes,blue)
    if(blue)cornice(m,w)
  })
  m.at(u,0,-depth,Math.PI,()=>{
    const holes:Opening[]=[]
    line(4,9.6,x=>{
      holes.push([x,4.256,1.672,1.511,'window'],[x,1.104,1.703,1.873,'window'])
    })
    schoolFace(m,w,holes,blue)
    if(blue)cornice(m,w)
  })
  m.at(s*wing,0,-depth/2,s*Math.PI/2,()=>{
    if(blue)return courtEnd(m)
    const holes:Opening[]=[]
    line(3,5.891,x=>{
      holes.push([x,4.332,1.363,1.582,'window'],[x,1.156,1.394,1.837,'window'])
    })
    schoolFace(m,depth,holes)
  })
}

export function donghuSchool(m:Model,r:Relief){
  const f=schoolhouse
  m.at(f.x,f.base,f.z,f.yaw,()=>{
    assemblyHall(m)
    for(const s of sides)wingWalls(m,s)
    courtPorch(m)
    schoolRoof(m,paint)
    railing(m,r)
    // A badminton court, set at an angle between the wing and the trees.
    m.at(badminton.x,.042,badminton.z,badminton.yaw,()=>{
      m.box(0,-.274,0,6.96,.274,14.46,0x516c85,Skin.court)
      m.slab(0,.008,0,6.1,13.4,0x607491,Skin.court)
      m.detail(()=>{
        const stripe=0xeee3c5
        for(const s of sides){
          for(const z of [1.98,5.94,6.7])m.slab(0,.019,s*z,6.14,.043,stripe)
          for(const x of [2.59,3.05])m.slab(s*x,.019,0,.044,13.44,stripe)
          m.slab(0,.019,s*4.34,.042,4.72,stripe)
        }
      })
    })
  })
  // Paving turns through both openings. The rubber surround fills the
  // wedge between the oblique basketball court and the older masonry.
  const corner=wing+.978,strip=.703
  pave(m,r,f.region([wing,corner,-depth,strip]),.031,0xb0aca2,Skin.paving)
  pave(m,r,f.region([corner,22.29,-depth,strip]),.034,0x639688,Skin.court)
  pave(m,r,f.region([12.994,22.29,strip,4.17]),.034,0x639688,Skin.court)
  for(const [a,b,c,d] of [[-19.2,-4.332,-.022,2.734],[4.263,wing,-.015,strip],
    [-5.728,-4.249,2.734,13.249],[4.252,6.069,strip,13.249],[-5.721,6.079,13.249,15.728]]){
    pave(m,r,f.region([a,b,c,d]),.031,0xb0aca2,Skin.paving)
  }
}
