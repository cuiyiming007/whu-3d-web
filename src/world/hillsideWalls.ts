import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'

type Edge=Block['edges'][number]

/** Measure at the glass, not at the centroid of the building. The outside
 * corner of a bay may stand several steps higher than its centre. */
export function highestGround(b:Block,e:Edge,x:number,half:number){
  const f=e.frame
  const at=(u:number)=>b.relief.meshHeight(f.x+f.c*u+f.s*.107,f.z-f.s*u+f.c*.107)
  return Math.max(at(x-half),at(x),at(x+half))
}

/** One texture repeat still denotes exactly one room on one storey.
 * Split only at a change of level. Continue the stone base uphill, leaving
 * full rooms over it and a blank reveal behind each projected entrance. */
export function windowBays(m:Model,b:Block,e:Edge,n:number,skin:number,col:number,x=0,z=0,width=e.width){
  const {pitch,floors,h,y}=b
  const academic=skin===Skin.academic,balcony=skin===Skin.loggia
  const sill=pitch*(academic?.189:balcony?.268:.278)
  const step=width/n,radius=step*(academic?.392:balcony?.44:.256)
  const doors=b.doors.filter(entry=>entry.wall===e)
  if(b.high+.322<=y+sill&&!doors.length){
    m.wall(x,y,z,width,h-y,col,skin,n,floors,.818)
    return
  }
  const left=x-width*.5
  const emit=(start:number,end:number,base:number,first:number)=>{
    const l=left+start*step,r=left+end*step,c=(l+r)*.5
    const top=y+base*pitch,bottom=y+first*pitch
    if(base)m.wall(c,y,z,r-l,top-y,shade(col,.785),Skin.ashlar,r-l,top-y,.77)
    if(first>base)m.wall(c,top,z,r-l,bottom-top,col,Skin.render,r-l,bottom-top,.818)
    if(first>=floors)return
    // Keeping the original indices preserves mullion spacing and the
    // room-by-room evening lighting pattern across different runs.
    const k=m.index(),normal:V3=[0,0,1],low=shade(col,.818+.182*first/floors)
    m.vertex([l,bottom,z],normal,low,skin,start,first)
    m.vertex([r,bottom,z],normal,low,skin,end,first)
    m.vertex([r,h,z],normal,col,skin,end,floors)
    m.vertex([l,h,z],normal,col,skin,start,floors)
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
  }
  let start=0,prevBase=0,prevFirst=0
  for(let i=0;i<n;i++){
    const u=left+(i+.5)*step
    const high=highestGround(b,e,u,radius)
    const base=Math.min(floors,Math.max(0,Math.ceil((high+.137-y-sill)/pitch)))
    let first=base
    for(const door of doors){
      if(Math.abs(u-door.center)>door.width/2+radius+.089)continue
      const top=door.sill+(door.role==='main'?3.34:2.94)
      first=Math.max(first,Math.min(floors,Math.ceil((top-y-sill)/pitch)))
    }
    if(i&&(base!==prevBase||first!==prevFirst)){
      emit(start,i,prevBase,prevFirst)
      start=i
    }
    prevBase=base
    prevFirst=first
  }
  emit(start,n,prevBase,prevFirst)
}
