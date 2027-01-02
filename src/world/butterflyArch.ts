import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { ShapeUtils, Vector2 } from 'three'
import { panel } from './stoneRelief.ts'
import { reliefStroke } from './reliefStroke.ts'
import { jamb } from './butterflyPlan.ts'

export const half=1.479,spring=7.836
const stone=0xc6b8a4,light=0xd9cdb9,shade=0x887865
const wood=0x6a2829

// Closed relief profiles in the spring plane. The vine curls out from
// the little leaf at the crown, then returns over each corner of the sill.
const relief:number[][]=[
  [0,1.694,.042,1.849,.021,2.051,.103,2.195,.218,2.255,.351,2.228,.477,2.137,
    .583,2.042,.711,1.97,.912,1.899,1.078,1.87,1.198,1.829,1.246,1.786,1.205,1.731,
    1.145,1.789,.986,1.818,.729,1.878,.518,1.976,.447,2.032,.416,1.974,.38,1.948,
    .359,1.998,.361,2.059,.282,2.013,.197,2.016,.172,2.052,.229,2.068,.255,2.119,
    .216,2.164,.143,2.152,.093,2.092,.095,2.008,.149,1.913,.224,1.846,.41,1.752,
    .533,1.719,.219,1.757,.05,1.753],
  [.085,2.261,.169,2.302,.259,2.314,.373,2.274,.532,2.187,.596,2.189,.648,2.217,
    .648,2.148,.722,2.09,.789,2.1,.833,2.14,.798,2.168,.763,2.173,.771,2.221,
    .851,2.229,.934,2.18,.975,2.089,.916,2.001,.823,1.968,.713,1.982,.553,2.085,
    .407,2.223,.254,2.278,.142,2.25],
  [.937,1.911,1.078,2.004,1.114,2.109,1.151,2.018,1.236,1.943,1.382,1.938,
    1.508,1.872,1.596,1.766,1.613,1.666,1.63,1.538,1.693,1.477,1.769,1.474,
    1.87,1.481,1.947,1.43,1.857,1.431,1.747,1.399,1.647,1.414,1.575,1.495,1.53,1.55,
    1.474,1.503,1.359,1.489,1.267,1.523,1.227,1.59,1.246,1.67,1.342,1.696,
    1.395,1.659,1.363,1.61,1.426,1.584,1.49,1.65,1.478,1.751,1.404,1.819,
    1.239,1.869,1.024,1.875],
  [1.982,1.312,2.04,1.266,2.005,1.169,2.076,1.046,2.099,.952,2.092,.862,
    2.027,.795,2.03,.926,1.979,1.055,1.939,1.138],
  [2.206,.078,2.131,.127,1.988,.238,1.878,.366,1.821,.503,1.839,.616,1.901,.69,
    2.002,.712,2.105,.683,2.154,.628,2.15,.564,2.106,.528,2.08,.565,2.031,.589,
    1.977,.576,1.948,.53,1.966,.451,2.052,.408,2.17,.411,2.263,.467,2.303,.551,
    2.289,.65,2.201,.757,2.093,.8,1.932,.8,1.816,.728,1.757,.627,1.741,.486,
    1.81,.334,1.929,.196,2.082,.106],
  [1.488,.111,1.558,.064,1.733,.064,1.811,.024,1.905,-.084,2.004,-.162,
    2.124,-.209,2.223,-.187,2.258,-.122,2.23,-.063,2.165,-.05,2.142,-.088,
    2.183,-.118,2.133,-.16,2.069,-.157,2.024,-.091,2.05,-.023,2.131,.025,
    2.254,.017,2.337,-.046,2.367,-.149,2.304,-.263,2.184,-.327,2.038,-.318,
    1.875,-.221,1.779,-.087,1.703,-.014,1.63,-.008,1.528,-.005],
]

// The scroll rolls over into the background. Round the turns of the
// traced outline, keeping each tip. Shorten the bevel inside tight curls.
function leaf(m:Model,path:V2[]){
  const outline:V2[]=[]
  for(let i=0;i<path.length;i++){
    const [a,b]=path[(i+path.length-1)%path.length],[x,y]=path[i],[c,d]=path[(i+1)%path.length]
    if((x-a)*(c-x)+(y-b)*(d-y)<0)outline.push(path[i])
    else outline.push([.754*x+.246*a,.754*y+.246*b],[.754*x+.246*c,.754*y+.246*d])
  }
  const vectors=outline.map(p=>new Vector2(...p))
  if(ShapeUtils.isClockWise(vectors)){outline.reverse();vectors.reverse()}
  const rows=reliefStroke([...outline,outline[0]],()=>.011)
  const at=(i:number,z:number):V3=>{
    const [x,y]=outline[i],{u,v,right}=rows[i]
    return [x-u*right,y-v*right,z]
  }
  const face=(i:number):V3=>[...outline[i],.103]
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length
    m.quad(at(i,.047),at(j,.047),at(j,.085),at(i,.085),0xaa9a85,Skin.granite)
    m.quad(at(i,.085),at(j,.085),face(j),face(i),0xd4c7b4,Skin.granite)
  }
  for(const [a,b,c] of ShapeUtils.triangulateShape(vectors,[]))m.tri(face(a),face(b),face(c),light,Skin.granite)
}

