import { type V2, type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { glaze } from './heritageRoof.ts'
import { tileDrip, tileEnd } from './roofOrnaments.ts'
import { moulding, panel } from './stoneRelief.ts'

const pale=0xe4daca,aged=0xbdad97,shade=0x928371

// At the east end the small round tile heads run up the sloping rake.
// They are evenly spaced by arc length, including where the roof bends.
export function clubRake(m:Model,s:number,front:number,half:number,height:(t:number)=>number) {
  const parts=40,length=[0]
  for(let i=1;i<=80;i++)length.push(length[i-1]+Math.hypot(half/80,height(i/80)-height((i-1)/80)))
  function step(i:number){
    const d=length[80]*i/parts
    let j=1
    while(j<80&&length[j]<d)j++
    return (j-1+(d-length[j-1])/(length[j]-length[j-1]))/80
  }
  const p=(t:number,h:number,d:number):V3=>[s*half*(1-t),height(t)+h,front+d]
  // The upright masks the last half-course. End the bed at the stone
  // and leave its projecting front clear of the two innermost rolls.
  for(let i=0;i<parts-1;i++){
    const a=step(i),b=i===parts-2?1-.16/half:step(i+1),q=step(i+.5)
    const run=(h:number,d:number,v:number,z:number,col:number)=>{
      m.quad(p(a,h,d),p(b,h,d),p(b,v,z),p(a,v,z),col,Skin.render)
    }
    run(0,-.014,0,.304,0x20676a)
    run(0,.304,-.086,.304,0x236c71)
    run(-.086,.305,-.18,.303,0xe1d9cd)
    run(-.18,.303,-.215,.184,0xcfc4b7)
    run(-.215,.184,-.361,.152,0xe3d9cc)
    run(-.361,.152,-.447,-.007,cement)
    m.detail(()=>{
      const tilt=Math.atan(-s*(height(b)-height(a))/(half*(b-a)))
      const cos=Math.cos(tilt),sin=Math.sin(tilt)
      const pt=(x:number,y:number,z:number):V3=>[s*half*(1-q)+x*cos-y*sin,height(q)+x*sin+y*cos,front+z]
      const mid=p(q,0,.329)
      tileEnd(m,mid,null,null,.073,glaze)
      m.beam(p(q,.057,-.015),p(q,0,.345),.071,glaze,10,.073)
      tileDrip(m,p(a,0,.328),.089,glaze,tilt)
      // Square rafter ends follow the same cant as the underside.
      const u=-.142,v=-.264
      m.quad(pt(-.059,v,.278),pt(.059,v,.278),pt(.059,u,.278),pt(-.059,u,.278),0xf1eade)
      m.quad(pt(-.059,v,.099),pt(.059,v,.099),pt(.059,v,.278),pt(-.059,v,.278),0xdbd1c3)
      for(const f of sides){
        const x=.059*f
        m.quad(pt(x,v,.278),pt(x,v,.106),pt(x,u,.106),pt(x,u,.278),0xc3b9aa)
      }
    })
  }
}

// Two corbelled cheeks read as paired inward scrolls from the bridge.
// The lower corners are bedded in the rake instead of hanging over it.
function cheeks(m:Model,tier:number,s:number) {
  const w=[.556,.714,.586][tier]
  const face=(q:V2[]):V2[]=>q.map(([x,y])=>[s*w*x,w*y])
  const a:V2[]=[[.15,-.412],[.752,-.412],[.752,-.463],[1,-.463],[1,-.132],[.946,-.132],
    [.946,.033],[.881,.033],[.881,.103],[.799,.103],[.799,.15],[.664,.222],[.625,.313],[.147,.313]]
  panel(m,face(a),-.253,.115,aged,limestone)
  const low=tier===1?-1.129:-.888
  panel(m,face([[.163,-.272],[.927,-.272],[1,-.359],[1,low],[.163,-.549]]),-.255,.011,limestone,aged)
  m.detail(()=>{
    const key:V2[]=[[.039,-.356],[.51,-.356],[.51,-.398],[.813,-.398],[.813,-.317],
      [.897,-.317],[.897,-.152],[.852,-.152],[.852,.004],[.746,.048],[.607,.15],
      [.567,.214],[.2,.214],[.2,-.202],[.639,-.202],[.639,-.042],[.387,-.042]]
    moulding(m,face(key),.116,.027,.025,pale,shade)
    const core:V2[]=[[.344,-.174],[.612,-.174],[.612,-.057],[.344,-.057]]
    panel(m,face(core),.114,.139,limestone,shade)
  })
}

// Profile in depth and height. The tall face leans out over the first
// course, steps back three times, and ends with a second, smaller foot.
const outline:V2[]=[
  [-.384,.233],[-.379,.423],[-.24,.485],[-.107,.513],[.013,.657],[.171,.751],[.304,.752],
  [.336,.712],[.393,.712],[.393,.673],[.449,.673],[.449,.611],[.49,.611],[.49,.34],
  [.422,.34],[.422,-.073],[.491,-.073],[.491,-.265],[.451,-.265],[.451,-.296],
  [.402,-.296],[.402,-.334],[.35,-.334],[.35,-.381],[.305,-.381],[.305,-.548],
  [.352,-.548],[.352,-.603],[.407,-.603],[.407,-.667],[.517,-.667],[.517,-.839],
  [.446,-.839],[.446,-.879],[.385,-.879],[.385,-.916],[.308,-.916],[.308,-1.091],
  [.362,-1.091],[.362,-1.156],[.444,-1.156],[.444,-1.209],[.511,-1.209],[.511,-1.399],
  [.455,-1.399],[.455,-1.443],[.39,-1.443],[.39,-1.502],[.318,-1.502],[.318,-1.565],
  [.199,-1.565],[.199,-1.669],[-.134,-1.669],[-.134,-.274],
]

function ridgeSide(m:Model,tier:number,s:number) {
  const offset=tier===1?-.277:.013
  const place=([d,y,x]:V3):V3=>[x*s,y+offset,d]
  for(let j=0;j<(tier===1?2:1);j++){
    const w=j?.576:.781,f=.225+j*.023
    const points=(q:V2[]):V2[]=>q.map(([a,b])=>[-.248-j*.725-a*w,b*w-(j?.224:0)])
    const shape:V2[]=[[0,-.391],[1,-.391],[1,.166],[.92,.166],[.92,.286],[.84,.286],
      [.84,.339],[.737,.339],[.737,.439],[.272,.439],[.191,.503],[.098,.514],[.098,.434],[0,.434]]
    panel(m,points(shape),0,f,limestone,aged,place)
    if(tier===1)panel(m,points([[.014,-.28],[.966,-.28],[.966,-.796],[.014,-.796]]),0,f-.052,limestone,aged,place)
    m.detail(()=>moulding(m,points([[.085,.458],[.085,-.199],[.744,-.199],[.744,.11],
      [.385,.11],[.385,-.035],[.507,-.035]]),f+.003,.033,.029,pale,shade,place))
  }
  if(tier===0)m.detail(()=>{
    const spiral:V2[]=[[-.026,-1.611],[.25,-1.611],[.25,-1.477],[.326,-1.477],[.326,-1.376],
      [.377,-1.376],[.377,-1.238],[.264,-1.238],[.264,-1.122],[.002,-1.122],[.002,-1.444],
      [.216,-1.444],[.216,-1.317],[.122,-1.317]]
    moulding(m,spiral,.17,.021,.019,pale,shade,place)
  })
}

export function clubCrest(m:Model,tier:number) {
  const pattern=tier?[...outline.slice(0,26),[-.173,-.561] as V2]:outline
  panel(m,pattern,-.168,.168,limestone,aged,([z,y,x])=>[-x,y,z],Skin.render,true)
  for(const s of sides){
    const place=([z,y,x]:V3):V3=>[s*x,y,z]
    cheeks(m,tier,s)
    ridgeSide(m,tier,s)
    m.detail(()=>{
      const rim:V2[]=[[.44,.357],[.44,.58],[.372,.58],[.372,.637],[.315,.637],[.315,.67],
        [.203,.67],[.138,.619],[.049,.619],[-.023,.493],[-.161,.46],[-.223,.418],[-.225,.262]]
      moulding(m,rim,.169,.023,.019,highlight,cement,place)
    })
  }
  m.box(0,.361,.473,.34,.254,.04,aged)
  for(const [h,z] of [[-.264,.459],[-.302,.408],[-.34,.36]])m.box(0,h,z,.353,.023,.091,pale)
}
