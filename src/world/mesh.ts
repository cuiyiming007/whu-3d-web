import * as T from 'three'
import { Frame, TAU, shade, type V2, type V3 } from './math.ts'

/** Texture coordinates use metres unless the surface has an explicit repeat. */
export const Skin = {
  plain: 0, stone: 1, roof: 2, glass: 3, paving: 4, terrain: 5,
  water: 6, facade: 7, road: 8, lime: 9, track: 10, grille: 11,
  bark: 12, foliage: 13, cherry: 14, pine: 15, brick: 16, court: 17,
  // The leaf atlas occupies 18–20. Plaques start at FIRST_SIGN in software/raster.ts.
  metal: 21, lake: 22, greenhouse: 23, curtain: 24, academic: 25, horizon: 26,
  granite: 27, ashlar: 28, render: 29, rubble: 30, sheet: 31, flatTile: 32, ceramic: 33, panel: 34, decking: 35, lawn: 36, slip: 37, louver: 38, screen: 39,
  loggia: 40, compressor: 41, membrane: 42, plaza: 43, bond: 44, carving: 45, jet: 46, spray: 47, marble: 48, tileEnd: 49, skylight: 50,
  casement: 51, limeBrick: 52, washed: 53, grassPaver: 54, terrazzo: 55, lacquer: 56, weathered: 57, glassBlock: 58, channelGlass: 59, smallSlip: 60, patina: 61, veined: 62, standingSeam: 63,
  domeRender: 64, pressedTile: 65, pebbleDash: 66, hammered: 67, trumpetVine: 68, repointed: 69, terrace: 70, ridgeGlass: 71, flagstone: 72, battenSeam: 73, terraCotta: 74, longSlip: 75, scoredStone: 76, longPaver: 77, boardForm: 78, stainedStep: 79, pointedRubble: 80, runoff: 81,
  rainStreaks: 82, glazedRoll: 83, squarePaver: 84, veinedRock: 85,
} as const

export type Paint = number
export interface Label {
  pos: V3
  basis?: [V3,V3]
  w: number
  h: number
  yaw: number
  words: string
  ink: string
  background: string
  draw?: (ctx:CanvasRenderingContext2D)=>void
  // Optional vertical and depth offsets along the width of a curved inscription.
  profile?: V2[]
}
export interface Chunk {
  mesh: T.Mesh
  distance: number
  center: T.Vector3
  radius: number
  load?: () => void
}

export function unit(x: number, y: number, z: number): V3 {
  const scale = 1 / (Math.sqrt(x*x+y*y+z*z) || 1)
  return [x*scale, y*scale, z*scale]
}
export function coincident(a:V3,b:V3) {
  return Math.abs(a[0]-b[0])<1e-8&&Math.abs(a[1]-b[1])<1e-8&&Math.abs(a[2]-b[2])<1e-8
}
export function normal(a: V3, b: V3, c: V3): V3 {
  const x = b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2]
  const u = c[0]-a[0], v=c[1]-a[1], w=c[2]-a[2]
  return unit(y*w-z*v, z*u-x*w, x*v-y*u)
}

// Geometry is assembled a building at a time. Recycle the temporary
// work arrays as they grow, keeping at most one per power-of-two size.
// The final Three.js attributes each own a view into an exact-size copy.
const empty=new ArrayBuffer(0)
const spare=new Map<number,ArrayBuffer>()
function borrow(size:number) {
  const b=spare.get(size)
  if(!b)return new ArrayBuffer(size)
  spare.delete(size)
  return b
}
function recycle(b:ArrayBuffer) {
  if(b.byteLength>0&&b.byteLength<=2_000_000)spare.set(b.byteLength,b)
}

