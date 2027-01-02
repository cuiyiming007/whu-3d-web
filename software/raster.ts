// AssemblyScript fallback for devices with no accelerated WebGL2. The same
// indexed meshes and camera matrices feed both renderers. No browser APIs here.
// Material 64 and the rest of the low seven bits are reserved for geometry.
// Labels start here in both the running application and standalone file.
const FIRST_SIGN:i32=128
export function labelBase():i32 { return FIRST_SIGN }
// The stub allocator normally doubles the entire Wasm memory when the
// last buffer grows. With a campus-sized shadow map a new window or a few
// more plaques could cost an extra 100 MiB. Pre-grow in 1 MiB increments,
// then let the allocator update its offset and alignment as usual.
function expand(ptr:usize,bytes:i32):usize {
  // Include the maximum size of the trailing alignment pad.
  const want=i32((ptr+usize(bytes)+15+65535)>>>16)
  const pages=memory.size()
  if(want>pages){
    const chunk=(want+15)&~15
    if(memory.grow(chunk-pages)<0&&memory.grow(want-pages)<0)unreachable()
  }
  return heap.realloc(ptr,bytes)
}

export function reserve(bytes:i32):usize {
  return expand(heap.alloc(16),bytes)
}

// Allocate textures and the clipping polygon first. Only the last allocation
// can grow in place in the stub runtime. This block is reused on every pass.
let scratch:usize=0, room:i32=0
export function workspace(bytes:i32):usize {
  if(bytes>room){
    scratch=scratch?expand(scratch,bytes):reserve(bytes)
    room=bytes
  }
  return scratch
}
let width: i32, height: i32
let projection: usize, light: usize, gBuffer: usize, zMap: usize, ground: usize
let size: i32, sunX: f32, sunY: f32, sunZ: f32
let depthOnly: bool, fast: bool, near: f32, bias: f32
const clip: usize = heap.alloc(8*40)
let leafMap:usize=0, labelMap:usize=0, canopy:usize=0, crowns:usize=0
let mirror:bool=false, clipStart:f32=0, clipStep:f32=0

export function begin(config: usize, g: usize, depth: usize, plan: usize, shadowPass: bool): void {
  depthOnly=shadowPass
  gBuffer=g
  zMap=depth
  ground=plan
  light=config+64
  projection=shadowPass?light:config
  size=i32(load<f32>(config+128))
  width=shadowPass?size:i32(load<f32>(config+132))
  height=shadowPass?size:i32(load<f32>(config+136))
  near=load<f32>(config+140)
  bias=mat(config,57)
  leafMap=load<usize>(config+58*4)
  labelMap=load<usize>(config+59*4)
  canopy=load<usize>(config+66*4)
  crowns=load<usize>(config+67*4)
  mirror=load<i32>(config+60*4)>0
  if(mirror) {
    // With zero camera roll the waterline has a single inverse depth per row.
    const offset=mat(config,63)+.009-mat(config,41)
    clipStep=-2*mat(config,50)/(f32(height)*offset)
    clipStart=(mat(config,44)+mat(config,50))/offset+clipStep*.5
  }
  sunX=load<f32>(config+144)
  sunY=load<f32>(config+148)
  sunZ=load<f32>(config+152)
  fast=load<f32>(config+156)>0
  if (shadowPass) memory.fill(zMap,0,size*size*4)
  else memory.fill(gBuffer,0,width*height*24)
}

@inline function mat(p:usize,i:i32): f32 { return load<f32>(p+(i<<2)) }
@inline function saturate(v:f32):f32 {return max<f32>(0,min<f32>(v,1))}
@inline function spread(t:f32,a:f32,b:f32):f32 {
  let q=saturate((t-a)/(b-a))
  return q*q*(3-2*q)
}
@inline function mix(a:f32,b:f32,t:f32):f32 { return a+(b-a)*t }
@inline function channel(v:f32):u32 { return u32(max<f32>(0,min<f32>(v,255))) }
@inline function rgba(r:f32,g:f32,b:f32):u32 {
  return 0xff000000 | channel(r) | channel(g)<<8 | channel(b)<<16
}

// Project an output pixel onto the sign. A single nearest sample at the
// centre can erase an entire horizontal brush stroke when backing away.
// Accumulate ink coverage before replacing the stone behind it.
function lettering(dst:usize,sig:usize,a:usize,b:usize,c:usize,
  u:f32,v:f32,ux:f32,uy:f32,vx:f32,vy:f32,depth:f32):u32 {
  const data=load<usize>(sig),sw=load<i32>(sig+4),sh=load<i32>(sig+8)
  const w=f32(1)-u-v,sx=f32(sw)/depth,sy=f32(sh)/depth
  const s=mat(a,7)*w+mat(b,7)*u+mat(c,7)*v
  const t=mat(a,8)*w+mat(b,8)*u+mat(c,8)*v
  const x=s*sx,y=f32(sh)-t*sy
  const dz1=(mat(b,2)-mat(a,2))/depth,dz2=(mat(c,2)-mat(a,2))/depth
  const su=(mat(b,7)-mat(a,7)-s*dz1)*sx,sv=(mat(c,7)-mat(a,7)-s*dz2)*sx
  const tu=(mat(a,8)-mat(b,8)+t*dz1)*sy,tv=(mat(a,8)-mat(c,8)+t*dz2)*sy
  const ax=su*ux+sv*vx,bx=su*uy+sv*vy,ay=tu*ux+tv*vx,by=tu*uy+tv*vy
  const foot=max<f32>(max<f32>(abs(ax),abs(bx)),max<f32>(abs(ay),abs(by)))
  if(foot<1.02){
    const p=sampleColor(data,min<i32>(sw-1,max<i32>(0,i32(x))),min<i32>(sh-1,max<i32>(0,i32(y))),sw)
    if((p>>24)==255)return p
    if(!(p>>24))return 0
  }
  const n=fast||foot<1.83?2:foot<3.29?3:4
  let red:f32=0,green:f32=0,blue:f32=0,coverage:f32=0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const p=(f32(i)+.5)/f32(n)-.5,q=(f32(j)+.5)/f32(n)-.5
    const l=min<i32>(sw-1,max<i32>(0,i32(x+ax*p+bx*q)))
    const h=min<i32>(sh-1,max<i32>(0,i32(y+ay*p+by*q)))
    const pixel=sampleColor(data,l,h,sw)
    const alpha=f32(pixel>>24)
    coverage+=alpha
    red+=channelR(pixel)*alpha
    green+=channelG(pixel)*alpha
    blue+=channelB(pixel)*alpha
  }
  if(coverage<1)return 0
  const alpha=coverage/(255*f32(n*n))
  const behind=load<u32>(dst+4)
  // Preserve the original cutout where there is no opaque surface to
  // support the inscription (panels standing away from a wall).
  const gap=load<f32>(dst)
  const supported=gap>0&&1/gap-1/depth<.45
  if(!supported&&alpha<.36)return 0
  const opacity=supported?min<f32>(1,alpha*(1.28-.28*alpha)):1
  return rgba(mix(channelR(behind),red/coverage,opacity),
    mix(channelG(behind),green/coverage,opacity),mix(channelB(behind),blue/coverage,opacity))
}

function raster(a:usize,b:usize,c:usize,skin:i32,axis:i32):void {
  if(mirror&&skin==22)return
  const sprig=skin>=18&&skin<=20
  const spray=skin==46||skin==47
  if(depthOnly&&(sprig||spray))return
  const ax=mat(a,0),ay=mat(a,1),bx=mat(b,0),by=mat(b,1),cx=mat(c,0),cy=mat(c,1)
  const x0=max<i32>(0,i32(min<f32>(min<f32>(ax,bx),cx)+.5))
  const y0=max<i32>(0,i32(min<f32>(min<f32>(ay,by),cy)+.5))
  const x1=min<i32>(width,i32(max<f32>(max<f32>(ax,bx),cx)+.5))
  const y1=min<i32>(height,i32(max<f32>(max<f32>(ay,by),cy)+.5))
  if(x0>=x1||y0>=y1)return
  // After clipping at walking height, a long horizontal triangle can
  // have its nearest vertex far outside the viewport. Scan conversion
  // needs more than f32 precision or neighbouring triangles separate.
  const xB=f64(bx)-ax,xC=f64(cx)-ax,yB=f64(by)-ay,yC=f64(cy)-ay
  const det=xB*yC-xC*yB
  if(abs(det)<(fast?<f32>.32:<f32>.018))return
  const inv:f64=1/det
  const ux=yC*inv,uy=-xC*inv,vx=-yB*inv,vy=xB*inv
  const xS=f64(x0)+.5-ax,yS=f64(y0)+.5-ay
  const u0=ux*xS+uy*yS,v0=vx*xS+vy*yS
  const za=mat(a,2),zb=mat(b,2),zc=mat(c,2)
  const texture=skin==1||skin==2||skin==3||skin==7||skin==9||skin==10||skin==11||skin==16||skin==28||skin==21||skin==23||skin==24||skin==25||(skin>=30&&skin<=44)||(skin>=49&&skin<FIRST_SIGN)
  // Long paving and wall triangles may reach past both sides of the
  // viewport when clipped to walking height. Intersect their three
  // barycentric half planes with the row before testing individual pixels.
  // Keep an extra sample either side for points lying exactly on an edge.
  const span=x1-x0
  const trim=span>23
  const wx=-ux-vx
  const du=trim&&ux!=0?1/ux:0,dv=trim&&vx!=0?1/vx:0,dw=trim&&wx!=0?1/wx:0
  for(let y=y0;y<y1;y++){
    const horizon:f32=mirror?clipStart+clipStep*f32(y):<f32>1e9
    if(horizon<=0)continue
    let ub=u0+uy*f64(y-y0),vb=v0+vy*f64(y-y0)
    let start=x0,end=x1
    if(trim){
      let lo:f64=0,hi=f64(span)
      const lu=(-.0000008-ub)*du,lv=(-.0000008-vb)*dv,lw=(ub+vb-1.0000008)*dw
      if(ux>0)lo=max<f64>(lo,lu)
      else if(ux<0)hi=min<f64>(hi,lu)
      if(vx>0)lo=max<f64>(lo,lv)
      else if(vx<0)hi=min<f64>(hi,lv)
      if(wx>0)lo=max<f64>(lo,lw)
      else if(wx<0)hi=min<f64>(hi,lw)
      if(lo>hi+1)continue
      const skip=max<i32>(0,i32(lo)-1)
      start=x0+skip
      end=min<i32>(x1,x0+i32(hi)+2)
      ub+=ux*f64(skip)
      vb+=vx*f64(skip)
    }
    let dst=depthOnly?zMap+4*(y*width+start):gBuffer+24*(y*width+start)
    for(let x=start;x<end;x++){
      if(ub>=-.0000008 && vb>=-.0000008 && ub+vb<=1.0000008){
        const u=f32(ub),v=f32(vb),w=f32(1-ub-vb)
        const depth=za*w+zb*u+zc*v
        if(depth>load<f32>(dst)&&depth<horizon){
          // Vary the sample across the different layers of a jet. Discard
          // before writing depth so the view through the spray stays open.
          if(spray&&noise(x+i32(<f32>81/depth),y)>(skin==46?<f32>.47:<f32>.083)){
            ub+=ux
            vb+=vx
            dst+=24
            continue
          }
          let leaf:u32=0
          if(sprig){
            const i:f32=512/depth
            const s=i32((mat(a,7)*w+mat(b,7)*u+mat(c,7)*v)*i)
            const t=i32((mat(a,8)*w+mat(b,8)*u+mat(c,8)*v)*i)
            leaf=sampleColor(leafMap,s&511,t&511,512)
            if((leaf>>24)<120){
              ub+=ux
              vb+=vx
              dst+=24
              continue
            }
          }
          let ink:u32=0
          if(skin>=FIRST_SIGN&&!depthOnly) {
            ink=lettering(dst,labelMap+(skin-FIRST_SIGN)*12,a,b,c,u,v,f32(ux),f32(uy),f32(vx),f32(vy),depth)
            if(!ink) {
              ub+=ux
              vb+=vx
              dst+=24
              continue
            }
          }
          store<f32>(dst,depth)
          if(!depthOnly){
            let r=mat(a,3)*w+mat(b,3)*u+mat(c,3)*v
            let g=mat(a,4)*w+mat(b,4)*u+mat(c,4)*v
            let b0=mat(a,5)*w+mat(b,5)*u+mat(c,5)*v
            if(sprig){
              const k=channelR(leaf)*.0024+.62,wash=channelG(leaf)*(skin==19?<f32>.00143:<f32>.00048)
              r=mix(r,255,wash)*k;g=mix(g,246,wash)*k;b0=mix(b0,232,wash)*k
            }
            store<u32>(dst+4,ink?ink:rgba(r,g,b0))
            store<f32>(dst+8,mat(a,6)*w+mat(b,6)*u+mat(c,6)*v)
            store<i32>(dst+12,sprig?skin-5:skin|axis)
            if(texture){
              const i:f32=1/depth
              store<f32>(dst+16,(mat(a,7)*w+mat(b,7)*u+mat(c,7)*v)*i)
              store<f32>(dst+20,(mat(a,8)*w+mat(b,8)*u+mat(c,8)*v)*i)
            }
          }
        }
      }
      ub+=ux
      vb+=vx
      dst+=depthOnly?4:24
    }
  }
}

