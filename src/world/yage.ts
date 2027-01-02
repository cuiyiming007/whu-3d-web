import { Model, Skin } from './mesh.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'
import { shade, type V2 } from './math.ts'
import { line, sides } from './details.ts'
import { yageLion } from './yageLion.ts'
import { centralWall, entry, sash } from './yageEntry.ts'
import { linkFront, reveal, wingFront } from './yageBays.ts'
import { agRoof } from './yageRoof.ts'
import { agDoor, agDrop, agFront, agRun, agTop, agCourt, agStairs,
  agTreads, agStairHalf, agLionX, agLionZ, agPiers, agLights, agSpan, agDepth, agFrontWing, agWing, agHalf, agEave, yage } from './heritageSites.ts'

const ash=0xbbb4a1,concrete=0xb8ac96,wall=0xded2bf,iron=0x434441,plinth=agCourt
const pale=0xe2d8c8

function cornice(m:Model,w:number,d:number,top:number){
  m.box(0,top-.823,0,w+.324,.162,d+.279,concrete,Skin.granite)
  m.box(0,top-.606,0,w+.632,.318,d+.618,0xc5bbaa,Skin.granite)
  m.box(0,top-.361,0,w+.841,.123,d+.801,pale,Skin.granite)
}

function joints(m:Model,x:number,z:number,w:number,top:number){
  m.detail(()=>{
    for(let y=2;y<top-.611;y+=1.553)m.wall(x,y,z+.011,w,.017,0xb1a594)
  })
}

// Main block. Recess the actual hallway between the two visible ground
// floor windows on each side. The stone finishes at the entrance steps.
function centre(m:Model){
  const half=agHalf,d=agFront+8.393,eave=agEave
  m.box(0,-.166,-1.803,2*half,eave-.165,d-3.606,wall,Skin.granite,.824,true)
  m.box(0,-.166,-1.793,2*half+.079,1.991,d-3.703,ash,Skin.washed)
  m.at(0,0,d/2,0,()=>centralWall(m,half,eave))
  for(const s of sides){
    const w=half-5.374
    m.box(s*(half-w/2),-.166,d/2,w,2.027,.128,ash,Skin.washed)
    joints(m,s*(half-w/2),d/2,w,eave)
    m.at(s*half,0,0,s*Math.PI/2,()=>{
      joints(m,0,0,d,eave)
      line(6,d-3.912,u=>sash(m,u,12.361,0,1.166,1.472))
    })
  }
  m.at(0,0,d/2,0,()=>entry(m))
  m.at(0,0,-d/2,Math.PI,()=>{
    line(8,15.572,(u,i)=>{
      for(const [y,h] of [[1.926,1.939],[5.439,2.191],[8.963,1.934],[12.14,1.421]])
        sash(m,u,y,0,1.344,h,i===4&&y>7?.661:0)
    })
    line(9,17.523,u=>m.box(u,1.766,.044,.338,12.265,.151,wall,Skin.granite))
    m.box(0,13.951,.182,17.852,.146,.526,pale)
  })
  cornice(m,half*2,d,eave)
  m.at(0,eave,0,0,()=>agRoof(m,20.923,21.776,true))
}

function chimney(m:Model,x:number,z:number,eave:number){
  m.box(x,eave-.825,z,1.181,3.766,1.308,pale,Skin.washed)
  m.box(x,eave+2.853,z,1.379,.151,1.497,ash)
  m.box(x,eave+2.996,z,1.029,.279,1.113,0x64615e)
  for(const s of sides)for(const t of sides)
    m.box(x+s*.513,eave+2.989,z+t*.569,.171,.285,.214,pale)
  m.box(x,eave+3.263,z,1.514,.142,1.697,0xd4ccbd)
}

