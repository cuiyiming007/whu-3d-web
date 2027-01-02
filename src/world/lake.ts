import { Model, Skin } from './mesh.ts'
import { Road } from './streets.ts'
import { bench, lamp, visitor } from './grounds.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { type CampusData } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

export const LAKE_LEVEL=8.597
const paving=0xd8c4a6, ledge=0xc3b7a0, rail=0x52625b
const mint=0xa9e0dc, white=0xeaf9ee

/** Wind-bent trunk, fans of branches and drooping streamers. */
function willow(m:Model,x:number,z:number,angle:number,seed:number) {
  const r=random(seed+4051)
  m.at(x,10.08,z,angle,()=>{
    m.beam([0,0,0],[.42,2.17,.09],.32,0x665343,8,.201,Skin.bark)
    m.beam([.42,2.16,.09],[.19,4.36,-.22],.23,0x675640,7,.13,Skin.bark)
    for(let i=0;i<8;i++){
      const a=i*2.4,range=1.75+1.31*r(),up=4.4+r()*1.17
      m.at(.31,0,-.06,a,()=>{
        m.beam([0,2.37+i*.18,0],[.12,up-.32,range-.86],.156,0x5c4c36,6,.081,Skin.bark)
        m.beam([.12,up-.32,range-.86],[0,up+.68,range+.99],.081,0x65593d,5,.022,Skin.bark)
        const c=i%2?0x87a63e:0x99b747
        m.ellipsoid(.08,up+.51,range,1.94,1.41,1.76,c,8,5,false,Skin.foliage)
        for(let j=0;j<8;j++){
          const u=(j-3.5)*.395,v=range+1.53-r()*.61-.23*u*u,h=2.74+r()*2.2
          const green=shade(c,.83+r()*.28)
          const p:V3=[u,up+.89,v-.53],q:V3=[u*.87,up-.38,v+.24]
          const low=Math.max(3.36+.32*Math.sin(j),up+.92-h)
          const t:V3=[u-.18,low,v+.32]
          m.beam(p,q,.32,green,4,.259,Skin.foliage)
          m.beam(q,t,.262,green,4,.029,Skin.foliage)
          for(let k=0;k<2;k++) {
            const b=v+r()*.74,end=low-.13+r()
            m.detail(()=>m.beam([u+.12,up+.29,b],[u-.21,end,b-.04],.062,green,3,.014,Skin.foliage))
          }
        }
      })
    }
    m.ellipsoid(.2,6.51,-.17,2.61,1.35,2.87,0x92b240,9,5,false,Skin.foliage)
  })
}

/** A high central column, a crown of upright jets, then a lower ring of
 * parabolic streams. The arcs return to the same level as the lily pads. */
