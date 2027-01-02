import { Model, Skin } from './mesh.ts'
import { spray } from './planting.ts'
import { lerp, random, type V3 } from './math.ts'
import { sides } from './details.ts'
import { canteenName, courses } from './meiDiningSign.ts'
import { cornerSign, signWall, eastPlane, eastRuns, flights, pads, pit, pitLevel, plinth, rails, shadeRow, shops, staffPath, street, tables, treeFlight, type Flight } from './meiDiningPlan.ts'

const metal=0x848d90,stone=0xc4bcb0,gray=0x817969,walnut=0x935735

function balusters(m:Model,a:V3,b:V3) {
  const w=Math.hypot(a[0]-b[0],a[2]-b[2])
  const at=(t:number,h:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+h,lerp(a[2],b[2],t)]
  m.beam(at(0,1.043),at(1,1.043),.035,metal,6)
  m.beam(at(0,.146),at(1,.146),.025,metal,4)
  m.detail(()=>{
    m.beam(at(0,.921),at(1,.921),.019,metal,4)
    const count=Math.ceil(w/.139)
    for(let j=0;j<count;j++){
      const p=at(j/count,0)
      if(j%9===0)m.box(...p,.052,1.043,.052,metal,Skin.metal)
      else m.box(...at(j/count,.135),.019,.893,.019,0xb1b5b3,Skin.metal)
    }
  })
}

function flight(m:Model,g:Flight){
  const {w,low,high,n,run,f}=g,rise=(high-low)/n,step=run/n
  m.at(f.x,low,f.z,f.yaw,()=>{
    const depth=low-street+.53
    for(let i=0;i<n;i++){
      const v=(i+.5)*step,h=(i+1)*rise
      m.platform(0,-depth,v,w,h+depth-.038,step,0xaba497,Skin.granite,stone,Skin.paving,.675)
      m.box(0,h-.038,v-.011,w+.004,.038,step+.022,stone,Skin.granite)
    }
    if(g!==treeFlight)return
    for(const s of sides){
      const x=s*(w/2-.043)
      const p=(u:number,t:number,h:number):V3=>[x+u*.074,(high-low)*t+h,run*t]
      m.quad(p(-1,1,.214),p(1,1,.214),p(1,0,.214),p(-1,0,.214),0xc9bfb4,Skin.granite)
      for(const k of sides)m.quad(p(k,0,-depth),p(k,1,-depth),p(k,1,.214),p(k,0,.214),gray,Skin.granite)
    }
  })
}

function streetSign(m:Model) {
  // The sign spans the return. The stairs rise past the left end and
  // turn right behind the name. The cap follows the rail on the landing.
  const west=-26.113,east=-19.424,turn=-21.67
  m.at((turn+west)/2,plinth,-18.732,Math.PI,()=>{
    const width=turn-west
    m.box(0,-.047,-1.324,width,-plinth+.037,2.647,0x494640,Skin.ashlar)
    m.box(0,-plinth-.062,-1.31,width+.018,.062,2.731,stone,Skin.granite)
    m.detail(()=>courses(m,width,-plinth-.069))
    m.at(-.426,1.386,.084,0,()=>canteenName(m,3.137))
  })
  const p=(x:number,y:number,z=-18.733):V3=>[x,y,z]
  m.quad(p(east,plinth),p(turn,plinth),p(turn,0),p(east,plinth/2),0x605d55,Skin.ashlar,2.246,1.693)
  m.quad(p(east,plinth),p(east,plinth/2),p(east,plinth/2,-16.451),p(east,plinth,-16.451),0x615c53,Skin.ashlar)
  m.quad(p(east,plinth/2,-16.451),p(east,plinth/2),p(turn,0),p(turn,0,-16.451),stone,Skin.paving)
  m.detail(()=>m.at((east+turn)*.5,plinth,-18.734,Math.PI,()=>courses(m,east-turn,-plinth-.047,true)))
  balusters(m,p(east,plinth/2),p(turn,0))
  m.at(-28.384,plinth,-18.749,Math.PI,()=>{
    m.box(0,0,-.338,4.552,.936,.676,0x27362f,Skin.panel)
    m.label(.03,.49,.023,4.23,.613,'珞珈自强超市','#faf6ef','transparent')
    m.detail(()=>{
      for(let j=1;j<8;j++)m.wall(0,j*.116,.009,4.539,.009,0x15251f)
    })
  })
}

