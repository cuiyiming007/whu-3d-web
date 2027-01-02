import { ShapeUtils, Vector2 } from 'three'
import { type Model, Skin } from './mesh.ts'
import { type V2 } from './math.ts'
import { west, east } from './museumMounts.ts'

// Five fluted strokes. The first valley and the last summit are small,
// nested triangles. The other two turns run right across the centre stroke.
const d=.926,half=d/2
const silhouette:V2[]=[
  [0,1],[1,0],[1+d,0],[2+half,half],[3,0],[3+d,0],[4+half,half],[5,0],[5+d,0],
  [4+d,1],[4,1],[3+half,1-half],[2+d,1],[2,1],[1+half,1-half],[d,1],
]
const base=.143,crest=.166
const ribs:((t:number)=>[V2,V2])[]=[
  t=>[[1+t/2,t/2],[t,1]],
  t=>[[1+half+t/2,half-t/2],[2+t/2,1-t/2]],
  t=>[[3+t,0],[2+t,1]],
  t=>[[3+half+t/2,half-t/2],[4+t/2,1-t/2]],
  t=>[[5+t,0],[4+half+t/2,1-half+t/2]],
]
function emblem(m:Model,{at,outward}:typeof west){
  const pos=([x,y]:V2,z=base)=>at((x-2.5-half)*.7051,(y-.5)*1.767,z)
  const points=silhouette.map(([u,v])=>new Vector2(u,v))
  const start=m.index()
  for(const p of silhouette)m.vertex(pos(p),outward.toArray(),0x302e2c,Skin.patina)
  for(const [i,j,k] of ShapeUtils.triangulateShape(points,[]))m.face(start+i,start+j,start+k)
  for(let i=0;i<silhouette.length;i++){
    const a=silhouette[i],b=silhouette[(i+1)%silhouette.length]
    m.quad(pos(a,-.009),pos(b,-.009),pos(b),pos(a),0x474541,Skin.patina)
  }
  m.detail(()=>{
    const light=0xe0dfd6,edge=0x9f9d96
    for(const section of ribs)for(let i=0;i<=11;i++){
      const t=.017+(d-.034)*i/11
      const [a,b]=section(t-.017),[c,e]=section(t+.017)
      m.quad(pos(a,crest),pos(c,crest),pos(e,crest),pos(b,crest),light,Skin.patina)
      m.quad(pos(a),pos(a,crest),pos(b,crest),pos(b),edge,Skin.patina)
      m.quad(pos(c,crest),pos(c),pos(e),pos(e,crest),edge,Skin.patina)
      m.quad(pos(a),pos(c),pos(c,crest),pos(a,crest),edge,Skin.patina)
      m.quad(pos(e),pos(b),pos(b,crest),pos(e,crest),edge,Skin.patina)
    }
    for(const sign of [1,-1]){
      const corner=(i:number,r:number)=>{
        let x=1+half+[-half,half,0][i%3]*r,y=half/3+(i%3===2?2:-1)*r*half/3
        if(sign<0){x=5+d-x;y=1-y}
        return pos([x,y],crest)
      }
      for(const r of [.688,.513,.338,.163])for(let i=0;i<3;i++){
        m.quad(corner(i,r),corner(i+1,r),corner(i+1,r-.082),corner(i,r-.082),light,Skin.patina)
      }
    }
  })
}

function lettering(m:Model,{at,axes}:typeof west){
  for(const cn of [false,true]){
    const words=cn?'万林艺术博物馆':'Wanlin Art Museum'
    const [w,h,y]=cn?[4.468,.62,-2.442]:[6.062,.721,-1.69]
    m.label(...at(.035,y,.077),w,h,words,'#302e2c','transparent',axes,ctx=>{
      const {width,height}=ctx.canvas
      const size=height*(cn?.677:.864)
      ctx.font=(cn?'550 ':'bold ')+size+'px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      const sx=cn?.986:width*.945/ctx.measureText(words).width
      ctx.translate(width*.5,height*.5)
      ctx.scale(sx,1)
      const draw=(dx:number,dy:number)=>{
        if(!cn)ctx.fillText(words,dx,dy)
        else [...words].forEach((ch,i)=>ctx.fillText(ch,(i-3)*width*.147+dx,dy))
      }
      ctx.fillStyle='#686665'
      draw(-height*.042,height*.063)
      ctx.fillStyle='#242323'
      draw(0,0)
      ctx.strokeStyle='#b2b0a9'
      ctx.lineWidth=height*.017
      if(cn)[...words].forEach((ch,i)=>ctx.strokeText(ch,(i-3)*width*.147,0))
      else ctx.strokeText(words,0,0)
    })
  }
}

export function monogram(m:Model){
  for(const wall of [west,east]){
    emblem(m,wall)
    lettering(m,wall)
  }
}
