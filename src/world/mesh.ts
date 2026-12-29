import * as T from 'three'
import { Frame, TAU, shade, type V2, type V3 } from './math.ts'

/** Texture coordinates use metres unless the surface has an explicit repeat. */
export const Skin = {
  plain: 0, stone: 1, roof: 2, glass: 3, paving: 4, lawn: 5,
  water: 6, facade: 7, road: 8, shadow: 9, track: 10, grille: 11,
  bark: 12, foliage: 13, cherry: 14, pine: 15, brick: 16, court: 17,
  // The leaf atlas occupies 18–20. IDs from 32 are individual name plaques.
  metal: 21, lake: 22, greenhouse: 23, curtain: 24, academic: 25, horizon: 26,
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
}
export interface Chunk {
  mesh: T.Mesh
  distance: number
  center: T.Vector3
  radius: number
}

export function unit(x: number, y: number, z: number): V3 {
  const scale = 1 / (Math.sqrt(x*x+y*y+z*z) || 1)
  return [x*scale, y*scale, z*scale]
}
function normal(a: V3, b: V3, c: V3): V3 {
  const x = b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2]
  const u = c[0]-a[0], v=c[1]-a[1], w=c[2]-a[2]
  return unit(y*w-z*v, z*u-x*w, x*v-y*u)
}

class Buffer {
  length=0
  count=0
  p=new Float32Array(768)
  n=new Int8Array(768)
  c=new Uint8Array(768)
  uv=new Float32Array(768)
  triangles=new Uint32Array(1152)
  grow() {
    const size=this.p.length*2
    const p=new Float32Array(size),n=new Int8Array(size),c=new Uint8Array(size),uv=new Float32Array(size)
    p.set(this.p);n.set(this.n);c.set(this.c);uv.set(this.uv)
    this.p=p;this.n=n;this.c=c;this.uv=uv
  }
  face(a:number,b:number,c:number){
    if(this.count===this.triangles.length) {
      const next=new Uint32Array(this.count*2)
      next.set(this.triangles)
      this.triangles=next
    }
    this.triangles[this.count++]=a
    this.triangles[this.count++]=b
    this.triangles[this.count++]=c
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,this.length),3))
    g.setAttribute('normal',new T.BufferAttribute(this.n.slice(0,this.length),3,true))
    g.setAttribute('tint',new T.BufferAttribute(this.c.slice(0,this.length),3,true))
    g.setAttribute('surface',new T.BufferAttribute(this.uv.slice(0,this.length),3))
    const idx=this.triangles.subarray(0,this.count)
    g.setIndex(new T.BufferAttribute(this.length<65535*3?new Uint16Array(idx):idx.slice(),1))
    g.computeBoundingSphere()
    return g
  }
}

/** Batch all fixed primitives of a building into one draw per level of detail. */
export class Model {
  readonly labels: Label[] = []
  private frame = new Frame()
  private elevation = 0
  private buf = new Buffer()
  private main = this.buf
  private trim = new Buffer()

