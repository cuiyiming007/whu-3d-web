import { Model, Skin } from './mesh.ts'
import { random, shade, type V2, type V3 } from './math.ts'
import { CONSERVATORY as site } from './sites.ts'
import { line, sides } from './details.ts'
import type { CampusData, Relief } from './terrain.ts'
import { surfaceArea } from './planting.ts'

const enamel=0xe9e5d9, steel=0x98a6a4, mullion=0xe2e6dc, dark=0x293535
const circle=(a:number,r:number,h:number):V3=>[r*Math.sin(a),h,r*Math.cos(a)]

const radius=16.813,shoulder=10.287,eave=2.43,peak=4.089
const fascia=10.434,deck=3.791,coping=4.548,porch=10.726
const between=(p:V3,q:V3,t:number):V3=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])]

/** A single fan light is a trapezoid, with taller glazing at the centre.
 * Concrete webs are common to adjacent panels. The roof and the walls
 * share their glazing bars so they meet exactly in the oblique views. */
function glassFan(m:Model) {
  const iron=0x686d65,edge=0x969e96,noise=random(6521)
  for(let i=0;i<8;i++){
    const a=(i-4)*Math.PI/8,b=a+Math.PI/8
    const p=circle(a,radius,eave),q=circle(b,radius,eave)
    const u=circle(a,shoulder,peak),v=circle(b,shoulder,peak)
    const wall=(t:number,h:number):V3=>{
      const [x,,z]=between(p,q,t)
      return [x,h,z]
    }
    const panel=[0x858570,0x636c60,0x6c7063,0x5c7363,0x6c725e,0x718072,0x7d8175,0x56645d][i]
    m.quad(wall(0,-.25),wall(1,-.25),wall(1,.716),wall(0,.716),0xaca99a,Skin.render,6.7,1,.757)
    // Six vertical lights continue into four rows of overhead panes. The
    // joins follow the converging ribs, even on the strongly tapered ends.
    const tint=[0xbc9061,0xa38471,0x837872,0x868175,0x9f8773,0x80796c,0x898878,0x807b6e][i]
    for(let j=0;j<6;j++){
      const f=j/6,g=(j+1)/6
      m.quad(wall(f,.716),wall(g,.716),wall(g,eave),wall(f,eave),
        shade(panel,.914+noise()*.214),Skin.greenhouse,1,1,.756)
      const west=between(p,q,f),east=between(p,q,g)
      const inner=between(u,v,f),outer=between(u,v,g)
      for(let k=0;k<4;k++){
        const l=k/4,h=(k+1)/4
        const sun=i===0&&j>0&&j<5&&k<3
        m.quad(between(west,inner,l),between(east,outer,l),between(east,outer,h),between(west,inner,h),
          shade(sun?0xd09a63:tint,.906+noise()*.168),Skin.greenhouse,1,1,.945)
      }
    }
    m.quad(u,v,circle(b,shoulder,3.642),circle(a,shoulder,3.642),steel)
    m.beam(p,q,.112,edge,5)
    m.beam(u,v,.099,enamel,6)
    for(const t of i===7?[a,b]:[a]){
      m.at(0,0,0,t,()=>{
        m.box(0,-.078,radius-.304,.314,eave+.239,.845,enamel,Skin.ceramic)
        m.box(0,-.045,radius+.095,.404,1.261,.324,0xc9c6b7,Skin.ceramic)
        m.box(0,1.181,radius+.095,.457,.129,.41,enamel)
        // Raking cap, with a solid party wall separating growing sections.
        const point=(s:number,r:number,h:number):V3=>[s*.137,h,r]
        const at=(s:number)=>point(s,radius+.166,eave+.141)
        const ridge=(s:number)=>point(s,shoulder,peak+.143)
        m.quad(at(-1),at(1),ridge(1),ridge(-1),enamel,Skin.ceramic,.267,8.009)
        for(const s of sides){
          const lo=point(s,radius,.043),hi=point(s,shoulder,.043)
          if(s===1)m.quad(lo,hi,ridge(s),at(s),enamel,Skin.ceramic,7.825,3.31,.8)
          else m.quad(hi,lo,at(s),ridge(s),enamel,Skin.ceramic,7.825,3.31,.8)
        }
      })
    }
    m.detail(()=>{
      for(let j=1;j<6;j++) {
        m.beam(between(p,q,j/6),between(u,v,j/6),.038,iron,4)
        if(j<=3)m.beam(between(p,u,j/4),between(q,v,j/4),.043,iron,4)
        m.beam(wall(j/6,.68),wall(j/6,eave),j%2?.046:.077,mullion,4)
      }
      for(const h of [.69,1.952,2.333])m.beam(wall(0,h),wall(1,h),.056,mullion,4)
      for(const j of [0,2,4]){
        const a=j/6+.012,b=(j+2)/6-.012
        for(const t of [a,b])m.beam(wall(t,.707),wall(t,1.943),.037,enamel,5)
        for(const y of [.746,1.899])m.beam(wall(a,y),wall(b,y),.034,enamel,5)
      }
      for(const k of [p,q])m.beam([k[0]*1.013,.108,k[2]*1.013],[k[0]*1.013,2.591,k[2]*1.013],.044,steel,5)
      // Shade net is looped at the posts, with one wide fold hanging
      // below the middle of the easternmost sunlit bay.
      if(i<5){
        const cord=(t:number,h:number,d:number):V3=>{
          const [x,,z]=wall(t,h)
          const a0=(a+b)/2
          return [x+d*Math.sin(a0),h,z+d*Math.cos(a0)]
        }
        const edge=(t:number,k:number)=>{
          const fold=Math.sin(t*Math.PI),drop=i===4?1.014:.351
          const sag=i===4?Math.pow(Math.max(0,1-4.261*Math.abs(.621-t)),.273):.071
          const depth=(.092+.035*Math.sin(39*t))*fold
          return cord(t,2.402-drop*fold-k*(.101+sag*.926),.122+depth+.299*(1-fold)+k*.082)
        }
        for(let u=0;u<24;u++){
          const l=u/24,r=(u+1)/24
          m.folded(edge(l,1),edge(r,1),edge(r,0),edge(l,0),i===4?0x223f39:0x4f6157,Skin.render,.343,.12,.89)
          m.beam(edge(l,0),edge(r,0),.014,0x253733,4)
        }
      }
    })
  }
}

