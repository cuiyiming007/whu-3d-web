import { line, sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { panel } from './stoneRelief.ts'
import { piercedFace, vault } from './villaMasonry.ts'
import { closedPorch, lime, ochre } from './villaJoinery.ts'
import { reveal } from './upperMasonry.ts'
import { shade } from './math.ts'
import { type Cross } from './crossPlan.ts'

const beam=0xa97b46

/** The deep lintel hides the top of the main door from the front walk.
 * The transom above the three recessed panels is visible at the landing. */
export function crossDoor(m:Model,x:number,y:number,w:number,light=false,glazed=true,right=true){
  m.at(x,y,0,0,()=>{
    const br=light?0xc3beb0:0x948d81
    const h=light?2.154:2.064,top=h+(glazed?.351:0)
    const c=light?0x46302a:0x532522,d=light?0x2c1e18:0x341e1d
    reveal(m,w,top,.227,br)
    m.wall(0,0,-.223,w,top,d)
    for(const s of sides)m.box(s*(w/2-.049),0,-.139,.097,top,.169,d)
    m.box(0,top-.081,-.104,w,.091,.107,d)
    m.box(0,h-.072,-.116,w,.072,.102,d)
    if(glazed)m.wall(0,h,-.173,w-.192,top-h-.076,0x364045,Skin.glass)
    m.box(0,.022,-.172,w-.209,h-.139,.066,c)
    m.box(0,0,-.05,w+.039,.046,.296,0x97897a,Skin.stone)
    const count=light?2:1,a=(w-.306)/count
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*a
      const fields=light?[[.147,.433],[.689,1.211]]:[[.156,.434],[.699,.263],[1.087,.871]]
      for(const [v,b] of fields){
        m.wall(u,v,-.125,a-.089,b,d)
        m.box(u,v+.039,-.105,a-.162,b-.088,.057,c)
        m.detail(()=>{
          m.wall(u,v+.059,-.073,a-.211,b-.126,d)
          m.wall(u,v+.074,-.068,a-.233,b-.155,c)
        })
      }
    }
    const s=right?1:-1
    m.box(s*(w/2-.177),.897,-.114,.064,.245,.052,0x866840)
    m.box(s*(w/2-.179),.922,-.06,.026,.181,.079,0xd6ba79)
    m.box(s*(w/2-.238),1.054,-.009,.148,.032,.042,0xd6ba79)
  })
}

function endWall(m:Model,p:Cross,brick:number){
  const {inner,half,level,upper,entry,leaf,wall,eave,enclosed}=p
  m.at(0,0,wall,0,()=>{
    const rows:[number,number,number,number][]=[[entry,level,leaf,enclosed?2.154:2.415]]
    if(!enclosed)rows.push([entry,upper,leaf,2.415])
    piercedFace(m,inner,half,eave,shade(brick,.662),rows)
    crossDoor(m,entry,level,leaf,enclosed,!enclosed,!enclosed)
    if(!enclosed)crossDoor(m,entry,upper,leaf)
    const u=entry+(enclosed?-1:1)*(leaf/2+.251)
    m.box(u,1.941,.041,.291,.422,.079,0x89322e)
    m.wall(u,1.953,.086,.276,.342,lime)
    m.detail(()=>line(4,.204,j=>m.wall(u,2.118+j,.088,.207,.01,0x826d5a)))
  })
}

// The brackets step out from the main beam on all six arches.
function consoleBracket(m:Model){
  m.at(0,0,0,-Math.PI/2,()=>{
    const v:[number,number][]=[[0,0],[.638,0],[.638,-.156],[.632,-.191],[.593,-.224],
      [.554,-.244],[.478,-.247],[.431,-.26],[.392,-.302],[.387,-.373],[0,-.373]]
    panel(m,v,-.121,.121,beam,0x956b3f,undefined,Skin.render,true)
  })
}

// Five bent pickets between posts. Only the second and fourth carry
// the round timber rail, the three others end at the two metal straps.
function openRail(m:Model,w:number){
  const iron=0xc4c4b9
  m.beam([-w/2,.877,0],[w/2,.877,0],.051,0x852332,10)
  for(const y of [.079,.692])m.box(0,y,0,w,.024,.028,iron)
  m.detail(()=>{
    line(5,w*2/3,(x,index)=>{
      const full=index%2!==0
      const a=[full?.001:.087,.143,.293,.45,.693,full?.869:.709]
      const p=[0,.023,.056,.049,0,0]
      for(let j=1;j<a.length;j++){
        const r=full?.012:.01
        m.beam([x,a[j-1],p[j-1]],[x,a[j],p[j]],r,iron,4)
      }
    })
  })
}

