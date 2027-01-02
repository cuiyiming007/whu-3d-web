import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { line, sides } from './details.ts'
import { curtain } from './dormHall.ts'

const red=0x71303a,paint=0x823642,dark=0x53282f,glass=0x566273,cap=0xd4c9b4

// The four narrow panes of the transom turn inwards at the centre.
// Keep the bar ends inside the frame even at a raking angle.
function transom(m:Model,w:number,h:number,z:number) {
  const span=w-.164,rise=h-.147
  m.wall(0,0,z,w,h,red)
  m.wall(0,.073,z+.008,span,rise,0x626975,Skin.curtain,1,1)
  m.detail(()=>{
    const t=.023
    const bar=(u:number,v:number,r:number,s:number)=>{
      const x=span*((u+r)*.5-.5),y=.073+rise*(v+s)*.5
      m.box(x,y-(Math.abs(v-s)*rise+t)/2,z+.018,
        Math.abs(u-r)*span+(v===s?0:t),Math.abs(v-s)*rise+t,.017,paint)
    }
    for(const a of [0,1]){
      const edge=a?-.388:.388
      const outer=a+edge*.567,inner=a+edge
      bar(a,.681,inner,.681)
      bar(inner,.323,inner,1)
      bar(outer,.019,outer,.68)
    }
    bar(.22,.323,.78,.323)
    m.box(0,.009,z+.016,w-.018,.048,.027,dark)
  })
}

// Local zero is the front of the jamb, at the sill. The recessed
// opening has a head, two returns and an interior behind the railing.
export function recessedWindow(m:Model,w:number,h:number,angle:number,kind:'pier'|'brick'|'lower',seed:number) {
  const lower=kind==='lower',brickwork=kind!=='pier'
  const pane=w/2,head=lower?h-.531:h
  const depth=brickwork?.054:.133
  const z=-depth,back=-.359,frame=.035
  const reveal=brickwork?0xa68d75:0xb0a08b
  const left=-pane,right=pane
  const tint=shade(glass,[.928,1,.864,1.076,.961][seed%5])
  const side=angle?back:z-.014
  for(const x of [left,right]){
    const a=x===left?0:side,b=x===left?side:0
    m.quad([x,0,a],[x,0,b],[x,h,b],[x,h,a],reveal,Skin.render,1,h,.743)
  }
  m.quad([left,h,side],[right,h,side],[right,h,0],[left,h,0],0x8b7a6b,Skin.render)
  m.slab(0,0,side/2,w,-side,cap,Skin.granite)
  if(lower)m.at(0,head,0,0,()=>transom(m,w,h-head,z+.008))
  if(!angle){
    m.wall(0,0,z,w,head,tint,Skin.casement,2,1,.736)
  }else{
    m.wall(0,0,back,w,head,0x2e282a,Skin.render,1,1,.753)
    for(const s of sides)m.wall(s*(pane-frame/2),0,z,frame,head,red)
    m.wall(0,head-frame,z,w,frame,red)
    m.wall(0,0,z,w,frame,dark)
    if(angle<0)m.wall(-pane/2,0,z+.007,pane,head,tint,Skin.casement,1,1,.724)
  }
  m.detail(()=>{
    const span=w+(brickwork?.126:.141)
    const top=brickwork?.105:.116
    m.box(0,-top,.031,span,top,.236,brickwork?0xbba587:0xb6aa96,Skin.granite)
    if(brickwork){
      m.wall(0,-top+.002,.154,span,top-.002,0xc3b098,Skin.panel,Math.round(span/.072),1)
      m.wall(0,h,.011,w+.017,.134,0xcdb597,Skin.panel,16,1)
    }
    if(!angle)return
    curtain(m,0,.027,back+.024,w,head-.038,seed%8===2,seed)
    // Guard rail fastened inside the opening, behind both hinged leaves.
    const rail=z-.065
    m.box(0,.254,rail,w,.026,.029,red)
    line(7,w*.793,u=>m.wall(u,0,rail,.017,.254,paint))
    for(const s of sides){
      if(angle<0&&s<0)continue
      const turn=Math.abs(angle)+s*(seed%5)*.084
      m.box(s*(pane-.021),.01,z*.5,.031,head-.02,.023-z,dark)
      m.at(s*(pane-.02),.012,.026,s*turn,()=>{
        const a=-s*pane*.5
        m.box(a,0,0,pane-.018,head-.024,.042,dark)
        for(const sign of sides)m.wall(a,.002,.025*sign,pane-.024,head-.028,tint,Skin.casement,1,1)
        for(const v of [.192,head-.254])m.box(0,v,0,.027,.086,.045,0xb19362)
      })
    }
  })
}
