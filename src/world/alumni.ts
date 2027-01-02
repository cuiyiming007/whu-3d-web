import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { alumni, alumniEntry, alumniBed, alumniHalf as half,
  alumniRear as back, alumniCorner as corner, alumniSide as end } from './heritageSites.ts'
import type { V2, V3 } from './math.ts'

const brick=0x797168,plinth=0x78746e,frame=0x303331,glass=0x37484d
const trim=0xede5d9,reveal=0xb4ad9d,marble=0xd8cdbc
const {width,rise,edge,run,steps,level}=alumniEntry
const base=1.531,upper=5.954,eave=9.467,depth=8.13,deck=5.109

// Deep grey jambs, a separate transom, and two tall narrow lights per sash.
function windowBay(m:Model,x:number,y:number,w=1.248,open=false){
  const h=2.616
  m.wall(x,y,.013,w+.094,h+.075,0x363536)
  m.wall(x,y+.081,.031,w-.072,h-.145,glass,Skin.glass,2,4,.74)
  m.detail(()=>{
    for(const s of sides)m.box(x+s*w/2,y,.041,.068,h,.105,frame)
    for(const v of [0,1.743,2.143,h-.048])m.box(x,y+v,.064,w,.053,.086,frame)
    m.wall(x,y,.066,.045,1.759,frame)
    for(const t of [.786,1.384])m.wall(x,y+t,.069,w,.042,frame)
    if(open)m.at(x+w/2,y,.116,.54,()=>{
      m.wall(-w/4,0,.039,w/2,1.733,glass,Skin.glass,1,3)
      for(const v of [0,.793,1.344,1.749])m.box(-w/4,v,.07,w/2+.038,.035,.057,frame)
      m.box(-w/2,0,.066,.047,1.768,.062,frame)
    })
  })
}

function redTablet(m:Model){
  // Raised, irregular seal. The two columns of the inscription read from
  // right to left and their baselines are deliberately staggered.
  const outline:V2[]=[[-.67,.555],[-.606,.701],[-.307,.868],[.198,1.034],[.396,.972],
    [.534,.832],[.591,.413],[.517,.277],[.684,.048],[.732,-.142],[.633,-.362],
    [.49,-.495],[.184,-.981],[-.063,-1.038],[-.407,-1.017],[-.658,-.793],[-.747,-.514]]
  const point=([x,y]:V2,z:number):V3=>[x,y,z]
  const red=0x912537
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length]
    m.tri([0,0,.124],point(b,.124),point(a,.124),red,Skin.render)
    m.quad(point(a,0),point(b,0),point(b,.124),point(a,.124),0x612430)
  }
  for(const [x,y,s] of [[.204,.541,0],[.268,-.025,1],[-.266,.001,2],[-.237,-.608,3]]){
    name(m,x,y,.141,.544,s)
  }
}

// White cursive strokes on the red tablet, repeated on the four dark
// plaques above the side entrance. Both renderers share these outlines.
const strokes=[
  ['M11 42Q24 41 44 28M26 8Q34 13 30 32L24 85M31 37L9 69M29 48L40 56M60 11L68 18M45 35L82 23M55 36L41 54M72 34L86 45M49 57Q65 73 90 78M78 47Q68 70 39 82',
    'M25 9Q35 12 30 20M11 44L20 41M56 39L46 49M72 52L62 66M78 76L89 79'],
  ['M12 45Q32 43 77 24M52 9Q43 59 9 84M42 47L70 42Q56 71 23 84M38 57Q74 77 90 75',
    'M48 11L49 18M15 44L28 41M38 49L60 43M77 75L87 76'],
  ['M46 13L55 22M16 42L69 31Q71 35 21 65L11 77M17 69C38 62 64 85 94 65',
    'M44 12L53 19M18 42L37 39M69 33L55 44M13 74L24 67M65 73L85 69'],
  ['M47 7L55 15M17 24L12 40M18 29L85 19L75 32M32 40L67 34M51 39L22 59M42 48Q59 63 44 87L31 81M43 58L13 78M70 46L54 61M57 62L87 72',
    'M22 27L43 24M43 49Q55 65 44 85M55 62L81 71'],
]
function name(m:Model,x:number,y:number,z:number,w:number,i:number){
  m.label(x,y,z,w,w*1.035,'校友之家'[i],'#fff5e7','transparent',undefined,ctx=>{
    ctx.scale(ctx.canvas.width/100,ctx.canvas.height/100)
    ctx.lineJoin=ctx.lineCap='round'
    ctx.strokeStyle='#fff5e7'
    strokes[i].forEach((d,j)=>{
      ctx.lineWidth=j===0?6.8:9.2
      ctx.stroke(new Path2D(d))
    })
  })
}