// The links are flat slabs with short parapets. In the aerial view one
// sees five window bays, the rooftop flues and a dark inner upstand.
function link(m:Model,w:number,s:number){
  const d=16.194,eave=12.181
  m.box(0,-.132,0,w,eave-.296,d-2*reveal,wall,Skin.granite,.79,true)
  m.box(0,-.126,0,w+.019,1.938,d+.091,ash,Skin.washed)
  for(const t of sides)m.at(0,0,t*d/2,t>0?0:Math.PI,()=>{
    linkFront(m,w,t>0)
    m.box(0,11.414,.078,w,.13,.23,pale)
    m.box(0,eave-.394,.043,w,.313,.641,concrete)
    m.box(0,eave-.143,-.036,w,.462,.336,wall,Skin.washed)
    m.box(0,eave+.256,-.024,w,.116,.457,pale)
  })
  m.box(0,eave-.247,0,w-.022,.156,d-.1,0x777573,Skin.membrane)
  for(const t of sides)m.box(t*(w*.5-.159),eave-.159,0,.323,.467,d,ash)
  chimney(m,s*(w/2-.976),-5.719,eave)
  chimney(m,s*(w/2-.956),6.058,eave)
  if(s<0)chimney(m,-w*.5+1.118,4.761,eave)
}

function wing(m:Model,w:number,d:number,side:number){
  const eave=12.161
  m.box(0,-.163,0,w,eave-.146,d-2*reveal,wall,Skin.granite,.789,true)
  m.box(0,-.141,0,w+.146,1.856,d+.117,ash,Skin.washed)
  cornice(m,w,d,eave)
  for(const s of sides){
    m.at(0,0,s*d/2,s>0?0:Math.PI,()=>wingFront(m,w))
    m.at(s*w/2,0,0,s*Math.PI/2,()=>{
      const pitch=(d-4.101)/10
      line(11,10*pitch,(u,i)=>{
        if(Math.abs(u)<8.18&&s!==side)return
        for(const [y,h] of [[1.753,2.064],[5.28,2.077],[9.001,1.893]])
          sash(m,u,y,0,1.461,h,(i%4===1&&y>5)?.678:0)
      })
      for(const t of sides){
        m.box(t*(d/2-1.054),-.052,.063,2.284,2.211,.381,ash,Skin.washed)
        m.column(t*(d/2-.962),.267,.284,.076,11.767,iron,8)
      }
    })
  }
  m.at(0,eave,0,Math.PI/2,()=>agRoof(m,d+2.967,w+2.618))
}

function building(m:Model) {
  m.at(agDoor,plinth,1.049,0,()=>centre(m))
  for(const s of sides){
    const start=agDoor+s*agHalf,end=agDoor+s*(agSpan-agWing)
    m.at((start+end)/2,plinth,-.296,0,()=>link(m,Math.abs(start-end),s))
    m.at(agDoor+s*agSpan,plinth,agFrontWing-agDepth,0,()=>wing(m,2*agWing,2*agDepth,s))
  }
}

function lantern(m:Model){
  m.box(0,0,0,.671,.793,.671,ash,Skin.granite)
  m.column(0,.777,0,.245,2.942,concrete,8,.191)
  m.column(0,3.543,0,.273,.295,ash,8,.31)
  for(let i=0;i<5;i++){
    m.at(0,3.774,0,i*Math.PI/2,()=>{
      const x=i<4?.62:0,h=i<4?.419:.847
      m.beam([0,0,0],[x,h-.21,0],.083,concrete,5)
      m.column(x,h-.238,0,.143,.142,iron,8)
      m.ellipsoid(x,h+.046,0,.231,.233,.233,0xf4eed1,9,6)
    })
  }
}

function notice(m:Model){
  m.box(0,-.216,0,5.473,2.739,.641,0xc3b69f,Skin.washed)
  m.box(0,2.42,.011,5.762,.142,.968,0xb2a38f)
  m.box(0,2.541,.014,5.818,.064,1.017,0x594937)
  m.wall(0,.577,.336,4.939,1.551,0x655344)
  m.wall(0,.642,.358,4.821,1.431,0xdbd7c0)
  m.detail(()=>{
    m.wall(0,1.876,.371,4.622,.107,0x874f43)
    line(6,3.893,(x,i)=>{
      m.wall(x,.706,.371,.712,1.112,i<3?0xb1c3c6:0xa1aca1)
      m.wall(x,1.412,.381,.641,.317,i%2?0x7a9496:0x925e4b)
      line(5,.476,y=>m.wall(x,1.067+y,.382,.596,.041,0xe4dece))
    })
    for(const s of sides)m.box(s*.803,.653,.392,.032,1.429,.019,0x4b423a)
  })
}