// Near-plane clipping is essential at eye level when entering a passage.
// Interpolate attributes before perspective division, then split the polygon.
function cutEdge(a:usize,b:usize,out:usize):usize {
  const da=mat(a,9),db=mat(b,9)
  let n=out
  if(da>=near){
    memory.copy(n,a,40)
    n+=40
  }
  if((da>=near)!=(db>=near)){
    const t=(near-da)/(db-da)
    let ax=mat(a,0),ay=mat(a,1),bx=mat(b,0),by=mat(b,1)
    if(da>=near) { ax*=da;ay*=da }
    if(db>=near) { bx*=db;by*=db }
    store<f32>(n,mix(ax,bx,t)/near)
    store<f32>(n+4,mix(ay,by,t)/near)
    store<f32>(n+8,1/near)
    for(let i=3;i<7;i++)store<f32>(n+4*i,mix(mat(a,i),mat(b,i),t))
    for(let i=7;i<9;i++){
      const s=mat(a,i)*(da>=near?da:1),e=mat(b,i)*(db>=near?db:1)
      store<f32>(n+4*i,mix(s,e,t)/near)
    }
    n+=40
  }
  return n
}

function triangles(projected:usize,surfaces:usize,indices:usize,count:i32,normals:usize,fx:f32,fz:f32):void {
  for(let i=0;i<count;i+=3) {
    const q=indices+i*4,idx=load<u32>(q)
    const a=projected+40*idx,b=projected+40*load<u32>(q+4),c=projected+40*load<u32>(q+8)
    const skin=i32(load<f32>(surfaces+12*idx+8))
    let axis=0
    if(!depthOnly){
      // Preserve the horizontal components of the normal for reflections
      // on the curtain wall and pitched lanterns, including clipped panes.
      if(skin==83){
        // A barrel crosses several facets. Use the mean of all three
        // smooth vertex normals, including on faces clipped at the eye.
        const p=normals+3*idx,s=normals+3*load<u32>(q+4),t=normals+3*load<u32>(q+8)
        const x=f32(load<i8>(p))+f32(load<i8>(s))+f32(load<i8>(t))
        const y=f32(load<i8>(p+1))+f32(load<i8>(s+1))+f32(load<i8>(t+1))
        const z=f32(load<i8>(p+2))+f32(load<i8>(s+2))+f32(load<i8>(t+2))
        const k:f32=127/Mathf.sqrt(max<f32>(1,x*x+y*y+z*z))
        const nx=i32(Mathf.round((x*fx-z*fz)*k)),nz=i32(Mathf.round((x*fz+z*fx)*k))
        axis=((nx&255)<<16)|(nz<<24)
      }else if(skin==71||skin==73||((skin==3||skin==51||skin==24)&&canopy)){
        const p=normals+3*idx
        if(skin==71||skin==73||abs(i32(load<i8>(p+1)))<10){
          const x=f32(load<i8>(p)),z=f32(load<i8>(p+2))
          const nx=i32(Mathf.round(x*fx-z*fz)),nz=i32(Mathf.round(x*fz+z*fx))
          axis=((nx&255)<<16)|(nz<<24)
        }
      }
      const da=mat(a,9),db=mat(b,9),dc=mat(c,9)
      if(da<near||db<near||dc<near){
        if(da<near&&db<near&&dc<near)continue
        const end=cutEdge(c,a,cutEdge(b,c,cutEdge(a,b,clip)))
        raster(clip,clip+40,clip+80,skin,axis)
        if(end>clip+120)raster(clip,clip+80,clip+120,skin,axis)
        continue
      }
    }
    raster(a,b,c,skin,axis)
  }
}

// Test the eight corners before transforming a whole run of vertices.
// No previous-frame depth or subsampling. A single visible pixel keeps
// the batch, including openings between rails, tree leaves and ledges.
function hidden(box:usize,t:usize,hw:f32,hh:f32):bool {
  const p=projection
  let left=hw*2,right:f32=0,top=hh*2,bottom:f32=0
  let nearest:f32=1e8,mask=31
  const gap:f32=.008
  for(let j=0;j<8;j++){
    const a=mat(box,(j&1)*4),b=mat(box,1+(j&2)*2),c=mat(box,2+(j&4))
    const x=mat(t,12)+a*mat(t,0)+c*mat(t,8)
    const y=mat(t,13)+b*mat(t,5)
    const z=mat(t,14)+a*mat(t,2)+c*mat(t,10)
    const px=mat(p,0)*x+mat(p,4)*y+mat(p,8)*z+mat(p,12)
    const py=mat(p,1)*x+mat(p,5)*y+mat(p,9)*z+mat(p,13)
    const d=mat(p,3)*x+mat(p,7)*y+mat(p,11)*z+mat(p,15)
    const edge=d+gap
    mask&=i32(px>edge)|i32(px< -edge)<<1|i32(py>edge)<<2|i32(py< -edge)<<3|i32(edge<near)<<4
    nearest=min<f32>(nearest,d)
    if(nearest<=near+gap)continue
    const inv:f32=1/d,s=hw*(px+d)*inv,q=hh*(d-py)*inv
    left=min<f32>(left,s);right=max<f32>(right,s)
    top=min<f32>(top,q);bottom=max<f32>(bottom,q)
  }
  if(mask!=0)return true
  // A box that touches the near plane must go through exact triangle
  // clipping. Expand all other bounds outwards to cover f32 round-off.
  if(nearest<=near+gap)return false
  const limit:f32=1.00001/(nearest-gap)
  const extra:f32=1+max<f32>(hw,hh)*limit*gap*2
  const x0=max<i32>(0,i32(left-extra)),x1=min<i32>(width,i32(right+extra))
  const y0=max<i32>(0,i32(top-extra)),y1=min<i32>(height,i32(bottom+extra))
  if((x1-x0)*(y1-y0)>4800)return false
  for(let y=y0;y<y1;y++){
    const end=gBuffer+24*(y*width+x1)
    for(let q=gBuffer+24*(y*width+x0);q<end;q+=24){
      if(load<f32>(q)<=limit)return false
    }
  }
  return true
}

export function mesh(v:usize,n:i32,idx:usize,count:i32,buf:usize,models:usize,colors:usize,instances:i32,bounds:usize,batch:i32):void {
  // Direct copies of the four vertex attributes. Keep u/v and positions at
  // float precision so neighbouring tiles and carved stone still meet.
  const surfaces=v+n*12, normals=surfaces+n*12, tints=normals+n*3
  const p=projection
  const hw=f32(width)*.5,hh=f32(height)*.5
  const offset=depthOnly?<f32>.0:<f32>.27
  for(let inst=0;inst<instances;inst++){
    const t=models+inst*64,col=colors+inst*12
    const x0=mat(t,0),z0=mat(t,2),y1=mat(t,5),x2=mat(t,8),z2=mat(t,10)
    const tx=mat(t,12),ty=mat(t,13),tz=mat(t,14)
    const len:f32=1/max<f32>(.00001,Mathf.sqrt(x0*x0+z0*z0))
    const facingX=x0*len,facingZ=z0*len
    const sr=colors?mat(col,0):<f32>1,sg=colors?mat(col,1):<f32>1,sb=colors?mat(col,2):<f32>1
    // Each record stores the lower and upper corners with its first
    // vertex and exclusive end. A zero pointer draws the uncut mesh.
    const stride=bounds?batch:count
    for(let start=0,q=bounds;start<count;start+=stride,q+=32){
      if(bounds&&hidden(q,t,hw,hh))continue
      const first=bounds?i32(mat(q,3)):0,last=bounds?i32(mat(q,7)):n
      for(let i=first;i<last;i++){
        const a=v+i*12,b=buf+i*40
        const u=mat(a,0),j=mat(a,1),w=mat(a,2)
        const x=tx+u*x0+w*x2,y=ty+j*y1,z=tz+u*z0+w*z2
        const px=mat(p,0)*x+mat(p,4)*y+mat(p,8)*z+mat(p,12)
        const py=mat(p,1)*x+mat(p,5)*y+mat(p,9)*z+mat(p,13)
        if(depthOnly){
          store<f32>(b,hw*(1+px))
          store<f32>(b+4,hh*(1-py))
          store<f32>(b+8,1-(mat(p,2)*x+mat(p,6)*y+mat(p,10)*z+mat(p,14)))
          continue
        }
        const d=mat(p,3)*x+mat(p,7)*y+mat(p,11)*z+mat(p,15)
        const inv:f32=d>=near?1/d:1
        store<f32>(b,hw*(px+d)*inv)
        store<f32>(b+4,hh*(d-py)*inv)
        store<f32>(b+8,inv)
        store<f32>(b+36,d)
        const normal=normals+i*3,paint=tints+i*3,uv=surfaces+i*12
        const nx=f32(load<i8>(normal))/127,ny=f32(load<i8>(normal+1))/127,nz=f32(load<i8>(normal+2))/127
        const kind=mat(uv,2)
        const tinted=colors>0&&kind!=12
        let L=(nx*facingX-nz*facingZ)*sunX+ny*sunY+(nx*facingZ+nz*facingX)*sunZ
        if((kind>=13&&kind<=15)||(kind>=18&&kind<=20))L=.175+.825*L
        const ao:f32=1+offset*(ny-.6)*.35
        store<f32>(b+12,f32(load<u8>(paint))*(tinted?sr:1)*ao)
        store<f32>(b+16,f32(load<u8>(paint+1))*(tinted?sg:1)*ao)
        store<f32>(b+20,f32(load<u8>(paint+2))*(tinted?sb:1)*ao)
        store<f32>(b+24,L)
        store<f32>(b+28,mat(uv,0)*inv)
        store<f32>(b+32,mat(uv,1)*inv)
      }
      triangles(buf,surfaces,idx+4*start,min<i32>(stride,count-start),normals,facingX,facingZ)
    }
  }
}

