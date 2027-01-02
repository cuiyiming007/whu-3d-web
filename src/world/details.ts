import { Model, Skin } from './mesh.ts'
import { lerp, shade, type V3 } from './math.ts'

export const stone = 0xe3d3b6, light = 0xf6e6c6, band = 0xd3bd9b, shadow = 0x827462
export const tile = 0x238886, jade = 0x195b5e, bronze = 0xd4aa6d
export const wood = 0x843e2d, walnut = 0x573b33, glass = 0x436170
export const gray = 0xc7bdac, plaster = 0xeddfc6
export const sides = [-1,1]
export const turns = [0, Math.PI/2, Math.PI, -Math.PI/2]

export function facade(m: Model, w: number, d: number, fn:(width:number, i:number)=>void) {
  turns.forEach((angle,i) => m.at(i===1 ? w/2 : i===3 ? -w/2 : 0,0,i===0 ? d/2 : i===2 ? -d/2 : 0,angle,()=>fn(i%2?d:w,i)))
}

export function line(n: number,w: number,draw:(x:number,i:number)=>void) {
  for(let i=0;i<n;i++) draw(n===1 ? 0 : w*(i/(n-1)-.5), i)
}

interface RoofStyle {
  color?: number
  ridge?: number
  lift?: number
  hip?: boolean
  crossing?: boolean
  simple?: boolean
  lightwell?: boolean
  soffit?: number
}

