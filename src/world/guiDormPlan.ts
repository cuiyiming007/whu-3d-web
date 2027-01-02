import { Frame, type V2 } from './math.ts'

// 桂园六舍 and 八舍 have steps in the front wall, visible at both the
// eaves and the paving. Keep the long wall and its mapped door in place.
// The original footprint of 七舍 already includes both setbacks.
export function guiOutline(id:string,p:V2[]){
  if(id!=='103948548'&&id!=='103948531'||p.length!==4)return p
  // All four corners of either footprint are within a few degrees of
  // the scene axes. Do not depend on the starting node or winding.
  const westFirst=(a:V2,b:V2)=>a[0]-b[0]
  const byZ=p.slice().sort((a,b)=>a[1]-b[1])
  const [nw,ne]=byZ.slice(0,2).sort(westFirst),[a,b]=byZ.slice(2).sort(westFirst)
  const f=new Frame(...a,Math.atan2(a[1]-b[1],b[0]-a[0])),w=f.local(...b)[0]
  const inset=(pt:V2,back:V2,z:number):V2=>{
    const t=z/Math.hypot(pt[0]-back[0],pt[1]-back[1])
    return [pt[0]+t*(back[0]-pt[0]),pt[1]+t*(back[1]-pt[1])]
  }
  if(id==='103948531')return [ne,nw,a,f.world(w-6.32,0),f.world(w-6.32,-2.83),inset(b,ne,2.83)]
  return [ne,nw,inset(a,nw,2.12),f.world(7.69,-2.12),f.world(7.69,0),
    f.world(w-7.87,0),f.world(w-7.87,-2.18),inset(b,ne,2.18)]
}

export function guiyuan(name:string){
  const modern=/^桂园[一二三四五]舍$/.test(name)
  return {modern,balcony:modern||name==='桂园九舍'}
}
