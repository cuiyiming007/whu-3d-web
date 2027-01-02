import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { schoolName } from './campusLettering.ts'
import { sides } from './details.ts'
import { engineering } from './engineeringPlan.ts'
import { cement, limestone } from './heritage.ts'

const pale=0xddd2bd,cut=0x948773,face=0xe0d5bf
const {plaque:y,plaqueW:w,plaqueH:h}=engineering

/** The cast border is handed. On the lower edge each roundel hangs
 * from the inner rail between two keys. The whole motif turns through
 * 90 degrees at each corner, leaving a square recess in the turn. */
function border(m:Model,edge:number){
  const vertical=edge%2===1
  const span=(vertical?h:w)-.884,n=vertical?2:5
  const a=((vertical?w:h)-.481)*.5,step=span/n
  const loc=(x:number,b:number,z:number):V3=>edge===0?[x,y-a+b,z]:
    edge===1?[a-b,y+x,z]:edge===2?[-x,y+a-b,z]:[-a+b,y-x,z]
  const bar=(l:number,r:number,b:number,t:number,z=.136,d=.044,color=face)=>{
    const [x,b0]=loc((l+r)*.5,(b+t)*.5,z)
    const u=vertical?t-b:r-l,v=vertical?r-l:t-b
    m.box(x,b0-v*.5,z,u,v,d,color,Skin.carving)
  }
  bar(-span*.5,span*.5,-.199,.199,.099,.029,cut)
  bar(-span*.5,span*.5,.178,.222,.121,.041,limestone)
  for(let i=0;i<n;i++){
    const x=step*(i-(n-1)*.5)
    const p=(u:number,v:number,d:number):V3=>loc(x+u,v,d)
    const rim=(k:number,z:number,r=.129)=>p(r*Math.cos(k*Math.PI/10),r*Math.sin(k*Math.PI/10),z)
    for(let k=0;k<20;k++){
      m.tri(p(0,0,.169),rim(k,.169,.119),rim(k+1,.169,.119),pale,Skin.carving)
      m.quad(rim(k,.109),rim(k+1,.109),rim(k+1,.153),rim(k,.153),cement)
      m.quad(rim(k,.153),rim(k+1,.153),rim(k+1,.169,.119),rim(k,.169,.119),face)
    }
    bar(x-.186,x+.186,.132,.179)
    for(const s of sides){
      const block=(u:number,v:number,b:number,t:number)=>{
        bar(x+step*(s>0?u:-v),x+step*(s>0?v:-u),b,t)
      }
      // Each key folds back twice, then drops to the next rail.
      block(.136,.185,-.102,.132)
      block(.185,.267,-.102,-.047)
      block(.224,.267,-.047,.052)
      block(.185,.224,.005,.052)
      block(.224,.397,.127,.178)
      block(.292,.338,.045,.127)
      block(.291,.404,-.004,.045)
      block(.366,.404,-.098,-.004)
      block(.292,.366,-.098,-.049)
      block(.291,.333,-.175,-.098)
      block(.015,.291,-.175,-.129)
      block(.441,.489,-.18,.127)
      block(.397,.489,.127,.178)
    }
  }
}

export function engineeringTablet(m:Model,lettered:boolean) {
  m.box(0,y-h/2,.039,w,h,.097,pale,Skin.render)
  if(lettered)m.at(0,y,.088,0,()=>schoolName(m,false,w/7.173))
  m.detail(()=>{
    for(const s of sides){
      m.box(0,y+s*h/2-.071,.045,w+.136,.142,.248,limestone,Skin.carving)
      m.wall(0,y+s*h/2-.067,.172,w+.117,.131,0xc4b6a1,Skin.grille,182,1)
      m.box(s*(w/2-.019),y-h/2,.087,.062,h,.081,limestone)
      m.box(0,y+s*(h/2-.429)-.018,.092,w-.837,.036,.055,limestone)
      for(const t of sides){
        const x=(w*.5-.238)*s,b=y+(h*.5-.238)*t
        m.box(x,b-.201,.102,.41,.402,.035,cut)
        m.box(x,b-.134,.123,.268,.268,.021,pale,Skin.carving)
        for(const k of sides){
          m.box(x+k*.169,b-.194,.138,.052,.388,.054,face)
          m.box(x,b-.025+k*.168,.138,.29,.05,.054,face)
        }
      }
    }
    for(let j=0;j<4;j++)border(m,j)
  })
}
