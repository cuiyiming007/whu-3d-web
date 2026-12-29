import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { approachEnd, bank, bankApproach, bankAt, DECK, EAST_LAKE, PIER, PROMENADE, span, stairs, stepCount } from './lingboPlan.ts'
import { bench, bicycle, visitor } from './grounds.ts'
import type { CampusData } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

const colours=[0xe4a445,0x517c87,0xf2dfba,0xb14d37,0xf7efd8,0x455573,0x7d9780,0xcd7e62]
const concrete=0xe2d9c6, iron=0x354849, coping=0xefe1cb
const joint=0x9f8975, clinker=0xccb496

/** A shallow concrete slab with open sides, not a solid mass down to
 * the waterline. Triangulate all three rings as a single deck. */
function deck(m:Model,site:CampusData['lingbo']) {
  const [outer,...pools]=site.deck
  m.polygon(outer,DECK,0xd6ac8e,Skin.plain,pools)
  m.polygon(outer,DECK-.26,0x8a887b,Skin.plain,pools)
  for(const ring of site.deck)ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length]
    const side=(a:number,b:number,c:number)=>
      m.quad([x,a,z],[u,a,v],[u,b,v],[x,b,z],c,Skin.plain,1,1,.89)
    side(DECK-.26,DECK-.055,concrete)
    side(DECK-.055,DECK,0xae9685)
    // Narrow stone lip catches the light along both sides.
    m.beam([x,DECK,z],[u,DECK,v],.033,coping,5)
  })
}

function supports(m:Model) {
  const pile=(u:number,v:number,w=.39,d=.48)=>{
    m.box(u,EAST_LAKE-.24,v,w,DECK-EAST_LAKE+.015,d,0xc6c6b7,0,.53,true)
    m.box(u,EAST_LAKE-.05,v,w+.012,.223,d+.012,0x848879,0,.5,true)
    m.box(u,DECK-.39,v,w+.135,.15,d+.13,0xaaa998,0,.77,true)
  }
  // Bays between the square piles vary along the two crosswalks.
  for(const [a,b,v,n,w] of [[-83.58,-51.43,.14,7,1.48],[-51.43,.31,.14,11,1.27],
    [.31,52.34,.11,11,1.26],[52.34,82.06,.1,7,1.33],
    [-51.43,.31,-26.39,11,1.74],[.31,52.34,-26.39,11,1.74]]){
    for(let i=0;i<=n;i++){
      const u=lerp(a,b,i/n)
      // The first pile of the next bay is shared at each junction.
      if(i===n&&b<(v>0?82:52))continue
      pile(u,v)
      if(i>0&&i<n)m.detail(()=>m.slab(u,DECK+.006,v,.025,w,joint))
    }
  }
  for(const [u,a,b,n,w] of [[-83.58,.14,25.93,6,1.43],[82.06,.1,36.22,8,1.82],
    [-51.43,-26.39,.14,6,1.78],[52.34,-26.39,.1,6,1.98],
    [.32,-26.39,.14,6,3.2],[.23,.14,23.85,5,3.1]]){
    for(let i=1;i<n;i++){
      const v=lerp(a,b,i/n)
      if(w>3)for(const s of sides)pile(u+s*.96,v,.43,.39)
      else pile(u,v,.48,.39)
      m.detail(()=>m.slab(u,DECK+.006,v,w,.032,joint))
    }
  }
  for(const u of [-1.86,.76,3.53])for(const v of [-35.92,-31.97,-27.95])pile(u,v,.53,.54)
  for(const v of [-35.92,-31.97,-27.95])
    m.box(.81,DECK-.44,v,6.61,.203,.48,concrete)
  for(let i=1;i<5;i++)m.slab(.82,DECK+.005,-36.62+i*1.87,6.78,.032,joint)

  // Flush swimming ladders are attached to the sides of the slab.
  for(const [u,v,a] of [[-66,.95,0],[-32,-.65,Math.PI],[-9,.87,0],[29,.81,0],[64,.85,0],
    [-17,-27.3,Math.PI],[23,-27.3,Math.PI],[-52.41,-16,-Math.PI/2],[53.45,-8,Math.PI/2],
    [1.82,12,Math.PI/2],[-1.32,-11,-Math.PI/2],[4.24,-33,Math.PI/2]])m.at(u,DECK,v,a,()=>{
    for(const s of sides){
      m.column(s*.295,-1.24,.16,.031,1.17,iron,6)
      m.beam([s*.295,-.07,.16],[s*.295,-.07,-.045],.033,iron,6)
    }
    for(let i=1;i<=4;i++)m.beam([-.3,-i*.26,.16],[.3,-i*.26,.16],.028,iron,6)
  })
}

