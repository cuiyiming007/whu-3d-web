import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { lerp, type V3 } from './math.ts'
import { fifthScript } from './fifthScript.ts'
import { visitor } from './grounds.ts'
import { condenser, sash } from './campusFittings.ts'
import { fifthPortal } from './fifthPortal.ts'
import { fifthDoor, fifthSides, fifthHedges, westRamp, rampRise, sideStep } from './fifthPlan.ts'

const white=0xe8e7df,glaze=0x087c88,frame=0x273739,steel=0xb9b9b4,tile=Skin.ceramic

/** Sloping fascia, with rectangular joints following the slope. */
function facing(m:Model,y:number,z:number,w:number,h:number,lean:number,n:number,rows:number,color:number) {
  const p=(u:number,v:number,t=.0):V3=>[w*u,y+v*h,z-v*lean+t]
  for(let i=0;i<n;i++){
    const a=i/n-.5,b=(i+1)/n-.5
    m.quad(p(a,0),p(b,0),p(b,1),p(a,1),i%4||color!==glaze?color:0x127f8e,Skin.plain,1,1,.82)
  }
  m.detail(()=>{
    const edge=0x305052
    line(n+1,1,u=>m.beam(p(u,0,.016),p(u,1,.016),.0163,edge,4))
    line(rows+1,1,v=>m.beam(p(-.5,v+.5,.016),p(.5,v+.5,.016),.0163,edge,4))
  })
}

function stairsTower(m:Model,sign:number) {
  m.at(sign*9.794,0,fifthDoor.back,0,()=>{
    for(const s of sides){
      m.box(2.194*s,-.41,.664,.766,26.793,1.694,white,tile,.904)
      m.box(2.194*s,26.372,.674,.795,.143,1.765,white,tile)
      m.box(2.194*s,23.274,1.792,.644,2.543,.615,white,tile)
    }
    for(let i=0;i<4;i++) {
      const y=fifthDoor.h+4.168*i
      sash(m,sign*.428,y+.587,1.46,1.491,white,0x31445d,undefined,3)
      m.box(0,y-.744,.691,3.635,.864,1.41,white,tile)
      if(i>0) {
        condenser(m,sign*1.156,y+.104)
        if(i>=2)condenser(m,-1.168*sign,y+.548,i===3&&sign>0?2:1)
      }
    }
    m.box(0,17.123,.681,3.706,9.481,1.392,white,tile)
    m.at(0,0,1.377,0,()=>{
      for(let i=0;i<2;i++)sash(m,0,19.341+2.218*i,1.401,1.546,white,0x253951,undefined,3)
    })
    m.box(0,24.315,1.678,3.089,2.398,.58,frame)
    facing(m,24.393,2.604,3.122,1.956,.596,7,4,0x3a5256)
    m.box(0,24.164,1.934,3.207,.214,1.359,0xc5bfb1)
    m.box(0,26.356,1.629,3.124,.357,.823,white,tile)
    for(const s of sides)m.quad([s*1.568,24.393,1.92],[s*1.568,24.393,2.604],
      [s*1.568,26.349,2.008],[s*1.568,26.349,1.92],frame)
  })
}

function schoolName(m:Model) {
  m.box(0,16.297,10.455,12.652,6.811,.357,white,tile)
  m.box(0,16.247,10.479,12.703,.072,.438,frame)
  m.box(0,23.073,9.836,12.725,3.408,.338,0x134453)
  facing(m,23.146,11.027,12.774,4.701,1.105,20,6,glaze)
  m.box(0,27.812,9.514,11.449,.414,.875,white,tile)
  m.box(0,23.106,10.702,12.747,.052,.646,frame)
  for(const s of sides){
    const x=s*6.373
    m.quad([x,23.137,9.81],[x,23.137,11.027],[x,27.847,9.922],[x,27.847,9.81],0x134453)
    m.box(s*5.009,28.208,9.492,1.305,.653,.627,white,tile)
    m.beam([s*5.085,28.227,9.839],[s*4.503,28.854,9.839],.069,0x5d5d53,4)
  }
  fifthScript(m)
  // The sill of the tiled fascia projects beyond the two red columns.
  m.box(0,4.464,12.587,14.388,.326,4.923,white,tile)
  m.box(0,4.742,12.624,12.076,.336,5.299,white,tile)
  m.box(0,5.052,12.577,12.048,1.966,4.979,frame)
  m.slab(0,7.036,12.591,12.039,4.914,0x646065,Skin.grille)
  m.box(0,6.961,14.805,11.929,.385,.719,white,tile)
  m.box(0,4.765,15.272,11.918,.29,.871,white,tile)
  for(const s of sides) {
    m.box(s*6.716,4.567,13.016,.782,2.643,4.891,white,tile)
    m.box(s*6.192,4.623,12.526,.492,2.259,4.207,white,tile)
    m.box(s*7.632,4.579,11.819,.733,2.53,.689,white,tile)
    const x=s*5.973
    m.quad([x,5.047,15.034],[x,5.047,15.719],[x,6.973,15.181],[x,6.973,15.034],frame)
  }
  facing(m,5.047,15.719,11.946,1.926,.538,20,2,glaze)
}

