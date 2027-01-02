import { cappedHip, hallRafter } from './hallEaves.ts'
import { angleBeam, bookHip, bookRidge, saddleCap, tileEnd } from './roofOrnaments.ts'
import { coincident, Model, Skin, unit } from './mesh.ts'
import { clamp, lerp, shade, type V3 } from './math.ts'
import { line, sides, turns } from './details.ts'

// Cast stone and grey-green glazed clay. The ridges stay light against the
// tiles even when the upper slope is in shadow.
export const glaze=0x28878b, tileEdge=0x246568, crest=0xd3c5ac, trim=0xeadfc8
const fascia=0x665346, bracket=0xb7a990

export const shift=([x,y,z]:V3,dy:number,dz=0):V3=>[x,y+dy,z+dz]
export type Slope=(t:number,u:number)=>V3

// Roof texels are spaced in metres along x. Across a hip the panel
// narrows as it climbs, so keeping the same u would fan the last roll
// sideways across several painted rows. End it on the first course or
// at the diagonal ridge, whichever the vertical line reaches first.
export function barrelCourse(p:Slope,t:number,segments:number){
  const row=(t:number)=>Array.from({length:segments+1},(_,i)=>p(t,i*2/segments-1))
  const a=row(0),b=row(t)
  const between=(l:V3,r:V3,f:number):V3=>[lerp(l[0],r[0],f),lerp(l[1],r[1],f),lerp(l[2],r[2],f)]
  const point=(x:number,back=false):V3=>{
    const left=b[0][0]-a[0][0],right=a[segments][0]-b[segments][0]
    const f=back?Math.min(1,.069/t,
      left>0?(x-a[0][0])/left:1,right>0?(a[segments][0]-x)/right:1):0
    const l=lerp(a[0][0],b[0][0],f),r=lerp(a[segments][0],b[segments][0],f)
    const j=Math.min(segments-1,Math.floor(segments*clamp((x-l)/(r-l||1))))
    // Interpolate on the same diagonal as the two roof triangles.
    const c=between(a[j],b[j+1],f)
    const d=x<c[0]?between(a[j],b[j],f):between(a[j+1],b[j+1],f)
    return between(c,d,clamp((x-c[0])/(d[0]-c[0]||1)))
  }
  return point
}

// Project each roll up the slope at constant x. Near the corners the
// diagonal stone ridge intercepts the roll before the top course.
export function barrel(m:Model,p:Slope,a:V3,x:number,r:number,rows:number[],color:number,u:number,rise=.074) {
  const left=p(0,-1)[0],right=p(0,1)[0]
  const l=p(1,-1)[0]-left,b=right-p(1,1)[0]
  const end=Math.min(rows[rows.length-1],l>0?(x-left)/l:1,b>0?(right-x)/b:1)
  const at=(t:number)=>{
    const v=left+l*t,w=right-b*t
    return p(t,2*clamp((x-v)/(w-v))-1)
  }
  const ts=rows.filter(t=>t<end-.018)
  ts.push(end)
  let v=0,prev=a
  for(const [j,t] of ts.entries()){
    const q=j?at(t):a,low=at(Math.max(0,t-.012)),high=at(Math.min(end,t+.012))
    const slope=(high[1]-low[1])/(low[2]-high[2])
    if(j)v+=Math.hypot(prev[1]-q[1],prev[2]-q[2])
    for(let i=0;i<=5;i++){
      const c=Math.cos(i*Math.PI/5),s=Math.sin(i*Math.PI/5),k=m.index()
      const h=j?.011+rise*s:r*s
      m.vertex([x+r*c,q[1]+h,q[2]+(j?0:.016)],unit(c,s,s*slope),
        shade(color,1-t*.059),Skin.glazedRoll,u+.259*c/3.24,v)
      if(i&&j){
        m.face(k-7,k-1,k)
        m.face(k-7,k,k-6)
      }
    }
    prev=q
  }
}

interface GlazedSlope {pitch:number,rising:boolean}
export interface TileRows { origin:number,scale:number,run:number }

/** Keep the row spacing and the joint positions when the roof continues
 * above a lower section, without adding a second eave at the seam. */