function rearColonnade(m:Model) {
  const wall=8.084
  m.column(0,.441,0,wall,3.058,0xd5d4ca,64,wall,Skin.ceramic)
  m.column(0,-.236,0,porch,.726,0xaba495,80,porch,Skin.granite)
  m.column(0,3.483,0,fascia,deck-3.483,0xddded5,80,fascia,Skin.ceramic)
  m.column(0,deck-.012,0,fascia-.149,.024,0x938982,80)
  // Door frames sit on a chord, with tiled returns against the curved
  // wall. The blue wall plate is visible under the east end of the porch.
  for(let i=0;i<8;i++) {
    const angle=(i+.5)*Math.PI/8+Math.PI/2
    m.at(0,0,0,angle,()=>{
      if(i===1||i===6){
        m.wall(0,.495,wall+.026,2.412,2.628,0x32443f,Skin.glass,4,2)
        line(5,2.418,u=>m.box(u,.49,wall+.067,.062,2.67,.084,mullion))
        for(const y of [.494,2.614,3.091])m.box(0,y,wall+.069,2.487,.071,.104,enamel)
        m.detail(()=>{
          for(const s of sides){
            m.box(s*1.287,.493,wall-.016,.125,2.71,.373,0xd1d2c9,Skin.ceramic)
            m.box(s*.102,1.244,wall+.163,.037,.627,.034,steel)
            for(const y of [1.294,1.818])m.box(s*.102,y,wall+.121,.032,.036,.084,steel)
          }
          m.box(0,3.146,wall-.031,2.701,.137,.432,enamel)
        })
      }else if(i===0){
        m.box(.093,1.798,wall+.045,.839,.518,.068,0x264468)
        m.box(-.636,1.789,wall+.035,.227,.366,.089,0x6c8791)
        m.box(-.85,.464,wall+.096,.07,1.521,.089,steel)
      }else{
        m.wall(0,2.008,wall+.037,1.492,.883,0x344440,Skin.glass,2,1)
        line(3,1.524,x=>m.box(x,1.995,wall+.044,.078,.925,.157,enamel))
        m.box(0,1.919,wall+.024,1.604,.109,.294,mullion)
        m.box(0,2.859,wall+.042,1.596,.089,.177,enamel)
        m.detail(()=>{
          for(const s of sides)m.box(.376*s,2.231,wall+.073,.648,.033,.045,steel)
        })
      }
    })
  }
  for(let j=1;j<8;j++){
    const t=Math.PI*(.5+j/8)
    m.at(0,0,0,t,()=>{
      m.column(0,.461,9.697,.187,3.046,enamel,10,.187,Skin.ceramic)
      m.column(0,.451,9.697,.219,.344,0xb4b4aa,10)
    })
  }
  for(let i=0;i<64;i++){
    const a=Math.PI*(.5+i/64),b=a+Math.PI/64
    const curved=(r:number,h:number,d:number,col:number,skin=0)=>
      m.quad(circle(a,r,h),circle(b,r,h),circle(b,r,h+d),circle(a,r,h+d),col,skin,(b-a)*r,d,.842)
    const surface=(r:number,s:number,y:number,c:number,skin=0)=>
      m.quad(circle(a,r,y),circle(b,r,y),circle(b,s,y),circle(a,s,y),c,skin,(b-a)*r,r-s)
    if(i<1||i>3){
      curved(fascia,deck-.13,coping-deck+.13,enamel,Skin.ceramic)
      curved(fascia-.205,deck,coping-deck,0x656b64)
      surface(fascia+.015,fascia-.219,coping,enamel)
    }
    if(i>=8&&i<16||i>=48&&i<56) {
      for(let k=1;k<=2;k++){
        const r=porch+.386*k,h=.491-.157*k
        curved(r,.011,h,0x9b968b)
        surface(r,r-.395,h+.01,0xc6bcae)
      }
    }
    if(i>=16&&i<48||i>=3&&i<8||i>=56&&i<61) {
      curved(12.023,.008,.762,0xd9d8cc,Skin.ceramic)
      curved(10.694,.431,.328,0xb3baa5,Skin.ceramic)
      surface(12.023,10.691,.755,0x5f7933,Skin.foliage)
      surface(12.056,11.89,.773,enamel)
      surface(10.836,10.649,.773,enamel)
      m.detail(()=>m.at(0,0,0,(a+b)/2,()=>{
        m.ellipsoid(0,.743,11.348,.467,.387,.48,i%2?0x718c46:0x627832,6,3,true,Skin.foliage)
      }))
    }
  }
  // The short sun screen terminates before the western equipment bay.
  // Its outer edge follows the parapet, with a second rail at the tips.
  for(let i=0;i<27;i++){
    const a=Math.PI*(.5+(215+15.51*i)/895),b=a+Math.PI*15.51/895
    m.at(0,0,0,a,()=>m.box(0,coping-.161,9.629,.127,.165,1.448,enamel))
    if(i<26)m.beam(circle(a,8.935,coping-.102),circle(b,8.935,coping-.102),.082,enamel,4)
  }
  // The red stair runs along the eastern glasshouse wall, perpendicular
  // to the first arc of the parapet. Its landing closes the gap at deck level.
  m.at(10.194,0,0,Math.PI/2,()=>{
    const rust=0x824634
    for(let i=0;i<20;i++){
      const y=deck*(i+1)/20
      m.box(1.067,y-.071,4.734-.235*i,1.051,.071,.247,rust)
    }
    for(const k of sides) {
      const u=1.067+.538*k
      m.beam([u,.098,4.832],[u,deck,.236],.088,rust,4)
      m.beam([u,1.048,4.832],[u,deck+.937,.236],.037,rust,4)
      for(let i=0;i<=6;i++) {
        const z=4.832-4.596*i/6,y=.098+(deck-.098)*i/6
        m.beam([u,y,z],[u,y+.944,z],.032,rust,5)
      }
    }
    m.box(1.067,deck-.13,.056,1.264,.126,.864,steel)
  })
}

