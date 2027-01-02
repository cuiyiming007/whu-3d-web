import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { hippedTiles, tileApron } from './campusEaves.ts'
import { hallInscription } from './aipingName.ts'
import { coolingUnits } from './campusFittings.ts'
import { music, podium, towerL, towerR, front, towerHeight, towerEnd, musicEnd, balcony,
  canopy, canopyFront, canopyDepth, porticoBack, porticoEdge, hallPillars, pilasterWidth, pilasterDepth } from './hubinPlan.ts'

const ivory=0xf5f1e6,chalk=0xfffbf0,trim=0xc9c6bb,frame=0x232e34,door=0x34464c,glass=0x3d515a
const tile=0x2f97a4,copper=0x956348
const roof=podium+9.422,project=1.218

function brow(m:Model,w:number,y:number,z:number){
  m.box(0,y-.081,z-.31,w,.176,.648,copper)
  m.box(0,y+.087,z-.01,w+.062,.041,.116,0xdc9571)
  m.detail(()=>{
    line(Math.floor(w/.854),w-.38,x=>m.box(x,y+.103,z-.147,.028,.214,.025,frame))
    m.box(0,y+.295,z-.147,w,.034,.036,frame)
  })
}

function inscription(m:Model){
  const w=towerR-towerL,u=(towerL+towerR)*.5,d=front-towerEnd
  // The windowless wall stops above a dark service door. Its coping
  // surrounds a shallow recess, open to the sky.
  const lintel=1.96,base=lintel+.293,ledge=towerHeight-.679
  const gap=.51
  m.box(u,base,front-d*.5,w,ledge-base,d,ivory,Skin.ashlar)
  m.box(u,-.871,front-(d+gap)*.5,w,lintel+.871,d-gap,0x202529)
  m.box(u,lintel,front-.327,w,base-lintel,.514,trim)
  m.box(u,base-.017,front-.072,w+.028,.03,.167,0x817c71)
  m.wall(u-.897,.09,front-gap+.028,1.794,1.874,0x1f272a,Skin.glass,2,1)
  m.wall(u+.709,.093,front-gap+.025,1.438,1.884,0x3b4141,Skin.louver)
  m.wall(u+1.697,.08,front-gap+.035,.533,1.881,trim,Skin.panel,1,3)
  // Twenty-five staggered courses on the smooth inscription wall.
  // Most joints line up with neither the centre nor the edges of a glyph.
  const dz=.008,courses=25,height=(towerHeight-base)/courses
  for(let i=0;i<courses;i++){
    const y=base+i*height
    if(i%2)m.wall(u,y,front+dz,w,height,chalk,Skin.panel,3,1)
    else {
      m.wall(u,y,front+dz,w*2/3,height,chalk,Skin.panel,2,1)
      for(const s of sides)m.wall(u+s*w*5/12,y,front+dz,w/6,height,chalk,Skin.panel,1,1)
    }
  }
  m.detail(()=>{
    line(11,1.38,x=>m.box(u+.71+x,.112,front-gap+.056,.034,1.844,.042,frame))
    m.box(u-.148,1.493,front-gap+.076,3.108,.051,.077,frame)
    m.at(towerL+1.235,0,front+dz+.006,0,()=>hallInscription(m))
    m.box(u,ledge+.035,front-1.383,1.853,.116,1.206,0x979590,Skin.metal)
    m.box(u,ledge+.149,front-1.383,1.632,.031,.992,trim)
  })
  m.box(u,towerHeight-.735,front-d*.5,w-.158,.082,d-.148,0xbab7af,Skin.paving)
  for(const s of sides){
    m.box(u+s*(w*.5-.073),.029,front-gap/2,.146,2.036,gap,ivory,Skin.ashlar)
    m.box(u+s*(w/2-.158),towerHeight-.697,front-d*.5,.316,.671,d,ivory,Skin.ashlar)
    m.box(u+s*(w/2-.121),towerHeight-.048,front-d*.5,.352,.079,d+.12,trim)
    m.box(u,towerHeight-.687,front-d*.5+s*(d/2-.16),w,.682,.322,ivory,Skin.ashlar)
    m.box(u,towerHeight-.048,front-d*.5+s*(d/2-.11),w+.154,.079,.33,trim)
  }
  m.at(towerR,0,front,Math.PI/2,()=>{
    // The narrow slot reaches the court. A much taller glazed corner
    // return adjoins the low services wing at the back of the tower.
    for(const [x,y,w,h] of [[.923,podium,.758,3.416],[3.971,podium,.689,8.363],[11.471,podium,1.907,9.234]]){
      m.wall(x,y,.024,w,h,glass,Skin.glass,w>1?3:1,1)
      for(const s of sides)m.box(x+s*w/2,y,.049,.074,h,.138,trim)
      m.box(x,y+h,.053,w+.127,.113,.167,trim)
    }
    m.wall(.904,podium,.031,.674,3.311,0xc6c3bd,Skin.panel,1,5)
  })
}

