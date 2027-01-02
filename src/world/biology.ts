import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { BIO } from './sites.ts'
import { labDoor, eastDoor, rearSteps, frontSteps, bioGarden, yifuLevel, drum,
  innerSteps, innerLeft, stepRight, stepLeft, stepHead, garden, run } from './biologyPlan.ts'
import { curvedEnd } from './biologyTower.ts'
import { labEntrance } from './biologyEntry.ts'
import { rearEntry, courtLaboratory, westWing } from './biologyWing.ts'
import { lectureTheatre } from './biologyHall.ts'
import { goldLetters, condenser, parapet, sash, drain } from './campusFittings.ts'
import { lerp, random, shade as tint, type V2, type V3 } from './math.ts'
import { visitor } from './grounds.ts'

const ash=0xb5b0af,belt=0xe4dbcb,white=0xf5f1e8,shade=0x968f88
const glass=0x425561,mirror=0x236479,steel=0x808582,eave=0x356b7a
const tile=Skin.ceramic,floor=3.769,high=23.549

function laboratories(m:Model,w:number,bays:number,deep=false) {
  const pitch=w/bays
  for(let j=0;j<6;j++) {
    const y=.746+j*floor
    m.wall(0,y-.125,.014,w,.829,belt,tile)
    line(bays,w-pitch,(x,i)=>{
      const count=deep?4:3
      sash(m,x,y+.909,pitch*(deep?.766:.625),2.097,white,glass,undefined,count)
      if(deep){
        if(!(i%3===0&&j%2===0))condenser(m,x-pitch*.35,y+.284)
      }
    })
    if(deep) {
      m.box(0,y+3.132,.272,w,.178,.753,belt,tile)
      m.detail(()=>line(bays,w-pitch,x=>{
        for(let k=0;k<4;k++)m.wall(x+pitch*(k-1.5)*.193,y+.133,.096,.082,.721,shade)
      }))
    }
  }
  if(deep)line(1+Math.floor(bays/2),w-.127,u=>{
    m.box(u,0,.274,.298,high,.682,belt,tile,.82)
    drain(m,u+.39,high,steel)
  })
  m.box(0,high-.531,.336,w+.241,.464,deep?1.352:1.108,belt,tile)
  line(1+Math.floor(bays/2),w-.263,u=>m.box(u,high-.875,.647,.365,.672,1.821,belt,tile))
}

function screen(m:Model,w:number,n:number,open=false) {
  // Individually capped blue-green sunshades. Narrow slots at either end
  // preserve the gaps between the projecting bars visible from above.
  line(n,w-w/n,(x,i)=>{
    if(open&&(i===2||i===n-1)){
      line(6,w/n-.437,u=>m.beam([x+u,high-.292,1.354],[x+u,high+1.264,-1.048],.095,white,4))
      return
    }
    const l=x-w/n/2,r=x+w/n/2
    m.quad([l,high-.281,1.353],[r,high-.281,1.353],[r,high+1.264,-1.048],
      [l,high+1.264,-1.048],eave,Skin.sheet,w/n*1.32,3)
  })
  line(n+1,w,x=>m.beam([x,high-.396,1.524],[x,high+1.431,-1.147],.234,belt,4))
  m.box(0,high+1.237,-1.046,w+.456,.148,.45,belt)
  m.box(0,high-.298,1.27,w+.395,.16,.425,white)
}

// A single large centre light surrounded by twelve small square panes.
function towerLight(m:Model,x:number,y:number){
  const w=2.23,h=1.926
  m.wall(x,y-.043,.039,w+.128,h+.084,0x635f58)
  m.wall(x,y,.053,w,h,glass,Skin.glass,1,1)
  for(const v of [0,.471,1.46,h])m.wall(x,y+v-.029,.064,w,.054,white)
  m.detail(()=>{
    for(const s of sides){
      for(const a of [.603,1.127])m.wall(x+s*a,y-.019,.076,.055,h+.059,white)
      m.wall(x+s*.859,y+.949,.077,.493,.05,white)
    }
    for(const t of [0,1.462])m.wall(x,y+t,.071,.054,.477,white)
    m.box(x,y-.084,.083,w+.135,.069,.195,0xcccbc3)
  })
}

