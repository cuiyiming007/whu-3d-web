import * as T from 'three'
import fragmentShader from '../shaders/contact.frag.glsl?raw'

// Reuse the drawing camera. Its depth-only layer omits the billboard
// trees, sky and transparent signs so they cannot stamp rectangular
// silhouettes on the architecture or darken the lake reflection.
export class ContactShade {
  private front=new T.WebGLRenderTarget(1,1,{
    format:T.RedFormat,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  })
  private shade=new T.WebGLRenderTarget(1,1,{format:T.RedFormat,depthBuffer:false})
  private program=new T.ShaderMaterial({
    uniforms:{
      uFront:{value:this.front.depthTexture},uClip:{value:new T.Vector2()},uPixel:{value:0},
    },
    depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader,
  })
  private screen=new T.Mesh(new T.PlaneGeometry(2,2),this.program)
  private camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  constructor(){
    this.screen.frustumCulled=false
  }
  draw(r:T.WebGLRenderer,scene:T.Scene,view:T.PerspectiveCamera,depth:T.MeshDepthMaterial,material:T.ShaderMaterial){
    const w=r.domElement.width,h=r.domElement.height
    const s=Math.min(1,Math.sqrt(1480000/(w*h)))
    const dx=Math.max(1,Math.round(w*s)),dy=Math.max(1,Math.round(h*s))
    this.front.setSize(dx,dy)
    this.shade.setSize(dx,dy)
    const u=this.program.uniforms
    u.uClip.value.set(1/view.near,1/view.far)
    u.uPixel.value=2/(dy*view.projectionMatrix.elements[5])
    const mask=view.layers.mask
    view.layers.set(1)
    scene.overrideMaterial=depth
    r.setRenderTarget(this.front)
    r.render(scene,view)
    scene.overrideMaterial=null
    view.layers.mask=mask
    r.setRenderTarget(this.shade)
    r.render(this.screen,this.camera)
    r.setRenderTarget(null)
    material.uniforms.uContact.value=this.shade.texture
    material.uniforms.uContactUV.value.set(1/w,1/h,.5/dx,.5/dy)
  }
}
