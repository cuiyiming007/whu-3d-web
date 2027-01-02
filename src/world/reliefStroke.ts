// Sections normal to a carved line. On a tight curl only the inside
// edge needs to narrow. Measure how far each end projects along a
// segment and keep the two projections from crossing.
export function reliefStroke(path:readonly number[][],width:(i:number)=>number) {
  const end=path.length-1
  if(end<1)return []
  const closed=path[0][0]===path[end][0]&&path[0][1]===path[end][1]
  const steps=path.slice(1).map(([x,y],i)=>{
    const dx=x-path[i][0],dy=y-path[i][1]
    const len=Math.hypot(dx,dy)
    return {x:dx/(len||1),y:dy/(len||1),len}
  })
  const rows=path.map((_,i)=>{
    const a=steps[i-1]??steps[closed?end-1:0],b=steps[i]??steps[closed?0:end-1]
    const x=a.x+b.x,y=a.y+b.y,l=Math.hypot(x,y)||1
    const u=-y/l,v=x/l,r=width(i)
    return {u,v,left:r,right:r}
  })
  if(closed)rows[end]=rows[0]
  for(let i=0;i<end;i++){
    const a=rows[i],b=rows[i+1],{x,y,len}=steps[i]
    for(const edge of ['left','right'] as const){
      const sign=edge==='left'?1:-1
      const start=Math.max(0,sign*(a.u*x+a.v*y))*a[edge]
      const stop=Math.max(0,-sign*(b.u*x+b.v*y))*b[edge]
      if(start+stop>.82*len){
        const fit=.82*len/(start+stop)
        if(start)a[edge]*=fit
        if(stop)b[edge]*=fit
      }
      // The inside of a hairpin can also cross the plane of the next
      // section even with the projections in order. Intersect the two
      // section lines and stop short of that intersection on each ray.
      const turn=sign*(a.u*b.v-a.v*b.u)
      if(turn>1e-8){
        a[edge]=Math.min(a[edge],.88*len*(b.v*x-b.u*y)/turn)
        b[edge]=Math.min(b[edge],.88*len*(a.v*x-a.u*y)/turn)
      }
    }
  }
  return rows
}