function fountain(m:Model) {
  const rand=random(46)
  m.at(-111.7,LAKE_LEVEL,253.3,0,()=>{
    m.column(0,-.117,0,2.721,.15,0x678e84,32)
    m.column(0,.033,0,2.55,.036,0x9eb5a8,32)
    m.column(0,.052,0,.553,12.368,white,16,.389,Skin.spray)
    m.ellipsoid(0,10.531,0,.662,2.833,.635,white,10,5,false,Skin.spray)
    m.column(0,.044,0,3.32,.268,mint,28,2.467,Skin.spray)
    for(let i=0;i<24;i++){
      const t=i*TAU/24
      m.at(0,0,0,t,()=>{
        const peak=12.56+rand()*.966,r=rand()*.362,z=.26+rand()*.41
        const high=4.722+.987*rand()
        const col=i%3?0xf0f9f5:0xdaf6f1
        m.beam([0,.05,r],[0,peak,.17*r],.081,col,4,.049,Skin.jet)
        m.beam([0,peak-.6,.12*r],[0,peak-1.319,z],.036,white,4,.007,Skin.spray)
        m.column(0,.057,2.291,.082,.142,rail,6,.047)
        m.beam([0,.172,2.291],[.05,high,2.219+z*.146],.057,col,4,.083,Skin.jet)
        m.beam([.044,.142,2.14],[.08,high-.1,2.286],.249,white,6,.181,Skin.spray)
        // Diverging, broken spray outside the two spouts.
        m.detail(()=>{
          const drop=random(5328+i)
          for(let j=0;j<42;j++){
            const centre=j%2===0
            const height=centre?peak:high
            const a=drop(),fall=a*a
            const u=centre?(.062+fall*.327):2.26
            const gap=.087+a*(centre?.628:.419)
            const h=height*(1-.9*fall),size=.024+drop()*.051
            const x=(drop()-.5)*gap,rho=u+(drop()-.37)*gap
            m.beam([x,h,rho],[x+.012,h-size*(1.42+3.5*a),rho+.043],size,col,3,size*.343,Skin.spray)
          }
          if(i%2===0){
            m.beam([.05,high-.366,2.22],[-.106,2.66,2.69],.023,white,3,.044,Skin.jet)
            m.beam([.12,peak-.21,.15],[-.03,7.1,.43],.037,col,3,.021,Skin.jet)
          }
        })
      })
    }
    for(let i=0;i<36;i++){
      const reach=6.543+rand()*.307,apex=1.582+rand()*.29
      const pt=(t:number):V3=>[0,.064*(1-t)+apex*4*t*(1-t),3.044+(reach-3.044)*t]
      m.at(0,0,0,TAU*i/36,()=>{
        for(let j=0;j<10;j++)m.beam(pt(j/10),pt((j+1)/10),.031,i%3?white:mint,3,.031,Skin.jet)
        m.ellipsoid(0,.04,reach,.319,.112,.349,white,5,3,true,Skin.jet)
        m.detail(()=>{
          const rand=random(50+i)
          for(let j=0;j<7;j++){
            const t=.46+rand()*.58,[,y,z]=pt(t)
            m.ellipsoid((rand()-.5)*.242,Math.max(.122,y-.069+.28*rand()),z-.112,.024,.048,.027,white,4,2)
          }
        })
      })
    }
    for(const radius of [2.18,2.62,3.28,6.594,6.91,7.62,9.82]){
      for(let i=0;i<64;i++) {
        if(rand()<(radius<7?.211:.468))continue
        const p=(t:number):V3=>[Math.sin(t*TAU/64)*radius,.017,Math.cos(t*TAU/64)*radius]
        m.beam(p(i),p(i+1),.036,radius<3?white:mint,4)
      }
    }
  })
}

function waterLilies(m:Model) {
  const r=random(3642)
  // A dense, elongated patch rises above the smaller floating pads. Vary
  // leaf tilt and leave a notch between the two margins of each blade.
  for(const [x,z,w,d,a,n] of [[-86.62,245.83,6.922,14.611,.296,579],[-118.04,230.54,6.8,2.63,0,93]]){
    m.at(x,LAKE_LEVEL,z,a,()=>{
      for(let i=0;i<n;i++){
        const angle=TAU*r(),rho=Math.sqrt(r()),u=w*rho*Math.sin(angle),v=d*rho*Math.cos(angle)
        const radius=.33+r()*.29,y=.151+.614*(1-rho*rho)+r()*.475
        const col=shade(i%3?0x548034:0x88a248,.812+.31*r())
        m.at(u,0,v,TAU*r(),()=>{
          m.beam([0,0,0],[0,y,0],.014,0x4e692f,3,.017)
          const tilt=(r()-.5)*radius*1.4
          const p=(j:number):V3=>{
            const a=.124+j*(TAU-.248)/9
            return [Math.sin(a)*radius,y+.117+tilt*Math.cos(a)+.037*Math.sin(3*a),Math.cos(a)*radius]
          }
          for(let j=0;j<9;j++)m.tri([0,y,0],p(j),p(j+1),col,Skin.foliage)
        })
      }
    })
  }
  for(const [x,z] of [[-79,224],[-71.6,255],[-108,287.6],[-147,232.8],[-134.9,223.7]]) {
    for(let i=0;i<48;i++) {
      const a=r()*TAU,d=3.97*Math.sqrt(r()),u=x+Math.cos(a)*d,v=z+Math.sin(a)*d
      const size=.19+r()*.33,y=LAKE_LEVEL+.016+r()*.046
      m.ellipsoid(u,y,v,size,.037,size*.88,shade(0x70933d,.79+.4*r()),7,2,false,Skin.foliage)
      if(i%9===0){
        m.column(u,y,v,.024,.37,0x5b7e43,4)
        for(let j=0;j<6;j++)m.ellipsoid(u+.085*Math.cos(j*1.047),y+.39,v+.085*Math.sin(j*1.047),.092,.15,.087,0xff9faa,5,3)
        m.ellipsoid(u,y+.51,v,.082,.056,.097,0xffdfa1,5,3)
      }
    }
  }
}