function endBay(m:Model,right:boolean) {
  const w=right?17.497:16.915,x=right?15.915:-31.762,z=right?43.674:43.08
  m.at(x,0,z,0,()=>{
    m.box(0,4.576,-5.501,w,high-4.576,11.006,ash,tile)
    if(!right)m.box(0,-1.238,-5.447,w,5.821,10.894,ash,tile)
    for(let j=right?1:0;j<6;j++) {
      const y=.746+j*floor
      m.wall(0,y-.127,.026,w,.797,belt,tile)
      for(const s of sides) {
        const u=s*(right?4.273:4.45)
        if(j===4||j===5&&s===(right?1:-1)) {
          sash(m,u,y+1.063,2.214,1.826,white,glass)
          condenser(m,u+.61,y+.337)
        }else towerLight(m,u,y+1.071)
      }
      sash(m,right?.959:-.99,y+1.088,1.72,1.921,white,glass,undefined,3)
      if(j===3||!right&&j===1)condenser(m,right?4.612:-4.526,y+.348)
      if(!right&&j===3)condenser(m,-.711,y+.381)
    }
    if(!right){
      m.box(5.48,.134,.118,1.536,2.649,.189,white)
      m.box(0,-.41,.118,w,.989,.286,shade,Skin.granite)
    }
    const central=right?-.367:.356
    for(const u of [central,-w/2+.356,w/2-.356]){
      const low=right&&u<=.1?4.516:.106
      m.box(u,low,.221,.672,high-low,.464,belt,tile)
      m.detail(()=>{for(let j=1;j<6;j++) {
        const y=1.013+j*floor
        m.wall(u,y-.312,.478,.643,.628,0x858887)
        m.tri([u-.32,y-.304,.491],[u+.32,y-.304,.491],[u,y,.491],0xd3ad88)
        m.tri([u+.32,y+.304,.491],[u-.32,y+.304,.491],[u,y,.491],0xd3ad88)
      }})
    }
    m.at(right?-w/2+.484:w/2-.484,0,.034,0,()=>{
      for(const j of [0,1,2,3])condenser(m,0,1.818+j*3.749,2)
    })
    const sign=right?1:-1
    m.box(0,high-.333,-5.648,w,1.023,11.364,ash,tile)
    // Only the outward corner of each parapet is chamfered.
    const profile:V2[]=[[-w/2,high+.66],[w/2,high+.66],[w/2-3.724,high+4.32],[-w/2,high+4.32]]
    for(const t of [-11.282,0]){
      const [a,b,c,d]=profile.map(([u,y]):V3=>[u*sign,y,t])
      if((sign===1)===(t===0))m.quad(a,b,c,d,ash,tile,w,3.24)
      else m.quad(b,a,d,c,ash,tile,w,3.24)
    }
    const edge=sign*(w/2-3.731)
    m.box(edge,high+.662,-5.638,.317,3.746,11.403,ash,tile)
    m.box(-sign*(w/2-.119),high+.662,-5.623,.296,3.746,11.41,ash,tile)
    m.at(sign*w/2,0,-5.639,sign*Math.PI/2,()=>{
      m.quad([-5.615,high+.651,.054],[5.615,high+.651,.054],[5.615,high+4.323,-3.72],
        [-5.615,high+4.323,-3.72],eave,Skin.sheet,12,5)
    })
    m.slab(0,high+.71,-5.653,w-.422,11.306,0x776f6b,Skin.paving)
    m.detail(()=>{
      for(const [u,v,h] of [[-1,2,3.821],[4.8,7.1,4.576],[5.63,6,4.199],[-1.42,5.723,5.628]]){
        m.box(-u*sign,high+.706,-v,.61,h,.718,white)
        m.box(-u*sign,high+.706+h,-v,.663,.151,.83,steel)
      }
    })
  })
}