/** Curved glazed-tile slopes with a flared skirt, exposed gables and roll ends. */
export function roof(m: Model, x: number, y: number, z: number, w: number, d: number, rise: number, style: RoofStyle={}) {
  const { color=tile, ridge=0xd5b882, lift=rise*.23, hip=false, crossing=false, simple=false } = style
  const half=w/2, deep=d/2, cut=hip ? 1 : .40
  const inset = Math.min(half*.78,deep*cut)
  const radius = Math.min(.22, Math.max(.092,rise*.052))
  const runs = style.lightwell ? [0,.21,.42,.56,.68] : simple ? (hip ? [0,1] : [0,cut,1]) : [0,cut*.35,cut*.68,cut,...(hip?[]:[.58,.74,.88,1])]
  const segments=simple?4:12
  const outer = (t:number) => half-inset*Math.min(t/cut,1)
  const at = (t:number, u:number):V3 => {
    const a=Math.abs(u)
    const arch=lift*Math.pow(a,4.4)*Math.pow(1-t,2.45)
    const brow=lift*.22*Math.pow(a,6)*Math.pow(t,5)
    return [u*outer(t),rise*(t*.46+t*t*.54)+arch+brow,deep*(1-t)]
  }
  function face(side: boolean) {
    const ts=side?runs.filter(t=>t<=cut):runs
    const pt=(t:number,u:number):V3=>{
      if(!side)return at(t,u)
      // At a full hip the end slope closes at one ridge tip.
      if(t===1)return [0,at(1,1)[1],outer(1)]
      const f=Math.abs(u)**5
      return [deep*(1-t)*u,at(t,1)[1]*f+at(t,0)[1]*(1-f),outer(t)]
    }
    for (let j=1;j<ts.length;j++) {
      const t0=ts[j-1],t1=ts[j]
      for(let i=0;i<segments;i++) {
        const a=i*2/segments-1,b=(i+1)*2/segments-1
        const p=pt(t0,a),q=pt(t0,b),r=pt(t1,b),s=pt(t1,a)
        // U is measured across the tiles instead of stretched into each quad.
        const u0=p[0],u1=q[0], v0=t0*deep,v1=t1*deep
        const k=m.index(), slope=rise*(.46+(t1+t0)*.54) / (side?inset/cut:deep)
        const dx=(q[1]-p[1]) / Math.max(.001, q[0]-p[0])
        const f=1/Math.hypot(dx,1,slope)
        const n:V3=[-dx*f,f,slope*f]
        m.vertex(p,n,color,Skin.roof,u0,v0)
        m.vertex(q,n,color,Skin.roof,u1,v0)
        m.vertex(r,n,color,Skin.roof,r[0],v1)
        m.face(k,k+1,k+2)
        if(!side||t1!==1){
          m.vertex(s,n,color,Skin.roof,s[0],v1)
          m.face(k,k+2,k+3)
        }
        if (j===1) {
          m.quad([p[0],p[1]-.24,p[2]],[q[0],q[1]-.24,q[2]],q,p,jade,Skin.grille, (q[0]-p[0])*3.6,1)
          m.beam(p,q,radius*.50,shade(color,1.25),5)
        }
        if (!side && i===0 || !side && i===segments-1) {
          const left=i===0
          const edge=left?p:q,top=left?s:r
          m.beam(edge,top,radius*.76,ridge,7)
          if(j===1 && !simple) {
            const sign=left?-1:1
            const tip:V3=[edge[0]+sign*radius,edge[1]+radius*2.3,edge[2]+radius]
            m.beam(edge,tip,radius*.86,ridge,6,radius*.35)
            m.ellipsoid(...tip,radius*.65,radius*.55,radius*.65,ridge,6,3)
          }
        }
      }
    }
    if ((side || crossing) && !hip) {
      const right=pt(cut,1), left=pt(cut,-1), end=outer(cut)
      const peak:V3=[0,at(1,1)[1],end]
      m.tri(left,right,peak,stone)
      for(const s of sides) {
        m.beam([s*right[0],right[1],end+.04],peak,radius*.83,ridge)
        if(!simple) m.wall(s*.15*right[0],right[1]+rise*.2,end+.04,.25,.42,walnut)
      }
      m.beam(left,right,radius*.55,bronze)
      if(crossing) {
        for(let j=0;j<4;j++) {
          const count=5-j
          line(count,count*.96,x=>m.wall(x,left[1]+.28+j*.69,end+.095,.51,.48,walnut))
        }
      }
    }
  }
  m.at(x,y,z,0,()=>{
    m.box(0,-.48,0,w*.88,.50,d*.86,style.soffit??walnut)
    m.box(0,-.24,0,w*.94,.22,d*.93,shade(style.soffit??band,.86))
    m.box(0,-.12,0,w*.97,.16,d*.96,style.soffit??jade)
    turns.forEach((a,i)=>m.at(0,0,0,a,()=>face(i%2===1 && !crossing)))
    if(style.lightwell) {
      const [a,h,b]=at(.68,1)
      m.slab(0,.1,0,2*a,2*b,0x625d51)
      for(const side of sides) {
        m.box(0,.08,side*b,2*a,h,.27,band,Skin.stone,.48)
        m.box(side*a,.08,0,.27,h,2*b,band,Skin.stone,.48)
        m.box(0,h,side*b,2*a+.51,.18,.52,light)
        m.box(side*a,h,0,.52,.18,2*b+.51,light)
        m.at(0,0,b*side,side===1?Math.PI:0,()=>{
          line(6,2*a-3,x=>windowBay(m,x,.69,.16,1.94,2.12,walnut,3,3,false))
        })
      }
      return
    }
    const ridgeLine=()=>{
      const a=at(1,-1),b=at(1,1)
      const h=rise+radius*.45
      m.box(0,rise-.08,0,b[0]*2,.26,radius*2.05,ridge)
      m.beam([-b[0],h,0],[b[0],h,0],radius,ridge,8)
      for(const p of [a,b]) {
        const sign=Math.sign(p[0])
        m.beam([p[0],h,0],[p[0]+sign*.1,h+radius*2.2,0],radius*1.13,ridge,7,radius*.68)
        if(!simple) {
          m.ellipsoid(p[0]-sign*radius*.65,h+radius*1.8,0,radius*1.27,radius*1.38,radius*.92,ridge,8,5)
          m.beam([p[0]-sign*radius*3.2,h,0],[p[0],h+radius*1.6,0],radius*.8,ridge)
        }
      }
    }
    ridgeLine()
    if(crossing) m.at(0,0,0,Math.PI/2,ridgeLine)
  })
}

