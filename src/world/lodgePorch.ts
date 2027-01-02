import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { tileApron } from './campusEaves.ts'
import { stoneLion } from './stoneLion.ts'
import { type V3 } from './math.ts'
import { lodgeFascia, roadsideTablet } from './lodgeName.ts'
import { axis, topStep, run, porch, steps, toe, paving, rampFoot, rampTop, parking,
  posts, postRows, lionX, lionZ, outerWidth, doorSteps } from './lodgePlan.ts'

const edge=0xf0ead9, pier=0xbab6ae, tiles=0x2a807b
const charcoal=0x493d41, sand=0xe5cda3, bronze=0xb88956, honey=0xffcf79

export function whiteCrest(m:Model,x:number,depth:number,h:number) {
  const l=x-.165,r=x+.165,f=.172,b=-depth-.152
  const a:V3=[l,.084,f],c:V3=[r,.084,f],d:V3=[r,h+.134,b],e:V3=[l,h+.134,b]
  const p:V3=[l,-.198,f],q:V3=[r,-.198,f],u:V3=[r,-.198,b],v:V3=[l,-.198,b]
  m.quad(a,c,d,e,edge,Skin.render)
  m.quad(p,q,c,a,edge,Skin.render)
  m.quad(q,u,d,c,edge,Skin.render)
  m.quad(u,v,e,d,edge,Skin.render)
  m.quad(v,p,a,e,edge,Skin.render)
  m.quad(p,v,u,q,pier)
}

/** Turn down the eaves on the three front-facing roofs. White, square-
 * section upstands at the ends of the main run project past the hips. */
export function lodgeEave(m:Model,w:number,d:number,depth:number,h:number) {
  m.box(0,-.446,0,w,.265,d,edge,Skin.render,.87)
  m.box(0,-.326,0,w+.081,.139,d+.081,pier)
  m.box(0,-.232,0,w-2*depth,h+.238,d-2*depth,0x9d7965,Skin.sheet)
  facade(m,w,d,(width,i)=>{
    tileApron(m,width,depth,h,tiles,edge,depth,depth)
    m.detail(()=>{
      line(Math.round(width/.153),width-.13,x=>m.wall(x,-.435,.015,.027,.321,0xb4ab96))
      line(Math.round(width/1.778),width-2.3,x=>m.box(x,-.552,-.62,.157,.173,1.251,pier))
    })
    if(i%2)return
    for(const s of sides){
      const u=s*(width/2-depth)
      m.box(u,-.446,-depth/2,.331,.432,depth+.39,edge,Skin.render)
      whiteCrest(m,u,depth,h)
    }
  })
}

// Raised panels on the paired posts. Each medallion stands on its own
// above the much longer scroll, with a narrow shadow between the two.
function postRelief(m:Model){
  const ornament=(y:number,w:number,h:number,z:number,color:number)=>{
    const q=.067
    const loop:V3[]=[[-w+q,y,z],[w-q,y,z],[w,y+q,z],[w,y+h-q,z],[w-q,y+h,z],[-w+q,y+h,z],[-w,y+h-q,z],[-w,y+q,z]]
    for(let i=0;i<loop.length;i++)m.tri([0,y+h/2,z],loop[i],loop[(i+1)%loop.length],color,Skin.granite)
  }
  const rim=0x92633d
  for(const [y,h] of [[2.051,1.891],[4.033,.521]]){
    ornament(y,.221,h,.013,rim)
    ornament(y+.023,.208,h-.046,.02,0xe5ad74)
    ornament(y+.042,.194,h-.092,.026,0xefc189)
  }
  const flower=(y:number,r:number)=>{
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=a+Math.PI/8
      m.tri([0,y,.046],[r*Math.cos(a),y+r*Math.sin(a),.031],
        [r*Math.cos(b),y+r*Math.sin(b),.031],0xb97036)
    }
    for(let j=0;j<8;j++){
      const a=Math.PI*.25*j,p=Math.sin(a)*r,q=Math.cos(a)*r
      m.tri([p*.918,y+q*.918,.052],[p*.244-q*.206,y+q*.244+p*.206,.049],[p*.244+q*.206,y+q*.244-p*.206,.049],honey)
    }
    m.ellipsoid(0,y,.049,r*.247,r*.247,.017,0xf4ae4a,6,3)
  }
  flower(4.292,.186)
  flower(2.974,.164)
  for(const s of sides){
    for(let j=0;j<5;j++){
      const a=s*(j%2?-.044:.044),y=2.974+s*(.179+.128*j)
      m.beam([a,y,.034],[-a,y+s*.123,.035],.014,0xd9a26b,4,.011)
      m.tri([a,y,.034],[a+s*.056,y+s*.016,.039],[a*2.7,y+s*.123,.04],0xd69e5d)
    }
  }
}

function decoratedPost(m:Model) {
  m.box(0,topStep,0,.766,1.002,.76,charcoal,Skin.granite)
  m.box(0,1.891,0,.673,2.771,.682,sand,Skin.granite)
  m.box(0,4.642,0,.745,.105,.763,0xf0dbb7,Skin.granite)
  m.box(0,4.735,0,.863,.098,.887,bronze,Skin.granite)
  m.detail(()=>m.at(0,0,.341,0,()=>postRelief(m)))
}

