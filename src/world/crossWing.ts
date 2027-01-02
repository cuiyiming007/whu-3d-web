import { Model, Skin } from './mesh.ts'
import { type Cross, glassInset, glassWidth, pier, pitch } from './crossPlan.ts'
import { shedEave, serviceRoof } from './crossRoof.ts'
import { crossDoor } from './crossPorch.ts'
import { lime, ochre } from './villaJoinery.ts'
import { reveal } from './upperMasonry.ts'
import { dampBase, piercedFace, vault } from './villaMasonry.ts'
import { villaOpenings, type Light } from './villaOpenings.ts'

const ash=0xa49677

/** A narrow glazed door at the end of the arcade is separate from the
 * two recessed timber doors. Their landings share the wide stone steps. */
function westArcade(m:Model,p:Cross,brick:number){
  const {side:z,level:y,porch:d,half:a,l,left}=p
  const H=shedEave
  m.at(0,0,z,0,()=>{
    const x=(l+left)/2,w=glassWidth
    piercedFace(m,l,left,H,brick,[[x,y,w,2.122]])
    m.at(x,y,0,0,()=>reveal(m,w,2.122,glassInset+.076,brick))
    m.box(x,y-.071,-.129,w+.009,.071,.263,ash,Skin.stone)
    m.box(x,y-.044,-glassInset-.075,w+.041,2.171,.131,0x423932)
    m.wall(x,y+.03,-glassInset,w-.06,2.027,0x5f7274,Skin.glass)
    m.box(x+.265,y+.893,-glassInset+.048,.045,.21,.097,0xcbb594)
    for(const j of [-1,1])m.box(x+j*(w+.135)/2,y-.018,.038,.151,2.186,.171,lime)
    m.box(x,y+2.11,.029,w+.341,.263,.172,lime)
    m.box(x,y+2.373,.033,w+.117,.082,.157,lime)
    m.box(x,-.421,-.044,left-l,y+.421,.105,ash,Skin.ashlar)
    const r=-a-.225
    for(let i=0;i<=2;i++)m.box(r-i*pitch,y,-.209,pier,H-y,.418,brick,Skin.bond)
    const spring=2.102
    const doors:number[]=[]
    for(const k of [0,1]){
      const u=r-(k+.5)*pitch
      m.at(u,0,0,0,()=>vault(m,pitch-pier,.418,brick,lime,false,H,spring,3.31,0xd4cfbf,.181))
      for(const s of [-1,1])m.box(u+s*(pitch-pier+.182)/2,y,.022,.182,spring-y,.087,lime)
      doors.push(u+.169)
    }
    m.at(0,0,-d,0,()=>{
      piercedFace(m,left,-a,H,0xede9df,doors.map(u=>[u,y,1.15,2.154]))
      for(const u of doors){
        crossDoor(m,u,y,1.15,true,false)
        m.box(u,y+1.141,.018,.299,.364,.04,0xe3ddcc)
        m.detail(()=>{
          for(let i=0;i<4;i++)m.wall(u,y+1.198+i*.076,.043,.16,.012,0x8e795b)
        })
      }
    })
    m.box(left+.009,y,-d/2,.097,H-y,d,0xd6d3c7)
    m.box((left-a)/2,H-.298,-d/2,-a-left,.293,d,lime)
  })
}

function lowerPorch(m:Model,p:Cross,brick:number){
  const {side:z,l,level:y,porch:d,left,end,half:a,eave}=p
  const top=2.653,h=eave-.293,w=end-left
  m.at(0,0,z,0,()=>{
    for(const [u,v] of [[l,left],[end,-a]]){
      m.box((u+v)/2,-.221,-d/2,v-u,top+.221,d,brick,Skin.bond)
      m.box((u+v)/2,-.356,-.017,v-u,y+.29,.082,ash,Skin.ashlar)
    }
    m.at(0,top,0,0,()=>{
      const light:Light={x:-a-.938,y:4.078-top,w:1.064,h:1.079,transom:0}
      const H=shedEave-top
      villaOpenings(m,l,-a,h-top,brick,[light],ochre,[[l,0],[-a,0],[-a,h-top],[l,H]])
      m.box((left+end)/2,.001,.033,w+.417,.239,.182,ochre)
      m.box((left+end)/2,-.021,-d*.55,w,.032,d*.927,0xcab7a0)
    })
    // Doors on the back wall, one more facing across the landing.
    const rear=[left+.609,end-.527]
    m.at(0,0,-d,0,()=>{
      piercedFace(m,left,end,top,0xcfc6b8,rear.map(u=>[u,y,.913,2.064]))
      for(const u of rear)crossDoor(m,u,y,.913,false,false)
    })
    m.at(left,y,-d*.51,Math.PI/2,()=>{
      m.box(0,0,.017,.856,2.033,.044,0x432923)
      for(const f of [.176,.884])m.box(0,f,.066,.663,f<.6?.62:.977,.051,0x60372e)
    })
    m.box(end+.091,y,-d/2,.209,top-y,d,brick,Skin.bond)
  })
}

export function serviceWing(m:Model,p:Cross,brick:number){
  const {west:w,side:v,l,enclosed,level:y,half:a,porch,left,end}=p
  const back=p.wingBack,mid=(v+back)/2,d=v-back
  const x=-a-w/2
  m.box(x,-2.545,mid,w,2.308,d,brick,Skin.bond)
  m.box(x,-.238,mid-porch/2,w,y+.19,d-porch,ash,Skin.ashlar)
  m.box((left+end)/2,-.134,v-porch/2,end-left,y+.134,porch,
    enclosed?0x848782:0x97553b,enclosed?Skin.stone:Skin.ceramic)
  m.at(l,0,mid,-Math.PI/2,()=>{
    const bays:Light[]=[]
    for(const t of [-1,1]){
      bays.push({x:1.228*t+.139,y:1.524,w:.753,h:1.103,opening:enclosed?0:-1,
        leaves:1,transom:0,grille:enclosed})
    }
    villaOpenings(m,-d/2,d/2,shedEave,brick,bays,enclosed?lime:ochre)
    m.box(0,-.559,.016,d,y+.487,.07,ash,Skin.ashlar)
    m.detail(()=>{
      m.at(0,0,.059,0,()=>dampBase(m,d,y-.072,Skin.ashlar,ash))
      m.at(0,y-.072,.009,0,()=>dampBase(m,d,enclosed?1.648:1.169,Skin.bond,brick))
    })
    if(!enclosed){
      m.column(-1.216,.149,.096,.017,2.231,0xcccabd,5)
      m.wall(.118,.264,.057,.229,.143,0x3b3935,Skin.grille,5,1)
    }
  })
  if(enclosed)westArcade(m,p,brick)
  else lowerPorch(m,p,brick)
  m.at(x,0,back,Math.PI,()=>{
    const windows=[{x:.889,y:1.49,w:1.171,h:1.156,transom:.309}]
    villaOpenings(m,-w/2,w/2,shedEave,brick,windows,enclosed?lime:ochre)
    if(!enclosed)m.tri([-w/2,shedEave-.009,0],[w/2,shedEave-.009,0],[-w/2,p.eave-.293,0],brick,Skin.bond)
  })
  serviceRoof(m,p,brick)
}