class Buffer {
  length=0
  count=0
  p=new Float32Array(empty)
  n=new Int8Array(empty)
  c=new Uint8Array(empty)
  uv=new Float32Array(empty)
  triangles=new Uint32Array(empty)
  grow() {
    const size=this.length*2||768, b=borrow(size*10)
    const p=new Float32Array(b,0,size),uv=new Float32Array(b,4*size,size)
    const n=new Int8Array(b,8*size,size),c=new Uint8Array(b,9*size,size)
    p.set(this.p);n.set(this.n);c.set(this.c);uv.set(this.uv)
    recycle(this.p.buffer)
    this.p=p;this.n=n;this.c=c;this.uv=uv
  }
  face(a:number,b:number,c:number){
    if(this.count===this.triangles.length) {
      const next=new Uint32Array(borrow((this.count*2||1152)*4))
      next.set(this.triangles)
      recycle(this.triangles.buffer)
      this.triangles=next
    }
    this.triangles[this.count++]=a
    this.triangles[this.count++]=b
    this.triangles[this.count++]=c
  }
  geometry() {
    const g = new T.BufferGeometry()
    const size=this.length,Index=size<65535*3?Uint16Array:Uint32Array
    const bytes=this.count*Index.BYTES_PER_ELEMENT
    const b=new ArrayBuffer(10*size+bytes)
    const indices=new Index(b,8*size,this.count)
    indices.set(this.triangles.subarray(0,this.count))
    const p=new Float32Array(b,0,size)
    const uv=new Float32Array(b,4*size,size)
    const n=new Int8Array(b,8*size+bytes,size),c=new Uint8Array(b,9*size+bytes,size)
    p.set(this.p.subarray(0,size))
    uv.set(this.uv.subarray(0,size))
    n.set(this.n.subarray(0,size))
    c.set(this.c.subarray(0,size))
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('normal',new T.BufferAttribute(n,3,true))
    g.setAttribute('tint',new T.BufferAttribute(c,3,true))
    g.setAttribute('surface',new T.BufferAttribute(uv,3))
    g.setIndex(new T.BufferAttribute(indices,1))
    g.computeBoundingSphere()
    return g
  }
}

/** Batch all fixed primitives of a building into one draw per level of detail. */
export class Model {
  readonly labels: Label[] = []
  protected frame = new Frame()
  private elevation = 0
  private buf = new Buffer()
  private main = this.buf
  private trim = new Buffer()
  private pending?: {frame:Frame,level:number,draw:()=>void}[]

  /** Opt in only on buildings whose detail callbacks are pure geometry.
   * Vegetation, signs and paths may depend on construction order. */
  constructor(mode:'immediate'|'deferred'='immediate',private readonly padding=36) {
    if(mode==='deferred')this.pending=[]
  }