/** Long laboratory ranges and the two elevated cross-connectors. */
function mainBuilding(m:Model) {
  for(const s of sides){
    const left=s<0
    const w=left?16.915:18.313,mid=left?-31.762:16.329
    m.at(mid,0,-2.481,0,()=>{
      if(left){
        m.box(0,-1.334,0,w,1.398,70.059,ash,tile,.86,true)
        westWing(m,w,70.059)
      }else m.box(0,-1.334,0,w,high+1.334,70.059,ash,tile,.86,true)
      m.at(0,0,-35.033,Math.PI,()=>laboratories(m,w,4))
      m.at(s*w/2,0,0,s*Math.PI/2,()=>{
        if(left)screen(m,70.048,9,true)
        else courtLaboratory(m,70.057)
      })
      m.at(-s*w/2,0,14.15,-s*Math.PI/2,()=>{
        laboratories(m,31.74,7,true)
        screen(m,31.78,4)
      })
      parapet(m,w+.114,70.324,high+1.075,ash,1.081)
    })
    endBay(m,!left)
    m.at(mid+s*(w/2-(left?0:.82)),0,37.654,s*Math.PI/2,()=>laboratories(m,10.992,3))
    m.at(mid-s*w/2,0,37.654,-s*Math.PI/2,()=>laboratories(m,11.023,3))
  }
  const x=-8.065,w=30.516
  for(const rear of [false,true]){
    const z=rear?-17.266:30.322,depth=rear?26.204:5.49
    if(!rear)m.box(x,-1.039,z,w,high+1.04,depth,ash,tile,.903,true)
    else {
      // Recess the ground floor behind the long laboratory facade.
      const d=eastDoor.recess+.103
      m.box(x,-1.039,z+d/2,w,high+1.04,depth-d,ash,tile,.903,true)
      m.box(x,4.168,z+(d-depth)/2,w,high-4.167,d,ash,tile)
    }
    m.at(x,0,z,0,()=>parapet(m,w,depth,high+.93,belt,.939))
    m.at(x,0,rear?-4.162:27.578,rear?0:Math.PI,()=>{
      laboratories(m,w,6,true)
      screen(m,w,4)
    })
  }
  // A bowed strip of green glazing above the drum. Its ends stay behind
  // the two taller stair towers and the small punched windows on level six.
  m.at(x,0,33.068,0,()=>{
    laboratories(m,w,7)
    screen(m,w,4)
    const bow=(t:number,y:number):V3=>[w*(t-.5),y,.243+3.396*4*t*(1-t)]
    for(let i=0;i<24;i++){
      const a=i/24,b=(i+1)/24
      m.quad(bow(a,14.347),bow(b,14.347),bow(b,20.287),bow(a,20.287),mirror,Skin.curtain,1,4,.913)
      m.quad(bow(a,20.281),bow(b,20.281),[w*(b-.5),20.281,0],[w*(a-.5),20.281,0],belt)
      for(const y of [14.35,20.285])m.beam(bow(a,y),bow(b,y),.145,belt,5)
    }
  })
  rearEntry(m)
  m.box(-21.19,0,-33.927,4.269,high,7.182,belt,tile)
  m.box(6.364,0,-33.927,1.652,high,7.182,belt,tile)
  // A turquoise barrel vault crosses the back of the roof.
  for(let i=0;i<18;i++) {
    const p=(u:number,j:number):V3=>[u,high+.667+4.176*Math.sin(j*Math.PI/18),-17.938+4.29*Math.cos(j*Math.PI/18)]
    m.quad(p(-28.193,i),p(13.717,i),p(13.717,i+1),p(-28.193,i+1),0x46c4dc,Skin.sheet,43,.741)
    for(const t of [-28.193,13.717])m.tri([t,high+.64,-17.938],p(t,i),p(t,i+1),0x51b7c7)
  }
  // Roof service paths with the broad light well left open.
  for(const k of sides){
    const u=k===1?16.538:-31.7
    m.box(u,high+.042,-1.011,.192,.124,65.828,steel)
    for(const z of [-28.394,1.651,13.313,24.124]){
      m.box(u,high,z,13.782,.119,.122,steel)
      m.box(u+4.271,high,z,.986,.646,1.034,ash)
      m.column(u+4.271,high+.641,z,.164,.992,steel,8)
    }
    m.detail(()=>line(12,63.299,v=>{
      m.box(u+8.08*k,high+.958,v-.57,.134,.628,.129,steel)
      m.box(u+8.08*k,high+1.579,v-.57,.072,.08,5.808,steel)
    }))
  }
  m.box(-7.208,high-.149,-17.938,42.184,.844,8.98,belt)
  m.slab(x,.071,11.649,30.476,31.682,0x7f8c55,Skin.lawn)
}