export function roofPanel(m:Model,p:Slope,rows:number[],color:number,segments:number,grid:TileRows,flat=false){
  const stride=segments+1
  let v=grid.run
  for(let j=0;j<rows.length;j++) {
    const t=rows[j]
    const apex=coincident(p(t,-1),p(t,1))&&coincident(p(t,0),p(t,1))
    if(j){
      const prev=p(rows[j-1],0),next=p(t,0)
      v+=Math.hypot(next[1]-prev[1],next[2]-prev[2])
    }
    for(let i=0;i<=segments;i++){
      const u=2*i/segments-1,q=p(t,u)
      const l=p(t,u-.001),r=p(t,u+.001)
      const e=p(clamp(t-.001),u),h=p(clamp(t+.001),u)
      const dx=(r[1]-l[1])/Math.max(r[0]-l[0],.00001)
      const dy=(h[1]-e[1]-dx*(h[0]-e[0]))/Math.max(e[2]-h[2],.00001)
      m.vertex(q,unit(-dx,1,dy),shade(color,1-.069*t),flat?Skin.flatTile:Skin.roof,(q[0]-grid.origin)*grid.scale+.5/3.24,v)
      if(i&&j) {
        const k=m.index()-1
        m.face(k-stride-1,k-stride,k)
        if(!apex)m.face(k-stride-1,k,k-1)
      }
    }
  }
  return {...grid,run:v}
}

/** A roof panel runs from a flared eave (t=0) to a ridge or light well
 * (t=1). All the trim, tile courses and underside use the same edge. */
export function tiledSlope(m:Model,p:Slope,rows:number[],color=glaze,segments=20,soffitColor=fascia,flat=false,ends:boolean|'carved'|'timber'|'plaster'|'library'|'engineering'|'gym'|'clerestory'|'belt'=true,cast:boolean|'board'=false,tiles?:GlazedSlope) {
  const a=p(0,-1),b=p(0,1),width=b[0]-a[0]
  const roll=color===glaze?tileEdge:shade(color,.674)
  const library=ends==='library',engineering=ends==='engineering',gym=ends==='gym'
  const n=tiles?2*Math.round(width/(2*tiles.pitch)):engineering?106:gym?2*Math.round(width/.484):library?2*Math.round(width/.54):Math.max(1,Math.round(width/.265))
  const scale=n/(width*3.24)
  const grid=roofPanel(m,p,rows,color,segments,{origin:a[0],scale,run:0},flat)
  // Follow the tile runs. Scaling the eave about the origin slices
  // through the flared corners of a long wing or an offset gable.
  const belt=ends==='belt',shallow=ends==='clerestory'||belt,white=ends==='plaster'||shallow||gym
  const soffit=(u:number):V3=>{
    const [x,,z]=p(cast||gym?1:.46,u)
    // On the law hall the rafters climb away from the tile ends.
    // Their upper lengths must clear the brickwork above the lintels.
    const y=tiles?.rising?1.164+.063*p(0,u)[1]:shallow?-.221:-.373
    return [x,y,z]
  }
  const middle=(u:number):V3=>{
    const [x,y,z]=p(white?.166:.137,u)
    if(tiles?.rising)return [x,.091+.516*p(0,u)[1],z]
    return [x,Math.min(y,p(0,u)[1]*(white?.604:.448))-(white?.206:.254),z]
  }
  const timber=ends==='timber'
  const form=cast==='board'
  const soffitSkin=form?Skin.boardForm:cast||timber||white||engineering?Skin.render:Skin.grille
  const lip=white||form?soffitColor:timber?0x946843:roll
  for(let i=0;i<segments;i++){
    const u=i*2/segments-1,v=(i+1)*2/segments-1
    const a=p(0,u),b=p(0,v)
    m.quad(shift(a,-.195),shift(b,-.195),b,a,lip,timber||white||form?Skin.render:Skin.grille,(b[0]-a[0])*3.8,1)
    m.quad(middle(u),middle(v),shift(b,-.195),shift(a,-.195),soffitColor,soffitSkin,(b[0]-a[0])*3.8,1)
    m.quad(soffit(u),soffit(v),middle(v),middle(u),soffitColor,soffitSkin,(b[0]-a[0])*3.8,1,form?.69:1)
    m.beam(shift(a,-.189),shift(b,-.189),.049,belt?soffitColor:white?0xe7dfd2:timber?0x8c6545:bracket,4)
  }
  if(!ends)return grid
  // Round tile ends with a pointed drip between adjacent rolls. Most of
  // the detail is confined to this thin strip in the near mesh.
  m.detail(()=>{
    const course=(ends==='carved'||timber||white||library||engineering)&&!flat?barrelCourse(p,rows[1],segments):undefined
    for(let i=0;i<n;i++){
      const u=(i+.5)*2/n-1,r=.31*width/n
      const [x,y,z]=course?course(a[0]+(i+.5)*width/n):p(0,u)
      if(flat){
        m.wall(x,y-.091,z+.011,width/n-.02,.096,shade(color,1.064))
        continue
      }
      // A solid stone cap closes the hips of the two classroom halls.
      // Stop the end rolls inside it. The first drip would cut the cap.
      if(course){
        if(!timber||i>0&&i<n-1){
          const drip=timber&&i===1?null:course(a[0]+i*width/n)
          if(tiles){
            const tint=shade(color,.968+.067*Math.sin(i*37.671))
            tileEnd(m,[x,y,z],drip,null,r,tint)
            barrel(m,p,[x,y,z],x,r,rows,tint,(x-a[0])*scale+.5/3.24,r*.84)
          }else tileEnd(m,[x,y,z],drip,course(x,true),r,color)
        }
      }
      else{
        const q:V3=[x,y,z+.033]
        for(let j=0;j<6;j++){
          const end=(k:number):V3=>[x+r*Math.cos(k*Math.PI/3),y+r*Math.sin(k*Math.PI/3),z+.009]
          m.tri(q,end(j),end(j+1),j<3?shade(color,1.29):color)
        }
        const [ax,ay,az]=p(0,u-1/n)
        m.tri([ax-.079,ay-.062,az+.012],[ax,ay-.236,az+.042],[ax+.079,ay-.062,az+.012],shade(color,1.17))
      }
      if(engineering||belt||gym)continue
      // The short eave over the club ventilators has only one run of
      // exposed white tails. A dropped inner tier covers the glass.
      if(shallow){
        const back=soffit(u)[2],depth=z-.052-back
        m.box(x,-.304,back+depth/2,.119,.118,depth,0xece5d7,Skin.render)
        continue
      }
      if(timber||white||library)hallRafter(m,soffit(u),middle(u),[x,y-.195,z-.061],white)
      else if(!cast&&i%2===0) {
        const [a,b,c]=middle(u)
        m.quad([a-.054,b-.064,c],[a+.054,b-.064,c],
          [x+.061,y-.278,z-.034],[x-.061,y-.278,z-.034],bracket)
        m.wall(x,y-.286,z-.029,.118,.073,trim)
      }
    }
    // Both concrete eaves have their own rafter spacing. At Songqing a
    // rafter lies on the centre line, between two adjacent tile heads.
    const tails=engineering?96:gym?n+1:0
    for(let i=0;i<tails;i++){
      const u=2*(i+.5)/tails-1
      hallRafter(m,soffit(u),middle(u),shift(p(0,u),-.195,-.076),true,gym?.81:1)
    }
  })
  return grid
}

