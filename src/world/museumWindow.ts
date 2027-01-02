import { type Model, normal, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { mix, mullion, plate, span } from './museumMetal.ts'
import { rim, shell } from './museumPlan.ts'

// The ends of each fin were measured separately in rectified front views.
// The front is a trapezoid. Equal divisions of its top and bottom edges
// would turn the fins into a fan and lose the small triangular last pane.
export function lakeWindow(m:Model){
  const [a,b]=shell,[d,c]=rim
  const [x,y,z]=normal(a,b,d)
  const inset=([u,v,w]:V3,t:number):V3=>[u-x*t,v-y*t,w-z*t]
  const corners=[a,b,c,d],depth=.253
  const base=mix(a,d,.073),tip=mix(b,c,.083)
  const left=mix(a,d,.944),right=mix(b,c,.937)
  const border=[mix(base,tip,.054),mix(base,tip,.951),mix(left,right,.967),mix(left,right,.039)]
  for(let i=0;i<4;i++){
    const j=(i+1)%4,p=border[i],q=border[j]
    plate(m,[corners[i],corners[j],q,p],0x9f9e9c)
    m.quad(p,q,inset(q,depth),inset(p,depth),0x575452)
  }
  const low=[border[0]],high=[border[3]]
  for(let i=0;i<15;i++){
    low.push(mix(base,tip,.13+i*.05973))
    high.push(mix(left,right,.08+i*.061))
  }
  low.push(border[1])
  high.push(border[2])
  const short=span(low[15],low[16]),long=span(high[15],high[16])
  const end=short/(short+long),rail=.493
  const point=(i:number,t:number,r=depth):V3=>{
    if(i===15&&t<=end)return inset(mix(low[16],high[16],end),r)
    return inset(mix(low[i],high[i],t),r)
  }
  const lite=(i:number,l:number,h:number,color:number)=>{
    m.quad(point(i,l),point(i+1,l),point(i+1,h),point(i,h),color,Skin.curtain,1,1,.834)
  }
  for(let i=0;i<16;i++){
    if(i===14){
      // Split the five-sided light at the foot of the clipped fin. Keep a
      // single UV range so a false horizontal glazing bar cannot appear.
      const f=m.index(),n:V3=[x,y,z]
      const pane=(i:number,t:number,u:number)=>m.vertex(point(i,t),n,0x253638,Skin.curtain,u,t/rail)
      pane(14,0,0);pane(16,0,1);pane(15,end,1);pane(15,rail,1);pane(14,rail,0)
      m.face(f,f+1,f+2)
      m.face(f,f+2,f+4)
      m.face(f+2,f+3,f+4)
    }else lite(i,i===15?end:0,rail,0x273939)
    if(i>0&&i<14){
      // Dark lower edges of the shallow opening lights. Only some of
      // the vents stand proud of the surrounding panes in the photos.
      const open=[3,5,8,10,11,13].includes(i)
      lite(i,rail,.748,0x4f6b61)
      m.quad(point(i,.748,open?depth-.106:depth),point(i+1,.748,open?depth-.106:depth),
        point(i+1,1),point(i,1),open?0x688977:0x567464,Skin.curtain,1,1,.928)
      m.beam(point(i,.748,depth-.036),point(i+1,.748,depth-.036),open?.075:.031,0x273b34,4)
      if(open)m.detail(()=>{
        const lower=(j:number)=>point(j,.748,depth-.106)
        for(const j of [i,i+1])m.beam(lower(j),point(j,1),.032,0x465950,4)
        m.quad(point(i,.748),point(i+1,.748),lower(i+1),lower(i),0x25302b)
      })
    }else lite(i,rail,1,0x537066)
    if(i===0)continue
    const lo=i===15?end:0
    const p=point(i,lo,0),q=point(i,1,0)
    m.quad(point(i,lo),point(i,1),q,p,mullion)
    m.beam(p,q,.046,0xc9c9c0,5)
  }
  m.beam(point(0,rail,0),point(16,rail,0),.049,0xc6c7bd,5)
}
