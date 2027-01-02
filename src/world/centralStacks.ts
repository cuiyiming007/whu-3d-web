import { Model, Skin } from './mesh.ts'
import { facade, line, roof, sides } from './details.ts'
import { lightwell, stackFront, stackRear, vestibule, wings } from './centralPlan.ts'
import { tiledRim } from './tiledRim.ts'
import { tiledSlope } from './heritageRoof.ts'

const wall=0xe6e3dc,stone=0xc4beb0,tile=0x316b60,aluminium=0x838a87
const paper=0xf0ede2,pane=0x43586a
const top=37.318, leftTop=36.784, step=4.896
const screenCentres=[-69.966,-57.214,-52.477]

/** Each panel has fifteen fret units. Two opposed hooks on the right
 * and a doubled, upright stroke on the left sit in a dark rectangular grid. */
function pierced(m:Model,x:number,y:number){
  const w=2.854,h=3.962,pale=0xf3efde
  m.wall(x,y,.129,w,h,0x3d4451,Skin.grille,3,5)
  m.detail(()=>{
    const a=(w-.16)/3,b=(h-.195)/5
    for(const s of sides)m.wall(x+s*(w/2-.046),y,.164,.087,h,aluminium)
    line(5,b*4,v=>line(3,a*2,u=>{
      const l=x+u-a/2,t=y+v+(h-b)/2
      const relief=(p:number,q:number,r:number,s:number)=>m.wall(l+(p+r)*a/2,t+q*b,.172,(r-p)*a,(s-q)*b,pale)
      relief(.064,.091,.163,.754)
      relief(.071,.68,.247,.798)
      relief(.238,.266,.363,.879)
      relief(.172,.206,.327,.328)
      relief(.427,.654,.858,.81)
      relief(.709,.47,.859,.685)
      relief(.443,.195,.594,.554)
      relief(.544,.192,.911,.382)
    }))
  })
}

function frit(m:Model,x:number,y:number,w:number,h:number,balcony=false){
  m.wall(x,y,.021,w+.105,h+.092,0x3d3c3b)
  m.wall(x,y+.015,.052,w,h,balcony?0x364457:pane,Skin.glass,w<1?1:w<2?2:3,2)
  if(balcony)m.detail(()=>{
    m.box(x,y+.684,.196,w,.067,.065,aluminium)
    line(Math.max(2,Math.ceil(w/.182)),w,u=>m.wall(u+x,y,.208,.028,.69,aluminium))
  })
}

function eyebrow(m:Model,x:number,y:number,w:number){
  m.at(x,y,0,0,()=>{
    m.box(0,-.443,.647,w,.257,1.369,stone,Skin.panel)
    m.box(0,-.245,.777,w+.153,.152,1.561,paper)
    tiledSlope(m,(t,u)=>[u*(w/2+.147-.872*t),.625*t+.132*(1-t)*u**8,1.581-1.573*t],
      [0,.4,1],tile,6,paper,false,false)
    for(const s of sides){
      const edge:[number,number,number]=[(w/2+.147)*s,.131,1.581]
      const end:[number,number,number]=[(w/2-.725)*s,.628,.008]
      m.tri([edge[0],0,.009],end,edge,tile,Skin.roof)
      m.beam(edge,end,.098,paper,5)
    }
  })
}

/** The left bay is set back. The other two screens and the wider band
 * on the right are about three metres closer to the entrance gallery. */
function west(m:Model){
  const centres=screenCentres
  for(const [i,x] of centres.entries()){
    const h=i?top:leftTop,front=i?stackFront:wings.E[3]
    m.at(x,0,front,0,()=>{
      for(let j=0;j<5;j++){
        const y=h-5.848-j*step
        pierced(m,0,y)
        m.box(0,y-.258,.108,3.106,.199,.235,stone)
      }
      for(const s of sides){
        m.box(s*1.562,11.223,.171,.231,h-12.632,.376,paper,Skin.slip)
        if(i===1&&s===1)continue
        for(let j=0;j<10;j++){
          const y=h-3.414-j*step/2
          if(j)frit(m,s*2.371,y,1.111,1.546,j%2===0)
          else m.wall(s*2.371,y,.068,1.111,1.545,0x414658,Skin.screen,2.11,1.48)
        }
      }
    })
  }
  m.at(centres[0],0,wings.E[3],0,()=>eyebrow(m,0,leftTop-1.253,7.325))
  const x=-42.338
  m.at(0,0,stackFront,0,()=>{
    eyebrow(m,(centres[1]+centres[2])/2,top-1.251,12.512)
    for(let j=0;j<10;j++){
      const y=top-3.461-j*step/2
      for(const s of sides){
        frit(m,x+s*2.947,y,.606,1.528,j%2===1)
        frit(m,x+s*1.889,y,.32,1.528,j%2===1)
      }
      frit(m,x,y,2.326,1.533,j%2===1)
      m.box(x,y+1.524,.089,2.638,.099,.265,wall)
    }
    for(const s of sides)for(const a of [1.422,2.324])
      m.box(x+s*a,11.63,.163,.257,24.914,.457,paper,Skin.slip)
  })
}