function arcade(m:Model,w:number,h:number,c:number,side:boolean){
  const d=.213,span=w/3,b=1.981
  m.box(0,-.158,.039,w+.41,.165,.321,beam)
  line(4,w,(x,i)=>{
    if(side&&i===0)return
    m.box(x,.002,-.042,d,b,d,ochre,Skin.render)
    m.box(x,b-.144,-.049,d+.057,.079,d+.047,0xab7f48)
    m.box(x,b-.076,-.049,d+.119,.068,d+.114,ochre)
    m.box(x,b,-.049,d,h-b,.235,c,Skin.bond)
    m.at(x,-.149,-.448,0,()=>consoleBracket(m))
  })
  for(const x of [-span,0,span])m.at(x,0,.068,0,()=>{
    vault(m,span-d,.235,c,ochre,true,h,b,b+.495,0x674937,.105)
    m.at(0,0,-.076,0,()=>openRail(m,span-d+.016))
  })
}

export function cornerPorch(m:Model,p:Cross,brick:number){
  const {inner:i,front:z,outer:r,depth:d,post,upper:y,level,ledge,half:a,wall,eave,enclosed}=p
  const x=(a+i)/2,v=z-d/2,w=a-i
  const trim=enclosed?lime:beam
  m.box((r+i)/2,-.234,v,r-i,level+.201,d,0x918878,Skin.ashlar)
  m.box((r+i)/2,level-.033,v,r-i,.033,d,enclosed?0xa69f92:0x95523a,enclosed?Skin.paving:Skin.ceramic)
  m.box(r-post/2,-.207,z-post/2,post,y+.207,post,brick,Skin.bond)
  m.box(r-post/2,-.207,wall+post/2,post,y+.207,post,brick,Skin.bond)
  m.box(r-post/2,-.231,v,post,ledge+.231,d,brick,Skin.bond)
  m.box(r-post/2,ledge-.103,v,post+.043,.103,d,trim)
  m.box((i+r)/2,y-.397,v,r-i,.35,d,trim,Skin.render)
  m.box((i+r)/2,y-.402,v,r-i-.085,.024,d-.148,0xe7e4d9)
  m.column(x,y-.478,v,.177,.076,0xae9c83,14)
  m.column(x,y-.503,v,.154,.028,0xfff6d8,14)
  m.box(x,y-.161,v,w,.161,d,trim,Skin.render)
  endWall(m,p,brick)
  m.at(i,0,v,Math.PI/2,()=>{
    const size=enclosed?1.745:1.089,h=enclosed?.967:1.329
    const u=.247,bottom=enclosed?1.748:1.659
    piercedFace(m,-d/2,d/2,eave,shade(brick,.734),[[u,bottom,size,h]])
    m.at(u,bottom,0,0,()=>{
      reveal(m,size,h,.137,brick)
      m.wall(0,0,-.135,size,h,0x432922)
      m.wall(0,.053,-.123,size-.117,h-.119,0x35424a,Skin.glass,2,1)
      m.box(0,0,-.074,.046,h,.075,0x4c271c)
      m.box(0,-.094,.009,size+.168,.094,.195,trim)
    })
  })
  if(enclosed){
    m.at(x,y,z,0,()=>closedPorch(m,w-.155,0,true))
    m.at(a-.017,y,v,Math.PI/2,()=>closedPorch(m,d-.138,0,false))
    m.box(x,eave-.403,v,w,.403,d,brick,Skin.bond)
    m.box(x,y-.146,z+.04,w+.08,.147,.177,lime)
    m.box(a-.021,y-.146,v,.177,.147,d,lime)
  }else{
    m.box(x,eave-.283,v,w,.284,d,brick,Skin.bond)
    m.box(x,eave-.309,v,w-.217,.034,d-.238,0xb7a595)
    m.column(x,eave-.368,v,.165,.063,0xc4bcb1)
    m.at(x,y,z-.016,0,()=>arcade(m,w-.075,eave-y,brick,false))
    m.at(a-.026,y,v,Math.PI/2,()=>arcade(m,d-.201,eave-y,brick,true))
  }
}
