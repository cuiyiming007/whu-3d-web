import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { cement, weathered } from './heritage.ts'
import { ADMIN, ADMIN_BASE } from './terrain.ts'
import { returns } from './fieldPlan.ts'
import { fieldGate } from './fieldGate.ts'
import { fieldRailing } from './fieldRailing.ts'
import { road, upper, lower, ground, roadAxis, roadHalf, roadEnd, rim, opening, shoulder, head,
  deckFront, bridge, corbelEnd, gate, middle, bend, toe, turn, long, diagonal, last, flights,
  access, seats, aisle, pipeRails, slope, backWall, lowerWall,
  treadHeight, type Flight } from './fieldStairPlan.ts'

const stone=0x9c7f70,trim=0xc9bfad,rock=0x9f8072
const sub=ground-.42

// The road is level above the drop. Its two ends meet the graded
// carriageway exactly at the pair of transverse joints.
function apron(m:Model){
  const w=2*roadEnd
  m.box(0,-.438,3.376,w,.507,59.041,0xded0b8,Skin.paving)
  m.platform(0,sub,rim-4.753,w,.079-sub,9.506,stone,Skin.pointedRubble,trim,Skin.paving,.782)
  m.slab(0,.118,roadAxis,w,roadHalf*2,0x9d9d91,Skin.road)
  for(const s of sides){
    m.box(0,.073,roadAxis+s*(roadHalf+.161),w,.091,.323,cement,Skin.granite)
    const z=roadAxis+s*(roadHalf-.347)
    m.slab(0,.142,z,w,.108,0xe9d68c)
    if(s>0)m.box(0,-.235,rim+.013,w,.238,.148,weathered,Skin.granite)
    for(let i=0;i<9;i++){
      const x=s*(3.544+5.183*i)
      m.slab(x,.141,roadAxis,2.133,.102,0xeee6d7)
    }
    for(let i=0;i<10;i++)m.slab(s*44.1,.147,roadAxis+(i-4.5)*.703,3.242,.294,0xebe6d9)
    for(const k of sides)m.beam([s*18.327,.146,roadAxis+.646*k],[s*19.785,.146,roadAxis],.054,0xeee4d0,4)
    for(const k of sides)m.beam([s*18.327,.146,roadAxis+.646*k],[s*16.869,.146,roadAxis],.054,0xeee4d0,4)
  }
  const z=rim-.402
  m.column(-.274,.078,z,.192,.616,0x544f44,12,.131)
  m.column(-.274,.684,z,.079,12.67,0xcac7be,12,.046)
  m.ellipsoid(-.274,13.389,z,.082,.117,.082,0xc3a467,10,5)
}

function flight(m:Model,b:Flight,s:number){
  const {f,half,high,low,run,tread,count,rise}=b
  m.at(s*f.x,0,f.z,s*f.yaw,()=>{
    // Continue the irregular stonework up to the closing edge of the
    // treads, instead of restarting the joints at each step.
    for(const k of sides){
      const x=k*half
      const a=k<0?0:run,c=run-a,y=k<0?high:low,h=k<0?low:high
      m.quad([x,sub,a],[x,sub,c],[x,h,c],[x,y,a],rock,Skin.pointedRubble,run,high-sub,.85)
    }
    m.wall(0,sub,run,2*half,low-sub,rock,Skin.pointedRubble,2*half,low-sub)
    for(let i=0;i<count;i++){
      const y=treadHeight(b,i),z=(i+.5)*tread
      m.platform(0,y-rise-.053,z,half*2-.073,rise+.053,tread+.003,
        0x928577,Skin.washed,i%2?0xc2b5a2:0xbbb2a4,Skin.granite,.834)
      m.detail(()=>m.box(0,y-.044,z+tread/2+.009,half*2-.105,.044,.038,trim,Skin.granite))
    }
  })
}

// All left/right pairs share one footprint and one set of heights.
function ledge(m:Model,p:V2[],s:number,level:number,edges:number[],turf=false){
  const ring=p.map(([u,v]):V2=>[u*s,v])
  m.polygon(ring,level,turf?0x728b48:0xc2b8a8,turf?Skin.lawn:Skin.paving)
  let signed=0
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    signed+=x*v-z*u
  }
  for(const i of edges){
    const j=(i+1)%ring.length
    const [a,b]=signed>0?[ring[j],ring[i]]:[ring[i],ring[j]]
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])
    const at=([x,z]:V2,h:number):V3=>[x,h,z]
    m.quad(at(a,sub),at(b,sub),at(b,level),at(a,level),rock,Skin.pointedRubble,width,level-sub,.82)
  }
}