/** Six recessed bays of four lights each, two horizontal bands of opaque
 * blue glass, and a lower projecting porch across the south end. */
function lobby(m:Model){
  const y=podium,h=6.882,soffit=7.591,d=pilasterDepth,a=pilasterWidth/2
  const wallLeft=-12.416,c=(towerL+wallLeft)/2,w=towerL-wallLeft
  const windowL=hallPillars[0]+a
  m.box(c,0,-1.823,w,roof-.196,3.629,ivory,Skin.panel)
  m.box((wallLeft+windowL)*.5,y,d/2,windowL-wallLeft,soffit,d,ivory,Skin.panel)
  for(let i=0;i<hallPillars.length;i++){
    const x=hallPillars[i],right=i===hallPillars.length-1?towerL-.085:hallPillars[i+1]-a
    m.box(x,y,d/2,pilasterWidth,soffit,d,chalk,Skin.panel)
    const left=x+a,w=right-left,c=left+w*.5,panes=i===5?3:4
    m.wall(c,y,.032,w,h,0x344957,Skin.glass,panes,1,.96)
    m.wall(c,y+h-.974,.065,w,.974,0xc9e0e5)
    m.wall(c,y+2.754,.069,w,.947,0xbfe0e8)
    m.box(c,y+h,d/2,w,soffit-h,d,0xd6d4cb,Skin.panel)
    for(const v of [2.754,3.701,h-.974,h])m.wall(c,y+v-.031,.089,w,.063,frame)
    line(panes+1,w,u=>m.box(c+u,y,.098,.05,h,.064,frame))
    if(i===0||i===2||i===3)m.detail(()=>{
      for(const s of sides)for(const k of [-1,1]){
        const u=c+s*w*.244+k*.064
        m.box(u,y+.438,.182,.026,1.446,.059,0xc49b56)
      }
      m.box(c,y+2.693,.153,w,.089,.143,frame)
    })
  }
  m.box(c,y+soffit,d/2,w,1.058,d,ivory,Skin.panel)
  m.box(c,y+8.624,.348,w+.106,.111,.876,chalk)
  m.box(c,y+8.731,.161,w,.552,.43,0x69675e)
  m.at(c,roof,project,0,()=>brow(m,25.466,-.044,.066))
  // A thin sill on the tower side stops above the person-height recess.
  m.box(towerL-.052,y,.317,.114,soffit,.682,ivory,Skin.panel)
  m.box(towerL-.044,y+2.793,(d+front)*.5,.128,soffit-2.793,front-d,ivory,Skin.panel)

  // Four piers stand well forward of the recessed glazing. The first
  // returns along the open end of the portico, towards the lake.
  for(const x of canopy)m.box(x,y,canopyFront-canopyDepth/2,.806,3.819,canopyDepth,chalk,Skin.panel)
  m.box((wallLeft+windowL)/2,y,.838,windowL-wallLeft,3.823,1.676,ivory,Skin.panel)
  m.box(canopy[0],y,(canopyFront-canopyDepth)/2,.806,3.821,canopyFront-canopyDepth,ivory,Skin.panel)
  m.box(-13.746,-.141,porticoBack/2,3.749,podium+.141,-porticoBack,ivory,Skin.ashlar)
  m.box(-12.022,y,porticoBack/2,.788,3.822,-porticoBack,ivory,Skin.ashlar)
  m.box(-13.846,y+3.817,-2.166,3.812,.429,4.342,ivory,Skin.panel)
  m.box(-13.17,y+4.235,-2.533,1.879,3.576,3.749,trim)
  m.wall(-13.19,y+4.341,-.617,1.776,3.097,glass,Skin.glass,2,1)
  m.box(-13.17,y+7.434,-1.742,1.897,1.313,2.382,ivory,Skin.panel)
  m.box(-10.361,y+3.815,1.473,10.471,.284,4.34,ivory,Skin.panel)
  m.at(-10.328,y+4.414,1.237,0,()=>{
    hippedTiles(m,12.216,5.927,.637,tile,0xbb9270)
    brow(m,12.326,-.099,2.974)
    m.box(0,.551,0,7.945,.155,.363,0x996446)
  })
  inscription(m)
}

