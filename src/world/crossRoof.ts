import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { gable } from './villaMasonry.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'
import { atticSlider, atticWall } from './crossDormer.ts'
import { type Cross, pitch } from './crossPlan.ts'

const fascia=0x86362f,rafter=0x432b20
const slate=0x666764,ridge=0x7b7870
const rise=.782

function lip(m:Model,x:number,y:number,z:number,w:number,yaw:number,slope:number){
  m.at(x,y,z,yaw,()=>{
    const offset=x*Math.cos(yaw)-z*Math.sin(yaw)
    pressedEave(m,w,slope,slate,offset)
    m.box(0,-.195,0,w,.146,.072,fascia)
    m.detail(()=>line(Math.max(2,Math.floor(w/.349)),w-.143,t=>{
      m.box(t,-.229,-.286,.079,.109,.518,rafter)
    }))
  })
}

function rake(m:Model,x:number,y:number,z:number,w:number,h:number,yaw:number){
  m.at(x,y,z,yaw,()=>{
    for(const s of sides){
      const a=s*w
      m.quad([a,-.151,.008],[0,h-.151,.008],[0,h,.008],[a,0,.008],fascia)
      m.beam([a,0,0],[0,h,0],.059,0xaaa698,4)
      m.detail(()=>m.beam([a,-.148,-.043],[0,h-.148,-.043],.026,0x51251e,4))
      m.detail(()=>line(Math.round(w/.528),w-.611,k=>{
        const t=k+w/2
        m.box(s*t,h*(1-t/w)-.216,-.296,.097,.128,.548,rafter)
      }))
    }
  })
}

// The shallow canopy of each dormer dies back into the pitched roof.
function canopy(m:Model,w:number,g:number,slope:number,base:number,low=false){
  const a=w/2,t=low?.19:.192
  const run=(g-base+.136)/(slope-t),l=a+(low?.198:.092),d=low?.262:.361
  for(const s of sides){
    if(low)m.tri([s*a,base-.159,0],[s*a,g+.018,0],[s*a,g+.018+t*run,-run],fascia)
    m.quad([s*l,g-.061,d],[s*l,g-.061+t*(run+d),-run],
      [s*l,g+.117+t*run,-run],[s*l,g+.117-t*d,d],fascia)
  }
  m.box(0,g-.075,d,2*l,.105,.101,fascia)
  m.at(0,g+.117-t*d,d,0,()=>pressedEave(m,2*l,t,slate))
  pressedPitch(m,0,t,g+.117,[[-l,d],[l,d],[l,-run],[-l,-run]],g+.117-t*d,slate,rafter)
}

function chimney(m:Model,x:number,top:number,z:number,body:number){
  m.at(x,0,z,0,()=>{
    m.box(0,top-2.826,0,.717,2.747,.756,body,Skin.bond)
    m.box(0,top-.211,0,.789,.046,.837,0x746b60)
    m.box(0,top-.165,0,.838,.053,.891,0xafa695,Skin.ashlar)
    m.box(0,top-.112,0,.785,.081,.846,0x625d55,Skin.bond)
    m.box(0,top-.042,0,.877,.114,.923,0xa7a398,Skin.bond)
    m.box(0,top+.072,0,.807,.039,.873,0xada699)
    for(const s of sides){
      const t=.181*s
      m.box(0,top+.11,t,.192,.318,.199,0x8d7052,Skin.render)
      m.slab(0,top+.43,t,.153,.159,0x342d27)
      m.detail(()=>{
        for(const v of sides){
          m.box(.091*v,top+.411,t,.027,.031,.211,0xad8c68)
          m.box(0,top+.411,t+.091*v,.155,.031,.029,0xad8c68)
        }
      })
    }
  })
}

// No. 3. The row of three pots immediately behind the east slope runs
// across the fall line. The western cap turns a quarter turn. Their
// heights are estimated from the rear gable, the profiles being hidden
// in the street photographs.
function rearStacks(m:Model,brick:number,ridge:number,slope:number){
  const cap=0xbdb9a9
  for(const [x,z,level] of [[2.919,-5.177,8.851],[-2.046,-4.285,8.917]]){
    const east=x>0,foot=ridge-Math.abs(x)*slope
    const w=east?1.046:.604,d=east?.593:1.054
    m.box(x,foot-.731,z,w,level-foot+.712,d,brick,Skin.bond)
    m.box(x,level-.152,z,w+.063,.079,d+.057,0x756d64,Skin.render)
    m.box(x,level-.078,z,w+.117,.11,d+.137,cap,Skin.stone)
    line(3,.658,u=>{
      const a=x+(east?u:0),b=z+(east?0:u)
      m.column(a,level+.029,b,.104,.418,0xcdc4b5,10,.093)
      m.column(a,level+.444,b,.11,.045,cap,10)
      m.column(a,level+.489,b,.072,.005,0x403838,10)
    })
    m.detail(()=>m.at(x,foot,z,Math.sign(x)*Math.PI/2,()=>{
      const a=d/2+.091,b=w/2+.129,c=0xb6ab9b
      const y=(z:number)=>.049-slope*z
      m.quad([-a,y(b),b],[a,y(b),b],[a,y(-b),-b],[-a,y(-b),-b],c,Skin.metal)
      for(const s of sides)m.beam([s*a,y(b),b],[s*a,y(-b),-b],.027,c,5)
      m.box(0,y(w/2),w/2+.016,2*a,.149,.034,0xc1b8ab,Skin.metal)
    }))
  }
}