function fanRoof(m:Model) {
  // A broad half cone towards the gardens, a much smaller half-round
  // window bay to the north. The upper terrace is inset inside both rims.
  const toe=8.366,top=6.217,high=6.093,low=4.381,bay=2.633,flat=5.542
  for(let i=0;i<48;i++){
    const a=(i-24)*Math.PI/48,b=a+Math.PI/48
    const curve=(r:number,h:number,R:number,H:number,c:number,skin=0)=>
      m.quad(circle(a,r,h),circle(b,r,h),circle(b,R,H),circle(a,R,H),c,skin,
        r*(b-a),Math.hypot(R-r,H-h))
    curve(toe,deck,toe,low,0xd9d9d2,Skin.ceramic)
    const r=(k:number)=>toe+(top-toe)*k/12
    const y=(k:number)=>low+(high-low)*k/12
    // Equal courses on the cone. Each course tapers in plan, so keep
    // whole tile counts around the rim instead of tiling per triangle.
    m.quad(circle(a,toe,low),circle(b,toe,low),circle(b,top,high),circle(a,top,high),
      0xe2e2df,Skin.ceramic,8/17,12/3.4)
    m.detail(()=>{
      for(let k=1;k<12;k++)curve(r(k)+.008,y(k),r(k+.074)+.008,y(k+.074),
        k%3?0xb7b6b3:0xaaa9a7,Skin.ceramic)
      curve(toe+.009,low-.049,toe+.009,low+.003,0x888986)
    })
    curve(top,high,top-.177,high,enamel)
    curve(top-.177,high,top-.177,flat,0x8b8276,Skin.ceramic)
    m.tri(circle(a,top-.163,flat),circle(b,top-.163,flat),[0,flat,0],0x695a50,Skin.weathered)
    curve(shoulder+.019,peak-.042,shoulder+.019,coping,enamel,Skin.ceramic)
    curve(shoulder+.019,coping,shoulder-.157,coping,enamel)
    curve(shoulder-.157,coping,shoulder-.157,peak+.023,0x606360)
    // The low strip of tiles around the roof is visible between the glass
    // and the white cone even from across the lawn.
    curve(shoulder+.026,peak+.023,toe-.024,peak+.023,0x68655e,Skin.weathered)
    const p=(angle:number,r:number,h:number)=>circle(angle+Math.PI,r,h)
    m.quad(p(a,bay,deck),p(b,bay,deck),p(b,bay,high),p(a,bay,high),enamel,Skin.ceramic,bay*(b-a),high-deck)
    m.quad(p(a,bay-.143,flat),p(b,bay-.143,flat),p(b,bay-.143,high),p(a,bay-.143,high),0xaaa391)
    m.quad(p(a,bay,high),p(b,bay,high),p(b,bay-.153,high),p(a,bay-.153,high),enamel)
    m.tri(p(a,bay-.139,flat),p(b,bay-.139,flat),[0,flat,0],0x695a50,Skin.weathered)
  }
  for(const s of sides) {
    const a=s*bay,b=s*top,c=s*toe
    m.quad([a,deck,0],[b,deck,0],[b,high,0],[a,high,0],enamel,Skin.ceramic,top-bay,high-deck)
    m.quad([c,deck,0],[b,deck,0],[b,high,0],[c,low,0],enamel,Skin.ceramic,toe-top,high-deck)
    m.box((a+b)/2,high-.171,.024,top-bay,.17,.168,enamel)
    m.box((a+b)/2,flat,.1,top-bay,high-flat,.104,0xada899)
  }
  for(let i=0;i<11;i++)m.at(0,0,0,Math.PI+(i-5)*.218,()=>{
    m.wall(0,4.237,bay+.016,.35,1.165,0x243c43,Skin.glass,1,1)
    for(const s of sides)m.box(s*.19,4.233,bay+.024,.048,1.2,.091,enamel)
    m.box(0,5.403,bay+.028,.421,.076,.112,0xc9c8bb)
    m.box(0,4.171,bay+.035,.482,.069,.128,0xbfc0b6)
  })
  // The three slots face the open lawn. All have a deep return and a
  // separate, shaded inner face, so their sides remain visible in profile.
  m.at(.046,flat,.117,1.407,()=>{
    const r=.844,tall=4.507
    m.column(0,0,0,r-.139,tall,0x383f3c,24)
    const bands=[[0,2.073],[2.391,2.766],[3.088,3.464],[3.781,tall]]
    for(let i=0;i<36;i++){
      const a=(i-18)*Math.PI/18,b=a+Math.PI/18
      const gap=i>=15&&i<21
      for(const [y,Y] of gap?bands:[[0,tall]]) {
        m.quad(circle(a,r,y),circle(b,r,y),circle(b,r,Y),circle(a,r,Y),0xdfdfda,Skin.ceramic,3/17,(Y-y)/.874)
        if(gap)for(const v of [y,Y])m.quad(circle(a,r,v),circle(b,r,v),circle(b,r-.153,v),circle(a,r-.153,v),0xa6aaa2)
      }
      if(i===15||i===21)m.quad(circle(a,r,0),circle(a,r-.151,0),circle(a,r-.151,tall),circle(a,r,tall),0x8a8f8a)
    }
    m.detail(()=>{
      // Tile joints continue around the body, stopping short of each slot.
      for(let j=1;j<18;j++){
        const h=j*tall/18
        for(let i=0;i<36;i++) {
          if(i>=15&&i<21&&!bands.some(([a,b])=>h>a&&h+.017<b))continue
          const a=(i-18)*Math.PI/18,b=a+Math.PI/18
          m.quad(circle(a,.849,h),circle(b,.849,h),circle(b,.849,h+.017),circle(a,.849,h+.017),0x9b9b97)
        }
      }
    })
    m.column(0,tall-.019,0,.863,.107,enamel,36)
    m.column(0,tall+.086,0,.782,.019,0x938376,36)
  })
  m.detail(()=>{
    for(const s of sides) {
      m.box(s*.312,flat,3.04,.261,.172,1.754,0x423833,Skin.metal)
      m.box(s*.312,flat+.166,3.04,.281,.038,1.764,0x2e3030)
    }
    for(const [x,z] of [[1.571,2.948],[2.773,1.639],[-1.449,3.07],[-2.958,1.923]]){
      m.column(x,flat,z,.087,.244,0x57534e,8)
      m.column(x,flat+.241,z,.109,.075,enamel,8)
    }
    m.column(.046,flat,.117,.956,.109,0x382f2c,36)
  })
  // The east unit faces the public path. A second, lower box and its
  // pipework disappear behind the curved coping at lawn level.
  for(const [x,z,w,h] of [[9.019,-.342,1.016,1.122],[8.76,2.841,.884,.913],[7.609,5.247,.839,.842],[-8.939,.821,1.108,1.296]]){
    const dir=x>0?1:-1
    m.at(x,peak+.026,z,Math.atan2(x,Math.max(z,.027)),()=>{
      const y=h>1?.061:.137
      m.box(0,y,0,w,h,.656,0xcac8bd,Skin.sheet)
      m.box(0,y+h-.022,0,w+.096,.067,.731,enamel)
      const fans=h>1?2:1
      for(let i=0;i<fans;i++)m.wall(0,y+.018+i*h/fans,.337,w*.96,h/fans-.032,0xe5e2d0,Skin.compressor,1,1)
      m.detail(()=>{
        for(const k of sides){
          m.box(k*w*.359,.014,0,.074,y,.641,0x545858)
          m.box(k*w*.359,y-.054,0,.094,.057,.771,steel)
          m.box(0,.023,k*.272,.847*w,.058,.057,0x656960)
        }
        for(const k of sides){
          const a=-dir*w*.521+k*.046
          const pts:V3[]=[[a,y+.45,.245],[a-.13*dir,y+.43,.354],[a-.162*dir,.611,.837],
            [a-.195*dir,.516,1.011],[a-.203*dir,.143,1.016]]
          for(let j=1;j<pts.length;j++)m.beam(pts[j-1],pts[j],.023,k<0?0x796352:0x505453,5)
        }
      })
    })
  }
  for(const [x,z,a] of [[-3.924,-2.523,.65],[-5.62,-1.018,1.049]])m.at(x,deck,z,a,()=>{
    m.tri([0,1.619,.054],[-1.133,.132,1.032],[1.133,.132,1.032],0xd3d2c4)
    for(const s of sides)m.tri([0,1.619,.054],[s*1.133,.132,-1.029],[s*1.133,.132,1.032],0xcdcdc2)
    m.tri([0,1.619,.054],[-1.133,.132,-1.029],[1.133,.132,-1.029],enamel)
    m.box(0,0,0,2.128,.145,1.966,0x565654)
    m.detail(()=>{
      for(const s of sides){
        for(const t of sides)m.beam([s*1.133,.134,t*1.032],[0,1.619,.054],.033,steel,4)
        m.box(0,.087,s*1.034,2.308,.062,.064,0x485653)
        m.box(s*1.142,.087,0,.064,.062,2.086,0x485653)
      }
    })
  })
  // Keep a strip of bare concrete between the planted trays and the inner
  // edge of the parapet. Smaller pots are grouped under the western bay.
  m.detail(()=>{
    const rand=random(2504)
    m.at(-1.036,deck+.011,-7.113,-.126,()=>{
      for(let i=0;i<8;i++){
        const x=i*.581-2.033
        m.box(x,0,0,.555,.157,1.421,0x666962,Skin.render)
        m.slab(x,.162,0,.476,1.339,0x695641)
        for(let j=0;j<3;j++){
          const y=.169+rand()*.184
          m.ellipsoid(x,.148,j*.452-.448,.28,y,.274,(i+j)%3?0x5d7733:0x88a241,6,3,true,Skin.foliage)
        }
      }
    })
    for(let i=0;i<9;i++) {
      const x=-6.722+i*.404,z=-3.027-i*.35,r=.231+rand()*.056
      m.column(x,deck,z,r*.73,.368,i%2?0x3a4447:0x825542,9,r)
      m.column(x,deck+.343,z,r+.021,.051,0x6c665d,9)
      m.column(x,deck+.392,z,r-.031,.008,0x393836,9)
    }
    for(const s of sides){
      const x=s===1?5.37:3.104,z=s===1?-2.286:-5.846
      for(let k=0;k<3;k++){
        const r=.526+k*.084,h=deck+.057+k*.014
        m.at(x,0,z,0,()=>{
          for(let j=0;j<20;j++)m.beam(circle(j*Math.PI/10,r,h),circle((j+1)*Math.PI/10,r,h),
            .042,s===1?0x3b6277:0x974745,4)
        })
      }
    }
  })
}

