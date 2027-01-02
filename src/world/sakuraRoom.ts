import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { universityPrint } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'
import { DORM } from './terrain.ts'
import { moulding, panel } from './stoneRelief.ts'
import { shade, type V2 } from './math.ts'

const stone=0xd4c8b4,cream=0xe1d6c1,edge=0xb5a28b,cut=0x887866
const frame=0x6c3034,red=0x843839,iron=0x592c29
const {towerWidth:w,towerDepth:d}=DORM
const sill=.922,head=2.728,lintel=3.406
const front=[-5.986,-3.714,-1.398,1.398,3.714,5.986],end=[-3.254,-1.993,1.993,3.254]

// A pair of pleated curtains, gathered at the sides rather than running
// across the opening. Old photographs show their folds through the glass.
function drapes(m:Model,x:number,width:number,open:boolean) {
  for(const s of sides){
    const point=(i:number,j:number):V2=>{
      const u=i/11,t=[0,.32,.635,1][j]
      const drawn=open?[.339,.262,.293,.386]:[.48,.409,.398,.471]
      const b=drawn[j]+.035*Math.sin(x*2.7+s*1.71+t*2.671)
      const fold=Math.sin(i*1.799+j*.333+x*.51)
      return [x+s*width*(.487-b*u),sill+.028+(head-sill-.065)*t+.013*fold]
    }
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const k=m.index()
      for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]]){
        const l=i+dx,t=j+dy,[u,v]=point(l,t)
        const a=l*1.799+t*.333+x*.51
        const tone=shade(0x918d8e,.786+.211*Math.cos(a)-.085*dy)
        m.vertex([u,v,-.126+.019*Math.sin(a)],[0,0,1],tone,Skin.glass,.5+(u-x)*.88/width,.05+.91*(v-sill)/(head-sill))
      }
      if(s<0){m.face(k,k+1,k+2);m.face(k,k+2,k+3)}
      else{m.face(k,k+2,k+1);m.face(k,k+3,k+2)}
    }
  }
}

// Three leaves per bay and four in the centre. The two opposing open
// casements are genuine clear apertures, even at the distant level.
function windowBay(m:Model,x:number,width:number,n:number,open:number) {
  const h=head-sill,pitch=width/n
  m.box(x,sill-.06,-.043,width+.038,.121,.251,frame)
  m.box(x,head-.043,-.044,width+.031,.049,.244,frame)
  m.detail(()=>drapes(m,x,width,open>=0))
  line(n,width-pitch,(u,i)=>{
    const ajar=i===open
    if(!ajar)m.wall(x+u,sill+.041,-.163,pitch+.002,h-.047,0x313b42,Skin.glass,1,1,.659)
    m.at(x+u-pitch*.5,sill,.008,ajar?-1.324:0,()=>{
      for(const s of sides){
        const left=s<0?.033:pitch-.033
        m.box(left,.012,.009,.062,h-.017,.089,red,Skin.lacquer)
        m.detail(()=>{
          for(const y of [.288,h-.547])m.wall(left-.009,y,.061,.019,.094,0xc29b6b)
        })
      }
      if(ajar){
        m.box(pitch/2,.046,.002,pitch-.1,h-.079,.048,0x415861)
        for(const s of sides)m.wall(pitch/2,.049,.029*s,pitch-.102,h-.081,0x415861,Skin.glass,1,1)
        for(const y of [.018,h-.064])m.box(pitch/2,y,.01,pitch-.021,.058,.082,frame)
      }
      m.detail(()=>{
        for(const y of [.38,.567,1.231,h-.387])
          m.box(pitch*.5,y,.036,pitch-.059,.018,.023,red)
        for(const y of [.059,h-.394])m.box(pitch*.5,y,.034,.021,.336,.024,red)
        m.box(pitch*.5,.389,.035,.012,.178,.021,iron)
        m.box(pitch*.5,1.229,.035,.012,h-1.616,.021,iron)
        for(const s of sides){
          const cx=pitch/2,u=cx+s*(cx-.054)
          for(const [y1,y2] of [[.548,.406],[h-.556,h-.396]]){
            const z=.05
            m.quad([cx,y1,z],[u,y2,z],[u,y2+.016,z],[cx,y1+.016,z],iron)
          }
        }
        if(ajar)m.box(pitch-.069,.222,.082,.032,.171,.064,0xc9b389)
      })
    })
  })
}

