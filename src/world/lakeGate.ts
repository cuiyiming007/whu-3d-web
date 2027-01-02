import { LAKE_GATE, gateGrade, passageHeight, forecourtHeight } from './lingboPlan.ts'
import type { WalkingSurface } from './walking.ts'
import { Model, Skin } from './mesh.ts'
import { lingboName, lingboBadge } from './lingboBadge.ts'
import { lingboPlaque } from './lingboPlaque.ts'
import { sides } from './details.ts'
import { type V3 } from './math.ts'

const stone=0xcdbc9f,edge=0xd2c1a5,iron=0x474b54,blue=0x253952
const lane=0x868882

/** Looking from the water, each shaft steps out at the door jamb. The belt
 * turns along the entire inside face, the narrower head is set back above it. */
function pier(m:Model,tall:boolean) {
  const s=tall?-1:1,x=tall?-3.126:.68
  const w=tall?1.607:1.084,wide=tall?1.204:.754,a=x+s*wide/2
  const height=tall?5.192:4.543,belt=tall?4.215:3.489
  const face=.474,rear=-.412,inner=.366,step=.159,edgeGap=.048
  const joint=0xb9ab94
  function course(l:number,r:number,y:number,t:number,front:number,back:number,col=stone){
    m.box(x+s*(l+r)/2,y,(front+back)/2,r-l,t-y,front-back,col,Skin.granite)
  }
  course(-edgeGap,w+edgeGap,-.362,.32,face+edgeGap,rear-edgeGap,edge)
  course(0,wide,.32,belt,face,rear)
  course(wide,w,.32,belt+.278,inner,rear+.017)
  course(step,wide,belt+.278,height,inner,rear+.087)
  course(wide,w,belt+.278,height,inner,rear+.087)
  for(const y of [.819,belt])course(-edgeGap,wide+edgeGap,y,y+.278,face+edgeGap,rear-edgeGap,edge)
  m.detail(()=>{
    // Flush joints in the washed aggregate wrap onto the reveals. Keep the
    // recessed return at the outer edge clear for the narrow shadow line.
    for(const y of tall?[1.852,2.56,3.261,3.971]:[1.72,2.415,3.127]){
      m.wall(a,y,face+.0018,wide,.0057,joint)
      m.wall(x+s*(w+wide)/2,y,inner+.002,w-wide,.005,joint)
      m.at(x,y,(face+rear)/2,-s*Math.PI/2,()=>m.wall(0,0,.002,face-rear,.005,joint))
    }
    for(const y of [.819,belt]){
      m.wall(a,y-.019,face+.002,wide,.019,0x978973)
      m.at(x,y,(face+rear)/2,-s*Math.PI/2,()=>m.wall(0,-.019,.002,face-rear,.019,0x9f927e))
    }
    m.wall(x+s*wide,.327,inner+.002,.014,belt+.276-.328,0xbaa88f)
    m.wall(x+s*(step+.193),belt+.286,inner+.002,.0055,height-belt-.289,joint)
  })
  if(tall){
    m.at(a,3.76,face,0,()=>lingboBadge(m))
    m.at(a,0,face,0,()=>lingboName(m))
  }else m.at(a,2.368,face,0,()=>lingboPlaque(m))
}

/** Seven rectangular loops on each moving leaf. Upper cross ties bridge
 * adjacent loops, lower ties go through the loops themselves. */
