import { Model, Skin } from './mesh.ts'
import { type Context } from './collegeParts.ts'
import { line } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { lawEntry, languageEntry, eave, floor, pitch } from './fengyuanPlan.ts'
import { glazedStair, receiverDeck, squareStair } from './fengyuanStairs.ts'
import { frontBlock } from './fengyuanPortal.ts'
import { bays, blue, cap, chalk, edge, frame, lantern, pearl, returnHip,
  stairTower, stone, tile, wing } from './fengyuanWings.ts'
import { hippedTiles } from './campusEaves.ts'

/** Behind Law the projecting hall ends in an oval. Its dark cover and the
 * light, narrow rim stand out in the vertical photograph. The height and
 * arrangement of glazing below the overhang are estimates. */
function rearHall(m:Model) {
  const n=24,y=13.427
  const arc=(i:number,h:number,s=0):V3=>{
    const a=(i/n-.5)*Math.PI
    return [-2.957+(15.941+s)*Math.sin(a)+.809*Math.cos(a),h,12.014+(19.801+s)*Math.cos(a)]
  }
  const point=(x:number,z:number):V2=>[x,z]
  const plan:V2[]=[[-18.898,1.755]]
  for(let i=0;i<n;i++){
    const [x,,z]=arc(i,0),[a,,b]=arc(i+1,0)
    plan.push(point(x,z))
    if(i===n-1)plan.push(point(a,b),[a,1.755])
    const w=Math.hypot(a-x,b-z)
    m.at((x+a)/2,0,(z+b)/2,Math.atan2(z-b,a-x),()=>{
      m.wall(0,-1.85,0,w+.029,y+1.85,pearl,Skin.longSlip)
      m.wall(0,-1.79,.036,w+.013,3.215,stone,Skin.granite)
      m.wall(0,1.396,.042,w-.132,y-2.574,0x39545d,Skin.curtain,2,7)
      m.box(w/2,1.385,.096,.153,y-1.785,.23,frame)
      for(const h of [5.047,8.881,12.236])m.box(0,h,.102,w+.134,.174,.237,edge)
      if(i===n/2||i===n/2-1)m.wall(0,.061,.212,w-.037,3.359,blue,Skin.glass,2,1)
    })
    m.quad(arc(i,y-.51,.345),arc(i+1,y-.51,.345),arc(i+1,y,.345),arc(i,y,.345),edge)
    m.quad(arc(i,y,.345),arc(i+1,y,.345),arc(i+1,y,-.131),arc(i,y,-.131),cap)
  }
  m.polygon(plan,y-.042,0x373c42,Skin.panel)
  m.box(-2.99,-1.887,5.868,31.81,y+1.807,12.431,pearl,Skin.longSlip)
  m.detail(()=>{
    for(let k=1;k<n;k++){
      const [x,h,z]=arc(k,y-.03,-.39)
      m.beam([x,h,2],[x,h,z],.036,0x6c7273,4)
    }
    m.box(-2.12,.016,31.971,4.19,.126,1.217,cap)
  })
}

function terrace(m:Model,x:number,b:number,f:number){
  m.at(x,0,0,0,()=>{
    line(5,21.182,u=>m.box(u,.171,f-.324,.617,14.731,.618,chalk,Skin.longSlip))
    m.box(0,14.521,(f+b)/2,21.79,.58,f-b,pearl,Skin.render)
    m.slab(0,15.103,(f+b)/2,21.684,f-b-.114,0xc3bdb5,Skin.paving)
    line(5,21.182,u=>m.box(u,15.083,(f+b)/2,.45,.47,f-b,edge))
    m.box(0,15.086,f-.243,21.721,.477,.493,cap)
  })
}

export function lawschool({m}:Context){
  m.at(lawEntry.x,0,lawEntry.z,Math.PI,()=>frontBlock(m,true))
  // Four storeys on both sides of the plaza, five on its central axis.
  wing(m,-64.143,-28.779,-32.226,-13.048,4,true,'ws','ne')
  wing(m,22.035,57.669,-31.642,-13.028,4,true,'es','nw')
  wing(m,-67.812,-57.952,-13.133,3.216,4,false,'we')
  stairTower(m,-67.208,-20.72,6.245,7.368,18.155,-Math.PI/2)
  wing(m,-47.305,-28.77,-13.097,-2.09,4,false,'w')
  wing(m,-50.477,-23.894,-2.169,10.334,4,false,'w','s')
  wing(m,-28.826,-18.832,.13,11.451,4,false,'')
  terrace(m,-35.777,10.229,13.889)
  lantern(m,-58.389,12.51,18.693,27.268,Math.PI)
  wing(m,-57.966,-47.336,3.17,11.426,3,false,'n')
  wing(m,52.542,57.667,-13.112,1.841,3,false,'w')
  wing(m,56.34,67.139,-22.291,-6.418,3,false,'enw')
  wing(m,22.011,28.311,-13.088,.441,3,false,'e')
  wing(m,16.332,41.605,-.81,10.586,3,false,'n','s')
  wing(m,12.721,20.195,.065,11.571,3,false,'')
  terrace(m,28.237,10.429,14.329)
  // The east return has a planted terrace in the inside corner of the L.
  const h=eave-pitch,w=16.472
  m.box(49.613,-1.84,16.725,w,h+1.433,29.846,pearl,Skin.longSlip)
  m.box(63.232,-1.746,23.458,10.932,h+1.339,16.403,pearl,Skin.longSlip)
  m.at(55.086,0,31.663,0,()=>bays(m,7,27.217,4))
  m.at(41.371,0,16.719,-Math.PI/2,()=>bays(m,7,29.777,4))
  m.at(68.719,0,23.478,Math.PI/2,()=>bays(m,4,16.252,4))
  m.at(49.613,0,1.784,Math.PI,()=>bays(m,4,w,4))
  m.at(40.261,h,.639,0,()=>returnHip(m,29.523,32.186,18.794))
  wing(m,57.806,70.914,1.909,15.41,3,false,'en')
  m.detail(()=>{
    for(const x of [59.463,63.127,66.745,69.487])for(const v of [3.73,6.42,9.69,13.31]){
      m.box(x,15.182,v,1.285,.382,1.202,stone)
      m.ellipsoid(x,15.413,v,.84,.618,.72,(x+v)%2>1?0x71843a:0x547442,7,4,true)
    }
  })
  rearHall(m)
}