function frontCourt(m:Model) {
  // Two flights with a deep landing shared by the theatre's gallery.
  m.box(15.916,0,36.023,17.51,4.72,7.954,ash,tile)
  m.box(7.754,0,41.773,1.164,4.806,3.899,ash,tile)
  m.box(20.666,0,41.773,7.984,4.806,3.899,ash,tile)
  m.at(12.505,0,43.69,0,()=>{
    m.box(0,4.355,-1.809,8.474,.289,3.634,0xa59f94)
    m.wall(0,1.453,.046,8.343,2.924,0x44565b,Skin.glass,8,2)
    line(9,8.354,u=>m.box(u,1.491,.082,.052,2.912,.089,steel))
    m.box(0,3.609,.079,8.341,.051,.084,steel)
    m.wall(0,4.376,.046,8.401,1.032,belt,tile)
    goldLetters(m,0,5.209,.153,6.117,.869,'逸夫楼')
    for(const s of sides)m.box(s*4.297,1.926,.136,.043,.432,.058,white)
    for(const s of sides)m.box(s*.155,2.301,.178,.045,.558,.129,belt)
    sash(m,8.13,1.889,2.416,2.179,white,glass,undefined,3)
  })
  m.box(-6.691,.021,44.939,61.773,.065,43.413,0xcfc8b9,Skin.paving)
  m.slab(-25.08,.093,52.417,23.683,11.798,0xc6bfad,Skin.paving)
  waveSteps(m,stepLeft,stepRight,frontSteps,-1,run,4,drum.landing,stepHead)
  m.box((stepLeft+stepRight)/2,.057,(39.879+stepHead)/2,stepRight-stepLeft,
    drum.landing-.057,stepHead-39.879,0xc6bbae,Skin.granite)
  waveSteps(m,innerLeft,stepRight,innerSteps,-1,run,4,yifuLevel,39.687,drum.landing)
  forecourtBeds(m)
  visitor(m,15.918,drum.landing,53.947,-.38,0x485969)
}

