import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import type { Relief } from './terrain.ts'
import { ENLAI, shoulder, bankWidth, beginStair, count, crest, east, edgeStair, endStair, flight, flights, foot, halfStair,
  landing, landingWidth, lip, lowerLevel, lowerWalk, railEnd, railStart, rise, run, topWalk, tread, west } from './enlaiPlan.ts'

const paving=0xada58f,wall=0x867c67,steel=0x514941
const stone=0xaaa491,base=0x807f6c

/** Stone cheeks along each inclined run. The narrow open gutter is on
 * the downhill right, outside the walking line. */
function cheek(m:Model,start:number,y:number,span:number,drop:number){
  for(const sign of sides){
    const band=(left:number,right:number,h:number,tint:number)=>{
      const p=(x:number,y0:number,k:number):V3=>[sign*x,y+y0-drop*k,start+span*k]
      const a=p(left,h,0),b=p(right,h,0),c=p(right,h,1),d=p(left,h,1)
      if(sign>0)m.quad(a,d,c,b,tint,Skin.granite)
      else m.quad(b,c,d,a,tint,Skin.granite)
      m.quad(p(right,-1.899,0),b,c,p(right,-1.899,1),wall,Skin.rubble)
      m.quad(p(left,-1.899,1),d,a,p(left,-1.899,0),wall,Skin.granite)
    }
    if(sign>0)band(halfStair-.002,edgeStair,.095,stone)
    else{
      band(halfStair-.002,edgeStair-.073,-.133,base)
      band(edgeStair-.073,edgeStair,.062,wall)
    }
  }
}

function staircase(m:Model) {
  const rng=random(1938)
  for(let i=0;i<flights;i++){
    const {front,level}=flight(i)
    for(let j=0;j<count;j++){
      const y=level-(j+1)*rise,z=front+(j+.5)*tread
      m.box(0,y-1.677,z,halfStair*2,1.677,tread+.001,shade(paving,.789+rng()*.11),Skin.granite,.46,true)
      m.box(0,y-.05,z+tread/2-.042,halfStair*2,.054,.103,0x9c9985,Skin.granite)
      m.detail(()=>{
        // Moss and a few fallen leaves catch along the damp edges.
        for(const s of sides){
          const d=.027+rng()*.092
          m.slab(s*(halfStair-d/2),y+.006,z,d,tread,0x75774a)
          for(let k=0;k<4;k++){
            const x=s*(halfStair-rng()**2*.578-.04),l=.03+rng()*.042,t=z-.069+rng()*.123
            m.tri([x-l,y+.011,t-.043],[x+.021,y+.018,t+l],[x+l,y+.011,t-.033],
              shade(k%2?0x98713d:0xd6ad6e,.779+rng()*.375))
          }
        }
      })
    }
    const drop=rise*count
    cheek(m,front,level,run,drop)
    if(i===flights-1)break
    const z=front+run,y=level-drop
    m.box(0,y-1.889,z+landing/2,halfStair*2,1.889,landing,paving,Skin.granite,.78,true)
    cheek(m,z,y,landing,0)
  }
}

function connector(m:Model,upper:boolean){
  const a=upper?west:landingWidth,b=upper?-landingWidth:east
  const mid=upper?topWalk:lowerWalk
  const level=upper?()=>crest:lowerLevel
  const p=(u:number,v:number,h=0):V3=>[u,level(u)+h,mid(u)+v]
  const n=Math.ceil((b-a)/.739)
  for(let i=0;i<n;i++){
    const x=a+i*(b-a)/n,y=a+(i+1)*(b-a)/n
    m.quad(p(x,lip),p(y,lip),p(y,-lip),p(x,-lip),i%2?0x978a7b:0x9f947e,Skin.paving,y-x,lip*2)
    for(const s of sides){
      const v=s*lip
      m.quad(p(x,v,-1.26),p(y,v,-1.26),p(y,v),p(x,v),wall,Skin.rubble)
      const l=Math.min(v,v-s*.145),r=l+.145
      m.quad(p(x,r,.021),p(y,r,.021),p(y,l,.021),p(x,l,.021),stone,Skin.granite)
    }
    m.detail(()=>m.beam(p(x,-lip),p(x,lip),.008,base,4))
  }
  m.detail(()=>{
    const fall=random(1936)
    for(let i=0;i<168;i++){
      const u=a+fall()*(b-a),v=(i%2?1:-1)*(lip-.21-.68*fall()**3)
      m.tri(p(u-.064,v,.011),p(u+.015,v+.039,.016),p(u+.04,v-.041,.009),i%3?0x905b39:0xbdaa69)
    }
  })
  if(!upper)return
  const w=railEnd-railStart,x=(railStart+railEnd)/2
  const side=(z:number,h:number,d:number)=>{
    const pt=(v:number,u:number,t:number):V3=>[u,crest+t,mid(u)+v+z]
    const l=-d/2,r=d/2
    const face=(a:number,b:number,p:number,q:number,c:number,skin:number)=>
      m.quad(pt(a,p,-.079),pt(b,q,-.079),pt(b,q,h),pt(a,p,h),c,skin)
    face(r,r,railStart,railEnd,wall,Skin.rubble)
    face(l,l,railEnd,railStart,wall,Skin.rubble)
    face(r,l,railEnd,railEnd,wall,Skin.rubble)
    face(l,r,railStart,railStart,wall,Skin.rubble)
    m.quad(pt(r,railStart,h),pt(r,railEnd,h),pt(l,railEnd,h),pt(l,railStart,h),stone,Skin.granite)
  }
  side(-lip,1.154,.419)
  side(lip,.159,.191)
  for(const h of [.247,1.018,1.079])m.beam(p(railStart,lip,h),p(railEnd,lip,h),h>1.05?.055:.027,
    h>1.05?0xa34631:steel,5)
  line(5,w,u=>m.column(x+u,crest+.15,mid(x+u)+lip,.055,.921,steel,6))
  m.detail(()=>line(49,w,u=>m.column(x+u,crest+.218,mid(x+u)+lip,.021,.821,steel,4)))
}

