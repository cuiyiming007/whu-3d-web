import { Model, Skin } from './mesh.ts'
import { shade, type V2 } from './math.ts'
import { panel } from './stoneRelief.ts'
import { tileEnd } from './roofOrnaments.ts'
import type { Slope } from './heritageRoof.ts'

// On each cheek a set of square returns interlocks at the centre.
// The overhanging arms stand clear of the coping, above a narrower foot.
function steppedBlock(m:Model,crest:number) {
  const side:V2[]=[[.072,.032],[.072,.141],[.142,.141],[.142,.274],[.115,.274],
    [.115,.334],[.089,.334],[.089,.373]]
  const light=shade(crest,1.18),shadow=shade(crest,.712)
  const loop=[...side,...side.slice().reverse().map(([x,y]):V2=>[-x,y])]
  panel(m,loop,-.121,.121,crest,shade(crest,.92),undefined,Skin.lime,true)
  m.detail(()=>{
    for(const turn of [0,Math.PI])m.at(0,0,0,turn,()=>{
      const bar=(x:number,y:number,w:number,h:number)=>{
        m.box(x,y,.134,w,h,.037,light,Skin.lime)
      }
      m.wall(0,.102,.124,.132,.229,shadow)
      m.wall(0,.164,.125,.233,.088,shadow)
      for(const s of [-1,1]){
        bar(s*.077,.153,.018,.185)
        bar(s*.119,.149,.019,.108)
        bar(s*.098,.244,.042,.017)
        bar(s*.098,.146,.042,.017)
      }
      for(const y of [.068,.118,.169,.239,.286,.332])bar(0,y,.147,.017)
      bar(0,.166,.019,.074)
      bar(-.046,.117,.018,.059)
      bar(.046,.244,.018,.058)
    })
  })
}

// In this frame x follows the hip outwards. Cutting the mouldings on
// the same profile as the hip avoids a series of exposed end-grain joints.
export function pavilionHip(m:Model,p:Slope,n:6|8,crest:number) {
  const memorial=n===6
  const slope=(t:number):V2=>{
    const [x,y,z]=p(t,1)
    return [Math.hypot(x,z),y]
  }
  const [r,h]=slope(0)
  const body:V2[]=[],cap:V2[]=[]
  for(let i=16;i>=0;i--){
    const t=i/16,[x,y]=slope(t)
    const lift=memorial?.231+.043*Math.sin(Math.PI*t)-.124*t*t-.052*(1-t)**7:.244-.065*t
    body.push([x,y-.095])
    cap.push([x,y+lift])
  }
  const nose:V2[]=memorial?
    [[.029,-.159],[.077,-.115],[.078,-.068],[.142,-.031],[.16,-.005],
     [.206,-.005],[.216,.027],[.238,.059],[.271,.067]]:
    [[.074,-.169],[.138,-.094],[.267,.011],[.331,.087],[.348,.162],[.364,.271]]
  const lip:V2[]=memorial?[[.127,.151],[.269,.148]]:[[.118,.257],[.227,.292],[.361,.34]]
  for(const [x,y] of nose)body.push([r+x,h+y])
  for(const [x,y] of lip)cap.push([r+x,h+y])
  const base=cap.map(([x,y]):V2=>[x,y-(memorial?.079:.071)])
  const w=memorial?.094:.127,edge=w+.019
  m.at(0,0,0,Math.PI/n-Math.PI/2,()=>{
    panel(m,body.concat(base.slice().reverse()),-w,w,crest,shade(crest,.893),undefined,Skin.lime,true)
    panel(m,base.concat(cap.slice().reverse()),-edge,edge,shade(crest,1.115),
      shade(crest,1.056),undefined,Skin.lime,true)
    if(!memorial)return
    const [u,y]=slope(.353)
    m.at(u,y+.106,0,0,()=>steppedBlock(m,crest))
    m.detail(()=>{
      m.box(r-.006,h-.15,0,.074,.127,.191,crest,Skin.lime)
      for(const angle of [0,Math.PI])m.at(r-.014,h-.063,0,angle,()=>{
        tileEnd(m,[0,0,.081],null,null,.063,0x7fb4b6,true)
      })
    })
  })
}
