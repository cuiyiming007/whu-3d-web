import { Model, Skin } from './mesh.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { type V3 } from './math.ts'
import { northHalf, northRisers, northRun, stairHalf, stairNorth, stairSouth, darkEnd, paleEnd, returnAt, stairReturn, stairLip } from './clubPlan.ts'

// Looking west across the foot of the east bridge, both wall tops stay
// level. The two short returns of the pale coping are visible in plan.
export function sideFlight(m:Model,h:number) {
  const run=stairHalf*2,step=run/22
  for(let i=0;i<22;i++){
    const x=-stairHalf+(i+.5)*step,n=stairNorth(x),s=stairSouth(x)
    const y=h*(i+1)/22
    m.box(x,-.458,(s+n)/2,step+.009,.458+y,s-n+.056,limestone,Skin.paving,.788,true)
    m.box(x-step/2,y-.049,(s+n)/2-.017,.052,.051,s-n-.061,highlight,Skin.granite)
  }
  const edge=(x:number,z:number,u:number,v:number,build:(l:number)=>void)=>{
    m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>build(Math.hypot(x-u,z-v)))
  }
  for(const z of [stairNorth,stairSouth]){
    edge(-stairHalf,z(-stairHalf),stairHalf,z(stairHalf),l=>{
      m.box(0,-.761,0,l+.008,h+.76,.196,0x867a68,Skin.bond,.895,true)
    })
  }
  const top=stairSouth(stairHalf),bottom=stairNorth(stairHalf)
  m.box(stairHalf+.109,-.62,(top+bottom)/2,.268,h+.619,top-bottom+.1,cement)

  // Weathered parapet on the building side, stopping short of the
  // landing. It is a plain return off the exposed horizontal brickwork.
  edge(-stairHalf,stairNorth(-stairHalf),darkEnd,stairNorth(darkEnd),l=>{
    m.box(0,h-.025,0,l+.054,.474,.239,0x807264,Skin.render)
    m.box(0,h+.432,0,l+.067,.034,.254,0x988774,Skin.granite)
    m.box(0,h-.889,.062,l,.894,.16,0xa39681,Skin.render)
  })

  // Old dormitory side. Bring the plaster down below the treads and
  // turn the stone round the end, leaving a notch at the head of the run.
  const pale=(l:number)=>{
    m.box(0,-.639,0,l+.09,h+1.264,.238,0xd6cdbb,Skin.render)
    m.box(0,h+.611,0,l+.169,.074,.303,weathered,Skin.granite)
    m.box(0,h+.681,0,l+.209,.052,.338,limestone,Skin.granite)
    m.detail(()=>{
      const n=Math.ceil(l/.917)
      for(let i=1;i<n;i++)m.slab(l*(i/n-.5),h+.735,0,.012,.327,0x81786a,Skin.granite)
    })
  }
  edge(returnAt,stairSouth(returnAt),paleEnd,stairSouth(paleEnd),pale)
  edge(returnAt,stairSouth(returnAt)+.138,returnAt,stairReturn,pale)
  edge(paleEnd,stairLip,paleEnd,stairSouth(paleEnd)-.165,pale)
  edge(-stairHalf,stairSouth(-stairHalf),returnAt,stairSouth(returnAt),l=>{
    m.box(0,-.712,0,l+.089,h+1.143,.234,cement,Skin.render)
    m.box(0,h+.414,0,l+.089,.061,.277,weathered,Skin.granite)
  })
}

// On the north side, low sloping cheeks flank the stairs. Their
// triangular brick faces and narrow coping rise with the nosings.
export function northFlight(m:Model,h:number){
  const step=northRun/northRisers,rise=h/northRisers
  for(let j=0;j<northRisers;j++){
    const x=(j-northRisers)*step,y=(j+1)*rise
    const stone=[0xac9e8b,0xada28e,0xb9ad99,0xa99b87][j%4]
    m.box(x+step*.5,-.179,0,step+.006,y+.178,2*northHalf-.142,stone,Skin.stainedStep,.931,true)
    m.box(x-.006,y-.043,0,.052,.043,2*northHalf-.156,0xc8bba6,Skin.granite)
  }
  for(const s of [-1,1]){
    const at=(x:number,y:number,d:number):V3=>[x,y,s*northHalf+d]
    const l=-northRun
    for(const t of [-1,1]){
      const u=t*.098
      const face=(a:number,b:number,c:number,d:number,w:number,k:number,skin:number)=>{
        const p=at(l,a,w),q=at(0,b,w),r=at(0,c,w),v=at(l,d,w)
        if(t>0)m.quad(p,q,r,v,k,skin,northRun,1)
        else m.quad(q,p,v,r,k,skin,northRun,1)
      }
      face(-.217,-.217,h+.41,.411,u,0x867968,Skin.bond)
      face(.41,h+.41,h+.497,.497,t*.129,0xbbaa94,Skin.granite)
    }
    m.quad(at(l,.497,-.129),at(l,.497,.129),at(0,h+.497,.129),at(0,h+.497,-.129),0xccc1ac,Skin.granite)
    m.box(l+.026,-.125,s*northHalf,.086,.553,.215,0x817465,Skin.render)
    m.box(l+.014,.402,s*northHalf,.08,.094,.254,0xb3a48f,Skin.granite)
  }
}
