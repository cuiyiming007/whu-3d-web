import { hallCypresses } from './hallCypress.ts'
import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { LIBRARY } from './terrain.ts'
import { annex, artsPlan, lawPlan } from './lionPlan.ts'
import { poetMemorial } from './wenYiduo.ts'
import { cement, reveal } from './heritage.ts'
import { lawWing } from './lawWing.ts'
import { lawYard } from './lawYard.ts'
import { lawBevel, lawSoffit } from './lawGallery.ts'
import { lawFacade } from './lawFacade.ts'
import { artsCourt, lawFront } from './hallTablets.ts'
import { artsFacade } from './artsFacade.ts'
import { artsBevel } from './artsGallery.ts'
import { eave, sisterRoof } from './sisterRoof.ts'
import { random, type V2, type V3 } from './math.ts'

const ochre=0xedd09a, deep=0xc7a971

function elevation(m:Model,width:number,i:number,arts:boolean) {
  const span=width/2,clear=width-2*(arts?artsBevel:lawBevel)
  if(arts){
    m.box(0,10.913,.08,clear,.157,.479,deep)
    m.box(0,11.052,.138,clear,.129,.616,ochre)
    artsFacade(m,span,i)
  }else{
    m.box(0,lawSoffit,.08,clear,.197,.479,deep)
    m.box(0,lawSoffit+.187,.138,clear,.318,.616,ochre)
    lawFacade(m,span,i)
  }
}

// The dark inner roof below the high classroom windows is visible in
// the January 2024 photograph. The rectangle of the upper portion is
// centred on 1488493449. The roof is seen obliquely in the aerial view.
function classroom(m:Model,a:number,b:number){
  const w=6.925,d=10.287,x=.114,z=-.297,y=6.527,roof=9.385
  const p=(s:number,t:number):V3=>[x+s*w/2,y+.159,z+t*d/2]
  const outer=(s:number,t:number):V3=>[s*a/2,y-1.195,t*b/2]
  for(const s of sides){
    m.quad(outer(-s,s),outer(s,s),p(s,s),p(-s,s),0x534f4b,Skin.membrane,a,3)
    m.quad(outer(s,s),outer(s,-s),p(s,-s),p(s,s),0x473f39,Skin.membrane,b,2.75)
  }
  m.at(x,0,z,0,()=>{
    m.box(0,0,0,w,roof-.066,d,0xb09876,Skin.render,.753)
    m.slab(0,roof,0,w+.643,d+.633,0x81817e,Skin.membrane)
    facade(m,w,d,(width,i)=>{
      const n=i%2?3:2,bay=width/n
      m.box(0,roof-.368,.103,width+.648,.346,.463,0x998d7b,Skin.render,.771)
      m.box(0,roof-.044,.223,width+.666,.146,.246,0xa9a18f,Skin.render)
      line(n,width-bay,u=>{
        m.wall(u,y+.182,.022,bay-.387,2.211,0x553d33)
        m.wall(u,y+.224,.037,bay-.514,2.104,0x697474,Skin.glass,4,1,.814)
        m.detail(()=>{
          for(const v of [y+.599,y+1.918])m.wall(u,v,.056,bay-.454,.042,0x57372c)
          for(const v of [-.358,0,.358])m.wall(u+v*(bay-.401),y+.231,.052,.049,2.137,0x654134)
        })
      })
    })
  })
}