// Silhouettes on the diagonal hips. The longer leading figure has a
// raised head and the rectangular load seen on the library's ridge.
export function ridgeFigure(m:Model,lead:boolean) {
  const size=lead?1.18:1
  m.beam([0,.116,-.098],[0,.109,.065],.087,bracket,6,.094)
  m.beam([0,.113,.047],[0,.261*size,.097],.069,crest,6,.054)
  m.ellipsoid(0,.275*size,.108,.071,.067,.089,trim,6,3)
  m.beam([0,.081,-.07],[0,.174,-.154],.034,crest,5,.014)
  for(const s of sides)m.beam([s*.058,.014,.105],[s*.045,.158,.069],.025,trim,4)
  if(lead){
    m.box(0,.19,-.055,.197,.091,.111,crest)
    m.beam([0,.278,.136],[0,.262,.217],.045,trim,5,.037)
    m.beam([0,.213,-.049],[0,.354,-.035],.065,bracket,6,.046)
  }
}

export function rib(m:Model,edge:(t:number)=>V3,figures:number|'books'|'saddle'=0,steps=9) {
  const start=edge(0),end=edge(1)
  const yaw=Math.atan2(start[0]-end[0],start[2]-end[2])
  const length=Math.hypot(start[0]-end[0],start[2]-end[2])
  if(figures==='books')bookHip(m,edge,yaw,steps,length)
  else for(let i=0;i<steps;i++){
    if(figures==='saddle'&&!i)continue
    const a=edge(i/steps),b=edge((i+1)/steps)
    m.beam(shift(a,.095),shift(b,.095),.153,crest,6)
    m.beam(shift(a,.235),shift(b,.235),.082,trim,5)
  }
  m.at(...start,yaw,()=>{
    if(figures==='saddle')return saddleCap(m)
    if(figures==='books'){
      m.box(0,-.202,.029,.235,.45,.11,crest)
      angleBeam(m)
    }else{
      m.box(0,-.21,.026,.207,.597,.155,crest)
      m.beam([0,.297,0],[0,.509,.114],.098,trim,6,.048)
    }
  })
  if(!figures||figures==='saddle')return
  m.detail(()=>{
    if(figures==='books')return bookRidge(m,edge,yaw,length)
    const step=Math.min(.77/figures,.401/length)
    for(let i=0;i<figures;i++) {
      const a=edge((i+1)*step)
      m.at(...shift(a,.295),yaw,()=>ridgeFigure(m,i===0))
    }
  })
}