function vehicleLeaves(m:Model){
  m.label(-2.804,2.133,.115,.344,.093,'入口','#e2f4ef','transparent')
  m.label(-2.804,2.035,.115,.323,.085,'Entrance','#e2f4ef','transparent')
  for(const s of sides){
    const middle=-1.223+s*.031,end=-1.223+s*1.808
    const center=(middle+end)/2,span=Math.abs(end-middle)
    const y=.166,h=2.361,z=.023
    for(const x of [middle,end])m.box(x,y,z,.056,h-y,.08,iron)
    for(const k of [y,h-.055])m.box(center,k,z,span-.056,.055,.08,iron)
    m.detail(()=>{
      const pitch=(span-.09)/7,a=.061
      for(let i=0;i<7;i++){
        const x=center+(i-3)*pitch
        for(const u of sides)m.box(x+u*a,.329,z,.023,1.876,.035,iron)
        for(const k of [.317,.617,2.191])m.box(x,k,z,2*a+.021,.026,.041,iron)
        for(const k of [.221,2.216])m.box(x,k,z,.026,.098,.039,iron)
        if(i<6)m.box(x+pitch/2,1.931,z,pitch-2*a,.026,.037,iron)
      }
      for(const side of sides)m.box(center+side*(3.25*pitch+.068),1.931,z,.084,.026,.037,iron)
      for(const y of [.337,1.751]){
        m.box(end+s*.064,y,.001,.122,.121,.105,iron)
        m.column(end+s*.068,y-.037,.08,.032,.212,iron,8)
      }
      m.box(middle,y-.145,.054,.018,.223,.024,iron)
    })
  }
  m.box(-1.223,1.141,-.039,3.572,.077,.038,iron)
  m.box(-1.223,.558,-.075,3.581,.584,.036,0xc7c7bf,Skin.panel)
  m.detail(()=>{
    m.box(-1.21,.849,.076,.468,.042,.042,iron)
    for(const x of [-2.233,-1.224,-.276])m.box(x,.504,-.065,.032,.64,.055,iron)
    // The camera arm cantilevers from the taller pier and stops short of
    // the right pier. There is no transom spanning the driveway.
    m.box(-2.269,3.752,.061,1.715,.052,.066,0x696f77)
    for(const x of [-1.671,-1.469]){
      m.box(x,3.723,.083,.039,.147,.091,0x4c5057)
      m.box(x,3.838,.137,.099,.085,.225,0x63676c)
      m.wall(x,3.85,.251,.078,.062,0x22252b)
    }
    m.box(-2.804,1.601,.084,.458,.667,.052,0x20537e)
    for(let i=0;i<5;i++)m.wall(-2.804,1.697+i*.063,.114,.293-(i%2)*.086,.01,0xbcd4da)
  })
}

function grille(m:Model,l:number,r:number,z:number,h:number,n:number) {
  // Flat rails replaced the earlier scrollwork and curved upper edge.
  const width=(r-l)/n
  for(const y of [.115,h-.061])m.box((l+r)*.5,y,z,r-l,.06,.076,iron)
  for(let i=0;i<=n;i++){
    const x=l+width*i
    m.box(x,.137,z,.037,h-.167,.044,iron)
    if(i===n)continue
    m.detail(()=>{
      for(const s of sides)m.box(x+width*(.5+s*.309),.252,z,.021,h-.488,.031,iron)
      for(const y of [.228,h-.244])m.box(x+width*.5,y,z,width*.643,.028,.035,iron)
      for(const y of [.568,h-.556])m.box(x,y,z,width*.411,.025,.035,iron)
    })
  }
}