function steps(m:Model,y:number,z:number,w:number,rise:number,run:number,n:number){
  const dz=run/n,dy=rise/n
  for(let i=0;i<n;i++){
    const h=y+rise*(i+1)/n
    const a=z-i*dz
    m.platform(agDoor,y-.187,a-dz/2,w,h-y+.187,dz+.002,i%2?0xaaa197:0xa99f93,Skin.washed,0xc2baab,Skin.granite,.759)
    m.box(agDoor,h-.027,a,w,.029,.052,0xd3cab6,Skin.granite)
    m.detail(()=>{
      for(const s of sides){
        const x=agDoor+s*w*(i%2?.242:.185)
        m.wall(x,h-dy,a+.004,.009,dy-.027,0x8f8373)
        m.slab(x,h+.004,a-dz*.5,.011,dz,0x958a7a)
      }
    })
  }
}
function plaza(m:Model){
  const z=(agTop-19)/2,d=agTop+19,y=plinth-agDrop
  m.box(0,-3,z,74.88,3.021,d,0x938672,Skin.rubble,.52,true)
  m.box(0,.017,z,74.89,.093,d,0xb4b782,Skin.lawn)
  const a=agStairs,b=agTop+agRun
  m.box(agDoor,0,(agFront+agTop)*.5,7.693,plinth-.015,agTop-agFront,0x935e4e)
  m.quad([agDoor-3.85,plinth,agTop],[agDoor+3.85,plinth,agTop],[agDoor+3.85,plinth,agFront],
    [agDoor-3.85,plinth,agFront],0x975f50,Skin.slip,6.791,10.042)
  m.box(agDoor,.113,(agFront+a.top)/2,a.half*2,a.rise+plinth-.113,a.top-agFront,concrete,Skin.granite)
  steps(m,plinth,a.top+a.run,2*a.half,a.rise,a.run,a.steps)
  steps(m,y,b,2*agStairHalf,agDrop,agRun,agTreads)
  for(const s of sides){
    m.at(agDoor+s*9.713,y,28.931,0,()=>notice(m))
    m.at(agDoor+s*3.718,plinth,19.011,0,()=>m.box(0,-.043,0,.144,.161,14.911,0xd2cbbd,Skin.granite))
    const x=agDoor+s*agLionX
    m.at(x,plinth,agLionZ,0,()=>yageLion(m,s))
    m.at(agDoor+agLights*s,y,b+.161,0,()=>lantern(m))
    m.box(agDoor+s*agLights,y-.374,b+.187,1.249,.379,1.179,ash,Skin.granite)
    for(const v of [13.167,19.37])m.at(agDoor+s*4.751,plinth,v,0,()=>{
      m.column(0,0,0,.059,2.868,iron,8)
      for(const u of [0,.259,-.259]){
        const h=u===0?3.411:3.079
        m.beam([0,2.53,0],[u,h-.144,0],.029,iron,7)
        m.column(u,h-.193,0,.063,.09,iron,8)
        m.ellipsoid(u,h,0,.141,.143,.141,0xf8e3a9,10,6)
      }
    })
    m.at(agDoor+agPiers*s,plinth,19.486,s*.726,()=>{
      m.box(0,0,0,.621,4.232,.132,0x562122,Skin.render)
      const names=s<0?'武汉大学工业科学研究院':'武汉大学集成电路学院'
      m.label(0,2.127,.081,.389,3.059,Array.from(names).join('\n'),'#faf4e6','transparent')
      m.detail(()=>{
        // Put a meridian on the rim of the two very shallow seals so
        // the front and back do not share a strip of grazing triangles.
        m.ellipsoid(0,3.906,.069,.195,.195,.01,0xe2dfc8,16,8)
        m.ellipsoid(0,3.906,.079,.152,.152,.01,0x296652,16,8)
        m.wall(0,3.941,.094,.204,.049,0xeae6d9)
        for(let k=-1;k<=1;k++)m.wall(k*.068,3.834,.096,.023,.107,0xeae6d9)
      })
    })
    const l=agDoor+agStairHalf*s,r=l+s*.499
    const a1=Math.min(l,r),a2=Math.max(l,r)
    m.quad([a1,y+.068,b],[a2,y+.068,b],[a2,plinth+.025,agTop],[a1,plinth+.025,agTop],ash,Skin.granite)
    for(const u of [a1,a2])m.quad([u,plinth+.025,agTop],[u,y-.157,agTop],[u,y-.157,b],
      [u,y+.068,b],0xa59785,Skin.washed)
    m.box((l+r)*.5,y-.138,b-.063,.497,.212,.135,ash,Skin.granite)
    for(let j=0;j<10;j++){
      const v=13.851+j*1.369,col=j%2?0x617e38:0x708b3f
      m.ellipsoid(agDoor+5.171*s,.413,v,1.463,.842,1.07,col,8,5,false,Skin.foliage)
      m.detail(()=>{
        m.ellipsoid(agDoor+4.494*s,.479,v-.455,.797,.692,.719,shade(col,1.149),7,4,false,Skin.foliage)
        for(let i=0;i<5;i++){
          const t=.493*i,a=Math.sin(t+j)
          m.ellipsoid(agDoor+(5.163-1.175*Math.cos(t))*s,.658+.608*Math.sin(t),v+a*.598,
            .337,.197,.359,shade(col,1.167+.097*a),6,4,false,Skin.foliage)
        }
      })
    }
    for(let j=0;j<11;j++)
      m.ellipsoid(agDoor+(7.686+j*2.63)*s,.492,25.746,1.76,.864,1.401,0x70843e,7,4,false,Skin.foliage)
  }
  m.box(agDoor,y-.249,(34.96+b)*.5,7.124,.249,34.96-b,0xb6afa3,Skin.paving)
}