  at(x: number, y: number, z: number, yaw: number, draw: () => void) {
    const prev = this.frame, base = this.elevation
    this.frame = new Frame(prev.x+prev.c*x+prev.s*z, prev.z-prev.s*x+prev.c*z, prev.yaw+yaw)
    this.elevation += y
    draw()
    this.frame = prev
    this.elevation = base
  }
  detail(draw: () => void) {
    if(this.pending){
      this.pending.push({frame:this.frame,level:this.elevation,draw})
      return
    }
    const prev = this.buf
    this.buf = this.trim
    draw()
    this.buf = prev
  }
  private finish() {
    const pending=this.pending
    if(!pending)return
    this.pending=undefined
    const frame=this.frame,level=this.elevation
    for(const step of pending){
      this.frame=step.frame
      this.elevation=step.level
      this.detail(step.draw)
    }
    this.frame=frame
    this.elevation=level
  }
  label(x: number, y: number, z: number, w: number, h: number, words: string, ink: string, background: string,
    axes?:[V3,V3],draw?:Label['draw'],profile?:V2[]) {
    const [a,b] = this.frame.world(x,z)
    const {c,s,yaw}=this.frame
    const rotate=([u,v,w]:V3):V3=>[c*u+s*w,v,-s*u+c*w]
    const basis:[V3,V3]|undefined=axes?[rotate(axes[0]),rotate(axes[1])]:undefined
    this.labels.push({pos:[a,this.elevation+y,b],w,h,yaw,basis,words,ink,background,draw,profile})
  }
  index() { return this.buf.length / 3 }
  vertex(p: V3, n: V3, color: Paint, skin = 0, u = 0, v = 0) {
    const f = this.frame, g = this.buf
    const i=g.length
    if(i===g.p.length)g.grow()
    g.p[i]=f.x+f.c*p[0]+f.s*p[2];g.p[i+1]=this.elevation+p[1];g.p[i+2]=f.z-f.s*p[0]+f.c*p[2]
    g.n[i]=Math.round((f.c*n[0]+f.s*n[2])*127);g.n[i+1]=Math.round(n[1]*127)
    g.n[i+2]=Math.round((f.c*n[2]-f.s*n[0])*127)
    g.c[i]=color>>16;g.c[i+1]=color>>8;g.c[i+2]=color
    if(skin===Skin.standingSeam||skin===Skin.battenSeam){
      // Local metre coordinates keep seams parallel all the way up to
      // a diagonal hip. A rectangular UV map would pinch at the ridge.
      u=Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0]
    }else if(skin===Skin.longSlip){
      // The white tile courses at Fengyuan have about four times the
      // horizontal pitch of their height. Keep them level across the piers
      // and spandrels. Both renderers already share the running-bond shader.
      const across=Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0]
      u=across/(.213*4.89)
      v=(Math.abs(n[1])>.92?p[2]:g.p[i+1])/(.054*15.67)
      skin=Skin.slip
    }else if(skin===Skin.veinedRock){
      // Keep the bands continuous as they turn over a boulder's shoulder.
      u=p[0]+.234*(p[2]-.479)
      v=p[1]-.613*(p[2]-.479)
    }else if(skin===Skin.boardForm){
      // Formwork impressions run back from the lip, even where the
      // concrete bends up at a corner. Keep the local eave frame.
      u=p[0];v=p[2]
    }else if(skin===Skin.longPaver){
      // Narrow staggered slabs in the Wanlin forecourt. Use metres
      // along and across the flight, including the inclined strips.
      u=p[2];v=p[0]
    }else if(skin===Skin.flagstone){
      // Each band of the apron is a separate polygon. Share one grid
      // between the bands, the paving around the wells and the ramp.
      u=p[0];v=p[2]
    }else if(skin===Skin.washed){
      // Rain and rising damp use relative wall height in both renderers.
      // Quad ends may carry metre dimensions. Preserve fractional ranges
      // on mouldings, but keep horizontal caps outside both wet zones.
      v=Math.abs(n[1])>.995?.5:Math.max(0,Math.min(v,1))
    }else if(skin===Skin.lacquer||skin===Skin.patina){
      // Carry the horizontal normal for the software specular highlight.
      u=f.c*n[0]+f.s*n[2];v=f.c*n[2]-f.s*n[0]
    }else if(skin===Skin.pointedRubble||skin===Skin.rubble||skin===Skin.bond||skin===Skin.limeBrick||skin===Skin.repointed||skin===Skin.ashlar||skin===Skin.terrazzo||skin===Skin.scoredStone||skin===Skin.stone){
      // Project onto the actual wall tangent. Using world X+Z compresses
      // diagonal masonry into stripes. Carry the same phase over successive
      // stair and plinth segments, including sloping quadrilaterals.
      if(Math.abs(n[1])>.92){
        u=g.p[i];v=g.p[i+2]
      }else{
        const nx=f.c*n[0]+f.s*n[2],nz=-f.s*n[0]+f.c*n[2]
        u=(g.p[i]*nz-g.p[i+2]*nx)/(Math.hypot(nx,nz)||1)
        v=g.p[i+1]
      }
    }
    g.uv[i]=u;g.uv[i+1]=v;g.uv[i+2]=skin
    g.length+=3
  }
  face(a: number,b: number,c: number) {
    this.buf.face(a,b,c)
  }
  /** Convex planar end, with its own hard edge. Reusing the side normals
   * here would interpolate opposing directions across the centre. */
  cap(ring: V3[], color: Paint, skin = 0) {
    const k=this.index(),step=Math.floor(ring.length/3)
    const n=normal(ring[0],ring[step],ring[2*step])
    for(const p of ring)this.vertex(p,n,color,skin)
    for(let i=2;i<ring.length;i++)this.face(k,k+i-1,k+i)
  }
  quad(a: V3, b: V3, c: V3, d: V3, color: Paint, skin = 0, w = 1, h = 1, bottom = 1) {
    // A hip or the end of a moulding can close to a single corner.
    // Keep the surviving triangle's UVs and compute its normal from
    // three distinct points, even when the first edge has vanished.
    const abc=!coincident(a,b)&&!coincident(b,c)
    const acd=!coincident(c,d)&&!coincident(d,a)
    if(!abc&&!acd)return
    const n=abc?(acd?normal(a,b,d):normal(a,b,c)):normal(a,c,d)
    const k=this.index(),low=bottom===1?color:shade(color,bottom)
    this.vertex(a,n,low,skin,0,0)
    if(abc)this.vertex(b,n,low,skin,w,0)
    this.vertex(c,n,color,skin,w,h)
    if(acd)this.vertex(d,n,color,skin,0,h)
    this.face(k,k+1,k+2)
    if(abc&&acd)this.face(k,k+2,k+3)
  }
  /** A folded leaf or a rough stone has two distinct planes. Preserve
   * the continuous colour gradient and UVs but split the two normals. */
  folded(a:V3,b:V3,c:V3,d:V3,color:Paint,skin=0,w=1,h=1,bottom=1) {
    const k=this.index(),low=bottom===1?color:shade(color,bottom)
    const n=normal(a,b,c),p=normal(a,c,d)
    this.vertex(a,n,low,skin,0,0)
    this.vertex(b,n,low,skin,w,0)
    this.vertex(c,n,color,skin,w,h)
    this.vertex(a,p,low,skin,0,0)
    this.vertex(c,p,color,skin,w,h)
    this.vertex(d,p,color,skin,0,h)
    this.face(k,k+1,k+2)
    this.face(k+3,k+4,k+5)
  }
  tri(a: V3, b: V3, c: V3, color: Paint, skin=0) {
    const k=this.index(), n = normal(a,b,c)
    this.vertex(a,n,color,skin,0,0)
    this.vertex(b,n,color,skin,1,0)
    this.vertex(c,n,color,skin,.5,1)
    this.face(k,k+1,k+2)
  }
  /** Boxes are specified by their bottom centre and extend upwards. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: Paint, skin=0, ao=1, noBase=false) {
    this.platform(x,y,z,w,h,d,color,skin,color,skin,ao)
    if (!noBase) {
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
      this.quad([l,y,a],[r,y,a],[r,y,b],[l,y,b],shade(color,.81),skin,w,d)
    }
  }
  /** Open underneath. Use a single top face even when the paving
   * and the retaining walls are made of different materials. */
  platform(x:number,y:number,z:number,w:number,h:number,d:number,
    color:Paint,skin:number,cap:Paint,finish:number,ao=1) {
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h
    this.quad([l,y,b],[r,y,b],[r,t,b],[l,t,b],color,skin,w,h,ao)
    this.quad([r,y,a],[l,y,a],[l,t,a],[r,t,a],color,skin,w,h,ao)
    this.quad([r,y,b],[r,y,a],[r,t,a],[r,t,b],color,skin,d,h,ao)
    this.quad([l,y,a],[l,y,b],[l,t,b],[l,t,a],color,skin,d,h,ao)
    this.quad([l,t,b],[r,t,b],[r,t,a],[l,t,a],cap,finish,w,d)
  }
  wall(x: number, y: number, z: number, w: number, h: number, color: Paint, skin=0, repeatX=w, repeatY=h, ao=1) {
    const first=this.buf.length
    this.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,skin,repeatX,repeatY,ao)
    // Ashlar and rubble get continuous coordinates in vertex(). Keep
    // that origin when a wall has unusually large or small stones.
    if((skin===Skin.ashlar||skin===Skin.pointedRubble||skin===Skin.rubble)&&w>0&&h>0&&(repeatX!==w||repeatY!==h)){
      const g=this.buf
      for(let i=first;i<g.length;i+=3){
        g.uv[i]*=repeatX/w
        g.uv[i+1]*=repeatY/h
      }
    }
  }
  slab(x: number, y: number, z: number, w: number, d: number, color: Paint, skin=0) {
    this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color,skin,w,d)
  }
  column(x: number,y: number,z: number,r: number,h: number,color: Paint,n=10,rt=r,skin=0) {
    for (let i=0;i<n;i++) {
      const u=(i-.5)*TAU/n,v=(i+.5)*TAU/n
      const a=Math.sin(u),b=Math.cos(u),c=Math.sin(v),d=Math.cos(v)
      const p:V3=[x+a*rt,y+h,z+b*rt],q:V3=[x+c*rt,y+h,z+d*rt]
      if(skin===Skin.lacquer||skin===Skin.patina){
        const k=this.index()
        this.vertex([x+a*r,y,z+b*r],[a,0,b],color,skin)
        this.vertex([x+c*r,y,z+d*r],[c,0,d],color,skin)
        this.vertex(q,[c,0,d],color,skin)
        this.vertex(p,[a,0,b],color,skin)
        this.face(k,k+1,k+2)
        this.face(k,k+2,k+3)
      }else this.quad([x+a*r,y,z+b*r],[x+c*r,y,z+d*r],q,p,color,skin,TAU*r/n,h,.91)
      if (rt>0) this.tri(p,q,[x,y+h,z],color)
    }
  }
  beam(a: V3,b: V3,r: number,col: Paint,sides=6,rt=r,skin=0) {
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const [u,v,w]=Math.abs(y)>Math.abs(x)+Math.abs(z) ? unit(0,z,-y) : unit(-z,0,x)
    const [h,j,k]=unit(y*w-z*v,z*u-x*w,x*v-y*u)
    const caps=skin===Skin.patina?{start:[] as V3[],end:[] as V3[]}:null
    // Roof rolls continue through several segments. Keep their normals
    // smooth without inserting bronze end caps at every tile joint.
    const smooth=!!caps||skin===Skin.glazedRoll
    const taper=smooth&&r!==rt?(r-rt)/(x*x+y*y+z*z||1):0
    let p: V3=a, q: V3=b
    for (let i=0;i<=sides;i++) {
      const c=Math.cos((i+.5)*TAU/sides),s=Math.sin((i+.5)*TAU/sides)
      const dx=u*c+h*s,dy=v*c+j*s,dz=w*c+k*s
      const end:V3=[a[0]+dx*r,a[1]+dy*r,a[2]+dz*r]
      const top:V3=[b[0]+dx*rt,b[1]+dy*rt,b[2]+dz*rt]
      if(smooth){
        if(caps&&i<sides){
          caps.start.push(end)
          caps.end.push(top)
        }
        const n:V3=taper?unit(dx+x*taper,dy+y*taper,dz+z*taper):[dx,dy,dz],k=this.index()
        this.vertex(end,n,col,skin)
        this.vertex(top,n,col,skin)
        if(i){
          if(r)this.face(k-2,k,k+1)
          if(rt)this.face(k-2,k+1,k-1)
        }
      }else if(i)this.quad(p,end,top,q,col,skin)
      p=end
      q=top
    }
    if(caps){
      if(r)this.cap(caps.start.reverse(),col,skin)
      if(rt)this.cap(caps.end,col,skin)
    }
  }
  ellipsoid(x: number,y: number,z: number,rx: number,ry: number,rz: number,col: Paint,segments=12,rows=6,dome=false,skin=0) {
    const k=this.index()
    for (let j=0;j<=rows;j++) {
      const a = dome ? j / rows * Math.PI/2 : (j/rows-.5)*Math.PI
      const ca=Math.cos(a),sa=Math.sin(a)
      for (let i=0;i<=segments;i++) {
        const b=i*TAU/segments,dx=ca*Math.sin(b),dz=ca*Math.cos(b)
        this.vertex([x+rx*dx,y+ry*sa,z+rz*dz],unit(dx/rx,sa/ry,dz/rz),shade(col,.92+.08*sa),skin, i/segments,j/rows)
        if (i&&j) {
          const index=k+j*(segments+1)+i
          // Keep separate UVs at a pole but use a single fan of faces.
          if(j>1||dome)this.face(index-segments-2,index-segments-1,index)
          if(j<rows)this.face(index-segments-2,index,index-1)
        }
      }
    }
  }
  polygon(points: V2[], y: number, color: Paint, skin=0, courts:V2[][]=[]) {
    const contour=(pts:V2[])=>pts.map(p=>new T.Vector2(...p))
    const faces=T.ShapeUtils.triangulateShape(contour(points),courts.map(contour))
    const k=this.index()
    for (const ring of [points,...courts])for(const p of ring)
      this.vertex([p[0],y,p[1]],[0,1,0],color,skin,p[0],p[1])
    // A diagonal between two notches can pass exactly through a third
    // corner after storing world positions as floats. Check those final
    // coordinates without an epsilon that would discard narrow rims.
    const p=this.buf.p
    for(const [i,j,l] of faces){
      const a=(k+i)*3,b=(k+j)*3,c=(k+l)*3
      if((p[b]-p[a])*(p[c+2]-p[a+2])!==(p[c]-p[a])*(p[b+2]-p[a+2]))
        this.face(k+i,k+l,k+j)
    }
  }
  chunks(material: T.Material, name: string, drawDistance=1100, fineDistance=290, stream=false) {
    const chunks:Chunk[]=[]
    // The shadow and reflection passes only use the shells at these distances.
    const later=stream&&this.main.count&&this.pending?.length&&fineDistance<=230
    if(!later)this.finish()
    for (const [data,distance] of [[this.main,drawDistance],[this.trim,fineDistance]] as const) {
      if (!data.count) continue
      const mesh = new T.Mesh(data.geometry(),material)
      mesh.name = name + (data===this.trim ? ' · 细部' : '')
      const { center, radius } = mesh.geometry.boundingSphere!
      chunks.push({mesh,distance,center,radius})
    }
    if(later){
      // Keep draw order stable even if the same sites are visited in a
      // different order. The temporary bound includes projecting walls,
      // porches and stairs. Replace it with the exact one before drawing.
      const {center,radius}=chunks[0]
      const mesh=new T.Mesh(new T.BufferGeometry(),material)
      mesh.name=name+' · 细部'
      const fine:Chunk={mesh,distance:fineDistance,center,radius:radius+this.padding}
      mesh.geometry.boundingSphere=new T.Sphere(center,fine.radius)
      this.buf=this.main=new Buffer()
      fine.load=()=>{
        this.finish()
        mesh.geometry=this.trim.geometry()
        const bound=mesh.geometry.boundingSphere!
        fine.center=bound.center
        fine.radius=bound.radius
        fine.load=undefined
      }
      chunks.push(fine)
    }
    return chunks
  }
}
