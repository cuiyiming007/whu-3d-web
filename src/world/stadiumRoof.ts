import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { line, sides } from './details.ts'

const enamel=0x156776,blade=0x448795,soffit=0x153b4a,edge=0x204958
export const slope=.226
export const lowestRidge=22.464
const peak=26.6,rake=.241,side=41.74

/** Each end projects to a shallow point in plan as well as in elevation.
 * The clerestories occupy the vertical break between overlapping pitches. */
function slopePanel(m:Model,half:number,front:number,back:number,h:number,direction=0,glass=true){
  // Local x descends the right slope. Local z is positive on the south
  // half, negative on the north. A central sheet runs from end to end.
  const full=direction===0,sign=direction||1
  const v=(x:number)=>front-x*rake
  const p=(x:number,z:number,lift=0):V3=>[x,h-x*slope+lift,z*sign]
  const a=full?-v(0):back,b=full?-v(half):back-half*rake
  const face=(l:V3,r:V3,s:V3,t:V3,col:number,skin=0)=>{
    if(sign>0)m.quad(l,r,s,t,col,skin)
    else m.quad(r,l,t,s,col,skin)
  }
  face(p(0,v(0)),p(half,v(half)),p(half,b),p(0,a),enamel,Skin.battenSeam)
  face(p(0,a,-.71),p(half,b,-.71),p(half,v(half),-.71),p(0,v(0),-.71),soffit)
  face(p(half,v(half),-.71),p(half,b,-.71),p(half,b),p(half,v(half)),edge)
  m.beam(p(half,v(half)),p(half,b),.123,blade,4)
  for(const end of full?sides:[1]) {
    const x=sign*end<0?half:0,u=half-x
    const lip=(x:number,y:number,back=0)=>p(x,(v(x)-back)*end,y)
    m.quad(lip(x,-.71),lip(u,-.71),lip(u,0),lip(x,0),0x185362)
    for(const [lift,tint] of [[0,0x7da4ac],[-.355,soffit],[-.667,blade]])m.beam(lip(x,lift),lip(u,lift),.091,tint,4)
    const band=(i:number,y:number)=>lip(i,y,-.048)
    m.quad(band(x,-.326),band(u,-.326),band(u,-.044),band(x,-.044),0x266677)
    if(glass){
      const joint=(x:number,y:number)=>lip(x,y,.764)
      const left=full?x:Math.min(x,half-2.327),right=full?u:Math.min(u,half-2.327)
      m.quad(joint(left,-2.213),joint(right,-2.213),joint(right,-.677),joint(left,-.677),0x293e49,Skin.glass,26,1,.68)
      const curb=full?-1.918:-1.904
      m.beam(joint(left,curb),joint(right,curb),.157,0x296877,4)
      m.quad(joint(left,-2.25),joint(right,-2.25),lip(right,curb,.713),lip(left,curb,.713),enamel)
    }
  }
  if(!full&&glass){
    // The middle sheet flies free past the glass corner. Return the
    // clerestory into the wall instead of boxing in the eave.
    const u=half-2.327,front=v(u)-.761,end=back-u*rake-.033
    face(p(u,front,-2.071),p(u,end,-2.071),p(u,end,-.669),p(u,front,-.669),edge)
    face(p(u,front,-2.075),p(u,front,-.673),p(38.69,v(38.69)-.773,-.673),p(38.69,v(38.69)-.773,-2.075),edge)
  }
  m.detail(()=>{
    // The rain cap runs over the hip up to the ends of the lantern.
    // Keep the narrow seams in the filtered finish on the metal faces.
    const lo=full?29.474:back
    for(const s of full?sides:[1]){
      m.quad(p(0,s*front,.064),p(.181,s*v(.181),.06),p(.181,s*lo,.06),p(0,s*lo,.064),0x438090)
      m.beam(p(.195,s*front,.034),p(.195,s*lo,.034),.043,edge,4)
    }
  })
}

