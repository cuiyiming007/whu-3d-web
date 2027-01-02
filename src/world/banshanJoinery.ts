import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { banshanName } from './campusLettering.ts'
import { random, shade, type V3 } from './math.ts'

export const brick=0x939290, stone=0x9d8363, ochre=0xb28f64
const wood=0x42423c, cream=0xf6ebd4, glass=0x405252, bronze=0x312c2a

/** Each white key and its inverted neighbour meet in the middle of
 * the strip. Continue the repeat over the lintel and around the corners. */
function keyStrip(m:Model,x:number,y:number,z:number,length:number,depth:number,horizontal=false){
  const n=Math.max(1,Math.round(length/(depth*1.58))),dx=length/n
  const thick=depth*.143
  const mark=(u:number,v:number,w:number,h:number)=>{
    if(horizontal)m.wall(x+v+h/2,y-u-w,z,h,w,cream)
    else m.wall(x+u+w/2,y+v,z,w,h,cream)
  }
  for(let i=0;i<n;i++){
    const b=i*dx,e=dx*.5,a=(depth-thick)*.5
    mark(0,b,thick,e+.5*thick)
    mark(0,b+e-.5*thick,depth,thick)
    mark(depth-thick,b+e,thick,e)
    mark(0,b,depth-a,thick)
    mark(a,b,thick,e*.69)
    mark(a,b+dx-thick,depth-a,thick)
    mark(a,b+dx-e*.69,thick,e*.69)
  }
}

export function border(m:Model,w:number,h:number,depth:number,base=true,t=.178,key=true){
  const a=w/2,r=t*.664
  for(const s of sides)m.box(s*(a+t/2),0,depth/2,t,h+t,depth,stone,Skin.render)
  m.box(0,h,depth/2,w,t,depth,stone,Skin.render)
  if(base)m.box(0,-.153,depth/2,w+2*t+.083,.157,depth+.117,ochre,Skin.render)
  if(key)m.detail(()=>{
    for(const s of sides)keyStrip(m,s*(a+t/2)-r/2,.012,depth+.008,h+(t-r)/2,r)
    keyStrip(m,-a-(t+r)/2,h+(t+r)/2,depth+.008,w+t+r,r,true)
  })
}

export function glazing(m:Model,w:number,h:number,cols:number,rows:number,shade=.666) {
  m.wall(0,0,.018,w,h,wood)
  m.wall(0,.059,.034,w-.117,h-.126,glass,Skin.glass,cols,rows,shade)
  m.detail(()=>{
    for(let k=1;k<cols;k++)if(k%3===0||cols<=4)m.box(w*(k/cols-.5),0,.05,.045,h,.067,wood)
    const y=h*(rows>5?2/3:(rows-1)/rows)
    m.box(0,y-.025,.053,w,.053,.082,wood)
  })
}

/** Two small lights over each casement. The bar underneath them is
 * continuous. The tall leaves meet either side of the central stile. */
function sash(m:Model,w:number,h:number,cols:number=4,z=0){
  const y=h*.685,b=.059
  m.box(0,0,z+.024,w,h,.038,wood)
  m.wall(0,b,z+.046,w-2*b,y-b-.019,glass,Skin.glass,cols,4,.892)
  m.wall(0,y+.025,z+.046,w-2*b,h-y-b-.025,0x4c6065,Skin.glass,cols,2,.845)
  m.box(0,y-.027,z+.063,w-.031,.061,.059,wood)
  m.box(0,.031,z+.059,.047,y-.057,.045,wood)
  m.detail(()=>{
    for(const s of sides)m.box(s*(w/2-.032),.027,z+.044,.046,h-.056,.051,wood)
    for(let i=1;i<cols;i++){
      const x=(w-2*b)*(i/cols-.5)
      if(i!==cols/2)m.box(x,b,z+.052,.018,y-b-.019,.018,wood)
      m.box(x,y+.024,z+.051,.018,h-y-b-.024,.017,wood)
    }
    for(let j=1;j<=3;j++)
      m.box(0,b+(y-b-.019)*j/4-.009,z+.052,w-2*b,.018,.019,wood)
  })
}

export function hallLight(m:Model){
  border(m,1.104,2.09,.116,true,.159)
  sash(m,1.104,2.09)
}

/** A single light-coloured brick panel faces the balcony. The wider
 * front openings have two extra narrow panels beside the main one. */