function passage(m:Model) {
  // Open side bay at the right. The walk passes under both lintels and
  // continues through the guard room footprint, not through the iron gates.
  m.box(2.804,2.99,-3.551,6.053,.194,6.302,stone,Skin.granite)
  m.box(2.794,3.181,-3.522,5.917,.061,6.178,0xafaba1,Skin.membrane)
  m.box(4.723,-.35,-3.312,2.114,3.359,6.718,stone,Skin.granite)
  m.box(.81,-.35,-3.692,2.027,3.449,5.992,0xcbbca6,Skin.granite)
  m.box(3.783,2.656,-.08,4.111,.58,.859,stone,Skin.granite)
  m.box(3.782,2.145,-.073,4.113,.249,.851,stone,Skin.granite)
  m.box(4.661,2.393,.126,2.241,.276,.168,0x5c5856,Skin.glass)
  m.box(4.662,-.318,.167,2.249,2.472,.363,stone,Skin.granite)
  m.box(2.705,1.985,-1.36,1.827,.066,.249,iron)
  m.box(2.705,2.051,-1.36,1.827,.273,.167,0x324444,Skin.glass)
  m.box(2.705,2.057,-1.26,.505,.168,.057,blue)
  m.box(2.705,2.324,-1.36,1.827,.727,.249,iron)
  m.label(2.705,2.066,-1.223,.322,.153,'入校','#f5f8ec','transparent')
  m.box(2.742,1.991,-6.186,1.883,.274,.192,iron)
  m.box(2.751,2.235,-6.181,1.896,.795,.223,stone,Skin.granite)
  m.at(2.742,2.134,-6.284,Math.PI,()=>m.label(0,0,.029,.694,.207,'出校','#f3f6eb','#344369'))
  for(const s of sides){
    const x=2.745+s*.818
    m.box(x,.002,-3.405,.187,1.032,1.577,0x909494,Skin.metal)
    m.box(x,1.02,-3.173,.207,.308,.294,iron)
    m.box(x,1.342,-3.10,.236,.064,.194,0xc2c7bf)
    m.box(x,.321,-3.671,.174,1.642,.184,iron)
    m.box(x,1.188,-2.994,.137,.033,.017,0x83d9c7)
    m.wall(x,.193,-2.61,.146,.722,blue)
    m.wall(x,.837,-2.603,.063,.033,0x74f1b9)
  }
  m.detail(()=>{
    for(let u=3.65;u<5.76;u+=.097)m.box(u,2.393,.284,.024,.266,.041,0xb7aea0)
    for(let h=.514;h<2.144;h+=.633)m.wall(4.663,h,.351,2.244,.008,0xb9a989)
    for(const x of [3.847,4.989])m.wall(x,.02,.351,.006,2.131,0xb9a989)
    for(const side of sides){
      const x=2.745+side*.818
      m.box(x,1.38,-3.098,.215,.369,.089,iron)
      m.wall(x,1.44,-3.051,.171,.278,0x668697,Skin.glass)
      m.box(x,1.746,-3.098,.097,.048,.088,iron)
      m.wall(x,.917,-2.605,.158,.027,0x70c878)
      // Open barriers turn into the sides of the lane.
      m.box(x-side*.118,.28,-3.439,.023,.413,.039,iron)
      for(const h of [.278,.681])m.box(x-side*.118,h,-3.126,.023,.026,.656,iron)
    }
    for(const s of sides){
      m.at(s<0?1.842:3.652,0,-4.39,-s*Math.PI/2,()=>{
        m.wall(0,.982,.042,3.982,1.177,0x5a6765,Skin.glass,5,1)
        m.box(0,.899,.068,4.13,.092,.138,edge)
      })
      m.at(2.685+s*.767,0,-.541,-s*Math.PI/2,()=>grille(m,-.643,.643,0,2.109,4))
    }
    m.at(4.624,0,-6.702,Math.PI,()=>m.wall(0,.951,.037,1.783,1.289,0x737b78,Skin.glass,3,1))
    m.box(5.613,-.25,.387,.095,3.473,.082,0x9d9487)
    m.box(5.076,3.24,-1.491,.913,.609,.442,0x868681,Skin.compressor)
    m.box(3.891,3.184,.087,.517,.297,.445,edge)
    m.wall(3.872,3.281,.313,.32,.162,blue)
    m.box(3.836,2.107,.369,.594,.357,.049,blue)
    for(const s of sides){
      const x=2.745+s*.857
      m.box(x,1.006,-1.351,.074,1.251,.186,iron)
      for(const z of [-.68,-3.116,-5.426])m.box(x,2.46,z,.081,.57,.137,edge)
    }
    for(const z of [-.68,-3.116,-5.426]){
      m.box(2.744,2.467,z,1.764,.121,.228,0xa49e93)
      m.box(2.744,2.454,z,.689,.028,.146,0xfaf1d2)
    }
    for(const x of [-.16,5.83])m.box(x,3.164,-3.512,.118,.197,6.307,edge,Skin.granite)
    m.box(2.836,3.164,-6.647,5.955,.197,.118,edge,Skin.granite)
    m.box(2.688,2.083,-.238,.182,.074,.212,0xe6dec9)
  })
  m.label(3.836,2.223,.397,.529,.143,'开放时间','#eeedde','transparent')
}

function wall(m:Model) {
  m.box(-10.927,-.412,-.057,9.82,3.665,.728,stone,Skin.granite)
  m.box(-10.281,2.651,-.007,11.116,.589,.828,stone,Skin.granite)
  m.box(-5.372,2.151,-.01,1.307,.243,.835,stone,Skin.granite)
  grille(m,-6.02,-4.73,.073,2.151,5)
  for(const s of sides) {
    const l=s<0?-29:5.727,r=s<0?-15.75:22
    m.box((l+r)*.5,-.962,0,r-l,1.383,.384,stone,Skin.granite)
    m.box((l+r)*.5,.42,0,r-l,.133,.451,edge)
    for(const h of [.592,2.12])m.box((l+r)*.5,h,0,r-l,.063,.092,iron)
    for(let x=l+.04;x<=r;x+=.157)m.box(x,.549,0,.036,1.671,.04,iron)
    for(let x=l+.136;x<r;x+=5.195){
      m.box(x,-.3,0,.429,2.631,.471,stone,Skin.granite)
      m.box(x,2.281,0,.527,.112,.568,edge)
    }
  }
  m.detail(()=>{
    for(let h=.743;h<3;h+=.683)m.wall(-11.124,h,.309,9.417,.009,0xb3a694)
    for(const x of [-13.981,-11.279,-8.591])m.wall(x,0,.309,.008,2.649,0xb9ac96)
  })
}

