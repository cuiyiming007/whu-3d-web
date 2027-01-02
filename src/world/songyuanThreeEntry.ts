import { Model,Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { line,sides } from './details.ts'
import { schoolName } from './songyuanThreeSign.ts'
import { half3,left3 as l,right3 as r,pier3,landing3 as landing,porch3 as z,stair3 as front,
  sideStep as edge,side3 as n,steps3,tread3,carriage3,kerb3,boulderX,boulderZ } from './songyuanThreePlan.ts'

const light=0xe4dbcf,stone=0xb3aa9d,paving=0xcfc6b8,brass=0xbd9853
const floor=5.348,top=4.529,iron=0x393638

function flight(m:Model){
  const w=edge-l,d=front-n
  m.platform((l+carriage3)/2,-.843,kerb3/2,carriage3-l,.843,kerb3,stone,Skin.washed,0xada496,Skin.road)
  m.platform((half3+carriage3)/2,-.849,n/2,carriage3-half3,.849,-n,stone,Skin.washed,paving,Skin.paving)
  m.platform((l+edge)/2,0,front/2,w,landing,front,stone,Skin.washed,paving,Skin.granite)
  m.platform((half3+edge)/2,0,n/2,edge-half3,landing,-n,stone,Skin.washed,paving,Skin.granite)
  for(let i=0;i<steps3;i++){
    const a=tread3*i,b=a+tread3,u=(a+b)/2,h=landing*(steps3-i)/steps3
    m.platform((l+edge+b)/2,0,front+u,w+b,h,tread3,stone,Skin.washed,paving,Skin.granite)
    m.platform(edge+u,0,(n+front+a)/2,tread3,h,d+a,stone,Skin.washed,paving,Skin.granite)
    m.detail(()=>{
      m.box((l+edge+b)/2,h-.055,front+b,w+b,.046,.053,light)
      m.box(edge+b,h-.055,(n+front+b)/2,.042,.046,d+b,light)
      for(let x=-7.303;x<edge+b;x+=.957)m.wall(x,.004,front+b+.031,.014,h-.01,0x888075)
    })
  }
  // Painted parking bays stop short of the stairs.
  m.detail(()=>{
    for(const x of [-6.863,-4.116,-1.368,1.38,4.129,6.878,9.627]){
      const tint=Math.abs(x)<1.6?0x8cbac2:0xd4d1c2
      m.slab(x,.015,9.427,.081,4.975,tint)
      m.slab(x+.168,.016,6.993,.39,.113,tint)
    }
  })
}

function rock(m:Model){
  // A rough grey stone with a high shoulder just off the left stair.
  m.at(boulderX,-.221,boulderZ,0,()=>{
    const levels:V3[][]=[]
    for(const [i,[h,r,x]] of [[0,1.021,0],[.597,.954,-.041],[1.793,.683,.149],[2.229,.47,.285],[2.351,.293,.319]].entries()){
      const points:V3[]=[]
      for(let j=0;j<9;j++){
        const a=j*Math.PI*2/9+.133*(i%2),w=r*(1+.132*Math.sin(5.271*j+i))
        points.push([x+w*Math.sin(a),h+.09*Math.cos(a*3+i)*r,.746*w*Math.cos(a)])
      }
      levels.push(points)
    }
    for(const [i,pts] of levels.entries())pts.forEach((p,j)=>{
      const t=(j+1)%pts.length,q=pts[t]
      if(!i)return
      const a=levels[i-1]
      m.tri(a[j],a[t],p,0x837970,Skin.stone)
      m.tri(p,a[t],q,0x877f73,Skin.stone)
      if(i===levels.length-1)m.tri(p,q,[.309,2.392,.053],0x998e7d,Skin.stone)
    })
  })
}

function gate(m:Model){
  const y=landing,h=top-y
  m.box((half3+l)/2,y,.062,half3-l,h,.131,light,Skin.panel)
  m.box(l+.166,y,z/2,.332,h,z,light,Skin.panel)
  m.box(r-pier3/2,y,z-pier3/2,pier3,h,pier3,light,Skin.panel)
  m.box((half3+r)/2,y,n+.167,r-half3,h,.334,light,Skin.panel)
  function doors(x:number){
    m.box(x,y,.159,1.612,3.49,.068,iron)
    m.wall(x,y+.037,.203,1.476,2.386,0x242b2b,Skin.glass,2,1)
    m.wall(x,y+2.521,.203,1.461,.892,0x344143,Skin.glass,1,1)
    m.box(x,y+2.415,.224,1.517,.056,.042,brass)
    m.detail(()=>{
      m.wall(x,y,.222,.066,2.452,0x504334)
      for(const k of sides){
        m.box(x+k*.719,y,.219,.021,3.462,.064,brass)
        m.box(x+k*.103,y+.817,.269,.028,.594,.064,brass)
      }
    })
  }
  line(3,5.218,x=>doors(x+.147))
  m.at(half3,0,0,Math.PI/2,()=>{
    m.box(-n/2,y,.053,-n,h,.108,light,Skin.panel)
    for(const x of [2.414,5.597])doors(x)
  })
  m.detail(()=>{
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      if(i===1&&j||i===2&&j===1)continue
      const x=-6.163+.691*j,b=y+2.691-i*.519
      m.box(x,b,.178,.627,.431,.134,i===0||j===1?0xb9985b:0x867046,Skin.metal)
      for(let k=0;k<3;k++)m.wall(x,b+.158+.058*k,.256,.337+.161*(k%2),.019,0x785434)
    }
    m.box(5.478,y+2.693,.162,.711,.461,.113,brass,Skin.metal)
    for(const x of [-6.753,7.833]){
      m.column(x,top-.258,2.401,.138,.276,0xbdb4a5,8)
      m.ellipsoid(x,top-.281,2.401,.136,.136,.136,iron,8,4)
    }
  })
}

export function threeEntry(m:Model){
  flight(m)
  gate(m)
  rock(m)
  for(const [x,a,u,b] of [[l,r,0,z],[half3,r,n,0]]){
    const w=a-x,d=b-u,c=(x+a)/2,t=(u+b)/2
    m.box(c,top,t,w,floor-top,d,light,Skin.panel)
    m.box(c,top-.046,t,w+.341,.179,d+.342,light,Skin.washed)
    m.box(c,floor-.125,t,w+.387,.146,d+.397,light,Skin.granite)
    m.box(c,floor-.176,t,w+.211,.067,d+.227,stone)
  }
  schoolName(m,1.487,floor+.035,z+.231)
}
