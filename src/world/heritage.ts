import { Model, Skin, unit } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, TAU, type V3 } from './math.ts'

export const limestone=0xd4c6af, highlight=0xe8ddc9, cement=0xb9ac98, weathered=0xa29583
export const reveal=0x63594c, timber=0x703e36, oldGlass=0x506372

/** One bay with a deep stone surround, casements and an opening transom. */
export function casements(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,frame=timber,glass=oldGlass) {
  // A colour passed as the pane count would otherwise generate millions
  // of mullions before the first frame, including on the offline renderer.
  if(!Number.isInteger(n)||n<1||n>64)throw new RangeError('窗格数应为 1 到 64 之间的整数')
  const cap=Math.min(.69,h*.265),rail=h-cap
  m.wall(x,y-.035,z+.016,w+.088,h+.13,reveal)
  m.wall(x,y,z+.034,w,h,frame)
  m.wall(x,y+.063,z+.049,w-.15,rail-.09,glass,Skin.glass,n,Math.max(1,Math.round(rail/.774)),.79)
  m.wall(x,y+rail+.051,z+.048,w-.15,cap-.12,shade(glass,1.09),Skin.glass,n,1)
  m.detail(()=>{
    m.box(x,y-.127,z+.047,w+.31,.122,.269,highlight)
    m.box(x,y+h,z+.044,w+.196,.116,.198,cement)
    m.box(x,y+rail-.032,z+.062,w,.087,.07,frame)
    for(let i=1;i<n;i++)m.wall(x-w/2+.076+i*(w-.152)/n,y+.036,z+.081,.049,h-.072,frame)
    for(const s of sides)m.box(x+s*(w*.5-.028),y,z+.061,.075,h,.091,frame)
  })
}

/** Rectangular stone panels with a border and a turned key at each end. */
export function reliefBand(m:Model,x:number,y:number,z:number,w:number,h:number,panels:number) {
  m.box(x,y,z,w,h,.197,limestone)
  m.box(x,y+h-.047,z+.038,w+.055,.071,.226,highlight)
  m.detail(()=>{
    const width=w/panels
    line(panels,w-width,u=>{
      m.wall(x+u,y+.062,z+.102,width-.127,h-.134,weathered)
      m.wall(x+u,y+.101,z+.116,width-.207,h-.212,limestone)
      for(const s of sides){
        const px=x+u+(width*.5-.259)*s
        m.wall(px,y+h*.31,z+.126,.218,h*.38,weathered)
        m.wall(px-.04*s,y+h*.37,z+.136,.24,h*.26,highlight)
        m.wall(px,y+h*.44,z+.147,.096,h*.12,cement)
      }
    })
  })
}

/** Three projecting stages of an unpainted concrete bracket course.
 * y marks the bottom of the tiled roof above it. */
export function corbels(m:Model,width:number,n:number,y:number,z:number,h=.933) {
  const pitch=(width-.54)/n
  m.box(0,y-h,z-.124,width,h,.27,0x766652)
  m.box(0,y-h-.048,z+.034,width+.149,.16,.385,limestone)
  m.box(0,y-.22,z+.24,width+.39,.16,.712,cement)
  line(n,width-.54-pitch,x=>{
    m.box(x,y-.91*h,z+.171,.319,.539*h,.495,cement)
    m.box(x,y-.68*h,z+.208,Math.min(.75,pitch*.72),.155*h,.597,limestone)
    m.detail(()=>{
      const a=Math.min(.335,pitch*.293)
      for(const s of sides)m.box(x+s*a,y-.53*h,z+.242,.168,.324*h,.519,cement)
      m.box(x,y-.41*h,z+.399,Math.min(1.04,pitch*.935),.114,.438,highlight)
      m.box(x,y-.55*h,z+.31,.192,.283*h,.874,limestone)
      m.box(x,y-.537*h,z+.741,.125,.165,.069,weathered)
    })
  })
}

/** Cast parapet with a deep bottom rail, cloud-shaped brace and carved
 * cylindrical finials. sloping runs share the same post spacing. */
