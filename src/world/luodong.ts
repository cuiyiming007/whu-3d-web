import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'

type Edge=Block['edges'][number]
type Head=(x:number,z:number,w:number,d:number,h:number,tone?:number)=>void

/** 珞东路, 九区. The uphill rows have individual projections on the rear
 * wall. Keep the narrow open cuts on the street side clear, even where
 * the neighbours have a continuous flat roof. Coordinates along ridge. */
export function luodongRoof(m:Model,b:Block,head:Head,wall:number){
  const {id}=b
  const felt=(x:number,z:number,w:number,d:number,col:number)=>
    m.platform(x,.067,z,w,.064,d,col,Skin.render,col,Skin.membrane)
  const sheet=(x:number,z:number,w:number,d:number,col:number)=>
    m.platform(x,.067,z,w,.564,d,wall,Skin.render,col,Skin.sheet)
  const vents=(xs:number[],z:number)=>{
    for(const x of xs){
      head(x,z,2.985,2.641,1.341)
      m.box(x-.574,1.387,z-.677,.758,.668,.745,0xafaa9a,Skin.louver)
    }
  }
  switch(id){
    case '1478705994': case '1478705993': case '103745615': // 1–3
      for(const x of [-7.862,7.598]){
        head(x,-3.431,3.542,3.893,1.574)
        m.box(x,.069,1.095,.168,.261,8.716,0xc0b6a4,Skin.render)
      }
      if(id==='103745615')sheet(11.911,1.804,7.231,7.079,0xc4c7be)
      else felt(id==='1478705994'?-9.417:10.783,1.962,8.927,6.873,0x817967)
      break
    case '103745619': // 4, pale replacement deck
      for(const x of [-10.942,-2.433,6.616,12.119])
        head(x,-3.719,3.615,2.044,.824,0xafa58d)
      m.box(.421,.074,-1.85,29.729,.188,.229,0xb5af9a)
      break
    case '103745629': // 5
      sheet(12.432,-1.733,6.692,6.449,0x7b9fc4)
      felt(6.086,-.352,5.612,9.18,0x655f58)
      vents([-8.21,5.186],-3.45)
      break
    case '103745613': // 6
      sheet(12.387,-.02,21.236,13.211,0x526c9d)
      head(-11.08,-4.549,3.427,3.917,1.452)
      m.box(15.148,.578,-.464,1.189,1.419,1.181,0xb8b5ac,Skin.louver)
      m.box(12.382,.628,1.095,21.316,.129,.167,0x92a3ac)
      break
    case '103745607': // 7
      for(const x of [-37.254,-12.371,12.214,37.915]){
        head(x,-3.757,4.031,3.475,1.587)
        m.box(x-.106,.069,-.597,20.475,.249,.184,0xa5978a,Skin.render)
      }
      felt(40.216,.177,13.516,10.196,0xbeb69e)
      break
    case '103745617': // 8
      for(const x of [-18.274,-.861,17.336])
        head(x,-5.934,4.032,3.992,1.584)
      head(-.913,-.375,3.561,3.61,.879,0x868277)
      break
    case '103745618': // 9
      vents([-23.959,-8.47,7.989,23.962],-5.174)
      felt(-21.182,.302,20.081,12.299,0xada48d)
      for(const x of [-15.94,0,15.842])m.box(x,.071,0,.214,.352,13.836,0xcdbaa1,Skin.render)
      break
    case '103745623': // 10
      for(const x of [-28.985,-9.762,9.701,29.427])
        head(x,-4.248,4.023,3.672,1.486)
      felt(7.239,0,8.772,12.062,0xc9bfa4)
      m.box(11.886,.061,.038,.374,.486,13.016,0xa28a74,Skin.render)
      break
    case '103745620': // 11
      sheet(-17.034,.046,12.186,10.645,0xd5c9b0)
      vents([-6.311,6.362,18.147],-3.544)
      break
    case '103745610': // 12
      for(const x of [-28.99,-8.742,9.869,29.615])
        head(x,-5.846,4.024,4.631,1.468)
      felt(-5.917,-3.274,13.611,4.556,0xc1b08e)
      sheet(-.736,1.164,12.438,10.392,0xc9b897)
      break
    case '103745621': // 13
      for(const x of [-32.72,32.056])
        head(x,-5.677,4.286,5.143,1.742)
      vents([-10.613,10.499],-1.956)
      felt(7.853,4.738,17.24,7.17,0x827869)
      break
    case '1478816035': // 14
      vents([-23.846,-7.934,7.22,24.143],-4.525)
      felt(-21.829,-.037,9.278,12.175,0x7f8577)
      felt(18.318,-2.625,4.592,5.994,0x69675b)
      break
    case '103745608': // 15
      for(const x of [-29.216,-9.963,9.662,29.917])
        head(x,-4.059,3.127,3.823,1.369)
      head(-.127,-.323,2.074,3.025,1.969,0xc3b6a6)
      felt(-33.728,.153,9.593,11.692,0x6f655f)
      m.box(-.191,.068,0,.309,.548,12.853,0x696961,Skin.render)
      break
    case '103745627': // 16
      felt(-13.183,-.221,8.448,7.327,0x67645e)
      felt(15.743,-.193,13.43,7.38,0xb0a490)
      vents([-13.757,.483,15.735],-2.552)
      break
    case '103745606': // 17
      felt(5.847,-.07,17.629,7.605,0x726b60)
      head(-4.868,-1.979,3.409,3.506,1.308)
      head(11.264,-1.762,3.214,3.157,1.404)
  }
}