function south(m:Model,length:number) {
  // Five paired bays on the reading side, with small square vents at
  // both ends of the divider walls. Each bay spans two storage levels.
  const w=length-12.513
  line(5,w-w/5,x=>{
    for(let j=0;j<7;j++){
      const y=top-4.846-j*step
      frit(m,x,y,1.929,2.797)
      for(const s of sides)frit(m,x+s*1.384,y,.414,2.793)
      m.wall(x,y+1.946,.076,3.366,.108,paper)
    }
    for(const s of sides)m.box(x+s*1.119,.248,.12,.212,top-.957,.365,wall,Skin.slip)
  })
  for(const s of sides){
    const u=s*(length*.5-2.891)
    for(let j=0;j<14;j++)for(const x of [-.305,.305]){
      const v=top-3.133-j*step/2
      m.wall(u+x,v,.066,.354,.413,0x545252,Skin.glass)
      if(j%4===0)m.box(u+x,v+.552,.145,.535,.365,.332,paper)
    }
  }
}

function flank(m:Model,length:number,store:boolean){
  const n=store?15:5
  for(let j=0;j<(store?14:7);j++){
    const y=(store?leftTop-3.682:top-4.854)-j*(store?step/2:step)
    line(n,length-length/n-.945,x=>frit(m,x,y,store?.936:2.476,store?1.269:2.754))
  }
}

/** A low, three-sided return behind the two towers. Extending the high
 * stacks to the edge of this roof would hide the long open lightwell. */
function lowReturn(m:Model) {
  const [l,r,n]=wings.E,[a,b,c]=lightwell,h=11.006
  for(const [u,v,d] of [[l,a,stackRear],[b,r,stackRear],[a,b,c]])
    m.platform((u+v)/2,-1.838,(n+d)/2,v-u,h+1.838,d-n,wall,Skin.slip,stone,Skin.paving,.819)
  tiledRim(m,[[l,stackRear],[a,stackRear],[a,c],[b,c],[b,stackRear],[r,stackRear],[r,n],[l,n]],
    h,1.075,.861,.123,tile,stone,0xb5b1a5,true)
  for(const s of sides)m.at(s<0?l:r,0,(n+stackRear)/2,s*Math.PI/2,()=>{
    for(const y of [1.479,6.218])line(4,10.172,x=>frit(m,x,y,1.983,2.884))
  })
  m.at((l+r)/2,0,n,Math.PI,()=>{
    for(const y of [1.479,6.218])line(10,r-l-3.883,x=>frit(m,x,y,2.208,2.684))
  })
}

function lantern(m:Model,l:number,r:number,n:number,s:number,h:number,y:number,count:number,duct=false){
  const w=r-l,d=s-n,rise=y-h
  m.at((l+r)/2,h,(n+s)/2,0,()=>{
    m.box(0,-.009,0,w,rise+.012,d,wall,Skin.slip)
    facade(m,w,d,(len,i)=>{
      if(duct)return
      const k=i%2?Math.max(1,Math.round(len/3.818)):count
      const pitch=(len-.7)/k
      line(k,k*pitch-pitch,x=>{
        const w=pitch-.624
        m.wall(x,.267,.036,w,rise-.915,pane,Skin.glass,4,2)
        if(rise>2.05){
          m.wall(x,.28,.073,w-.084,rise-1.635,0x495461,Skin.screen,2.755,1.427)
          m.box(x,rise-1.35,.116,w,.123,.262,paper)
          for(const s of sides)m.box(x+s*(w/2-.143),.114,.128,.197,rise-.23,.353,paper)
        }
      })
      line(k+1,len-.668,x=>{
        m.box(x,.066,.127,.287,rise-.22,.524,paper,Skin.slip)
        m.box(x,rise-.667,.353,.416,.355,.667,stone)
      })
    })
    tiledRim(m,[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]],rise,
      1.252,1.106,.143,tile,paper,duct?0xaaa79d:0xe1e4e0,true,{deck:Skin.weathered,cast:true})
    if(d>15){
      line(4,d-5.166,z=>m.box(0,rise+.028,z,w-.226,.198,.198,0x899cad))
      m.box(0,rise+.035,0,.221,.198,d-.311,0x899cad)
    }
  })
}

