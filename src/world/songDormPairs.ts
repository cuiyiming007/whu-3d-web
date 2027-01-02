import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { hippedTiles, tileApron } from './campusEaves.ts'
import { northDorms, bed1 } from './songDormPlan.ts'
import { dormPitch as pitch, greyRoof, paint, blueBand, sand, doubleRooms, room,
  acUnit, rainPipe, dormBlock } from './songDormWalls.ts'

const low=6*pitch+.715,high=low+pitch,north=6.804,cross=-10.072

function straight(m:Model,w:number,n:number,rear:boolean,renovated:boolean){
  doubleRooms(m,w-.648,n,6,rear?.691:.098,rear||renovated)
  if(!rear&&!renovated){
    m.at(0,low-4.676,.612,0,()=>tileApron(m,w-.877,.662,.272,greyRoof,blueBand))
  }else if(renovated){
    for(let j=1;j<6;j++)m.wall(0,j*pitch+.521,.026,w-.041,.032,0xafa896)
  }
  for(const sign of sides)rainPipe(m,sign*(w/2-.247),.11,low-.362)
}

function head(m:Model,width:number,stair:number,entrance:boolean){
  const centre=stair*(width/2-3.38)
  m.box(centre,0,.097,6.654,low+.149,.443,paint,Skin.render)
  m.box(centre,low-.011,.197,6.913,1.053,1.053,sand,Skin.render)
  m.box(centre,low+.933,.074,7.239,.219,1.509,0xe8e6db)
  m.at(centre,0,.319,0,()=>{
    for(let i=0;i<6;i++)if(i||!entrance)room(m,0,i*pitch+.738,1.871,2.636,3,0x476072)
    if(entrance){
      m.wall(0,.081,.023,2.914,2.816,0x3d484a,Skin.glass,4,1)
      m.box(0,2.849,.414,5.731,.375,1.473,paint,Skin.render)
      m.box(0,-.014,.495,5.423,.152,1.035,0xada69b,Skin.granite)
    }
  })
  for(let i=0;i<6;i++){
    const u=-stair*3.425
    room(m,u,i*pitch+1.057,1.524,1.692,2)
    acUnit(m,u-stair*1.367,i*pitch+.776)
  }
}

// No. 2 and No. 3 turn at opposite ends of the green. Their square
// corner towers are a floor higher than the two adjoining flat slabs.
function pairedWing(m:Model,s:number){
  const west=s>0
  const outer=west?95.513:98.271,edge=west?79.923:83.313
  const inner=west?51.966:52.258,back=west?-36.331:-34.355
  const span=outer-edge,mid=(edge+outer)/2,run=edge-inner,x=s*(inner+run/2),z=(cross+north)/2
  const w=north-cross,length=cross-back,y=(back+cross)/2
  dormBlock(m,x,z,run,w,low,.918)
  dormBlock(m,s*mid,y,span,length,low,.978)
  dormBlock(m,s*mid,z,span,w,high,.964)
  m.at(x,0,north,0,()=>straight(m,run,4,false,!west))
  m.at(x,0,cross,Math.PI,()=>straight(m,run,4,true,!west))
  m.at(s*mid,0,north,0,()=>straight(m,span,2,false,false))
  m.at(outer*s,0,z,s*Math.PI/2,()=>straight(m,w,2,false,false))
  m.at(outer*s,0,y,s*Math.PI/2,()=>straight(m,length,3,false,!west))
  m.at(edge*s,0,y,-s*Math.PI/2,()=>straight(m,length,3,true,!west))
  m.at(inner*s,0,z,-s*Math.PI/2,()=>head(m,w,-s,true))
  m.at(mid*s,0,back,Math.PI,()=>head(m,span,s,false))
  m.at(s*mid,high+.099,z,0,()=>hippedTiles(m,span+1.335,w+1.161,3.279,greyRoof,blueBand))
  for(const face of [0,s*Math.PI*.5]){
    const front=face===0
    const width=front?span:w
    m.at((front?mid:outer)*s,low,front?north:z,face,()=>{
      m.box(0,-.522,.162,width+.283,.347,.573,blueBand)
      m.box(0,pitch-.614,.196,width+.182,.265,.56,blueBand)
      for(const i of [-3,-1,1,3])room(m,i*width/8,.239,width/4-.61,1.88,3)
    })
  }
}

export function pairedDormitories(m:Model){
  m.at(northDorms.x,bed1,northDorms.z,northDorms.yaw,()=>{
    for(const s of sides)pairedWing(m,s)
  })
}
