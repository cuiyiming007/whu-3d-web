// AssemblyScript fallback for devices with no accelerated WebGL2. The same
// indexed meshes and camera matrices feed both renderers. No browser APIs here.
export function reserve(bytes: i32): usize { return heap.alloc(bytes) }
let width: i32, height: i32
let projection: usize, light: usize, gBuffer: usize, zMap: usize, ground: usize
let size: i32, sunX: f32, sunY: f32, sunZ: f32
let depthOnly: bool, fast: bool, near: f32, bias: f32
let clip: usize = 0
let leafMap:usize=0, labelMap:usize=0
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
  if(!clip) clip=heap.alloc(8*40)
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

function labelPixel(table:usize,kind:i32,u:f32,v:f32):u32 {
  const sig=table+(kind-32)*12
  const sw=load<i32>(sig+4),sh=load<i32>(sig+8)
  return sampleColor(load<usize>(sig),min<i32>(sw-1,max<i32>(0,i32(u*f32(sw)))),min<i32>(sh-1,max<i32>(0,i32((<f32>1-v)*f32(sh)))),sw)
}

function raster(a:usize,b:usize,c:usize,skin:i32):void {
  if(mirror&&skin==22)return
  const sprig=skin>=18&&skin<=20
  if(depthOnly&&sprig)return
  const ax=mat(a,0),ay=mat(a,1),bx=mat(b,0),by=mat(b,1),cx=mat(c,0),cy=mat(c,1)
  const x0=max<i32>(0,i32(min<f32>(min<f32>(ax,bx),cx)+.5))
  const y0=max<i32>(0,i32(min<f32>(min<f32>(ay,by),cy)+.5))
  const x1=min<i32>(width,i32(max<f32>(max<f32>(ax,bx),cx)+.5))
  const y1=min<i32>(height,i32(max<f32>(max<f32>(ay,by),cy)+.5))
  if(x0>=x1||y0>=y1)return
  const xB=bx-ax,xC=cx-ax,yB=by-ay,yC=cy-ay
  const det=xB*yC-xC*yB
  if(abs(det)<(fast?<f32>.32:<f32>.018))return
  const inv:f32=1/det
  const ux=yC*inv,uy=-xC*inv,vx=-yB*inv,vy=xB*inv
  const xS=f32(x0)+.5-ax,yS=f32(y0)+.5-ay
  const u0=ux*xS+uy*yS,v0=vx*xS+vy*yS
  const za=mat(a,2),zb=mat(b,2),zc=mat(c,2)
  const texture=skin==2||skin==3||skin==7||skin==11||skin==21||skin==23||skin==24||skin==25||skin>=32
  for(let y=y0;y<y1;y++){
    const horizon:f32=mirror?clipStart+clipStep*f32(y):<f32>1e9
    if(horizon<=0)continue
    let u=u0+uy*f32(y-y0),v=v0+vy*f32(y-y0)
    let dst=depthOnly?zMap+4*(y*width+x0):gBuffer+24*(y*width+x0)
    for(let x=x0;x<x1;x++){
      if(u>=-.000015 && v>=-.000015 && u+v<=1.000015){
        const w:f32=1-u-v
        const depth=za*w+zb*u+zc*v
        if(depth>load<f32>(dst)&&depth<horizon){
          let leaf:u32=0
          if(sprig){
            const i:f32=512/depth
            const s=i32((mat(a,7)*w+mat(b,7)*u+mat(c,7)*v)*i)
            const t=i32((mat(a,8)*w+mat(b,8)*u+mat(c,8)*v)*i)
            leaf=sampleColor(leafMap,s&511,t&511,512)
            if((leaf>>24)<120){
              u+=ux
              v+=vx
              dst+=24
              continue
            }
          }
          if(skin>=32&&!depthOnly) {
            const s=(mat(a,7)*w+mat(b,7)*u+mat(c,7)*v)/depth
            const t=(mat(a,8)*w+mat(b,8)*u+mat(c,8)*v)/depth
            if((labelPixel(labelMap,skin,s,t)>>24)<92) {
              u+=ux
              v+=vx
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
            store<u32>(dst+4,rgba(r,g,b0))
            store<f32>(dst+8,mat(a,6)*w+mat(b,6)*u+mat(c,6)*v)
            store<i32>(dst+12,sprig?skin-5:skin)
            if(texture){
              const i:f32=1/depth
              store<f32>(dst+16,(mat(a,7)*w+mat(b,7)*u+mat(c,7)*v)*i)
              store<f32>(dst+20,(mat(a,8)*w+mat(b,8)*u+mat(c,8)*v)*i)
            }
          }
        }
      }
      u+=ux
      v+=vx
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

function triangles(projected:usize,verts:usize,indices:usize,count:i32):void {
  for(let i=0;i<count;i+=3) {
    const q=indices+i*4,idx=load<u32>(q)
    const a=projected+40*idx,b=projected+40*load<u32>(q+4),c=projected+40*load<u32>(q+8)
    const skin=i32(load<f32>(verts+48*idx+36))
    if(!depthOnly){
      const da=mat(a,9),db=mat(b,9),dc=mat(c,9)
      if(da<near||db<near||dc<near){
        if(da<near&&db<near&&dc<near)continue
        const end=cutEdge(c,a,cutEdge(b,c,cutEdge(a,b,clip)))
        raster(clip,clip+40,clip+80,skin)
        if(end>clip+120)raster(clip,clip+80,clip+120,skin)
        continue
      }
    }
    raster(a,b,c,skin)
  }
}

export function mesh(v:usize,n:i32,idx:usize,count:i32,buf:usize,models:usize,colors:usize,instances:i32):void {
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
    for(let i=0;i<n;i++){
      const a=v+i*48,b=buf+i*40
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
      const nx=mat(a,3),ny=mat(a,4),nz=mat(a,5)
      const kind=mat(a,9)
      const tinted=colors>0&&kind!=12
      let L=(nx*facingX-nz*facingZ)*sunX+ny*sunY+(nx*facingZ+nz*facingX)*sunZ
      if((kind>=13&&kind<=15)||(kind>=18&&kind<=20))L=.175+.825*L
      const ao:f32=1+offset*(ny-.6)*.35
      store<f32>(b+12,mat(a,6)*(tinted?sr:1)*ao)
      store<f32>(b+16,mat(a,7)*(tinted?sg:1)*ao)
      store<f32>(b+20,mat(a,8)*(tinted?sb:1)*ao)
      store<f32>(b+24,L)
      store<f32>(b+28,mat(a,10)*inv)
      store<f32>(b+32,mat(a,11)*inv)
    }
    triangles(buf,v,idx,count)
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
@inline function sampleColor(buf:usize,x:i32,y:i32,n:i32):u32 {return load<u32>(buf+4*(x+y*n))}
@inline function channelR(c:u32):f32{return f32(c&255)}
@inline function channelG(c:u32):f32{return f32((c>>8)&255)}
@inline function channelB(c:u32):f32{return f32((c>>16)&255)}

// Deferred shading evaluates textures only once for the nearest visible surface.
export function composite(cfg:usize,output:usize,signs:usize):void {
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
      const u=mat(ptr,4),v=mat(ptr,5),kind=inverse==water?6:load<i32>(ptr+12)
      const color=inverse==water?<u32>0xffb6b672:load<u32>(ptr+4)
      let r=channelR(color),g=channelG(color),b=channelB(color)
      const direct=max<f32>(0,mat(ptr,2))
      const lit=direct>0?shadePoint(x,y,z,direct):<f32>0
      let diff=lit*direct
      let rough:f32=1,spec:f32=0
      const noise0=fast?<f32>.5:noise(i32(Mathf.floor(x*6+y*2.5)),i32(Mathf.floor(z*7+y*5)))
      if (!fast)rough+=(noise0-.5)*.052
      if(kind==5){
        if(x>=-940&&x<1108&&z>=-640&&z<1408){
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
      }else if(kind==2){
        const a=saturate(1-texel*2.56)
        rough+=a*(.106-.39*edge(u*3.24)-(edge(v*2.4)<.046?.105:0))
        spec=13*direct+7
        if(season==3){r=mix(r,214,.66);g=mix(g,231,.66);b=mix(b,231,.66)}
      }else if(kind==3){
        const frame=min<f32>(edge(u),edge(v))<.042
        rough=frame?.62:.91
        spec=frame?0:17+26*fract(v)
        r+=dusk*136;g+=dusk*57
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
      }else if(kind==24){
        const frame=texel<.21&&min<f32>(edge(u),edge(v))<.016
        const canopy=fast?<f32>.5:softNoise((x+z)*.125,y*.133)
        const sky=spread(fract(v)+canopy*.44,.64,1.04)
        rough=frame?.54:.85+.24*canopy
        r+=sky*12+dusk*80;g+=sky*19+canopy*14+dusk*34;b+=sky*33
        spec=frame?0:15+15*fract(v)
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
      }else if(kind==21){
        const col=u*.78+v*.41,row=v*1.06
        rough+=(noise(i32(Mathf.floor(col)),i32(Mathf.floor(row)))-.5)*.138
        if(!fast&&texel<.24&&min<f32>(edge(col),edge(row))<.016)rough-=.113
        spec=20+direct*13
      }else if(kind==7){
        const a=max<f32>(abs(fract(u)-.5),abs(fract(v)-.5))
        const t=mix(.26,spread(a,.31,.22)*.89,saturate(1.45-texel*.31))
        r=mix(r,70,t);g=mix(g,91,t);b=mix(b,100,t)
      }else if(kind==16&&!fast&&texel<.066) {
        const row=y*7.36,col=(x+z)*2.94+f32(i32(Mathf.floor(row))&1)*.5
        const strength:f32=1-texel*15
        rough+=(noise(i32(Mathf.floor(row)),i32(Mathf.floor(col)))-.5)*.085*strength
        if(edge(row)<.055||edge(col)<.023)rough-=.12*strength
      }else if(kind==1||kind==4||kind==8){
        if(kind!=8&&texel<.14&&!fast){
          const row=kind==4?z*1.24:y*1.42
          const col=kind==4?x*.78:(x+z)*.75+f32(i32(Mathf.floor(row))&1)*.5
          if(min<f32>(edge(row),edge(col))<.019)rough-=(kind==1?.16:.09)*(1-texel*7)
        }
        if(kind!=1&&season==0&&abs(y-23.12)<.1&&z>63&&z<107&&x>-117&&x<266&&texel<.12) {
          const p=sampleColor(leafMap,256+i32(fract(x*.153)*256),256+i32(fract(z*.153)*256),512)
          const wash=f32(p>>24)*.00368,h=channelG(p)
          r=mix(r,255,wash);g=mix(g,173+.23*h,wash);b=mix(b,192+.21*h,wash)
        }
      }else if(kind==22){
        const ripple=noise(i32(x*1.7+time*.3),i32(z*4.9))-.5
        const fr=spread(-vy,.81,.01)
        if(reflection&&!atPier){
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
      }else if(kind==12){
        rough+=.19*(noise(i32(x*28-z*23),i32(y*.91))-.5)
      }else if(kind==11){
        if(edge(u)<.14)rough*=.7
      }else if(kind>=13&&kind<=15){
        const l:f32=(r*.22+g*.64+b*.14)/255
        if(season==1) {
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
      }else if(kind>=32){
        const t=labelPixel(signs,kind,u,v)
        r=channelR(t);g=channelG(t);b=channelB(t)
      }
      const fog=max<f32>(0,(depth-fogStart)*density)
      const alpha:f32=kind==26?mix(dawn?.6:.41,.07,spread(depth,910,1940)):1/(1+fog*(.25+1.17*fog+.44*fog*fog))
      const k=rough*alpha
      r=r*k*(.648-.135*dusk+diff*(.535+.18*dusk))+spec*alpha+(1-alpha)*mistR
      g=g*k*(.694-.211*dusk+diff*(.432-.085*dusk))+spec*alpha+(1-alpha)*mistG
      b=b*k*(.733-.197*dusk+diff*(.304-.181*dusk))+spec*alpha+(1-alpha)*mistB
      store<u32>(dst,rgba(r,g,b))
    }
  }
}