function eastWall(m:Model) {
  const outer:V2[]=[[43.787,-32.467],[47.24,-24.42],[48.971,-18.674],
    [49.636,-13.718],[49.819,-9.064],[49.748,-4.116],[48.811,2.375]]
  const top=14.769
  for(let i=1;i<outer.length;i++){
    const [x,z]=outer[i-1],[a,b]=outer[i],w=Math.hypot(a-x,b-z)
    m.at((a+x)/2,0,(b+z)/2,Math.atan2(z-b,a-x),()=>{
      m.wall(0,-1.66,0,w+.01,floor+1.66,stone,Skin.granite)
      m.wall(0,2.04,.022,w,top-2.04,pearl,Skin.academic,Math.round(w/3.5),3)
      m.box(0,top-.275,0,w+.234,.496,.502,cap)
      m.box(-w/2,1.24,0,.357,top-1.304,.4,pearl,Skin.longSlip)
    })
  }
  m.polygon([...outer,[38.487,2.375],[38.487,-32.467]],top,0xb8b4a9,Skin.paving)
  m.wall(43.666,1.235,2.378,10.316,top-1.251,pearl,Skin.academic,3,3)
}

export function languages({m}:Context) {
  m.at(languageEntry.x,0,languageEntry.z,0,()=>{
    frontBlock(m,false)
    squareStair(m)
    glazedStair(m)
  })
  wing(m,-46.21,-9.588,19.474,39.485,4,true,'n','sew',3.971)
  wing(m,-52.694,-38.607,9.098,33.288,3,false,'we')
  stairTower(m,-49.411,30.198,6.477,6.197,22.107)
  wing(m,-48.954,-38.581,2.316,9.135,3,false,'we')
  wing(m,-20.93,-10.434,7.642,19.486,3,false,'w')
  wing(m,-15.302,-10.414,-5.053,7.711,3,false,'we')
  wing(m,-10.452,-4.128,.155,19.485,3,false,'e')
  // The west wing has an L-shaped roof and looks toward the second court.
  const y=eave-.453
  m.box(-33.992,-1.831,-14.105,37.537,y+1.849,18.711,pearl,Skin.longSlip)
  m.box(-45.635,-1.971,-1.213,14.275,y+1.987,7.184,pearl,Skin.longSlip)
  m.at(-26.84,0,-4.736,0,()=>bays(m,6,23.264,5))
  m.at(-33.991,0,-23.469,Math.PI,()=>bays(m,9,37.482,5))
  m.at(-52.774,0,-10.534,-Math.PI*.5,()=>bays(m,6,25.837,5))
  m.at(-45.631,0,2.379,0,()=>bays(m,3,14.216,5))
  m.at(-14.163,eave,-24.534,-Math.PI*.5,()=>returnHip(m,28.056,39.741,16.56))
  stairTower(m,-49.541,-20.067,6.48,6.842,25.473,-Math.PI/2)
  lantern(m,-12.851,-23.344,18.498,27.015,0)
  wing(m,-3.656,6.198,-28.246,-21.202,4,false,'ns')
  // Far ridge widens over the small room to the east. An extra pitch
  // covers the return and continues into the short terrace by the stair.
  const n=eave-.415
  m.box(21.528,-1.814,-30.152,30.703,n+1.89,17.62,pearl,Skin.longSlip)
  m.at(21.509,0,-39.007,Math.PI,()=>bays(m,8,30.661,5))
  m.at(20.151,0,-21.309,0,()=>bays(m,7,27.981,5))
  m.at(6.16,0,-30.152,-Math.PI/2,()=>bays(m,4,17.628,5))
  m.at(24.937,eave,-30.157,0,()=>hippedTiles(m,39.539,19.819,3.211,tile,edge))
  receiverDeck(m)
  wing(m,8.269,38.551,-21.375,.208,3,false,'w')
  stairTower(m,40.37,-35.738,6.933,6.558,25.097,Math.PI)
  wing(m,36.837,43.815,-32.48,-21.28,5,false,'e')
  wing(m,38.505,48.894,2.363,10.505,3,false,'s')
  wing(m,47.177,57.47,2.43,10.517,3,false,'sne')
  eastWall(m)
}
