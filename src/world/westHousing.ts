import { Model, Skin, normal } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'
import { windowBays } from './hillsideWalls.ts'

const coping=0xddd4bf,rail=0x777569
const westWall=0xd4c5ae

/** The long tiled hip on 新一栋 turns into a shorter north–south ridge.
 * Split the two valleys at the junction so no two roof planes cross. */
function cornerHip(m:Model,col:number){
  const y=.71
  const a:V3=[-23.049,y,-4.781],b:V3=[13.604,y,-4.781],c:V3=[13.604,y,-9.98],d:V3=[23.034,y,-9.98]
  const e:V3=[23.034,y,5.948],f:V3=[16.01,y,5.948],g:V3=[16.01,y,9.993],h:V3=[-23.049,y,9.993]
  const l:V3=[-18.89,3.836,2.606],j:V3=[10.638,3.836,2.606]
  const p:V3=[18.319,2.964,-6.482],q:V3=[18.319,2.964,2.12]
  const edge=shade(col,.731)
  // Eaves follow the jogs in the walls, including both internal corners.
  const rim=[a,b,c,d,e,f,g,h]
  for(const [i,u] of rim.entries()){
    const v=rim[(i+1)%rim.length],w=Math.abs(u[0]-v[0]),d=Math.abs(u[2]-v[2])
    m.box((u[0]+v[0])*.5,.418,(u[2]+v[2])*.5,w||.088,.291,d||.088,edge)
  }
  m.box(-3.459,.414,2.606,38.992,.193,14.659,westWall)
  m.box(18.318,.412,-2.016,9.342,.205,15.816,westWall)
  // Project in metres along the contour and up the slope. This keeps
  // the same tile size over the short ridge, hips and triangular valleys.
  function tile(u:V3,v:V3,t:V3,last?:V3){
    const n=normal(u,v,t),s=Math.hypot(n[0],n[2]),k=m.index()
    for(const p of last?[u,v,t,last]:[u,v,t]){
      m.vertex(p,n,col,Skin.flatTile,(n[2]*p[0]-n[0]*p[2])/s,(p[1]-y)/s)
    }
    m.face(k,k+1,k+2)
    if(last)m.face(k,k+2,k+3)
  }
  tile(h,g,j,l)
  tile(b,a,l,j)
  tile(a,h,l)
  tile(g,f,j)
  tile(e,d,p,q)
  tile(d,c,p)
  tile(c,b,p)
  tile(b,q,p)
  tile(f,e,q)
  tile(f,q,j)
  tile(j,q,b)
  for(const [u,v] of [[h,l],[a,l],[l,j],[g,j],[c,p],[d,p],[p,q],[q,e],[j,q]])m.beam(u,v,.123,edge,6)
  m.beam(f,j,.087,rail,5)
  m.beam(b,j,.084,rail,5)
}

function landing(m:Model,x:number,z:number,w:number,d:number,h:number,col:number){
  m.box(x,.066,z,w,h-.083,d,westWall,Skin.ceramic)
  m.box(x,h-.038,z,w+.241,.137,d+.22,coping)
  m.slab(x,h+.109,z,w-.074,d-.092,col,Skin.membrane)
}

/** Four separate dark banks, with a lane along the centre and between
 * the two stair cores on the roof of 博士后公寓. */
function postdoc(m:Model){
  landing(m,-1.349,-.939,6.128,7.132,2.076,0x938b7f)
  landing(m,2.306,3.933,4.465,2.492,1.408,0x8e8678)
  for(const [x,z,cols] of [[-20.238,-4.896,4],[-20.238,4.997,4],[5.624,-4.896,4],[13.927,5.647,2]]){
    for(let j=0;j<cols;j++){
      const u=x+j*4.197
      m.box(u,.069,z,3.882,.513,6.487,0x706d63,Skin.metal)
      m.slab(u,.589,z,3.76,6.353,0x4d6268,Skin.panel)
      for(const k of [-1,1])m.box(u+k*1.878,.549,z,.128,.137,6.406,0xe0dccc)
      m.detail(()=>{
        for(let k=-2;k<=2;k++)m.slab(u,.604,z+k*1.076,3.824,.064,0xa0aaa4)
      })
    }
  }
}