export function tallWindow(m:Model,w:number,front=false) {
  m.at(0,1.215,.006,0,()=>{
    border(m,w,5.604,.129,true,.161)
    sash(m,w,2.224)
    m.at(0,3.498,0,0,()=>sash(m,w,2.106))
    m.box(0,2.221,.041,w,1.281,.094,stone,Skin.render)
    m.box(0,2.203,.079,w,.087,.106,ochre,Skin.granite)
    m.box(0,3.442,.079,w,.081,.112,ochre,Skin.granite)
    const d=front?.447:.899
    m.wall(0,2.425,.092,w*d,.936,0x9e9e99,Skin.limeBrick)
    if(front)for(const s of sides)m.wall(s*w*.404,2.425,.092,w*.102,.936,brick,Skin.limeBrick)
    m.box(0,-.337,.073,w+.086,.189,.121,stone,Skin.granite,.746)
  })
}

// Two upper panes per leaf above the broad windows. The outer leaves
// below the transom fold across the rail, leaving a darker inner return.
export function lowerLight(m:Model,w:number){
  const a=w/2-.046,b=w/6
  m.box(0,0,.017,w,2.109,.027,wood)
  m.wall(0,1.443,.038,w-.086,.615,0x52646a,Skin.glass,12,2)
  m.box(0,1.389,.072,w,.061,.083,wood)
  m.box(0,1.994,.061,w,.052,.037,wood)
  m.box(0,1.443,.062,.07,.573,.041,wood)
  for(const s of sides){
    m.box(s*b,.018,.058,.061,1.398,.069,wood)
    m.box(s*2*b,1.421,.066,.051,.634,.055,wood)
    m.box(s*b,1.421,.065,.056,.634,.057,wood)
    m.wall(s*b/2,.051,.044,b-.056,1.35,glass,Skin.glass,2,4)
    m.wall(s*(a-b*.452),.051,.041,b*.907,1.35,0x3f525b,Skin.glass,2,4)
    m.wall(s*b*1.51,.051,.04,b*.98,1.338,0x43464a,Skin.louver,1,8)
    m.at(s*b,.049,.106,-s*.796,()=>{
      m.box(s*b/2,.006,.018,b-.018,1.316,.044,wood)
      m.wall(s*b/2,.043,.045,b-.081,1.229,0x394b4f,Skin.glass,2,4)
      m.box(s*b/2,.037,.049,.018,1.252,.018,wood)
      m.box(s*(b-.028),.023,.019,.036,1.277,.071,wood)
    })
  }
  m.box(0,.02,.071,.055,1.383,.054,wood)
}

export function panelDoor(m:Model,w:number,y:number,balcony=false){
  m.at(0,y,0,0,()=>{
    const h=balcony?2.669:2.531,panel=h-.46
    const red=balcony?0x68252a:0x7c252b
    m.box(0,0,.03,w,.018+h,.074,0x492327)
    m.wall(0,h-.411,.078,w-.101,.302,0x382933,Skin.glass,1,1,.41)
    for(const s of sides) {
      m.box(s*w*.249,0,.061,w*.483,panel,.052,red,Skin.render,.851)
      m.detail(()=>{
        // Two long panels, then a square light below the head rail.
        const rectangles=balcony?[[.168,.766],[1.068,.39],[1.653,.341]]:
          [[.214,.632],[1.028,.588],[1.772,.208]]
        for(const [bottom,height] of rectangles)for(const side of sides){
          const u=s*w*.249+side*w*.104,b=w*.155
          m.box(u,bottom,.09,b,height,.028,0x501e24)
          m.box(u,bottom+.013,.103,b-.026,height-.026,.023,0x8e3438)
          m.box(u,bottom+.036,.115,b-.063,height-.072,.011,0x682428)
        }
        if(!balcony){
          m.box(.066*s,.916,.121,.069,.427,.046,bronze)
          for(const y of [.971,1.301]){
            m.beam([.066*s,y,.139],[.066*s,y,.203],.018,0x262228,8)
            m.ellipsoid(.066*s,y,.148,.026,.027,.015,0x63564a,7,4)
          }
          m.beam([.066*s,.958,.2],[.066*s,1.314,.2],.024,0x30272a,8,.024,Skin.metal)
        }
        m.box(s*(w/2-.03),h-.426,.083,.048,.358,.029,0x552228)
      })
    }
  })
}

