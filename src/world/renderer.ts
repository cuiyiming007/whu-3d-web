import * as T from 'three'
import { type Chunk, type Label, Model } from './mesh.ts'
import { SoftwareRenderer } from './software.ts'
import { random, clamp } from './math.ts'
import { type CampusData, Relief } from './terrain.ts'
import { WalkingSurface } from './walking.ts'
import { Forest, plantTrees } from './trees.ts'
import { leafAtlas } from './leaves.ts'
import { GroundPlan, contextBuildings, streetLife, terrainTiles } from './grounds.ts'
import { dormitories, flankingHalls, oldLibrary } from './lionHill.ts'
import { centralLibrary, biology } from './academics.ts'
import { wanlin } from './museum.ts'
import { colleges } from './colleges.ts'
import { collegeGrounds } from './collegeGrounds.ts'
import { stadiumAnnex, zall } from './stadium.ts'
import { teachingBuildings } from './classrooms.ts'
import { kunpengSquare } from './kunpeng.ts'
import { conservatory, nursery } from './conservatory.ts'
import { quadGround, quadVisitors } from './quad.ts'
import { streets } from './streets.ts'
import { jianLake, LAKE_LEVEL } from './lake.ts'
import { lingbo } from './lingbo.ts'
import { EAST_LAKE } from './lingboPlan.ts'
import { farShore } from './eastLake.ts'
import { residences } from './residences.ts'
import { administration, athleticField, memorialPavilion, mountainTower, otherHalls, scienceHall, songqing } from './landmarks.ts'
import { gate, gateSquare, approach } from './entrance.ts'
import vertexShader from '../shaders/world.vert.glsl?raw'
import fragmentShader from '../shaders/world.frag.glsl?raw'

function noiseMap() {
  const rng=random(923901), n=256
  const values=new Float32Array(n*n)
  for (let octave=0;octave<5;octave++) {
    const step=2**octave, size=n/step
    const data=Float32Array.from({length:size*size},()=>rng())
    const at=(x:number,y:number)=>data[x%size+y%size*size]
    for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
      const x=Math.floor(i/step),y=Math.floor(j/step),u=i%step/step,v=j%step/step
      values[i+j*n]+=((1-v)*((1-u)*at(x,y)+u*at(x+1,y))+v*((1-u)*at(x,y+1)+u*at(x+1,y+1))-.5)*.70**octave
    }
  }
  const tex=new T.DataTexture(Uint8Array.from(values,a=>clamp((.5+a*.62)*255,0,255)),n,n,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipMapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.generateMipmaps=tex.needsUpdate=true
  return tex
}

function sign(spec:Label) {
  const cv=document.createElement('canvas')
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(spec.w,spec.h),new T.MeshBasicMaterial({map:tex,alphaTest:.36}))
  mesh.position.set(...spec.pos)
  if(spec.basis){
    const right=new T.Vector3(...spec.basis[0]),up=new T.Vector3(...spec.basis[1])
    mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)))
  }else mesh.rotation.y=spec.yaw
  mesh.updateMatrixWorld()
  // Rasterise the inscription only when it can be seen from this viewpoint.
  mesh.userData.paint=()=>{
    const lines=spec.words.split('\n')
    cv.width=lines.length>1?128:spec.words.length===1?192:spec.w<3?320:spec.w<6?512:1024
    cv.height=Math.round(cv.width*spec.h/spec.w)
    const ctx=cv.getContext('2d',{willReadFrequently:true})!
    ctx.fillStyle=spec.background
    ctx.fillRect(0,0,cv.width,cv.height)
    ctx.fillStyle=spec.ink
    const row=cv.height/lines.length
    ctx.font='bold '+Math.floor(row*.75)+'px "Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC",serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    lines.forEach((line,i)=>ctx.fillText(line,cv.width*.5,row*(i+.54),cv.width*.95))
    tex.needsUpdate=true
    mesh.userData.paint=undefined
  }
  return mesh
}