function coping(m:Model,points:V2[],y:number){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i]
    const w=Math.hypot(a-x,b-z)
    m.at((x+a)/2,y,(z+b)/2,Math.atan2(z-b,a-x),()=>{
      m.box(0,-.122,0,w+.022,.159,.177,0x948672,Skin.granite)
    })
  }
}

function pipe(m:Model,[x,z]:V2,[u,v]:V2,end:number){
  const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/1.456)
  const pt=(f:number,h:number):V3=>[x+f*dx,seats+f*(end-seats)+h,z+f*dz]
  const iron=0xada99d
  for(const h of [.205,.979])m.beam(pt(0,h),pt(1,h),.032,iron,7)
  m.detail(()=>{
    for(let i=0;i<=n*7;i++){
      const t=i/(n*7),post=i%7===0
      m.beam(pt(t,post?-.076:.206),pt(t,.979),post?.03:.013,iron,5)
    }
  })
}

export function retainingWall(m:Model){
  m.at(ADMIN.x,ADMIN_BASE,ADMIN.z,ADMIN.yaw,()=>{
    apron(m)
    for(const {s,apron,bank,front,back} of returns){
      const p=([x,z]:V2):V2=>[s*x,z]
      ledge(m,apron,s,lower,[0,1,2])
      ledge(m,bank,s,upper,[0,1,2],true)
      coping(m,front.map(p),lower)
      coping(m,back.map(p),upper)
    }
    const railing=fieldRailing(m)
    railing([-opening,rim],[opening,rim],road,road,8)
    railing([-corbelEnd,deckFront],[corbelEnd,deckFront],upper,upper,3)
    for(const s of sides)railing([s*corbelEnd,deckFront],[s*bridge,deckFront],upper)
    // At track level there is a recessed opening beneath the bridge.
    m.slab(0,ground,gate+3.633,15.821,7.821,0xbcb19c,Skin.paving)
    fieldGate(m)
    for(const s of sides){
      const p=([u,v]:V2):V2=>[u*s,v]
      for(const b of flights)flight(m,b,s)
      // Only the outer edges need masonry. The stair risers and the wall
      // of the next passage close the other sides of the paving.
      ledge(m,middle,s,upper,[10,11,12,13,14])
      ledge(m,slope,s,upper,[4,5],true)
      ledge(m,bend,s,lower,[9,10,11,12,13,15,16])
      ledge(m,aisle,s,seats,[3,4,5])
      flight(m,access,s)
      coping(m,backWall.map(p),upper)
      coping(m,lowerWall.slice(1).map(p),lower)
      for(const [a,b] of pipeRails)pipe(m,p(a),p(b),b===access.b?ground:seats)
      m.polygon(toe.map(p),ground+.009,trim,Skin.paving)
      // The painted apron follows the curved stonework right up to the
      // access stair. Its surveyed outline is a coarser chord than the wall.
      const apron:V2[]=[access.b,access.r,aisle[5],aisle[4],[34.28,56.12],
        [33.88,56.62],[19.984,52.694]]
      m.polygon(apron.map(p),ground-.042,0x529992,Skin.court)
      const w=shoulder-long.start[0]
      m.platform((shoulder-w*.5)*s,sub,long.start[1],w,road-sub,long.half*2,
        stone,Skin.pointedRubble,trim,Skin.paving,.8)
      railing(p([shoulder,rim]),p([48.092,rim]),road,road,12,false)
      railing(p([shoulder,rim]),p(head),road)
      railing(p(head),p(long.r),road)
      railing(p(long.r),p(long.b),road,upper,3)
      railing(p(diagonal.l),p(diagonal.a),upper,lower)
      railing(p(diagonal.r),p(diagonal.b),upper,lower)
      railing(p(diagonal.a),p(turn),lower)
      railing(p(turn),p(last.l),lower,lower,2)
      railing(p(last.l),p(last.a),lower,ground,2)
    }
  })
}