function floats(m:Model,path:V2[]){
  let offset=0,k=0
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z)
    const y=EAST_LAKE+.052
    m.beam([x,y,z],[u,y,v],.022,0x92856a,4)
    for(;offset<d;offset+=2.63){
      const a=lerp(x,u,offset/d),b=lerp(z,v,offset/d)
      const large=k%4===0,s=large?.212:.123
      m.ellipsoid(a,y,b,s,s*.91,s,large?0xf48938:0xf8cf71,7,4)
      if(large)m.column(a,y+.101,b,.16,.055,0xfaf0cf,7,.124)
      k++
    }
    offset-=d
  }
}

/** The lower walk meets all three bridges. Above the retaining wall the
 * lakeside greenway and the road follow separate, gently bending curves. */
function embankment(m:Model){
  for(let i=1;i<bank.length;i++){
    const [a,x,l,p]=bank[i-1],[b,z,r,q]=bank[i]
    const opening=stairs.find(st=>Math.abs((a+b)*.5-st.u)<st.half)
    const floor=(y:number,u:number,v:number,w:number,t:number,c:number,skin:number=Skin.paving)=>
      m.quad([a,y,w],[b,y,t],[b,y,v],[a,y,u],c,skin,b-a,w-u)
    const face=(u:number,v:number,y:number,h:number,c:number,skin:number=Skin.plain)=>
      m.quad([a,y,u],[b,y,v],[b,h,v],[a,h,u],c,skin,b-a,h-y,.72)
    face(x,z,-1.13,DECK-.14,0xaca495,Skin.stone)
    face(x-.012,z-.012,EAST_LAKE-.05,EAST_LAKE+.22,0x817d66)
    face(x-.041,z-.041,DECK-.14,DECK,coping)
    floor(DECK,x-.04,z-.04,x+.48,z+.48,concrete)
    floor(DECK,x+.48,z+.48,l,r,0xd5c5ac)
    floor(DECK+.01,x+.48,z+.48,x+.61,z+.61,joint)
    if(!opening){
      face(l,r,DECK,PROMENADE,clinker,Skin.stone)
      face(l-.056,r-.056,DECK,DECK+.21,0xae9a84)
      face(l-.082,r-.082,PROMENADE-.18,PROMENADE+.063,coping)
      floor(PROMENADE+.063,l-.082,r-.082,l+.36,r+.36,coping)
      m.detail(()=>{
        const n=Math.ceil((b-a)/2.5)
        for(let j=0;j<n;j++){
          const u=lerp(a,b,j/n),v=lerp(l,r,j/n)
          m.box(u,DECK+.18,v-.024,.056,PROMENADE-DECK-.32,.048,0x958573)
        }
      })
    }
    // Paving, bicycle track and the two traffic lanes.
    const y=PROMENADE
    floor(y,l,r,p-7.47,q-7.47,0xe2d4bd)
    floor(y,p-7.47,q-7.47,p-4.71,q-4.71,0x747f79,Skin.road)
    floor(y+.008,p-7.48,q-7.48,p-7.39,q-7.39,0xffedd1,Skin.plain)
    floor(y+.01,p-4.84,q-4.84,p-4.71,q-4.71,0xf8deb6,Skin.plain)
    floor(y,p-4.71,q-4.71,p-4.04,q-4.04,concrete)
    floor(y,p-4.04,q-4.04,p+4.04,q+4.04,0x838982,Skin.road)
    for(const side of sides){
      const off=side*3.71
      floor(y+.014,p+off-.06,q+off-.06,p+off+.06,q+off+.06,0xf3e8cf,Skin.plain)
    }
    floor(y,p+4.04,q+4.04,p+12,q+12,0xcac4b1)
    face(p+12,q+12,-.43,y,clinker)
    for(const t of [-.107,.107])floor(y+.013,p+t-.045,q+t-.045,p+t+.045,q+t+.045,0xf7cf77,Skin.plain)
    if(i===1||i===bank.length-1){
      const [u,v,w,t]=i===1?bank[0]:bank[i]
      m.quad([u,-1,v],[u,-1,w],[u,DECK,w],[u,DECK,v],clinker,Skin.stone)
      m.quad([u,-1,w],[u,-1,t+12],[u,y,t+12],[u,y,w],clinker,Skin.stone)
    }
  }
  for(const a of stairs){
    const tread=(a.top-a.foot)/stepCount,rise=(PROMENADE-DECK)/stepCount
    for(let i=0;i<stepCount;i++){
      const v=a.foot+(i+.5)*tread
      m.box(a.u,DECK-.01,v,a.half*2,rise*(i+1)+.01,tread,concrete,Skin.paving,.8,true)
      m.slab(a.u,DECK+rise*(i+1)+.004,v-tread*.5+.032,a.half*2,.06,coping)
    }
    for(const side of sides) {
      const u=a.u+side*(a.half-.057)
      for(const end of [0,1])m.column(u,end?PROMENADE:DECK,end?a.top:a.foot,.056,.91,iron,7)
      for(const height of [.53,.92])m.beam([u,DECK+height,a.foot],[u,PROMENADE+height,a.top],.045,iron,6)
      m.beam([u,DECK+.12,a.foot],[u,PROMENADE+.12,a.top],.13,clinker,4)
    }
  }
  m.detail(()=>{
    for(let u=-143;u<144;u+=4.43){
      const {road}=bankAt(u)
      m.at(u,PROMENADE+.017,road-6.09,Math.atan(road-bankAt(u+1).road),()=>{
        m.slab(0,0,0,2.15,.091,0xf2d796)
      })
    }
    // Crosswalk in front of the pedestrian gate.
    for(let i=-6;i<=6;i++)m.slab(-70.44+i*.065,PROMENADE+.041,44.31+i*.64,3.4,.34,0xfff4d9)
  })
}