// A rectangular meander below an elongated cartouche. End panels either
// side of the doors have the same carving, compressed to their bay width.
function lintelPanel(m:Model,x:number,width:number) {
  const y=head+.009,h=lintel-y,base=.203
  m.box(x,y,.117,width,h,.198,stone,Skin.granite)
  m.detail(()=>m.at(x,y,.221,0,()=>{
    const n=Math.round(width/.176),pitch=width/n
    const groove=(p:V2[],r=.015)=>moulding(m,p,.002,r,.012,cut,0xbfae95)
    m.wall(0,.184,.001,width,.017,edge)
    line(n,width-pitch,u=>{
      groove([[-.421,.081],[-.421,.816],[.423,.816],[.423,.176],[-.106,.176],[-.106,.537],[.14,.537]]
        .map(([x,y])=>[u+x*pitch,y*.177]),.019)
    })
    const half=width*.5,a=Math.min(.437,width*.308)
    const H=h-base-.063,b=base+H/2
    for(const s of sides){
      const path=(p:V2[])=>groove(p.map(([x,y])=>[s*(half-a*x),b+y*H]))
      path([[.083,-.454],[.083,.456],[.57,.456],[.698,.222],[.54,0],[.695,-.235],[.57,-.456],[.083,-.456]])
      path([[.307,-.21],[.197,-.21],[.197,.226],[.364,.226],[.485,0],[.359,-.094],[.31,-.013]])
      for(const t of sides){
        path([[.211,.35*t],[.437,.35*t]])
        path([[.782,.491*t],[.959,.245*t],[.805,0]])
        path([[1.126,.414*t],[1.266,.209*t],[1.13,0]])
      }
    }
    for(const t of sides){
      const x=width-2.249*a
      m.wall(0,b+t*H*.416-.009,.006,x,.018,0x9b8970)
      m.wall(0,b+t*H*.416+.011,.005,x,.011,cream)
    }
  }))
}

// The dark red single-leaf doors sit behind the returns of the gable
// wall. The top panel runs across the leaf. The lower pair are vertical.
const doorX=2.626,opening=.892
function sideDoor(m:Model,x:number) {
  const s=Math.sign(x),face=-.104
  m.box(x,.005,-.19,opening+.027,2.075,.124,0x3d2224)
  m.box(x,.022,face-.033,opening-.053,1.953,.066,0x753039,Skin.lacquer)
  m.box(x,2.006,-.025,opening+.065,head-2.001,.341,0xd3c8b6,Skin.washed)
  m.detail(()=>{
    function inset(cx:number,y:number,w:number,h:number){
      m.wall(cx,y,face+.006,w,h,0x56222c)
      m.wall(cx,y+.011,face+.009,w-.025,h-.023,red)
      m.wall(cx,y+.024,face+.012,w-.047,h-.049,0x713138)
      m.wall(cx,y+.021,face+.014,w-.055,.014,0x984345)
    }
    inset(x,1.458,.671,.372)
    for(const t of sides)inset(x+t*.174,.135,.293,1.168)
    // Rails, threshold and lever with two separate round roses.
    m.box(x,1.943,-.078,opening,.054,.111,0x56212c)
    for(const t of sides)m.box(x+t*.416,.026,-.086,.045,1.919,.09,frame)
    m.box(x,1.989,.018,opening+.08,.046,.261,edge)
    m.box(x,.002,-.036,opening+.091,.034,.337,stone,Skin.granite)
    const u=x-s*.316
    for(const y of [.903,1.019])m.beam([u,y,face],[u,y,face+.039],.031,0xb6b3a1,10,.024,Skin.metal)
    m.beam([u,1.019,face+.026],[u,1.019,face+.089],.014,0xbab6a5,8)
    m.beam([u,1.018,face+.089],[u+s*.116,1.01,face+.095],.017,0xe3dfc6,8,.012,Skin.metal)
    for(const y of [.31,1.568])m.box(x+s*.384,y,face+.014,.027,.097,.025,0x835530)
  })
}

function nameplate(m:Model,x:number,name:string){
  m.box(x,2.11,.154,.696,.502,.037,0x73532f,Skin.metal)
  m.box(x,2.12,.171,.675,.481,.018,0xc59853,Skin.metal)
  m.label(x,2.36,.184,.656,.459,name,'#332621','#dec078',undefined,c=>{
    const {width:w,height:h}=c.canvas
    const fill=c.createLinearGradient(0,0,w*.47,h)
    fill.addColorStop(0,'#c99a50')
    fill.addColorStop(.49,'#e1c07d')
    fill.addColorStop(1,'#c99e56')
    c.fillStyle=fill
    c.fillRect(0,0,w,h)
    c.save()
    c.translate(.102*w,.131*h)
    c.scale(.161,.161*w/h)
    universitySeal(c)
    c.restore()
    c.save()
    c.translate(.318*w,.234*h)
    c.fillStyle='#9f4321'
    universityPrint(c,.543*w)
    c.restore()
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#30211e'
    c.font='900 '+h*.279+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
    Array.from(name).forEach((t,i)=>c.fillText(t,(.244+i*.256)*w,.655*h,w*.247))
  })
}