function scroll(m:Model,scale:number){
  panel(m,[[0,spring+2.468*scale],[.077,spring+2.354*scale],[.061,spring+2.189*scale],
    [0,spring+2.04*scale],[-.061,spring+2.189*scale],[-.077,spring+2.354*scale]],.047,.106,light,shade)
  for(const s of sides){
    for(const outline of relief){
      const points:V2[]=[]
      for(let i=0;i<outline.length;i+=2)points.push([s*outline[i],spring+scale*outline[i+1]])
      leaf(m,points)
    }
  }
}

export function butterflyArch(m:Model,main:boolean){
  const scale=main?1:1.029,n=52
  // The crown is flatter and the shoulders are fuller than an ellipse.
  // Keep the edge of the opening and the red fanlight on separate curves.
  const point=(i:number,r:number,h:number,z:number,power:number):V3=>{
    const a=(i/n-.5)*Math.PI,u=Math.sin(a)
    return [r*u,spring+scale*h*(1-Math.abs(u)**power)**(1/power),z]
  }
  const surround=(i:number,z=.057):V3=>{
    const x=jamb*Math.sin((i/n-.5)*Math.PI)
    return [x,spring+scale*Math.sqrt(2.817**2-x*x),z]
  }
  const mouth=(i:number)=>point(i,half,1.785,.026,2.456)
  const glass=(i:number)=>point(i,half,1.606,-.183,2.058)
  const edge=(i:number)=>surround(i,-.015)
  const glassColor=0x435655
  const frame=m.index()
  for(let i=0;i<=n;i++){
    const p=glass(i)
    m.vertex(p,[0,0,1],glassColor,Skin.glass,.5+.299*p[0],.068+.529*(p[1]-spring))
  }
  m.vertex([0,spring,-.183],[0,0,1],glassColor,Skin.glass,.5,.068)
  for(let i=0;i<n;i++){
    const a=mouth(i),b=mouth(i+1),c=surround(i),d=surround(i+1)
    const p=glass(i),q=glass(i+1)
    m.face(frame+i+1,frame+i,frame+n+1)
    m.quad(a,b,d,c,stone,Skin.granite)
    m.quad(b,a,p,q,0x98846c,Skin.granite)
    m.quad(c,d,edge(i+1),edge(i),shade)
    const h=main?11.123:10.832
    m.quad(edge(i),edge(i+1),[d[0],h,-.015],[c[0],h,-.015],stone,Skin.scoredStone)
    m.detail(()=>{
      const rib=(j:number,offset:number):V3=>{
        const [x,y]=mouth(j)
        const u=Math.abs(x)/half
        const roll=offset+.053+(u>.762?.044:0)
        return [x+roll*x/half,y+.751*roll*(y-spring)/1.785,.072]
      }
      m.beam(c,d,.026,light,5)
      m.beam(surround(i,.023),surround(i+1,.023),.061,0xb6a995,5)
      m.beam(a,b,.019,light,6)
      m.beam(rib(i,0),rib(i+1,0),.016,shade,5)
      m.beam(rib(i,.021),rib(i+1,.021),.022,light,5)
      m.beam(p,q,.044,wood,7)
    })
  }
  for(const s of sides){
    const i=s>0?n:0
    const toe:V3=[s*jamb,spring,.057]
    // Order both corner fills towards the street.
    const a=mouth(i),b=surround(i)
    if(s>0)m.tri(a,toe,b,stone,Skin.granite)
    else m.tri(a,b,toe,stone,Skin.granite)
    m.box(s*.595,spring,-.169,.063,scale*1.464,.073,wood)
  }
  const rail=main?.966:1.169
  m.box(0,spring,-.162,.094,rail+.043,.07,wood)
  m.box(0,spring+rail,-.152,main?2.42:2.032,.066,.081,wood)
  m.box(0,spring-.072,-.058,2*half,.08,.368,0xbeb09a,Skin.granite)
  m.detail(()=>scroll(m,scale))
}