function portico(m:Model){
  const top=level+rise,wall=4.18
  m.box(0,level-.08,(edge-run)/2,2.854,rise+.08,edge-run,marble,Skin.granite)
  for(let i=0;i<steps;i++){
    const h=(i+1)*rise/steps,v=edge-(i+.5)*run/steps
    m.box(0,level-.071,v,width,h+.071,run/steps,marble,Skin.granite,.78,true)
    m.box(0,level+h-.048,v,width+.024,.048,run/steps+.054,trim,Skin.granite)
  }
  m.wall(0,top,.02,2.92,3.479,0x352b27)
  for(const s of sides){
    const x=s*1.589,pot=s*2.192
    m.box(s*.643,top,.077,1.224,3.011,.098,0x4e2c24,Skin.decking)
    m.wall(s*.643,top+.638,.139,.952,2.238,glass,Skin.glass,2,4)
    m.box(pot,level,1.18,2.281,.839,2.132,marble,Skin.granite,.89)
    m.box(x,.853,1.675,.634,wall-.844,.615,trim,Skin.granite)
    m.box(x,.899,.571,.596,.074,1.153,trim)
    m.box(s*2.491,.931,1.15,1.394,.044,1.814,0x5b483a)
    m.box(s*2.491,.937,1.153,1.177,.831,1.622,0x4c662d,Skin.foliage)
    m.detail(()=>{
      for(const t of [1.53,2.291,3.009])m.wall(s*t,level,2.254,.022,.836,0x766852)
      for(const t of [1.551,2.251,2.964,3.618])m.box(x,t,1.675,.641,.018,.621,reveal)
      line(2,.581,a=>line(4,1.321,(b,i)=>{
        m.ellipsoid(s*2.508+a,.941,1.151+b,.447,.849+.027*i,.414,
          i%2===0?0x587337:0x476033,7,4,true,Skin.foliage)
      }))
      m.box(s*.142,1.613,.194,.036,.569,.052,0xab9465)
    })
  }
  m.wall(0,3.777,.04,2.841,.338,glass,Skin.glass,5,1)
  m.box(0,wall,1.042,4.356,.282,2.124,trim,Skin.granite)
  m.box(0,wall+.282,1.053,4.423,.078,2.171,reveal)
  m.box(0,wall+.365,1.035,4.383,.205,2.136,marble,Skin.granite)
  const foot=wall+.555
  const v=2.125
  m.tri([-2.18,foot,v],[2.18,foot,v],[0,foot+.693,v],trim,Skin.granite)
  for(const s of sides){
    const p:V3=[s*2.234,foot+.114,v+.077],q:V3=[0,foot+.838,v+.077]
    m.beam(p,q,.095,trim,5)
    m.quad([0,q[1],v],[s*2.199,p[1],v],[s*2.199,p[1],0],[0,q[1],0],trim,Skin.granite)
    m.quad([0,q[1],v],[0,foot+.666,v],[s*2.19,foot,v],[s*2.19,p[1],v],marble)
  }
  m.detail(()=>{
    for(let i=-2;i<=2;i++)m.wall(i*.785,wall+.006,v+.057,.018,1.344-Math.abs(i)*.242,reveal)
    m.box(0,wall-.051,1.263,.54,.056,.433,reveal)
    m.box(0,wall-.073,1.263,.436,.029,.356,trim)
  })
}

function frontRange(m:Model){
  m.box(0,-4.46,-end/2,2*half,deck+4.46,end,brick,Skin.brick,.74)
  m.box(0,-4.48,-end/2,2*half+.077,base+4.48,end+.084,plinth,Skin.render)
  m.wall(0,base,.005,2*half,3.083,0x6d645b,Skin.brick)
  m.box(0,base-.045,-end/2,2*half+.218,.079,end+.224,trim,Skin.granite)
  m.box(0,deck,-depth/2,2*half,eave-deck,depth,brick,Skin.brick)
  m.box(0,eave,-depth/2,2*half+.986,.303,depth+1.021,trim,Skin.render)
  m.box(0,eave+.301,-depth/2,2*half+1.043,.059,depth+1.058,0xb9b4a7)
  m.box(0,eave+.36,-depth/2,2*half+.525,.084,depth+.601,0x8b8a82,Skin.membrane)
  line(4,6.038,(x,i)=>{
    windowBay(m,x,upper,1.248,i!==1)
    if(!i)windowBay(m,x-.317,base,1.427)
  })
  m.box(0,upper-.095,.082,8.028,.084,.25,trim)
  portico(m)
  m.at(6.017,5.618,0,0,()=>redTablet(m))
  m.at(half,0,0,Math.PI/2,()=>{
    for(const x of [2.13,4.102,6.074]){
      windowBay(m,x,upper,1.217,x<3)
      windowBay(m,x,base,1.217,true)
    }
    m.box(4.104,upper-.106,.052,5.683,.1,.214,trim)
    m.detail(()=>{
      for(const x of [.912,7.567]){
        m.box(x,base+.195,.241,.941,.634,.481,0xc9c0b1)
        m.wall(x,base+.23,.487,.878,.563,0xccc8bc,Skin.compressor)
        m.beam([x-.407,base+.131,.124],[x-.662,base+1.682,.074],.025,reveal,5)
        for(const s of sides)m.box(x+s*.378,base+.119,.234,.049,.073,.48,reveal)
      }
    })
    gallery(m)
  })
  m.at(-half,0,-end/2,-Math.PI/2,()=>line(6,end-3.018,x=>{
    windowBay(m,x,upper)
    windowBay(m,x,base)
  }))
  for(const s of sides){
    const u=s*(half-.126)
    m.column(u,-.329,.103,.068,9.828,trim,8)
    m.detail(()=>line(6,8.373,y=>m.column(u,4.775+y,.103,.084,.088,marble,8)))
  }
}