function rooftop(m:Model){
  lantern(m,-74.722,-64.519,17.78,42.013,leftTop,39.672,2)
  lantern(m,-46.902,-35.293,17.771,40.46,top,40.251,3)
  lantern(m,-63.788,-49.792,40.516,46.645,top,40.327,3)
  lantern(m,-49.49,-35.173,41.113,47.081,top,40.954,3)
  // A shallow hipped crown rises over the three front bays on the right.
  m.box(-42.374,40.961,44.235,12.001,2.093,5.258,wall,Skin.slip)
  line(3,9.294,x=>m.wall(x-42.374,41.677,46.895,1.556,.93,pane,Skin.glass,3,1))
  roof(m,-42.374,43.014,44.235,15.275,8.649,2.572,{hip:true,color:tile,ridge:paper,soffit:paper,lift:.16})
  for(const [x,h] of [[-68.95,39.672],[-44.31,40.251]]){
    lantern(m,x-2.782,x+2.782,15.211,19.218,h,h+.661,1,true)
    m.detail(()=>{
      for(let j=0;j<5;j++)for(const s of sides){
        const u=x+(x<-60?1.942:0)+s*.841,z=x<-60?36.7-j*1.303:20.835+j*1.342
        m.box(u,h+.116,z,1.282,.75,1.147,stone)
        m.quad([u-.612,h+.892,z+.531],[u+.612,h+.892,z+.531],
          [u+.612,h+.892,z-.531],[u-.612,h+.892,z-.531],0xa2a096,Skin.compressor,1,1)
      }
    })
  }
}

export function stacks(m:Model) {
  const [l,r,,s]=wings.E,[a,b,c,d]=lightwell,n=stackRear
  lowReturn(m)
  for(const [u,v,x,z,h] of [[l,a,n,s,leftTop],[b,r,n,stackFront,top],[a,b,d,stackFront,top]])
    m.platform((u+v)/2,-1.838,(x+z)/2,v-u,h+1.838,z-x,wall,Skin.slip,stone,Skin.paving,.889)
  west(m)
  m.at(r,0,(n+stackFront)/2,Math.PI/2,()=>south(m,stackFront-n))
  m.at(l,0,(n+s)/2,-Math.PI/2,()=>flank(m,s-n,true))
  for(const [u,v] of [[l,a],[b,r]])m.at((u+v)/2,0,n,Math.PI,()=>flank(m,v-u,false))
  m.at(a,0,(n+d)/2,Math.PI/2,()=>flank(m,d-n,true))
  m.at(b,0,(n+d)/2,-Math.PI/2,()=>flank(m,d-n,false))
  m.at((a+b)/2,0,d,Math.PI,()=>flank(m,b-a,false))
  m.slab((a+b)/2,.064,(c+d)/2,b-a,d-c,0xb5b0a3,Skin.paving)
  rooftop(m)
}

function podiumFront(m:Model,x:number,w:number) {
  m.at(x,0,vestibule,0,()=>{
    for(let j=0;j<2;j++)line(6,w-3.28,u=>frit(m,u,1.587+4.529*j,1.084,2.948))
    line(7,w-.42,u=>m.box(u,.065,.274,.584,10.881,.766,wall,Skin.ashlar))
  })
}

export function podium(m:Model) {
  const h=11.494
  m.box(-58.23,-1.659,51.71,48.764,h+1.659,13.819,wall,Skin.ceramic,.881,true)
  m.box(-18.284,-1.659,52.444,31.136,h+1.659,12.358,wall,Skin.ceramic,.881,true)
  m.slab(-41.389,h+.014,52.026,79.81,12.584,0x95918b,Skin.paving)
  podiumFront(m,-69.12,26.823)
  podiumFront(m,-14.856,21.44)
  m.at(-82.615,0,51.73,-Math.PI/2,()=>{
    for(const y of [1.564,6.151])line(3,8.445,x=>frit(m,x,y,2.114,2.868))
  })
  m.at(-18.339,0,46.266,Math.PI,()=>{
    for(const y of [1.269,6.72])line(7,26.756,x=>frit(m,x,y,2.235,2.804))
    for(const x of [3.531,-13.723])m.wall(x,.156,.11,2.463,3.461,aluminium,Skin.glass,4,2)
  })
  tiledRim(m,[[-82.38,58.63],[-2.62,58.63],[-2.62,46.365],[-82.38,46.365]],h,
    1.132,.865,.127,tile,stone,0x89867a,true)
  // A glazed gallery directly behind the lamp portico. It steps back over
  // the right hand end of the colonnade, leaving a narrow service terrace.
  m.box(-28.246,11.59,51.328,51.059,3.58,11.315,wall,Skin.ceramic)
  m.box(-41.81,11.57,59.44,23.922,3.599,4.927,wall,Skin.ceramic)
  for(const [x,v,w] of [[-41.81,61.91,23.86],[-16.23,56.986,26.926]]){
    line(Math.round(w/3.921),w-4.093,u=>m.at(x+u,0,v,0,()=>{
      frit(m,0,12.829,2.939,1.648)
      m.box(1.73,12.374,.171,.235,2.625,.49,paper)
    }))
  }
  tiledRim(m,[[-53.725,61.913],[-29.852,61.913],[-29.852,56.996],[-2.71,56.996],
    [-2.71,45.684],[-53.725,45.684]],15.13,1.287,.983,.152,tile,stone,0xdee2e3,true,{deck:Skin.weathered,cast:true})
  for(const u of [-52.7,-43.6,-34.476,-25.358,-16.239,-3.519])m.box(u,15.141,51.122,.247,.269,10.816,0x8a9bac)
  m.box(-28.166,15.141,51.122,49.668,.265,.221,0x8a9bac)
}
