import { scienceLane } from './scienceLanePlan.ts'
import { laneWall } from './scienceLane.ts'
import { parkTowers } from './starPlan.ts'
import { starWall } from './starTowers.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { windowBays } from './hillsideWalls.ts'
import { smallShop } from './swanRow.ts'
import { junctionWall } from './junction.ts'
import { junction } from './junctionPlan.ts'
import { xinghuFront } from './xinghuWall.ts'

type Edge=Block['edges'][number]

function street(m:Model,b:Block,e:Edge,s:District){
  const {width:w}=e,{y,h}=b
  const width=s.kind==='police'?w*.785:w*.894
  m.box(0,h-.031,.277,w,.38,.592,0xd7d8d3,Skin.panel)
  m.box(0,y+b.pitch-.191,.436,width,.287,.997,s.kind==='police'?0x465e79:0xb9b7b1,Skin.panel)
  m.detail(()=>{
    const n=Math.round(w/4.369)
    for(let i=1;i<n;i++)
      m.box(w*(i/n-.5),b.low-.229,.061,.143,y+b.pitch-b.low+.126,.154,0xd2cec4,Skin.panel)
  })
}

export function districtWall(m:Model,b:Block,e:Edge,s:District){
  if(scienceLane[b.id])return laneWall(m,b,e,s)
  if(parkTowers[b.id])return starWall(m,b,e,s)
  if(s.kind==='roadside'||s.kind==='kiosk')return smallShop(m,b,e,s)
  if(junction[b.id])return junctionWall(m,b,e,s)
  const {width:w,frame:f}=e,{kind,wall}=s,{low,y,h,floors,pitch}=b
  const cos=(f.c*b.frame.c+f.s*b.frame.s)*(b.frame.c<0?-1:1)
  const parallel=Math.abs(cos)>.89,front=cos>.886
  const gate=b.doors.find(q=>q.wall===e)
  m.wall(0,low-1.47,0,w,y-low+1.47,shade(wall,.732),Skin.ashlar,w,y-low+1.47,.739)
  m.wall(0,h,0,w,.51,shade(wall,.899),Skin.panel)
  if(gate&&(kind==='guest'||kind==='youth'))
    return xinghuFront(m,b,e,wall,kind==='guest',gate.center)
  const campus=kind==='lecture'||kind==='research'||kind==='annex'||kind==='exam'||kind==='alliance'
  const shop=kind==='neighbourhood'||kind==='police'
  const long=parallel&&w>14
  const balcony=kind==='five'&&front&&w>7||kind==='youngDorm'&&cos>.49&&w>13||kind==='sanhuan'&&cos>.699&&w>21
  const plain=w<2.122||shop&&!parallel||kind==='five'&&w<5||kind==='e4'&&!long
  const bay=kind==='lecture'?5.467:campus?3.826:shop?4.369:kind==='guest'?3.182:balcony?3.824:3.69
  const n=Math.max(1,Math.round(w/bay))
  if(plain)m.wall(0,y,0,w,h-y,wall,shop?Skin.panel:Skin.render,w,h-y,.82)
  else windowBays(m,b,e,n,balcony?Skin.loggia:campus&&w>6?Skin.academic:Skin.facade,wall)
  if(front&&shop)return street(m,b,e,s)
  if(plain||w<4.637)return
  const cap=shade(wall,.834)
  if(campus&&parallel&&w>13){
    for(let i=1;i<n;i+=kind==='research'?2:3)
      m.box(w*(i/n-.5),low-.279,.122,.354,h-low+.657,.315,shade(wall,1.063),Skin.panel)
    m.box(0,h-.185,.325,w+.274,.332,.836,cap,Skin.panel)
  }
  m.detail(()=>{
    if((long&&kind!=='youth')||balcony){
      for(let i=1;i<floors;i++){
        const a=y+pitch*i
        if(balcony){
          m.box(0,a-.108,.211,w,.202,.502,cap,Skin.panel)
          m.box(0,a+.769,.34,w,.077,.091,0x647778)
          for(let j=0;j<=n;j++)m.box((w-.127)*(j/n-.5),a,.341,.063,.751,.059,0x516562)
        }else m.box(0,a-.125,.081,w,.132,.198,cap,Skin.render)
      }
    }
    if(kind==='five'&&w>6){
      for(const t of [-1,1])m.box(t*(w/2-.201),y,.127,.287,h-y+.22,.309,0xcabbab,Skin.panel)
    }
    if(long&&kind==='sanhuan'){
      const count=Math.floor(w/17)
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5)
        m.wall(x,y+.627,.098,1.338,h-y-.722,0x637878,Skin.glassBlock,1,floors)
        m.box(x,y+2.816,.627,2.942,.176,1.339,0xd2cbbd,Skin.panel)
      }
    }
  })
}
