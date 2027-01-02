import { Model, Skin } from './mesh.ts'
import { random, shade, type V2, type V3 } from './math.ts'

// Clip a face against the perpendicular bisector of two stone centres.
// The wall panel is in real metres. A slight vertical compression
// produces the broad, uneven blocks around the Luojia terraces.
function trim(ring:V2[],x:number,y:number,u:number,v:number):V2[]{
  const a=u-x,b=1.915*(v-y),c=.5*((x+u)*a+(y+v)*b)
  const out:V2[]=[]
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length]
    const t=p[0]*a+p[1]*b-c,d=q[0]*a+q[1]*b-c
    if(t<0)out.push(p)
    if(t*d<0)out.push([p[0]+t*(q[0]-p[0])/(t-d),p[1]+t*(q[1]-p[1])/(t-d)])
  }
  return out
}

/** Projecting edges cast broken shadows from the side of the stair.
 * Keep the distant rubble finish in the bed beneath the bevels. */
export function fieldstone(m:Model,left:number,right:number,bottom:number,high:number,
                           z:number,id:number,rise=0){
  m.detail(()=>{
    const w=right-left,h=high-bottom+Math.max(rise,0)
    const seed=random(id),nx=Math.ceil(w/.519),ny=Math.ceil(h/.368)
    const centres:V2[]=[]
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)
      centres.push([left+w*(i+.094+seed()*.812)/nx,bottom+h*(j+.084+seed()*.832)/ny])
    const palette=[0x978266,0x907460,0x8e887d,0x938b76,0xa29380,0x767465,0xb1a28e]
    for(const [x,y] of centres){
      let ring:V2[]=[[left,bottom],[right,bottom],[right,high+rise],[left,high]]
      for(const [u,v] of centres){
        if((x===u&&y===v)||Math.abs(x-u)>1.23||Math.abs(y-v)>.935)continue
        ring=trim(ring,x,y,u,v)
        if(!ring.length)break
      }
      if(ring.length<3)continue
      const n=ring.length
      let a=0,b=0
      for(const p of ring){a+=p[0]/n;b+=p[1]/n}
      const d=.011+.03*seed(),c=palette[Math.floor(seed()*palette.length)]
      const face:V3[]=[],edge:V3[]=[]
      for(const [u,v] of ring){
        const t=.673+.197*seed()
        face.push([a+(u-a)*t,b+(v-b)*t,z+d+.025*seed()])
        edge.push([a+(u-a)*.93,b+(v-b)*.93,z+.003])
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n
        m.folded(edge[i],edge[j],face[j],face[i],shade(c,.918+.151*seed()),Skin.stone,1,1,.667)
        m.tri(face[i],face[j],[a,b,z+d+.032],shade(c,.926+.103*seed()),Skin.stone)
      }
    }
  })
}