function understory(m:Model,r:Relief){
  const rng=random(1937)
  // Lanceolate leaves with a raised midrib. Each fan has its own inclination.
  function bamboo(x:number,y:number,z:number,h:number){
    const phase=6.28*rng()
    for(let k=0;k<9;k++){
      const a=phase+k*2.399,dx=Math.cos(a),dz=Math.sin(a)
      const l=h*(.193+rng()*.51),b=(.029+h*.042)*(.67+rng()*.48)
      const tip:V3=[x+dx*l,y+h*(.341+rng()*.638),z+dz*l]
      const root:V3=[x,y-.068,z],c=shade(k%3?0x466139:0x738641,.7+rng()*.468)
      const p:V3=[x+dx*l*.43,(y+tip[1])*.5+l*.293,z+dz*l*.43]
      m.tri(root,[p[0]-b*dz,p[1],p[2]+b*dx],tip,c)
      m.tri(root,tip,[p[0]+b*dz,p[1]-.03,p[2]-b*dx],shade(c,.84))
    }
  }
  const station=[beginStair-1.239,beginStair-.531,beginStair]
  for(let i=0;i<flights;i++){
    const {front}=flight(i)
    for(let j=1;j<=6;j++)station.push(front+run*j/6)
    if(i<flights-1)station.push(front+run+landing)
  }
  station.push(endStair+.516,endStair+1.254)
  for(const s of sides){
    const strip=[edgeStair-.009,1.425,1.93,2.476,3.263,bankWidth]
    const bank=(i:number,j:number):V3=>{
      const x=s*strip[i],z=station[j]
      return [x,shoulder(r,x,z),z]
    }
    for(let i=1;i<strip.length;i++)for(let j=1;j<station.length;j++){
      const l=s>0?i-1:i,o=s>0?i:i-1
      m.quad(bank(l,j),bank(o,j),bank(o,j-1),bank(l,j-1),
        shade(i===1?0x61573b:i===2?0x575b36:0x68703e,.83+.268*rng()),Skin.foliage)
    }
    m.detail(()=>{
      for(let j=0;j<96;j++){
        const x=s*(1.256+rng()*1.321),z=beginStair+.323+rng()*(endStair-beginStair-.844)
        const y=shoulder(r,x,z)
        bamboo(x,y-.055,z,.188+rng()*(Math.abs(x)-.888)*.86)
      }
    })
  }
  // The upper stone wall retains the earth on the house side. Let the
  // back of that bank fall into the hillside, stopping short of No. 19.
  const p=(x:number,d:number):V3=>{
    const z=topWalk(x)-lip-d
    return [x,d>.8?r.meshHeight(...ENLAI.world(x,z))-.079:crest+1.078,z]
  }
  for(let i=0;i<8;i++){
    const a=railStart+(railEnd-railStart)*i/8,b=a+(railEnd-railStart)/8
    m.quad(p(a,.138),p(b,.138),p(b,2.581),p(a,2.581),0x50552f,Skin.foliage)
    m.detail(()=>{
      for(let k=0;k<7;k++){
        const x=a+(b-a)*rng()
        bamboo(x,crest+.931,topWalk(x)-lip-.294-rng()*.534,.422+rng()*.876)
      }
    })
  }
  for(const x of [railStart,railEnd]){
    const [u,y,v]=p(x,.14)
    m.tri([u,y,v],p(x,2.581),[u,crest-.12,v],0x6a6244,Skin.foliage)
  }
}

export function mountainSteps(m:Model,r:Relief){
  m.at(ENLAI.x,0,ENLAI.z,ENLAI.yaw,()=>{
    understory(m,r)
    staircase(m)
    m.box(0,crest-1.426,(beginStair-2.87)*.5,landingWidth*2,1.426,beginStair+2.87,paving,Skin.paving)
    m.box(0,foot-1.196,(endStair+39.644)*.5,landingWidth*2,1.196,39.644-endStair,paving,Skin.paving)
    connector(m,true)
    connector(m,false)
  })
}