export function jianLake(m:Model,data:CampusData,surface:WalkingSurface,water=m) {
  const pts=data.grounds.find(([key])=>key==='落英湖')![1]
  const loop=pts.slice(0,-1)
  water.polygon(loop,LAKE_LEVEL,0x478f8c,Skin.lake)
  // Repeat the adjacent vertices to close the mitres at the first corner.
  const border=new Road('环湖步道',[loop[loop.length-1],...pts,pts[1]],3.25,false)
  for(let i=1;i<=loop.length;i++) {
    const start=border.along[i],end=border.along[i+1]
    function pt(d:number,s:number,h:number):V3 {
      const [x,z]=border.point(d,s)
      return [x,h,z]
    }
    const strip=(a:number,b:number,y:number,c:number,kind=0)=>{
      m.quad(pt(start,b,y),pt(end,b,y),pt(end,a,y),pt(start,a,y),c,kind,end-start,b-a)
    }
    // Light stone parapet on the high bank. In photographs the lower,
    // column-supported walk has a dark open metal railing instead.
    const stone=i>=5&&i<=25
    const depth=end-start
    const wall=(v:number,y:number,h:number,c:number,skin:number=Skin.granite)=>{
      m.quad(pt(start,v,y),pt(end,v,y),pt(end,v,h),pt(start,v,h),c,skin,depth,h-y,.74)
    }
    strip(-.119,4.19,10.138,paving,Skin.paving)
    strip(3.82,4.19,10.157,ledge,Skin.granite)
    wall(4.19,9.98,10.16,0x938c75)
    if(stone) {
      wall(.01,LAKE_LEVEL-.187,9.919,0xa3987e,Skin.rubble)
      wall(-.03,9.89,10.121,0x9f9481,Skin.ashlar)
      wall(-.144,10.076,10.215,0xa67659)
      wall(.487,10.128,10.215,0xa67659)
      strip(-.145,.487,10.215,0xb08768,Skin.granite)
      strip(-.145,-.024,10.076,0x84604c)
    }else{
      wall(.012,LAKE_LEVEL-.139,9.79,0x6e7163,Skin.render)
      wall(-.135,9.771,10.171,0x87877a,Skin.render)
      strip(-.135,.401,10.174,0xb9b5a4,Skin.granite)
      strip(-.134,.019,9.771,0x6b625a)
      strip(1.139,1.283,10.153,0xbca580,Skin.granite)
    }
    const n=Math.max(1,Math.round(depth/(stone?2.003:1.908)))
    const iron=0x495653,body=0xd4cbb7
    for(let j=0;j<n;j++){
      const a=start+depth*j/n,b=start+depth*(j+1)/n
      const [x,z]=border.point(a,.089),[u,v]=border.point(b,.089)
      const w=Math.hypot(u-x,v-z),angle=Math.atan2(z-v,u-x)
      m.at(x,0,z,angle,()=>{
        if(stone||i===26&&j===0){
          m.box(0,10.201,0,.24,.914,.249,body,Skin.granite,.787)
          m.box(0,11.109,0,.217,.046,.227,0xb9b3a2,Skin.granite)
          m.box(0,11.153,0,.248,.19,.258,body,Skin.granite,.913)
          m.detail(()=>{
            m.box(0,11.34,0,.224,.027,.235,body,Skin.granite)
            m.box(0,11.361,0,.19,.016,.201,body,Skin.granite)
            for(const side of [-1,1]){
              m.box(0,11.174,side*.131,.186,.135,.017,0xaea597,Skin.granite)
              m.box(0,11.186,side*.14,.164,.11,.014,body,Skin.granite)
            }
          })
        }else {
          m.box(0,10.169,0,.101,.997,.102,iron,Skin.metal)
          m.box(0,11.149,0,.131,.068,.132,iron,Skin.metal)
        }
        if(stone){
          m.box(w*.5,10.212,0,w,.429,.129,0xcec3b1,Skin.granite,.859)
          m.box(w*.5,10.622,0,w,.062,.146,body,Skin.granite)
          m.box(w*.5,10.912,0,w,.131,.159,body,Skin.granite,.88)
          const count=w>1.52?2:1
          for(let k=1;k<=count;k++){
            const s=k*w/(count+1)
            m.box(s,10.665,0,.189,.265,.107,body,Skin.granite,.768)
            m.detail(()=>{
              for(const y of [10.683,10.868])m.box(s,y,0,.234,.056,.129,body,Skin.granite)
              m.box(s,10.733,0,.28,.109,.131,body,Skin.granite)
            })
          }
        }else{
          if(j%2===0)m.box(0,LAKE_LEVEL-.121,-.201,.318,1.337,.299,0xb3af9d,Skin.render,.61)
          m.box(w*.5,10.97,0,w,.081,.097,iron,Skin.metal)
          for(const h of [10.246,10.832])m.box(w*.5,h,0,w,.036,.049,iron,Skin.metal)
          m.detail(()=>{
            const count=Math.max(3,Math.round(w/.157))
            for(let k=1;k<count;k++)m.box(k*w/count,10.256,0,.03,.586,.032,iron,Skin.metal)
          })
        }
      })
      surface.obstacle(x,z,stone?.136:.078)
    }
  }
  for(const [i,[x,z]] of [[-151.7,222.4],[-131.5,215.4],[-108.4,214.6],[-90,217.7],[-77,215.5],
    [-68.85,226.7],[-62.9,245.2],[-68,275.3],[-88,288.5],[-120.7,287.8],[-145,262.48],[-161.5,243.5]].entries()) {
    willow(m,x,z,i*2.08,i)
    surface.obstacle(x,z,.35)
  }
  for(const [x,z,yaw] of [[-64.8,240,-1.75],[-62.9,250.8,-1.64],[-67.8,229.6,-1.9],[-139.7,217.1,.27],[-91.8,289.5,Math.PI-.51]]) {
    m.at(x,10.15,z,yaw,()=>bench(m,0,0,0))
    for(const u of [-.71,0,.71])surface.obstacle(x+u*Math.cos(yaw),z-u*Math.sin(yaw),.35)
  }
  for(const [x,z] of [[-101,218.4],[-144.7,218.6],[-138.4,269.7],[-109,298.4],[-74,278.4],[-61.8,257.4]]) {
    lamp(m,x,10.08,z)
    m.at(x,10.08,z,0,()=>{
      for(let j=0;j<4;j++)m.at(0,0,0,j*Math.PI/2,()=>{
        m.beam([0,3.47,0],[0,3.72,.576],.046,0x45544e,5)
        m.column(0,3.706,.564,.107,.174,0x45544e,7,.176)
        m.ellipsoid(0,4.041,.564,.247,.247,.247,0xfff3c7,7,4)
      })
    })
    surface.obstacle(x,z,.15)
  }
  // The mapped Luoying Lake bus stop beside Xuefu Road.
  m.at(-143.6,10.12,276.3,-.77,()=>{
    m.box(0,0,0,.119,3.18,.119,rail)
    m.box(0,2.18,0,2.63,.85,.23,0xe1dabe)
    m.label(0,2.6,.126,2.53,.73,'落 英 湖','#ffffff','#2b655e')
    m.box(0,.62,0,.85,1.43,.17,0xcac2aa)
    m.label(0,1.76,.11,.76,.39,'鉴 湖','#26564d','#f4eddd')
  })
  surface.obstacle(-143.6,276.3,.16)
  visitor(m,-122.5,10.16,214.2,-.1,0xc16644)
  visitor(m,-124,10.16,214.55,.39,0xeaad70)
  visitor(m,-76,10.16,278.3,-.78,0x324d5c)
  fountain(m)
  waterLilies(m)
}