function shadedPatio(m:Model){
  for(const [u,v] of tables){
    m.at(u,0,v,Math.atan((u-19)/69),()=>{
      m.box(0,.713,0,1.55,.075,.762,walnut,Skin.decking)
      for(const s of sides){
        m.box(0,.431,s*.631,1.554,.067,.341,0xa46035,Skin.decking)
        for(const k of sides){
          m.box(s*.577,0,k*.221,.091,.728,.1,0x724628)
          m.detail(()=>m.box(s*.579,.26,k*.42,.097,.114,.621,0x704630))
        }
      }
    })
  }
  for(const [x,z] of shadeRow){
    m.slab(x,.008,z,1.22,1.22,0x69533d)
    for(const i of sides){
      m.box(x,.004,z+i*.619,1.31,.047,.083,gray)
      m.box(x+i*.619,.004,z,.082,.047,1.187,gray)
    }
  }
}

// One triangular planting strip between the two flights. Both its
// heights and its slope follow the risers, including the steeper run.
function slopeGarden(m:Model){
  const [a,b]=eastRuns
  const edge=(g:Flight,side:number,t:number,h=0):V3=>{
    const [x,z]=g.f.world(side*(g.w/2-.02),g.run*t)
    return [x,lerp(g.low,g.high,t)+h,z]
  }
  const L=(t:number,h=0)=>edge(a,1,t,h),R=(t:number,h=0)=>edge(b,-1,t,h)
  const rng=random(313)
  const tuft=(p:V3,q:V3,t:number,h:number,r:number)=>{
    const x=lerp(p[0],q[0],t),z=lerp(p[2],q[2],t)
    const y=lerp(p[1],q[1],t)
    m.column(x,y-.116,z,r,h,0x65763f,7,r*.603,Skin.foliage)
    for(let i=0;i<8;i++){
      spray(m,[x+(rng()-.5)*r*1.6,y+h-.135+rng()*.06,z+(rng()-.5)*r*1.6],r*.73,h*.431,
        i%3?0x879757:0x57663f,rng)
    }
  }
  m.quad(L(0,-.068),L(1,.087),R(1,.087),R(0,-.068),0x927949,Skin.lawn,5,6)
  for(const side of [L,R]){
    m.beam(side(0,.164),side(1,.164),.092,stone,4)
    m.quad(side(0,-.086),side(0,.164),side(1,.164),side(1,-.086),gray,Skin.granite)
  }
  m.detail(()=>{
    for(let j=1;j<=47;j++){
      const t=.052+.798*rng()
      tuft(L(t),R(t),.129+.742*rng(),.151+rng()*.155,.111+rng()*.151)
    }
  })
}