// Facing the lane, x now measures distance from the corner along the wall.
// A projecting slab on brick piers turns into a recessed open loggia.
function gallery(m:Model){
  const x=(depth+end)/2,w=end-depth
  for(const t of [9.289,11.858,14.427])windowBay(m,t,base,1.147,true)
  for(const u of [depth+.145,10.659,13.16,end-.325]){
    m.box(u,-2.411,.101,.32,deck+2.221,.416,brick,Skin.brick,.82)
  }
  m.box(x,deck-.196,.201,w+.29,.204,.65,marble,Skin.render)
  m.box(x,deck,.108,w+.006,.494,.269,0x655f58,Skin.brick)
  m.box(x,deck+.479,.122,w+.071,.054,.289,0x383c3b)
  rail(m,x,deck+.521,.133,w,0x464a48,4)
  m.at(end,deck+.52,-.526,Math.PI/2,()=>rail(m,0,0,0,1.373,0x474942,1))

  const reveal=half-back
  m.box(x+.36,deck,-half-reveal*.5,w+.72,3.283,2*half-reveal,brick,Skin.brick)
  m.box(x+.398,8.387,-half-reveal*.5+.074,w+1.014,.366,2*half-reveal+.294,trim,Skin.render)
  m.box(x+.377,8.748,-half-reveal*.5+.039,w+.917,.066,2*half-reveal+.209,0x878481,Skin.membrane)
  m.box(9.727,deck,-reveal+.044,1.883,2.787,.096,frame)
  m.wall(9.727,deck+.122,-reveal+.102,1.694,2.553,glass,Skin.glass,2,3)
  m.box(13.93,deck,-reveal+.057,5.581,2.896,.142,frame)
  m.wall(13.93,deck+.114,-reveal+.134,5.509,2.731,0x3e5a64,Skin.glass,5,1)
  const z=-reveal+.759,b=8.064,d=8.644,l=depth-.042,r=l+7.8
  m.quad([l,b,z],[r,b,z],[r,d,-reveal],[l,d,-reveal],0x1b4a49)
  m.wall((l+r)/2,b-.217,z,r-l,.219,0x153f3c)
  m.detail(()=>{
    line(6,5.486,a=>m.box(a+13.93,deck,-reveal+.173,.057,2.85,.062,frame))
    line(32,7.736,t=>{
      const u=t+(l+r)/2
      m.wall(u,b-.207,z+.006,.042,.212,trim)
      m.quad([u-.021,b,z+.006],[u+.021,b,z+.006],[u+.021,d+.006,-reveal],[u-.021,d+.006,-reveal],trim)
    })
  })
}

function rail(m:Model,x:number,y:number,z:number,w:number,color:number,n:number){
  m.box(x,y+.664,z,w,.064,.081,color)
  m.detail(()=>{
    const p=w/n
    line(n+1,w,t=>m.box(x+t,y,z,.044,.685,.064,color))
    line(n,w-p,t=>{
      for(const s of sides){
        for(let j=-1;j<=3;j++){
          const a=j*p*.135,b=a+p*.244
          const u=Math.max(0,a),v=Math.min(p/2,b)
          const bar=(r:number):V3=>[x+t+s*r,y+.673*(r-a)/(b-a),z]
          m.beam(bar(u),bar(v),.019,color,5)
        }
      }
    })
  })
}

function flag(m:Model,x:number,h:number){
  m.column(x,deck,-.34,.033,h+.497,trim,6)
  const top=deck+.468+h
  const p=(i:number,t:number):V3=>[x-i*.173-t*.19,top-.072*i-t*1.393,-.34+.095*Math.sin(1.4*i+t*.97)]
  for(let i=0;i<4;i++){
    m.quad(p(i,1),p(i,0),p(i+1,0),p(i+1,1),i%2===0?0xd43435:0xba2233)
  }
}