export function plaque(m:Model,z:number){
  const clay=0x967e68
  // Thin slab, with a pale underside visible below the dark drip.
  m.box(0,3.664,z/2-.009,3.244,.095,z+.331,0xcabab0,Skin.render)
  m.box(0,3.746,z/2,3.299,.064,z+.368,0x604f3a,Skin.granite)
  m.box(0,3.81,z/2,3.328,.035,z+.397,0x9d8a71,Skin.granite)
  m.box(0,3.845,z/2,2.655,.387,z+.138,clay,Skin.render,.774)
  m.box(0,4.232,z/2,1.966,.166,z+.138,clay,Skin.render,.822)
  const p=(x:number,t:number):V3=>[x,x===0?4.51:4.398,t]
  for(const s of sides){
    const x=s*.983,a=s>0?-.068:z+.069,b=s>0?z+.069:-.068
    m.tri(p(-x,b),p(x,b),p(0,b),clay,Skin.render)
    m.quad(p(x,a),p(0,a),p(0,b),p(x,b),stone,Skin.granite)
  }
  m.detail(()=>{
    const r=random(25614)
    for(const [y,w] of [[4.232,2.627],[3.836,3.235]]){
      for(let i=0;i<51;i++){
        const x=(r()-.5)*w,t=.003+r()*.057,v=y===4.232?z+.072:z+.201
        const h=y===4.232?r()**3*.129:r()*.02
        m.tri([x-t,y,v],[x+h*.176,y-h-.007,v],[x+t*.692,y,v],shade(clay,.576+.484*r()),Skin.granite)
      }
    }
  })
  m.at(0,4.03,z+.073,0,()=>banshanName(m))
}

/** An open metal lattice between the two ochre rails. The narrow neck
 * and middle swell are formed by the same wires as the diamonds. */
function spindle(m:Model,x:number,y:number,z:number,h:number){
  const wire=0xdad8d1
  const strand=(a:number,b:number,u:number,v:number,r=.0061)=>{
    const p=(dx:number,t:number):V3=>[x+dx,y+h*t,z]
    m.quad(p(a-r,b),p(a+r,b),p(u+r,v),p(u-r,v),wire)
  }
  const rail=(b:number,w:number)=>m.wall(x,y+b*h,z+.001,w,.014,wire)
  // Five and four strands alternate in the openwork. Follow the inward
  // curve of the lower neck before opening out into the spindle body.
  const half=[.051,.056,.065,.076,.078,.08,.081,.078,.075,.069,.056,.045]
  for(let i=0;i<11;i++){
    const a=.118+i*.044,b=a+.044
    const lo=i%2?-.75:-1
    for(let j=lo;j<=1;j+=.5)for(const s of sides){
      const k=j+s*.25
      if(Math.abs(k)<=1)strand(j*half[i],a,k*half[i+1],b,.0058)
    }
    for(const s of sides)strand(s*half[i],a,s*half[i+1],b,.0074)
  }
  rail(.083,.144)
  rail(.593,.121)
  rail(.634,.124)
  rail(.736,.081)
  rail(.854,.112)
  rail(.942,.14)
  for(const s of sides){
    strand(s*.077,0,s*.064,.089)
    strand(s*.057,.075,s*.027,.055)
    strand(s*.024,.024,s*.027,.065)
    strand(s*.074,.077,s*.054,.122)
    strand(s*.061,.596,s*.057,.647)
    strand(s*.038,.641,s*.039,.747)
    strand(s*.044,.743,s*.031,.846)
    strand(s*.033,.833,s*.074,.917)
    strand(s*.043,.868,s*.015,.928)
    strand(s*.073,.907,s*.073,1)
    strand(s*.021,.88,s*.021,1)
  }
  strand(0,.599,0,.644)
  strand(0,.743,0,.882)
}
export function balcony(m:Model,w:number){
  m.box(0,3.619,-.519,w+.17,.176,1.467,stone)
  m.box(0,3.886,.159,w,.084,.094,ochre)
  m.box(0,4.743,.153,w+.07,.109,.159,ochre)
  line(5,w-.077,x=>m.box(x,3.719,.143,.094,.172,.077,stone))
  line(14,w-.237,x=>{
    m.box(x,3.966,.138,.013,.791,.026,0x989185)
    m.detail(()=>spindle(m,x,3.966,.17,.783))
  })
}
