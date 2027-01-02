import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V2 } from './math.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'

interface VerandaRoof {
  cx:number, front:number, wall:number, half:number, span:number
}

interface Sections {
  base:number, eave:number, peak:number
  edge:number, rake:number, overhang:number, pitch:number, curved?:boolean
}

const fascia=0x71382d,rafter=0x52362c

/** A projecting gable meets the front of a hip roof. The main eave
 * sticks out further than the gable on the end wall. Its lip stops
 * either side of two valleys, one very near the outside hip. */
export function verandaRoof(m:Model,p:VerandaRoof,brick:number,tile:number,sections:Sections){
  const {base,eave,peak,edge,rake,overhang,pitch}=sections
  const {front,wall,half,cx,span}=p
  const a=half+edge,b=(front+wall)/2+edge,mid=(wall-front)/2
  const back=-front-edge,court=wall+edge,far=front+overhang
  const end=a-b,high=eave+pitch*b
  const w=span/2+rake,left=cx-w,right=cx+w,slope=(peak-eave)/w
  const join=court-(peak-eave)/pitch,ridge=shade(tile,1.152)
  const plane=(u:number,v:number,k:number,pts:V2[])=>
    pressedPitch(m,u,v,k,pts,eave,tile,rafter)
  const lip=(x:number,z:number,yaw:number,l:number,s:number,offset:number)=>{
    m.at(x,eave,z,yaw,()=>{
      pressedEave(m,l,s,shade(tile,.81),offset)
      m.box(0,-.157,0,l,.15,.076,fascia)
      m.detail(()=>line(Math.ceil(l/.485),Math.max(0,l-.284),u=>{
        m.box(u,-.207,-.292,.077,.064,.598,rafter)
      }))
    })
  }
  m.box(0,eave-.148,mid,2*a,.141,2*b,rafter)
  plane(0,-pitch,eave-back*pitch,[[-a,back],[a,back],[end,mid],[-end,mid]])
  lip(0,back,Math.PI,2*a,pitch,0)
  m.beam([-end,high,mid],[end,high,mid],.094,ridge)
  const k=eave+pitch*court
  // The intersection with the hip lies below its main ridge. Splitting
  // the concave outline along the valley point leaves the space under
  // the gable free of any second eave.
  plane(0,pitch,k,[[-end,mid],[end,mid],[cx,join]])
  for(const s of sides){
    const x=s*a,g=cx+s*w
    plane(s*pitch,0,eave+pitch*a,[[x,back],[x,court],[s*end,mid]])
    lip(x,mid,s*Math.PI/2,2*b,pitch,-s*mid)
    for(const z of [back,court])m.beam([x,eave,z],[s*end,high,mid],.087,ridge)
    // Split from the outer eave corner to the valley, keeping both
    // triangles inside the narrow return at the east end of No. 17.
    plane(0,pitch,k,[[x,court],[g,court],[cx,join],[s*end,mid]])
    lip((x+g)/2,court,0,Math.abs(x-g),pitch,(x+g)/2)
    plane(s*slope,0,peak+s*slope*cx,[[g,court],[g,far],[cx,far],[cx,join]])
    m.beam([g,eave+.008,court],[cx,peak+.008,join],.046,0x624639,6)
    lip(g,(court+far)/2,s*Math.PI/2,far-court,slope,-s*(court+far)/2)
    const z=far+.017
    m.quad([g,eave-.158,z],[cx,peak-.158,z],[cx,peak,z],[g,eave,z],fascia)
    m.beam([cx,peak,z],[g,eave,z],.062,shade(tile,1.297),6)
    if(sections.curved){
      // At No. 17 the bargeboard turns inwards at the foot. Its curved
      // cut-out ends in a flat return over the first wall brick.
      m.detail(()=>{
        const len=.354,bottom=eave-.158
        const point=(i:number):V2=>{
          const t=i/12
          return [g-s*(len-.302*t*(1-t)),bottom+t*len*slope]
        }
        for(let i=0;i<12;i++){
          const [x,y]=point(i),[u,v]=point(i+1)
          const a=g-s*len*i/12,b=g-s*len*(i+1)/12
          if(i<11)m.quad([a,y,z],[x,y,z],[u,v,z],[b,v,z],fascia)
          else m.tri([a,y,z],[x,y,z],[u,v,z],fascia)
          m.quad([x,y,z],[u,v,z],[u,v,z-.079],[x,y,z-.079],0x553123)
        }
        m.box(g-s*len*.5,bottom-.018,z-.04,len,.02,.079,0xa16b52)
      })
    }
    m.detail(()=>m.beam([cx,peak-.142,z],[g,eave-.142,z],.022,0x462820,4))
  }
  m.beam([cx,peak,far],[cx,peak,join],.09,ridge)
  // Brickwork at the gable and a short timber soffit on each cheek.
  // A negative overhang backs up against the coping of a parapet.
  // The solid infill must remain behind that wall and above its vent.
  const stop=overhang<0?far-.012:front
  const top=eave+slope*rake
  m.tri([cx-span/2,top,stop],[cx+span/2,top,stop],[cx,peak,stop],brick,Skin.bond)
  m.wall(cx,base,stop,span,top-base,brick,Skin.bond)
  for(const x of [left,right])
    m.box(x-Math.sign(x-cx)*rake*.5,eave-.141,(stop+court)*.5,rake+.03,.116,stop-court,rafter)
}
