import { glazing } from './fusionGlass.ts'
import { Model, Skin } from './mesh.ts'
import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import {
  fusion as f, fusionBase, fusionRect, fusionPosts, doors,
  west as w,east as e,north as n,south as s,spine as a,step as b,
  lobby as c,corner as g,back as r,throat as t,innerS as v,innerN as u,
  lowerDeck as l,midDeck as h,upperDeck as top,
} from './fusionPlan.ts'

const frost=0xe3e7e2,alu=0xcfd5d1,roof=0xb5b5ae

// y is the finish level of the slab. Let it carry a real underside.
// The south range above the forecourt is open for two-way pedestrian access.
function slab(m:Model,x:number,right:number,z:number,end:number,y:number,d=.311){
  m.box((x+right)*.5,y-d,(z+end)*.5,right-x,d,end-z,frost,Skin.panel)
  m.slab((x+right)*.5,y+.014,(z+end)*.5,right-x-.057,end-z-.057,roof,Skin.membrane)
}
function hall(m:Model){
  const y=-.773
  glazing(m,w,s,a,s,y,l,5)
  glazing(m,a,s,a,t,y,l,5,'recess')
  glazing(m,a,t,c,t,y,l,5,'recess')
  glazing(m,c,t,c,s,y,l,5,'recess')
  glazing(m,c,s,b,s,y,l,5)
  glazing(m,b,s,b,g,y,l,5)
  glazing(m,b,g,e,g,y,l,5)
  glazing(m,w,n,w,s,y,l,5)
  glazing(m,e,n,w,n,y,l,5)
  // The east bar overhangs the colonnade at grade.
  const shelf=5.218
  glazing(m,e,g,e,6.218,y,shelf,1)
  glazing(m,e,6.218,r,6.218,y,shelf,1,'recess')
  glazing(m,r,6.218,r,-25.947,y,shelf,1,'recess')
  glazing(m,r,-25.947,e,-25.947,y,shelf,1,'recess')
  glazing(m,e,-25.947,e,n,y,shelf,1)
  glazing(m,e,g,e,n,shelf,l,4,'pleat')
  slab(m,r,e,-25.947,6.218,shelf,.217)
  slab(m,b,e,n,g,l)
  slab(m,a,b,u,t,l)
  slab(m,c,b,t,v,l)
  // The aperture continues up through part of the middle court.
  for(const z of fusionPosts)
    m.box(36.297,y,z,.667,shelf-y,.74,alu,Skin.panel)
}

function arms(m:Model){
  // Unbroken west spine, two distinct returns to the east. The middle
  // deck over the south approach closes the passage only overhead.
  glazing(m,w,s,b,s,l-.127,h,5,'pleat')
  glazing(m,b,s,b,v,l-.127,h,5)
  glazing(m,b,v,a,v,l-.127,h,5,'upper')
  glazing(m,a,v,a,u,l-.127,h,5,'recess')
  glazing(m,a,u,b,u,l-.127,h,5,'upper')
  glazing(m,b,u,b,n,l-.127,h,5)
  glazing(m,b,n,w,n,l-.127,h,5,'pleat')
  glazing(m,w,n,w,s,l-.127,h,5,'upper')
  slab(m,a,c,v,s,l,.379)
  slab(m,a,b,v,s,h)
  slab(m,a,b,n,u,h)
  for(const [z,end] of [[v,s],[n,u]]){
    for(const side of [z,end])m.box((a+b)*.5,h+.009,side+(side===z?.137:-.137),b-a,.204,.264,frost,Skin.metal)
    m.box(b-.111,h+.014,(end+z)*.5,.229,.198,end-z,alu,Skin.metal)
  }
}

function tower(m:Model){
  glazing(m,w,s,a,s,h,top,6,'end')
  glazing(m,a,s,a,n,h,top,6,'upper')
  glazing(m,a,n,w,n,h,top,6,'end')
  glazing(m,w,n,w,s,h,top,6,'upper')
  slab(m,w,a,n,s,top)
  for(const x of [w+.117,a-.117])m.box(x,top+.01,.01,.24,.521,s-n,alu,Skin.metal)
  for(const z of [n+.12,s-.12])m.box((w+a)*.5,top+.014,z,a-w,.516,.243,frost,Skin.metal)
}