export function westRoof(m:Model,b:Block){
  const {kind,roof}=b.style.local!
  switch(kind){
    case 'westOne':return cornerHip(m,roof)
    case 'westFour':
      landing(m,-26.747,-2.621,6.061,9.017,1.079,0x736e64)
      landing(m,-26.581,-8.124,5.655,3.055,2.031,0x66635a)
      m.slab(-5.854,.091,2.775,32.55,13.151,0x676054,Skin.membrane)
      m.slab(20.435,.088,3.075,18.699,13.935,0x5a594e,Skin.membrane)
      break
    case 'westStaff':
      landing(m,18.091,-3.003,6.719,5.052,1.824,0xc9c5b5)
      for(let j=-7;j<=7;j++)m.slab(-2.886+j*2.367,.084,0,.061,11.274,0x959385)
      break
    case 'westTwo':
      landing(m,-5.192,1.311,28.837,13.672,1.149,0xe2daca)
      landing(m,-24.268,.202,7.847,11.302,.861,0xdacdb8)
      landing(m,21.288,-1.249,5.147,6.871,2.363,0x665f54)
      m.box(12.595,.075,-3.46,4.372,1.286,6.091,0xd6ccbd,Skin.panel)
      break
    case 'staff49':
      landing(m,8.789,-4.226,4.927,3.918,1.683,0x716b5e)
      break
    case 'staff55':
      for(const u of [-12.617,1.451,16.752])landing(m,u,-2.743,4.095,3.395,1.528,0x777368)
      break
    case 'postdoc':return postdoc(m)
  }
}

export function residenceFront(m:Model,b:Block,e:Block['edges'][number]){
  const {kind,bay,wall}=b.style.local!
  const {y,h,pitch,floors}=b,w=e.width,n=Math.round(w/bay)
  const wing=e.frame.c>.73||kind==='staff55'&&e.frame.s>.9||kind==='staff49'&&e.frame.s<-.9
  // The postdoctoral residence has three projecting bays, each only
  // ten metres across. Short returns between them remain solid.
  const bank=kind==='postdoc'&&Math.abs(e.frame.c)>.93&&w>4.5
  const main=wing&&(w>17||bank&&w>8),balconies=main&&kind!=='westUnion'
  const end=w<17&&!bank&&!(kind==='westOne'&&w>14)
  if(end){
    m.wall(0,y,0,w,h-y,wall,Skin.ceramic)
    const stair=b.doors.find(d=>d.wall===e)
    if(stair)for(let i=1;i<floors;i++){
      const base=y+pitch*i+.539
      m.wall(stair.center,base,.021,2.423,1.934,0x827866,Skin.panel)
      m.wall(stair.center,base+.097,.038,2.24,1.739,0x5a6467,Skin.glass,3,1)
      m.box(stair.center,base-.082,.082,2.591,.136,.269,coping)
    }
  }else{
    windowBays(m,b,e,n,balconies?Skin.loggia:Skin.facade,wall)
    for(let j=1;j<floors;j++){
      const level=y+pitch*j
      m.box(0,level-.157,balconies?.228:.079,w,.161,balconies?.525:.19,coping,Skin.panel)
      if(balconies)m.detail(()=>m.box(0,level+.858,.441,w-.05,.077,.093,rail))
    }
    if(balconies)m.detail(()=>{
      for(let i=0;i<=n;i++){
        const x=w*(i/n-.5)
        if(kind==='westTwo'&&i%2)continue
        m.box(x,y+pitch-.138,.207,.128,h-y-pitch+.218,.483,coping,Skin.panel,.826)
      }
    })
  }
  m.box(0,h-.211,.186,w+.073,.241,.453,coping,Skin.panel)
}
