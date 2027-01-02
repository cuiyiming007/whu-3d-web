import * as T from 'three'

interface RasterModule {
  memory: WebAssembly.Memory
  labelBase(): number
  reserve(bytes: number): number
  workspace(bytes: number): number
  begin(cfg:number,buffer:number,depth:number,plan:number,shadow:boolean):void
  mesh(p:number,n:number,idx:number,count:number,tmp:number,matrices:number,colors:number,instances:number,bounds:number,batch:number):void
  composite(cfg:number,out:number):void
}

// Most primitives in a building occupy consecutive index ranges. Bound
// short runs in object space, keeping the original index and draw order.
// Only the renderer's immutable geometry uses this cache.
const batch=256*3
const blockBytes=(count:number)=>32*Math.ceil(count/batch)
function boundsFor(g:T.BufferGeometry) {
  const p=g.attributes.position.array,idx=g.index!.array
  const table=new Float32Array(blockBytes(idx.length)/4)
  let work=0
  for(let start=0,j=0;start<idx.length;start+=batch,j+=8){
    const end=Math.min(idx.length,start+batch)
    let a=idx[start],b=a
    for(let i=start+1;i<end;i++){
      a=Math.min(a,idx[i]);b=Math.max(b,idx[i])
    }
    // A highly shared vertex (a fan centre, for example) could make each
    // batch revisit the entire mesh. Keep the original path in that case.
    work+=b-a+1
    if(work>g.attributes.position.count*1.28)return null
    let x=p[a*3],y=p[a*3+1],z=p[a*3+2],u=x,v=y,w=z
    for(let k=a*3+3;k<=b*3;k+=3){
      x=Math.min(p[k],x);u=Math.max(p[k],u)
      y=Math.min(p[k+1],y);v=Math.max(p[k+1],v)
      z=Math.min(p[k+2],z);w=Math.max(p[k+2],w)
    }
    table[j]=x;table[j+1]=y;table[j+2]=z;table[j+3]=a
    table[j+4]=u;table[j+5]=v;table[j+6]=w;table[j+7]=b+1
  }
  return table
}

function plaque(mesh:T.Mesh) {
  return (mesh.material as T.MeshBasicMaterial).map!.image as HTMLCanvasElement
}

export function hardwareAvailable() {
  const probe=document.createElement('canvas')
  const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true})
  if(!gl)return false
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const name=ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return !/swiftshader|llvmpipe|software|softpipe/i.test(name)
}

/** Low-overhead Canvas2D presentation of the same scene on GPU-less browsers.
 * Geometry stays in Three.js. Stream its typed arrays into shared work space. */