@inline function shadePoint(x:f32,y:f32,z:f32,n:f32):f32 {
  const l=light,s=f32(size)*.5
  const u:f32=(1+x*mat(l,0)+y*mat(l,4)+z*mat(l,8)+mat(l,12))*s-.5
  const v:f32=(1-(x*mat(l,1)+y*mat(l,5)+z*mat(l,9)+mat(l,13)))*s-.5
  if(u<0||v<0||u>=s*2-1||v>=s*2-1)return 1
  const d:f32=1-(x*mat(l,2)+y*mat(l,6)+z*mat(l,10)+mat(l,14))+bias*(2.2-1.28*n)+.000032
  const i=i32(u),j=i32(v)
  const q=zMap+(j*size+i)*4
  const a=d>=load<f32>(q)?<f32>1:<f32>0
  if(fast)return a
  const b=d>=load<f32>(q+4)?<f32>1:<f32>0
  const c=d>=load<f32>(q+4*size)?<f32>1:<f32>0
  const e=d>=load<f32>(q+4*size+4)?<f32>1:<f32>0
  const f=mix(mix(a,b,u-f32(i)),mix(c,e,u-f32(i)),v-f32(j))
  const fade=spread(max<f32>(abs(u-s),abs(v-s)),s*.81,s*.996)
  return mix(f,1,fade)
}
@inline function fract(v:f32):f32 {return v-Mathf.floor(v)}
@inline function edge(t:f32):f32 {return abs(fract(t+.5)-.5)}
// Coverage of an individual narrow joint inside one screen pixel. A binary
// edge test produces migrating dark bands across oblique roofs and facades.
@inline function seam(t:f32,half:f32,foot:f32):f32 {
  const w=max<f32>(.003,foot)
  if(w>=1)return 0
  const cut=max<f32>(0,min<f32>(half*2,w*.5+half-edge(t)))
  return min<f32>(1,cut/w)*(1-spread(w,.56,1))
}
@inline function noise(x:i32,y:i32):f32 {
  let a:u32=x*19349663 ^ y*73856093
  a=(a^(a>>13))*1597334677
  return f32(a>>16)/65535
}
function softNoise(x:f32,y:f32):f32 {
  const i=i32(Mathf.floor(x)),j=i32(Mathf.floor(y))
  const u=spread(x-f32(i),0,1),v=spread(y-f32(j),0,1)
  return mix(mix(noise(i,j),noise(i+1,j),u),mix(noise(i,j+1),noise(i+1,j+1),u),v)
}
// Isotropic mineral noise. Samples span the volume of the carving instead
// of a single projection that stretches to stripes on near-parallel faces.
// The two renderers use the same eight lattice values and world units.
@inline function rockValue(h:u32):f32 {
  h=(h^(h>>13))*1597334677
  return f32(h>>16)*(1./65535)-.5
}
@inline function rockSlice(x0:u32,x1:u32,y0:u32,y1:u32,z:u32,u:f32,v:f32):f32 {
  const a=x0^z,b=x1^z
  return mix(mix(rockValue(a^y0),rockValue(b^y0),u),mix(rockValue(a^y1),rockValue(b^y1),u),v)
}
function mineral(x:f32,y:f32,z:f32,f:f32):f32 {
  // Reflect the lattice across a diagonal plane so its axes do not
  // coincide with the horizontal and vertical mortar joints.
  const q:f32=(x+y+z)*(2./3.)
  x=(x-q)*f;y=(y-q)*f;z=(z-q)*f
  const i=i32(Mathf.floor(x)),j=i32(Mathf.floor(y)),k=i32(Mathf.floor(z))
  const u=spread(x-f32(i),0,1),v=spread(y-f32(j),0,1),w=spread(z-f32(k),0,1)
  const a:u32=i*19349663,b:u32=(i+1)*19349663,c:u32=j*73856093,d:u32=(j+1)*73856093
  return mix(rockSlice(a,b,c,d,k*83492791,u,v),rockSlice(a,b,c,d,(k+1)*83492791,u,v),w)
}
function aggregate(x:f32,y:f32,z:f32,texel:f32,kind:i32):f32 {
  if(texel>.28)return 0
  const coarse=mineral(x,y,z,2.97)*(1-spread(texel,.088,.28))
  let grit:f32=0
  if(texel<.061){
    const t=mineral(x,y,z,17.19)
    grit=(t*.088-.086*max<f32>(0,-t-.18))*(1-spread(texel,.012,.061))
  }
  const carved=kind==45,limit:f32=carved?.008:.013
  if(texel<limit){
    const chip=mineral(x,y,z,carved?163.417:106.713)
    const pits=spread(-chip,.132,.438)
    grit+=(chip*.201-pits*.084+.012)*(1-spread(texel,.002,limit))
  }
  if(kind==57){
    const fine:f32=1-spread(texel,.011,.044)
    const t=mineral(x,y,z,10.62)+.55*mineral(x,y,z,32.34)*fine
    const dark=spread(t-.43*coarse,.105,.378)
    const spots=mineral(x,y,z,63.57)*(1-spread(texel,.003,.021))
    return .052+.23*coarse+grit*1.76+.269*spots-.256*dark*(1-spread(texel,.027,.128))
  }
  if(carved){
    const drip=spread(mineral(x,y*.24,z,9.141),.028,.336)
    // Match the fine crystals and flecks in the WebGL carving shader.
    let fines:f32=0
    if(texel<.0037){
      const chip=mineral(x,y,z,378.543)
      fines=(.174*chip-.124*spread(-chip,.178,.393)+.009)*(1-spread(texel,.0011,.0037))
    }
    return .091*coarse+.577*grit+.019-.081*drip+fines
  }
  return .082*coarse+(kind==27?grit*1.034:grit*.762)
}
@inline function sampleColor(buf:usize,x:i32,y:i32,n:i32):u32 {return load<u32>(buf+4*(x+y*n))}
@inline function channelR(c:u32):f32{return f32(c&255)}
@inline function channelG(c:u32):f32{return f32((c>>8)&255)}
@inline function channelB(c:u32):f32{return f32((c>>16)&255)}

// Most reflected trees are on the verge across a path from the glass.
// Project the ray through upright crown silhouettes at the actual planting
// coordinates. It moves continuously across neighbouring panes, even if
// there are many narrow lights in one sash. See reflectedTrees.ts.
@inline function crownPixel(x:i32,y:i32):f32 {
  const p=sampleColor(crowns,x,y,512)
  return (channelG(p)-channelR(p))*(1./255)
}
function treeReflection(
  ptr:usize,x:f32,y:f32,z:f32,vx:f32,vy:f32,vz:f32,season:i32
):f32 {
  const nx=f32(load<i8>(ptr+14)),nz=f32(load<i8>(ptr+15))
  const n=nx*nx+nz*nz
  const span=Mathf.sqrt(vx*vx+vz*vz)
  if(n<100||span<.23)return 0
  const dot:f32=2*(nx*vx+nz*vz)/n
  const dx=(vx-dot*nx)/span,dz=(vz-dot*nz)/span,dy=vy/span
  const cx=x+dx*10,cz=z+dz*10
  if(cx< -940||cx>=1108||cz< -640||cz>=1408)return 0
  const grid=canopy+16*(i32((cx+940)*.125)+256*i32((cz+640)*.125))
  const count=i32(mat(grid,1))
  let tree=canopy+i32(mat(grid,0))*16
  let hit:f32=0
  for(let k=0;k<count;k++,tree+=16){
    const ax=mat(tree,0)-x,az=mat(tree,2)-z
    const t=ax*dx+az*dz
    if(t<.31||t>21)continue
    const side=ax*dz-az*dx
    const d2=(t-10)*(t-10)+side*side
    if(d2>=121)continue
    const shape=i32(mat(tree,3)),kind=shape&3
    const u=side*32/f32((shape>>2)&1023)+.5
    if(u<.004||u>.996)continue
    const v=f32(1)-(y+t*dy-mat(tree,1))*32/f32(shape>>12)
    if(v<.004||v>.996)continue
    const sx:f32=(u+f32(kind&1))*256-.5,sy:f32=(v+f32(kind>>1))*256-.5
    const a=i32(sx),b=i32(sy)
    let tone:f32
    if(fast)tone=crownPixel(i32(sx+.5),i32(sy+.5))
    else tone=mix(mix(crownPixel(a,b),crownPixel(a+1,b),fract(sx)),
      mix(crownPixel(a,b+1),crownPixel(a+1,b+1),fract(sx)),fract(sy))
    if(tone>0){
      if(kind==1&&!season)tone*=.48
      else if(kind<3&&season==3)tone*=.45
      else if(kind<3&&season==2)tone*=.87
    }
    tone*=(1-spread(d2,58,121))*spread(t,.31,1.68)
    if(abs(tone)>abs(hit))hit=tone
    if(abs(hit)>.93)break
  }
  return hit
}

// Small-scale sky occlusion. On a flat face reciprocal depth varies
// linearly, so the signed slopes of opposing taps cancel exactly.
// A nearby return (a window jamb, a ridge or the edge of a carving)
// only shades its own side of that face. Distances are in metres.
@inline function slopeAt(a:f32,b:f32,step2:f32):f32 {
  const v=b-a
  const s=v/Mathf.sqrt(v*v+step2)
  if(v<=0)return s
  const h=v*1.47/(a*b)
  return s/(1+h*h)
}
@inline function opposed(x:i32,y:i32,p:i32,q:i32,a:f32,step2:f32):f32 {
  if(x<abs(p)||x>=width-abs(p)||y<abs(q)||y>=height-abs(q))return 0
  const ptr=gBuffer+(y*width+x)*24,d=(p+q*width)*24
  return max<f32>(0,slopeAt(a,load<f32>(ptr+d),step2)+slopeAt(a,load<f32>(ptr-d),step2)-.033)
}

function contacts(focal:f32):void {
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const at=gBuffer+(y*width+x)*24,a=load<f32>(at)
    // Alpha was consumed when compositing labels into the G-buffer.
    // Reuse it as an eight-bit occlusion channel, including in the sky.
    store<u8>(at+7,0)
    // Staggering samples by row halves the number of directions
    // evaluated in a full-resolution still.
    if(((x+y)&1)||a<=focal/.24)continue
    const metres=focal/a,radius=min<f32>(37,max<f32>(4.5,.351/metres))
    const phase=((x>>1)&1)+2*(y&1),k=a*focal
    let sum:f32=0
    // Interleave four orientations across each 2x2 group of pixels.
    for(let i=0;i<4;i++){
      const j=(phase+3*i)&3
      const tap=(i<<2)|((3*phase+i)&3)
      const t=f32(tap)*.0625
      const d:f32=1.7+radius*t*t
      const u:f32=j==0?1:j==1?.92388:j==2?.707107:.382683
      const v:f32=j==0?0:j==1?.382683:j==2?.707107:.92388
      const p=i32(d*u+.5),q=i32(d*v+.5),step2=f32(p*p+q*q)*k*k
      sum+=opposed(x,y,p,q,a,step2)+opposed(x,y,q,-p,a,step2)
    }
    store<u8>(at+7,u8(.5+255*min<f32>(.74,sum*.125)*(1-spread(metres,.07,.24))))
  }
}
@inline function contactRow(p:usize):i32 {
  return i32(load<u8>(p-24))+2*i32(load<u8>(p))+i32(load<u8>(p+24))
}
@inline function contactAt(ptr:usize):f32 {
  const dy=width*24
  // Exactly half of the 3x3 tent's weight falls on sampled pixels.
  return f32(contactRow(ptr+7-dy)+2*contactRow(ptr+7)+contactRow(ptr+7+dy))/(8*255)
}

