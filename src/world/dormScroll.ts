import { Model, Skin, unit } from './mesh.ts'
import { clamp, shade, type V3 } from './math.ts'
import { reliefStroke } from './reliefStroke.ts'
import { sides } from './details.ts'

// Section through a raised strip of the carving. The edge goes into
// the arch stone so that the undercut stays closed at oblique angles.
const profile=[
  [-1,0,-1,.04,.37],[-.947,.435,-.91,.42,.492],[-.711,.881,-.554,.832,.886],
  [0,1,0,1,1.024],[.711,.881,.554,.832,.886],[.947,.435,.91,.42,.492],[1,0,1,.04,.37],
]

/** The carved band has the same bud and scrolls on both sides of the
 * passage. Coordinates in cm from the crown, widths measured from the
 * centreline of each leaf. */
export function archScroll(m:Model,layout?:(p:V3)=>V3) {
  const leaf=(side:number,height:number,path:V3[],color=0xc7baa9)=>{
    if(layout)path=path.map(layout)
    const samples:V3[]=[]
    for(let i=0;i<path.length;i++){
      const b=path[i],c=path[i+1]
      samples.push(b)
      if(!c)break
      const a=path[Math.max(0,i-1)],d=path[Math.min(i+2,path.length-1)]
      samples.push(b.map((v,k)=>(9*(v+c[k])-a[k]-d[k])/16) as V3)
    }
    const n=profile.length,first:V3[]=[],last:V3[]=[]
    const rows=reliefStroke(samples,i=>Math.max(.24,samples[i][2]*.932))
    for(let i=0;i<samples.length;i++){
      const row=m.index(),[x,y,w]=samples[i]
      const a=samples[Math.max(0,i-1)],b=samples[Math.min(i+1,samples.length-1)]
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
      const {u,v,left,right}=rows[i],h=height*(.55+.45*clamp(w*.932/5))
      const slope=clamp((b[2]-a[2])/len,-.5,.5)*.4
      for(const [t,k,r,z,tone] of profile){
        const width=t>0?left:right
        const p:V3=[side*(x+u*width*t)*.01,(y+v*width*t)*.01,.149+k*h]
        if(!i)first.push(p)
        if(i===samples.length-1)last.push(p)
        const normal=unit(side*(r*u-z*v*slope),r*v+z*u*slope,z)
        m.vertex(p,normal,shade(color,tone*(.947+.241*normal[1])),Skin.granite)
      }
      if(i)for(let j=0;j<n-1;j++){
        const k=row+j,l=k-n
        if(side>0){m.face(l,k,k+1);m.face(l,k+1,l+1)}
        else {m.face(l,k+1,k);m.face(l,l+1,k+1)}
      }
    }
    m.cap(side>0?first:first.reverse(),shade(color,.79),Skin.granite)
    m.cap(side<0?last:last.reverse(),shade(color,.81),Skin.granite)
  }

  // The central bud stands proud of two pairs of folded leaves.
  leaf(1,.119,[[0,48,.4],[0,55,5],[0,65,11.6],[0,71,8.3],[0,77,.6]])
  for(const s of sides){
    leaf(s,.099,[[1,50,.7],[10,61,6.1],[19,65,4.3],[27,65,3.8],[36,61,.52]])
    leaf(s,.081,[[.5,49,.8],[9,52,5.2],[16,54,5.6],[22,59,3],[29,61,.48]])

    // Paired volutes meet at the small cusp between the two fillets.
    leaf(s,.073,[[1,27,.8],[7,21,5.2],[18,20,6.4],[26,24,4.8],[29,32,5.3],
      [27,41,6],[19,46,6.4],[10,46,5.7],[4,41,5],[4,31,4.9],
      [9,25,4.4],[17,24,3.4],[23,28,3.7],[23,35,4],[19,39,3.8],
      [14,39,3],[11,36,3.2],[12,33,3.5],[16,32,4.2],[18,34,2]],0xc8bdad)

    // A broad outer leaf doubles back above a smaller spiral. Several
    // lobes cross the lower turn and curl separately towards the eye.
    leaf(s,.076,[[18,46,.45],[30,55,3],[46,66,3.52],[58,69,4.4],[71,68,4.3],[83,61,4.2],
      [91,50,4.4],[95,35,4.7],[101,25,4.8],[112,20,5],[123,19,4.7],[132,22,4.5],
      [140,27,3.5],[147,27,2.4],[155,26,.56]])
    leaf(s,.063,[[25,42,.6],[41,54,3.6],[55,60,4.5],[68,61,4],[78,58,3.6],
      [87,49,5.25],[89,38,5.3],[85,28,5.5],[78,22,6.7],[67,20,6.1],[56,21,6.2],
      [45,27,5.8],[37,29,3.65],[32,27,.56]])
    leaf(s,.101,[[44,30,.51],[44,39,7],[51,50,9.9],[65,55,7.8],[75,50,6.9],[77,42,5.9],
      [73,36.3,5.5],[66,35.4,5.9],[61,39,4.1],[61,45,3.2],[65,46,2.7],[68,44,.5]])
    leaf(s,.095,[[58,45,.65],[54,40,4.36],[54,34,6.27],[61,27,5.7],[72,23,2.8],[80,25,.52]])
    leaf(s,.104,[[56,35,.59],[51,32,2.8],[52,26,3.7],[63,21,.3]])
    leaf(s,.087,[[60,36,.6],[65,31,3.9],[74,29.7,5.4],[82,31,3.3],[87,36,.7]])
    leaf(s,.09,[[71,34,.42],[77,37,3.71],[83,38,3.6],[87,44,.46]])
    leaf(s,.097,[[32,27,.65],[38,31,4.21],[44,31,3.5],[53,24,.85]])

    leaf(s,.078,[[95,44,.63],[101,34,4.6],[111,29,4.1],[120,30,4.31],
      [128,36,4],[131,44,4.4],[136,48,.65]])
    leaf(s,.087,[[129,45,.92],[119,50,5.31],[111,50,4.9],[106,44,6],[107,38,5.5],
      [113,35,5],[117,37,4.13],[117,42,3.45],[113,43,.8]])

    // End bosses. A low stem joins each large flower to the second,
    // smaller scroll. The scallops stay inside the circular end of the band.
    leaf(s,.076,[[197,-14,.53],[198,-24,2.5],[204,-33,3.26],[212,-44,3.5],
      [225,-50,3.9],[244,-53,3.8],[259,-56,3.6],[276,-60,3.7],[291,-69,3.95],
      [298,-79,4.1],[301,-94,4.3],[296,-109,4.2],[288,-121,4],[271,-129,4.2],[257,-131,.7]])
    leaf(s,.082,[[243,-52,.57],[233,-47,2.7],[221,-43,3.6],[218,-37,4.4],[219,-31,5.21],
      [226,-27,5.7],[232,-28,6],[236,-34,4.9],[234,-40,5.2],[229,-42,4.4],
      [225,-38,3.6],[227,-35,2.81],[230,-36,.51]])
    leaf(s,.059,[[212,-28,.51],[212,-36,2.6],[215,-42,3.7],[224,-48,.6]])
    leaf(s,.079,[[226,-102,.56],[236,-112,5.8],[249,-118,6.4],[263,-121,6.11],
      [278,-116,6.4],[287,-107,6.9],[291,-96,6.93],[287,-84,7],[279,-78,7.3],
      [266,-74,5.51],[255,-72,6.1],[251,-67,4.6],[253,-62,3.7],[260,-57,.48]])
    leaf(s,.098,[[224,-95,.48],[236,-99,5.12],[249,-105,7.1],[264,-107,9.38],[273,-102,9.07],
      [275,-93,8.3],[271,-85,6.46],[262,-84,5],[257,-89,4.42],[258,-94,4.14],
      [263,-96,4.11],[267,-93,3.21],[265,-90,.55]])
    leaf(s,.093,[[231,-99,.58],[235,-91,6.3],[240,-80,7.2],[249,-73,5],[262,-72,.6]])
    leaf(s,.105,[[234,-98,.56],[245,-87,8.03],[253,-77,5],[263,-75,.72]])
    leaf(s,.085,[[248,-84,.61],[258,-73,4.7],[272,-68,4.8],[285,-72,.5]])
    leaf(s,.101,[[265,-83,.66],[276,-77,4.28],[285,-76,4.11],[292,-79,.63]])
    leaf(s,.098,[[277,-91,.73],[284,-86,4.4],[291,-87,4.6],[295,-93,.62]])
    leaf(s,.093,[[286,-99,.55],[291,-107,3.4],[284,-116,4.18],[274,-123,.72]])
  }
}