export function hallSteps(m:Model) {
  for(const [y,poly] of pads){
    const diningPatio=y===0&&poly.length>16
    m.polygon(poly,y,poly===staffPath?0xb18a75:diningPatio?0xb08368:stone,diningPatio||poly===staffPath?Skin.brick:Skin.paving)
    // Expose the side of the cut at the street, including the stepped
    // stone retaining wall below the seats. Let adjacent treads meet flush.
    const direction=poly.reduce((s,[u,v],i)=>{
      const [x,z]=poly[(i+1)%poly.length]
      return s+u*z-v*x
    },0)>0
    for(let i=0;i<poly.length;i++){
      const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],w=Math.hypot(a-c,b-d)
      if(w<.01)continue
      const base=street-.473
      m.at((a+c)/2,0,(b+d)/2,Math.atan2(d-b,a-c)+(direction?0:Math.PI),()=>{
        m.wall(0,base,-.019,w,y-base,0x76705e,Skin.ashlar,w,y-base,.686)
        if(y!==0)return
        m.wall(0,y-.13,-.016,w,.13,0xbdb5a1,Skin.granite)
      })
    }
  }
  for(const v of [-10.528,-7.124,-3.656])m.slab(-75.208,.009,v,20.074,.092,0x8c796b)
  m.box(-78.826,-.273,-1.595,12.776,.829,1.093,0x978d76,Skin.rubble)
  m.box(-78.826,.523,-1.595,12.676,.23,1.043,0x5e793a,Skin.foliage)
  m.box(-63.756,-.223,1.817,6.992,.767,2.768,0x8f897c,Skin.rubble)
  m.box(-63.756,.488,1.817,6.926,.743,2.614,0x577635,Skin.foliage)
  for(const g of flights)flight(m,g)
  for(const pts of rails)for(let i=1;i<pts.length;i++)balusters(m,pts[i-1],pts[i])
  // The mature tree predates the stair. The granite surround follows
  // the rake and the lawn falls with it between the two lanes.
  const p=(u:number,v:number,b=0):V3=>[pit[0]+u,pitLevel(v)+b,pit[1]+v]
  m.quad(p(-.663,.838),p(.663,.838),p(.663,-.838),p(-.663,-.838),0x606736,Skin.lawn,1.43,1.8)
  const rim=(a:number,b:number,c:number,d:number)=>{
    m.quad(p(a,d,.069),p(c,d,.069),p(c,b,.069),p(a,b,.069),stone,Skin.granite)
    for(const [u,v,x,z] of [[a,d,c,d],[c,b,a,b],[c,d,c,b],[a,b,a,d]]){
      m.quad(p(u,v,-.214),p(x,z,-.214),p(x,z,.069),p(u,v,.069),gray,Skin.granite)
    }
  }
  rim(-.829,-.992,-.663,.992)
  rim(.663,-.992,.829,.992)
  rim(-.663,-.992,.663,-.838)
  rim(-.663,.838,.663,.992)
  // The east end has another sign above the switchback. It belongs to the
  // corner window, not to the tiled porch by the supermarket.
  m.at(cornerSign.x,0,cornerSign.z,cornerSign.yaw,()=>{
    const w=signWall
    m.box(0,-2.699,-.163,w,2.619,.354,0x66635f,Skin.ashlar)
    m.box(0,-.081,.016,w,.08,.133,0xcdc9b8,Skin.granite)
    m.detail(()=>m.at(0,-2.698,.015,0,()=>courses(m,w,2.61)))
    m.at(.167,.061,.118,0,()=>{
      m.box(0,0,0,2.652,.761,.069,0x2d443e,Skin.panel)
      m.label(0,.394,.044,2.117,.335,'梅 园 学 生 食 堂','#fff6e5','transparent')
      m.box(1.113,.154,.039,.083,.103,.018,0x9b343a)
      for(const s of sides){
        m.box(s*1.321,.002,.022,.015,.758,.036,metal,Skin.metal)
        m.box(0,s>0?.749:.002,.022,2.65,.015,.036,metal,Skin.metal)
      }
    })
    m.at(-.02,-1.034,.122,0,()=>canteenName(m,2.269,true))
  })
  m.box(41.503,-1.632,-23.498,4.812,.211,1.417,0x886954,Skin.brick)
  m.box(41.506,-1.438,-23.575,4.627,.102,1.096,0x47743c,Skin.foliage)
  m.detail(()=>{
    for(let j=0;j<19;j++){
      const x=39.398+j*.23
      m.column(x,-1.348,-24.032,.06,.072+(j%3)*.023,j%2?0xb73f44:0xdc7775,5,.025,Skin.foliage)
    }
  })
  const [u,v]=eastPlane
  m.slab(u,-1.552,v,.941,.895,0x626342,Skin.lawn)
  for(const s of sides){
    m.box(u,-1.557,v+s*.441,.989,.077,.062,gray,Skin.granite)
    m.box(u+s*.456,-1.557,v,.066,.077,.891,gray,Skin.granite)
  }
  slopeGarden(m)
  m.box(58.727,shops-.198,21.61,1.061,.193,.14,stone)
  streetSign(m)
  shadedPatio(m)
}