// From Moon Lake the hall reads as an open upper gallery. Its edge is
// set back behind the columns, unlike the full-height glazed front.
function gallery(m:Model){
  const {left,right,inner,outer,cols,pier,end}=balcony
  const x=(left+end)/2,w=end-left,d=outer-inner
  const top=6.998,deck=4.424,head=3.085,p=(right-left)/(cols-1)
  m.box(x,0,inner+d*.5,w,.107,d,0xc3beb0,Skin.paving)
  m.box(x,head,inner+d*.5,w,deck-head,d,ivory,Skin.panel)
  m.box(x,top,inner+d*.5,w,1.867,d,ivory,Skin.panel)
  m.box(x,top-.054,inner+d*.5,w,.076,d,0x714329,Skin.louver)
  // The easternmost bay has no freestanding end pier. A small square
  // window follows the last door, then the stone corner closes the run.
  for(let i=0;i<cols;i++){
    const a=left+i*p,b=i===cols-1?end:a+p,c=(a+b)/2
    if(i!==cols-2&&i!==cols-1)
      m.wall(c,.113,inner+.019,i%2===1?1.63:1.452,2.352,door,Skin.glass,2,1)
    m.wall(c,deck,inner+.021,b-a-.095,top-deck,glass,Skin.glass,3,1)
    m.box(c,deck+.092,outer-.24,b-a,.815,.063,0x738f97,Skin.glass)
    m.box(c,deck+1.022,outer-.245,b-a,.061,.063,frame)
    m.detail(()=>{
      line(8,b-a-.18,u=>m.box(c+u,deck,outer-.241,.025,1.048,.028,frame))
      line(19,b-a-.18,u=>m.box(c+u,top-.122,inner+d/2,.044,.072,d-.251,0x956949))
    })
    if(i===0||i===3){
      m.box(c,1.612,outer+.096,3.581,2.687,.169,0x232125)
      m.wall(c,1.699,outer+.193,3.405,2.501,0x996553)
      m.label(c,2.764,outer+.237,2.6,.795,'爱 平 音 乐 厅','#ead7b2','transparent')
    }
    m.box(a,head,outer-.397,pier,top-head,.794,chalk,Skin.panel)
  }
  for(const u of [49.586,52.647]){
    m.wall(u,.107,inner+.029,1.072,2.367,0x2c3236,Skin.glass)
    m.detail(()=>{
      m.box(u+.371,1.057,inner+.085,.036,.483,.069,0x997642)
      m.box(u,2.485,inner+.078,1.129,.034,.115,frame)
    })
  }
  m.wall(55.138,1.01,inner+.023,1.397,1.435,glass,Skin.glass,2,1)
  m.box(55.138,1.003,inner+.087,1.513,.061,.196,frame)
  for(const [l,r] of [[22.284,left],[end,music.x+porticoBack]]){
    m.box((l+r)*.5,-.486,inner+d*.5,r-l,9.322,d+.059,ivory,Skin.panel)
  }
  // Continue the sheltered lane behind the end wall to the small raised porch.
  m.at(music.x,0,music.z,0,()=>{
    const w=-.419-porticoBack
    m.box(porticoBack+w/2,podium+.934,-porticoEdge-.31,w,.045,.061,frame)
    line(Math.ceil(w/.14),w,t=>m.box(porticoBack+w/2+t,podium,-porticoEdge-.31,.019,.959,.022,frame))
  })
  m.at(44.535,8.989,outer+.678,0,()=>{
    tileApron(m,43.518,3.739,.938,tile,copper)
    brow(m,43.652,-.052,0)
    m.box(0,-.236,-.373,43.257,.122,.742,0xcdc5b7)
  })
  m.box(43.69,10.237,inner-.966,29.875,2.593,1.942,ivory,Skin.panel)
  m.wall(43.69,10.025,inner+.069,29.317,1.613,0x7896a3,Skin.glass,22,1)
  m.box(43.69,11.636,inner+.046,29.524,.084,.218,frame)
  m.box(43.69,12.787,inner-.993,30.062,.106,2.267,trim)
}

