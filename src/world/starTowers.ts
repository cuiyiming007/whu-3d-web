import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { roofRoom } from './estate.ts'

type Edge=Block['edges'][number]
const white=0xf1e7d8,cream=0xecc49a,grey=0x685f5b,sienna=0xaf654a

// Two inset balcony stacks stand between flush white fins. The taller
// centre has a crown, the side wings turn back behind it. Keep both
// rails and glazing on one UV grid even on the sloping side of the site.
function balconies(m:Model,b:Block,e:Edge,s:District,middle:boolean){
  const {width:w}=e,{y,h,floors,pitch}=b
  const r=w*(middle?.241:.223),wing=w/2-r
  windowBays(m,b,e,2,Skin.loggia,0x947765,0,.016,2*r)
  for(const side of [-1,1]){
    windowBays(m,b,e,1,Skin.academic,s.wall,(r+wing*.5)*side,.017,wing)
    m.box(r*side,y,.238,middle?.291:.194,h-y+.441,.543,white,Skin.panel)
    const vent=(r+.689)*side
    if(middle){
      m.wall(vent,y+.099,.212,.943,h-y-.118,grey,Skin.louver)
      m.box((r+1.236)*side,y,.149,.12,h-y+.441,.357,white,Skin.panel)
    }
    m.box(w*.471*side,y,.113,.108,h-y+.223,.276,white,Skin.panel)
  }
  m.box(0,y,.212,middle?.196:.126,h-y+.411,.496,white,Skin.panel)
  for(let j=1;j<=floors;j++){
    const line=y+j*pitch,beam=j===1||j===floors||j%3===(middle?0:1)
    if(beam)m.box(0,line-.219,.27,r*2+.334,.337,.663,white,Skin.panel)
    m.detail(()=>{
      if(!beam)m.wall(0,line-.148,.266,r*2,.217,grey,Skin.panel)
      m.wall(0,line-.09,.273,w,.107,white,Skin.panel)
      if(middle&&j>1)for(const t of [-1,1])m.wall((r+.689)*t,line-pitch+.175,.235,.789,1.047,0xbdb4a3,Skin.compressor,1,1)
    })
  }
  if(!middle)return
  const level=highestGround(b,e,0,2.66)+.043
  m.box(0,level-.806,.656,6.577,.914,1.412,0xb5a797,Skin.granite)
  m.wall(0,level+.076,.493,5.947,2.59,0x444547,Skin.curtain,5,1)
  m.box(0,y+pitch-.046,1.05,7.608,.246,2.167,white,Skin.panel)
  m.box(2.633,y+pitch-.611,.611,4.358,.593,.411,0x8a4640,Skin.panel)
}

function teeWall(m:Model,b:Block,e:Edge,s:District,c:number){
  const {width:w}=e,{frame:f,y,h,pitch,floors}=b
  if(c>.93)return balconies(m,b,e,s,w>12.223)
  if(c<-.95){
    // The back is mostly orange. A blank stair core is flanked by
    // two blue-grey sunrooms and narrower stacks of kitchen windows.
    for(const t of [-1,1]){
      windowBays(m,b,e,2,Skin.facade,s.wall,4.724*t,.016,4.418)
      windowBays(m,b,e,1,Skin.loggia,0xc6a078,9.306*t,.019,4.447)
      windowBays(m,b,e,2,Skin.academic,s.wall,14.337*t,.026,5.359)
      m.box(t*7.062,y,.229,.15,h-y+.162,.547,cream,Skin.panel)
      m.box(t*11.644,y,.228,.207,h-y+.195,.558,cream,Skin.panel)
      m.wall(t*5.984,y+.089,.14,.943,h-y-.304,0x857770,Skin.louver)
    }
  }else if(w>7){
    const sign=(e.frame.s*f.c-e.frame.c*f.s)*(f.c<0?-1:1)>0?1:-1
    windowBays(m,b,e,1,Skin.facade,s.wall,2.654*sign,.017,3.031)
    m.wall(-3.527*sign,y,.041,1.489,h-y,white,Skin.ceramic)
    m.detail(()=>{
      for(let j=3;j<floors;j+=3)m.wall(0,y+j*pitch,.064,w,.177,cream,Skin.slip)
    })
  }else windowBays(m,b,e,1,Skin.facade,s.wall,0,.019,3.172)
}

function slabWall(m:Model,b:Block,e:Edge,s:District){
  const {width:w}=e,{y,h,pitch,floors}=b
  if(w<20){
    for(const t of [-1,1])windowBays(m,b,e,2,Skin.facade,s.wall,5.635*t,.029,6.106)
    m.wall(0,y,.026,3.877,h-y,0xc8875e,Skin.slip)
    return
  }
  // The long slab has a continuous ochre frame. On each broad face a
  // single recess interrupts the grid of paired sunrooms near one end.
  const bay=w/11
  for(let k=0;k<11;k++){
    const u=bay*(k-5)
    const sun=k===0||k===2||k===3||k===5||k===6||k===10
    if(k===8)m.wall(u,y,.018,bay,h-y,0x7f4e3e,Skin.render)
    else if(k===7||k===9){
      windowBays(m,b,e,1,Skin.academic,s.wall,u-.45,.02,1.843)
      m.wall(u+bay*.298,y,.046,.971,h-y,0x827062,Skin.louver)
    }else windowBays(m,b,e,1,sun?Skin.loggia:Skin.facade,sun?0xb79061:s.wall,u,.02,bay)
    m.box(u-bay/2,y,.237,.181,h-y+.516,.532,k===8?cream:0xe4b578,Skin.panel)
  }
  for(let j=1;j<floors;j++){
    const line=y+j*pitch
    m.wall(0,line-.18,.253,w,.209,0xe5b77d,Skin.panel)
    if(j%3===0)m.box(bay*3,line-.254,.247,bay,.263,.634,cream,Skin.panel)
  }
  m.box(0,h-.08,.328,w+.211,.426,.729,cream,Skin.panel)
}

