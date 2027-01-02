import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'

/** Two courses of rock-faced granite along the roadside. Unworked faces
 * stand proud of the narrow dressed strip around the four edges. */
export function rockBase(m:Model,l:number,r:number,y:number,base:number){
  const h=(base-y)/2,w=r-l
  m.box((l+r)/2,y-.51,.012,w,2*h+.51,.064,0xaba69b,Skin.granite)
  m.detail(()=>{
    const rng=random(Math.round(w*117))
    const n=Math.max(1,Math.round(w/.507))
    const stone=(a:number,b:number,t:number)=>{
      const y0=t-h+.007,y1=t-.005,d=.044
      const x0=a+.006,x1=b-.005
      const surface=shade(0xc0b8a8,.912+rng()*.15)
      m.wall((x0+x1)/2,y0,.047,x1-x0,y1-y0,surface,Skin.granite)
      const cx=(a+b)*.5+.049*(rng()-.5),cy=y0+h*(.356+rng()*.27)
      const edge:V3[]=[[x0+d,y0+.018,.052],[x1-d,y0+.018,.052],[x1-.024,y0+.063,.051],
        [x1-.021,y1-.034,.051],[x1-d,y1-.016,.052],[x0+d,y1-.018,.052],
        [x0+.023,y1-.047,.052],[x0+.018,y0+.049,.052]]
      // Break the outer corners individually. A single central summit
      // would read as a repeated diamond at the scale of a whole facade.
      // Keep each corner on a ray from the centre so neighbouring
      // facets stay in order even when the dressed edge is very short.
      const face=edge.map(([x,y]):V3=>{
        const scale=.421+rng()*.272+rng()*.13
        return [cx+(x-cx)*scale,cy+(y-cy)*scale,.067+rng()*.028]
      })
      for(let j=0;j<edge.length;j++){
        const k=(j+1)%edge.length
        const tone=shade(surface,.917+rng()*.13)
        m.folded(edge[j],edge[k],face[k],face[j],tone,Skin.weathered)
        m.tri(face[j],face[k],[cx,cy,.09],shade(surface,.935+.134*rng()),Skin.weathered)
      }
    }
    for(let i=0;i<n;i++)stone(l+i*w/n,l+(i+1)*w/n,base)
    for(let i=0;i<=n;i++)stone(Math.max(l,l+(i-.5)*w/n),Math.min(r,l+(i+.5)*w/n),base-h)
  })
}

/** An upright row over the head of a window or under a projecting sill. */
export function soldier(m:Model,x:number,y:number,w:number,h:number,z:number,stone:number){
  if(z>.019)m.box(x,y,z/2,w,h,z,shade(stone,.738),Skin.render)
  const n=Math.max(2,Math.round(w/.069))
  m.detail(()=>line(n,w-w/n,(u,i)=>{
    const c=shade(stone,.913+.031*((i*37)%7))
    m.wall(x+u,y+.004,z+.004,w/n-.007,h-.008,c,Skin.render)
  }))
}

export function reveal(m:Model,w:number,h:number,d:number,brick:number,arched=false){
  for(const s of sides){
    const u=w/2*s
    m.quad([u,0,0],[u,0,-d],[u,h,-d],[u,h,0],shade(brick,.924),Skin.bond)
  }
  if(!arched)m.quad([-w/2,h,0],[w/2,h,0],[w/2,h,-d],[-w/2,h,-d],shade(brick,.76),Skin.bond)
  m.quad([-w/2,0,0],[-w/2,0,-d],[w/2,0,-d],[w/2,0,0],0xb7ad9c,Skin.stone)
}

/** Thin transom lights, almost full-height lower panes and red oak
 * casements. Some lower-floor windows have an undivided pair of leaves. */
export function casements(m:Model,w:number,h:number,n:number,transom:boolean,rails:number,paint:number,pane:number){
  const l=w-.124,b=h-(transom?.438:.057)
  m.wall(0,.003,-.253,w,h-.003,shade(paint,.671))
  m.wall(0,.031,-.192,w-.047,h-.065,paint)
  if(transom)m.wall(0,b+.091,-.174,l,h-b-.172,pane,Skin.glass,n,1)
  m.wall(0,.071,-.172,l,b-.069,pane,Skin.glass,n,1,.774)
  m.detail(()=>{
    for(let j=1;j<n;j++)m.box(l*(j/n-.5),.046,-.163,.058,h-.094,.069,paint)
    if(transom)m.box(0,b,-.167,w-.073,.084,.061,paint)
    for(let j=1;j<=rails;j++)m.box(0,.069+(b-.069)*j/(rails+1),-.156,l,.024,.033,paint)
  })
}

export function driveLamp(m:Model,x:number,y:number,z:number){
  const bronze=0x594e3b
  m.at(x,y,z,-.08,()=>{
    m.column(0,-.021,0,.143,.196,0x847b6f,7)
    m.column(0,.114,0,.071,3.56,bronze,8,.048)
    m.beam([0,3.266,0],[0,3.266,1.167],.045,bronze,6)
    m.column(0,3.098,1.123,.077,.163,bronze,8)
    m.column(0,2.991,1.123,.164,.145,0xede6d1,10,.084)
    m.ellipsoid(0,2.991,1.123,.119,.089,.119,0x8a8279,10,4)
    m.detail(()=>{
      m.column(0,3.573,0,.117,.06,0xe3dfd0,9,.063)
      m.column(0,3.646,0,.035,.296,bronze,6,.021)
      m.beam([0,3.167,.016],[0,3.26,.413],.018,bronze)
    })
  })
}

/** Wall-mounted equipment stays local to the close view. */
export function condensers(m:Model,x:number,y:number,n=1,h=.647){
  m.detail(()=>line(n,(n-1)*.968,u=>{
    m.box(x+u,y,.262,.833,h,.493,0xd4cfbc,Skin.render)
    m.wall(x+u,y+.059,.512,.713,h-.109,0x9d9c93,Skin.compressor,1,1)
    // Slotted intake on the narrow side, seen along the wall below No. 10.
    m.at(x+u-.419,y,.245,-Math.PI/2,()=>{
      m.wall(0,.076,0,.325,h-.152,0x5b6062,Skin.louver,1,.912)
      m.wall(.031,.073,.002,.024,h-.145,0xcac5b8)
    })
    for(const s of sides)m.box(x+u+s*.293,y-.072,.251,.041,.078,.499,0xaaa596)
  }))
}