function equipment(m:Model){
  // Twin L-shaped stair enclosures above the west range.
  const room=(x:number,z:number,width:number,depth:number,height:number)=>{
    m.platform(x,top+.007,z,width,height,depth,alu,Skin.panel,0xc3c2b9,Skin.membrane)
    m.detail(()=>m.wall(x,top+.297,z+depth*.5+.019,width*.856,height*.71,0x79807a,Skin.louver))
  }
  room(-19.895,-20.629,13.566,11.372,3.228)
  room(-28.244,-22.585,3.273,7.46,3.182)
  room(-30.375,8.16,6.855,10.668,3.065)
  room(-27.416,1.568,12.725,4.447,3.127)
  room(-31.732,18.647,4.161,7.13,1.684)
  room(-31.787,-15.478,5.557,4.721,1.526)
  for(const z of [23.646,-23.618]){
    const low=h+.017,height=4.513,x=z>0?15.517:14.741,width=9.428,depth=17.071
    m.platform(x,low,z,width,height,depth,0x6c8484,Skin.louver,0xbbbcb4,Skin.membrane)
    glazing(m,x+width*.5+.023,z+depth*.5,x+width*.5+.023,z-depth*.5,low,low+height,1,'screen')
    if(z<0)for(const dz of [-3.337,3.42])
      m.slab(x+.438,low+height+.015,z+dz,6.757,5.693,0x616765,Skin.grille)
  }
  m.detail(()=>{
    for(const z of [-28.829,20.722])for(let i=0;i<=13;i++)
      m.box(30.871,l+.044,z+i*.529,12.672,.38,.126,0xdde0d6,Skin.metal)
    m.box(1.136,l+.096,-3.084,4.67,1.31,3.904,0xc6c8c1,Skin.panel)
  })
}

export function fusionCentre(m:Model,relief:Relief){
  m.at(f.x,fusionBase,f.z,f.yaw,()=>{
    hall(m)
    arms(m)
    tower(m)
    equipment(m)
    portals(m)
  })
  for(const [left,right,z,end] of [
    [-42,26.443,33.14,40.41],[-11.981,14.086,9.072,33.137],
    [21.266,37.477,24.871,33.138],[37.48,44.891,-33.165,33.265],
    [31.872,37.475,-26.2,6.255],[44.893,53.13,-13.034,-4.474],
    [44.894,52.814,16.347,21.016],[-13.384,11.394,40.423,49.962],[-42,-37.014,-33.168,33.133],
    [-42.101,39.15,-36.378,-33.174],
  ])pave(m,relief,fusionRect(left,right,z,end),.103,0xc2c2ba,Skin.paving)
}

function portals(m:Model){
  function door(x:number,z:number,turn:number,width:number){
    m.at(x,0,z,turn,()=>{
      m.box(0,4.207,1.637,width+.763,.178,3.496,frost,Skin.panel)
      m.box(0,4.114,1.671,width+.42,.123,3.515,0x747f7e,Skin.metal)
      m.wall(0,.033,.195,width,4.102,0x304b51,Skin.curtain,6,2)
      for(let i=-2;i<=2;i++)m.box(i*width/4,-.176,.233,.138,4.402,.142,alu,Skin.metal)
      for(const t of [-1,1]){
        m.box(t*(width/2-.127),-.217,3.018,.139,4.378,.144,alu,Skin.metal)
        m.box(t*.116,.98,.321,.048,1.069,.053,frost,Skin.metal)
      }
      m.box(0,2.813,.24,width,.176,.161,alu,Skin.metal)
    })
  }
  for(const portal of doors)door(...portal)
  m.box(.423,-.398,39.027,11.731,.505,1.858,0x6f7968,Skin.granite)
  m.box(.421,.081,39.243,11.558,.308,1.619,0x618052,Skin.lawn)
  m.detail(()=>{
    for(const y of [.714,1.841])m.box(.408,y,38.663,10.578,.057,.111,0x35505a,Skin.metal)
    for(let j=-4;j<=4;j++)m.box(.398+j*1.233,.256,38.682,.054,1.774,.088,0x4a6d72)
  })
  for(const [row,y] of [[0,1.748],[1,.856]]){
    const words=row?'科教融合协同创新基地':'中科院－武汉大学'
    const span=row?10.272:8.205
    m.label(.405,y-.028,38.821,span,.825,words,'#273f4a','transparent')
    m.label(.398,y,38.914,span,.823,words,'#f4f7f3','transparent')
  }
}