function court(m:Model,w:number,d:number,well:V2,arts:boolean) {
  const [a,b]=well,depth=(d-b)/2
  const top=arts?eave-.354:lawSoffit+.157,shoulder=arts?8.551:8.681,cut=arts?artsBevel:lawBevel
  // Four real ranges all the way down to the court. The second, lower
  // ring of tiles does not cover the classroom or the trees.
  for(const s of sides){
    // The exposed-aggregate returns are square in plan. Stop that core
    // at the cap and cut back the upper storey behind the brick bevel.
    m.box(0,shoulder,s*(d+b)/4,w-2*cut,top-shoulder,depth,ochre,Skin.render)
    for(const t of sides)m.box(t*(w-cut)/2,shoulder,s*((d+b)/4-cut/2),
      cut,top-shoulder,depth-cut,ochre,Skin.render)
    if(arts&&s===1){
      // Recess only the open doorway. Leave a dark vestibule between the
      // two swung leaves instead of a plaster wall across the threshold.
      const opening=1.638
      for(const side of sides)m.box(side*(w+opening)/4,-1.686,(d+b)/4,
        (w-opening)/2,shoulder+1.686,depth,ochre,Skin.render,.842,true)
      m.box(0,-1.686,(d+b)/4-.736,opening,shoulder+1.686,depth-1.472,ochre,Skin.render,.842,true)
      m.box(0,2.514,d/2-.745,opening,shoulder-2.514,1.49,ochre,Skin.render)
    }else if(arts)m.box(0,-1.686,s*(d+b)/4,w,shoulder+1.686,depth,ochre,Skin.render,.842,true)
    else{
      // The two law piers return into a narrow notch, including the
      // concave plinth. Stop the wall core just inside the deepest cut.
      const notch=.364
      m.box(0,-1.686,s*(d+b)/4,w-2*notch,shoulder+1.686,depth,ochre,Skin.render,.842,true)
      for(const t of sides)m.box(t*(w-notch)/2,-1.686,s*((d+b)/4-notch/2),
        notch,shoulder+1.686,depth-notch,ochre,Skin.render,.842,true)
    }
    m.box(s*(w+a)/4,-1.681,0,(w-a)/2,eave+1.337,b,ochre,Skin.render,.842,true)
  }
  m.slab(0,.067,0,a,b,0x968971,Skin.paving)
  facade(m,a,b,(width,i)=>m.at(0,0,0,Math.PI,()=>{
    const n=i%2?5:3
    m.wall(0,0,.012,width,arts?12.071:11.723,0xb4a488,Skin.render,.84,1,.743)
    for(const y of (arts?[4.586,6.889,9.731]:[1.14,4.06,6.84,9.563])){
      line(n,width-width/n,x=>{
        m.wall(x,y,.031,2.716,1.025,reveal)
        m.wall(x,y+.061,.052,2.585,.907,0x566567,Skin.glass,4,1,.74)
        m.detail(()=>m.box(x,y-.103,.082,2.836,.128,.223,cement))
      })
    }
  }))
  if(arts){
    classroom(m,a,b)
  }else{
    const rand=random(319)
    for(const [x,z,h,r] of [[1.311,3.47,12,3.063],[-2.1,-.287,11.5,2.727],[1.1,-3.79,10,3.024]]){
      m.column(x,0,z,.236,h-1,0x69503c,8,.124,Skin.bark)
      m.ellipsoid(x,h-2,z,r,3.064,r,0x47603d,9,6,false,Skin.foliage)
      for(let i=0;i<11;i++){
        const a=i*2.41,p=r*(.21+rand()*.59)
        m.ellipsoid(x+p*Math.cos(a),h+rand()*2.25-1.756,z+p*Math.sin(a),1.314,1.492,1.216,
          [0x5c7b4c,0x688850,0x52703d][i%3],7,4,false,Skin.foliage)
      }
    }
  }
  sisterRoof(m,w,d,well,arts)
}

export function sisterHall(m:Model,arts:boolean) {
  const {frame:f,width:w,depth:d,court:well}=arts?artsPlan:lawPlan
  m.at(f.x,LIBRARY,f.z,f.yaw,()=>{
    court(m,w,d,well,arts)
    facade(m,w,d,(width,i)=>elevation(m,width,i,arts))
    hallCypresses(m,arts)
    if(arts)artsCourt(m)
    else{
      m.at(annex.x,0,annex.z,0,()=>lawWing(m))
      lawYard(m)
      lawFront(m)
    }
  })
  if(arts)poetMemorial(m)
}
