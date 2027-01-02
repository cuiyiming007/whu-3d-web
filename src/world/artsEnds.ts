import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { reveal, timber } from './heritage.ts'
import { panel } from './stoneRelief.ts'
import type { V2 } from './math.ts'
import { outdoorUnit } from './hallFittings.ts'
import { artsPier } from './artsPier.ts'

const course=0xa19180

// Three narrow slots per end. The lower and upper frames are separated by
// projecting folded blue-grey sheets, one sheet per slot. The canopies
// are level even where the ground falls away at the east corners.
function slot(m:Model,x:number){
  const w=.593
  for(const [y,h] of [[1.828,1.497],[5.244,1.595]]){
    m.wall(x,y,.019,w,h,reveal)
    m.wall(x,y+.029,.03,w-.041,h-.047,timber)
    m.wall(x,y+.075,.045,w-.111,h-.14,0x535c62,Skin.glass,1,1,.62)
    m.detail(()=>{
      for(const s of sides)
        m.box(x+s*(w*.5-.034),y+.024,.059,.042,h-.033,.063,timber)
      m.box(x,y-.047,.083,w+.008,.069,.141,course)
      line(3,.333,u=>m.wall(x+u,y+.033,.128,.02,h-.042,0x372e29))
      for(const v of [.224,h-.225])m.wall(x,y+v,.13,w-.033,.023,0x3f322a)
    })
  }
  m.box(x,3.296,.081,w+.016,1.971,.253,0x9ba5ac,Skin.washed)
  m.detail(()=>{
    m.box(x,3.264,.117,w+.042,.052,.22,0x798388)
    for(const s of sides)m.box(x+s*(w/2-.004),3.3,.209,.023,1.961,.018,0xb4bab7)
    m.box(x,5.24,.132,w+.036,.032,.209,0xb1b3b1)
  })
}

export function artsEnds(m:Model,span:number,i:number,field:number){
  const south=i===0,inner=field+.136,end=inner+2.482
  const outer=span-(i%2?3.024:3.067)
  const colour=south?0xece9df:0xedd09a
  for(const s of sides){
    artsPier(m,s,outer,span,true)
    artsPier(m,s,inner,end)
    const mid=s*(outer+end)*.5
    const fill=(x:number,y:number,w:number,h:number,paint=0xedd09a)=>
      m.box(x,y,.069,w,h,.14,paint,Skin.render)
    fill(s*(field+.079),.516,.172,8.052)
    const pitch=1.084,offset=(outer-end+.064-3*pitch)/2
    for(const sign of sides){
      const x=mid+sign*(pitch*1.5+offset/2)
      fill(x,.516,offset,1.312,colour)
      fill(x,1.828,offset,6.74)
    }
    line(3,2*pitch,(u,k)=>{
      const x=mid+u
      fill(x,.516,pitch,1.312,colour)
      fill(x,6.839,pitch,1.729)
      const t=(pitch-.593)/2
      for(const sign of sides){
        const a=x+sign*(pitch-t)/2
        fill(a,1.828,t,2.396)
        fill(a,4.224,t,2.615)
      }
      slot(m,x)
      if(i===1&&s<0&&k===1)m.detail(()=>{
        for(const y of [1.067,3.71])m.at(x,y,.061,0,()=>outdoorUnit(m,0,0))
        for(const [a,b] of [[1.55,3.926],[4.081,5.188]])
          m.beam([x+.497,a,.237],[x+.495,b,.237],.018,course)
      })
    })
    if(i===1&&s>0)m.detail(()=>{
      m.beam([mid-1.94,4.916,.246],[mid+1.37,4.851,.252],.026,0x58534f)
      for(const t of sides)m.beam([mid+1.24*t,4.906,.245],[mid+1.237*t,4.906,.091],.023,0x534c43)
    })
    cornerScroll(m,span,s,i%2===0)
  }
}

// At each end of the cap the large and small keys share one stepped
// backing. Their pale raised strokes turn into one another at the foot.
function cornerScroll(m:Model,span:number,s:number,short:boolean){
  const shape:V2[]=[
    [-.104,0],[-.104,.722],[.018,.722],[.018,.812],[.116,.812],
    [.116,.875],[.228,.875],[.228,.842],[.692,.842],[.692,.758],
    [.77,.758],[.77,.661],[.836,.661],[.836,.519],[.946,.519],
    [.946,.584],[1.051,.584],[1.051,.612],[1.295,.612],[1.295,.555],
    [1.381,.555],[1.381,.473],[1.444,.473],[1.444,.388],[1.49,.388],[1.49,0],
  ]
  const face=.444,base=8.553
  const at=([x,y]:V2):V2=>[s*(span-x),base+y]
  panel(m,shape.map(at),.118,face,0xdccba7,0xbdaa86,undefined,Skin.granite,true)
  if(short){
    m.box(s*(span+.097),base,.097,.384,.487,.384,0xcdb98d,Skin.granite)
    m.box(s*(span+.116),base+.468,.116,.414,.311,.414,0xe5d4aa,Skin.granite)
  }
  m.detail(()=>{
    const key:V2[]=[
      [.258,.353],[.394,.353],[.394,.46],[.182,.46],[.182,.226],[.562,.226],
      [.562,.618],[.489,.618],[.489,.674],[.091,.674],[.091,.59],[.032,.59],
      [.032,.073],[.746,.073],[.746,.449],[.681,.449],[.681,.696],[.615,.696],
      [.615,.769],[.192,.769],
    ]
    const turn:V2[]=[
      [.747,.074],[1.312,.074],[1.312,.344],[1.242,.344],[1.242,.423],
      [1.012,.423],[1.012,.279],[1.139,.279],[1.139,.314],
    ]
    for(const path of [key,turn]){
      for(let i=1;i<path.length;i++){
        const [x,y]=at(path[i-1]),[a,b]=at(path[i])
        for(const [w,z,depth,paint] of [[.078,.007,.021,0x9f8b68],[.047,.023,.037,0xf1e2be]]){
          m.box((x+a)/2,Math.min(y,b)-w/2,face+z,Math.abs(a-x)+w,Math.abs(b-y)+w,depth,paint)
        }
      }
    }
  })
}