export function finial(m:Model,y:number,scale=1) {
  m.column(0,y,0,.52*scale,scale*1.9,bronze,12,.25*scale)
  for(let i=0;i<7;i++) m.column(0,y+(.12+.235*i)*scale,0,(.61-i*.053)*scale,.115*scale,light,12)
  m.ellipsoid(0,y+scale*2.12,0,scale*.27,scale*.39,scale*.27,bronze)
}

/** Recess, frame, glass panes and projecting limestone sill. */
export function windowBay(m:Model,x:number,y:number,z:number,w:number,h:number,frame=wood,columns=2,rows=3,trim=true) {
  m.wall(x,y-.055,z+.025,w+.12,h+.12,shadow)
  m.wall(x,y,z+.05,w,h,frame)
  m.wall(x,y+.075,z+.073,w-.14,h-.15,glass,Skin.glass,columns,rows,.76)
  if(trim) m.detail(()=>{
    m.box(x,y-.10,z+.085,w+.32,.14,.29,band)
    m.box(x,y+h+.06,z+.049,w+.24,.09,.17,light)
    if (w>=1.35) m.box(x,y,z+.092,.068,h,.09,frame)
  })
}

export function bracketRow(m:Model,width:number,count:number,y:number,z:number) {
  m.box(0,y-.32,z,width,.29,.32,shadow)
  m.box(0,y-.12,z+.08,width+.1,.1,.43,bronze)
  line(count,width-.42,x=>{
    m.box(x,y-.72,z+.11,.31,.66,.38,band)
    m.box(x,y-.44,z+.15,.56,.14,.54,light)
    m.detail(()=>{
      m.box(x,y-.25,z+.21,.85,.13,.64,stone)
      m.box(x,y-.82,z+.04,.22,.16,.32,bronze)
    })
  })
}

export function railing(m:Model,a:V3,b:V3,height=.94,spacing=2.75,col=light) {
  const length=Math.hypot(b[0]-a[0],b[2]-a[2])
  const n=Math.ceil(length/spacing)
  const pt=(t:number,h:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+h,lerp(a[2],b[2],t)]
  m.beam(pt(0,height-.14),pt(1,height-.14),.106,col,4)
  m.beam(pt(0,.14),pt(1,.14),.145,band,4)
  for(let i=0;i<=n;i++) {
    const [x,y,z]=pt(i/n,0)
    m.box(x,y,z,.24,height,.24,col)
    m.detail(()=>{
      m.box(x,y+height,z,.31,.11,.31,col)
      if(i===n)return
      for (let k=1;k<4;k++) {
        const p=pt((i+k*.25)/n,0)
        m.box(...p,.085,height-.12,.085,col)
      }
    })
  }
}

export function stairs(m:Model,x:number,y:number,front:number,w:number,rise:number,run:number,steps:number,rails=false,foundation?:number) {
  for(let i=0;i<steps;i++){
    const depth=run/steps,h=rise/steps
    const height=y+h*(i+1)
    if(foundation!==undefined) {
      m.box(x,foundation,front-(i+.5)*depth,w-.09,height-foundation-.13,depth+.005,0xb6a487,Skin.stone,.61,true)
    }
    m.box(x,y+h*i-.12,front-(i+.5)*depth,w,h+.12,depth+.015,i%2?stone:0xdac9ab,Skin.plain,.84,true)
  }
  if (rails) for(const s of sides) {
    const xx=x+s*(w/2-.12)
    railing(m,[xx,y,front],[xx,y+rise,front-run])
  }
}