function lobby(m:Model) {
  const ink=0x313837,dx=.899,dy=1.397,top=16.273
  // Six tiers below the motto. Two rows of opal spandrels run across
  // the centre, leaving the clear blue glazing and curtains visible.
  m.wall(0,4.461,10.337,14.384,18.685,0x748889,Skin.curtain,16,13,.82)
  for(let i=0;i<6;i++){
    const y=top-dy*(i+1)
    const opaque=i===2||i===5
    m.wall(0,y,10.36,12*dx,dy,opaque?0xc4d1ce:i===0?0x81979f:i===1?0x829298:0x658196,
      opaque?Skin.panel:Skin.curtain,12,1)
    for(const s of sides)m.wall(6.5*dx*s,y,10.361,dx,dy,0xc1cfcc,Skin.panel)
  }
  line(17,14.384,u=>m.box(u,4.48,10.387,.073,18.601,.117,ink))
  for(let i=-5;i<=6;i++) {
    const y=top-i*dy
    if(i<0)for(const s of sides)m.box(s*6.733,y,10.403,.954,.073,.117,ink)
    else m.box(0,y,10.403,14.385,.072,.117,ink)
  }
  m.detail(()=>{
    for(const u of [-3.5*dx,-2.5*dx]){
      const a=u-.426,b=u+.426,v=top-dy
      m.quad([a,v,10.943],[b,v,10.943],[b,v+dy,10.465],[a,v+dy,10.465],0xbfc9c9,Skin.curtain,1,1)
      for(const x of [a,b]){
        m.beam([x,v,10.949],[x,v+dy,10.478],.038,ink,4)
        m.beam([x,v+.337,10.447],[x,v+.337,10.821],.016,ink,4)
      }
      m.box(u,v,10.951,.906,.072,.052,ink)
    }
  })
  fifthPortal(m)
}

function flight(m:Model,x:number,w:number,top:number,foot:number,rises:number) {
  const {base,h}=fifthDoor
  const tread=(foot-top)/rises
  for(let i=0;i<rises;i++){
    const y=lerp(base,h,(i+1)/rises),z=foot-(i+.5)*tread
    m.box(x,0,z,w,y-.063,tread,0xb1a491,Skin.granite,.662,true)
    m.box(x,y-.063,z+.009,w+.012,.063,tread+.016,i%2?0xd0c6b6:0xc8bfad,Skin.granite)
    m.detail(()=>{
      m.slab(x,y+.002,z+tread*.365,w-.049,.017,0x827665)
      // The long joints in adjacent treads alternate. The seam returns
      // down the riser but stops above the next nosing.
      const pitch=w/11
      for(let j=0;j<(i%2?10:11);j++){
        const u=x-w*.5+(j+(i%2?1:.5))*pitch
        m.slab(u,y+.002,z+.009,.012,tread+.014,0x827868)
        m.wall(u,y-.063,z+tread*.5+.019,.012,.063,0x645f53)
        m.wall(u,y-.151,z+tread*.5+.002,.012,.088,0x797264)
      }
    })
  }
}