function continueRoad(m:Model) {
  for(const s of sides){
    const n=12
    for(let i=0;i<n;i++) {
      const step=(approachEnd-span)/n
      const u=s*span+i*step-(s<0?approachEnd-span:0),v=u+step
      const a=bankApproach(u),b=bankApproach(v)
      const strip=(l:number,r:number,height:number,tint:number,skin:number=Skin.plain)=>{
        m.quad([u,a.y+height,a.road+r],[v,b.y+height,b.road+r],[v,b.y+height,b.road+l],
          [u,a.y+height,a.road+l],tint,skin,step,r-l)
      }
      m.quad([u,a.y,a.rear],[v,b.y,b.rear],[v,b.y,b.wall],[u,a.y,a.wall],0xd6cbb4,Skin.paving,step,a.rear-a.wall)
      strip(-7.47,-4.71,.023,0x747f79,Skin.road)
      strip(-4.04,4.04,.023,0x838982,Skin.road)
      for(const k of sides) {
        strip(k*3.71-.06,k*3.71+.06,.036,0xf3e8cf)
        strip(k*.107-.045,k*.107+.045,.036,0xf7cf77)
      }
      for(const key of ['wall','rear'] as const)
        m.quad([u,-1,a[key]],[v,-1,b[key]],[v,b.y,b[key]],[u,a.y,a[key]],clinker,Skin.stone,step,3,.72)
      m.box(u,a.y,a.wall+.088,.085,1.09,.1,iron)
      for(const h of [.25,.52,.78,1.07])
        m.beam([u,a.y+h,a.wall+.088],[v,b.y+h,b.wall+.088],h>1?.065:.024,h>1?0x896449:iron,5)
      if(Math.abs(u)===approachEnd||Math.abs(v)===approachEnd){
        const x=s*approachEnd,end=bankApproach(x)
        m.quad([x,-1,end.wall],[x,-1,end.rear],[x,end.y,end.rear],[x,end.y,end.wall],clinker,Skin.stone)
      }
    }
  }
}

export function lingbo(m:Model,site:CampusData['lingbo'],surface:WalkingSurface){
  deck(m,site)
  floats(m,site.rope)
  m.at(PIER.x,0,PIER.z,PIER.yaw,()=>{
    supports(m)
    embankment(m)
    continueRoad(m)
    inscription(m,surface)
    gate(m,surface)
    visitors(m,surface)
    shoreside(m,surface)
  })
}

