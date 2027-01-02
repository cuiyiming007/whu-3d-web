import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { hippedTiles, tileApron } from './campusEaves.ts'
import { northDorms, pathAxis, bed1, paved, landing1, entry1, gate1, steps1, rise1,
  tread1, break1, toe1, wall1 } from './songDormPlan.ts'
import { dormPitch as pitch, greyRoof, paint, blueBand, sand, clear, white, deep, sash, room,
  doubleRooms, acUnit, rainPipe, dormBlock } from './songDormWalls.ts'

const low=6*pitch+.753,high=low+pitch,slate=0x8f8881
const archHalf=3.827,spring=14.733,lintel=17.672,archGlass=0x3a536d
const north=6.844,south=-10.071,outer=41.04

// The window and the front of the porte-cochère share an axis, but have
// different rises. Run the mullions right up to the curved head.
function crownGlass(m:Model){
  const arc=(x:number)=>spring+2.491*Math.sqrt(Math.max(0,1-(x/archHalf)**2))
  const n=30
  for(let j=0;j<n;j++){
    const a=archHalf*(2*j/n-1),b=archHalf*(2*(j+1)/n-1)
    const l=arc(a),r=arc(b)
    // Use one grid over the entire arch, including the narrow tips.
    const k=m.index()
    const vertex=(x:number,y:number,u:number)=>m.vertex([x,y,.076],[0,0,1],archGlass,Skin.glass,u*6/n,(y-spring)/2.491)
    vertex(a,spring,j)
    vertex(b,spring,j+1)
    vertex(b,r,j+1)
    vertex(a,l,j)
    if(j+1<n)m.face(k,k+1,k+2)
    if(j>0)m.face(k,k+2,k+3)
    m.quad([a,l,.131],[b,r,.131],[b,lintel,.131],[a,lintel,.131],white,Skin.render,b-a,1)
    m.beam([a,l,.148],[b,r,.148],.071,deep,5)
  }
  m.wall(0,4.379,.076,archHalf*2,spring-4.379,archGlass,Skin.glass,6,5)
  m.wall(0,lintel,.071,archHalf*2,.853,0x738492,Skin.glass,6,1)
  line(7,archHalf*2,x=>m.box(x,4.3,.101,.066,arc(x)-4.3,.092,deep))
  for(let y=5.731;y<spring+.7;y+=1.92)m.box(0,y,.117,archHalf*2,.088,.105,deep)
  for(const s of sides)m.box(s*(archHalf+.268),3.211,.133,.531,15.487,.372,white,Skin.render)
}

function porch(m:Model){
  const z=gate1-entry1,edge=1.844,y=2.379
  m.wall(0,landing1,.032,6.043,2.477,deep)
  m.wall(0,landing1+.061,.068,5.923,2.282,clear,Skin.glass,6,1)
  line(7,5.972,u=>m.wall(u,landing1,.079,.077,2.36,sash))
  m.wall(0,landing1+1.927,.086,6.03,.073,sash)
  m.box(0,3.504,z*.5,8.089,1.331,z+.177,0xd2cbbb,Skin.granite)
  m.box(0,4.755,z*.5,8.343,.174,z+.298,white)
  for(const s of sides){
    m.box(s*3.641,landing1,z-.274,.504,2.906,.483,white,Skin.washed)
    m.box(s*(4.043+edge)/2,y,z*.5,4.055-edge,1.215,z+.182,sand,Skin.granite)
    m.box(s*2.949,y-.097,z*.5,2.315,.159,z+.35,white)
  }
  const a=(x:number)=>y+1.082*Math.sqrt(Math.max(0,1-(x/edge)**2))
  for(let i=0;i<18;i++){
    const l=edge*(i/9-1),r=edge*((i+1)/9-1),f=z+.091
    m.quad([l,a(l),f],[r,a(r),f],[r,3.527,f],[l,3.527,f],sand,Skin.granite,r-l,1)
    m.quad([l,a(l),.047],[r,a(r),.047],[r,a(r),f],[l,a(l),f],white)
    m.beam([l,a(l),f+.019],[r,a(r),f+.019],.101,white,6)
  }
  m.label(0,4.046,z+.138,6.937,.684,'工学部学生一舍','#49494a','transparent')
}