/** Raised ridge capped with two inward scrolls. */
function ridge(m:Model,half:number,y:number) {
  const h=.319
  m.box(0,y-.095,0,2*half,h+.075,.336,crest)
  m.beam([-half,y+h,0],[half,y+h,0],.115,trim,8)
  for(const s of sides)m.at(s*half,y,0,s<0?Math.PI:0,()=>{
    m.box(-.137,0,0,.447,h+.388,.48,bracket)
    m.box(-.137,h+.339,0,.55,.124,.55,trim)
    m.beam([-.96,h-.05,0],[-.22,h+.25,0],.181,crest,6)
    m.detail(()=>{
      for(const face of sides){
        const point=(i:number):V3=>[-.332+Math.cos(i*.52)*(.314-i*.015),
          h+.022+Math.sin(i*.52)*(.314-i*.015),face*.287]
        for(let j=0;j<15;j++)m.beam(point(j),point(j+1),.039,trim,4)
      }
    })
  })
}

export function gableWindow(m:Model,w:number,h:number,z:number,y:number) {
  // Stepped rectangular lights, cropped to the sloping bargeboards.
  const n=Math.max(3,Math.round(w/.754)|1)
  line(n,w-w/n,x=>{
    const top=h*(1-2*Math.abs(x)/w)-.19
    if(top<.27)return
    m.wall(x,y,z,w/n-.105,top,0x54493e)
    m.wall(x,y+.062,z+.025,w/n-.212,top-.132,0x647981,Skin.glass,2,Math.max(1,Math.round(top/.54)),.8)
  })
  m.box(0,y-.147,z,w+.31,.142,.172,trim)
}

interface RoofSpec {
  lift?:number
  profile?:(t:number,u:number)=>number
  ridge?:(m:Model,half:number,rise:number)=>void
  figures?:number|'books'|'saddle'|'scroll'
  carved?:boolean
  cut?:number
  flat?:boolean
  vented?:boolean
  limeRidge?:boolean
  hip?:boolean
  color?:number
  gable?:'lattice'|'plain'|'round'|'fanlight'|'cross'
  well?:[number,number]
  /** Width of a tile run, when the round rolls continue up to the ridge. */
  tiles?:GlazedSlope
  /** Signed x of a plain return into a taller wall, in place of one hip. */
  abut?:number
}

/** Hip-and-gable, hipped or courtyard roof. The length runs along x.
 * Courtyards are open all the way through the roof, including the soffit. */
