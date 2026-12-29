import * as T from 'three'

interface RasterModule {
  memory: WebAssembly.Memory
  reserve(bytes: number): number
  begin(cfg:number,buffer:number,depth:number,plan:number,shadow:boolean):void
  mesh(p:number,n:number,idx:number,count:number,tmp:number,matrices:number,colors:number,instances:number):void
  composite(cfg:number,out:number,signs:number):void
}

interface Cached {
  vertices: number
  indices: number
  n: number
  count: number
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
 * Keep immutable geometry resident in Wasm and only refresh instance matrices. */
export class SoftwareRenderer {
  private mod:RasterModule
  private ctx:CanvasRenderingContext2D
  private cfg:number
  private ground:number
  private leaves:number
  private shadow:number
  private gbuffer=0
  private target=0
  private capacity=0
  private models=0
  private colors=0
  private instanceLimit=0
  private temp=0
  private tempLimit=0
  private cache=new Map<T.BufferGeometry,Cached>()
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
  constructor(private canvas:HTMLCanvasElement,code:ArrayBuffer,plan:HTMLCanvasElement,signs:T.Mesh[],leaves:HTMLCanvasElement) {
    const wasm=new WebAssembly.Module(code)
    this.mod=new WebAssembly.Instance(wasm,{env:{abort:()=>{throw new Error('空间不足，无法绘制校园')}}}).exports as unknown as RasterModule
    this.ctx=canvas.getContext('2d',{alpha:false})!
    this.cfg=this.mod.reserve(65*4)
    this.shadow=this.mod.reserve(this.depthSize**2*4)
    this.ground=this.upload(plan)
    this.leaves=this.upload(leaves)
    this.labels=this.mod.reserve(signs.length*12)
    signs.forEach((sign,i)=>{ sign.userData.sign=i+32 })
  }
  private upload(canvas:HTMLCanvasElement) {
    const {width:w,height:h}=canvas
    const p=this.mod.reserve(w*h*4)
    const ctx=canvas.getContext('2d')!
    const pixels=ctx.getImageData(0,0,w,h).data
    new Uint8Array(this.mod.memory.buffer,p,pixels.length).set(pixels)
    return p
  }
  resize(w:number,h:number) {
    this.w=w
    this.h=h
  }
  private prepare(mesh:T.Mesh) {
    const g=mesh.geometry
    const existing=this.cache.get(g)
    if (existing)return existing
    if(mesh.userData.sign) {
      const texture=(mesh.material as T.MeshBasicMaterial).map!.image as HTMLCanvasElement
      const ptr=this.upload(texture)
      const i=mesh.userData.sign-32
      new Uint32Array(this.mod.memory.buffer,this.labels+i*12,3).set([ptr,texture.width,texture.height])
    }
    const attr=g.attributes,idx=g.index!
    const n=attr.position.count
    const vertices=this.mod.reserve(n*48)
    const indices=this.mod.reserve(idx.count*4)
    new Uint32Array(this.mod.memory.buffer,indices,idx.count).set(idx.array)
    const out=new Float32Array(this.mod.memory.buffer,vertices,n*12)
    const pos=attr.position.array,norm=attr.normal.array
    const col=attr.tint?.array,surf=attr.surface?.array,uv=attr.uv?.array
    for(let i=0;i<n;i++){
      const o=i*12,k=i*3
      for(let j=0;j<3;j++) {
        out[o+j]=pos[k+j]
        out[o+j+3]=norm[k+j]/(col?127:1)
        out[o+j+6]=col?col[k+j]:255
      }
      out[o+9]=surf?surf[k+2]:mesh.userData.sign
      out[o+10]=surf?surf[k]:uv[i*2]
      out[o+11]=surf?surf[k+1]:uv[i*2+1]
    }
    const entry={vertices,n,indices,count:idx.count}
    this.cache.set(g,entry)
    if(this.tempLimit<n){
      this.tempLimit=Math.max(16384,n*2)
      this.temp=this.mod.reserve(this.tempLimit*40)
    }
    return entry
  }
  private draw(mesh:T.Mesh) {
    if(!mesh.visible || mesh.renderOrder===-10 || mesh.frustumCulled&&!this.frustum.intersectsObject(mesh))return
    const {vertices,n,indices,count}=this.prepare(mesh)
    const inst=mesh instanceof T.InstancedMesh
    const num=inst?mesh.count:1
    if(this.instanceLimit<num) {
      this.instanceLimit=Math.max(26000,num*2)
      this.models=this.mod.reserve(this.instanceLimit*64)
      this.colors=this.mod.reserve(this.instanceLimit*12)
    }
    const matrix=new Float32Array(this.mod.memory.buffer,this.models,16*num)
    if(inst) {
      matrix.set(mesh.instanceMatrix.array.subarray(0,num*16))
      new Float32Array(this.mod.memory.buffer,this.colors,3*num).set(mesh.instanceColor!.array.subarray(0,num*3))
    } else matrix.set(mesh.matrixWorld.elements)
    this.mod.mesh(vertices,n,indices,count,this.temp,this.models,inst?this.colors:0,num)
    this.info.render.calls++
    this.info.render.triangles+=count/3*num
  }
  render(scene:T.Scene,view:T.PerspectiveCamera,light:T.OrthographicCamera,mat:T.ShaderMaterial,shadowPass:boolean,moving:boolean) {
    const {mod,ctx,canvas}=this
    const scale=moving?Math.min(1,Math.sqrt(this.motionBudget/(this.w*this.h))):1
    const started=performance.now()
    const u=mat.uniforms
    const mirror=!shadowPass&&u.uMirrorPass.value
    if(mirror&&!this.reflection)this.reflection=mod.reserve(4*this.mirrorSize**2)
    const w=mirror?this.mirrorSize:Math.round(this.w*scale)
    const h=mirror?this.mirrorSize:Math.round(this.h*scale)
    if(w*h>this.capacity) {
      this.capacity=Math.max(1100000,Math.min(2060000,Math.ceil(this.w*this.h*1.34)))
      this.gbuffer=mod.reserve(24*this.capacity)
      this.target=mod.reserve(4*this.capacity)
    }
    this.matrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    this.projection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(shadowPass?this.matrix:this.projection)
    const tangent=Math.tan(view.fov*Math.PI/360)
    const right=new T.Vector3().setFromMatrixColumn(view.matrixWorld,0).multiplyScalar(tangent*view.aspect)
    const up=new T.Vector3().setFromMatrixColumn(view.matrixWorld,1).multiplyScalar(tangent)
    const dir=view.getWorldDirection(new T.Vector3())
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
    mod.begin(this.cfg,this.gbuffer,this.shadow,this.ground,shadowPass)
    this.info.render.calls=this.info.render.triangles=0
    for(const object of scene.children) {
      if(object instanceof T.Mesh) {
        if(object.userData.sign) object.updateMatrixWorld()
        this.draw(object)
      }
    }
    if(shadowPass)return
    if(mirror) {
      mod.composite(this.cfg,this.reflection,this.labels)
      return
    }
    mod.composite(this.cfg,this.target,this.labels)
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
