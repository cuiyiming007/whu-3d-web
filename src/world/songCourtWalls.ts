import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { line, sides } from './details.ts'
import type { Block } from './contextPlan.ts'
import { acUnit, clear, deep, rainPipe, room, white } from './songDormWalls.ts'
import { home4, ninthShop } from './songCourtsPlan.ts'

type Edge=Block['edges'][number]
export const slate=0x535f68, soffit=0xd8d4c7, tile=0x555f60
const joints=0xada89a, plinth=0x707577, rail=0xc2bdb0

function coat(m:Model,b:Block,e:Edge,wall:number,stone:number,base:number,panels=false){
  const w=e.width,bottom=b.low-.673
  m.wall(0,bottom,0,w,base-bottom,stone,Skin.washed)
  m.wall(0,base,0,w,b.h+.514-base,wall,panels?Skin.smallSlip:Skin.render)
  m.box(0,base-.133,-.018,w+.054,.146,.187,shade(wall,.875))
  m.box(0,b.h-.182,-.041,w+.197,.227,.287,soffit)
}

// A row of ground-floor windows can become the basement halfway along
// these walls. Work per bay and include the width of the sill and grille.
function foot(b:Block,e:Edge,x:number,w:number){
  let h=b.low
  for(let k=-2;k<=2;k++){
    const p=e.frame.world(x+w*k/4,.122)
    h=Math.max(h,b.relief.meshHeight(...p))
  }
  return h
}

function rooms(m:Model,b:Block,e:Edge,count:number,colors:number[],margin=.42){
  const {n,entry}=b.style.song!
  const w=e.width-2*margin,dx=w/count,large=n>=15
  const doors=(n===15?[entry,ninthShop]:[entry]).map(p=>{
    const [u,v]=e.frame.local(p.frame.x,p.frame.z)
    return {u,close:Math.abs(v)<1&&Math.abs(u)<e.width*.5+.3,p}
  })
  line(count,w-dx,(x,i)=>{
    const y0=foot(b,e,x,dx)
    const door=doors.find(({close,u,p})=>close&&Math.abs(x-u)<p.width*.5+dx*.43)
    for(let j=-1;j<b.floors;j++){
      const y=b.y+j*b.pitch
      if(y+.716<y0||door&&y+.772<door.p.sill+3.765&&y+b.pitch>door.p.grade-.102)continue
      const central=door&&n>=15&&door.p!==ninthShop&&Math.abs(x-door.u)<3.414
      const color=colors[(i+Math.abs(j))%colors.length]
      if(large&&j>=(n===15?0:1)&&!central){
        pairedCasements(m,x,y,dx,color)
      }else{
        const w=dx*(central?.872:n===6?.562:large?.633:.481)
        const h=large?1.532:1.711
        room(m,x,y+.846,w,h,central?5:w>=1.543?3:2,color,n===6&&y<y0+1.974)
        if(!large&&y+.007>y0&&(n===6||i%5===2))acUnit(m,x+.096,y+.154)
      }
    }
    if(i>0&&i%4===1)rainPipe(m,x-dx/2,y0-.151,b.h-y0+.353)
  })
}

function pairedCasements(m:Model,x:number,y:number,w:number,color:number){
  for(const s of sides){
    room(m,x+s*w*.179,y+.87,w*.296,1.606,3,color)
    room(m,x+s*w*.416,y+.939,w*.072,1.502,1,clear)
  }
  m.detail(()=>{
    m.box(x,y+.292,.066,w*.694,.061,.152,rail)
    for(const s of sides)m.box(x+s*w*.338,y+.167,.033,.074,2.658,.139,soffit)
  })
}

export function earlyWall(m:Model,b:Block,e:Edge){
  const {n}=b.style.song!,w=e.width
  const six=n===6,four=n===4
  const paint=six?0xddd3c3:four?0xe7cd9a:0xe3d1aa
  coat(m,b,e,paint,six?0x887e73:0x96816c,b.y+(six?-.18:.431))
  // At the joints between 4 and 5/6 there is a party wall. Only
  // the exposed ends of the three blocks carry windows.
  const [u]=home4.frame.local(e.frame.x,e.frame.z)
  const joint=Math.abs(Math.abs(u)-40.053)<.434&&w<16
  if(joint||w<4)return
  if(n===5&&e.frame.s<-.832&&w<10)return
  if(n===6&&e.frame.c>.89&&w<7)return
  const count=Math.max(1,Math.round(w/(six?3.754:3.652)))
  rooms(m,b,e,count,six?[0x61747b,0x6d8085,0x50606a]:[0x627279,0x535f67,0x56636a])
  if(four&&w>39&&e.frame.c>0){
    const mid=Math.sign(u)*-1*(w/2-11.334)
    for(const t of [-.147,.147])rainPipe(m,mid+t,b.low,b.h-b.low+.158)
  }
  m.detail(()=>{
    for(const j of [2,4])m.wall(0,b.y+j*b.pitch-.373,.012,w,.052,joints)
    m.box(0,b.h-.441,-.278,w+.482,.261,1.326,shade(paint,.938))
  })
}