/** Yellow box immediately in front of the two leaves. The zebra crossing
 * itself is on Donghu South Road in the embankment frame. */
function apron(m:Model,surface:WalkingSurface) {
  const slope=(a:number,b:number,l:number,r:number,y:(v:number)=>number,c:number,skin:number)=>{
    m.quad([l,y(b),b],[r,y(b),b],[r,y(a),a],[l,y(a),a],c,skin,r-l,b-a)
    for(const x of [l,r])m.quad([x,y(a),a],[x,y(b),b],[x,-.655,b],[x,-.655,a],0xa0988a)
  }
  slope(-9.38,-.71,-8.085,1.724,forecourtHeight,lane,Skin.road)
  slope(-.71,7.61,-8.085,2.29,forecourtHeight,lane,Skin.road)
  slope(-11.28,-6.23,1.705,3.766,passageHeight,0x989485,Skin.granite)
  slope(-6.23,6.92,1.705,3.766,passageHeight,0x989485,Skin.granite)
  const bollards=[-7.12,-5.078,-2.626,-1.017,1.623,4.866]
  for(const x of bollards)surface.obstacle(...LAKE_GATE.world(x,6.447),.181)
  const stonePosts=sides.flatMap(s=>Array.from({length:4},(_,i)=>s<0?-8.662-i*1.72:5.72+i*1.72))
  const curb=(x:number)=>7.141+x*.061
  for(const x of stonePosts)surface.obstacle(...LAKE_GATE.world(x,curb(x)),.15)
  m.detail(()=>{
    // Stripes across the driveway join the perpendicular lakeside crossing.
    for(let i=-12;i<=7;i++)
      m.slab(i*.626+.215,-.005,6.747,.31,1.878,0xf4ebd5)
    for(const x of bollards) {
      const z=6.447
      m.box(x,0,z,.346,.051,.343,iron)
      m.column(x,.038,z,.139,.606,0x363737,8,.075)
      for(const h of [.138,.397,.491])m.column(x,h,z,.147-h*.093,.034,0xe5daca,8)
    }
    for(const x of stonePosts){
      const z=curb(x)
      m.column(x,-.06,z,.137,.446,0xaca99c,9)
      m.column(x,.314,z,.139,.043,0xe8e3d2,9)
    }
    for(const x of [4.49,4.961]){
      m.box(x,-.036,.773,.344,.038,.344,iron)
      m.column(x,-.011,.773,.144,.684,0xdb582f,8,.033)
      for(const h of [.209,.401])m.column(x,h,.773,.147-h*.155,.094,0xf9f5dc,8,.134-h*.155)
    }
    const paint=0xf3cc61
    for(const z of [1.007,5.351])m.slab(-2.883,.011,z,10.221,.088,paint)
    for(const x of [-7.948,2.168])m.slab(x,.011,3.187,.094,4.397,paint)
    for(const s of sides)for(let i=-4;i<=4;i++){
      const x=-2.89+i*1.767
      const a=Math.max(-2.173,-7.96-x),b=Math.min(2.173,2.153-x)
      if(a>=b)continue
      const pt=(u:number,off:number):V3=>[x+u,.013,3.187+s*u+off]
      m.quad(pt(a,-.054),pt(a,.054),pt(b,.054),pt(b,-.054),paint)
    }
  })
}

export function lakeGate(m:Model,surface:WalkingSurface){
  m.at(LAKE_GATE.x,gateGrade,LAKE_GATE.z,LAKE_GATE.yaw,()=>{
    apron(m,surface)
    wall(m)
    pier(m,true)
    pier(m,false)
    vehicleLeaves(m)
    passage(m)
  })
}