function shell(m:Model){
  const n=-2.817,s=balcony.inner,w=music.x-musicEnd,x=musicEnd+w*.5,center=(s+n)*.5
  // The long flat service block between the two raised end walls is
  // offset to the north. Allow the south clerestory to rise behind it.
  m.box(x-.127,-.881,center,w-.346,12.07,s-n,ivory,Skin.panel)
  m.box(x-2.345,10.411,center-1.361,w-8.595,2.219,s-n-3.223,0xdddcd2,Skin.panel)
  m.box(42.728,12.603,12.207,22.337,1.457,17.655,0xd5d4c8,Skin.panel)
  m.box(42.728,14.043,12.207,22.473,.112,17.79,0xb0b0a6,Skin.paving)
  m.box(43.891,12.608,n+2.098,29.148,2.991,4.053,ivory,Skin.ashlar)
  m.box(43.891,15.556,n+2.098,29.316,.166,4.254,trim)
  m.at(42.212,14.189,17.365,0,()=>coolingUnits(m,10,1.697))
  m.at(40.007,14.218,6.508,Math.PI,()=>coolingUnits(m,6,1.835))
  // North maintenance doors along the connection to the offices.
  m.at(x,0,n,Math.PI,()=>{
    m.box(0,10.365,-.365,w-3.97,5.273,.738,ivory,Skin.panel)
    line(13,22.134,u=>{
      m.wall(u+.477,podium+.218,.045,.67,3.61,glass,Skin.glass,1,2)
      m.wall(u+.477,8.04,.048,.74,2.281,0x737f7e,Skin.louver)
    })
    for(const u of [-9.82,10.417]){
      m.wall(u,podium,.057,1.641,2.996,door,Skin.glass,2,2)
      m.box(u,podium+3.056,.566,2.139,.157,1.214,trim)
    }
  })
  m.at(musicEnd,0,center,-Math.PI/2,()=>{
    const a=(s-n)/2
    m.box(1.475,2.29,.125,s-n-1.927,10.483,.52,ivory,Skin.ashlar)
    for(const u of [-a+1.765,a-1.672]){
      m.box(u,1.981,.742,3.116,12.741,1.856,ivory,Skin.ashlar)
      m.wall(u,3.572,1.691,1.217,8.179,glass,Skin.glass,1,3)
    }
  })
  // Separate elongated glazed-tile roofs at each end of the auditorium.
  m.at(music.x+project-10.149/2,roof,music.z,Math.PI/2,()=>hippedTiles(m,25.817,10.149,1.43,tile,copper))
  m.at(29.297,12.974,13.584,Math.PI/2,()=>hippedTiles(m,25.473,7.493,1.374,tile,copper))
}

export function aiping(m:Model){
  shell(m)
  gallery(m)
  m.at(music.x,0,music.z,music.yaw,()=>lobby(m))
}
