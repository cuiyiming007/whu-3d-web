import { Model, Skin } from './mesh.ts'
import { Road } from './streets.ts'
import { bench, lamp, visitor } from './grounds.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { type CampusData } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

export const LAKE_LEVEL=10.096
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
          m.detail(()=>{
            for(let k=0;k<2;k++) {
              const b=v+r()*.74
              m.beam([u+.12,up+.29,b],[u-.21,low-.13+r(),b-.04],.062,green,3,.014,Skin.foliage)
            }
          })
        }
      })
    }
    m.ellipsoid(.2,6.51,-.17,2.61,1.35,2.87,0x92b240,9,5,false,Skin.foliage)
  })
}

function fountain(m:Model) {
  const rand=random(46)
  m.at(-111.7,LAKE_LEVEL,253.3,0,()=>{
    m.column(0,-.04,0,2.26,.22,0x819b92,20)
    m.column(0,.18,0,1.94,.045,0x527574,20)
    for(let i=0;i<16;i++) {
      const a=i*TAU/16
      m.at(0,0,0,a,()=>{
        const reach=i%2?4.03:5.62,apex=i%2?1.89:3.56
        // Each jet follows a separate parabolic arc.
        const pt=(t:number):V3=>[0,.017+.26*(1-t)+apex*4*t*(1-t),1.51+reach*t]
        m.column(0,.21,1.51,.133,.17,rail,6,.089)
        for(let j=0;j<11;j++){
          const u=j/11,v=(j+1)/11
          m.beam(pt(u),pt(v),.052+.019*u,j%3===1?white:mint,4,.052+.019*v)
          if(j>4)m.detail(()=>{
            const [x,y,z]=pt(u)
            m.ellipsoid(x+rand()*.24-.12,y+.15*rand(),z+.22,.054,.103,.057,white,4,3)
          })
        }
        m.ellipsoid(0,.031,reach+1.5,.41,.115,.71,white,6,3,true)
        m.ellipsoid(-.15,.097,reach+1.62,.15,.192,.34,0xc4e5dc,6,3,true)
        m.beam([0,.17,.54],[0,5.88+rand(),.1],.092,mint,5,.059)
        m.beam([0,5.26,.19],[0,6.72+rand(),.48],.099,white,4,.022)
      })
    }
    for(const radius of [3.6,5.79,7.23,7.63,8.65,11.24]){
      const n=56
      for(let i=0;i<n;i++) {
        if(rand()<.21)continue
        const p=(t:number):V3=>[Math.sin(t*TAU/n)*radius,.018,Math.cos(t*TAU/n)*radius]
        m.beam(p(i),p(i+1),.031,0x9dcdc0,4)
      }
    }
  })
}

function waterLilies(m:Model) {
  const r=random(3642)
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

export function jianLake(m:Model,data:CampusData,surface:WalkingSurface) {
  const pts=data.grounds.find(([key])=>key==='落英湖')![1]
  const loop=pts.slice(0,-1)
  m.polygon(loop,LAKE_LEVEL,0x478f8c,Skin.lake)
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
    strip(-1.41,.12,LAKE_LEVEL+.003,0x589f93,Skin.lake)
    strip(-.11,4.19,10.138,paving,Skin.paving)
    strip(3.82,4.19,10.157,ledge)
    strip(-.18,.43,10.291,0xe5d6b9,Skin.stone)
    for(const side of [-.18,.43,4.19])m.quad(pt(start,side,9.98),pt(end,side,9.98),
      pt(end,side,side>1?10.16:10.29),pt(start,side,side>1?10.16:10.29),0x938c75,Skin.stone,end-start,.39)
    m.detail(()=>{
      for(let at=start+.7;at<end-.1;at+=1.38)m.quad(pt(at,-.18,10.3),pt(at,.42,10.3),pt(at+.027,.42,10.3),pt(at+.027,-.18,10.3),0x928875)
    })
    // Low waterside railings on the steep bank. Leave the north shore open.
    if([10,12].includes(i)){
      const n=Math.ceil((end-start)/3.8)
      for(let j=0;j<=n;j++){
        const p=pt(start+(end-start)*j/n,.14,10.28)
        m.column(...p,.09,.92,rail,7,.065)
        m.column(p[0],p[1]+.89,p[2],.105,.078,0xd8b17b,7)
        surface.obstacle(p[0],p[2],.09)
      }
      for(const y of [10.68,11.14])m.beam(pt(start,.14,y),pt(end,.14,y),.051,rail,5)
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
