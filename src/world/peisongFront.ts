import { sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { peisong } from './peisongPlan.ts'
import { piercedFace } from './villaMasonry.ts'

export const grey=0xb4b0ad,plaster=0xf8f7f4,joinery=0x29292e
const {pitch,x:axis}=peisong
type Light=[number,number,number,number]

function light(m:Model,x:number,h:number,w:number,d:number,curtain:boolean){
  const r=w/2,head=h+d,g=-.114
  for(const s of sides){
    const u=x+s*r
    m.quad([u,h,g],[u,h,0],[u,head,0],[u,head,g],0xa29a94,Skin.lime)
  }
  m.quad([x-r,h,0],[x+r,h,0],[x+r,h,g],[x-r,h,g],0xd9d3cb,Skin.lime)
  m.quad([x-r,head,g],[x+r,head,g],[x+r,head,0],[x-r,head,0],0x605856)
  m.wall(x,h,g,w,d,joinery)
  const transom=d*.64
  m.wall(x,h+transom+.039,g+.011,w-.094,d-transom-.137,0x9cabb7,Skin.glass)
  for(const s of sides){
    const u=x+s*w*.239
    m.wall(u,h+.044,g+.012,r-.089,transom-.081,curtain?0x8f9ca4:0x596b77,Skin.glass,1,1,.858)
    if(curtain)m.wall(u+.071*s,h+.046,g+.017,r-.241,transom-.09,0xdbd4cb,Skin.grille,5,1)
  }
  m.detail(()=>{
    m.box(x,h+transom-.029,g+.049,w,.062,.064,0x414042)
    m.box(x,h+.034,g+.053,.048,transom-.053,.059,0x494750)
    m.box(x,h-.046,-.033,w+.038,.048,.172,0xd6cebe)
    m.box(x,h+d-.083,g+.044,w,.067,.064,joinery)
    for(const s of sides){
      m.wall(x+s*(r-.023),h+.033,g+.085,.046,d-.065,joinery)
      if(h>9)m.wall(x+s*(r-.132),h+.061,g+.026,.149,transom-.154,0x9eacb7,Skin.louver)
    }
  })
}

// The bronze pair above the porch opens onto the narrow flat deck.
function upperDoor(m:Model){
  m.box(axis,5.283,.036,1.597,1.461,.126,0x564546)
  m.box(axis,5.342,.11,1.522,1.348,.045,0x9d857f)
  m.wall(axis,5.378,.135,1.427,1.27,0x4c3f44)
  for(const s of sides){
    const u=axis+s*.347
    m.wall(u,5.411,.142,.666,1.186,0x9c8380)
    m.wall(u,5.441,.157,.418,.983,0x594849)
    m.wall(u,5.472,.172,.349,.883,0x7a6b69,Skin.channelGlass)
    m.detail(()=>{
      m.box(axis+s*.745,5.484,.146,.031,1.21,.031,0x4f4441)
      m.box(u,6.388,.165,.422,.024,.029,0xd5b6a2)
      m.box(u,6.19,.171,.356,.031,.028,0x534243)
    })
  }
}

// The sun shades are open on the underside. Twelve narrow strips return
// along the sides, casting separate shadows on the wall behind them.
function cage(m:Model,x:number){
  const y=7.883,w=1.208,r=w/2,h=1.283,z=.68,steel=0x797878
  m.box(x,y+h-.054,z,w,.054,.058,0x4c4d4d)
  for(const s of sides){
    m.box(x+s*(r-.023),y,z,.046,h,.05,0x56585a)
    m.box(x+s*(r-.023),y+h-.053,.387,.046,.053,.547,steel)
  }
  m.detail(()=>{
    for(let i=0;i<12;i++){
      const v=y+i*.102
      m.quad([x-r,v,z+.026],[x+r,v,z+.026],[x+r,v+.059,z+.018],[x-r,v+.059,z+.018],steel)
      m.quad([x-r,v+.059,z+.018],[x+r,v+.059,z+.018],[x+r,v+.046,z-.031],[x-r,v+.046,z-.031],0xa5a29f)
      for(const s of sides){
        const u=x+s*r
        m.quad([u,v,.118],[u,v,z+.012],[u,v+.059,z+.012],[u,v+.059,.118],steel)
      }
    }
  })
}

export function peisongFront(m:Model,eaves:number){
  const windows:Light[]=[]
  for(let i=-5;i<=4;i++){
    const x=axis+i*pitch+(i===-5?.251:0)
    if(Math.abs(i)>1)windows.push([x,1.538,1.195,2.201])
    if(i!==0)windows.push([x,5.026,1.195,2.665])
    windows.push([x,9.412,1.195,2.227])
  }
  const entry:Light=[axis+pitch,.49,1.832,2.604]
  piercedFace(m,-14.447,15.627,eaves,grey,[...windows,entry],undefined,Skin.lime)
  for(const [l,r] of [[-14.447,entry[0]-.916],[entry[0]+.916,15.627]]){
    m.wall((l+r)/2,-.818,.008,r-l,1.917,0x978e83,Skin.granite)
    m.box((l+r)/2,1.096,.027,r-l,.147,.119,plaster)
  }
  m.box(.59,9.114,.061,30.087,.167,.175,plaster)
  for(const [x,y,w,d] of windows)light(m,x,y,w,d,y<9?x<axis-.01:x<axis-5)
  upperDoor(m)
  for(let i=-5;i<4;i++){
    const u=axis+(i+.5)*pitch
    m.box(u,1.206,.049,1.272,10.436,.168,plaster,Skin.render,.956)
    m.box(u,11.618,.424,.273,eaves-11.523,.897,0xeee9e4)
    if(Math.abs(i+.5)<1.75)cage(m,u)
    else{
      for(const y of [.198,3.838,7.883]){
        const h=y>7?1.28:1.107
        m.box(u,y,.354,1.217,h,.714,0x9c9b97,Skin.louver,.88,true)
      }
      m.column(u+.684,.094,.194,.047,11.704,0xe2dcca,7)
    }
  }
}