export function conservatory(m:Model) {
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    rearColonnade(m)
    glassFan(m)
    fanRoof(m)
  })
}

/** The fence follows the mapped horticulture plot, not a circle around the
 * conservatory. The public walk runs just outside its southeast corner. */
export function nursery(m:Model,data:CampusData,r:Relief) {
  const {yard,plots}=data.garden
  surfaceArea(m,r,yard,.039,0xd1c3ad)
  for(const p of plots)surfaceArea(m,r,p,.061,0x91835a,Skin.plain)
  const rand=random(54883)
  const at=([x,z]:V2,h:number):V3=>[x,r.meshHeight(x,z)+h,z]
  for(let i=0;i<yard.length;i++){
    const a=yard[i],b=yard[(i+1)%yard.length]
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/3.3)
    const along=(t:number):V2=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    for(let j=0;j<n;j++){
      const l=along(j/n),q=along((j+1)/n)
      const open=i>=9&&i<=18
      const masonry=!open||j%3===0
      m.quad(at(l,-.1),at(q,-.1),at(q,.29),at(l,.29),0x999687)
      if(masonry){
        const [x,y,z]=at(l,0)
        m.box(x,y-.043,z,.281,1.907,.281,enamel,Skin.ceramic)
        m.box(x,y+1.849,z,.324,.083,.327,steel)
        if(open)m.ellipsoid(x,y+2.008,z,.108,.12,.108,0xc0c1b4,7,4)
      }else{
        m.beam(at(l,.08),at(l,1.788),.054,dark,5)
        m.ellipsoid(...at(l,1.82),.055,.064,.055,steel,6,3)
      }
      for(const h of [.34,1.344,1.539])m.beam(at(l,h),at(q,h),.031,dark,4)
      m.detail(()=>{
        const bars=open?Math.ceil(len/n/.174):10
        for(let k=1;k<bars;k++){
          const p=along((j+k/bars)/n)
          m.beam(at(p,.26),at(p,1.676),.017,dark,4)
          m.beam(at(p,1.633),at(p,1.717),.039,dark,4,.006)
        }
        if(open){
          // The small open rings have no centre face. The planting and
          // windows remain visible through them from across the lawn.
          const ring=(k:number,h:number,r:number,a:number)=>{
            const t=(j+(k+.5)/bars)/n+r*Math.cos(a)/len
            return at(along(t),h+r*Math.sin(a))
          }
          const rad=Math.min(len/(2*n*bars),.097)
          for(const h of [.443,1.443])for(let k=0;k<bars;k++)for(let i=0;i<8;i++){
            const a=i*Math.PI/4,b=a+Math.PI/4
            m.quad(ring(k,h,rad,a),ring(k,h,rad,b),ring(k,h,rad-.019,b),ring(k,h,rad-.019,a),dark)
          }
        }
      })
    }
  }
  m.at(site.x,site.base,site.z,site.yaw,()=>{
    // High, open square bays west of the greenhouse. The eastern edge
    // steps back in each row, leaving an aisle under the narrow metal roof.
    const cell=2.362
    const bays=(x0:number,z:number,n:number)=>{
      const depth=1.99
      for(let i=0;i<n;i++){
        const x=x0-i*cell
        const filled=rand()>.3
        m.box(x,.022,z,cell-.068,depth-.23,cell-.062,0xa4a299,Skin.render,.78,true)
        m.slab(x,depth-.191,z,cell-.182,cell-.193,filled?0x474e40:0x718184)
        for(const v of sides){
          m.box(x,depth-.228,z+v*(cell/2-.087),cell,.288,.167,0xc5c6bd,Skin.ceramic)
          m.box(x+v*(cell/2-.09),depth-.228,z,.169,.287,cell-.327,0xc5c6bd,Skin.ceramic)
        }
        if(filled&&(n+i)%3===0)m.detail(()=>line(2,.973,u=>
          m.ellipsoid(x+u,depth-.178,z,.504,.403,.971,0x59713a,6,3,true,Skin.foliage)))
      }
    }
    for(const [j,n] of [8,7,6,5].entries())bays(-10.361-j*cell,-15.368+j*cell,n)
    bays(-19.801,-3.521,5)
    bays(-22.163,-1.16,4)
    m.box(-20.705,2.249,-6.179,11.444,.133,2.527,0xb2b3af,Skin.sheet)
    for(const v of sides)line(4,11.013,x=>m.column(x-20.705,.01,-6.179+v*1.128,.069,2.237,steel,6))
    for(const s of sides)m.box(-20.705,2.092,-6.179+s*1.128,11.406,.173,.122,steel)
    m.at(-24.74,0,1.483,Math.PI*.171,()=>{
      m.box(0,.021,0,4.209,2.016,.199,0xd8d5c4,Skin.ceramic)
    })
    for(let i=0;i<10;i++){
      const x=i*2.81-16.31,z=22.02
      const size=i<8?6.9:4.21
      m.box(x,.08,z,2.26,.18,size,0x6d5540)
      for(const s of sides)m.box(x+s*.56,.19,z,.9,rand()*.24+.15,size-.39,i%3?0x607741:0x9da34c,Skin.foliage)
      m.detail(()=>line(7,size-.8,w=>{
        m.ellipsoid(x+rand()-.5,.33,z+w,.53,.44,.46,i%3?0x7b9b4d:0xadc460,6,3,true,Skin.foliage)
      }))
    }
    m.at(-1.93,0,-20.37,Math.PI+.27,()=>{
      for(const s of sides)m.box(s*2.21,.03,0,.4,2.07,.43,0xb5b4a6,Skin.stone)
      m.box(0,.19,0,4.02,1.44,.15,0x4a5a50,Skin.grille)
      m.label(0,1.12,.091,2.53,.62,'植物温室','#f7ecd8','#35584b')
    })
  })
}