function backdrop(mist:T.Vector3,noise:T.Texture,sun:T.Vector3) {
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{mist:{value:mist},noiseMap:{value:noise},dusk:{value:0},dawn:{value:false},sun:{value:sun}},
    vertexShader:`
      varying vec3 v;
      void main(){
        v=position;
        gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform vec3 mist;
      uniform float dusk;
      uniform bool dawn;
      uniform vec3 sun;
      uniform sampler2D noiseMap;
      varying vec3 v;
      void main(){
        vec3 ray=normalize(v);
        float h=max(0.,ray.y);
        vec3 high=mix(vec3(.36,.689,.887),vec3(.392,.411,.68),dusk);
        vec3 sky=mix(mist,high,pow(smoothstep(.0,.78,h),.52));
        vec2 p=ray.xz/(h+.045)*.037;
        float billow=texture2D(noiseMap,p).x*.72+texture2D(noiseMap,p*2.13).x*.28;
        float clouds=smoothstep(.45,.8,billow)*smoothstep(.037,.34,h);
        sky=mix(sky,mix(vec3(1.,.984,.92),vec3(1.,.788,.657),dusk),clouds*.45);
        if(dawn){
          float d=distance(ray,normalize(sun*vec3(1.,.5,1.)));
          float cirrus=texture2D(noiseMap,vec2(ray.z*.12+h*.09,h*1.22)).r;
          float streak=smoothstep(.42,.76,cirrus)*smoothstep(.015,.19,h);
          sky=mix(vec3(1.,.697,.468),vec3(1.,.62,.562),smoothstep(.0,.22,h));
          sky=mix(sky,vec3(.404,.47,.712),smoothstep(.1,.62,h));
          sky=mix(sky,vec3(.257,.386,.615),smoothstep(.5,.98,h));
          sky=mix(sky,vec3(1.,.778,.62),streak*.55+clouds*.32);
          sky+=vec3(.21,.185,.075)*exp(-d*3.4)+vec3(.336,.237,.085)*exp(-d*14.);
          sky=mix(sky,vec3(1.,1.,.886),1.-smoothstep(.024,.028,d));
        }
        gl_FragColor=vec4(sky,1.);
      }
    `,
  })
  const mesh=new T.Mesh(new T.SphereGeometry(4800,40,24),mat)
  mesh.renderOrder=-10
  return mesh
}