function gableDoors(m:Model,gate:number,face:number){
  const inner=doorX-opening/2,outer=inner+opening,returnWidth=d/2-outer
  m.box(0,0,-.146,inner*2,head+.053,.329,0xd9cfb9,Skin.washed)
  for(const s of sides) {
    m.box(s*(outer+returnWidth/2),0,-.169,returnWidth,head+.043,.381,stone,Skin.washed)
    sideDoor(m,s*doorX)
  }
  // At the east end of the middle tower and the west end of the
  // eastern one, respectively. Neither plate repeats on all six faces.
  if(gate===1&&face===1){
    nameplate(m,doorX,'学生会')
    m.detail(()=>{
      m.box(1.668,.018,.032,.026,1.054,.027,0x89745a,Skin.metal)
      m.box(1.668,1.036,.057,.173,.228,.093,0x7c715f)
      m.wall(1.668,1.054,.108,.149,.191,0xd8d6ca)
    })
  }
  if(gate===2&&face===3)nameplate(m,-doorX,'辩论队')
}

// Engaged round posts between the red windows. Keep the return dark
// where the cylinder meets the wall, even when the whole bay is shaded.
function post(m:Model,x:number,r:number,y:number) {
  const k=m.index()
  for(let j=0;j<=14;j++){
    const a=(j-7)*.29,u=Math.sin(a),v=Math.cos(a)
    const col=shade(stone,.801+.205*Math.max(0,v)+.06*u),z=.061+r*v
    m.vertex([x+r*u,y,z],[u,0,v],col,Skin.render)
    m.vertex([x+r*u,lintel,z],[u,0,v],shade(col,.882),Skin.render)
    if(j){
      const i=k+j*2
      m.face(i-2,i,i+1)
      m.face(i-2,i+1,i-1)
    }
  }
}

function bracket(m:Model,x:number) {
  m.at(0,lintel-3.481,0,0,()=>eaveSupport(m,x))
}

function eaveSupport(m:Model,x:number) {
  m.box(x,3.492,.219,.275,.193,.51,cut)
  m.box(x,3.631,.239,.638,.133,.458,edge)
  m.detail(()=>{
    const profile:V2[]=[[.143,3.488],[.489,3.488],[.492,3.537],[.592,3.541],
      [.673,3.561],[.749,3.617],[.816,3.631],[.769,3.65],[.699,3.647],
      [.634,3.681],[.625,3.764],[.843,3.758],[.907,3.776],[.95,3.809],
      [.948,3.879],[.877,3.892],[.236,3.916]]
    for(const s of sides){
      m.at(x,0,0,-s*Math.PI/2,()=>panel(m,profile.map(([u,v])=>[u*s,v]),0,.094,0xb19a7b,0x8b7357))
      m.box(x+s*.234,3.61,.307,.124,.105,.438,0xbfaa88)
      m.box(x+s*.334,3.725,.432,.243,.088,.539,0xad9778)
      m.box(x+s*.353,3.783,.588,.148,.11,.287,0x96836a)
      m.ellipsoid(x+s*.252,3.715,.481,.054,.042,.119,0x645043,7,4)
    }
    m.box(x,3.509,.339,.175,.028,.389,0xc8b18a)
    m.ellipsoid(x,3.703,.735,.064,.045,.102,0x584236,8,4)
  })
}

