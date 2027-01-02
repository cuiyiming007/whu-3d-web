import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { crest, forecourt, fronts, lamp, landing, riser, road, runs, sideEdge, sideWidth, west, westRise,
  canopyWidth, capHeight, lights, glassStart, pitch, firstPier, stairTop, stairFoot, balcony } from './chemistryPlan.ts'
import { visitor } from './grounds.ts'

const edge=0xe2ddce,ash=0xb8b3a5,iron=0xa6a99f,pane=0x37474b
function steel(m:Model,p:(i:number,y:number)=>V3,steps:number) {
  for(let i=0;i<=steps;i++){
    if(i<steps)for(const h of [.361,.622,1.027])
      m.beam(p(i,h),p(i+1,h),h>1?.036:.022,iron,5)
    m.beam(p(i,0),p(i,1.033),.029,iron,5)
  }
}

function stairs(m:Model){
  // Horizontal courses continue to the curving cheek wall. Separate
  // lighter and darker stone strips line up on the two flights.
  const tread=(z:number,v:number,y:number)=>{
    const split=(v:number)=>[0,3.26,4.443,7.664,8.857,sideWidth(v)]
    const a=split(z),b=split(v)
    for(let k=0;k<a.length-1;k++){
      m.quad([b[k],y,v],[b[k+1],y,v],[a[k+1],y,z],[a[k],y,z],
        k%2?0x96938d:0xc7c2b8,Skin.granite,a[k+1]-a[k],v-z)
      m.quad([b[k],y-.184,v],[b[k+1],y-.184,v],[b[k+1],y,v],[b[k],y,v],
        k%2?0x827f77:0xb2aca1,Skin.granite)
    }
  }
  for(const {top,end,count,first} of runs){
    const d=(end-top)/count
    for(let i=0;i<count;i++)tread(top+i*d,top+(i+1)*d,landing-riser*(first+i))
    for(const s of sides)steel(m,(i,h)=>{
      const v=lerp(top,end,i/5)
      return [6.243+s*.356,westRise(v)+h,v]
    },5)
    m.detail(()=>{
      for(const v of [top,end])
        m.beam([5.887,westRise(v)+1,v],[6.599,westRise(v)+1,v],.029,iron,6)
    })
  }
  const mid=runs[0].end,stop=runs[1].top
  tread(mid,stop,westRise(mid))
  m.box(6.622,road-.311,stairFoot+.051,13.228,.357,.161,ash)
  const wall=(side:number,v:number,h:number):V3=>[side>0?sideEdge(v):.142,westRise(v)+h,v]
  for(const s of sides){
    const t=s>0?16.057:stairTop
    for(let i=0;i<20;i++){
      const a=lerp(t,stairFoot+.067,i/20),b=lerp(t,stairFoot+.067,(i+1)/20)
      m.quad(wall(s,a,road-westRise(a)),wall(s,b,road-westRise(b)),wall(s,b,.707),wall(s,a,.707),ash,Skin.slip)
      m.beam(wall(s,a,.629),wall(s,b,.629),.181,edge,4)
      m.beam(wall(s,a,.977),wall(s,b,.977),.043,iron,6)
      if(i%2===0)m.beam(wall(s,a,.662),wall(s,a,.981),.031,iron,5)
    }
  }
  visitor(m,3.117,landing,11.603,.38,0x434b4b)
}

function podium(m:Model) {
  m.polygon(forecourt,landing,0xc2bcb0,Skin.paving)
  const rail:V2[]=[[25.72,1.034],...forecourt.slice(2,8)]
  for(let i=0;i<rail.length-1;i++){
    const [x,z]=rail[i],[u,v]=rail[i+1]
    const point=(k:number,h:number):V3=>[lerp(x,u,k),landing+h,lerp(z,v,k)]
    m.quad(point(0,-.594),point(1,-.594),point(1,.773),point(0,.773),0xd3cdbf,Skin.slip,Math.hypot(x-u,z-v),1.36)
    m.beam(point(0,.99),point(1,.99),.033,iron,6)
    m.beam(point(0,.714),point(0,1.029),.042,iron,6)
    m.beam(point(0,.76),point(1,.76),.078,edge,5)
  }
  m.box(12.837,landing-.692,5.448,25.734,.687,10.881,ash)
  m.box(6.57,landing-.637,stairTop/2,13.165,.63,stairTop,ash)
  m.polygon(forecourt,landing-.626,ash,Skin.render)
  for(const [x,z] of [[17.991,12.197],[22.844,11.231],[25.313,10.911]]){
    m.box(x,road-.461,z-.506,.708,landing-road,1.113,0xcdc6b5,Skin.slip)
    m.box(x,road-.128,z-.499,.779,.841,1.178,0x988f85,Skin.ashlar)
  }
  m.wall(21.946,road+.06,10.947,7.338,3.939,0x292f34,Skin.grille,43,1)
  m.detail(()=>m.at(20.45,road,11.635,.175,()=>{
    line(25,4.261,x=>m.box(x,.152,0,.048,3.761,.068,0x9c9991))
    for(const y of [.173,1.756,3.221,3.871])
      m.box(0,y,0,4.303,.047,.076,0xbebbb3)
    line(6,3.536,x=>m.box(x,2.547,.002,.047,1.542,.069,0xbfbdb7))
  }))
  m.wall(11.957,road+.06,.839,13.059,3.978,0x394247)
  m.wall(15.374,road+.015,8.137,6.142,3.938,0x3e4b49,Skin.grille,25,1)
  for(const [i,x] of [14.168,16.791].entries())
    m.at(x,0,i?13.274:14.714,.428,()=>{
      m.box(0,landing-.334,0,.812,.69,.035,0x315395)
      m.label(0,landing+.017,.038,.797,.613,i?'出 口\nEXIT':'入 口\nENTRANCE','#fdfcf8','#315395')
    })
  const [x,v]=lamp
  m.column(x,road,v,.127,17.387,0xd4d6ca,8,.076)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,u=x+1.052*Math.sin(a),z=v+1.052*Math.cos(a)
    m.beam([x,road+16.811,v],[u,road+17.26,z],.036,iron,5)
    m.at(u,road+17.233,z,a,()=>{
      m.box(0,0,0,.678,.209,.477,0x4e5758)
      m.box(0,-.053,0,.615,.052,.403,0xfbede0)
    })
  }
}