export class CampusRenderer {
  readonly renderer!:T.WebGLRenderer | SoftwareRenderer
  readonly scene=new T.Scene()
  readonly camera=new T.PerspectiveCamera(35,1,.45,6400)
  readonly material:T.ShaderMaterial
  readonly forest:Forest
  readonly surface:WalkingSurface
  readonly sky:ReturnType<typeof backdrop>
  private shoreline:T.Mesh
  readonly chunks:Chunk[]=[]
  private depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  private light=new T.OrthographicCamera(-200,200,200,-200,.1,1750)
  private mirrorCamera=new T.PerspectiveCamera()
  private mirrorTarget=new T.WebGLRenderTarget(512,512)
  private lake=new T.Box3(new T.Vector3(-162,LAKE_LEVEL,215),new T.Vector3(-64,LAKE_LEVEL,295))
  private eastLake=new T.Box3(new T.Vector3(658,EAST_LAKE,-366),new T.Vector3(985,EAST_LAKE,-104))
  private frustum=new T.Frustum()
  private projection=new T.Matrix4()
  private shadowTarget:T.WebGLRenderTarget
  private lastShadow=new T.Vector3(10000,0,0)
  private lastRadius=0
  private plan:GroundPlan
  private pixelScale=1
  private signs:T.Mesh[]=[]
  private lightDir=new T.Vector3(-.59,.92,.64).normalize()
  constructor(canvas:HTMLCanvasElement, data:CampusData,relief:Relief,wasm?:ArrayBuffer) {
    if (!wasm) {
    const r=this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
    r.setClearColor(0xe0f0e9)
    }
    const size=2048
    const target=this.shadowTarget=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)})
    const plan=this.plan=new GroundPlan(data)
    const leaves=leafAtlas()
    const sprigs=new T.CanvasTexture(leaves)
    sprigs.flipY=false
    sprigs.anisotropy=2
    const ground=new T.CanvasTexture(plan.canvas)
    ground.flipY=false
    ground.anisotropy=4
    const uMist=new T.Vector3(.857,.927,.915)
    const noise=noiseMap()
    this.sky=backdrop(uMist,noise,this.lightDir)
    this.scene.add(this.sky)
    this.material=new T.ShaderMaterial({
      side:T.DoubleSide,
      uniforms:{
        uSun:{value:this.lightDir},uLight:{value:new T.Matrix4()},uDepth:{value:target.depthTexture},uTexel:{value:1/size},uBias:{value:.0002},
        uNoise:{value:noise},uGround:{value:ground},uLeaves:{value:sprigs},uSeason:{value:0},uTime:{value:0},uDusk:{value:0},
        uMist:{value:uMist},uFocus:{value:180},uDawn:this.sky.material.uniforms.dawn,
        uReflection:{value:null},uMirrorPass:{value:false},uLakeLevel:{value:LAKE_LEVEL},
        uViewport:{value:new T.Vector2()},
      },vertexShader,fragmentShader,
    })
    const build=(name:string,fn:(m:Model)=>void,distance?:number,trimDistance?:number)=>{
      const m=new Model()
      fn(m)
      this.add(name,m,distance,trimDistance)
    }
    for(const ground of terrainTiles(relief,!wasm))this.add('山水',ground,10000)
    build('樱园',dormitories)
    build('老图书馆',oldLibrary)
    build('图书馆总馆',centralLibrary,1000,148)
    build('生命科学学院',biology,890,105)
    build('万林艺术博物馆',wanlin,920,162)
    build('卓尔体育馆',zall,1040,165)
    build('卓尔附馆',stadiumAnnex,800,117)
    for(const {id,model} of colleges(data))this.add('院楼 '+id,model,930,122)
    for(const wing of teachingBuildings(data))this.add('教学楼',wing,785,115)
    build('植物温室',conservatory,800,124)
    build('苗圃',m=>nursery(m,data,relief),630,119)
    build('文法学院',flankingHalls)
    build('工学院',administration)
    build('理学院',scienceHall)
    build('宋卿体育馆',songqing)
    build('牌楼',gate,820,109)
    build('水塔',mountainTower)
    build('六一纪念亭',memorialPavilion,580)
    build('十八栋',m=>residences(m,data,relief),830,130)
    build('九一二操场',athleticField)
    for(const hall of otherHalls())this.add('其他校舍',hall,710,170)
    this.surface=new WalkingSurface(relief,data)
    build('鲲鹏广场',m=>kunpengSquare(m,data,relief,this.surface),670,105)
    for(const m of collegeGrounds(relief,this.surface))this.add('院前广场',m,610,102)
    build('汉林广场',m=>gateSquare(m,data,relief,this.surface),734,132)
    for(const m of approach(data,relief,this.surface))this.add('自强大道',m,775,117)
    build('珞珈广场',m=>quadGround(m,data,relief,this.surface),870,125)
    build('草坪读者',m=>quadVisitors(m,relief),372,72)
    for(const road of streets(data,relief,this.surface))this.add('道路',road,742,200)
    build('鉴湖',m=>jianLake(m,data,this.surface),980,126)
    build('凌波门栈桥',m=>lingbo(m,data.lingbo,this.surface),960,128)
    const horizon=new Model()
    farShore(horizon)
    this.shoreline=horizon.chunks(this.material,'东湖远岸')[0].mesh
    this.scene.add(this.shoreline)
    for(const group of streetLife(relief,this.surface))this.add('校园生活',group,525,120)
    for (const [key,model] of contextBuildings(data,relief)) this.add('校园 '+key,model,900)
    const trees=plantTrees(data,relief,this.plan)
    for(const {x,z,w} of trees)this.surface.obstacle(x,z,w*.031)
    this.forest=new Forest(this.scene,this.material,trees)
    if (wasm) this.renderer=new SoftwareRenderer(canvas,wasm,plan.canvas,this.signs,leaves)
    this.resize()
  }
  private add(name:string,model:Model,distance?:number,trimDistance?:number) {
    for(const chunk of model.chunks(this.material,name,distance,trimDistance)) {
      this.chunks.push(chunk)
      this.scene.add(chunk.mesh)
    }
    for(const label of model.labels) {
      const mesh=sign(label)
      this.signs.push(mesh)
      this.scene.add(mesh)
    }
  }
  resize(scale=this.pixelScale) {
    this.pixelScale=scale
    const w=window.innerWidth,h=window.innerHeight
    this.camera.aspect=w/h
    this.camera.updateProjectionMatrix()
    if(this.renderer instanceof SoftwareRenderer) {
      const dpr=Math.min(1.48,Math.sqrt(2030000/(w*h)))*scale
      this.renderer.resize(Math.round(w*dpr),Math.round(h*dpr))
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8,Math.sqrt(3150000/(w*h)))*scale)
      this.renderer.setSize(w,h,false)
    }
  }
  lighting(season:number,dusk:boolean,dawn=false) {
    const u=this.material.uniforms
    u.uSeason.value=season
    u.uDawn.value=dawn
    u.uDusk.value=this.sky.material.uniforms.dusk.value=dawn?.73:Number(dusk)
    if(dawn) {
      // A stylised east-northeast sunrise viewed from the western crosswalk.
      u.uMist.value.set(1,.751,.561)
      this.lightDir.set(1,.215,-.046).normalize()
    } else if(dusk) {
      u.uMist.value.set(1,.821,.657)
      this.lightDir.set(-.85,.5,.65).normalize()
    } else {
      u.uMist.value.set(.857,.927,.915)
      this.lightDir.set(-.59,.92,.64).normalize()
    }
    this.lastRadius=0
  }
  // Shadow depth is static while orbiting. Refit it only after leaving a neighbourhood.
  private shadows(center:T.Vector3,radius:number) {
    const {light,scene,renderer,shadowTarget}=this
    this.material.uniforms.uBias.value=radius/2048*.002
    light.left=light.bottom=-radius
    light.top=light.right=radius
    light.position.copy(center).addScaledVector(this.lightDir,860)
    light.lookAt(center)
    light.updateProjectionMatrix()
    light.updateMatrixWorld()
    this.material.uniforms.uLight.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    this.sky.visible=false
    this.shoreline.visible=false
    for(const o of this.signs) o.visible=false
    for (const c of this.chunks)c.mesh.visible=c.distance>300
    this.forest.update(this.camera,light)
    scene.overrideMaterial=this.depth
    if(renderer instanceof SoftwareRenderer) renderer.render(scene,this.camera,light,this.material,true,false)
    else {
      renderer.setRenderTarget(shadowTarget)
      renderer.render(scene,light)
      renderer.setRenderTarget(null)
    }
    scene.overrideMaterial=null
    this.sky.visible=true
    this.lastShadow.copy(center)
    this.lastRadius=radius
  }
  /** The virtual eye looks up through the lake. The second sign change keeps
   * the camera right-handed, so the image only needs a vertical texture flip. */
  private reflectLake(level:number) {
    const {camera,mirrorCamera:view,material,scene,renderer}=this
    view.copy(camera,false)
    view.position.y=2*level-camera.position.y
    view.quaternion.set(-camera.quaternion.x,camera.quaternion.y,-camera.quaternion.z,camera.quaternion.w)
    view.updateMatrixWorld()
    this.sky.position.copy(view.position)
    this.shoreline.visible=level===EAST_LAKE
    material.uniforms.uMirrorPass.value=true
    material.uniforms.uReflection.value=null
    for(const c of this.chunks) {
      c.mesh.visible=c.distance>230&&c.center.distanceToSquared(view.position)<(411+c.radius)**2
    }
    this.forest.update(view,undefined,true)
    if(renderer instanceof SoftwareRenderer)renderer.render(scene,view,this.light,material,false,false)
    else{
      renderer.setRenderTarget(this.mirrorTarget)
      renderer.render(scene,view)
      renderer.setRenderTarget(null)
      renderer.getDrawingBufferSize(material.uniforms.uViewport.value)
    }
    material.uniforms.uMirrorPass.value=false
    material.uniforms.uReflection.value=this.mirrorTarget.texture
    this.sky.position.copy(camera.position)
  }
  draw(focus:T.Vector3,range:number,time:number,stable=true) {
    const camera=this.camera
    camera.near=Math.max(.135,range*.019)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    this.sky.position.copy(camera.position)
    const radius=range<42?80:range<180?160:range<350?247:range<630?438:860
    if(!this.lastRadius || (stable && (radius!==this.lastRadius || this.lastShadow.distanceToSquared(focus)>radius*radius*.29)))
      this.shadows(focus,radius)
    const fast=!stable&&this.renderer instanceof SoftwareRenderer
    this.material.uniforms.uFocus.value=range
    this.material.uniforms.uTime.value=time
    this.material.uniforms.uReflection.value=null
    this.material.uniforms.uViewport.value.set(0,0)
    this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // Only one of the two neighbourhoods can be in reflection range.
    const atPier=this.eastLake.distanceToPoint(camera.position)<322
    const level=atPier?EAST_LAKE:LAKE_LEVEL
    this.material.uniforms.uLakeLevel.value=level
    if(!fast&&camera.position.y>level+.15&&(atPier?this.frustum.intersectsBox(this.eastLake):
      this.lake.distanceToPoint(camera.position)<219&&this.frustum.intersectsBox(this.lake)))
      this.reflectLake(level)
    this.shoreline.visible=atPier
    for(const c of this.chunks) {
      const maxDist=fast&&c.distance<300?40:c.distance
      c.mesh.visible=c.center.distanceToSquared(camera.position)<(maxDist+c.radius)**2
    }
    for(const mesh of this.signs) {
      mesh.visible=mesh.position.distanceToSquared(camera.position)<340**2&&this.frustum.intersectsObject(mesh)
      if(mesh.visible)mesh.userData.paint?.()
    }
    this.forest.update(camera,undefined,fast)
    if(this.renderer instanceof SoftwareRenderer) this.renderer.render(this.scene,camera,this.light,this.material,false,!stable)
    else this.renderer.render(this.scene,camera)
  }
}