export const atticLip=(p:Cross)=>p.eave-(p.ridge-p.eave)*p.lip/p.half
export const eastEave=(p:Cross)=>atticLip(p)+rise*p.lip

export function crossRoof(m:Model,p:Cross,brick:number){
  const {half:h,eave,ridge:r,lip:e,front:z,wall,depth,east,enclosed}=p
  const d=h+e,low=atticLip(p),s=(r-eave)/h,c=enclosed?0x6d6e6a:slate
  const a=-z-e,b=z+e,mid=-depth/2,end=wall+e,u=h+east+e
  const k=low+(end-mid)*rise,joint=(r-k)/s
  pressedPitch(m,-s,0,r,[[0,b],[-d,b],[-d,a],[0,a]],low,c,rafter)
  pressedPitch(m,s,0,r,[[0,b],[d,b],[d,end],[0,end]],low,c,rafter)
  for(const v of sides){
    const t=v>0?end:a
    pressedPitch(m,s,0,r,[[0,t],[d,t],[joint,mid],[0,mid]],low,c,rafter)
    pressedPitch(m,0,v*rise,k+v*rise*mid,[[d,t],[joint,mid],[u,mid],[u,t]],low,c,rafter)
    m.beam([d,low,t],[joint,k,mid],.036,0x655552)
    lip(m,(u+d)/2,low,t,u-d,v>0?0:Math.PI,rise)
    rake(m,0,low,v*b,d,r-low,v>0?0:Math.PI)
  }
  m.beam([joint,k,mid],[u,k,mid],.091,ridge)
  m.beam([0,r,a],[0,r,b],.107,ridge)
  lip(m,-d,low,0,b*2,-Math.PI/2,s)
  lip(m,d,low,(end+b)/2,b-end,Math.PI/2,s)
  rake(m,u,low,mid,(b+end)/2,k-low,Math.PI/2)
  m.tri([h+east,eastEave(p),wall],[h+east,eastEave(p),-z],[h+east,k,mid],brick,Skin.bond)
  // The masonry returns at the back run from the ridge of the main
  // gable to the slightly lower eaves on the return.
  m.at(0,0,-z,Math.PI,()=>{
    m.tri([-h,eave,0],[h,eave,0],[0,r,0],brick,Skin.bond)
  })
  if(!enclosed)rearStacks(m,brick,r,s)
  const near=z-(enclosed?3.029:3.568),far=z-(enclosed?6.478:7.155)
  for(const q of [near,far])chimney(m,-h+.021,enclosed?8.641:8.829,q,brick)
  const span=near-far-.693
  m.at(-h,0,(near+far)/2,-Math.PI/2,()=>{
    const g=eave+(enclosed?1.383:1.438)
    atticWall(m,p,brick,g,s)
    canopy(m,span,g,s,eave)
  })
}

export const shedEave=3.825

export function serviceRoof(m:Model,p:Cross,brick:number){
  const {half:a,side:v,l,west,enclosed}=p
  const back=p.wingBack,mid=(v+back)/2,w=v-back
  if(enclosed){
    const y=shedEave,rise=2.117,k=rise*2/w
    m.at(-a-west/2,0,mid,Math.PI/2,()=>gable(m,w,west,y,rise,0x656662,brick,.36,Skin.bond,true))
    for(const x of [-a-.219-pitch*.5,-a-.219-pitch*1.5]){
      const run=.819,h=y+run*k
      m.at(x,0,v-run,0,()=>{
        atticSlider(m,h,1.605,.559)
        canopy(m,1.605,h+.559,k,h,true)
      })
    }
    return
  }
  const slope=(p.eave-.293-shedEave)/west,h=shedEave-l*slope
  // The tile continues north behind the two visible west windows.
  const L=l-.367,R=-a+.181,F=v+.38,N=back-1.266
  const y=(x:number)=>h+x*slope
  pressedPitch(m,-slope,0,h,[[L,N],[L,F],[R,F],[R,N]],y(L),slate,rafter)
  lip(m,L,y(L),(F+N)/2,F-N,-Math.PI/2,slope)
  for(const z of [F,N]){
    m.quad([L,y(L)-.151,z],[R,y(R)-.151,z],[R,y(R),z],[L,y(L),z],fascia)
    m.beam([L,y(L),z],[R,y(R),z],.072,0x947869,4)
  }
  m.quad([R,y(R),N],[R,y(R),F],[R,p.eave,F],[R,p.eave,N],brick,Skin.bond)
}
