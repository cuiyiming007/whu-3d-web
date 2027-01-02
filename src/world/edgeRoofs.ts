import { hippedTiles } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'
import type { EdgeRoof } from './edgeRoofPlan.ts'
import { shade, type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { gable } from './outbuildings.ts'

// Turn a single ridge round the re-entrant corner. Two intersecting
// gables would leave a visible end wall across the valley.
function returnWing(m:Model,club:boolean,paint:number,wall:number){
  const [a,b,c,d,e,f]:V3[]=club?[
    [-28.04,0,-8.52],[-18.76,0,-8.83],[-18.69,0,.39],
    [27.91,0,-.75],[28.06,0,8.84],[-23.44,0,8.82],
  ]:[
    [-14.21,0,-8.36],[-4.23,0,-10.09],[-2.17,0,2.72],
    [14.24,0,2.72],[14.24,0,10.06],[-11.05,0,10.06],
  ]
  const h=club?1.527:.897,skin=club?Skin.flatTile:Skin.sheet
  const tip:V3=club?[-23.4,h,-8.675]:[-9.22,h,-9.225]
  const knee:V3=club?[-21.11,h,4.605]:[-6.598,h,6.39]
  const end:V3=club?[27.985,h,4.045]:[14.24,h,6.39]
  const rim=shade(paint,.736)
  const side=(u:V3,v:V3,r:V3,l:V3)=>{
    const w=Math.hypot(u[0]-v[0],u[2]-v[2])
    m.quad(u,v,r,l,paint,skin,w,Math.hypot(h,(Math.abs(u[0]-v[0])>w/2?u[2]-l[2]:u[0]-l[0])))
  }
  m.tri(b,a,tip,wall)
  side(c,b,tip,knee)
  side(d,c,knee,end)
  m.tri(e,d,end,wall)
  side(f,e,end,knee)
  side(a,f,knee,tip)
  const p=[a,b,c,d,e,f]
  for(let i=0;i<6;i++){
    const u=p[i],v=p[(i+1)%6]
    m.quad(u,v,[v[0],-.214,v[2]],[u[0],-.214,u[2]],rim)
  }
  for(const [u,v] of [[tip,knee],[knee,end],[f,knee],[c,knee]])
    m.beam(u,v,.106,u===c?rim:shade(paint,1.127),6)
}

// On the row to the west of Xingyuan, the light bands actually sit
// out beyond the windows. Leave a gap either side of each pair.
export function balconyPairs(m:Model,b:Block,width:number) {
  const w=width/6-.856
  m.detail(()=>{
    for(let i=0;i<6;i++){
      const x=(i-2.5)*width/6
      for(let j=1;j<b.floors;j++){
        const y=b.y+b.pitch*j
        m.box(x,y-.12,.521,w+.164,.151,1.108,0xb7ad9e)
        m.box(x,y,.987,w,.821,.107,0xe9dfcd,Skin.render,.782)
        m.box(x,y+.826,.984,w+.071,.079,.176,0xb8b3aa)
        for(const s of [-1,1])m.box(x+s*(w/2-.052),y,.467,.109,.837,.954,0xded6c8)
      }
      m.box(x,b.h-.185,.56,w+.324,.172,1.174,0xdcd6ca)
    }
  })
}

export function edgeRoof(m:Model,b:Block,s:EdgeRoof,wall:number) {
  const {frame:f,h,w,d,id}=b
  const {kind,paint}=s
  // OSM rings may begin on either gable. Rotate all asymmetrical
  // footprints to east-positive X before placing the short runs.
  m.at(f.x,h+.533,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    switch(kind){
      case 'garden':
        m.at(0,0,.572,0,()=>hippedTiles(m,w-1.662,9.918,1.996,paint,wall))
        break
      case 'small':
        m.at(-3.512,0,-1.566,0,()=>hippedTiles(m,8.941,8.56,1.477,paint,wall))
        m.at(2.489,.053,1.679,0,()=>hippedTiles(m,11.179,8.432,1.635,paint,wall))
        break
      case 'bays':
        hippedTiles(m,17.408,14.553,2.296,paint,wall)
        for(const k of [-1,1])m.at(k*10.531,.03,2.418,0,()=>
          gable(m,5.608,5.366,.968,paint,wall,Skin.flatTile))
        break
      case 'hip':
        hippedTiles(m,w+.749,d+.863,2.812,paint,wall)
        break
      case 'loggia':
      case 'tile':
      case 'tin': {
        const metal=kind==='tin',rows=kind==='loggia'
        const rise=d*(metal?.097:rows?.16:.177)
        m.at(0,0,rows?.32:0,0,()=>gable(m,w+.679,d+(rows?1.536:.87),rise,paint,wall,metal?Skin.sheet:Skin.flatTile))
        if(rows)m.detail(()=>{
          for(let i=-2;i<=2;i++){
            const x=w*i/5
            m.box(x,.593,-2.883,.64,.722,.65,0xc6b29f,Skin.render)
            m.box(x,1.316,-2.883,.814,.137,.807,0x80695c)
          }
        })
        break
      }
      case 'wing':
      case 'club':
        returnWing(m,kind==='club',paint,wall)
        break
      case 'lean': {
        const west=id==='127192203'
        m.at(west?-6.19:8.05,0,west?0:4.111,0,()=>
          gable(m,west?29.882:15.957,west?13.268:9.897,west?1.02:.741,paint,wall,Skin.sheet))
        break
      }
      case 'patch':
        if(id==='1478891264'){
          m.at(-.978,0,-2.712,0,()=>gable(m,22.556,9.65,.986,paint,wall,Skin.sheet))
          m.at(9.647,.032,1.664,Math.PI/2,()=>gable(m,11.936,5.804,.782,paint,wall,Skin.sheet))
        }else if(id==='1478891271'){
          m.at(4.636,0,0,Math.PI/2,()=>gable(m,15.69,9.987,.835,paint,wall,Skin.sheet))
        }else gable(m,w+.451,d+.579,.917,paint,wall,Skin.sheet)
        break
      case 'dining':
        // The rear plant deck stays exposed between unequal returns.
        m.at(0,0,6.741,0,()=>gable(m,52.563,22.668,1.631,paint,wall,Skin.sheet))
        m.at(-16.698,.076,-10.238,Math.PI/2,()=>gable(m,15.633,11.747,.871,paint,wall,Skin.sheet))
        m.at(21.694,.133,-7.13,Math.PI/2,()=>gable(m,21.507,8.966,.613,0x687472,wall,Skin.sheet))
        break
    }
  })
}