// A pair of living rooms shares one projection. Some have a fine
// outer grille and a second, shallower screen on the side. The lighter
// rain hoods were fitted independently, not as a single floor band.
function enclosed(m:Model,b:Block,x:number,y:number,w:number,z:number,key:number){
  const h=b.pitch-.995
  const rose=key%3===0?0xd8bcad:0xdcc3b2
  const casing=key===4?0x76868e:key===2?0x897669:0xdfd7ca
  const pane=key%3===1?0x64757a:0x475861
  m.box(x,y-.181,z*.491,w,.949,z+.047,rose,Skin.ceramic)
  m.box(x,y+.719,z*.49,w,.117,z+.118,0xddd1bf)
  m.box(x,y+.81,z*.486,w-.118,h,z-.028,pane,Skin.panel)
  const top=y+.81+h,front=z+.033
  m.wall(x,y+.841,front,w-.153,h-.077,pane,Skin.glass,Math.max(3,Math.round(w/.833)),1)
  m.wall(x,y+.81,front+.02,w-.021,.063,casing)
  for(const k of [-1,1])m.box(x+k*(w*.5-.064),y+.791,z*.5,.131,h+.043,z+.106,casing)
  m.box(x,top-.04,z*.45,w+.041,.119,z+.268,0xc0b4a5)
  if(key<3){
    const guard=key===0?0x716f70:key===1?0x8f9796:0x7f7365
    m.box(x,y+.735,z+.144,w+.101,.103,.36,guard)
    const g=front+.241
    for(const k of [-1,1])m.box(x+k*(w*.5-.017),y+.815,z+.14,.057,h,.317,guard)
    const n=Math.ceil(w/.274)
    for(let i=1;i<n;i++)m.wall(x+w*(i/n-.5),y+.802,g,.031,h,guard)
    for(let i=1;i<=3;i++)m.wall(x,y+.798+h*i/4,g+.014,w,.046,guard)
  }
  if(key<3||key===5){
    const cap=key===2?0x619591:key===1?0x667783:0x7c746b
    m.box(x,top-.102,z+.218,w+.198,.086,.617,cap,Skin.sheet)
    m.wall(x,top-.128,z+.532,w+.215,.103,shade(cap,.83))
  }
}

