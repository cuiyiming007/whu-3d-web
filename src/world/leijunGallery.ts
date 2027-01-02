import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { bridgeLevel } from './leijunPlan.ts'

const white=0xecece7,iron=0x232d33,glass=0x35474f
const lip=.493
// Viewed from the lawn. Five columns of recessed windows on the flat
// block and four under the green roof. The bottom light is shorter.
const upper=[[5.589,2.287],[8.771,3.032],[12.633,2.987]] as const
function metal(m:Model,x:number,y:number,w:number,h:number,n:number,z:number){
  m.wall(x,y,z,w,h,glass,Skin.glass,n,1,.76)
  line(n+1,w,u=>m.box(x+u,y,z+.035,.063,h,.087,iron))
  for(const v of [0,.787*h,h])m.box(x,y+v,z+.056,w,.065,.081,iron)
}

function southBays(m:Model,left:number,right:number,x:number[],bottom:number[][]){
  const wall=(a:number,b:number,y:number,t:number)=>{
    if(b<=a)return
    m.box((a+b)/2,y,-lip/2,b-a,t-y,lip,white,Skin.panel)
    m.wall((a+b)/2,y,.009,b-a,t-y,white,Skin.panel,
      Math.max(1,Math.round((b-a)/1.411)),Math.max(1,Math.round((t-y)/1.597)))
  }
  const row=(holes:number[][],y:number,h:number,level:number)=>{
    let last=left
    for(const [cx,w,n] of holes) {
      wall(last,cx-w/2,y,y+h)
      last=cx+w/2
      if(level>0){
        const band=level===1?0:.694
        // The pale transom is inset, with a narrow shadow underneath.
        if(band){
          m.box(cx,y,-.243,w,band,.391,0xb6b8b3,Skin.panel)
          m.box(cx,y+band-.078,-.133,w,.114,.301,0xf0eee6)
        }
        const tint=level===1?0x37444a:0x33434e
        m.wall(cx,y+band,-.458,w,h-band,tint,Skin.glass,2,1,.714)
        m.detail(()=>{
          if(level!==1)m.wall(cx,y+band+.103,-.431,w-.082,.667,0x465966,Skin.glass,2,1,.718)
          m.box(cx,y+band,-.371,.073,h-band,.151,iron)
          for(const v of [y+band,y+h-.074,y+h-.754])m.box(cx,v,-.349,w,.072,.146,iron)
          for(const s of sides)m.box(cx+s*(w/2-.042),y+band,-.373,.089,h-band,.194,iron)
        })
      }else metal(m,cx,y,w,h,n,-.457)
    }
    wall(last,right,y,y+h)
  }
  const bays=x.map(u=>[u,1.887,2])
  wall(left,right,-.583,.453)
  row(bottom,.453,3.491,0)
  wall(left,right,3.944,upper[0][0])
  for(const [j,[y,h]]of upper.entries()){
    row(bays,y,h,j+1)
    wall(left,right,y+h,j===2?bridgeLevel:upper[j+1][0])
  }
  // The slender vertical joint beside the last window is continuous
  // across the 3 rows of openings.
  m.detail(()=>{
    const u=x[x.length-1]-1.76
    for(const v of [-.119,.118])m.wall(u+v,.218,.015,.035,bridgeLevel-.239,0x929795)
  })
}

export function southCorner(m:Model) {
  southBays(m,46.282,66.997,[48.626,52.851,57.076,61.301],[[51.524,7.529,6],[61.496,7.391,6]])
}

function galleryGlass(m:Model){
  const x=35.837,w=18.178
  // The far wall under the two-storey window can be seen through
  // the guardrail, about four metres behind the main facade.
  const z=-3.982
  m.wall(x,4.726,z,w,3.302,0x1f3134,Skin.glass,14,3,.52)
  m.slab(x,4.717,-2.013,w,4.059,0x57574e)
  m.slab(x,7.985,-2.013,w,4.059,0x3b3b35)
  line(15,w,u=>m.box(x+u,4.723,z+.026,.062,3.248,.113,0x18282a))
  for(const y of [5.693,6.583,7.502])m.box(x,y,z+.027,w,.054,.112,0x202a2c)
  m.box(x,4.757,-.264,w,.864,.063,0x354548,Skin.glass)
  line(15,w,u=>m.box(x+u,4.73,-.211,.041,.952,.053,0x959790))
  m.box(x,5.663,-.213,w,.054,.074,0xd0cbc0)
  m.box(x,7.997,-2.116,w,.887,4.156,white,Skin.panel)
  m.wall(x,7.998,-.024,w,.883,white)
  m.box(x,15.741,-2.116,w,bridgeLevel-15.738,4.258,white,Skin.panel)
  // The seven top-hung lights open in groups of one, two, two and two.
  const front=-.648
  m.wall(x,8.879,front,w,6.862,0x1a303d,Skin.glass,14,2,.696)
  line(15,w,u=>m.box(x+u,8.879,front+.052,.074,6.862,.159,iron))
  for(const y of [9.679,10.301,11.486,12.048,13.604,14.339,15.107,15.645])
    m.box(x,y,front+.058,w,.073,.124,0x1a252a)
  for(const [col,y] of [[1,9.697],[3,9.697],[4,9.697],[3,11.501],[4,11.501],[11,9.697],[12,9.697]]){
    const u=x-w/2+w*(col+.5)/14,a=u-.602,b=u+.602
    const t=y+.558,d=front+.129,f=front+.383
    m.quad([a,y,f],[b,y,f],[b,t,d],[a,t,d],0x889eaf,Skin.glass,1,1,.92)
    m.detail(()=>{
      for(const r of [a,b])m.beam([r,y,f],[r,t,d],.032,0x65798b,4)
      m.box(u,y,f,1.239,.053,.046,0xb6c7cd)
    })
  }
}

export function southGallery(m:Model){
  const a=26.735,b=44.94,h=bridgeLevel
  m.box(26.78,-.662,-8.429,38.938,h+.663,8.735,white,Skin.panel,.737)
  m.box(26.789,-.52,-2.297,38.946,5.231,3.596,white,Skin.panel)
  m.box(17.032,4.7,-2.292,19.427,h-4.693,3.591,white,Skin.panel)
  m.box(45.592,4.698,-2.286,1.372,h-4.698,3.589,white,Skin.panel)
  southBays(m,7.311,a,[9.597,13.293,16.987,20.681,24.375],[[12.047,5.07,4],[19.151,5.176,4],[24.375,1.887,2]])
  // The three ground-floor openings under the gallery are unequal.
  const points=[a,27.136,32.044,34.071,37.088,39.472,44.477,46.271]
  for(let i=1;i<points.length;i++){
    const l=points[i-1],r=points[i]
    if(i%2)m.box((l+r)/2,.455,-lip/2,r-l,3.489,lip,white,Skin.panel)
    else metal(m,(r+l)/2,.455,r-l,3.489,i===4?3:5,-.46)
  }
  m.box(36.503,-.583,-lip/2,19.536,1.038,lip,white,Skin.panel)
  m.box(36.503,3.944,-lip/2,19.536,.779,lip,white,Skin.panel)
  m.box((46.275+b)/2,4.716,-lip/2,46.275-b,h-4.708,lip,white,Skin.panel)
  galleryGlass(m)
}