function stair(m:Model){
  const a=pathAxis,l=landing1
  m.box(a,-1.422,(entry1+gate1)/2,8.137,l+1.422,gate1-entry1,slate,Skin.granite)
  m.box(a,-1.753,gate1+.1645,8.252,l+1.581,.329,sand,Skin.granite)
  const begin=gate1+.329
  m.box(a,-2.218,(break1+begin)/2,11.741,2.218+paved,break1-begin,slate,Skin.paving)
  const bottom=paved-steps1*rise1
  m.box(a,bottom-.491,toe1+.212,10.87,.491,.452,slate,Skin.paving)
  for(let j=1;j<steps1;j++){
    const z=break1+(j-.5)*tread1,h=paved-j*rise1
    m.box(a,bottom-.47,z,10.863,h-bottom+.47,tread1,h>-.862?slate:0xa09991,Skin.granite)
    m.box(a,h-.051,z+tread1*.39,10.849,.053,.082,0xc9c3b3)
  }
  for(const sign of sides){
    const x=a+sign*5.669
    m.box(x,-2.524,break1-.836,.357,2.895,1.681,slate,Skin.washed)
    for(let i=0;i<steps1-1;i++){
      const u=break1+(i+.5)*tread1
      m.box(x,bottom-.491,u,.471,(steps1-i)*rise1+.642,tread1,slate,Skin.washed)
    }
    m.beam([x,.339,break1],[x,bottom+.313,toe1+.332],.145,sand,8)
  }
}

function tower(m:Model){
  dormBlock(m,0,0,2*wall1,entry1-south,high,.857)
  m.at(pathAxis,0,entry1,0,()=>{
    crownGlass(m)
    porch(m)
    for(const s of sides){
      const width=wall1-pathAxis*s-4.351
      m.at(s*(4.351+width/2),0,0,0,()=>doubleRooms(m,width-.191,2,6,.144))
      rainPipe(m,s*(4.351+width-.261),.011,low)
    }
  })
  m.at(0,0,south,Math.PI,()=>doubleRooms(m,37.971,5,6,.83,true))
  for(const s of sides){
    m.at(0,0,s>0?entry1:south,s>0?0:Math.PI,()=>{
      m.box(0,low-.501,.195,2*wall1-.155,.237,.592,blueBand)
      m.box(0,high-.434,.193,2*wall1+.141,.259,.698,blueBand)
      line(9,33.022,u=>room(m,u,low+.294,3.249,1.934,3,0x4e6069))
      for(let i=-4;i<=4;i++)m.box(i*4.128,low-.252,.142,.338,2.926,.437,paint)
    })
  }
  m.at(0,high+.112,0,0,()=>{
    hippedTiles(m,39.397,21.259,3.421,greyRoof,blueBand)
    for(const s of sides)line(6,21.351,x=>m.box(x,.739,s*7.665,.583,.843,.703,deep,Skin.louver))
  })
}

function arm(m:Model,s:number){
  const w=outer-wall1,x=s*(wall1+w/2),mid=(north+south)/2
  dormBlock(m,x,mid,w,north-south,low,.913)
  m.at(x,0,north,0,()=>{
    doubleRooms(m,w-.576,3,6,.119)
    m.box(0,low-4.612,.209,w-.186,.135,.528,sand)
    m.at(0,low-4.471,.565,0,()=>tileApron(m,w-.212,.623,.249,greyRoof,blueBand))
  })
  m.at(x,0,south,Math.PI,()=>doubleRooms(m,w-.492,3,6,.921,true))
  m.at(outer*s,0,mid,s*Math.PI*.5,()=>{
    for(const u of [-s*5.94,-s*1.214])for(let k=0;k<6;k++){
      room(m,u,k*pitch+1.183,1.745,1.633,2)
      if(k>0)acUnit(m,u+1.467,k*pitch+1.229)
    }
    const a=s*4.813
    for(let i=0;i<6;i++)room(m,a-1.16,i*pitch+.761,1.906,2.283,2)
  })
}

export function firstDormitory(m:Model){
  m.at(northDorms.x,bed1,northDorms.z,northDorms.yaw,()=>{
    stair(m)
    tower(m)
    for(const s of sides)arm(m,s)
  })
}