function roofLights(m:Model) {
  const h=peak
  const p=(x:number,z:number,up=0):V3=>[x,h-x*slope+up,z]
  // Six narrow lanterns cross the pitch. Both panes broaden towards
  // the eaves, meet at a raised spine and fold back down at the tip.
  line(6,42,z=>{
    const top=5.61,shoulder=34.24,tip=37.76
    const width=(x:number)=>.436+(x-top)*.0248
    const edgeAt=(x:number,s:number)=>p(x,z+s*width(x),.176)
    const spine=(x:number)=>p(x,z,.176+width(x)*.769)
    const end=p(tip,z,.176)
    const curb=(l:V3,r:V3)=>{
      m.quad([l[0],l[1]-.18,l[2]],[r[0],r[1]-.18,r[2]],r,l,0x225a6a)
      m.beam(l,r,.051,0x235567,4)
    }
    for(const s of sides){
      const a=edgeAt(top,s),b=edgeAt(shoulder,s),c=spine(shoulder)
      const l=s>0?top:shoulder,r=s>0?shoulder:top
      m.quad(spine(l),edgeAt(l,s),edgeAt(r,s),spine(r),0x356070,Skin.ridgeGlass,1,16)
      if(s>0)m.tri(c,b,end,0x356070,Skin.ridgeGlass)
      else m.tri(c,end,b,0x356070,Skin.ridgeGlass)
      curb(a,b)
      curb(b,end)
      m.beam(a,spine(top),.082,edge,4)
    }
    curb(edgeAt(top,-1),edgeAt(top,1))
    m.tri(edgeAt(top,-1),edgeAt(top,1),spine(top),edge)
    m.beam(spine(top),spine(shoulder),.049,0x427482,4)
    m.beam(spine(shoulder),end,.049,blade,4)
  })
  // Roof lantern. The bottom of the glass sits on a folded metal curb.
  const w=4.53,d=29.47
  const q=(x:number,z:number):V3=>[x,29.14-(slope+(29.14-h-.40)/w)*x,z]
  for(const s of sides){
    const t=d*s
    m.tri(q(0,t),p(0,t,.4),q(w,t),0x1c5360)
    m.quad(p(0,t),p(w,t),q(w,t),p(0,t,.4),edge)
    m.beam(q(0,t),q(w,t),.156,enamel,4)
    m.beam(q(0,t),q(w,t),.093,0x7997a2,5)
  }
  // The panoramic views resolve sixty lights along the ridge. The
  // two rows share a thicker transom. Finer bars are part of the glass.
  m.quad(q(0,d),q(w,d),q(w,-d),q(0,-d),0x3f5069,Skin.ridgeGlass,2,60)
  m.quad(p(w,d),p(w,-d),q(w,-d),q(w,d),0x296479)
  for(const l of [0,w/2,w])m.beam(q(l,-d),q(l,d),l===0?.072:.083,l===0?0x8b96a4:0x354252,4)
  m.detail(()=>{
    m.box(w+.016,h-w*slope+.124,0,.078,.166,2*d,0x87949d)
    m.beam(q(w-.012,-d),q(w-.012,d),.104,0x354047,4)
  })
}

// The upper sheet stops short of the edge. The open lattice and the
// inclined solar screen are two planes, supported by the same frames.
function sideShade(m:Model){
  const end=45.83,d=29.4,outer=peak-end*slope
  const p=(x:number,z:number,lift=0):V3=>[x,peak-x*slope+lift,z]
  const foot=(z:number):V3=>[41.495,11.999,z]
  const top=(z:number)=>p(end,z,-.48)
  for(const sign of sides){
    const z=d*sign,v=(41.235-end*rake)*sign
    // Full metal return at both corners.
    const corners=[p(side,z),p(end,z),p(end,v),p(side,(41.235-side*rake)*sign)]
    const low=corners.map(([x,y,z]):V3=>[x,y-.685,z])
    m.quad(corners[0],corners[1],corners[2],corners[3],enamel,Skin.battenSeam)
    m.quad(low[3],low[2],low[1],low[0],soffit)
    for(const j of [0,1,2]){
      m.quad(low[j],low[j+1],corners[j+1],corners[j],0x1b5565)
      m.beam(corners[j],corners[j+1],.097,blade,4)
      m.beam(low[j],low[j+1],.084,blade,4)
    }
    m.quad(p(40.22,z,-2.93),p(side,z,-2.93),p(side,z,-.67),p(40.22,z,-.67),edge)
  }
  m.box(end,outer-.496,0,.176,.517,d*2,edge)
  for(const h of [-.54,-.048])m.beam(p(end,-d,h),p(end,d,h),.116,blade,4)
  m.beam(foot(-d),foot(d),.13,0x464f5b,4)
  // These purlins can be seen through the canopy from the doors below.
  line(5,end-side-.51,x=>m.beam(p((side+end)/2+x,-d,-.174),p((side+end)/2+x,d,-.174),.078,0x59686c,4))
  line(57,d*2,z=>m.beam(p(side,z,-.131),p(end,z,-.131),.089,0x687575,4))
  line(15,58.8,z=>{
    m.beam(foot(z),top(z),.249,0x464b55,4)
    m.beam(p(40.29,z,-.631),top(z),.216,0x3a4750,4)
  })
  const a=foot(0),b=top(0)
  for(let j=1;j<13;j++){
    const t=j/13
    m.box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0,.185,.105,d*2-.178,0x414951)
  }
}

export function hallRoof(m:Model) {
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    slopePanel(m,side,41.235,0,peak)
    roofLights(m)
    sideShade(m)
    for(const end of sides){
      slopePanel(m,41.65,49.295,40.371,24.466,end)
      slopePanel(m,39.72,57.31,48.372,lowestRidge,end,false)
    }
  })
}