export function periodRoof(m:Model,w:number,d:number,rise:number,style:RoofSpec={}) {
  const {well,abut=0,lift=rise*.29,figures=0,color=glaze,gable='lattice'}=style
  const hip=!!well||style.hip,join=hip?1:style.cut??.41
  const a=w/2,b=d/2,u=well?well[0]/2:a-Math.min(a*.81,b*join),v=well?well[1]/2:hip?.003:b*(1-join)
  const curve=style.limeRidge?.181:style.vented?.238:figures==='saddle'?.483:.64
  const height=style.profile??((t:number,p:number)=>rise*((1-curve)*t+curve*t*t)+lift*Math.abs(p)**4.85*(1-t)**2.94)
  const long:Slope=(t,p)=>[p*lerp(a,u,clamp(t/join)),height(t,p),lerp(b,hip?v:0,t)]
  const stopped=(end:number):Slope=>(t,p)=>{
    const side=Math.sign(end)
    const x=lerp(a,u,clamp(t/join))
    return [lerp(-x*side,end,(1+p*side)*.5),height(t,Math.min(p*side,0)),b*(1-t)]
  }
  const short:Slope=(t,p)=>[p*lerp(b,v,t),height(t*join,p),lerp(a,u,t)]
  if(abut){
    const end=-Math.sign(abut)*w*.4235
    m.box((end+abut)/2,-.571,0,Math.abs(end-abut),.588,d*.854,fascia)
  }else if(!well)m.box(0,-.571,0,w*.847,.588,d*.854,fascia)
  const ends=style.vented||figures==='saddle'?'plaster':figures==='scroll'?'timber':style.carved||figures==='books'?'carved':true
  const underside=style.vented?0xdbcbb0:figures==='saddle'?0xb6a991:fascia
  const segments=figures==='scroll'?60:20
  const low=[0,.062,.162,.315,.496,.742,1]
  for(const [i,yaw] of turns.entries())m.at(0,0,0,yaw,()=>{
    if(i%2===0){
      const edge=i===0?abut:-abut,side=Math.sign(edge)
      const surface=edge?stopped(edge):long
      const rows=hip?low:[...low.map(t=>t*join),.56,.692,.819,.923,1]
      tiledSlope(m,surface,rows,color,segments,underside,style.flat,ends,false,style.tiles)
      for(const s of sides)if(s!==side){
        const path=(t:number)=>surface(join*t,s)
        if(figures==='scroll')cappedHip(m,path)
        else rib(m,path,figures)
      }
      if(edge)for(let j=1;j<rows.length;j++){
        const l=surface(rows[j-1],side),r=surface(rows[j],side)
        m.quad([edge,-.53,l[2]],[edge,-.53,r[2]],r,l,crest,Skin.granite,l[2]-r[2],r[1]+.53)
        m.beam(l,r,.093,crest,6)
      }
      return
    }
    if(Math.sign(abut)===(i===1?1:-1))return
    tiledSlope(m,short,low,color,segments,underside,style.flat,ends,false,style.tiles)
    if(!hip){
      const y=height(join,0)-.061
      // The grey hall has a recessed triangular field behind broad,
      // stepped bargeboards. Each end meets the small hipped skirt.
      const wall=style.vented?u-.382:u
      if(style.limeRidge)m.box(0,y-.075,u,2*v+.099,.109,.157,0xd9cfb9,Skin.weathered)
      for(const s of sides) {
        const point=(t:number):V3=>[s*b*(1-t),height(t,1),u]
        for(let j=0;j<6;j++){
          const p=point(lerp(join,1,j/6)),q=point(lerp(join,1,(j+1)/6))
          // The two rakes are sampled from opposite corners. Lay the wall
          // panels left to right on both halves so the whole gable faces out.
          const [l,r]=s<0?[p,q]:[q,p]
          m.quad([l[0],y,wall],[r[0],y,wall],[r[0],r[1],wall],[l[0],l[1],wall],
            style.vented?0x968e80:trim,Skin.render,r[0]-l[0],Math.max(p[1],q[1])-y)
          if(style.vented){
            const a=(t:V3,dy:number,dz:number):V3=>[t[0],Math.max(y,t[1]+dy),u+dz]
            const plane=(h:number,z:number,k:number,w:number,c:number)=>{
              if(h!==k&&a(r,k,w)[1]===y&&a(l,k,w)[1]===y)return
              m.quad(a(l,h,z),a(r,h,z),a(r,k,w),a(l,k,w),c,Skin.render)
            }
            plane(-1.228,-.382,-1.041,-.289,0x342d25)
            plane(-1.041,-.289,-.723,-.112,0x433c33)
            plane(-.723,-.112,-.442,-.112,0xbeb4a2)
            plane(-.442,-.112,-.397,.103,0x604e3c)
            plane(-.397,.103,.173,.103,0xf5eede)
            plane(.173,.103,.163,-.151,0xe6dccb)
            m.beam(shift(p,.149,.078),shift(q,.149,.078),.098,trim,5)
            // Each rake projects over a raised, rectangular shoe.
            if(!j){
              const x=p[0]+.113*s
              m.box(x,y+.033,u-.537,.39,.487,1.284,0xe7decc,Skin.weathered)
              m.box(x,y+.473,u-.54,.49,.122,1.331,0xf2ecdf)
              m.box(x,y+.11,u+.11,.283,.331,.074,0x9a8f7e)
            }
            continue
          }
          m.beam(shift(p,.04,.04),shift(q,.04,.04),.159,crest,6)
          m.beam(shift(p,.203,.055),shift(q,.203,.055),.083,trim,5)
          m.beam(shift(p,-.204,.06),shift(q,-.204,.06),.052,color===glaze?tileEdge:shade(color,.674),4)
        }
      }
      if(gable==='cross'){
        // Deep triangular recess on the short faces of the old library.
        // Two central lights under a crossbar and two sloping side lights.
        const a=v*.601,h=rise-y-1.291,base=y+.723,z=u+.087
        m.tri([-a,base,z],[a,base,z],[0,base+h,z],0x576875)
        for(const s of sides){
          m.beam([s*a,base,z],[0,base+h,z],.098,trim,4)
          m.beam([s*a*1.203,base-.159,z],[0,base+h+.219,z],.092,crest,4)
          m.box(s*a*.394,base,z+.044,.132,h*.593,.126,trim)
        }
        m.box(0,base-.085,z,a*2+.079,.122,.146,trim)
        m.box(0,base,z+.039,.156,h,.137,trim)
        m.box(0,base+h*.463,z+.043,a*1.093,.136,.158,trim)
        m.detail(()=>{
          line(17,a*1.889,x=>m.wall(x,base,z+.04,.027,h*(1-Math.abs(x)/a),0xbaa98e))
          for(let j=1;j<7;j++)m.wall(0,base+h*j/7,z+.046,a*2*(1-j/7),.029,0xb2a792)
          m.box(0,rise-.698,u+.094,.34,1.354,.132,crest)
          m.box(0,rise-.626,u+.163,.187,1.158,.026,trim)
        })
      }
      if(gable==='fanlight'){
        const span=v*.915,h=rise-y-.472,z=u+.051,base=y+.158
        m.tri([-span,base,z],[span,base,z],[0,base+h,z],0x455460)
        for(const s of sides)m.beam([s*span,base,z],[0,base+h,z],.114,trim,4)
        m.box(0,base-.113,z,span*2+.161,.139,.171,trim)
        line(13,span*1.788,x=>m.box(x,base,z+.012,.107,h*(1-Math.abs(x)/span),.093,0xcacdc8))
        for(const t of [.325,.647])m.box(0,base+t*h,z+.047,span*2*(1-t),.071,.091,0xcacdc8)
      }
      if(gable==='lattice')gableWindow(m,v*1.43,(rise-y)*.659,u+.054,y+.228)
      if(gable==='round')for(const s of sides)
        m.ellipsoid(.207*v*s,y+.281*(rise-y),u+.014,.224,.224,.038,0x474640,14,6)
    }
  })
  if(well) {
    for(const s of sides){
      m.box(s*u,rise-.38,0,.321,.411,2*v+.188,bracket)
      m.box(0,rise-.38,s*v,2*u+.18,.411,.321,bracket)
      m.box(s*u,rise,0,.493,.167,2*v+.46,trim)
      m.box(0,rise,s*v,2*u,.167,.493,trim)
    }
  }else if(style.vented){
    // The grey western hall of the former physics building has a straight
    // lime ridge with capped vents at its ends and centre.
    m.box(0,rise-.079,0,2*u+.321,.418,.441,trim)
    m.box(0,rise+.253,0,2*u+.337,.095,.546,0xf2ecdf)
    for(const x of [.543-u,0,u-.543]){
      m.box(x,rise+.187,0,1.194,.243,.688,crest)
      m.box(x,rise+.386,0,.846,.177,.596,trim)
      m.box(x,rise+.552,0,.723,.047,.561,0x60574f)
      for(const s of sides)m.box(x+s*.235,rise+.573,0,.062,.451,.351,0xbdb7a6)
      m.box(x,rise+1.014,0,.639,.063,.473,0x4d4f52)
      m.box(x,rise+1.074,0,.618,.065,.467,0xede3d1)
      m.detail(()=>m.beam([x,rise+1.097,0],[x,rise+1.889,0],.014,0x75776f,5,.007))
    }
  }else if(style.limeRidge){
    // The white ridges on the Meiyuan blocks end in two low caps.
    m.box(0,rise-.114,0,u*2+.465,.407,.343,0xd3c5ad,Skin.weathered)
    m.box(0,rise+.264,0,u*2+.545,.104,.424,0xf2e8d3,Skin.weathered)
    for(const s of sides){
      m.box(s*(u-.049),rise-.006,0,.432,.471,.494,0xeee6d5,Skin.weathered)
      m.box(s*(u-.049),rise+.451,0,.488,.075,.553,trim)
    }
  }else if(abut){
    const outer=-Math.sign(abut)*u
    m.at((outer+abut)/2,0,0,0,()=>ridge(m,Math.abs(outer-abut)*.5,rise))
  }else (style.ridge??ridge)(m,u,rise)
}