function canopy(m:Model){
  const h=capHeight,w=canopyWidth,frame=0x6e716e
  // Each of the seven ties is anchored just below the balcony rail.
  // The four central lights are stepped, with a level back edge.
  for(let i=0;i<=6;i++){
    const x=firstPier+i*pitch,z=crest(x/w)-1.192
    m.box(x,balcony-.712,.62,.137,.311,.216,0x948d80)
    m.beam([x,balcony-.534,.719],[x,h+.064,z],.06,i<4?0xb47756:0xc2bfb7,7)
    m.box(x,h+.051,z,.259,.108,.369,0x756e63)
    const v=crest(x/w)
    m.box(x,h-.634,v*.5,.211,.601,v-.074,0x95928b)
    if(i===6)break
    const light=lights[i-1]
    if(light){
      const u=x+pitch*.5,span=light-glassStart
      m.box(u,h-.402,glassStart+span/2,pitch-.197,.358,span,0xa6b3b7,Skin.greenhouse,.769)
      // The lower face is divided by a central bar and transverse
      // supports. Its diffuse light reads from underneath the canopy.
      m.box(u,h-.426,glassStart+span/2,pitch-.184,.031,span,0xf3f1e9,Skin.panel)
      m.box(u,h-.501,glassStart+span/2,.057,.099,span+.143,frame)
      const count=[0,8,6,4,2][i]
      line(count+1,span,t=>{
        m.box(u,h-.529,glassStart+span/2+t,pitch-.154,.106,.071,frame)
        for(const s of sides)m.box(u+s*(pitch/2-.196),h-.617,glassStart+span/2+t,.169,.206,.126,0xaba796)
      })
    }
    for(let j=0;j<5;j++){
      const a=i===0&&j===0?.038:x+pitch*j/5,b=i===5&&j===4?w:x+pitch*(j+1)/5
      const az=crest(a/w),bz=crest(b/w)
      const part=(start:number,z:number,v:number)=>{
        m.quad([a,h,start],[a,h,z],[b,h,v],[b,h,start],0x958f82,Skin.panel,.86,z-start)
        m.quad([a,h-.447,start],[b,h-.447,start],[b,h-.447,v],[a,h-.447,z],0x72716b,
          Skin.grille,2.893,(z-start)*2.639)
      }
      if(light)part(.022,glassStart,glassStart)
      part(light||.022,az,bz)
      m.quad([a,h-.451,az],[b,h-.451,bz],[b,h+.083,bz],[a,h+.083,az],0xe1dbcc,Skin.panel)
      m.beam([a,h+.096,az],[b,h+.096,bz],.061,0x575856,5)
    }
  }
  const d=crest(0)
  m.box(w,h-.453,crest(1)/2,.179,.548,crest(1),0xd6d2c9,Skin.panel)
  m.box(.139,h-.713,d/2,.311,.681,d,0x97968d)
  line(9,18.263,v=>m.box(.221,h+.113,v+9.796,.468,.242,.245,0x78786d))
}

function westPortal(m:Model) {
  m.wall(12.92,landing,.058,25.718,8.266,0xa6a295,Skin.slip)
  for(const x of fronts)m.box(x,landing,.194,1.157,8.419,.771,0xc7c2b6,Skin.slip)
  for(let j=0;j<3;j++){
    const x=(fronts[j]+fronts[j+1])/2
    m.at(x,landing,.148,0,()=>{
      // Each upper strip has three deep mullions, each one separating
      // two lights. The beam between the upper and lower glazing is solid.
      for(const [y,height] of [[.048,3.187],[4.465,3.231]]){
        const upper=y>1
        m.wall(0,y,0,7.307,height,upper?0x425363:pane,Skin.curtain,1,1)
        m.wall(0,y+height*.76,.018,7.226,height*.229,0x677174,Skin.curtain,6,1)
        line(7,7.206,(u,i)=>m.box(u,y,.111,i%2?.073:.211,height,i%2?.112:.328,upper?0xaaa897:iron))
        for(const t of [0,.758,1])m.box(0,y+t*height,.078,7.271,.094,.121,0xb3af9c)
      }
      m.box(0,3.287,.081,7.386,1.106,.341,0xbbb6aa,Skin.slip)
      m.detail(()=>{
        m.box(0,5.684,.079,7.235,.058,.066,0xb3b1a4)
        for(const s of sides)for(const t of [-2.404,0,2.404])
          m.box(t+s*.153,.711,.249,.036,.997,.042,0xd9d3c7)
      })
    })
  }
}

export function westEntry(m:Model) {
  m.at(west.x,0,west.z,west.yaw,()=>{
    podium(m)
    stairs(m)
    canopy(m)
    westPortal(m)
  })
}
