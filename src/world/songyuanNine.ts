import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { song9 } from './songyuanRows.ts'
import { powerEntries } from './songyuanNineEntry.ts'
import { powerCourt } from './songyuanNineCourt.ts'
import { westTop,southTop,courtTop,wingTop,powerRoofs } from './songyuanNineRoof.ts'
import { cream,steel,stone,body,pane } from './songyuanCladding.ts'
import { west,east,north,bend,side,south,short,stub,spur,face,back,edge,returnX,gate9,lane9,main9 } from './songyuanNinePlan.ts'

const shade=0x56647b,alloy=0x959da7,pitch=3.641

function stack(m:Model,x:number,h:number,n=5,p=pitch,w=1.656,guard=false){
  for(let i=0;i<n;i++)pane(m,x,h+i*p,w,2.236,guard&&i<2)
}

// Alternating pairs of windows and boxed-in vertical louvres.
function cooling(m:Model,x:number,y:number,h:number,w=1.221){
  m.box(x,y,.362,w,h,.723,shade,Skin.louver)
  m.detail(()=>{
    for(const s of sides)m.box(x+s*w/2,y,.373,.077,h,.753,alloy,Skin.metal)
    for(let t=.014;t<h;t+=pitch)m.box(x,y+t,.739,w,.085,.117,alloy)
  })
}
function rear(m:Model,n:number,len:number,y:number,top:number){
  const gap=len/n
  line(n,len-gap,x=>{
    cooling(m,x,.731,top-1.092)
    for(const s of sides)stack(m,x+s*1.514,y,5,pitch,1.695)
  })
}

// Lawn side. Thirteen deep window reveals, a basement grille, and
// five uninterrupted bands except where the west porch interrupts them.
function lawn(m:Model){
  const span=bend-north,step=span/13,y=22.064,h=3.958
  m.at(west,0,north,-Math.PI/2,()=>{
    const door=gate9-north
    for(let i=0;i<13;i++){
      const x=(i+.5)*step
      const open=Math.abs(x-door)<6.124
      for(let j=0;j<5;j++){
        const b=y-h*(5-j)
        if(open&&!j)continue
        pane(m,x,b+1.286,step-.412,2.194,!j||j===2&&i<5,4)
        m.detail(()=>{
          const post=open&&j===1?7.088:b
          for(const s of sides)m.box(x+s*(step/2-.187),post,.243,.098,b+h-post,.512,stone)
          if(i===6&&j===2||i===10&&j===3)m.box(x-.584,b+.471,.514,1.024,.735,.498,stone,Skin.compressor)
        })
      }
      if(!open)pane(m,x,.214,step-.288,1.936,true,4)
    }
    for(let i=0;i<=13;i++){
      const low=Math.abs(i*step-door)<6.138?6.971:-.46
      m.box(i*step,low,.313,.193,y-low,.626,cream,Skin.panel)
    }
    m.box(span/2,y-.448,.336,span,.462,.722,cream,Skin.washed)
    for(let i=0;i<5;i++){
      const b=y-h*(5-i)
      const band=(l:number,r:number)=>{
        m.box((l+r)/2,b,.712,r-l,1.497,.477,steel,Skin.panel)
        m.wall((l+r)/2,b+.071,.962,r-l-.071,1.341,shade,Skin.louver,(r-l)*.779,1.449)
        for(let j=1;j<13;j++){
          const q=j*step
          if(q>l&&q<r)m.wall(q,b,.981,.138,1.467,alloy)
        }
      }
      if(i===0||i===1){
        band(0,door-6.133)
        band(door+6.133,span)
      }else band(0,span)
    }
  })
}

