import { Model, Skin } from './mesh.ts'
import { bay, east, front, joint, levels, panel, west, wing } from './urbanPlan.ts'
import { schoolWall } from './urbanIdentity.ts'
import { brace, brick, concrete, edge, lights, rail, shadow, shutter, wood } from './urbanParts.ts'

// Glazed walls and the floor edges do not have a common setback. A
// balcony projects by two metres in front of alternating classroom bays.
function classroom(m:Model,x:number,y:number,h:number,z:number,w:number,balcony:boolean){
  const reach=balcony?2.039:.422,face=z+reach
  m.box(x,y,-.093+z*.5,w,h,z+.186,brick,Skin.bond,.86)
  m.box(x,y-.413,z-.174,w,.433,.348+reach*2,concrete,Skin.panel,.87)
  m.wall(x,y+.016,z+.026,w-.443,h-.411,wood,Skin.louver,w,h)
  for(const s of [-1,1]){
    m.box(x+s*(w/2-.126),y,z+.03,.246,h,.54,concrete,Skin.panel,.9,true)
    shutter(m,x+s*(w/2-.644),y+.093,z+.065,.657,h-.573)
  }
  const sill=balcony?.174:.815
  lights(m,x,y+sill,z+.085,w-1.974,h-sill-.561,6)
  if(!balcony){
    m.wall(x,y+.111,z+.093,w-1.947,.664,wood,Skin.louver)
    return
  }
  m.wall(x-w*.34,y+.084,z+.101,w*.232,.662,wood,Skin.louver)
  rail(m,x,y+.019,face-.122,w-.105)
  for(const s of [-1,1])m.at(x+s*(w*.5-.097),y+.021,(face+z)*.5,s*Math.PI*.5,()=>rail(m,0,0,0,reach-.188))
}

function easternStudios(m:Model){
  levels.forEach((floors,i)=>{
    const x=joint(i+.5)
    const a=floors[0],z=front+(i<3?-.024:i<5?.09:.427)
    for(let j=0;j<floors.length-1;j++){
      const y=floors[j]
      const terrace=(i+j)%2===1||i>=6&&j<=1||i===8&&j===3
      classroom(m,x,y,floors[j+1]-y,z,bay,terrace)
      if((i+j)%3===1){
        const u=x+bay/2
        brace(m,u,y-.08,u-1.947,floors[j+1]-y-.06,z+.321,.481,.477)
      }
    }
    // Glazing below the studios follows the slope down to the lecture hall.
    const low=i<4?0:i===4?-1.62:i===5?-3.407:-4.681
    const v=i<4?5.07:8.43
    m.box(x,-6.412,v*.5-.09,bay,a+6.393,v+.18,brick,Skin.bond,.742,true)
    if(i<7)lights(m,x,low+.162,v+.025,bay-.746,a-low-.74,6)
    else shutter(m,x,low+.172,v+.029,bay-.92,a-low-.792)
    if(i===8)lights(m,x,low+.216,v+.108,4.2,3.383,4)
    m.box(joint(i),i<4?-1.765:-5.21,9.862,.519,a+(i<4?1.775:5.22),.553,concrete,Skin.panel,.84,true)
    if(i<4){
      const s=i%2?-1:1
      brace(m,joint(i),-.313,joint(i)+s*1.431,a+.115,9.855)
    }
    if(i===4||i===6||i===8)brace(m,joint(i),low-.235,joint(i)+1.839,a-low+.196,9.904)
  })
  m.box(east,-5.3,9.886,.528,25.006,.684,concrete,Skin.panel,.86,true)
  m.at(east+.013,0,0,Math.PI/2,()=>{
    for(const y of [0,6,10.5,15]){
      const z=y===0?6.858:6.181
      const w=y===0?4.871:8.711
      m.box(-z,y-.382,.889,w,.386,2.07,concrete)
      rail(m,-z,y,1.866,w-.096)
      if(y===15)lights(m,-z,y+.823,.046,w-.515,3.249,5)
      else lights(m,-z,y+(y===0?4.316:2.972),.046,w-.737,.911,5)
      m.box(-1.459,y,.052,.446,y?4.57:6,.42,concrete)
    }
    lights(m,-4.506,-4.417,.018,5.725,3.772,4)
    m.box(-6.115,-.426,.673,6.941,.316,1.747,concrete)
    brace(m,-8.599,10.46,-5.871,4.473,.204)
    brace(m,-8.599,-4.751,-6.083,4.721,.23)
  })
}

// Large blank wall on the court rather than a letter strip over the door.
// A short side opening and a pair of diverging supports are visible below.
function nameBay(m:Model){
  const w=(wing-panel)*2
  m.box(panel,5.17,5.425,w,9.976,10.908,concrete,Skin.panel)
  m.wall(panel,5.182,10.897,w-.05,9.942,0xd3d1c8,Skin.render,w,9.49,.887)
  schoolWall(m,wing-1.352)
  m.box(panel,5.118,9.029,w+.153,.237,3.923,edge)
  m.box(-32.466,-.607,8.884,.527,6.244,.662,concrete)
  brace(m,-32.46,.108,-30.022,5.618,8.871,.669,.622)
  m.at(wing+.029,0,5.366,Math.PI/2,()=>{
    for(const y of [6,10.5]){
      lights(m,0,y+.714,.001,8.889,3.265,7)
      m.box(0,y-.307,.121,10.86,.379,.553,concrete)
    }
  })
}

function westernStudios(m:Model){
  const end=-32.89,w=(end-west)/4
  m.box((west+end)/2,-5.334,4.531,end-west,11.36,9.438,brick,Skin.bond,.781,true)
  for(let i=0;i<4;i++){
    const x=west+w*(i+.5)
    lights(m,x,.235,9.284,w-.437,5.182,7)
    m.box(x,-1.78,9.277,w-.485,1.827,.21,shadow,Skin.panel)
    for(const y of [6,10.5])classroom(m,x,y,y===6?4.5:4.68,9.295,w,(i%2===1)===(y===10.5))
    m.box(west+i*w,-2.45,9.295,.513,8.506,.574,concrete,Skin.panel,.78,true)
    if(i%2===0)brace(m,west+i*w,6.065,west+i*w+2.103,4.284,9.639)
  }
  m.box((end+wing)/2,-5,3.07,wing-end,10.61,6.562,brick,Skin.bond,.769,true)
  lights(m,panel-.83,.195,6.386,w-.817,4.611,6)
  m.box(-31.284,5.477,4.151,2.817,9.652,8.728,brick,Skin.bond,.72,true)
  for(const y of [6,10.5])lights(m,-31.317,y+.481,8.54,1.414,3.591,1)
  nameBay(m)
  m.at(west-.021,0,0,-Math.PI/2,()=>{
    for(const y of [0,6,10.5]){
      m.box(4.518,y-.172,.411,9.571,.298,1.29,concrete)
      lights(m,3.967,y+.676,.037,5.282,y===0?4.214:3.223,4)
    }
  })
}

export function studios(m:Model){
  westernStudios(m)
  easternStudios(m)
}