export function cloudRail(m:Model,a:V3,b:V3,divisions:number|readonly number[],ornate=true) {
  const count=typeof divisions==='number'?divisions:divisions.length-1
  const at=(i:number)=>typeof divisions==='number'?i/count:divisions[i]
  const length=Math.hypot(b[0]-a[0],b[2]-a[2])
  const yaw=Math.atan2(a[2]-b[2],b[0]-a[0])
  m.at(...a,yaw,()=>{
    const pt=(t:number,h:number):V3=>[t*length,t*(b[1]-a[1])+h,0]
    for(const [h,r,c] of [[.169,.189,cement],[.814,.108,highlight]])m.beam(pt(0,h),pt(1,h),r,c,4)
    for(let i=0;i<=count;i++){
      const [x,y]=pt(at(i),0)
      m.box(x,y-.074,0,.23,1.059,.233,limestone)
      m.detail(()=>{
        m.column(x,y+.979,0,.129,.352,cement,8,.119,Skin.granite)
        for(const h of [1.019,1.144,1.267])m.column(x,y+h,0,.133,.063,limestone,8,.104)
        if(!ornate||i===count) return
        const [u,v]=pt((at(i)+at(i+1))/2,0)
        m.column(u,v+.26,0,.135,.211,cement,6,.066)
        m.column(u,v+.463,0,.067,.271,limestone,6,.162)
        for(const s of sides) {
          m.beam([u,v+.64,0],[u+.247*s,v+.699,0],.073,limestone,5)
          m.beam([u+.247*s,v+.699,0],[u+.303*s,v+.571,0],.069,limestone,5,.045)
        }
      })
    }
  })
}

/** An eight-sided course. The short sides clip the corners of an
 * otherwise rectangular wall. Upper and lower corners can differ. */
export function canted(m:Model,y:number,w:number,d:number,h:number,cut:number,color:number,
  skin:number=Skin.render,inset=0,topCut=cut) {
  const ring=(a:number,b:number,t:number,y:number):V3[]=>[
    [-a+t,y,b],[a-t,y,b],[a,y,b-t],[a,y,-b+t],[a-t,y,-b],[-a+t,y,-b],[-a,y,-b+t],[-a,y,b-t],
  ]
  const foot=ring(w/2,d/2,cut,y),head=ring(w/2-inset,d/2-inset,topCut,y+h)
  for(let i=0;i<8;i++){
    const a=foot[i],b=foot[(i+1)%8],c=head[(i+1)%8],e=head[i]
    m.quad(a,b,c,e,color,skin,Math.hypot(a[0]-b[0],a[2]-b[2]),h,.858)
    m.tri([0,y+h,0],e,c,color)
  }
}

export function metalDome(m:Model,y:number,r:number,h:number,color:number,ribs=0) {
  const n=Math.max(28,ribs*3),rows=r>5?19:11
  const point=(angle:number,t:number):V3=>t>=Math.PI/2-1e-12?[0,y+h,0]:
    [r*Math.cos(t)*Math.sin(angle),y+h*Math.sin(t),r*Math.cos(t)*Math.cos(angle)]
  const bands=Math.round((r+h)*.25*Math.PI/.368),plates=Math.round(TAU*r/.548)
  for(let j=0;j<=rows;j++){
    const t=.5*Math.PI*j/rows
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,q=point(a,t)
      const normal=unit(q[0]/(r*r),(q[1]-y)/(h*h),q[2]/(r*r))
      m.vertex(q,normal,color,Skin.sheet,i*plates/n,bands*j/rows)
      if(i&&j){
        const k=m.index()-1
        m.face(k-n-2,k-n-1,k)
        if(j<rows)m.face(k-n-2,k,k-1)
      }
    }
  }
  for(let i=0;i<ribs;i++){
    const a=TAU*i/ribs
    for(let j=0;j<rows;j++){
      const t=j*Math.PI/(2*rows)
      m.beam(point(a,t),point(a,t+Math.PI/(2*rows)),.063,shade(color,.81),5)
    }
  }
}

/** Large and small angular scrolls. Both faces carry the stepped key. */
export function cloudEnd(m:Model,rim=0xd6c6b3) {
  for(const [i,x,w,h] of [[0,0,.884,.749],[1,.714,.614,.542]]){
    m.box(x,0,0,w,h*.618,.481,rim,Skin.render)
    m.box(x,h*.616,0,w*.859,h*.167,.475,rim,Skin.render)
    m.box(x-w*.04,h*.778,0,w*.666,h*.157,.468,rim,Skin.render)
    m.box(x-w*.131,h*.92,0,w*.287,h*.08,.463,limestone)
    m.detail(()=>{
      const pts=[[.552,.149],[.437,.149],[.437,.286],[.331,.286],[.331,.158],[-.259,.158],[-.259,.258],
        [-.386,.258],[-.386,.704],[-.26,.704],[-.26,.806],[.126,.806],[.126,.746],
        [.279,.746],[.279,.571],[.208,.571],[.208,.366],[-.073,.366],[-.073,.463]]
      for(const s of sides)for(let j=1;j<pts.length;j++){
        const u=i===1?-1:1
        const a=x+pts[j-1][0]*u*w,b=x+pts[j][0]*u*w,c=pts[j-1][1]*h,d=pts[j][1]*h
        const width=Math.abs(b-a),height=Math.abs(d-c),x0=(a+b)/2
        m.wall(x0,Math.min(c,d)-.041,s*.255,width+.074,height+.081,0x837764)
        m.wall(x0,Math.min(c,d)-.016,s*.278,width+.063,height+.05,highlight)
      }
    })
  }
}