/** Masonry in the spandrels and underside of a real, open circular arch. */
export function arch(m:Model,half:number,spring:number,top:number,front:number,back:number,col=stone,ring=band) {
  const n=24
  const point=(i:number,r:number,z:number):V3=>[r*Math.cos(i*Math.PI/n),spring+r*Math.sin(i*Math.PI/n),z]
  for(let i=0;i<n;i++) {
    const a=point(i,half,front),b=point(i+1,half,front),c=point(i+1,half,back),d=point(i,half,back)
    m.quad(b,a,[a[0],top,front],[b[0],top,front],col,Skin.stone)
    m.quad(d,c,[c[0],top,back],[d[0],top,back],col,Skin.stone)
    m.quad(a,b,c,d,shade(col,.72),Skin.stone)
    for (const side of [front+.045,back-.045]) {
      const p=point(i,half,side),q=point(i+1,half,side)
      const r=point(i+1,half+.4,side),s=point(i,half+.4,side)
      m.quad(q,p,s,r,i%2?ring:shade(ring,.95))
      m.beam(r,s,.055,light,5)
    }
  }
}

export function arcadeHall(m: Model, w: number, h: number, d: number, floors: number, lift=1.1, col=stone) {
  m.box(0,-1.5,0,w,h+1.5,d,col,Skin.stone,.71,true)
  m.box(0,.1,0,w+.4,.68,d+.4,band,Skin.stone)
  m.box(0,h-.5,0,w+.5,.58,d+.5,band)
  m.box(0,h-.92,0,w+.18,.13,d+.18,light)
  facade(m,w,d,width=>{
    const bays=Math.max(2,Math.round((width-2)/3.38))
    const fh=(h-1.4)/floors
    line(bays,width-4.5,(x,i)=>{
      for(let j=0;j<floors;j++) windowBay(m,x,1.28+fh*j,0,i===0||i===bays-1?1.26:1.9,fh*.62,walnut,3,3,false)
      if(i===0||i===bays-1) m.box(x+Math.sign(x)*1.52,0,.08,.54,h,.24,band)
    })
    bracketRow(m,width,bays*2,h-.1,0)
  })
  if(w<d) m.at(0,0,0,Math.PI/2,()=>roof(m,0,h+.42,0,d+3.2,w+3.4,Math.min(6.4,w*.31),{lift}))
  else roof(m,0,h+.42,0,w+3.2,d+3.4,Math.min(6.4,d*.31),{lift})
}

export function palm(m:Model,x:number,z:number,h:number,level=0,scale=1) {
  const y=h+level
  m.column(x,level,z,.206*scale,h,0x745e48,7,.146*scale,Skin.rubble)
  const leaf=(a:number,d:number,w:number,t:number):V3=>[
    x+(Math.sin(a)*d+Math.cos(a)*w)*scale,y+t*scale,z+(Math.cos(a)*d-Math.sin(a)*w)*scale]
  for(let i=0;i<14;i++){
    const a=i*2.4,h=1.371-.087*i
    const b=leaf(a,.747,0,h*.73)
    m.beam([x,y,z],b,.031*scale,0x6b7941,4)
    for(const s of sides){
      const c=leaf(a,1.353,.316*s,h)
      const d=leaf(a,1.622,0,h-.336)
      m.tri(b,c,d,i%2?0x496b39:0x3b6337)
      m.detail(()=>{
        for(let j=0;j<5;j++){
          const u=leaf(a,1.107+.1*j,.29*s,h-.089)
          const v=leaf(a,1.29+.134*j,(.527-.039*j)*s,h-.351-.061*j)
          m.tri(b,u,v,0x668646)
        }
      })
    }
  }
}

export function hedge(m:Model,x:number,z:number,w:number,d:number,h:number,y:number){
  m.box(x,y+.029,z,w,h*.532,d,0x55703d,Skin.foliage,.67,true)
  m.detail(()=>{
    const a=w>d?w:d,b=Math.min(w,d),n=Math.ceil(a/.416)
    line(n,a-.398,(t,i)=>{
      const r=.941+.139*Math.sin(i*13.265+x)
      m.ellipsoid(x+(w>d?t:0),y+h*.663,z+(w>d?0:t),w>d?.451:b*.569,h*.434*r,
        w>d?b*.573:.451,shade(0x638346,r),7,4,false,Skin.foliage)
    })
  })
}
