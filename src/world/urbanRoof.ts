import { Model, Skin } from './mesh.ts'
import { east, firstBay, joint, west, wing } from './urbanPlan.ts'
import { aluminium, concrete, edge, steel } from './urbanParts.ts'

/** Sloping planted beds around the light-coloured service decks. The
 * broad metal eave is continuous on each of the four different levels. */
function terrace(m:Model,l:number,r:number,back:number,front:number,y:number,
  start:number,end:number,depth:number,skylights:number){
  const w=r-l,d=front-back,x=(l+r)/2,z=(front+back)/2
  m.box(x,y-.447,z,w,.449,d,concrete,Skin.panel)
  m.box(x,y-.282,z,w+.271,.246,d+.342,aluminium,Skin.metal)
  m.box(x,y-.027,z,w-.387,.133,d-.378,edge,Skin.panel)
  const bed=(a:number,b:number,n:number,s:number)=>{
    m.platform((a+b)/2,y+.071,(n+s)/2,b-a,.477,s-n,concrete,Skin.panel,edge,Skin.panel,.8)
    m.slab((a+b)/2,y+.567,(n+s)/2,b-a-.34,s-n-.38,0x909452,Skin.lawn)
  }
  const a=l+.628,b=r-.637,n=back+.615,s=front-.615
  const k=Math.min(3,Math.ceil(w/19.281)),span=(b-a)/k
  for(let i=0;i<k;i++){
    const p=a+span*i,q=p+span-.083
    bed(p,q,n,-depth)
    bed(p,q,depth,s)
  }
  if(start-a>1)bed(a,start,-depth+.099,depth-.099)
  if(b-end>1)bed(end,b,-depth+.099,depth-.099)
  const size=end-start,c=(start+end)/2
  m.slab(c,y+.129,0,size,2*depth,0xc9c1ae,Skin.membrane)
  for(let i=0;i<skylights;i++){
    const u=start+(i+.382)*size/skylights
    m.box(u,y+.119,0,.807,.374,depth*1.664,0xb8a8a2,Skin.panel)
    m.box(u,y+.49,0,.914,.159,depth*1.739,0xa46e58,Skin.metal)
  }
  for(const dir of [-1,1]){
    const f=dir>0?front-.108:back+.108
    m.box(x,y-.24,f,w,.258,.123,edge)
    m.box(x,y+.89,dir*depth,size,.067,.082,steel)
    m.detail(()=>{
      for(let i=0;i<=size;i+=1.615)m.box(start+i,y+.101,dir*depth,.047,.824,.047,steel)
      for(let i=l+.229;i<r;i+=.348)m.box(i,y-.497,f-dir*1.444,.097,.109,2.976,edge)
    })
  }
  for(let u=l+.16;u<r;u+=8.521)m.box(u,y-.706,front-1.613,.29,.382,3.823,concrete)
}

export function urbanRoof(m:Model){
  terrace(m,west-1.744,wing+1.078,-11.456,12.636,15.493,-63.731,-31.607,4.84,3)
  terrace(m,firstBay-1.813,joint(3),-11.544,12.584,15.641,-1.187,13.117,4.492,2)
  terrace(m,joint(3),joint(5),-11.584,12.672,16.703,19.741,31.115,4.26,1)
  terrace(m,joint(5),east+2.37,-11.759,13.262,19.7,43.327,63.663,5.792,0)
  m.box(50.877,19.811,.168,9.528,1.158,9.615,concrete,Skin.membrane)
  m.slab(50.877,20.982,.168,9.193,9.289,0x8f9356,Skin.lawn)
  for(const x of [-2.936,.261]){
    m.box(x,15.559,-10.992,2.557,2.483,7.53,concrete,Skin.panel)
    m.box(x,18.033,-10.992,2.717,.139,7.79,edge)
    m.slab(x,18.193,-10.992,2.311,7.066,0x7c766e,Skin.membrane)
  }
}
