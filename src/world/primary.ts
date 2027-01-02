import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { hippedTiles } from './campusEaves.ts'
import { windowBays } from './hillsideWalls.ts'
import { type Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { nurseryBlocks } from './nurseryPlan.ts'
import { nurseryRoof, nurserySide } from './nursery.ts'
import { hallPassage } from './primaryHall.ts'
import { entryLevel, primaryGate, primaryHall, primaryWing, secondSchool } from './primaryPlan.ts'

type Edge=Block['edges'][number]
const white=0xeee9dc,glass=0x58727a,iron=0x444e53

function strip(m:Model,w:number,y:number,h:number,z:number,n:number){
  m.wall(0,y-.065,z,w+.131,h+.126,iron)
  m.wall(0,y,z+.028,w,h,glass,Skin.glass,n,2)
  m.detail(()=>{
    line(n+1,w,x=>m.box(x,y,z+.021,.063,h,.077,iron))
    m.box(0,y+h*.675,z+.051,w,.061,.056,iron)
  })
}

function arcade(m:Model,w:number,y:number,h:number){
  const n=Math.round(w/2.678),step=w/n,r=step*.434
  m.wall(0,y,.033,w,h,0x70675c,Skin.curtain,2*n,3)
  m.box(0,y+h-.164,.546,w,.171,1.245,0xc3beb3)
  line(n,w-step,x=>m.at(x,0,0,0,()=>{
    for(let i=0;i<10;i++){
      const p=(j:number,z:number):V3=>[-r*Math.cos(j*Math.PI/10),y+h-1.321+r*.816*Math.sin(j*Math.PI/10),z]
      const a=p(i,1.134),b=p(i+1,1.134)
      m.quad(a,b,[b[0],y+h,1.134],[a[0],y+h,1.134],0xacb9bd,Skin.render)
      m.quad(a,p(i,.316),p(i+1,.316),b,0x978c7a)
    }
  }))
  line(n+1,w-(step-2*r),x=>m.box(x,y-.194,.908,step-2*r,h+.194,.467,0xc1c6c2,Skin.render))
}

// From the garden looking west the south side has a pierced screen
// between the tall windows. The other side sits above round supports.
function courtyard(m:Model,b:Block,e:Edge,north:boolean){
  const {y,pitch:p,h}=b,w=e.width
  const col=north?0xa3b5b9:0xaebdc7
  m.wall(0,y,0,w,h-y+.51,col,Skin.render)
  if(!north)arcade(m,w,y,p)
  else{
    strip(m,w-.478,y+.784,2.145,.048,Math.round(w/1.42))
    line(Math.ceil(w/3.476),w-.75,x=>{
      m.column(x,y-.947,1.268,.273,p+.947,white,12)
      m.detail(()=>{
        for(const dy of [.634,2.326])m.column(x,y+dy,1.268,.28,.109,0x937261,12)
        m.column(x,y+2.786,1.268,.314,.334,0xba766e,12)
      })
    })
  }
  for(let j=1;j<=3;j++){
    const u=y+j*p,z=north?1.534:.237
    m.box(0,u-.161,z/2,w,.283,z+.013,white,Skin.render)
    const screen=!north&&w<18,pan=screen?3.394:0
    m.at(-pan/2,u,z-.184,0,()=>{
      strip(m,w-.756-pan,.927,2.187,.043,Math.round((w-pan)/1.184))
      m.box(0,.814,.108,w-pan-.51,.152,.221,white)
    })
    if(screen){
      const x=w/2-pan/2
      m.box(x,u,.207,pan,p,.416,0xe0e1d9,Skin.render)
      m.detail(()=>line(10,pan-.473,(a,i)=>line(11,p-.674,(v,k)=>{
        if((7*i+k*5)%9<5)m.wall(x+a,u+p/2+v-.091,.428,.178,.184,0x655f56)
      })))
    }
    if(north){
      m.box(0,u+.125,.636,w,p-.217,1.292,col,Skin.render)
      m.box(0,u+3.069,1.375,w-.21,.106,.215,white)
    }
  }
  if(!north){
    m.label(0,y+p+.38,1.183,6.872,.825,'成长在武大','#b84a43','transparent')
    m.box(0,y+2.773,1.656,w-.42,.084,1.008,0xd8cdb4,Skin.sheet)
    m.detail(()=>line(Math.max(2,Math.round(w/2.88)),w-.945,x=>{
      m.column(x,y-.396,2.076,.042,3.195,0xa09273,6)
      m.box(x,y+2.86,1.634,.047,.038,1.044,0xb9986b)
    }))
  }else m.box(0,h-.079,1.116,w+.14,.231,2.434,0x515460,Skin.panel)
}

// The new block has two high sets of windows above the smaller ones on
// the field side. There is a parapet rather than another glazed floor.
function fieldFront(m:Model,b:Block,e:Edge){
  const {y,pitch:p,h}=b,w=e.width
  m.wall(0,y,0,w,h-y+.51,0xdbd9cf,Skin.panel)
  m.wall(.912,y,.039,10.642,2.794,0x464745,Skin.curtain,7,2)
  const offset=1.247
  for(const i of [-2,-1,0,1,2]){
    const x=offset+i*2.832
    const band=0x777981
    for(const j of [1,2,3]){
      const v=y+j*p,a=j===1?1.553:2.997
      m.wall(x,v+.572,.034,1.54,a,band,Skin.panel)
      m.wall(x,v+.672,.057,1.381,a-.194,0x54616b,Skin.curtain,2,j===1?1:2)
      m.detail(()=>m.box(x,v+.665,.077,.057,a-.185,.049,0x363c44))
    }
    if(i===-1||i===2)m.box(x-1.416,y,.128,1.186,h-y+.47,.35,0xeae4ce,Skin.panel)
  }
  m.wall(w/2-.953,y,.043,.443,h-y-.21,0xc0b9a9,Skin.louver)
}

function secondGallery(m:Model,b:Block,e:Edge){
  const {width:w}=e,{y,h,pitch:p}=b
  const n=Math.max(2,Math.round(w/3.775))
  m.wall(0,y,0,w,h-y+.51,0xdfdcd3,Skin.render)
  for(let j=0;j<4;j++){
    const u=y+j*p
    m.wall(0,u+.522,.046,w-.637,2.641,0x627472,Skin.glass,2*n,2)
    m.box(0,u-.17,.595,w,.237,1.262,0xeae6d9)
    if(j>0)m.box(0,u+.08,1.163,w,.908,.164,0xc1ccca,Skin.smallSlip)
  }
  line(n+1,w-.449,x=>m.box(x,y-.185,1.073,.316,h-y+.245,.293,white,Skin.render))
  m.box(0,h,.694,w+.141,.343,1.449,0x9da6a4)
}

export function schoolWall(m:Model,b:Block,e:Edge,col:number){
  const {id,low,y,h,pitch:p}=b,w=e.width,i=b.edges.indexOf(e)
  // The two surfaces of the opening are joined in the frame of the hall.
  if(id===primaryHall&&(i===1||i===9))return
  m.wall(0,low-1.47,0,w,y-low+1.47,shade(col,.753),Skin.ashlar)
  if(id in nurseryBlocks)return nurserySide(m,b,e,col)
  if(id===primaryGate&&i===8)return fieldFront(m,b,e)
  if(id===primaryHall&&(i===8||i===6||i===10))return courtyard(m,b,e,i===10)
  if(id===primaryWing&&(i===3||i===5))return courtyard(m,b,e,true)
  if(id===secondSchool&&(i===10||i===11||i===12))return secondGallery(m,b,e)
  if(w<4)m.wall(0,y,0,w,h-y,col,Skin.render)
  else windowBays(m,b,e,Math.round(w/3.276),Skin.academic,col)
  m.wall(0,h,0,w,.51,col,Skin.render)
  if(w<6.8)return
  const c=shade(col,.846)
  for(let j=1;j<=b.floors;j++)m.box(0,y+p*j-.177,.055,w,.184,.168,c,Skin.render)
  if(id===primaryGate&&i===11){
    const x=b.entries[0].center
    m.box(x+1.12,h-1.121,.198,16.618,2.649,.475,0xc8c5b7,Skin.panel)
    m.box(x+1.12,h+.789,.366,15.349,.311,.516,white)
  }
}

export function primaryEntrance(m:Model,e:Block['entries'][number]){
  const {frame}=e.wall,[x,z]=frame.world(e.center,0)
  m.at(x,entryLevel+.93,z,frame.yaw,()=>{
    const pier=0xd6d2c6
    m.box(0,-1.55,.261,14.213,2.422,.751,0xc3bbae,Skin.granite)
    m.wall(0,.71,.054,14.471,7.759,0xc2b79e,Skin.smallSlip)
    m.box(0,4.114,.126,14.445,3.989,.235,0xbab09c,Skin.smallSlip)
    m.box(0,4.001,.384,11.211,.132,.778,0x837a6c,Skin.panel)
    for(const s of sides){
      m.wall(s*5.765,1.032,.116,2.091,2.247,0x68858f,Skin.panel)
      m.box(s*6.254,.667,.183,.201,3.342,.391,pier,Skin.panel)
    }
    for(const s of sides)m.wall(s*2.363,5.577,.29,2.574,2.078,glass,Skin.curtain,3,2)
    m.wall(0,.869,.064,8.632,3.198,0x414444,Skin.curtain,7,2)
    m.wall(0,4.067,.298,8.471,1.234,0x4c4750,Skin.panel)
    for(const s of sides){
      m.box(s*4.247,-.833,3.013,1.19,9.189,.845,pier,Skin.smallSlip)
      m.box(s*4.83,.188,3.486,.113,8.173,.076,0xb8b1a4)
      m.box(s*6.621,8.034,1.943,6.663,.452,3.834,white,Skin.panel)
    }
    // Open lattice above the gate. The name is repeated on the west pier.
    m.box(0,8.142,1.364,6.622,.153,2.521,0xb5c2c1,Skin.skylight)
    m.box(0,8.022,3.751,6.973,.466,.224,white)
    line(5,6.781,u=>m.box(u,8.117,2.062,.107,.229,3.32,pier))
    line(3,2.153,v=>m.box(0,8.212,1.973+v,6.911,.108,.104,white))
    m.label(0,9.125,3.693,15.671,1.676,'武汉大学第一附属小学','#faf8eb','transparent')
    m.label(-4.24,3.619,3.593,1.168,6.733,'武汉大学第一附属小学'.split('').join('\n'),'#292833','transparent')
    m.label(-4.247,7.409,3.593,.938,.938,'武大一附小校徽','#404c5f','transparent',undefined,c=>{
      const a=c.canvas.width*.5
      c.translate(a,a);c.scale(a,a);c.fillStyle='#344260'
      c.beginPath();c.arc(0,0,.961,0,Math.PI*2);c.fill()
      c.strokeStyle='#f9f3df';c.lineWidth=.073
      c.beginPath();c.arc(0,0,.841,0,Math.PI*2);c.stroke()
      c.fillStyle='#e7e5dd'
      c.fill(new Path2D('M-.772 -.035L-.246 -.29L0 -.497L.245 -.29L.772 -.035Z'))
      c.fillRect(-.601,.359,1.202,.08)
      for(let j=-2;j<=2;j++)c.fillRect(j*.233-.058,.023,.116,.31)
    })
    m.box(1.888,.034,3.872,4.479,1.794,.313,0x928d80,Skin.granite)
    m.label(1.888,.961,4.07,4.105,1.52,'诚　睿　健　乐\n信　智　康　观','#e4c483','transparent')
  })
}

export function schoolRoof(m:Model,b:Block,col:number){
  const {frame:f,w,d,h,id}=b
  if(id===primaryHall)hallPassage(m,b)
  m.at(f.x,h+.51,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    if(id in nurseryBlocks)return nurseryRoof(m,b)
    if(id===primaryWing)return hippedTiles(m,w+1.591,d+2.163,2.106,0xab5a42,col)
    if(id===primaryGate){
      m.box(-37.953,-.436,-11.372,7.915,1.523,10.114,0xd4cfbf,Skin.panel)
      m.box(-37.953,1.042,-11.372,8.41,.224,10.586,0xbeb9af)
      m.box(-23.722,-.414,-13.078,6.166,.781,7.418,0xe2ddd1,Skin.panel)
      for(const x of [4.26,13.52,22.78,32.04]){
        m.box(x,-.431,6.493,8.884,.536,6.514,0x998e7b,Skin.paving)
        line(5,7.041,u=>m.box(x+u,.103,6.493,1.52,.195,6.32,0x799161,Skin.lawn))
      }
      m.box(-6.622,-.429,12.391,12.363,2.067,9.853,0xdedacd,Skin.panel)
      m.box(-6.622,1.616,12.391,12.678,.161,10.171,0xbab6a7)
    }
    if(id===secondSchool){
      for(const x of [-8.526,-4.274])m.box(x,-.453,-14.671,3.658,2.362,7.987,0xbcbdae,Skin.membrane)
      m.box(-28.379,-.397,14.771,10.245,.839,7.458,0xa29d8d,Skin.membrane)
      m.box(27.296,-.39,-1.264,3.936,.971,12.341,0x929891,Skin.skylight)
    }
  })
}