export function southernWall(m:Model,b:Block,e:Edge){
  const {n}=b.style.song!,w=e.width
  coat(m,b,e,n===15?0xdeddd5:0xe0dcd0,plinth,n===15?b.y+2.87:b.y+b.pitch-.116,true)
  if(w<6.34)return
  const end=Math.abs(e.frame.c)<.45
  if(end&&n!==15){
    for(const s of sides)rainPipe(m,s*w*.406,b.low-.473,b.h-b.low+.661)
    return
  }
  const count=Math.max(1,Math.round(w/(end?4.216:7.828)))
  rooms(m,b,e,count,[0x54636a,0x5d6c70,0x66767a],.734)
  for(let j=1;j<b.floors;j++)
    m.wall(0,b.y+j*b.pitch-.094,.009,w,.056,0xc4c0b8)
  if(w>23)for(let i=1;i<count;i++){
    const u=(w-1.468)*(i/count-.5)
    m.wall(u,b.y+b.pitch,.013,.048,b.h-b.y-b.pitch,joints)
  }
}

export function northWall(m:Model,b:Block,e:Edge){
  const {n,entry}=b.style.song!,w=e.width,f=e.frame
  const twelve=n===12
  const [u,v]=entry.frame.local(f.x,f.z)
  const court=!twelve&&Math.abs(u)<12.8&&v<14.91&&v>-.568
  const open=n===10&&(court&&w>10.7||f.c<-.97&&w>27)
  const paint=twelve?0xded7cc:n===9?0xe5dfd1:0xd4c8b8
  coat(m,b,e,paint,0x918777,b.y+.343,true)
  if(twelve&&Math.abs(u)<4&&v> -2)return
  if(twelve){
    if(w>14)stripWindows(m,b,e,paint,true)
    else if(w>6.4)rooms(m,b,e,2,[clear,0x62737a],.62)
  }else if(open)gallery(m,b,e)
  else if(w>=12.04)stripWindows(m,b,e,paint,false)
  else if(w>8.273){
    for(let i=1;i<b.floors;i++)m.wall(0,b.y+i*b.pitch,.026,w,.052,joints)
    rainPipe(m,w*.393,b.low,b.h-b.low)
  }
  if(court&&Math.abs(v)<.61)for(const s of sides)
    m.box(s*2.843-u,b.y,.124,.329,b.h-b.y,.416,white)
}

function stripWindows(m:Model,b:Block,e:Edge,paint:number,twelve:boolean){
  const width=e.width-.743
  const n=Math.max(2,Math.round(width/(twelve?4.548:3.791))),dx=width/n
  const {entry}=b.style.song!,[du,dv]=e.frame.local(entry.frame.x,entry.frame.z)
  line(n,width-dx,(x,i)=>{
    const g=foot(b,e,x,dx+.088)
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch
      if(y+.717<g||!j&&Math.abs(dv)<1&&Math.abs(x-du)<(entry.width+dx)/2)continue
      const wide=!twelve||i%2===0
      room(m,x,y+.891,dx*(wide?.951:.609),1.677,wide?4:3,wide?0x71828a:0x607178)
      if(twelve&&i%2&&y+.228>g)acUnit(m,x+.437,y+.147)
    }
    if(i%3===1)rainPipe(m,x+dx/2,g-.112,b.h-g+.327)
  })
  for(let j=1;j<b.floors;j++){
    const y=b.y+j*b.pitch
    m.wall(0,y-.251,.013,e.width,.031,joints)
    if(!twelve)m.box(0,y+.689,.055,e.width,.162,.21,shade(paint,.881))
  }
}

// The front parapet, return walls and the sliding doors behind them are
// independent surfaces. A side view into the corner should reveal the gap.
function gallery(m:Model,b:Block,e:Edge){
  const w=e.width-.419,count=Math.round(w/3.82),span=w/count
  const {entry}=b.style.song!,[du,dv]=e.frame.local(entry.frame.x,entry.frame.z)
  for(let j=0;j<b.floors;j++){
    const y=b.y+j*b.pitch
    line(count,w-span,(x,i)=>{
      if(j===0&&(y+.407<foot(b,e,x,span)||Math.abs(dv)<1&&Math.abs(du-x)<(entry.width+span)/2))return
      m.wall(x,y+.118,.018,span,b.pitch-.117,0x68645f,Skin.render)
      m.at(x,y,.029,0,()=>room(m,.163,.235,span*.681,2.273,4,deep))
      if(j===0)return
      m.detail(()=>{
        m.box(x,y+.136,.679,span,.078,1.244,0x9b958a)
        if(i%2)acUnit(m,x-1.184,y+.267)
      })
    })
    if(!j)continue
    m.box(0,y-.138,.756,w,.266,1.665,0xcfc3b1,Skin.washed)
    m.box(0,y+.091,1.458,w,1.049,.193,0xd7cbbb,Skin.smallSlip)
    m.box(0,y+1.097,1.448,w+.052,.091,.294,rail)
    line(count+1,w,(x,i)=>{
      if(i===0||i===count||i%3===2)
        m.box(x,y+.091,.774,.197,b.pitch-.169,1.493,0xd2c4b0,Skin.render)
      else m.detail(()=>m.box(x,y+1.135,.649,.085,1.901,1.139,0xaca698))
    })
  }
  m.box(0,b.h-.164,.843,w+.31,.239,1.873,0xcec5b5,Skin.washed)
}
