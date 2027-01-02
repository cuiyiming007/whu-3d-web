import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { gymDoor } from './gymPlan.ts'
import { cement } from './heritage.ts'

export type GymEntry='north'|'south'|'east'
const timber=0x743d3a,edge=0x502d2b,light=0x985753,metal=0x836246
const {gate,depth,pivot}=gymDoor

// The public entrances have four wood leaves, with different glazing
// bars and kick panels at each door. The narrow sashes outside the hall
// use another pattern. Measurements refer to one leaf, not the opening.
function leaf(m:Model,width:number,h:number,part:GymEntry,outer:boolean,hinge:number) {
  const south=part==='south',east=part==='east'
  const nx=south?3:east&&!outer?5:4,ny=south?3:4
  const b=width-.155,bar=south?1.302:east?.928:.934
  const bottom=bar+.037,top=h-.097
  m.box(0,.041,0,width-.012,h-.048,.082,edge,Skin.render,.708,true)
  m.box(0,.136,.038,b,bar-.141,.031,outer&&!south?timber:0x653634,Skin.render)
  m.wall(0,bottom,.052,b,top-bottom,0x455259,Skin.glass,nx,ny,.636)
  for(const s of sides)m.box(s*(width-.085)*.5,.033,.036,.072,h-.038,.044,timber,Skin.render)
  m.box(0,h-.094,.054,width-.082,.079,.038,timber)
  m.box(0,.04,.054,width-.081,.108,.039,timber)
  m.box(0,bar-.041,.049,width-.082,.082,.053,timber)
  m.detail(()=>{
    const vertical=(count:number,y:number,H:number)=>{
      for(let i=1;i<count;i++)
        m.box(b*(i/count-.5),y,.058,.032,H,.034,timber)
    }
    const across=(y:number,w:number)=>{
      m.box(0,y-w*.5,.061,b+.027,w,.032,timber)
      m.wall(0,y+w*.5-.009,.079,b,.009,light)
    }
    for(let j=1;j<ny;j++)across(bottom+(top-bottom)*j/ny,.034)
    vertical(nx,bottom,top-bottom)
    if(south&&outer){
      // Broad planks on the outer south leaves; no square mouldings.
      for(let j=1;j<6;j++)m.wall(0,.143+(bar-.181)*j/6,.058,b,.013,edge)
    }else{
      const count=east?(outer?3:2):south?3:4
      const rows=east&&!outer?1:south?3:2
      vertical(count,.132,bar-.168)
      for(let j=1;j<rows;j++)across(.146+(bar-.187)*j/rows,.039)
      for(const s of sides)m.wall(s*(b*.5-.012),.151,.056,.018,bar-.207,edge)
    }
    // Three small hinge plates at the outside edge of each pair.
    for(const t of [.131,.483,.898])m.box(hinge*(.5*width-.023),h*t,.067,.059,.076,.047,metal,Skin.metal)
    if(!outer)m.box(hinge*(-width*.5+.049),.987,.082,.042,.139,.053,0xbb9159,Skin.metal)
  })
}

// Only a small section of vestibule is visible between the leaves.
function northVestibule(m:Model,w:number,h:number){
  m.box(0,.009,-depth/2,w+.033,.017,depth+.175,0x812f32,Skin.render)
  m.wall(0,.019,.012-depth,w+.063,h,0x443932,Skin.render)
  for(const s of sides)m.box(s*(w*.5-.031),.019,-depth/2,.075,h,depth+.127,0x917866,Skin.render,.62)
  m.box(0,h-.098,-depth/2,w,.072,depth,0x796659)
  m.detail(()=>{
    m.wall(0,.716,.019-depth,2.849,1.293,0x726154,Skin.render)
    m.wall(0,1.689,.028-depth,2.81,.264,0x3e5252,Skin.glass,10,1)
    m.wall(0,.042,.031-depth,2.351,1.507,0x4d3930,Skin.render)
    const rail=0x34443e
    line(5,2.342,x=>m.box(x,.027,-1.194,.038,1.13,.039,rail,Skin.metal))
    for(const y of [.153,1.106])m.box(0,y,-1.194,2.366,.048,.039,rail,Skin.metal)
  })
}

export function entryLeaves(m:Model,w:number,h:number,part:GymEntry){
  const n=part==='north',b=w*.25
  if(n)northVestibule(m,w,h)
  for(const s of sides){
    m.box(s*w*.5,0,gate,.071,h,.171,edge,Skin.render)
    // The inner right leaf of the north door opens towards the bridge.
    const yaw=s>0&&n?pivot:0
    m.at(s*b,0,gate,yaw,()=>m.at(-s*.5*b,0,0,0,()=>leaf(m,b,h,part,false,s)))
    m.at(s*b*1.5,0,gate,0,()=>leaf(m,b,h,part,true,-s))
  }
  m.box(0,h-.06,.115,w+.174,.072,.136,edge)
  m.box(0,.003,.12,w+.13,.039,.271,cement,Skin.granite)
}