function rearRange(m:Model){
  // The floor below emerges as the hillside falls. The sunroom stays
  // behind the line of the white railing and the two-storey centre bay.
  const mid=(end+corner)/2,w=corner-end
  m.box((back-half)/2,-5.324,-mid,back+half,10.433,w,brick,Skin.brick,.74)
  m.at(back,0,-mid,Math.PI/2,()=>{
    m.box(0,-4.486,.012,w,1.797,.112,plinth,Skin.render)
    m.box(0,4.129,.169,w+.259,1.618,.442,0x777468,Skin.render)
    m.box(0,5.744,.079,w+.291,.085,.643,trim)
    rail(m,0,5.82,.196,w,trim,4)
    line(5,w-1.066,u=>m.box(u,-4.474,.085,.302,8.621,.411,0x645e54,Skin.brick))
    line(4,w-3.133,(u,i)=>{
      u+=.338
      m.box(u,4.373,.401,.863,1.042,.074,0x422731)
      name(m,u,4.88,.461,.823,i)
      m.wall(u-.324,.217,.039,1.28,3.921,glass,Skin.glass,1,2)
      m.wall(u-.324,-2.133,.042,1.28,2.114,glass,Skin.glass,1,1)
    })
    for(const s of [-1,0,1])flag(m,s*1.556,s===0?3.19:2.864)
  })
  const d=33.8-corner,x=-1.6
  m.box(x,-9.188,-corner-d/2,13.56,14.297,d,brick,Skin.brick,.76)
  m.box(x,-9.214,-corner-d/2,13.699,5.735,d+.084,plinth,Skin.render)
  m.box(x,4.864,-corner-d/2,14.146,.347,d+.356,trim,Skin.render)
  m.box((back-half)/2,deck,-mid,back+half+.29,.141,w+.168,0x9e9789,Skin.membrane)
  m.box(x,5.209,-corner-d/2,13.874,.06,d+.133,0x857f72,Skin.membrane)
  m.at(x,0,-24.463,0,()=>{
    m.box(0,deck,-.14,10.648,3.111,15.473,glass,Skin.curtain)
    m.box(0,8.22,-.14,10.973,.192,15.671,trim)
    m.box(0,8.415,-.14,10.662,.092,15.334,0x739091,Skin.sheet)
    for(const side of [-1,1,2]){
      const lateral=side!==2
      m.at(lateral?side*5.353:0,0,lateral?0:-7.901,side*Math.PI/2,()=>{
        m.detail(()=>line(lateral?11:8,lateral?15.295:10.611,t=>{
          m.box(t-(lateral?side*.132:0),deck,0,.07,3.126,.069,frame)
        }))
      })
    }
  })
  const bays=(n:number,width:number,low=true)=>line(n,width,t=>{
    windowBay(m,t,base,1.418)
    if(low)windowBay(m,t,-2.857,1.418)
  })
  m.at(-half,0,-(end+33.8)/2,-Math.PI/2,()=>bays(6,14.172,false))
  m.at(5.18,0,-corner-d/2,Math.PI/2,()=>bays(4,d-2.72))
  m.at(x,0,-33.8,Math.PI,()=>bays(5,10.544))
}

function planter(m:Model){
  // The wall has a level cornice. The shrubs stay at window-sill
  // height even when the road has dropped by a metre at the far end.
  const [a,b,c,d]=alumniBed
  const at=([u,v]:V2,y:number):V3=>[u,y,v]
  const stone=0xbcb092,p=.417
  for(const [u,v] of [[a,b],[b,c],[c,d]]){
    m.quad(at(u,-2.786),at(v,-2.786),at(v,p),at(u,p),stone,Skin.ashlar)
    m.beam(at(u,p),at(v,p),.074,marble,6)
  }
  m.quad(at(a,p),at(b,p),at(c,p),at(d,p),0x6c5644)
  line(26,16.012,(t,i)=>{
    const z=t-9.048,x=9.279+.046*z,w=.868+.026*z
    const green=i%2===0?0x516f31:0x5f7d37
    m.ellipsoid(x,p,z,w,.471+.029*(i%3),.613,green,7,4,true,Skin.foliage)
    m.detail(()=>{
      for(const s of sides)m.ellipsoid(x+s*w*.379,p+.217,z+.149*s,w*.58,.368,.378,green,6,3,true,Skin.foliage)
    })
  })
}

export function alumniHouse(m:Model) {
  m.at(alumni.x,alumni.base,alumni.z,alumni.yaw,()=>{
    m.box(0,-.202,2.874,18.92,level+.202,5.84,0xb8aa95,Skin.paving)
    frontRange(m)
    rearRange(m)
    planter(m)
  })
}