// The taller burgundy border sits between two bands of green.
// Sweep their rounded shoulders along the same curve as the walking limit.
function forecourtBeds(m:Model) {
  const [left,right]=garden
  const ribbon=(start:number,end:number,height:number,color:number,salt:number)=>{
    const rim=Math.min(.194,(end-start)*.19)
    const strip=[[start+.06,.043],[start,height-.146],[start+rim,height],
      [end-rim,height],[end,height-.131],[end-.064,.037]]
    const edge=(x:number):V3[]=>{
      const z=bioGarden(x),wobble=.042*Math.sin(4.111*x+salt)
      return strip.map(([d,h],j)=>[x,h+(j>0&&j<5?.054*Math.sin(3.914*x+.831*j+salt):0),z+d+wobble])
    }
    let prev=edge(left)
    const endFace=(a:V3[])=>m.cap(a,color,Skin.foliage)
    endFace(prev)
    for(let i=1;i<=96;i++) {
      const x=lerp(left,right,i/96),curr=edge(x)
      for(let j=0;j<strip.length-1;j++){
        const c=tint(color,1+.052*Math.cos(i*1.184+j))
        if(j===0)m.quad(curr[0],prev[0],prev[1],curr[1],c,Skin.foliage,1,1,.49)
        else if(j===4)m.quad(prev[5],curr[5],curr[4],prev[4],c,Skin.foliage,1,1,.49)
        else m.quad(prev[j],prev[j+1],curr[j+1],curr[j],c,Skin.foliage)
      }
      prev=curr
    }
    endFace(prev.slice().reverse())
    m.detail(()=>{
      const r=random(salt)
      for(let i=0;i<176;i++){
        const x=lerp(left,right,(i+r())/176)
        const d=i%3===1?end-.121:end-rim-r()*(end-start-2*rim)
        m.ellipsoid(x,height-.064+r()*.084,bioGarden(x)+d,.147+r()*.168,.067+r()*.083,
          .151+r()*.14,tint(color,.83+r()*.364),5,2,true,Skin.foliage)
      }
    })
  }
  ribbon(.017,.967,1.293,0x829144,1329)
  ribbon(.86,2.891,1.635,0x813f3d,1351)
  ribbon(2.818,3.777,1.083,0x799a31,1379)
  const x=-12.376,z=bioGarden(x)+1.83
  m.ellipsoid(x,1.231,z,1.482,1.206,1.278,0x426334,16,7,true,Skin.foliage)
  m.detail(()=>{
    const r=random(681)
    for(let i=0;i<77;i++){
      const t=i*2.39996,v=(i+.5)/77,q=Math.sqrt(1-v*v)
      m.ellipsoid(x+1.412*Math.cos(t)*q,1.174+v*1.153,z+1.234*Math.sin(t)*q,
        .238,.194,.231,tint(0x537c32,.765+.362*r()),6,3,false,Skin.foliage)
    }
  })
}

function waveSteps(m:Model,l:number,r:number,foot:(x:number)=>number,dir:number,
  depth:number,count:number,h:number,back:number,base=.083){
  for(let i=0;i<32;i++){
    const a=lerp(l,r,i/32),b=lerp(l,r,(i+1)/32)
    const p=(u:number,j:number,y:number):V3=>[u,y,foot(u)+dir*depth*j/count]
    for(let j=0;j<count;j++){
      const low=lerp(base,h,j/count),high=lerp(base,h,(j+1)/count)
      const left=dir>0?b:a,right=dir>0?a:b
      m.quad(p(left,j,low),p(right,j,low),p(right,j,high),p(left,j,high),0x877c72,Skin.granite)
      m.quad(p(left,j,high),p(right,j,high),p(right,j+1,high),p(left,j+1,high),j%2?0xd2c6b6:0xc5b9aa,Skin.granite)
      if(!i||i===31){
        const x=i?b:a
        m.quad(p(x,j,.038),p(x,j+1,.038),p(x,j+1,high),p(x,j,high),shade)
      }
    }
    const u=dir>0?b:a,v=dir>0?a:b
    m.quad(p(u,count,h),p(v,count,h),[v,h,back],[u,h,back],0xc6bbae,Skin.granite)
    if(!i||i===31){
      const x=i?b:a
      m.quad(p(x,count,.062),p(x,count,h),[x,h,back],[x,.062,back],shade)
    }
  }
}

function southeast(m:Model) {
  curvedEnd(m)
  labEntrance(m)
  m.box(34.519,.024,-32.347,21.258,.055,17.005,0xbfb7a8,Skin.paving)
  waveSteps(m,25.428,40.064,rearSteps,1,2.744,8,labDoor.high,labDoor.sill)
  visitor(m,35.691,labDoor.high,-21.061,2.413,0x384453)
}

export function biology(m:Model) {
  m.at(BIO.x,BIO.base,BIO.z,BIO.yaw,()=>{
    mainBuilding(m)
    lectureTheatre(m)
    frontCourt(m)
    southeast(m)
  })
}