  at(x: number, y: number, z: number, yaw: number, draw: () => void) {
    const prev = this.frame, base = this.elevation
    this.frame = new Frame(...prev.world(x,z), prev.yaw+yaw)
    this.elevation += y
    draw()
    this.frame = prev
    this.elevation = base
  }
  detail(draw: () => void) {
    const prev = this.buf
    this.buf = this.trim
    draw()
    this.buf = prev
  }
  label(x: number, y: number, z: number, w: number, h: number, words: string, ink: string, background: string, axes?:[V3,V3]) {
    const [a,b] = this.frame.world(x,z)
    const {c,s,yaw}=this.frame
    const rotate=([u,v,w]:V3):V3=>[c*u+s*w,v,-s*u+c*w]
    const basis:[V3,V3]|undefined=axes?[rotate(axes[0]),rotate(axes[1])]:undefined
    this.labels.push({pos:[a,this.elevation+y,b],w,h,yaw,basis,words,ink,background})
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
    g.uv[i]=u;g.uv[i+1]=v;g.uv[i+2]=skin
    g.length+=3
  }
  face(a: number,b: number,c: number) {
    this.buf.face(a,b,c)
  }
  quad(a: V3, b: V3, c: V3, d: V3, color: Paint, skin = 0, w = 1, h = 1, bottom = 1) {
    const n = normal(a,b,d), k = this.index(), low = bottom === 1 ? color : shade(color,bottom)
    this.vertex(a,n,low,skin,0,0)
    this.vertex(b,n,low,skin,w,0)
    this.vertex(c,n,color,skin,w,h)
    this.vertex(d,n,color,skin,0,h)
    this.face(k,k+1,k+2)
    this.face(k,k+2,k+3)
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
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h
    this.quad([l,y,b],[r,y,b],[r,t,b],[l,t,b],color,skin,w,h,ao)
    this.quad([r,y,a],[l,y,a],[l,t,a],[r,t,a],color,skin,w,h,ao)
    this.quad([r,y,b],[r,y,a],[r,t,a],[r,t,b],color,skin,d,h,ao)
    this.quad([l,y,a],[l,y,b],[l,t,b],[l,t,a],color,skin,d,h,ao)
    this.quad([l,t,b],[r,t,b],[r,t,a],[l,t,a],color,skin,w,d)
    if (!noBase) this.quad([l,y,a],[r,y,a],[r,y,b],[l,y,b],shade(color,.81),skin,w,d)
  }
  wall(x: number, y: number, z: number, w: number, h: number, color: Paint, skin=0, repeatX=w, repeatY=h, ao=1) {
    this.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,skin,repeatX,repeatY,ao)
  }
  slab(x: number, y: number, z: number, w: number, d: number, color: Paint, skin=0) {
    this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color,skin,w,d)
  }
  column(x: number,y: number,z: number,r: number,h: number,color: Paint,n=10,rt=r,skin=0) {
    for (let i=0;i<n;i++) {
      const u=(i-.5)*TAU/n,v=(i+.5)*TAU/n
      const a=Math.sin(u),b=Math.cos(u),c=Math.sin(v),d=Math.cos(v)
      const p:V3=[x+a*rt,y+h,z+b*rt],q:V3=[x+c*rt,y+h,z+d*rt]
      this.quad([x+a*r,y,z+b*r],[x+c*r,y,z+d*r],q,p,color,skin,TAU*r/n,h,.91)
      if (rt>0) this.tri(p,q,[x,y+h,z],color)
    }
  }
  beam(a: V3,b: V3,r: number,col: Paint,sides=6,rt=r,skin=0) {
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const [u,v,w]=Math.abs(y)>Math.abs(x)+Math.abs(z) ? unit(0,z,-y) : unit(-z,0,x)
    const [h,j,k]=unit(y*w-z*v,z*u-x*w,x*v-y*u)
    let p: V3=a, q: V3=b
    for (let i=0;i<=sides;i++) {
      const c=Math.cos((i+.5)*TAU/sides),s=Math.sin((i+.5)*TAU/sides)
      const dx=u*c+h*s,dy=v*c+j*s,dz=w*c+k*s
      const end:V3=[a[0]+dx*r,a[1]+dy*r,a[2]+dz*r]
      const top:V3=[b[0]+dx*rt,b[1]+dy*rt,b[2]+dz*rt]
      if (i) this.quad(p,end,top,q,col,skin)
      p=end
      q=top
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
          this.face(index-segments-2,index-segments-1,index)
          this.face(index-segments-2,index,index-1)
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
    for (const [i,j,l] of faces) this.face(k+i,k+l,k+j)
  }
  chunks(material: T.Material, name: string, drawDistance=1100, fineDistance=290) {
    const chunks:Chunk[]=[]
    for (const [data,distance] of [[this.main,drawDistance],[this.trim,fineDistance]] as const) {
      if (!data.count) continue
      const mesh = new T.Mesh(data.geometry(),material)
      mesh.name = name + (data===this.trim ? ' · 细部' : '')
      const { center, radius } = mesh.geometry.boundingSphere!
      chunks.push({mesh,distance,center,radius})
    }
    return chunks
  }
}