export function yageHall(m:Model){
  m.at(yage.x,yage.base,yage.z,yage.yaw,()=>{
    plaza(m)
    building(m)
  })
}

// Across Songyuan Middle Road the OSM pedestrian polygons 1478807911–13
// form one paved axis. Two diagonal paths reach opposite ends of the road.
export function centurySquare(m:Model,relief:Relief){
  const paveLocal=(pts:V2[],dy=.084,col=0xbdb4a3)=>
    pave(m,relief,pts.map(p=>yage.world(...p)),dy,col,Skin.paving)
  // The centreline changes bearing at the middle joint. Clip each
  // straight section separately, including both narrow border strips.
  const strip=(a:V2,b:V2,c:V2,d:V2,e:V2,f:V2,h:number,col:number)=>{
    paveLocal([a,b,e,f],h,col)
    paveLocal([b,c,d,e],h,col)
  }
  strip([-4.39,43.71],[-4.794,95.26],[-5.341,129.93],[2.317,129.99],
    [2.927,95.267],[3.341,43.78],.092,0xcac1b2)
  for(const s of sides) {
    const x=s*3.838
    strip([x-1.021,43.81],[x-1.43,95.27],[x-1.97,129.93],
      [x-1.637,129.93],[x-1.192,95.27],[x-.714,43.81],.102,0x9f9688)
  }
  const path=(pts:V2[])=>{
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[u,v]=pts[i]
      const k=.943/Math.hypot(u-a,v-b),x=k*(v-b),z=k*(a-u)
      paveLocal([[a-x,b-z],[a+x,b+z],[u+x,v+z],[u-x,v-z]])
    }
  }
  path([[-45.3,58.5],[-32.9,68.6],[-20.4,77.1],[-8.5,84.8],[-4.52,84.8]])
  path([[2.9,85],[4.6,85],[10.4,77.8],[17.7,72.6],[25.4,67.8],[33.9,58.2],[40.8,47.7],[42.1,37.9]])
}
