import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { clamp, lerp, type V2, type V3 } from './math.ts'
import { highlight, timber } from './heritage.ts'
import { tileDrip, tileEnd } from './roofOrnaments.ts'
import { gymSeal } from './gymSeals.ts'
import { gableBeast } from './gymCarving.ts'

const stucco=0xdfdbcf, stone=0xc4bfb0, outline=0xa49f92, pale=0xe9e6dc, blue=0x16848d
const face=.117, back=-.318, skirt=7.711, sill=8.672, middle=1.764, jamb=2.75, end=5.017
const centreHeight=10.844,course=(centreHeight-sill)/8
const under=(x:number)=>centreHeight-.058*x*x-.000376*x**4
const crown=(x:number)=>14.434-.621*(1-Math.cos(x*.584))

// Two shoulders of square steps descend into the cast lobes. The arch
// under the tiles and the window heads have different radii.
function contour():V2[] {
  const edge:V2[]=[]
  for(let j=0;j<=14;j++)edge.push([j*.381,crown(j*.381)])
  for(let j=0;j<6;j++){
    const x=5.338+j*.146,y=crown(5.334)-j*.158
    edge.push([x,y],[x+.005,y-.158])
  }
  edge.push([6.439,12.193],[7.016,11.594])
  for(let j=0;j<=9;j++){
    const t=j*Math.PI/18
    edge.push([7.197+1.79*(1-Math.cos(t)),11.57-1.827*Math.sin(t)])
  }
  edge.push([9.133,9.732],[9.142,9.562],[9.359,9.561],[9.392,9.403],[9.841,9.33],[10.65,9.173])
  return edge
}

// A real reveal runs round each of the three lights. The sill is
// horizontal while the heads of the two outer lights slope down.
function panel(m:Model,a:number,b:number,low:number,h:(x:number)=>number,inside=false,lowRight=low) {
  const l=h(a),r=h(b)
  m.quad([a,low,face],[b,lowRight,face],[b,r,face],[a,l,face],stucco,Skin.washed,b-a,inside?.36:1,.951)
  m.quad([b,lowRight,back],[a,low,back],[a,l,back],[b,r,back],stone,Skin.render)
}

// Three sets of four lights form the middle window. Each outer lattice
// has nine uninterrupted columns. Cut every muntin to the curved lintel.
function light(m:Model,l:number,r:number,central=false){
  const n=central?12:9
  const sillRear=-.174,glass=0x637283
  const span=r-l
  const step=(i:number)=>lerp(l,r,i/n)
  m.box((l+r)/2,sill-.082,-.018,span+.103,.091,.407,stone)
  for(const k of [l,r]){
    m.quad([k,sill,sillRear],[k,sill,face],[k,under(k),face],[k,under(k),sillRear],outline)
  }
  for(let i=0;i<n;i++){
    const a=step(i),b=step(i+1),ya=under(a),yb=under(b)
    panel(m,a,b,skirt,()=>sill,true)
    panel(m,a,b,ya,crown,false,yb)
    // Fill the underside between the recessed glass and the plaster.
    m.quad([b,yb,sillRear],[a,ya,sillRear],[a,ya,face],[b,yb,face],0x827e72)
    m.beam([a,ya,sillRear+.023],[b,yb,sillRear+.023],.055,timber,4)
    const k=m.index()
    for(const [x,y] of [[a,sill],[b,sill],[b,yb],[a,ya]]){
      m.vertex([x,y,sillRear],[0,0,1],glass,Skin.glass,(x-l)*n/span,(y-sill)/course)
    }
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
  }
  for(let i=0;i<=n;i++){
    const a=step(i),h=under(a)-sill
    const joint=central&&i%4===0,stile=i===0||i===n
    const w=stile?.106:joint?.144:.044
    m.box(a,sill,sillRear+.052,w,h,.067,0x552928)
    m.detail(()=>{
      m.wall(a,sill,sillRear+.088,w-.009,h,timber)
      if(joint&&!stile)for(const s of sides)
        m.box(a+s*.051,sill+.008,sillRear+.096,.012,h-.03,.017,0x895044)
    })
  }
  m.detail(()=>{
    for(let i=1;i<8;i++){
      const y=sill+course*i,d=centreHeight-y
      const u=Math.sqrt((Math.sqrt(.058**2+.001504*d)-.058)/.000752)
      const a=Math.max(l,-u),b=Math.min(r,u)
      if(b-a>.016)m.box((a+b)/2,y-.021,sillRear+.037,b-a,.042,.088,timber)
    }
    m.box((l+r)/2,sill-.04,sillRear+.06,span+.049,.073,.081,timber)
    for(let i=0;i<n;i++){
      const a=step(i),b=step(i+1)
      m.beam([a,under(a)-.023,sillRear+.061],[b,under(b)-.023,sillRear+.061],.041,0x502922,4)
    }
  })
}