function lakeRange(m:Model){
  body(m,east,edge,back,face,courtTop)
  m.at(main9,0,face,0,()=>{
    const gap=6.104,wide=6.981
    for(let i=-9;i<=2;i++){
      const x=i<1?i*gap-wide/2:(i-1)*gap+wide/2
      cooling(m,x,i===0||i===1?5.992:i===2?5.747:.511,
        courtTop-(i===0||i===1?6.403:i===2?6.142:.918),1.296)
      for(const s of sides){
        if(i===0&&s===1||i===1&&s===-1||i===-9&&s===-1)continue
        const cut=i===2||i===1&&s===1
        for(let j=(cut?1:0);j<5;j++){
          const u=x+s*1.548
          if(!j&&Math.abs(u)<4.738)continue
          pane(m,u,2.328+j*pitch,1.694,2.327,j<2)
        }
      }
    }
    for(let j=0;j<4;j++)pane(m,0,5.969+j*pitch,5.468,2.334,!j,6)
    m.box(8.639,-.38,1.941,5.578,6.075,3.882,cream,Skin.panel)
    m.box(8.617,5.634,2.024,5.873,.519,4.156,0xede4d3,Skin.panel)
    m.at(8.523,0,3.882,0,()=>pane(m,0,1.369,2.009,2.418,true))
  })
  m.at((east+edge)/2,0,back,Math.PI,()=>rear(m,13,edge-east-.891,2.307,courtTop))
  m.at(edge,0,(face+back)/2,Math.PI/2,()=>line(5,11.418,x=>stack(m,x,2.283)))
  body(m,returnX,edge,face,-76.37,wingTop)
  m.at((edge+returnX)/2,0,-76.37,0,()=>{
    line(4,9.081,x=>stack(m,x,1.271,3,4.146))
  })
  m.at(returnX,0,face,-Math.PI/2,()=>{
    m.wall(5.874,.05,.057,3.227,3.971,0x8b9593,Skin.louver)
    for(const x of [2.437,5.859])stack(m,x,6.163,2,4.304)
  })
  m.at(edge,0,-80.171,Math.PI/2,()=>line(2,3.474,x=>stack(m,x,1.421,3,4.394)))
}

function southRange(m:Model){
  body(m,85.024,short,side,south,southTop)
  m.at(lane9,0,south,0,()=>{
    for(let i=0;i<11;i++){
      const x=-2.217+3.536*i
      const first=i<2?1:0
      for(let j=first;j<5;j++){
        pane(m,x,3.718+j*3.485,3.046,2.434,j===0||j===1&&i<3,3)
      }
    }
    for(let j=0;j<5;j++){
      const gap=j<2?4.263:0
      const band=(x:number,w:number)=>m.box(x,2.014+j*3.481,.392,w,1.462,.776,shade,Skin.louver)
      band((gap+35.834)/2,35.834-gap)
      if(gap)band(-(gap+4.981)/2,4.981-gap)
      else band(-2.384,4.768)
    }
  })
  m.at((east+stub)/2,0,side,Math.PI,()=>rear(m,4,stub-east-.716,3.281,southTop))
  body(m,stub,spur,-78.362,-59.77,courtTop-.088)
  m.at(spur,0,-69.066,Math.PI/2,()=>rear(m,3,17.997,2.382,courtTop))
  m.at((spur+stub)/2,0,-78.362,Math.PI,()=>line(5,12.614,x=>stack(m,x,2.377)))
  m.at(stub,0,-72.987,-Math.PI/2,()=>line(3,6.131,x=>stack(m,x,2.372)))
  m.at((short+spur)/2,0,-59.77,0,()=>line(2,3.232,x=>stack(m,x,2.384)))
  m.at(short,0,-55.047,Math.PI/2,()=>line(3,6.161,x=>stack(m,x,3.201)))
}

export function songNine(m:Model){
  m.at(song9.x,song9.level,song9.z,song9.yaw,()=>{
    body(m,west,east,north,bend,westTop)
    lawn(m)
    m.at(east,0,(side+face)/2,Math.PI/2,()=>rear(m,3,15.821,3.477,westTop))
    m.at((west+east)/2,0,north,Math.PI,()=>{
      stack(m,0,1.017,6,3.69,1.427)
      for(let i=0;i<5;i++)m.box(0,2.963+i*3.698,.393,1.771,1.332,.799,shade,Skin.louver)
    })
    m.at((85.024+west)/2,0,bend,0,()=>line(3,6.267,x=>stack(m,x,3.447,5,3.918)))
    lakeRange(m)
    southRange(m)
    powerRoofs(m)
    powerEntries(m)
    powerCourt(m)
  })
}