function shoreside(m:Model,surface:WalkingSurface) {
  const stop=(u:number,v:number,r:number)=>surface.obstacle(...PIER.world(u,v),r)
  // Gaps at both stairheads leave the greenway connected to the waterside.
  for(let k=-133;k<139;k+=17.34){
    if(stairs.some(a=>Math.abs(a.u-k)<a.half+1.6))continue
    const {wall,road}=bankAt(k)
    if(road-wall>9.13&&Math.abs(k/8.21-Math.round(k/8.21))>.24) {
      m.at(k,PROMENADE,wall+.86,Math.PI+Math.atan(wall-bankAt(k+1).wall),()=>bench(m,0,0,0))
      for(const offset of [-.76,0,.76])stop(k+offset,wall+.86,.45)
    }
    const v=road-4.43
    m.column(k,PROMENADE,v,.124,5.86,iron,7,.072)
    m.beam([k,PROMENADE+5.61,v],[k,PROMENADE+6.45,road-3.08],.081,iron)
    m.ellipsoid(k,PROMENADE+6.42,road-2.75,.19,.124,.61,0xe5e5d8,7,4)
    stop(k,v,.15)
  }
  for(const [i,[u,v]] of [[-104,39],[-28,36],[-24,38],[34,37],[61,42],[-56,29],[12,26],[-14,28]].entries()){
    visitor(m,u,v>bankAt(u).wall?PROMENADE:DECK,v,2.85+u*.42,colours[i])
  }
  m.detail(()=>m.at(-82,PROMENADE,36.65,Math.PI*.5,()=>bicycle(m,0xe7bf43)))
}

/** Split granite marker beside the central approach. The six characters
 * face the steps and follow the broad, flatter face of the stone. */
function inscription(m:Model,surface:WalkingSurface) {
  const u=4.59,v=25.47
  m.at(u,DECK,v,-.28,()=>{
    m.box(0,0,0,1.95,.22,1.17,0x9e9788,Skin.stone)
    m.box(0,.22,0,1.85,.13,1.11,concrete)
    const profile:V2[]=[[-.72,.35],[.71,.35],[.67,1.16],[.59,1.77],[.61,2.24],
      [.39,2.91],[.19,3.05],[-.37,3.01],[-.48,2.7],[-.66,1.57],[-.74,1.07]]
    const front=([x,y]:V2):V3=>[x,y,.35]
    const edge=([x,y]:V2):V3=>[x*1.11,y*.99,-.121]
    const back=([x,y]:V2):V3=>[x*.89,y*.976,-.45]
    const rand=random(22)
    profile.forEach((p,i)=>{
      const q=profile[(i+1)%profile.length]
      m.tri(front(p),front(q),[.072,1.59,.35],shade(0x9e9b91,.92+.13*rand()))
      m.quad(front(p),edge(p),edge(q),front(q),shade(0x8e9186,.83+.23*rand()))
      m.quad(edge(p),back(p),back(q),edge(q),0x777f75)
      m.tri(back(q),back(p),[0,1.64,-.46],0x858779)
    })
    Array.from('凌波门游泳池').forEach((word,i)=>{
      m.label(.064,2.624-i*.343,.361,.31,.386,word,'#8f2a23','transparent')
    })
  })
  for(const x of [-.64,0,.64])surface.obstacle(...PIER.world(u+x,v),.58)
}