// Deferred shading evaluates textures only once for the nearest visible surface.
export function composite(cfg:usize,output:usize):void {
  const reflection=load<usize>(cfg+61*4),mirrorSize=load<i32>(cfg+62*4)
  const ox=mat(cfg,40),oy=mat(cfg,41),oz=mat(cfg,42)
  const fx=mat(cfg,43),fy=mat(cfg,44),fz=mat(cfg,45)
  const ax=mat(cfg,46),ay=mat(cfg,47),az=mat(cfg,48)
  const bx=mat(cfg,49),by=mat(cfg,50),bz=mat(cfg,51)
  const range=mat(cfg,52),dusk=mat(cfg,53),season=i32(mat(cfg,54)),time=mat(cfg,55)
  const fogStart=max<f32>(66,range*.84)
  const density:f32=.00232/(1+max<f32>(0,range-280)*.0028)*(1-.59*spread(oy,73,98)*(1-spread(range,20,179)))
  const dawn=mat(cfg,64)>0
  const mistR:f32=dawn?255:219+36*dusk,mistG:f32=dawn?192:237-28*dusk,mistB:f32=dawn?143:234-66*dusk
  const dx:f32=2/f32(width),dy:f32=2/f32(height)
  const focal:f32=mat(cfg,56)
  const atPier=mat(cfg,63)<0
  const occlude=!fast&&!mirror
  if(occlude)contacts(focal)
  // While moving, approximate the reflection with the horizon colour.
  const lakeSky=dawn?rgba(247,168,145):rgba(168+62*dusk,204-15*dusk,227-54*dusk)
  for(let j=0;j<height;j++){
    const ty:f32=1-(f32(j)+.5)*dy
    const rx=fx+bx*ty,ry=fy+by*ty,rz=fz+bz*ty
    for(let i=0;i<width;i++){
      const tx:f32=(f32(i)+.5)*dx-1
      const q=(j*width+i)
      const ptr=gBuffer+q*24,dst=output+q*4
      const vx=rx+ax*tx,vy=ry+ay*tx,vz=rz+az*tx
      // A plane extending kilometres behind the eye loses precision when clipped
      // at a pedestrian's near plane. Intersect East Lake analytically instead.
      const water=mirror?<f32>-1:-vy/(oy+.18)
      const inverse=max<f32>(water,mat(ptr,0))
      if(inverse<=0){
        const h=vy/Mathf.sqrt(vx*vx+vy*vy+vz*vz)
        const t=Mathf.sqrt(spread(h,-.014,.79))
        let cloud:f32=0
        if(h>.025&&!fast){
          const freq:f32=1.12/(h+.064)
          const a=vx*freq,b=vz*freq
          const billow=softNoise(a,b)*.64+softNoise(a*2.17,b*2.17)*.26+softNoise(a*5.51,b*5.51)*.10
          cloud=.46*spread(billow,.49,.78)*spread(h,.02,.32)
        }
        const skyR=mix(mistR,94+6*dusk,t),skyG=mix(mistG,177-dusk*72,t),skyB=mix(mistB,231-dusk*57,t)
        if(dawn){
          const k:f32=1/Mathf.sqrt(vx*vx+vy*vy+vz*vz)
          const x=vx*k-sunX*1.017,y=h-sunY*.5085,z=vz*k-sunZ*1.017
          const d=Mathf.sqrt(x*x+y*y+z*z)
          const cirrus=softNoise(vz*k*6.1+h*4.2,h*54)
          const veil=spread(cirrus,.49,.87)*spread(h,.02,.21)*.58+cloud*.58
          const warm=spread(h,0,.22),pink=spread(h,.1,.62),high=spread(h,.5,.98)
          const low=Mathf.exp(-d*3.4),glow=Mathf.exp(-d*14.),sun=spread(d,.024,.028)
          const r=mix(255,mix(103,66,high),pink)
          const g=mix(mix(178,158,warm),mix(120,99,high),pink)
          const b=mix(mix(119,143,warm),mix(182,157,high),pink)
          store<u32>(dst,rgba(mix(255,mix(r,255,veil)+low*53+glow*86,sun),
            mix(255,mix(g,198,veil)+low*47+glow*60,sun),mix(226,mix(b,158,veil)+low*19+glow*22,sun)))
          continue
        }
        store<u32>(dst,rgba(mix(skyR,255,cloud),mix(skyG,250-49*dusk,cloud),mix(skyB,241-74*dusk,cloud)))
        continue
      }
      const zCam:f32=1/inverse
      const x=ox+vx*zCam,y=oy+vy*zCam,z=oz+vz*zCam
      const depth=zCam*Mathf.sqrt(vx*vx+vy*vy+vz*vz)
      const texel=depth*focal
      const u=mat(ptr,4),v=mat(ptr,5),kind=inverse==water?6:i32(load<u16>(ptr+12))
      const color=inverse==water?<u32>0xffb6b672:load<u32>(ptr+4)
      let r=channelR(color),g=channelG(color),b=channelB(color)
      const direct=max<f32>(0,mat(ptr,2))
      const lit=direct>0?shadePoint(x,y,z,direct):<f32>0
      let diff=lit*direct
      let rough:f32=1,spec:f32=0,glass:f32=0
      // Use filtered grain close up. Individual floor() cells used to be
      // visible as hand-sized squares on even the smoothest walls.
      const masonry=kind==1||kind==9||kind==27||kind==28||kind==29||kind==45||kind==53||kind==81||kind==82||kind==55||kind==76||kind==57||kind==64
      let noise0:f32=.5
      if(!fast&&!masonry&&kind<FIRST_SIGN&&texel<.188){
        noise0=softNoise((x+z*.43+y*.811)*10.77,(z-x*.61-y*.364)*11.11)
        rough+=(noise0-.5)*.056*(1-spread(texel,.052,.188))
      }
      if(kind==5||kind==36){
        if(kind==36){
          if(!fast)rough+=.07*(softNoise(x*.17,z*.17)-.5)
        }else if(x>=-940&&x<1108&&z>=-640&&z<1408){
          if(!fast&&texel<.5) {
            const tx=max<f32>(0,min<f32>(2046.99,x+939.5)),tz=max<f32>(0,min<f32>(2046.99,z+639.5))
            const i=i32(tx),j=i32(tz),fx=tx-f32(i),fz=tz-f32(j)
            const a=sampleColor(ground,i,j,2048),c=sampleColor(ground,i+1,j,2048)
            const d=sampleColor(ground,i,j+1,2048),e=sampleColor(ground,i+1,j+1,2048)
            r=mix(mix(channelR(a),channelR(c),fx),mix(channelR(d),channelR(e),fx),fz)
            g=mix(mix(channelG(a),channelG(c),fx),mix(channelG(d),channelG(e),fx),fz)
            b=mix(mix(channelB(a),channelB(c),fx),mix(channelB(d),channelB(e),fx),fz)
          } else{
            const a=sampleColor(ground,i32(x+940),i32(z+640),2048)
            r=channelR(a);g=channelG(a);b=channelB(a)
          }
        } else {r=136;g=164;b=101}
        if(!fast)rough+=.072*(softNoise(x*1.1,z*1.1)-.5)
        if(g-b>26&&season!=0) {
          if(season==1){r*=.82;g*=.97}
          if(season==2){r*=1.13;g*=.81;b*=.79}
          if(season==3){r=mix(r,236,.75);g=mix(g,237,.75);b=mix(b,231,.75)}
        }
      }else if(kind==10){
        const dz=max<f32>(0,abs(v)-42.195),d=Mathf.sqrt(u*u+dz*dz)
        let line=abs(d-36.5-min<f32>(6,max<f32>(0,Mathf.floor((d-36.5)/1.22+.5)))*1.22)
        if(u>36.1&&v>-62.93&&v<53.925)
          line=min<f32>(line,abs(u-36.5-min<f32>(6,max<f32>(0,Mathf.floor((u-36.5)/1.22+.5)))*1.22))
        const aa=min<f32>(1.32,max<f32>(.021,texel/max<f32>(.155,abs(vy))))
        const ink=(<f32>1-spread(line,.038-aa*.5,.038+aa*.5))*min<f32>(1,.168/aa)
        r=mix(r,241,ink);g=mix(g,234,ink);b=mix(b,221,ink)
      }else if(kind==17&&!fast){
        rough+=.047*(softNoise(x*.117,z*.12)-.5)
      }else if((kind==48||kind==62)&&!fast){
        if(texel<.171){
          const fade:f32=1-spread(texel,.049,.171)
          const t:f32=mineral(x*.891,y*.42,z*.937,1.834)+.21*mineral(x,y,z,5.31)+.077*mineral(x,y,z,21.917)
          const q:f32=edge(x*.911-y*.285+z*.776+.564*t+.5)
          const vein:f32=(.336+.49*t)*fade*(.39*(1-spread(q,.009,.069))+.61*(1-spread(q,.001,.016)))
          rough+=(kind==62?.37:.81)*fade*t
          r=mix(r,kind==62?89:211,vein);g=mix(g,kind==62?82:218,vein);b=mix(b,kind==62?75:208,vein)
        }
        spec=6
      }else if((kind==27||kind==45||kind==57)&&!fast){
        rough=.993+aggregate(x,y,z,texel,kind)
        spec=3
      }else if(kind==79){
        if(!fast&&texel<.181){
          const fade:f32=1-spread(texel,.016,.181)
          const wet:f32=mineral(x,y,z,5.37)+.724*mineral(x,y,z,17.91)+.47*mineral(x,y,z,46.43)
          const moss=spread(wet,-.084,.356)*fade
          r*=1-moss*.18;g*=1-moss*.163;b*=1-moss*.341
          rough=1+fade*(.229*wet+.507*mineral(x,y,z,91.3))
        }
        spec=2
      }else if(kind==78){
        if(!fast&&texel<.217){
          const run=u*5.86,board=i32(Mathf.floor(run))
          const joint=v*.69+noise(board,44)
          const form=max<f32>(seam(run,.023,texel*5.86),.79*seam(joint,.003,texel*.69))
          const wet=softNoise(u*8.704,v*1.178),wash=softNoise(u*3.584,v*3.584)
          const stain=spread(.615*wet+.385*wash,.51,.81)
          const tone=noise(board,i32(Mathf.floor(joint)))-.5
          rough=.985+(rough-1)*1.867+(1-spread(texel,.021,.217))*(.157*tone-.256*form-.231*stain)
        }
      }else if(kind==35){
        if(!fast&&texel<.157){
          const along=u*.9+v*.436,across=v*.9-u*.436,row=Mathf.floor(across*7.35)
          const col=along*.286+noise(i32(row),12)
          const seam=min<f32>(edge(across*7.35)*.136,edge(col)*3.5)
          const range=texel/max<f32>(.095,abs(vy*zCam/depth))
          rough+=(1-spread(range,.009,.097))*((softNoise(along*1.4,across*27)-.5)*.216+
            (noise(i32(Mathf.floor(col)),i32(row))-.5)*.15-.23*(1-spread(seam,.003,.007+texel*.27)))
        }
      }else if(kind==34){
        const a=<f32>1-spread(texel,.033,.17)
        const joint=max<f32>(seam(u,.012,texel),seam(v,.013,texel))
        const lip=max<f32>(seam(u+.018,.009,texel),seam(v+.018,.009,texel))
        const f=fast?<f32>0:noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5
        rough=.993+.034*f+a*(-.383*joint+.072*lip)
        spec=direct*7+3
      }else if(kind==74){
        const a:f32=1-spread(texel,.018,.094)
        const row=fract(v),col=fract(u)
        const inset=max<f32>(abs(col-.5)/.37,abs(row-.5)/.311)
        const hole:f32=1-spread(inset,.81,1.032)
        const lip:f32=1-spread(abs(inset-1.1),.051,.301)
        const joint:f32=edge(u)<.045||edge(v)<.069?1:0
        const sill:f32=1-spread(row,.179,.363)
        rough=.809+a*(.218-.596*hole+.074*lip+.255*sill*hole-.139*joint)
      }else if(kind==39){
        const row=v*5.592,col=u*2.884+.5*f32(i32(Mathf.floor(row))&1)
        const a=<f32>1-spread(texel,.051,.146)
        const hole=edge(col)>.192&&edge(row)>.229
        rough=.794+a*(hole?(fract(row)<.26?.044:-.366):(edge(row)<.054?.144:.224))
      }else if(kind==38){
        const t=v*10.4,a=<f32>1-spread(texel,.022,.066)
        const lip=edge(t+.19)<.093?<f32>1:<f32>0
        rough=.97+a*(.24*fract(t)+.37*lip-(edge(t)<.17?.55:0))
        spec=4*a*lip
      }else if(kind==54){
        const range=texel/max<f32>(.113,abs(vy*zCam/depth))
        const fade:f32=1-spread(range,.025,.157)
        const a=u*3.69,d=v*4.817,qx=abs(fract(a)-.5),qy=abs(fract(d)-.5)
        const t=max<f32>(max<f32>(qx,qy),.578*(qx+qy))
        const f=fast?<f32>.5:noise(i32(Mathf.floor(a)),i32(Mathf.floor(d)))
        const soil=fast?<f32>.52:spread(softNoise(x*1.28,z*1.26)+.153*(f-.5),.339,.715)
        const gap:f32=1-spread(t,.319,.393),hole=mix(.377,gap,fade)
        const rim:f32=1-spread(abs(t-.352),.018,.052)
        r*=mix(1+.064*fade,.842-.271*soil,hole)
        g*=mix(1+.036*fade,.74+.04*soil,hole)
        b*=mix(1+.039*fade,.573-.21*soil,hole)
        rough+=fade*(gap*((noise0-.5)*.294+.139*f-.093)-rim*.212)
      }else if(kind==37||kind==60){
        const small=kind==60
        const row=v*(small?<f32>19.71:<f32>15.67),col=u*(small?<f32>9.84:<f32>4.89)+.5*f32(i32(Mathf.floor(row))&1)
        const a=<f32>1-spread(texel,small?.014:.016,small?.046:.054)
        const joint=max<f32>(seam(row,.037,texel*(small?20.446:16.869)),seam(col,small?.024:.016,texel*(small?11.187:5.85)))
        const t=fast?<f32>.5:noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))
        rough=.988+(small?.011:.024)*(noise0-.5)+a*(.093*(t-.5)-joint*(small?.217:.367))
        spec=small?6:5
      }else if(kind==33){
        const col=u*17,row=v*3.4,thin=<f32>1-spread(texel,.011,.038)
        const joint=<f32>1-spread(texel,.055,.203)
        const tone=fast?<f32>0:noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5
        rough+=<f32>-.019+thin*(tone*.054-.217*seam(col,.043,texel*17))
          +joint*(.041*seam(row+.044,.012,texel*3.4)-.217*seam(row,.015,texel*3.4))
        spec=4+direct*5
      }else if(kind==65){
        const s:f32=u/.207,t:f32=v/.312
        const roll:f32=1-2*edge(2*s),a:f32=1-spread(texel,.015,.107)
        const row:f32=t+.079*a*(roll-.5)
        const dark=seam(row-.036,.078,texel*3.21),lip=seam(row+.071,.039,texel*3.21)
        const strip=seam(s+.215,.036,texel*4.83)
        const tile=fast?<f32>0:noise(i32(Mathf.floor(s+.215)),i32(Mathf.floor(row)))-.5
        const fade:f32=1-spread(texel,.029,.207)
        rough+=.019+a*(.342*roll-.171)+fade*.223*tile-.134*strip-.411*dark+.127*lip
        if(!fast&&texel<.6){
          const age=mineral(x,y,z,1.79)+.54*mineral(x,y,z,6.73)
          const moss:f32=spread(age+tile*.14*fade,.212,.503)*(1-spread(texel,.1,.6))
          r*=1-.078*moss
          g*=1+.021*moss
          b*=1-.291*moss
        }
        spec=3*direct+2+9.44*a*roll*roll*(1-dark)
        if(season==3){r=mix(r,214,.66);g=mix(g,231,.66);b=mix(b,231,.66)}
      }else if(kind==32){
        const a=saturate(1-texel*3.42)
        const q=u*3.24,t=v*3.38
        const baked=fast?<f32>0:noise(i32(Mathf.floor(q)),i32(Mathf.floor(t)))-.5
        const joint=edge(q)<.042||edge(t)<.044
        rough+=a*(baked*.126+(joint?-.192:edge(t+.083)<.032?.095:.0))
        spec=direct*3+2
        if(season==3){r=mix(r,214,.66);g=mix(g,231,.66);b=mix(b,231,.66)}
      }else if(kind==49&&u< -1.5){
        // Same four 192px cells as world.frag. Negative U selects
        // the relief independently of the direction of the eave.
        spec=direct*12+6
        if(!fast&&texel<.014){
          const atlas=load<usize>(cfg+65*4),dorm=u< -7.5
          const tileU:f32=u+(dorm?<f32>6:<f32>0),seal=tileU< -4.5
          const x=(seal?288:96)+i32((tileU+(seal?<f32>6:<f32>3))*95)
          const y=(dorm?288:96)-i32(v*95)
          const sample=channelR(sampleColor(atlas,x,y,384))
          const relief:f32=(sample-136)*.00425*(1-spread(texel,.003,.014))
          rough+=relief
          spec+=27*max<f32>(0,relief)
        }
      }else if(kind==49){
        spec=direct*12+6
        if(!fast&&texel<.047){
          const drip=u>1.5,a=Mathf.abs(u-(drip?<f32>3:<f32>0))
          let rim:f32,delta:f32
          if(drip){
            rim=Mathf.abs(max<f32>(v-.779,a*1.211-v*.42-.678))
            const x:f32=a*2.48,y:f32=v+.059,p:f32=(a-.449)*2.685,q:f32=v-.179
            delta=min<f32>(Mathf.abs(Mathf.sqrt(x*x+y*y)-.521),Mathf.abs(Mathf.sqrt(p*p+q*q)-.336))
          }else{
            rim=Mathf.abs(Mathf.sqrt(a*a+v*v)-.848)
            const b:f32=v+.349,c:f32=a-.357,q:f32=v-.223
            const knot:f32=Mathf.sqrt(a*a+b*b)-.304
            const spiral:f32=Mathf.sqrt(c*c+q*q)-.241-Mathf.atan2(q,c+.00001)*.034
            const p:f32=a-.041-.115*max<f32>(v,0),t=max<f32>(0,Mathf.abs(v-.32)-.332)
            const u0:f32=(a-.537)*1.7,v0:f32=v+.245
            const curl=min<f32>(Mathf.abs(spiral),Mathf.abs(spiral+.21))
            const scale=Mathf.abs(Mathf.sqrt(u0*u0+v0*v0)-.187)
            delta=min<f32>(min<f32>(Mathf.abs(knot),Mathf.abs(knot+.175)),
              min<f32>(curl,min<f32>(Mathf.sqrt(p*p+t*t),scale)))
          }
          const bead:f32=1-spread(rim,.029,.091)
          const relief:f32=(1-spread(texel,.007,.035))*(1-spread(delta,.021,.076))
          rough+=.16*bead+.237*relief-.118*(1-spread(delta,.06,.119))
          spec+=15*max<f32>(bead,relief)
        }
      }else if(kind==83){
        const nx=f32(load<i8>(ptr+14))/127,nz=f32(load<i8>(ptr+15))/127
        const ny=Mathf.sqrt(max<f32>(0,1-nx*nx-nz*nz))
        const h=zCam/depth,facing=saturate(-(vx*nx+vy*ny+vz*nz)*h)
        const skyBand=spread(vy*h+2*facing*ny,.02,.67)
        const shine=saturate(h*(vx*sunX+vy*sunY+vz*sunZ)+2*facing*(nx*sunX+ny*sunY+nz*sunZ))
        const across:f32=u*3.24,course:f32=v*2.36
        const fade:f32=1-spread(texel,.022,.157)
        const joint=seam(course,.024,texel*3.26)
        const clay=fast?<f32>0:noise(i32(Mathf.floor(across+.5)),i32(Mathf.floor(course)))-.5
        const rim:f32=1-facing
        rough+=-.077+fade*(clay*.132-joint*.307+seam(course+.044,.017,texel*3.26)*.153)
        spec=(5+skyBand*(19+22*rim*rim)+89*Mathf.pow(shine,25)*lit)*(.246+.754*fade)*(1-.83*joint)
        if(season==3){r=mix(r,214,.66);g=mix(g,231,.66);b=mix(b,231,.66)}
      }else if(kind==2){
        const a=<f32>1-spread(texel,.033,.229)
        const roll:f32=1-2*edge(u*3.24)
        const baked=fast?<f32>0:noise(i32(Mathf.floor(u*3.24+.5)),i32(Mathf.floor(v*2.36)))-.5
        if(!fast&&g-r>30&&b-r>17&&a>.012){
          // The same rolled joints and much shorter pan tiles as on WebGL.
          const s:f32=edge(u*3.24),w:f32=min<f32>(.285,texel*2.27+.005)
          const tube:f32=1-spread(s,.285-w,.295+w)
          const t:f32=v*2.36,joint=seam(t,.019,texel*3.26),lap:f32=t*4+s*.246
          const bed:f32=.082-.49*(1-spread(s,.277,.473))-.379*seam(lap,.108,texel*15)+.144*seam(lap+.15,.065,texel*15)
          const glaze:f32=.246*roll-.074-.265*joint+.104*seam(t+.039,.018,texel*3.26)
          rough+=a*(mix(bed,glaze,tube)+.132*baked-.016)
          spec=direct*(7+a*19*roll*roll)+5+a*seam(u*3.24-.067,.031,texel*4.36)*(1-joint)*12
        }else{
          rough+=a*(.362*roll-.173-.16*seam(v*2.36,.042,texel*3.26)+baked*.103)
          spec=direct*(10+a*19*roll*roll*roll)+6
        }
        if(season==3){r=mix(r,214,.66);g=mix(g,231,.66);b=mix(b,231,.66)}
      }else if(kind==71){
        const nx=f32(load<i8>(ptr+14))/127,nz=f32(load<i8>(ptr+15))/127
        const ny=Mathf.sqrt(max<f32>(0,1-nx*nx-nz*nz))
        const facing=(vx*nx+vy*ny+vz*nz)*zCam/depth
        const side=abs(nz)>.41
        const sheen=<f32>1-spread(abs(facing),.302,.889)*(side?f32(.787):f32(1))
        const light=spread(vy*zCam/depth-2*facing*ny,-.26,.29)
        // Project the pixel footprint onto the lantern instead of sampling
        // the crossbars with a front-facing footprint at grazing angles.
        const incidence=max<f32>(.021,abs(facing))
        const zRun=abs(vz*zCam/depth)*texel/incidence
        const xRun=abs(vx*zCam/depth)*texel/incidence
        const du:f32=side?(texel+zRun)*.861:(texel+xRun)*.379
        const dv:f32=side?(texel+xRun)*.574:texel+zRun
        const panel=(noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5)*(1-spread(dv,.37,.98))
        const bars=max<f32>(seam(u,.021,du),seam(v,.034,dv))
        const truss=seam(v+.141,.044,dv)*(1-sheen)
        const blend=sheen*(.52+.421*light),ink=bars*.782
        r=mix(mix(r,148,blend),40,ink);g=mix(mix(g,190,blend),57,ink);b=mix(mix(b,217,blend),67,ink)
        const glow=dusk*(.269+panel*.207)*(1-bars)
        r=mix(r,240,glow);g=mix(g,189,glow);b=mix(b,132,glow)
        rough+=.134*panel+.137*truss+.183*seam(u-.061,.017,du)
        spec=(4+26*sheen+5*light)*(1-.93*bars)
      }else if(kind==50){
        const slope=texel/max<f32>(.278,Mathf.abs(vy)+.138)
        const frame=max<f32>(seam(u,.028,texel*2.46),seam(v,.021,slope*1.43))
        const glint=spread(Mathf.abs(vy),.531,.076)
        const frost=noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5
        rough=1.024+.062*frost-.513*frame
        spec=(16+19*glint+9*direct)*(1-frame*.83)
        r+=dusk*49;g+=dusk*18;b-=dusk*29
      }else if(kind==51){
        // Match the unequal red casement lights in world.frag.glsl.
        const dx=texel*1.986,dy=texel*.649
        const bar=max<f32>(seam(v-.25,.011,dy),max<f32>(seam(v-.4,.011,dy),seam(v-.75,.011,dy)))
        const split=v<.25||v>.75?seam(u-.5,.027,dx):f32(0)
        const stile=max<f32>(seam(u,.111,dx),seam(v-.009,.056,dy))
        const frame=max<f32>(max<f32>(stile,split),bar)
        const lip:f32=12*bar-26*seam(u,.009,dx)
        const sky=spread(vy+(fast?f32(.5):softNoise((x-z*.73)*.71,y*.43))*.31,.073,.44)
        r=mix(r*.82+dusk*136+sky*16,105+lip,frame)
        g=mix(g*.82+dusk*57+sky*24,38+lip,frame)
        b=mix(b*.82+sky*32,44+lip,frame)
        spec=(10+15*v+sky*19)*(1-frame)
        glass=1-frame
      }else if(kind==3){
        const frame=texel<.184&&min<f32>(edge(u),edge(v))<.042
        const scatter=fast?<f32>.5:softNoise((x-z*.73)*.71,y*.43)
        const openSky=spread(vy+scatter*.31,.073,.44)
        const pane=noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5
        rough=frame?.5:.828+.134*pane
        if(!frame){
          glass=1
          spec=10+15*fract(v)+openSky*19
          r+=dusk*136+openSky*16;g+=dusk*57+openSky*24;b+=openSky*32
        }
      }else if(kind==25){
        const k=max<f32>(abs(fract(u)-.5)*2.55,abs(fract(v)-.512)*3.1)
        const fill=mix(.5,spread(k,1.08,.93),saturate(1.42-texel*.23))
        const light=noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))
        const glow=dusk*(light>.38?.96:.25)
        const frame=texel<.089&&(edge(u*3)<.019||edge(v-.664)<.011)
        r=mix(r,frame?113:51+light*21+glow*153,fill)
        g=mix(g,frame?118:76+light*25+glow*69,fill)
        b=mix(b,frame?117:82+light*27-glow*22,fill)
        spec=fill*(10+17*fract(v))
      }else if(kind==59){
        const aa:f32=texel*3.47
        const lip=seam(u-.083,.044,aa),joint=seam(u,.036,aa)
        const light=noise(i32(Mathf.floor(u)),0)-.5
        const open=spread(vy+light*.037,-.17,.32)
        const band:f32=1-spread(abs(v-.36),.07,.57)
        rough=.878+.151*open+.051*band+(1-spread(aa,.16,.72))*(light*.088-.247*joint)
        r+=dusk*41;g+=dusk*26;b+=dusk*9
        spec=12+19*open+29*lip
        diff=.27+.57*diff
      }else if(kind==58){
        const gap=min<f32>(edge(u),edge(v)),aa:f32=texel*4.25
        const mortar=max<f32>(seam(u,.027,aa),seam(v,.027,aa))
        const rim=seam(gap-.091,.031,aa)
        const light=noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5
        const ripple=fast?<f32>0:softNoise(u*4.6,v*4.6)-.5
        rough=.978+.192*light+(1-spread(aa,.094,.39))*(.193*rim+.52*ripple-.19*(1-spread(gap,.03,.14)))
        r=mix(r+dusk*54,184,.8*mortar);g=mix(g+dusk*28,185,.8*mortar);b=mix(b+dusk*4,176,.8*mortar)
        spec=(13+29*rim+14*direct)*(1-mortar)
        diff=.24+.51*diff
      }else if(kind==24){
        const frame=texel<.21&&min<f32>(edge(u),edge(v))<.016
        const foliage=fast?<f32>.5:softNoise((x+z)*.125,y*.133)
        const sky=spread(fract(v)+foliage*.44,.64,1.04)
        rough=frame?.54:.85+.24*foliage
        r+=sky*12+dusk*80;g+=sky*19+foliage*14+dusk*34;b+=sky*33
        spec=frame?0:15+15*fract(v)
        glass=frame?0:1
        diff=.23+diff*.4
      }else if(kind==23){
        const frame=texel<.17&&min<f32>(edge(u),edge(v))<.028
        if(frame){r=217;g=224;b=215}
        else{
          const tint=noise(i32(x*2),i32(z*2+y))
          rough=.84+.16*tint
          spec=12+11*fract(v)
          g+=tint*11
        }
      }else if(kind==61){
        // The other two normal components ride with the UVs. Recover
        // the vertical one from the *signed*, unshadowed N dot L.
        const ny=max<f32>(-1,min<f32>(1,(mat(ptr,2)-u*sunX-v*sunZ)/max<f32>(sunY,.035)))
        const h=zCam/depth,facing=-(vx*u+vy*ny+vz*v)*h
        const rx=vx*h+2*facing*u,ry=vy*h+2*facing*ny,rz=vz*h+2*facing*v
        const rim:f32=1-min<f32>(1,abs(facing)),open=spread(ry,.07,.85)
        const key=saturate(rx*.28+ry*.79-rz*.586)
        const grain=fast||texel>.011?<f32>0:(softNoise(x*337+z*191,y*333-z*255)-.5)*(1-spread(texel,.003,.011))
        rough=.914+.164*ny+.144*grain
        spec=5+29*open+22*rim*rim+36*Mathf.pow(key,15)
        diff*=.706
      }else if(kind==56){
        const h=zCam/depth,X:f32=-vx*h+.37,Z:f32=-vz*h-.56
        const facing=-(vx*u+vz*v)*h
        const band:f32=max<f32>(0,(u*X+v*Z)/Mathf.sqrt(max<f32>(.001,X*X+Z*Z)))
        const shine:f32=max<f32>(0,(sunX*vx+sunY*vy+sunZ*vz)*h+2*facing*direct)
        const rim:f32=1-Mathf.abs(facing)
        rough=1.137+(rough-1)*.34
        spec=3+15*rim*rim+24*Mathf.pow(band,91)+41*Mathf.pow(shine,38)
      }else if(kind==67){
        // The irregular hammer marks are independent of the staggered
        // seams. Sample both in the same coordinates as the GPU shader.
        const col=u-.217*fract(v),du=texel*1.91
        const joint=max<f32>(seam(col,.012,du),seam(v,.007,texel))
        const bevel=max<f32>(seam(col-.021,.009,du),seam(v-.014,.006,texel))
        const tone=noise(i32(Mathf.floor(col)),i32(Mathf.floor(v)))-.5
        rough+=(tone*.101-.46*joint+.15*bevel)
        spec=12+direct*11
        if(!fast&&texel<.116){
          const a=u*.642-v*.724,b=v*.976
          const dent=softNoise(a*17.152,b*17.152)-.5
          const fleck=softNoise((a-b*.43)*34.048,(b+a*.43)*34.048)-.5
          const fade:f32=1-spread(texel,.025,.116)
          rough+=(dent*.307+fleck*.216)*fade
          spec+=25*spread(dent+fleck*.67,.27,.518)*fade
        }
      }else if(kind==21){
        rough+=(noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))-.5)*.097
        if(!fast&&texel<.22) {
          const gap=min<f32>(edge(u)*.938,edge(v)*1.164)
          rough-=.235*(1-spread(gap,.004,.008+texel*.68))*min<f32>(1,.024/texel)
          if(texel<.122)rough+=((softNoise(u*18,v*19)-.5)*.257+(noise0-.5)*.107)*(1-spread(texel,.027,.122))
        }
        spec=17+direct*13
      }else if(kind==7||kind==40){
        const balcony=kind==40
        const rx:f32=balcony?.44:.256,ry:f32=balcony?.302:.263
        const px=fract(u),py=fract(v),windowMix=<f32>1-spread(texel,.83,2.97)
        const dx=abs(px-.5)-rx,dy=abs(py-(balcony?.57:.541))-ry
        const foot=max<f32>(.003,texel*.305),aa=min<f32>(.24,foot*.5)
        const pane=mix(4*rx*ry,spread(dx,aa,-aa)*spread(dy,aa,-aa),windowMix)
        const light=noise(i32(Mathf.floor(u)+Mathf.floor(x*.009)),i32(Mathf.floor(v)+Mathf.floor(z*.009)))
        const glow=dusk*(light>.53?.88:0)
        const value=light*.56+py*.44
        r=mix(r,53+value*61+glow*130,pane)
        g=mix(g,74+value*59+glow*56,pane)
        b=mix(b,83+value*58-glow*31,pane)
        spec=10*pane
        if(!fast&&texel<.71){
          rough-=.138*seam(v,.009,foot)+.36*seam(max<f32>(dx,dy)+.004,.016,foot)
          let frame=max<f32>(seam(u-.5,.012,foot),seam(v-.704,.01,foot))
          if(balcony){
            frame=max<f32>(frame,seam(u*4,.033,foot*4))
            const rail=max<f32>(seam(v-.354,.021,foot),py<.35?seam(u*25,.069,foot*25):0)
            rough+=.59*rail*pane
          }
          rough-=.397*frame*pane
          if(dx<0)rough+=.139*seam(v-(.541-ry-.033),.014,foot)
        }
      }else if(kind==43){
        const a=u*5.99,c=v*5.93
        const joint=max<f32>(seam(a,.032,texel*6),seam(c,.032,texel*6))
        const band=max<f32>(seam(u*.222,.071,texel*.222),seam(v*.222,.071,texel*.222))
        const fine=<f32>1-spread(texel,.052,.16)
        const fleck=noise(i32(Mathf.floor(a)),i32(Mathf.floor(c)))-.5
        r=mix(r,186,band*.41);g=mix(g,138,band*.41);b=mix(b,117,band*.41)
        rough+=-.043+.101*fleck*fine-.38*joint
      }else if(kind==72||kind==77){
        const long=kind==77
        const w:f32=long?.313:.6,h:f32=long?1.028:.9
        const a=u/w,c=v/h+(long&&(i32(Mathf.floor(a))&1)!=0?.5:0)
        const water=fast?f32(0):mineral(x,y,z,.418)
        const damp=max<f32>(.09,saturate(.62+water+(fast?f32(0):.611*mineral(x,y,z,2.15))))
        rough+=-.036+water*.142
        if(texel<.9){
          const foot=texel/max<f32>(.23,abs(vy*zCam/depth))
          const gap=max<f32>(seam(a,.013,texel/w),seam(c,long?.005:.011,foot/h))
          const rim=<f32>1-spread(min<f32>(edge(a),edge(c)),.015,.13)
          const cell=noise(i32(Mathf.floor(a)),i32(Mathf.floor(c)))
          rough+=-.25*gap+(1-spread(foot,.142,.437))*(.134*(cell-.5)-.198*damp*rim)
        }
        spec=4*damp
        if(season==3){r=mix(r,226,.27);g=mix(g,234,.27);b=mix(b,240,.27)}
      }else if(kind==70){
        // Expansion bays are about 4–5 metres across. Keep the broader
        // variation as the fine traces around the joints fall below one pixel.
        if(texel<1.49){
          const joint=max<f32>(seam(u,.005,texel*.229),seam(v,.005,texel*.229))
          const rim=<f32>1-spread(min<f32>(edge(u),edge(v)),.006,.038)
          const wet=mineral(x,y,z,.256)
          const panel=noise(i32(Mathf.floor(u)),i32(Mathf.floor(v)))
          rough+=-.019+(1-spread(texel,.381,1.49))*(.193*wet+.086*(panel-.5)+.089*rim)-.242*joint
          if(!fast&&texel<.544){
            const bloom=mineral(x,y,z,.927)+.62*mineral(x,y,z,2.36)+.225*rim
            rough+=.192*spread(bloom,.199,.521)*(1-spread(texel,.193,.544))
          }
        }
        if(season==3){r=mix(r,219,.47);g=mix(g,230,.47);b=mix(b,235,.47)}
      }else if(kind==42){
        const row=v*.962,col=u*.216+.5*f32(i32(Mathf.floor(row))&1)
        const joint=max<f32>(seam(col,.005,texel*.216),seam(row,.021,texel*.962))
        rough+=-.026+.123*(noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5)-.235*joint
        if(season==3){r=mix(r,219,.47);g=mix(g,230,.47);b=mix(b,235,.47)}
      }else if(kind==41){
        const du=(u-.39)*1.36,dv=v-.5
        const fan=Mathf.sqrt(du*du+dv*dv)
        const aa=min<f32>(.24,texel*.86+.006)
        rough-=.58*spread(fan,.424+aa,.424-aa)*(1-seam(v*13,.104,texel*21))
      }else if(kind==63||kind==73){
        const rib=kind==73,scale:f32=rib?2.5:2.106
        const t=u*scale
        let foot=texel*scale
        if(rib){
          const nx=f32(load<i8>(ptr+14))/127,nz=f32(load<i8>(ptr+15))/127
          const ny=Mathf.sqrt(max<f32>(0,1-nx*nx-nz*nz))
          const angle=abs(vx*nx+vy*ny+vz*nz)
          foot*=Mathf.sqrt(1+vz*vz/max<f32>(.0012,angle*angle))
        }
        const a:f32=1-spread(foot,.257,.96)
        const joint=seam(t,rib?.058:.024,foot),lip=seam(t+(rib?.092:.047),rib?.049:.028,foot)
        rough=.961+(noise0-.5)*.024+a*((noise(i32(Mathf.floor(t)),0)-.5)*.053+.11*lip-.319*joint)
        spec=11+a*(lip*13-joint*6)
        if(rib){
          const accent=seam(t/3,.031,foot/3),returnEdge=seam(t/3+.046,.028,foot/3)
          rough*=1+a*(.114*lip-.129*joint)-.326*accent+.347*returnEdge
          spec+=12*(1-abs(vy*zCam/depth))-4
        }
        if(season==3){r=mix(r,202,.37);g=mix(g,215,.37);b=mix(b,221,.37)}
      }else if(kind==31){
        const row=i32(Mathf.floor(v)),col=u+f32(row&1)*.5
        const strength=saturate(1.35-texel*5.63)
        const joint=edge(col)<.021||edge(v)<.031
        rough+=((noise(i32(Mathf.floor(col)),row)-.5)*.119+(joint?-.231:edge(v+.045)<.027?.072:0))*strength-.043
        spec=12+(joint?-11:edge(v+.045)<.027?9:0)*strength
        if(season==3){r=mix(r,202,.37);g=mix(g,215,.37);b=mix(b,221,.37)}
      }else if((kind==30||kind==66||kind==80)&&!fast&&texel<(kind==66?.022:.271)){
        const col:f32=kind==66?u*14.63:u,row:f32=kind==66?v*10.77:v
        const step:f32=kind==66?texel*12.47:texel
        const chip=softNoise(col*9.728,row*11.52)
        const pointed=kind==80
        let rx=col*2.075+softNoise(col*5,row*7)*.156
        let ry=row*2.861+(.7*chip+.3*noise0)*.156
        if(pointed){
          rx+=(chip-.5)*.098
          ry+=(softNoise(col*24.832,row*24.832)-.5)*.098
        }
        const ix=i32(Mathf.floor(rx)),iy=i32(Mathf.floor(ry))
        let d:f32=5,e:f32=5,tone:f32=.5,rust:f32=.5
        for(let j=iy-1;j<=iy+1;j++)for(let i=ix-1;i<=ix+1;i++){
          const tx=f32(i)+.076+noise(i,j)*.848-rx
          const ty=f32(j)+.076+noise(j+19,i-36)*.848-ry
          const dist=tx*tx+ty*ty
          if(dist<d){e=d;d=dist;tone=noise(i+817,j-34);rust=noise(j+31,i-13)}
          else if(dist<e)e=dist
        }
        const aa=Mathf.min(.24,step*2.6)
        const fade:f32=1-spread(step,.106,.271)
        const warmth:f32=fade*(rust-.5)
        if(pointed){
          // Raised lime fillet, dark bed, streaks and spalled arrises.
          const gap:f32=(Mathf.sqrt(e)-Mathf.sqrt(d))*.5,band:f32=Mathf.min(.114,.48*aa)
          const wash=softNoise(col*2.33,row*.46),flakes=softNoise(col*44.54,row*44.54)
          const stains=spread(wash+.29*(chip-.5),.52,.87)
          const lime:f32=(.917+.277*(wash-.5))*(1-spread(gap,.015-band,.041+band))*fade
          const bed:f32=1-spread(gap,.043-band,.109+band)
          const face:f32=1+fade*((tone-.5)*.514+.409*(chip-.5)-.431*bed)
          rough+=fade*((noise0-.5)*.15+.467*(flakes-.5)-.356*stains)+3.46*aggregate(x,y,z,texel,kind)
          r=mix(r*(face+.273*warmth),238,lime)
          g=mix(g*(face+.016*warmth+fade*(tone-.5)*.010),224,lime)
          b=mix(b*(face-.156*warmth+fade*(tone-.5)*.045),203,lime)
        }else{
          const joint:f32=1-spread(e-d,.035-aa,.078+aa)
          const bevel:f32=1-spread(e-d,.079-aa,.227+aa)
          const lime:f32=.591*joint*fade
          const face:f32=1+fade*((tone-.5)*.486+.14*(chip-.5)-.272*bevel)+(noise0-.5)*.087
          rough+=1.97*aggregate(x,y,z,texel,kind)
          r=mix(r*(face+.214*warmth),214,lime)
          g=mix(g*(face-.06*warmth),201,lime)
          b=mix(b*(face-.183*warmth+fade*(tone-.5)*.105),181,lime)
        }
      }else if(kind==9&&!fast){
        const a=x-.58*z+u*.671,h=y+.211*z
        const wash:f32=.55*softNoise(a*2.8,h*2.8)+.29*softNoise(a*9.2,h*9.2)+.16*softNoise(a*24.8,h*24.8)
        const drip=softNoise(a*4.35,h*.51)
        const age=spread(wash+.166*(drip-.431)+.164*(1-spread(v,.05,1.41)),.54,.819)
        rough+=.122*(wash-.46)-age*.155+.961*aggregate(x,y,z,texel,kind)
      }else if(kind==64&&!fast){
        // The paired UVs point to the foot of the same meridian on the dome.
        const age=mineral(x,y,z,2.167)+.72*mineral(x,y,z,7.47)
        const wash=mineral(u,v,y*.184,6.793)
        const line=mineral(u,v,y*.071,24.631)
        const rain=spread(wash+.723*line,.041,.382)*(1-spread(texel,.038,.162))
        const stain=spread(age+.26*wash,.105,.457)*(1-spread(texel,.127,.492))
        rough+=.027+aggregate(x,y,z,texel,kind)-.097*stain-.088*rain
        g*=1-.019*stain
        b*=1-.04*stain
      }else if((kind==53||kind==81||kind==82)&&!fast){
        const t=x-.712*z
        const wash=softNoise(t*1.313,y*1.075)*.66+softNoise(t*6.067,y*6.067)*.34
        const thin=softNoise(x*7.3+z*11.7,y*.87)
        const drip:f32=.48*thin+.52*softNoise(t*3.251,y*.461)
        const streak=spread(drip,.392,.774)*spread(v,.526,.993)
        const damp=spread(wash+.112*(thin-.3)+.151*(1-spread(v,.05,.29)),.57,.838)
        rough+=.02+aggregate(x,y,z,texel,kind)+.153*(wash-.483)-.137*damp-.189*streak
        if(kind==82&&texel<.36){
          const wet:f32=.53*thin+.47*softNoise(t*21.7,y*.6912)
          const trace=spread(v+.47*(wet-.57)+.33*(wash-.53),.661,.989)
          const vein=Mathf.abs(softNoise(t*3.482,y*3.482)+softNoise(t*13.824,y*13.824)*.33-.624)
          const seam:f32=1-spread(vein,0,.008+texel*.61)
          const soot:f32=trace*(.078+.214*spread(wet,.27,.71))
          const plaster=mineral(x,y,z,27.39)+.794*mineral(x,y,z,13.572)
          const grain:f32=(1-spread(texel,.032,.139))*.137*plaster
          rough+=grain-.015+.078*streak-(1-spread(texel,.074,.36))*(soot+.136*damp+.236*seam+.204*(.53-wash))
        }
        if(kind==81&&texel<.36){
          const gap=Mathf.abs(u-Mathf.floor(u+.5))
          const edge:f32=1-spread(gap,0,.081+.13*v*v)
          const stain=spread(v+.48*(thin-.5)+.53*(wash-.5),.188,.916)
          const streaks:f32=(1-spread(texel,.074,.36))*edge*(.52+.43*drip)*(.47+.84*stain)
          rough-=.61*streaks
          g*=1-.02*streaks
          b*=1+.06*streaks
        }
        if(texel<.36&&wash>.476) {
          const vein=Mathf.abs(softNoise(t*3.482,y*3.482)+softNoise(t*13.824,y*13.824)*.33-.624)
          const crack:f32=(1-spread(vein,0,.017+texel*1.1))*spread(wash,.476,.63)
          rough-=(1-spread(texel,.074,.36))*.083*crack
        }
      }else if((kind==55||kind==76)&&!fast){
        const stain:f32=.62*softNoise(u*3.243,v*.887)+.38*softNoise(u*9.63,v*4.27)
        rough+=.017+aggregate(x,y,z,texel,kind)*1.04-.118*spread(stain,.511,.842)
        if(texel<.18){
          const row=v*2.758,col=u*1.064+f32(i32(Mathf.floor(row))&1)*.5
          const scored=kind==76
          const cut=max<f32>(seam(col,scored?.0068:.005,texel*1.064),seam(row,scored?.023:.014,texel*2.758))
          const rim=max<f32>(seam(col+(scored?.012:.009),.004,texel*1.064),seam(row+(scored?.035:.026),.011,texel*2.758))
          const tone=noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5
          rough+=(.075*tone+(scored?.071:.052)*rim-(scored?.356:.227)*cut)*(1-spread(texel,.06,.18))
          if(texel<.025)rough+=.152*(softNoise(u*97.28,v*97.28)-.5)*(1-spread(texel,.004,.025))
        }
      }else if((kind==28||kind==29)&&!fast){
        const runoff=softNoise(x*1.707+z*1.11,y*.46)*.61+softNoise(z*3.711-x*2.17,y*.751)*.39
        rough+=aggregate(x,y,z,texel,kind)-.076*spread(runoff,.529,.921)+.011
        if(kind==28&&texel<.3){
          const row=v*1.73,col=u*.845+f32(i32(Mathf.floor(row))&1)*.5
          const strength=saturate(1.22-texel*4.3)
          rough+=(noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5)*.072*strength
          const seam0=max<f32>(seam(row,.016,texel*1.73),seam(col,.009,texel*.845))
          const lip=max<f32>(seam(row+.031,.013,texel*1.73),seam(col+.019,.008,texel*.845))
          rough+=(.045*lip-.131*seam0)*strength
        }
      }else if((kind==16||kind==44||kind==52||kind==69)&&!fast&&texel<.09) {
        const bond=kind!=16,repointed=kind==69,lime=kind==52||repointed,scale:f32=bond?2.661:3.854
        const freq:f32=lime?14.08:bond?16.06:12.82
        const row=(bond?v:y)*freq,col=u*scale+f32(i32(Mathf.floor(row))&1)*.5
        const dx=texel*scale,dy=texel*freq
        let vertical=seam(col,bond?.011:.016,dx)
        if(bond)vertical=max<f32>(vertical,seam(col+.33333,.011,dx))
        const mortar=max<f32>(vertical,seam(row,.058,dy))
        const tone=noise(i32(Mathf.floor(row)),i32(Mathf.floor(col))*2+(bond&&fract(col)>.66667?1:0))
        const fade=<f32>1-spread(max<f32>(dx*2,dy),.37,1.13)
        const age=bond?softNoise(u*4.9,y*2.061):f32(.5)
        const edgeTone:f32=lime?.452:bond?mix(-.274,.235,spread(age,.34,.663)):.114
        rough+=fade*((lime?.364:.163)*(tone-.5)+edgeTone*mortar+.073*seam(row+.091,.042,dy))
        if(lime){
          r*=.934+.248*(age-.5);g*=.94+.157*(age-.5);b*=.943+.064*(age-.5)
        }
        if(repointed){
          const fleck=softNoise(u*91.392,y*91.392)-.5
          const wet=spread(age+.38*fleck,.44,.71)
          const wash=max<f32>(mortar,.72*seam(row+.011,.097,dy))
          const chalk=fade*min<f32>(1,(.27+.69*wet)*wash+.52*mortar)
          const body=rough*mix(1,.849+.241*(tone-.5)+.152*fleck,fade)
          r=mix(r*body,237+54*fleck,chalk)
          g=mix(g*body,225+54*fleck,chalk)
          b=mix(b*body,207+54*fleck,chalk)
          rough=1
        }
      }else if(kind==85){
        if(!fast&&texel<.23){
          const fade:f32=1-spread(texel,.046,.23)
          const bend:f32=.447*(1-spread(u,-1.45,-.439))*spread(v,.59,1.61)
          const s:f32=u-bend+.064*v+.137*mineral(x,y,z,2.28)+.031*mineral(x,y,z,11.3)
          const dark:f32=1-spread(Mathf.abs(s+.364),.062,.229),chalk:f32=1-spread(Mathf.abs(s+.555),.008,.092)
          const q:f32=v*.193,ripple=mineral(s,q,0,14.87),grit=mineral(x,y,z,48.6)
          const pale=spread(ripple+.51*grit+.143*chalk+.177*bend,.069,.393)
          const close:f32=1-spread(texel,.009,.055),streak=mineral(s,q,0,62.6)
          const body:f32=1+fade*(.65*mineral(s,q,0,3.55)-.42*dark+.29*chalk+.541*ripple+close*(.58*grit+.72*streak))
          const trace:f32=fade*pale*(.269+.367*close)
          r=mix(r*body,227,trace);g=mix(g*body,219,trace);b=mix(b*body,201,trace)
        }
      }else if(kind==84){
        if(texel<.49){
          const col=x/.1125,row=z/.1125
          const joint=max<f32>(seam(col,.026,texel/.1125),seam(row,.026,texel/.1125))
          const fade:f32=1-spread(texel,.033,.146)
          const variation=noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5
          rough+=.024-.108*spread(mineral(x,y,z,.84),-.1,.4)+fade*(.109*variation-.367*joint)
        }
      }else if(kind==1||kind==4||kind==8){
        if(!fast&&texel<.28&&kind!=8){
          const row=kind==4?z*1.24:v*1.42
          const col=kind==4?x*.78:u*.75+f32(i32(Mathf.floor(row))&1)*.5
          const gap=max<f32>(seam(row,.017,texel*1.42),seam(col,.009,texel*.772))
          const tone=noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5
          rough+=((kind==1?.072:.042)*tone-.134*gap)*(1-spread(texel,.106,.28))
          if(kind==1)rough+=aggregate(x,y,z,texel,kind)
        }
        if(kind!=1&&season==0&&abs(y-23.12)<.1&&z>63&&z<107&&x>-117&&x<266&&texel<.12) {
          const p=sampleColor(leafMap,256+i32(fract(x*.153)*256),256+i32(fract(z*.153)*256),512)
          const wash=f32(p>>24)*.00368,h=channelG(p)
          r=mix(r,255,wash);g=mix(g,173+.23*h,wash);b=mix(b,192+.21*h,wash)
        }
      }else if(kind==22){
        const ripple=noise(i32(x*1.7+time*.3),i32(z*4.9))-.5
        const fr=spread(-vy,.81,.01)
        if(reflection&&abs(y-mat(cfg,63))<.2){
          const s=f32(mirrorSize)
          const col=min<i32>(mirrorSize-1,max<i32>(0,i32(s*(tx+1)*.5+ripple*2)))
          const row=min<i32>(mirrorSize-1,max<i32>(0,i32(s*(ty+1)*.5+ripple*5)))
          const sample=sampleColor(reflection,col,row,mirrorSize)
          const strength:f32=.24+fr*.412
          r=mix(r,channelR(sample)*.9,strength)
          g=mix(g,channelG(sample),strength)
          b=mix(b,channelB(sample)*1.06,strength)
        }
        spec=ripple*16+fr*7
        diff=.59
      }else if(kind==6&&atPier&&inverse==water){
        const a=x*.84+z*.54,c=z*.84-x*.54
        const wave=softNoise(a*.24+time*.14,c*1.48)-.5
        const ripple=fast?wave:softNoise(a*1.36-time*.27,c*7.21)-.5
        const slope=wave*.58+ripple*(1-.58*spread(depth,38,200))
        const fr=saturate(1+vy*zCam/depth)
        const strength:f32=.255+.45*fr*fr
        let image=lakeSky
        if(reflection) {
          const s=f32(mirrorSize)
          const col=min<i32>(mirrorSize-1,max<i32>(0,i32(s*((tx+1)*.5+wave*.012))))
          const row=min<i32>(mirrorSize-1,max<i32>(0,i32(s*((ty+1)*.5+slope*.033))))
          image=sampleColor(reflection,col,row,mirrorSize)
        }
        r=mix(61,channelR(image)*.86,strength)
        g=mix(142,channelG(image)*.98,strength)
        b=mix(154,channelB(image)*1.05,strength)
        spec=slope*29+spread(slope,.54,.749)*65
        diff=.28+.33*shadePoint(x,y,z,.65)
        if(dawn){
          const scale:f32=1/Mathf.sqrt(vx*vx+vz*vz+.000001)
          const across=abs(vx*sunZ-vz*sunX)*scale
          const glitter=spread(across,.037-vy*zCam/depth*.28,0)*spread((vx*sunX+vz*sunZ)*scale,.62,.92)
          const trail=glitter*(.43+spread(slope,-.16,.48)*1.73)
          r=mix(r,237,.52*fr*fr)+trail*255
          g=mix(g,163,.52*fr*fr)+trail*197
          b=mix(b,142,.52*fr*fr)+trail*94
        }
      }else if(kind==6){
        const ripple=noise(i32(x*.55+time*.4),i32(z*3.6))-.5
        const fr=spread(-vy,.55,0)
        spec=fr*29+ripple*22
        diff=.62
      }else if(kind==46||kind==47){
        diff=.533+.202*direct
        spec=15
      }else if(kind==12){
        rough+=.19*(noise(i32(x*28-z*23),i32(y*.91))-.5)
        if(g>141&&g<206&&texel<.161) {
          const bark=mineral(x,y*.69,z,5.19)
          rough+=(1-spread(texel,.035,.161))*(.171*spread(bark,.024,.094)-.219*(1-spread(bark,-.111,-.087)))
        }
      }else if(kind==11){
        if(edge(u)<.14)rough*=.7
      }else if((kind>=13&&kind<=15)||kind==68){
        if(kind==68&&season!=1){
          const leaf:f32=.46+.61*r/255
          r=74*leaf;g=101*leaf;b=42*leaf
        }
        const l:f32=(r*.22+g*.64+b*.14)/255
        if(season==1&&kind!=68) {
          if(kind==14){
            r=94*l;g=163*l;b=78*l
          } else r*=.85
        }
        if(season==2&&kind!=15) {
          const h=spread(l,.29,.65)
          r=mix(171,254,h)*(.49+l*.78);g=mix(61,188,h)*(.49+l*.78);b=mix(27,73,h)
        }
        if(season==3) {
          const snow=spread(l,.16,.56)
          r=mix(82,249,snow);g=mix(113,248,snow);b=mix(117,231,snow)
        }
        if(!fast){
          const leaves=noise(i32(x*9+y),i32(z*10-y*9))
          rough+=.183*(leaves-.43)+(noise0>.79?.092:0)
        }
        diff=direct*(.43+.57*lit)
      }
      if(kind==45)diff=.095+.89*diff
      const fog=max<f32>(0,(depth-fogStart)*density)
      const alpha:f32=kind==26?mix(dawn?.6:.41,.07,spread(depth,910,1940)):1/(1+fog*(.25+1.17*fog+.44*fog*fog))
      const k=rough*alpha
      r=r*k*(.648-.135*dusk+diff*(.535+.18*dusk))+spec*alpha+(1-alpha)*mistR
      g=g*k*(.694-.211*dusk+diff*(.432-.085*dusk))+spec*alpha+(1-alpha)*mistG
      b=b*k*(.733-.197*dusk+diff*(.304-.181*dusk))+spec*alpha+(1-alpha)*mistB
      if(glass>0&&depth<34&&canopy&&!mirror&&load<u16>(ptr+14)){
        const tone=treeReflection(ptr,x,y,z,vx,vy,vz,season)
        const sky=spread(vy*zCam/depth,-.037,.38)
        const f=glass*(1-spread(depth,15,34))*(1-.84*dusk)
        const open=sky*f*.263
        r=mix(r,202-19*sky,open)
        g=mix(g,225-9*sky,open)
        b=mix(b,242,open)
        if(tone!=0){
          const leaves=tone>0
          const weight=f*min<f32>(1,abs(tone)*1.41)*(.495+.186*sky)
          r=mix(r,leaves?(season==2?111:51):32,weight)
          g=mix(g,leaves?77:36,weight)
          b=mix(b,leaves?55:37,weight)
        }
      }
      if(occlude&&i>0&&j>0&&i<width-1&&j<height-1&&kind!=6&&kind!=22){
        const leaf=(kind>=12&&kind<=15)||kind==68
        const ao:f32=1-contactAt(ptr)*alpha*(leaf?.186:.731-.293*diff)
        r*=ao;g*=ao;b*=ao
      }
      store<u32>(dst,rgba(r,g,b))
    }
  }
}
