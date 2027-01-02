import type { V2 } from './math.ts'
import { villas, type Villa } from './villaPlan.ts'
import { cross } from './crossPlan.ts'
import * as two from './twoPlan.ts'
import { wing } from './fourteenPlan.ts'
import { side, annex as annex16 } from './sixteenPlan.ts'
import { annex as annex17 } from './seventeenPlan.ts'
import { rear } from './nineteenPlan.ts'
import { west, lip, rear as back } from './twentyOnePlan.ts'

// Plan view at the outside faces, including covered porches but omitting
// eaves and open staircases. Use the same local axes as the façades.
function plan(h:Villa):V2[]{
  const a=h.w/2,b=h.d/2,n=h.no===19?rear:-b
  const front=h.front
  if(h.form==='cross'){
    const {half,wall,side,l,wingBack}=cross(h.no)
    return [[-half,n],[a,n],[a,wall],[half,wall],[half,b],[-half,b],
      [-half,side],[l,side],[l,wingBack],[-half,wingBack]]
  }
  if(h.no===2){
    const {half:t,side,small:{w,d,front:z}}=two
    const bay=(s:number)=>{
      const [l,r,u,v]=two.bayCorners(s)
      return [r,u,v,l]
    }
    return [[-t,n],[t,n],[t,side],[a,side],[a,z-d],[a+w,z-d],[a+w,z],[a,z],
      [a,b],...bay(1),...bay(-1),[-a,b],[-a,z],[-a-w,z],[-a-w,z-d],[-a,z-d],[-a,side],[-t,side]]
  }
  if(h.no===16)return [[-a,n],[a,n],[a,b],[-a,b],[-a,side.south],[side.edge,side.south],
    [side.edge,side.north],[-a,side.north]]
  if(h.no===21)return [[-a,n],[a,n],[a,b],[-a,b],[-a,lip],[west,lip],[west,back],[-a,back]]
  const openings=h.porches
  if(openings.length===2){
    const c=a-h.width
    return [[-a,n],[a,n],[a,b],[c,b],[c,front],[-c,front],[-c,b],[-a,b]]
  }
  if(openings.length===1){
    const x=openings[0],l=x-h.width/2,r=x+h.width/2
    const p:V2[]=[[-a,n],[a,n]]
    if(x<=0)p.push([a,front],[r,front])
    p.push([r,b],[l,b])
    if(x>=0)p.push([l,front],[-a,front])
    return p
  }
  return [[-a,n],[a,n],[a,b],[-a,b]]
}

function annex(h:Villa):V2[]{
  if(h.no===14){
    const {left,right,back,edge}=wing
    return [[left,back],[right,back],[right,edge],[left,edge]]
  }
  if(h.no!==16&&h.no!==17)return []
  const {x,z,w,d}=h.no===16?annex16:annex17
  return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
}

export const villaOutlines=new Map<string,V2[]>()
export const villaAnnexes=new Map<string,V2[][]>()
for(const h of villas){
  villaOutlines.set(h.key,plan(h).map(p=>h.world(...p)))
  const p=annex(h)
  if(p.length) villaAnnexes.set(h.key,[p.map(q=>h.world(...q))])
}