// Approaching from the lake there is a small pedestrian gate on the west
// of the two vehicle lanes. Keep a clear line across the zebra crossing.
function gate(m:Model,surface:WalkingSurface) {
  const a=.067,origin=-66.54,v=56.2
  // The two approaches share an apron at Donghu South Road.
  m.slab(-62.1,PROMENADE+.018,52.02,8.56,7.84,0x888a82,Skin.road)
  m.slab(-62.1,PROMENADE+.025,52.13,.106,7.62,0xefe3bb)
  const stop=(x:number,r:number)=>surface.obstacle(...PIER.world(origin+x,v-x*a),r)
  m.at(origin,PROMENADE-.22,v,Math.PI+a,()=>{
    const brick=0xd1bda1
    for(const [x,h,w] of [[-11.6,3.67,1],[-4.54,4.71,1.36],[.6,3.73,1.16],[4.83,3.68,1.07]]){
      m.box(x,-.43,0,w,h+.43,1.08,brick,Skin.stone,.7)
      m.box(x,h-.74,0,w+.13,.16,1.21,concrete)
      m.box(x,h-.58,0,w-.076,.62,.97,0xdecdb5,Skin.stone)
      m.box(x,.04,0,w+.12,.31,1.21,0x8b8072)
      stop(-x,w*.48)
    }
    m.box(-4.54,.72,.535,1.18,3.72,.27,concrete)
    Array.from('武汉大学').forEach((word,i)=>m.label(-4.54,3.47-i*.628,.679,.65,.75,word,'#8c372b','transparent'))
    // Round crest with a small silhouette of the old library.
    m.at(-4.54,4.041,.685,0,()=>{
      const disk=(z:number,r:number,c:number)=>{
        for(let i=0;i<18;i++){
          const p=(k:number):V3=>[r*Math.sin(k*Math.PI/9),r*Math.cos(k*Math.PI/9),z]
          m.tri([0,0,z],p(i+1),p(i),c)
        }
      }
      disk(0,.291,0x526775)
      disk(.006,.247,0xd2d6cc)
      disk(.012,.226,0x405d75)
      m.wall(0,-.092,.021,.323,.032,0xe0e0cf)
      for(let j=-2;j<=2;j++)m.wall(j*.055,-.06,.021,.026,.082,0xe0e0cf)
      m.tri([-.17,.024,.021],[.17,.024,.021],[0,.126,.021],0xe0e0cf)
    })
    m.box(.6,.9,.55,.82,1.92,.061,coping)
    m.box(.6,.96,.59,.73,1.8,.05,0x355950)
    Array.from('凌波门').forEach((word,i)=>m.label(.6,2.34-i*.47,.625,.48,.53,word,'#f5f2e3','transparent'))
    for(const x of [-10.61,-5.63,1.73,3.68]){
      m.box(x,.13,0,.19,1.37,.27,iron)
      m.box(x,1.5,0,.22,.13,.29,0x708e81)
      stop(-x,.13)
    }
    for(const [left,right] of [[-29,-12.1],[5.39,22]]){
      const u=(left+right)/2
      m.box(u,-.21,0,right-left,.79,.39,brick)
      m.box(u,2.47,0,right-left,.17,.36,iron)
      for(let x=left+.21;x<right;x+=.38)m.box(x,.57,0,.065,1.91,.087,iron)
      for(let x=left;x<=right;x+=.65)stop(-x,.25)
    }
  })
}

/** Pairs with their feet over the edge give a sense of the changing widths.
 * Place each pair along the outer lip, leaving the centreline free. */
function visitors(m:Model,surface:WalkingSurface) {
  const rand=random(617)
  const sit=(x:number,z:number,yaw:number,c:number)=>{
    const trousers=rand()>.38?0x414859:0x96816d
    const hair=rand()>.33?0x403737:0x634941
    const cap=rand()>.69
    m.at(x,DECK,z,yaw,()=>{
      m.column(0,.106,0,.202,.454,c,7,.183)
      m.ellipsoid(0,.542,0,.216,.138,.174,c,7,4)
      m.ellipsoid(0,.798,.035,.164,.195,.161,0xe7af83,7,4)
      m.ellipsoid(0,.863,0,.173,.176,.185,hair,7,4)
      if(cap)m.ellipsoid(0,.947,.065,.235,.086,.244,0xf6e3ae,9,4)
      else if(rand()>.48)m.ellipsoid(0,.671,-.102,.166,.246,.114,hair,7,4)
      for(const s of sides){
        const ankle=.38+rand()*.19
        m.beam([s*.105,.116,-.021],[s*.144,.105,.36],.108,trousers,6,.087)
        m.beam([s*.144,.105,.36],[s*.152,-.37,ankle],.089,trousers,6,.07)
        m.ellipsoid(s*.145,-.371,ankle+.052,.089,.077,.132,0xece2c7,7,3)
        m.beam([s*.205,.535,0],[s*.222,.311,.17],.077,c,6,.065)
        m.beam([s*.222,.311,.17],[s*.108,.208,.35],.061,0xd29468)
      }
    })
    surface.obstacle(...PIER.world(x,z),.165)
  }
  for(const [j,[x,z,direction]] of [[-73,.79,0],[-37,-.495,1],[-14,.71,0],[19,.643,0],
    [39,-.44,1],[65,.66,0],[-42,-27.11,1],[-16,-25.67,0],[12,-27.12,1],[33,-27.12,1]]
    .entries()){
    sit(x,z,direction*Math.PI,colours[j%8])
    if(j!==3&&j!==8)sit(x+.86,z,direction*Math.PI,colours[(j+3)%8])
  }
  for(const [i,[x,z]] of [[-77,.51],[27,-25.68],[41,-26.94],[42.1,-26.94],
    [-.91,9.6],[1.43,10.53],[-.91,-6],[1.4,-15],[3.16,-34],[3.15,-33.1],
    [-1.88,-30.4],[52.98,-14],[82.65,4],[-83.1,15]].entries()){
    visitor(m,x,DECK,z,i*2.6+.16,colours[(i+5)%8])
  }
}