function stack(m:Model,b:Block,e:Edge,x:number,cell:number,i:number){
  const {y,pitch:p,floors}=b
  const base=highestGround(b,e,x,cell*.475)
  const seed=Math.abs(Math.round(e.frame.x+e.frame.z)+17*i)
  const d=i%2?.848:1.077,post=cell*.418
  for(let j=1;j<floors;j++){
    const sill=y+j*p
    if(sill<base+.263)continue
    const key=(seed+3*j+Math.floor(j/2))%7
    const span=cell*(j===1?.608:key===5?.542:.566)
    enclosed(m,b,x,sill,span,d,key)
    // Smaller box outside the adjoining sill, behind the line of the
    // main balcony. Leave the end panel by the rainwater pipe clear.
    const u=x+post*(i%2?1:-1)
    if(cell>5.667){
      m.wall(u,sill+.904,.019,1.042,1.455,0xc5bead)
      m.wall(u,sill+.966,.045,.916,1.327,0x49555a,Skin.glass,2,1)
    }
    if(cell>5.67&&(key===1||key===3||key===4)){
      m.box(u,sill+.269,.182,.921,.62,.418,0xbfb5a9)
      m.wall(u,sill+.303,.408,.891,.576,0xddd3c0,Skin.compressor,1,1)
    }
    if(cell>5.667&&key<5){
      m.box(u,sill+.873,.255,1.163,.079,.563,0x777169)
      m.box(u,sill+2.338,.319,1.246,.083,.692,key%2?0x637d94:0x998571,Skin.sheet)
      for(const side of [-1,1])
        m.box(u+side*.526,sill+.934,.229,.057,1.376,.493,0x69645e)
      m.wall(u,sill+.946,.462,1.078,1.39,0x686769,Skin.grille,3,1)
    }
  }
  const rear=x-(i%2?1:-1)*cell*.336
  m.beam([rear,base-.471,.038],[rear,b.h,.038],.051,0xbbbbb4)
}

export function luodongWall(m:Model,b:Block,e:Edge,dir:number,wall:number){
  const {y,h,pitch:p,floors}=b,w=e.width
  const end=Math.abs(dir)<.138
  const leading=dir>.86&&w>6.397
  const count=Math.max(1,Math.round(w/(w>18&&w<24?8.891:7.821)))
  if(end||w<2.51)m.wall(0,y,0,w,h-y,wall,Skin.render)
  else windowBays(m,b,e,leading?count:Math.round(w/3.517),Skin.facade,wall)
  m.wall(0,h,0,w,.51,shade(wall,.852),Skin.render)
  m.detail(()=>{
    if(end&&w>8.373){
      for(let i=1;i<floors;i++)m.wall(0,y+i*p,.022,w,.032,shade(wall,.697))
      const u=w*.361
      m.box(u,b.low-.318,.043,.125,h-b.low+.636,.141,0xc7c4b9)
      m.box(0,h+.306,.179,w+.574,.206,.409,0xdbd0bf)
      return
    }
    if(!leading)return
    const cell=w/count
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*cell
      stack(m,b,e,x,cell,i)
      if(i%2||i+1===count)continue
      const u=x+cell/2,base=highestGround(b,e,u,1.105)+.034
      const rise=Math.min(2.889,y+p-.084-base)
      if(rise<2.254)continue
      const rail=0x34423d
      m.box(u,base-.646,.144,2.146,.693,.809,0x9a8b7e,Skin.granite)
      m.wall(u,base+.041,.054,1.958,rise-.084,rail)
      m.wall(u,base+.113,.079,1.784,rise-.293,0x394c49,Skin.metal)
      m.wall(u,base+.122,.091,.048,rise-.301,rail)
      m.wall(u,base+rise-.613,.104,1.743,.477,0x6f7f75,Skin.grille,4,1)
      for(const k of [-1,1])
        m.box(u+k*.962,base-.236,.086,.177,rise+.271,.229,0xb09a83)
      m.box(u,base+rise-.115,.522,2.733,.163,1.258,0xad9581,Skin.render)
    }
  })
}