const arc=(x:number)=>12.519-.0465*x*x-.000318*x**4

function awning(m:Model){
  const z=.414,n=48
  for(let j=0;j<n;j++){
    const u=(j-n/2)*.25,v=u+.25,y=arc(u),h=arc(v)
    const a=u*.923,b=v*.923
    // Continuous curved string course inside the lower edge of the hood.
    m.beam([a,y-.887,.138],[b,h-.887,.138],.053,stone,5)
    m.quad([u,y-.084,z],[v,h-.084,z],[v,h+.091,.112],[u,y+.091,.112],blue,Skin.render)
    m.quad([u,y-.153,.113],[v,h-.153,.113],[v,h-.127,z],[u,y-.127,z],outline)
    m.beam([u,y-.115,z-.057],[v,h-.115,z-.057],.062,0x355e5e,5)
    m.detail(()=>{
      m.beam([u,y+.085,.126],[v,h+.085,.126],.047,highlight,4)
      for(const t of [.837,.933]){
        m.beam([a,y-t,.15],[b,h-t,.15],.021,pale,5)
        m.beam([a,y-t-.021,.144],[b,h-t-.021,.144],.014,outline,4)
      }
    })
  }
  // Four white corbels interrupt the tiled eyebrow. Each of the three
  // fields has fifteen round heads, with drips normal to the local arc.
  m.detail(()=>{
    for(const field of [-1,0,1]){
      const step=field?.224:.2395
      for(let j=-7;j<=7;j++){
        const x=field*4.023+j*step,y=arc(x)
        tileEnd(m,[x,y-.023,z],null,[x,y+.118,.116],.075,blue)
      }
      for(let j=-8;j<8;j++){
        const x=field*4.023+(j+.5)*step
        const tilt=Math.atan((arc(x+.01)-arc(x-.01))*50)
        tileDrip(m,[x,arc(x)-.021,z],.091,blue,tilt)
      }
    }
  })
  // Corbels lean out from the smaller arch to the tile ends. The
  // strut and its two collars sit above the brow, clear of the carving.
  for(const x of [-5.889,-2.009,2.009,5.889]){
    const a=x*.923,y=arc(x)
    const foot:V3=[a,y-.831,.169],head:V3=[x*.99,y-.067,.415]
    m.beam(foot,head,.128,stone,4,.079,Skin.render)
    m.beam([a,y-.836,.105],[a+.012*x,y-.721,.269],.171,stucco,4,.163,Skin.render)
    m.beam([x*1.012,y+.227,.131],[x*.99,y-.057,.498],.108,pale,5,.121)
    m.ellipsoid(x*.99,y-.036,.484,.104,.092,.076,stone,9,5)
    m.detail(()=>{
      for(const s of sides){
        m.beam([x*1.012+s*.061,y+.196,.202],[x*.99+s*.117,y+.014,.526],.033,highlight,5)
        m.ellipsoid(x*.99+s*.071,y+.063,.501,.043,.054,.051,highlight,7,4)
      }
    })
  }
}

export function gymGable(m:Model) {
  light(m,-middle,middle,true)
  const p=contour()
  for(const s of sides){
    light(m,s>0?jamb:-end,s>0?end:-jamb)
    panel(m,s>0?middle:-jamb,s>0?jamb:-middle,skirt,crown)
    for(let i=1;i<p.length;i++){
      const [a,y]=s>0?p[i-1]:[-p[i][0],p[i][1]]
      const [b,h]=s>0?p[i]:[-p[i-1][0],p[i-1][1]]
      const l:V3=[a,y,face],r:V3=[b,h,face]
      m.quad(l,r,[b,h,back],[a,y,back],highlight)
      m.beam([a,y-.087,.119],[b,h-.087,.119],.109,stone,4)
      m.beam([a,y+.012,.154],[b,h+.012,.154],.065,pale,4)
      m.detail(()=>m.beam([a,y-.192,.155],[b,h-.192,.155],.028,outline,4))
      if(Math.max(Math.abs(a),Math.abs(b))<=end)continue
      const f=(x:number)=>lerp(y,h,clamp((x-a)/(b-a)))
      panel(m,s>0?Math.max(a,end):a,s>0?b:Math.min(b,-end),skirt,f)
    }
    m.box(10.507*s,7.743,-.08,.346,1.43,.38,stucco)
    gymSeal(m,s,true)
    gymSeal(m,s,false)
    m.beam([s*6.406,8.301,.141],[s*7.476,8.301,.141],.065,stone,4)
    gableBeast(m,s)
  }
  awning(m)
  for(let j=0;j<4;j++)m.box(0,14.318+j*.166,.011,1.088-.243*j,.187,.491,highlight)
  m.box(0,14.323,.248,.286,.871,.351,stone)
  m.box(0,7.82,.093,21.016,.204,.217,highlight)
}