function ramps(m:Model) {
  const {top,foot,h,l,r,back,count}=fifthDoor
  const {inner,outer,stop,foot:start}=westRamp
  const granite=0x8d7466
  m.box((r+stop)/2,.013,(top+back)/2,r-stop,h-.013,top-back,granite,Skin.granite)
  flight(m,(r+l)/2,r-l,top,foot,count)
  // The east cheek wall follows the steps. The west edge meets the rail
  // of the level return, which continues past the first column.
  const a=h+.487,b=.612,w=.44
  m.box(r+w/2,.022,(top+back)/2,w,a-.022,top-back,white,tile)
  m.box(r+w/2,.027,foot-.043,w,b-.027,.086,white,tile)
  for(const x of [r,r+w])m.quad([x,0,top],[x,a,top],[x,b,foot],[x,0,foot],white,tile,a,foot-top)
  m.quad([r,b,foot],[r+w,b,foot],[r+w,a,top],[r,a,top],white,tile,w,foot-top)
  m.box((stop+l)/2,.03,(top+outer)/2,l-stop,h-.03,outer-top,0xb6afa4,Skin.paving)
  m.box(stop-.107,.01,(top+back)/2,.326,h+.342,top-back,white,tile)
  const at=(x:number,y:number,z:number):V3=>[x,rampRise(x)+y,z]
  m.quad(at(start,0,outer),at(stop,0,outer),at(stop,0,inner),at(start,0,inner),
    0xb5aea4,Skin.paving,stop-start,outer-inner)
  function rail(x:number,z:number,u:number,v:number) {
    const d=Math.hypot(u-x,v-z),dx=(v-z)*.094/d,dz=(x-u)*.094/d
    for(const s of sides) {
      const A=at(x+dx*s,.078,z+dz*s),B=at(u+dx*s,.078,v+dz*s)
      m.quad([A[0],.011,A[2]],[B[0],.011,B[2]],B,A,white,tile,d,1.34,.863)
    }
    m.quad(at(x+dx,.078,z+dz),at(u+dx,.078,v+dz),at(u-dx,.078,v-dz),at(x-dx,.078,z-dz),white,tile,d,.188)
    for(const dy of [.786,.994])m.beam(at(x,dy,z),at(u,dy,v),dy<.9?.018:.041,steel,7)
    m.detail(()=>{
      const n=Math.ceil(d/.152)
      for(let i=0;i<n;i++){
        const p=lerp(x,u,i/n),q=lerp(z,v,i/n)
        m.beam(at(p,.074,q),at(p,i%7?.794:.996,q),i%7?.014:.03,0x707476,4)
      }
    })
  }
  rail(start,inner,stop,inner)
  rail(start,outer,stop,outer)
  rail(stop,outer,l,outer)
  rail(l,outer,l,top)
  rail(stop,inner,stop,top)
}

export function entranceFifth(m:Model) {
  for(const s of sides)stairsTower(m,s)
  lobby(m)
  schoolName(m)
  ramps(m)
  const {top,door,foot,half}=sideStep,{h}=fifthDoor
  for(const x of fifthSides) {
    m.box(x,0,(top+10.12)/2,2*half,h,top-10.12,0xd1c8b5,Skin.granite)
    m.box(x,1.167,(door+10.12)/2,2*half,3.323,door-10.12,white,tile)
    m.wall(x,h,door+.017,1.975,2.57,0x242929)
    m.box(x+.463,h,door+.064,.931,2.542,.086,0xd9ccae)
    m.box(x-.915,h,door+.384,.066,2.542,.815,0xe3d6c2)
    m.box(x+.091,h+1.138,door+.136,.052,.224,.069,0x72654f)
    flight(m,x,2*half,top,foot,8)
    for(const s of sides){
      const a=x+(half+.17)*s,r=.17
      m.box(a,0,(top+10.12)/2,.34,h+.255,top-10.12,white,tile)
      m.box(a,0,foot-.044,.34,.354,.091,white,tile)
      for(const u of [a-r,a+r])m.quad([u,.01,top],[u,h+.255,top],[u,.354,foot],[u,.01,foot],white,tile,1.6,foot-top)
      m.quad([a-r,.354,foot],[a+r,.354,foot],[a+r,h+.255,top],[a-r,h+.255,top],white,tile,.34,foot-top)
    }
  }
}

export function fifthGarden(m:Model) {
  for(const [l,r,front,n] of fifthHedges) {
    const x=(r+l)/2,d=front-11.674
    m.box(x,.036,front-d/2,r-l,.194,d,0x98988a,Skin.granite)
    m.slab(x,.234,front-d/2,r-l-.16,d-.16,0x78804e,Skin.foliage)
    m.box(x,.228,front-.827,r-l-.16,1.016,1.468,0x446331,Skin.foliage)
    for(const s of sides)m.box(x+s*((r-l)/2-.571),.228,front-d/2,.979,1.01,d-.17,0x456232,Skin.foliage)
    const size=d<5?1.141:1.766
    line(n,r-l-4.81,(u,i)=>{
      m.ellipsoid(x+u,.237,front-1.581-size,size,size*1.137+.123*Math.sin(u),size,0x587334,12,6,true,Skin.foliage)
      m.detail(()=>m.ellipsoid(x+u-.346,.226,front-.842,2.373,1.043,.807,i%2?0x506f35:0x546b37,9,4,true,Skin.foliage))
    })
  }
  visitor(m,2.77,.087,22.419,-.32,0x326675)
  visitor(m,-2.829,.094,18.947,.293,0x8e4e39)
}
