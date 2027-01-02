import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { condensers } from './upperMasonry.ts'
import { lime, ochre } from './villaJoinery.ts'
import type { Cross } from './crossPlan.ts'

const timber=0x8d4430,stain=0x512d22

// The two low dormers over the service arcade each have a narrow pale
// meeting rail set back from the red jambs.
export function atticSlider(m:Model,y:number,w:number,h:number){
  const pane=0x89939b,frame=0xb2b2a6
  m.box(0,y-.176,-.14,w,h+.176,.258,stain)
  m.box(0,y-.029,-.033,w,h+.032,.083,timber,Skin.lacquer)
  for(const s of sides){
    m.box(s*(w*.5-.044),y-.023,.053,.089,h+.021,.113,timber,Skin.lacquer)
    m.wall(s*(w-.191)/4,y+.019,.02,(w-.263)/2,h-.081,pane,Skin.glass,1,1)
  }
  m.box(0,y-.002,.049,.036,h-.028,.058,frame)
  m.box(0,y-.048,.041,w+.073,.051,.143,0x787875)
  m.detail(()=>{
    m.box(0,y-.005,.078,w-.171,.026,.039,frame)
    m.box(0,y+h-.07,.068,w-.171,.032,.037,frame)
    for(const s of sides)m.box(s*(w/2-.112),y,.057,.033,h-.039,.047,frame)
  })
}

function casements(m:Model,w:number,h:number){
  const b=(w-.081)/3
  m.wall(0,0,-.134,w,h,0x2d221d)
  m.wall(0,.051,-.083,b-.073,h-.117,0x483e36,Skin.glass,1,1,.563)
  for(const s of sides){
    m.box(s*b*.5,.036,-.033,.068,h-.071,.081,timber,Skin.lacquer)
    m.box(s*(w/2-.017),0,-.037,.036,h,.093,stain)
    // Set the hands independently. From the lane the back leaf
    // is almost edge on, while the near light reflects the trees.
    m.at(s*(w/2-.048),.031,.014,s*(s>0?.427:.715),()=>{
      m.box(-s*b/2,0,0,b,.046,.056,timber)
      m.box(-s*b/2,h-.108,0,b,.045,.056,timber)
      for(const u of [.026,b-.026])m.box(-s*u,0,0,.052,h-.066,.056,timber)
      m.wall(-s*b/2,.037,0,b-.089,h-.138,0x546269,Skin.glass,1,1,.773)
      m.at(0,0,-.003,Math.PI,()=>m.wall(s*b/2,.037,0,b-.089,h-.138,0x656762,Skin.glass,1,1,.711))
    })
  }
}

// Both gable houses have a wider roof between the flues than the
// brick face beneath it. The rear cheek is recessed from the chimney.
export function atticWall(m:Model,p:Cross,brick:number,g:number,slope:number){
  const {enclosed:one,eave:y}=p
  const tint=one?lime:ochre,outer=one?2.017:2.371,left=-outer/2,right=outer/2
  const height=one?.449:.709,sill=y+(one?.568:.424),w=one?1.345:1.496
  const x=one?.087:.095,a=x-w/2,b=x+w/2
  m.at(one?.419:.286,0,0,0,()=>{
    m.box(0,y-.189,-.087,outer,sill-y+.19,.174,brick,Skin.bond)
    m.box(0,sill+height,-.086,outer,g-sill-height,.174,brick,Skin.bond)
    for(const [l,r] of [[left,a],[b,right]])m.box((l+r)/2,sill,-.086,r-l,height,.174,brick,Skin.bond)
    for(const s of sides) {
      const u=s*outer/2,run=(g-y)/(slope-.192)
      m.tri([u,y-.101,0],[u,g+.035,0],[u,g+.035+run*.192,-run],brick,Skin.bond)
      m.box(x+s*(w/2+.085),sill,.017,.17,height,.081,tint,Skin.render)
      m.box(x+s*(w/2-.002),sill,-.064,.031,height,.15,tint)
    }
    m.box(x,sill-.123,.023,w+.397,.123,.226,tint,Skin.render)
    m.box(x,sill+height,.022,w+.314,.082,.134,tint,Skin.render)
    if(one){
      m.wall(x,sill,-.157,w,height,0x404142,Skin.glass,1,1)
      m.box(x,sill,-.077,.034,height,.053,lime)
      condensers(m,-.528,y-.13)
    }else m.at(x,sill,-.031,0,()=>casements(m,w,height))
  })
}