function lowWall(m:Model,b:Block,e:Edge,s:District,c:number){
  const {width:w}=e,{pitch,y,h}=b
  if(s.kind==='starOffice'){
    if(w>6)windowBays(m,b,e,Math.round(w/4.199),Skin.academic,s.wall,0,.021,w-.66)
    if(c<-.94){
      m.box(0,y+pitch-.238,.778,8.844,.313,1.73,0x815544,Skin.panel)
      const sill=highestGround(b,e,0,2.678)+.114
      m.box(0,sill-.592,.356,5.887,.637,.839,0x95897b,Skin.granite)
      m.wall(0,sill+.044,.146,5.223,y+3.115-sill,0x5d6b68,Skin.glass,5,2)
    }
    return
  }
  if(w<6.911||c>.364||c<-.04&&c>-.84)return
  const n=Math.ceil(w/5.266),bay=w/n
  const base=Math.max(y-.065,highestGround(b,e,0,w*.459)+.038)
  m.wall(0,base,.041,w-.377,y+pitch-.989-base,0x485961,Skin.curtain,n*4,1)
  m.wall(0,y+pitch+.469,.045,w-.382,pitch-1.276,0x6f8489,Skin.curtain,n*3,2)
  for(let k=0;k<n;k++){
    const u=(k+.5)*bay-w/2
    m.box(u,y+pitch-1.041,.179,bay-.221,.878,.413,[0x584848,0x685849,0x804b3a,0x415556][k%4],Skin.panel)
    m.box(u-bay/2,base-.423,.163,.238,h-base+.464,.393,0xd6c9ba,Skin.panel)
  }
  m.box(0,y+pitch-.203,.674,w+.176,.178,1.389,0x717b7b,Skin.metal)
  m.box(0,h-.179,.231,w+.321,.324,.582,0xd6cbba,Skin.panel)
}

export function starWall(m:Model,b:Block,e:Edge,s:District){
  const {width:w,frame:f}=e,{frame:a,low,y,h}=b
  const c=(f.c*a.c+f.s*a.s)*(a.c<0?-1:1)
  m.wall(0,low-1.47,0,w,y-low+1.47,0x988474,Skin.ashlar)
  m.wall(0,y,0,w,h+.51-y,s.wall,Skin.slip)
  if(s.kind==='tee')return teeWall(m,b,e,s,c)
  if(s.kind==='slab')return slabWall(m,b,e,s)
  lowWall(m,b,e,s,c)
}

export function starRoof(m:Model,s:District){
  const {wall,deck}=s
  const room=(x:number,z:number,w:number,d:number,h:number,cap=deck)=>roofRoom(m,x,z,w,d,h,wall,cap)
  if(s.kind==='tee'){
    room(-1.094,-3.019,7.344,7.622,3.763,0x9e9281)
    room(3.787,-4.219,1.949,3.941,1.923,0xa79d8e)
    // Free-standing screen and open cross beams above the central balcony.
    m.box(-.092,0,7.046,6.872,3.078,.334,sienna,Skin.louver)
    for(const x of [-3.481,-.097,3.309])m.box(x,0,7.089,.21,3.249,.551,white,Skin.panel)
    for(const z of [.813,2.305,3.842,5.378,6.973])m.box(-.083,2.972,z,7.073,.272,.29,white,Skin.render)
    for(const x of [-3.468,3.307])m.box(x,2.889,3.575,.218,.329,7.164,white,Skin.render)
    for(const x of [-14.827,13.342])room(x,.706,3.277,1.142,1.066,0xbeb4a6)
  }else if(s.kind==='slab'){
    room(-5.373,-3.829,13.869,8.771,4.181,0x9d907c)
    room(-8.42,-3.81,4.47,2.233,5.608)
    room(4.237,-6.269,3.581,2.528,1.284,0xcac7b7)
    for(const sign of [-1,1]){
      m.box(0,.052,sign*8.811,33.239,3.044,.249,sienna,Skin.louver)
      for(let i=-5;i<=5;i++)m.box(i*3.289,.048,sign*8.799,.183,3.173,.511,cream,Skin.render)
      m.box(0,3.066,sign*8.791,33.44,.195,.424,cream,Skin.render)
    }
    m.box(0,.072,.876,32.221,.528,.427,0xb2a997,Skin.render)
  }else if(s.kind==='starOffice'){
    room(11.876,-3.791,4.961,5.833,2.632,0x776e64)
    room(-17.477,-3.661,3.828,2.616,1.289,0x9e968b)
    room(-6.188,2.27,4.625,1.888,.943,0x638798)
  }else if(s.unit===1){
    room(-2.442,9.921,6.613,4.028,2.624)
    room(28.191,-9.619,8.322,3.713,2.152)
    room(-28.318,-6.777,3.487,2.05,1.229)
  }else{
    room(-13.771,6.337,6.23,4.549,2.127)
    room(3.061,-8.54,4.123,2.739,1.399)
  }
}