// A diagonal block sits between the two ordinary brackets at a corner.
// The lower tier divides in two. A scrolled nose supports the projecting
// beam above and remains visible between the last pair of rafter tails.
function cornerSupport(m:Model) {
  m.box(0,3.348,.333,.338,.216,.517,0x907860,Skin.granite,.665)
  m.box(0,3.481,.435,.574,.147,.65,0xa18868,Skin.granite,.697)
  const beam:V2[]=[[.514,3.623],[.613,3.586],[.846,3.608],[.965,3.649],
    [1.046,3.678],[1.119,3.702],[1.244,3.716],[1.316,3.701],
    [1.387,3.724],[1.487,3.778],[1.562,3.835],[1.589,3.903],
    [1.623,3.936],[1.642,4.019],[1.612,4.133],[1.558,4.205],
    [1.428,4.253],[.613,3.997]]
  for(const s of sides){
    m.at(0,0,0,-s*Math.PI/2,()=>{
      panel(m,beam.map(([u,v])=>[u*s,v]),0,.146,0x91795e,0xa48a67)
    })
  }
  m.detail(()=>{
    m.box(0,3.389,.591,.196,.057,.226,0xb69978)
    m.box(0,3.593,.666,.438,.082,.589,0x685443,Skin.granite)
    m.box(0,3.673,.801,.882,.109,.463,0x896e53,Skin.granite,.714)
    for(const s of sides){
      m.box(s*.276,3.535,.744,.195,.105,.342,0xa9906b)
      m.box(s*.379,3.691,1.039,.199,.156,.218,0xb29976)
      m.box(s*.397,3.802,1.125,.279,.092,.345,0x76604d)
      m.ellipsoid(s*.341,3.66,.882,.07,.046,.109,0x674f3c,8,4)
      m.beam([s*.153,3.718,.886],[s*.152,3.885,1.573],.031,0x6c5642,6,.022)
      m.beam([s*.151,3.91,1.447],[s*.149,4.421,2.345],.074,0x8d7254,4,.053)
    }
    m.wall(0,3.917,1.643,.215,.144,0xb59d79,Skin.washed)
  })
}

function centreBlock(m:Model) {
  m.beam([0,3.243,.119],[0,3.828,2.005],.353,edge,4)
  m.box(0,3.075,.326,.641,.64,.41,stone)
  m.detail(()=>{
    const onSlope=(x:number,z:number,y=0)=>[x,2.988+.308*z+y,z] as [number,number,number]
    m.quad(onSlope(-.272,.18),onSlope(.272,.18),onSlope(.272,2.041),onSlope(-.272,2.041),stone,Skin.granite)
    for(const s of sides){
      for(const u of [.167,.298])m.beam(onSlope(s*u,.187),onSlope(s*u,2.043),.039,cream,6)
      m.beam(onSlope(s*.211,.271),onSlope(s*.211,1.846),.02,cut,5)
      for(let i=0;i<9;i++){
        const z=.265+.199*i
        m.ellipsoid(...onSlope(s*.298,z),.052,.06,.116,stone,7,4)
      }
    }
    m.box(0,3.583,1.947,.624,.321,.243,stone)
    m.wall(0,3.64,2.071,.504,.238,edge)
    m.wall(0,3.661,2.077,.468,.197,stone)
  })
}

export function towerWall(m:Model,gate:number) {
  m.box(0,0,0,w-.562,.034,d-.237,0x896e56,Skin.decking,.74,true)
  m.box(0,3.294,0,w,.21,d,0x988871,Skin.render,.617)
  for(const x of sides) for(const z of sides){
    m.box(x*front[5],0,z*end[3],.446,3.448,.311,stone,Skin.granite)
    m.at(x*front[5],0,z*end[3],Math.atan2(x,z),()=>cornerSupport(m))
  }
  facade(m,w,d,(width,index)=>{
    const side=index%2===1,posts=side?end:front
    m.box(0,head,-.139,width,3.501-head,.299,cream,Skin.render,.781)
    if(side){
      gableDoors(m,gate,index)
    }else{
      m.box(0,0,-.061,width+.053,sill-.071,.384,stone,Skin.ashlar)
      m.box(0,sill-.216,.114,width+.193,.207,.343,0xb4a289,Skin.granite)
      m.box(0,sill-.07,.019,width+.229,.07,.574,cream,Skin.granite)
    }
    m.box(0,lintel-.071,.105,width+.241,.111,.336,cream)
    m.box(0,lintel+.025,.091,width+.265,.303,.358,0x978570)
    posts.forEach((u,i)=>{
      if(!side)m.box(u,sill-.06,-.159,.394,head-sill+.08,.314,0xa79c87,Skin.granite)
      if(i&&i<posts.length-1){
        const r=side?.162:.201
        post(m,u,r,side?.002:sill)
      }
      m.box(u,head+.209,.227,.158,.192,.117,edge)
      m.box(u,head+.23,.274,.12,.156,.05,stone)
      bracket(m,u)
      if(!i)return
      const a=posts[i-1],c=(a+u)/2,b=u-a
      if(!side){
        const count=i===3?4:3
        const open=i===3?(index===2?1:2):gate===2&&index===2&&(i===1||i===4)?1:-1
        windowBay(m,c,b-.377,count,open)
      }
      lintelPanel(m,c,b-(side?.263:.251))
      if(side&&i===2)for(const s of sides)bracket(m,s*.668)
      else if(!side&&i===3)centreBlock(m)
      else if(!side)bracket(m,c)
    })
  })
}