function sideRamp(m:Model,s:number) {
  const back=25.943,front=porch
  const top=topStep,foot=paving
  const a:V3=[s*rampTop,top,back],b:V3=[s*rampTop,top,front]
  const c:V3=[s*rampFoot,foot,front],d:V3=[s*rampFoot,foot,back]
  const w=rampFoot-rampTop,h=front-back
  if(s===1)m.quad(a,b,c,d,0xae8e77,Skin.granite,h,w)
  else m.quad(b,a,d,c,0xae8e77,Skin.granite,h,w)
  for(const v of [front,back]){
    m.quad([s*rampTop,.035,v],[s*rampFoot,.035,v],[s*rampFoot,foot,v],[s*rampTop,top,v],charcoal,Skin.granite,w,top)
  }
  for(const y of [.26,.543,.886])m.beam([a[0],top+y,back],[d[0],foot+y,back],.034,0x92918a,5)
  for(let j=0;j<=5;j++){
    const t=j/5
    m.box(s*(rampTop+w*t),top*(1-t)+foot*t,back,.064,.901,.084,0x858480,Skin.metal)
  }
}

function entrance(m:Model) {
  m.at(axis,0,0,0,()=>{
    // Straight approach has five dark treads. Vehicles can pass across
    // the raised landing via the pair of long lateral slopes.
    m.box(0,.041,(porch+23.117)/2,rampTop*2,topStep-.041,porch-23.117,charcoal,Skin.granite)
    for(let j=0;j<steps;j++){
      const y=paving+(topStep-paving)*(j+1)/steps
      m.box(0,.057,toe-(j+.5)*run,outerWidth,y-.057,run+.002,0x594749,Skin.granite,.76)
      m.slab(0,y+.004,toe-j*run-.04,outerWidth-.006,.054,0x957c73)
    }
    for(const s of sides){
      sideRamp(m,s)
      const x=s*lionX
      m.box(x,.06,lionZ,1.694,topStep-.06,1.537,charcoal,Skin.granite)
      m.at(x,topStep,lionZ,0,()=>stoneLion(m,s,.828,0xc2baa6,0x73675d,0xe5dfcd,true))
      for(const v of postRows)for(const u of posts)m.at(s*u,0,v,0,()=>decoratedPost(m))
      m.box(s*8.381,.08,32.878,7.721,.289,1.412,0x9f8678,Skin.granite)
      m.box(s*8.381,.354,32.878,7.48,.171,1.21,0x788139,Skin.foliage)
      m.detail(()=>{
        for(let i=0;i<32;i++){
          m.ellipsoid(s*(4.742+.234*i),.54+.048*Math.cos(i*5),32.883+.294*Math.sin(i*3.62),
            .223,.167,.267,i%3?0xb63a38:0xdb4d61,5,3,false,Skin.foliage)
        }
      })
    }
    m.box(0,4.799,28.34,10.074,.739,7.433,0x8d795c,Skin.render,.83)
    m.box(0,4.841,28.349,10.186,.08,7.546,sand,Skin.render)
    m.at(0,5.182,32.063,0,()=>lodgeFascia(m))
    m.box(0,5.469,28.324,10.973,.376,8.026,0xbeb095,Skin.render)
    m.at(0,6.178,28.49,0,()=>lodgeEave(m,11.709,8.223,1.391,1.466))
    m.detail(()=>{
      for(const x of [-2.613,-.873,.873,2.613])for(const z of [27.357,29.102,30.847]){
        m.box(x,4.753,z,1.672,.062,1.691,0xcab896,Skin.render)
        m.box(x,4.733,z,1.511,.027,1.516,0xddc8a7,Skin.render)
      }
    })
    // Three smaller stone steps between the vehicle deck and the doors.
    const {front,n,h,run:tread,width}=doorSteps
    for(let j=0;j<n;j++){
      const y=topStep+h*(j+1)
      m.box(0,topStep-.01,front-(j+.5)*tread,width,y-topStep+.01,tread+.001,charcoal,Skin.granite)
      m.slab(0,y+.003,front-j*tread-.028,width,.047,0x897670)
    }
    const sill=topStep+n*h
    m.box(0,topStep-.013,24.489,width,n*h+.013,.396,charcoal,Skin.granite)
    m.box(0,topStep,23.831,6.38,3.871,1.147,0x382822,Skin.granite)
    m.wall(0,sill,24.409,4.639,2.998,0x17272a,Skin.glass,6,2,.564)
    m.wall(0,4.356,24.412,4.772,.462,0x292423)
    m.box(0,4.699,24.913,6.552,.183,3.358,0x504541,Skin.granite)
    m.box(0,4.686,26.416,6.558,.102,.175,0x775e48)
    for(let j=-3;j<=3;j++)m.box(j*.779,sill,24.447,.061,2.998,.067,0x563a2d)
    m.box(0,3.606,24.451,4.678,.073,.075,bronze)
    m.detail(()=>{
      for(const s of sides){
        m.box(s*2.742,.914,24.428,.831,3.948,.474,0xd3b688,Skin.granite)
        m.box(s*.105,2.157,24.573,.036,.705,.049,bronze)
      }
    })
  })
}

export function entranceCourt(m:Model){
  m.polygon(parking,paving,0xc7b9a6,Skin.paving)
  entrance(m)
  // Tan tablet on the wine-red boundary wall facing Huanshan North Road.
  roadsideTablet(m)
  m.box(36.721,paving,46.928,1.108,1.784,.666,0x7e4844,Skin.granite)
  m.at(21.43,paving,44.642,-.149,()=>{
    m.box(0,0,0,29.871,.258,1.134,0x94867a,Skin.granite)
    m.box(0,.251,0,29.6,.386,1.064,0x575f35,Skin.foliage)
    line(28,28.668,(u,i)=>m.ellipsoid(u,.651,Math.sin(i*3.54)*.1,.783,.345,.608,i%3?0x7a7942:0x85763f,7,4,false,Skin.foliage))
  })
}
