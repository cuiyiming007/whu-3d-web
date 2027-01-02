import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { lerp, type V3 } from './math.ts'
import { practice, pad, apron, deck, recess, centre, entrance, windowHalf, opening, forecourt, start, tread, count, end, landing } from './practicePlan.ts'

const metal=0x848b8f,slate=0x949397,stone=0xb7b5b4

function handrail(m:Model,a:V3,b:V3,n:number){
  const p=(t:number,h:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+h,lerp(a[2],b[2],t)]
  m.beam(p(0,.946),p(1,.946),.045,metal,8,.045,Skin.metal)
  m.beam(p(0,.177),p(1,.177),.036,metal,6)
  m.detail(()=>{
    for(let i=0;i<=n;i++){
      m.beam(p(i/n,-.017),p(i/n,.94),.036,metal,6)
      if(i<n)for(let j=1;j<=6;j++){
        const t=(i+j/7)/n
        m.beam(p(t,.174),p(t,.945),.016,metal,5)
      }
    }
  })
}

export function practiceCourt(m:Model){
  m.at(practice.x,pad,practice.z,practice.yaw,()=>{
    const back=recess-.126
    m.box(centre,deck-.324,(back+start)/2,windowHalf*2,.324,start-back,stone,Skin.granite)
    const width=2*opening
    m.platform(0,-.687,11.492,22.482,apron+.687,14.722,0x99948e,Skin.render,0xbeb6a7,Skin.paving)
    m.platform(0,-.236,(18.853+forecourt)/2,22.482,.236+apron-.012,forecourt-18.853,
      0xa4a093,Skin.render,0xbeb6a7,Skin.paving)
    for(let i=0;i<count-1;i++){
      const z=start+(i+.5)*tread,h=landing(i+1)
      m.platform(entrance,apron,z,width,h-apron,tread,slate,Skin.granite,stone,Skin.granite)
      m.detail(()=>{
        m.box(entrance,h-.018,z+tread*.5-.007,width,.022,.013,0xe0dcd6,Skin.granite)
        for(let j=0;j<6;j++)m.slab(entrance+width*((j+.5+(i%2)*.5)/7-.5),h+.002,z,.013,tread,0x838486)
      })
    }
    for(const s of sides){
      const x=entrance+s*opening,w=centre+s*windowHalf
      const u=end
      handrail(m,[x,deck,start],[x,apron,u],5)
      handrail(m,[x,deck,start],[w,deck,start],5)
      const side=[x,deck-.015,start] as V3
      m.beam(side,[x,apron,u],.112,slate,4)
      for(let i=0;i<count-1;i++){
        const z=start+(i+.5)*tread,h=landing(i)
        m.box(x,apron,z,.144,h-apron,tread,slate,Skin.granite)
      }
      const ax=s*8.706
      m.box(ax,apron-.008,13.769,5.216,.172,5.832,0xb7b6af,Skin.granite)
      m.box(ax,apron+.164,13.769,4.892,.058,5.491,0x6d8758,Skin.lawn)
      m.slab(s*8.63,apron+.004,17.759,5.034,2.073,0xbcbfb4,Skin.grassPaver)
    }
  })
}