export class SoftwareRenderer {
  private mod:RasterModule
  private ctx:CanvasRenderingContext2D
  private cfg:number
  private ground:number
  private leaves:number
  private motifs:number
  private canopy=0
  private crowns=0
  private shadow:number
  private gbuffer=0
  private target=0
  private models=0
  private colors=0
  private temp=0
  private indices=0
  private vertices=0
  private bounds=0
  private groups=new WeakMap<T.BufferGeometry,Float32Array|null>()
  private active:T.Mesh[]=[]
  private painted:T.Mesh[]=[]
  private start=0
  private frustum=new T.Frustum()
  private matrix=new T.Matrix4()
  private projection=new T.Matrix4()
  private labels:number
  private reflection=0
  private mirrorSize=368
  private depthSize=1536
  private w=1
  private h=1
  readonly info={render:{calls:0,triangles:0}}
  constructor(private canvas:HTMLCanvasElement,code:ArrayBuffer,plan:HTMLCanvasElement,signs:T.Mesh[],leaves:HTMLCanvasElement,motifs:HTMLCanvasElement,
      grid?:Float32Array,crowns?:HTMLCanvasElement) {
    const wasm=new WebAssembly.Module(code)
    this.mod=new WebAssembly.Instance(wasm,{env:{abort:()=>{throw new Error('空间不足，无法绘制校园')}}}).exports as unknown as RasterModule
    this.ctx=canvas.getContext('2d',{alpha:false})!
    this.cfg=this.mod.reserve(68*4)
    this.shadow=this.mod.reserve(this.depthSize**2*4)
    this.ground=this.upload(plan)
    this.leaves=this.upload(leaves)
    this.motifs=this.upload(motifs)
    if(grid&&crowns){
      this.canopy=this.mod.reserve(grid.byteLength)
      new Float32Array(this.mod.memory.buffer,this.canopy,grid.length).set(grid)
      this.crowns=this.upload(crowns)
    }
    this.labels=this.mod.reserve(signs.length*12)
    const labelBase=this.mod.labelBase()
    this.reflection=this.mod.reserve(4*this.mirrorSize**2)
    signs.forEach((sign,i)=>{
      // Plaques are ordinary Three.js planes. Match the campus vertex layout.
      const g=sign.geometry,{normal,uv}=g.attributes
      const surface=new T.BufferAttribute(new Float32Array(3*uv.count),3)
      sign.userData.sign=i+labelBase
      for(let j=0;j<uv.count;j++)surface.setXYZ(j,uv.getX(j),uv.getY(j),i+labelBase)
      g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(normal.array,v=>Math.round(v*127)),3,true))
      g.setAttribute('tint',new T.BufferAttribute(new Uint8Array(3*uv.count).fill(255),3,true))
      g.setAttribute('surface',surface)
    })
  }
  private upload(canvas:HTMLCanvasElement,p=this.mod.reserve(canvas.width*canvas.height*4)) {
    const {width:w,height:h}=canvas
    const ctx=canvas.getContext('2d')!
    const pixels=ctx.getImageData(0,0,w,h).data
    new Uint8Array(this.mod.memory.buffer,p,pixels.length).set(pixels)
    return p
  }
  resize(w:number,h:number) {
    this.w=w
    this.h=h
  }
  /** Keep one mesh in Wasm at a time. The transient area is sized for the
   * largest visible block, regardless of how many districts have been visited. */
  private collect(scene:T.Scene,pixels:number) {
    this.active.length=0
    let count=0,n=0,instances=1,bytes=0
    const signs:T.Mesh[]=[]
    for(const mesh of scene.children) {
      if(!(mesh instanceof T.Mesh)||!mesh.visible||mesh.renderOrder===-10)continue
      if(mesh.userData.sign)mesh.updateMatrixWorld()
      if(mesh.frustumCulled&&!this.frustum.intersectsObject(mesh))continue
      this.active.push(mesh)
      n=Math.max(n,mesh.geometry.attributes.position.count)
      count=Math.max(count,mesh.geometry.index!.count)
      if(mesh instanceof T.InstancedMesh)instances=Math.max(instances,mesh.count)
      if(mesh.userData.sign) {
        const {width,height}=plaque(mesh)
        bytes+=4*width*height
        signs.push(mesh)
      }
    }
    const mod=this.mod
    const start=mod.workspace(bytes+28*pixels+76*instances+70*n+4*count+blockBytes(count))
    if(this.start!==start||signs.length!==this.painted.length||signs.some((s,i)=>s!==this.painted[i])) {
      let p=start
      for(const mesh of signs){
        const texture=plaque(mesh)
        this.upload(texture,p)
        const i=mesh.userData.sign-mod.labelBase()
        new Uint32Array(mod.memory.buffer,this.labels+i*12,3).set([p,texture.width,texture.height])
        p+=texture.width*texture.height*4
      }
      this.start=start
      this.painted=signs
    }
    this.gbuffer=start+bytes
    this.target=this.gbuffer+24*pixels
    this.models=this.target+4*pixels
    this.colors=this.models+64*instances
    this.temp=this.colors+12*instances
    this.bounds=this.temp+40*n
    this.indices=this.bounds+blockBytes(count)
    this.vertices=this.indices+4*count
  }
  private draw(mesh:T.Mesh,depthOnly:boolean,moving:boolean) {
    const attr=mesh.geometry.attributes,idx=mesh.geometry.index!
    const {vertices,indices}=this
    const count=idx.count,n=attr.position.count,buffer=this.mod.memory.buffer
    new Uint32Array(buffer,indices,count).set(idx.array)
    new Float32Array(buffer,vertices,3*n).set(attr.position.array)
    new Float32Array(buffer,vertices+12*n,3*n).set(attr.surface.array)
    if(!depthOnly){
      new Int8Array(buffer,vertices+24*n,3*n).set(attr.normal.array)
      new Uint8Array(buffer,vertices+27*n,3*n).set(attr.tint.array)
    }
    const inst=mesh instanceof T.InstancedMesh
    const num=inst?mesh.count:1
    const matrix=new Float32Array(this.mod.memory.buffer,this.models,16*num)
    if(inst) {
      matrix.set(mesh.instanceMatrix.array.subarray(0,num*16))
      new Float32Array(this.mod.memory.buffer,this.colors,3*num).set(mesh.instanceColor!.array.subarray(0,num*3))
    } else matrix.set(mesh.matrixWorld.elements)
    // During motion most runs cover very few pixels. Full resolution,
    // mirror and shadow passes go straight through the original path.
    let table=0
    if(moving&&!depthOnly&&count>=(inst?18:batch)&&!mesh.userData.sign) {
      const g=mesh.geometry
      let bounds=this.groups.get(g)
      if(bounds===undefined){
        bounds=boundsFor(g)
        this.groups.set(g,bounds)
      }
      if(bounds) {
        table=this.bounds
        new Float32Array(buffer,table,bounds.length).set(bounds)
      }
    }
    this.mod.mesh(vertices,n,indices,count,this.temp,this.models,inst?this.colors:0,num,table,batch)
    this.info.render.calls++
    this.info.render.triangles+=count/3*num
  }
  render(scene:T.Scene,view:T.PerspectiveCamera,light:T.OrthographicCamera,mat:T.ShaderMaterial,shadowPass:boolean,moving:boolean) {
    const {mod,ctx,canvas}=this
    const scale=moving?Math.min(1,Math.sqrt(this.motionBudget/(this.w*this.h))):1
    const started=performance.now()
    const u=mat.uniforms
    const mirror=!shadowPass&&u.uMirrorPass.value
    const w=mirror?this.mirrorSize:Math.round(this.w*scale)
    const h=mirror?this.mirrorSize:Math.round(this.h*scale)
    this.matrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    this.projection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(shadowPass?this.matrix:this.projection)
    this.collect(scene,shadowPass?0:w*h)
    const tangent=Math.tan(view.fov*Math.PI/360)
    const right=new T.Vector3().setFromMatrixColumn(view.matrixWorld,0).multiplyScalar(tangent*view.aspect)
    const up=new T.Vector3().setFromMatrixColumn(view.matrixWorld,1).multiplyScalar(tangent)
    const dir=view.getWorldDirection(new T.Vector3())
    // The centre ray moves with the viewing window on a shifted lens.
    dir.addScaledVector(right,view.projectionMatrix.elements[8]).addScaledVector(up,view.projectionMatrix.elements[9])
    const settings=new Float32Array(mod.memory.buffer,this.cfg,65)
    settings.set(this.projection.elements)
    settings.set(this.matrix.elements,16)
    settings.set([this.depthSize,w,h,view.near,...u.uSun.value.toArray(),Number(moving),
      ...view.position.toArray(),...dir.toArray(),...right.toArray(),...up.toArray(),
      u.uFocus.value,u.uDusk.value,u.uSeason.value,u.uTime.value,2*tangent/h,light.right/this.depthSize*.0020],32)
    new Uint32Array(mod.memory.buffer,this.cfg+58*4,5).set([this.leaves,this.labels,
      Number(mirror),u.uReflection.value?this.reflection:0,this.mirrorSize])
    settings[63]=u.uLakeLevel.value
    settings[64]=Number(u.uDawn.value)
    new Uint32Array(mod.memory.buffer,this.cfg+65*4,3).set([this.motifs,this.canopy,this.crowns])
    mod.begin(this.cfg,this.gbuffer,this.shadow,this.ground,shadowPass)
    this.info.render.calls=this.info.render.triangles=0
    for(const object of this.active)this.draw(object,shadowPass,moving)
    if(shadowPass)return
    if(mirror) {
      mod.composite(this.cfg,this.reflection)
      return
    }
    mod.composite(this.cfg,this.target)
    if(canvas.width!==w||canvas.height!==h) {
      canvas.width=w
      canvas.height=h
    }
    const pixels=new Uint8ClampedArray(mod.memory.buffer as ArrayBuffer,this.target,w*h*4)
    ctx.putImageData(new ImageData(pixels,w,h),0,0)
    if(moving) {
      const elapsed=performance.now()-started
      if(elapsed>110&&this.motionBudget>166000)this.motionBudget-=43000
      else if(elapsed<50&&this.motionBudget<381000)this.motionBudget+=43000
    }
  }
  private motionBudget=252000
}
