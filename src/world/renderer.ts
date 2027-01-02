import * as T from 'three'
import { type Chunk, type Label, Model } from './mesh.ts'
import { ContactShade } from './contact.ts'
import { SoftwareRenderer } from './software.ts'
import { random, clamp } from './math.ts'
import { type CampusData, Relief } from './terrain.ts'
import { WalkingSurface } from './walking.ts'
import { Forest, plantTrees } from './trees.ts'
import { canopyGrid, crownAtlas, strip } from './reflectedTrees.ts'
import { tileMotifs } from './tileMotifs.ts'
import { leafAtlas } from './leaves.ts'
import { GroundPlan, streetLife, terrainTiles } from './grounds.ts'
import { contextBuildings } from './context.ts'
import { donghuSchool } from './gengzi.ts'
import { gongxue } from './gongxue.ts'
import { songDining } from './songDining.ts'
import { blueBuilding } from './blueMoon.ts'
import { songyuanStadium } from './songyuanStadium.ts'
import { songyuanTeaching } from './songyuan.ts'
import { mechanicalLab } from './songyuanMechanical.ts'
import { hydraulicLab } from './songyuanHydraulic.ts'
import { waterFarm } from './songyuanFarm.ts'
import { songEleven } from './songyuanEleven.ts'
import { insulationLab } from './insulationLab.ts'
import { waterResources } from './waterLab.ts'
import { engineeringWorkshop } from './workshop.ts'
import { songTen } from './songyuanTen.ts'
import { seventhDormitory } from './songDormSeven.ts'
import { firstDormitory } from './songDormOne.ts'
import { pairedDormitories } from './songDormPairs.ts'
import { songFourteen } from './songFourteen.ts'
import { songFourteenCourt } from './songFourteenCourt.ts'
import { songNine } from './songyuanNine.ts'
import { songThree } from './songyuanThree.ts'
import { engineeringBranch } from './engineeringLibrary.ts'
import { songFour } from './songyuanFour.ts'
import { songFive } from './songyuanFive.ts'
import { songSix } from './songyuanSix.ts'
import { songHighHall,songSeven } from './songyuanSeven.ts'
import { songEight } from './songyuanEight.ts'
import { gardenCafe, gardenWalk } from './coffee.ts'
import { skyStation } from './skyStation.ts'
import { agricultureAnnex } from './yageAnnex.ts'
import { dormitories, oldLibrary } from './lionHill.ts'
import { sisterHall } from './sisters.ts'
import { centralLibrary } from './academics.ts'
import { biology } from './biology.ts'
import { wanlin } from './museum.ts'
import { colleges } from './colleges.ts'
import { collegeGrounds } from './collegeGrounds.ts'
import { stadiumAnnex, zall } from './stadium.ts'
import { urbanSchool } from './urban.ts'
import { teachingBuildings } from './classrooms.ts'
import { kunpengSquare } from './kunpeng.ts'
import { conservatory, nursery } from './conservatory.ts'
import { summit } from './summit.ts'
import { quadGround, quadVisitors } from './quad.ts'
import { streets } from './streets.ts'
import { moonLake, moonLevel } from './moonLake.ts'
import { hillOffices } from './hillOffice.ts'
import { mountainLodge } from './lodge.ts'
import { meiyuanCourts } from './meiCourts.ts'
import { jianLake, LAKE_LEVEL } from './lake.ts'
import { lingbo } from './lingbo.ts'
import { EAST_LAKE } from './lingboPlan.ts'
import { farShore } from './eastLake.ts'
import { middleDrive } from './middleLane.ts'
import { upperDrive } from './villaLane.ts'
import { residences } from './residences.ts'
import { engineeringBeds } from './engineeringGardens.ts'
import { administration, engineeringWings } from './engineering.ts'
import { fusionCentre } from './fusion.ts'
import { sifang } from './sifang.ts'
import { retainingWall, athleticField } from './field.ts'
import { mapleDining } from './mapleDining.ts'
import { lakeDining } from './lakeDining.ts'
import { meiDining } from './meiDining.ts'
import { guiDining } from './guiDining.ts'
import { windGym } from './windHall.ts'
import { guiyuan } from './guiyuan.ts'
import { mountainSteps } from './enlai.ts'
import { alumniHouse } from './alumni.ts'
import { meicao } from './meicao.ts'
import { scienceHall, laboratories } from './science.ts'
import { memorialPavilion, mountainTower, songqing } from './landmarks.ts'
import { lidaHouse } from './lida.ts'
import { yageHall, centurySquare } from './yage.ts'
import { hydraulicHall } from './hydraulics.ts'
import { butterfly } from './butterfly.ts'
import { studentClub } from './club.ts'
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
  // The thin strokes on the stone (especially the small vertical dedication)
  // disappear when a mipmapped texel falls below the usual hard cutoff.
  const inscription=spec.background==='transparent'&&spec.words.includes('\n')
  const section=spec.profile
  const geometry=new T.PlaneGeometry(spec.w,spec.h,section?section.length-1:1)
  if(section){
    const pos=geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      const [dy,dz]=section[i%section.length]
      pos.setXYZ(i,pos.getX(i),pos.getY(i)+dy,dz)
    }
    geometry.computeVertexNormals()
  }
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
    map:tex,transparent:inscription,depthWrite:!inscription,alphaTest:inscription?.012:.36,
  }))
  mesh.position.set(...spec.pos)
  if(spec.basis){
    const right=new T.Vector3(...spec.basis[0]),up=new T.Vector3(...spec.basis[1])
    // The software instancing path assumes upright mesh transforms.
    // Bake the inclination into the vertices on both backends.
    mesh.geometry.applyMatrix4(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)))
  }else mesh.rotation.y=spec.yaw
  mesh.updateMatrixWorld()
  // Rasterise the inscription only when it can be seen from this viewpoint.
  mesh.userData.paint=()=>{
    const lines=spec.words.split('\n')
    // Scale narrow dedications and the eight-column memorial separately.
    const horizontal=spec.w>=2&&spec.w>spec.h*3&&lines[0].length>=5
    const drawnWidth=section?704:(!inscription&&spec.w>=4||inscription&&spec.words.length>110)?1024:
      horizontal?768:inscription&&lines[0].length>=3?384:spec.w<.1?96:152
    cv.width=spec.draw?drawnWidth:lines.length>1?Math.min(512,Math.max(92,lines[0].length*64)):spec.words.length===1?192:spec.w<3?320:spec.w<6?512:1024
    cv.height=Math.round(cv.width*spec.h/spec.w)
    const ctx=cv.getContext('2d',{willReadFrequently:true})!
    ctx.fillStyle=spec.background
    ctx.fillRect(0,0,cv.width,cv.height)
    if(spec.draw)spec.draw(ctx)
    else{
      ctx.fillStyle=spec.ink
      const row=cv.height/lines.length
      ctx.font='bold '+Math.floor(row*.75)+'px "Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC",serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      // On long, narrow signs the hand-painted characters fill more of the
      // board horizontally than an unscaled square typeface does.
      const stretch=lines.length>3&&lines.every(x=>x.length===1)?Math.min(1.59,Math.max(1,cv.width/row)):1
      ctx.scale(stretch,1)
      lines.forEach((line,i)=>ctx.fillText(line,cv.width*.5/stretch,row*(i+.54),cv.width*.95/stretch))
    }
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
  private moon=new T.Box3(new T.Vector3(727,moonLevel,87),new T.Vector3(946,moonLevel,198))
  private eastLake=new T.Box3(new T.Vector3(658,EAST_LAKE,-366),new T.Vector3(985,EAST_LAKE,-104))
  private frustum=new T.Frustum()
  private projection=new T.Matrix4()
  private shadowTarget:T.WebGLRenderTarget
  private lastShadow=new T.Vector3(10000,0,0)
  private lastRadius=0
  private plan:GroundPlan
  private pixelScale=1
  private signs:T.Mesh[]=[]
  private contact?:ContactShade
  private lightDir=new T.Vector3(-.59,.92,.64).normalize()
  constructor(canvas:HTMLCanvasElement, data:CampusData,relief:Relief,wasm?:ArrayBuffer) {
    if (!wasm) {
    const r=this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
    r.setClearColor(0xe0f0e9)
    this.contact=new ContactShade()
    }
    const size=2048
    const target=this.shadowTarget=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)})
    const plan=this.plan=new GroundPlan(data)
    const leaves=leafAtlas(),stamps=tileMotifs()
    const motifs=new T.CanvasTexture(stamps)
    motifs.flipY=false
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
        uContact:{value:null},uContactUV:{value:new T.Vector4(0,0,0,0)},
        uSun:{value:this.lightDir},uLight:{value:new T.Matrix4()},uDepth:{value:target.depthTexture},uTexel:{value:1/size},uBias:{value:.0002},
        uNoise:{value:noise},uGround:{value:ground},uLeaves:{value:sprigs},uMotifs:{value:motifs},uSeason:{value:0},uTime:{value:0},uDusk:{value:0},
        uMist:{value:uMist},uFocus:{value:180},uDawn:this.sky.material.uniforms.dawn,
        uReflection:{value:null},uMirrorPass:{value:false},uLakeLevel:{value:LAKE_LEVEL},
        uViewport:{value:new T.Vector2()},
      },vertexShader,fragmentShader,
    })
    const build=(name:string,fn:(m:Model)=>void,distance?:number,trimDistance?:number,m=new Model())=>{
      fn(m)
      this.add(name,m,distance,trimDistance)
    }
    const building=(name:string,fn:(m:Model)=>void,distance:number,trimDistance:number)=>
      build(name,fn,distance,trimDistance,new Model('deferred'))
    for(const ground of terrainTiles(relief,!wasm,data))this.add('山水',ground,10000)
    this.add('月湖',moonLake(relief,data.moon),10000,117)
    for(const m of dormitories())this.add('樱园',m,1100,126)
    building('老图书馆',oldLibrary,1160,124)
    building('图书馆总馆',centralLibrary,1000,148)
    building('生命科学学院',biology,890,105)
    building('万林艺术博物馆',wanlin,920,162)
    building('卓尔体育馆',zall,1040,165)
    building('卓尔附馆',stadiumAnnex,800,117)
    for(const {id,model} of colleges(data))this.add('院楼 '+id,model,930,122)
    building('城设专教楼',m=>urbanSchool(m,relief),961,130)
    for(const wing of teachingBuildings(data,relief))this.add('教学楼',wing,785,115)
    building('植物温室',conservatory,800,124)
    build('苗圃',m=>nursery(m,data,relief),630,119)
    building('老文学院',m=>sisterHall(m,true),1060,117)
    building('老法学院',m=>sisterHall(m,false),1060,117)
    build('工学院',administration,1200,126)
    build('工学院东花坛',m=>engineeringBeds(m,relief),578,82)
    for(const wing of engineeringWings())this.add('工学院配楼',wing,1050,99)
    building('科教融合协同创新基地',m=>fusionCentre(m,relief),1240,199)
    building('四方楼',m=>sifang(m,relief),875,76)
    building('九一二看台',retainingWall,1050,95)
    building('理学院',scienceHall,1140,106)
    for(const wing of laboratories())this.add('理学院实验楼',wing,1050,89)
    building('宋卿体育馆',songqing,975,83)
    build('桂园操场',m=>guiyuan(m,data))
    building('风雨体育馆',windGym,648,86)
    building('梅园食堂',meiDining,772,116)
    building('湖滨食堂',lakeDining,762,102)
    building('枫园食堂',mapleDining,731,107)
    building('桂园食堂',m=>guiDining(m,relief),711,92)
    building('校友之家',alumniHouse,641,82)
    building('梅园小操场',meicao,810,109)
    building('牌楼',gate,820,109)
    building('蝶楼',butterfly,880,97)
    building('李达故居',lidaHouse,670,78)
    building('华中水工试验所',hydraulicHall,992,103)
    building('雅各楼',yageHall,963,91)
    building('原农学院附楼',m=>agricultureAnnex(m,relief),772,78)
    building('东湖中学旧校舍',m=>donghuSchool(m,relief),735,84)
    building('世纪广场',m=>centurySquare(m,relief),655,80)
    building('水塔',mountainTower,787,82)
    building('六一纪念亭',memorialPavilion,580,72)
    build('十八栋前山路',m=>upperDrive(m,relief),612,88)
    build('十八栋中排山路',middleDrive,612,88)
    build('恩来小道',m=>mountainSteps(m,relief),514,83)
    for(const house of residences())this.add('十八栋',house,830,80)
    build('九一二操场',m=>athleticField(m,data))
    for(const hall of studentClub())this.add('学生饭厅及俱乐部',hall,955,94)
    this.surface=new WalkingSurface(relief,data)
    building('鲲鹏广场',m=>kunpengSquare(m,data,relief,this.surface),670,105)
    for(const m of collegeGrounds(relief,this.surface))this.add('院前广场',m,610,102)
    build('汉林广场',m=>gateSquare(m,data,relief,this.surface),734,132)
    for(const m of approach(data,relief,this.surface))this.add('自强大道',m,775,117)
    build('珞珈广场',m=>quadGround(m,data,relief,this.surface),870,125)
    build('草坪读者',m=>quadVisitors(m,relief),372,72)
    for(const road of streets(data,relief,this.surface))this.add('道路',road,742,200)
    building('珞珈山庄',mountainLodge,778,82)
    building('珞珈石屋旧址上的办公楼',m=>hillOffices(m,relief),755,81)
    building('工学部第一教学楼',songyuanTeaching,1016,126)
    building('图书馆工学分馆',engineeringBranch,897,81)
    building('工学部第三教学楼及电气工程学院报告厅',songThree,914,81)
    building('工学部第四教学楼',songFour,882,82)
    building('工学部第五教学楼',songFive,882,82)
    building('工学部第六教学楼',songSix,837,81)
    building('工学部第七教学楼',songSeven,839,77)
    building('高压大厅',songHighHall,821,69)
    building('工学部第八教学楼',songEight,893,86)
    building('工学部第九教学楼',songNine,857,82)
    building('工学部七舍',seventhDormitory,872,79)
    building('工学部一舍',firstDormitory,831,84)
    building('工学部二舍和三舍',pairedDormitories,851,91)
    building('工学部学生十四舍',songFourteen,857,89)
    building('工学部十四舍前庭',m=>songFourteenCourt(m,relief),638,91)
    building('工学部第十教学楼',songTen,868,84)
    building('大学生工程训练与创新实践中心',engineeringWorkshop,821,80)
    building('水资源国重大楼',waterResources,902,99)
    building('高电压绝缘监测实验室',insulationLab,694,58)
    building('工学部第十一教学楼',songEleven,711,63)
    building('农田水利楼与东侧雨棚',waterFarm,841,85)
    building('机电实验楼与教材中心',mechanicalLab,814,68)
    building('水工实验楼',hydraulicLab,817,68)
    building('工学部体育馆',songyuanStadium,916,132)
    building('工学部学生食堂',songDining,827,96)
    building('珞珈·工学天地',gongxue,832,111)
    building('蓝月亮尖端科技楼',blueBuilding,853,94)
    building('武汉大气遥感站',skyStation,781,79)
    building('南三区咖啡屋',m=>{gardenCafe(m);gardenWalk(m,relief)},531,79)
    building('珞珈山顶',m=>summit(m,relief,this.surface),300,61)
    const water=new Model()
    building('鉴湖',m=>jianLake(m,data,this.surface,water),980,126)
    this.add('鉴湖水面',water,10000)
    building('梅园球场',m=>meiyuanCourts(m,data),623,91)
    building('凌波门栈桥',m=>lingbo(m,data.lingbo,this.surface),960,128)
    const horizon=new Model()
    farShore(horizon)
    this.shoreline=horizon.chunks(this.material,'东湖远岸')[0].mesh
    this.scene.add(this.shoreline)
    for(const group of streetLife(relief,this.surface))this.add('校园生活',group,525,120)
    for (const [key,model] of contextBuildings(data,relief)) this.add('校园 '+key,model,900,78)
    const trees=plantTrees(data,relief,this.plan,this.surface)
    for(const {x,z,w} of trees)this.surface.obstacle(x,z,w*.031)
    this.forest=new Forest(this.scene,this.material,trees)
    const grid=canopyGrid(trees),crowns=crownAtlas()
    if (wasm) this.renderer=new SoftwareRenderer(canvas,wasm,plan.canvas,this.signs,leaves,stamps,grid,crowns)
    else{
      const marks=new T.CanvasTexture(crowns)
      marks.flipY=false
      this.material.uniforms.uCrowns={value:marks}
      this.material.uniforms.uGrove={value:new T.DataTexture(grid,strip,grid.length/(4*strip),T.RGBAFormat,T.FloatType)}
      this.material.uniforms.uGrove.value.needsUpdate=true
    }
    this.resize()
  }
  private add(name:string,model:Model,distance?:number,trimDistance?:number) {
    for(const chunk of model.chunks(this.material,name,distance,trimDistance,true)) {
      chunk.mesh.layers.enable(1)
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
    if(view.view?.enabled){
      view.view.offsetY=-view.view.offsetY
      view.updateProjectionMatrix()
    }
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
    // Use one reflection target. At the foot of the hill Donghu and Moon
    // Lake can both be visible. Prefer the nearer visible body of water.
    const coast=this.eastLake.distanceToPoint(camera.position)
    const atPier=coast<322
    const nearMoon=this.moon.distanceToPoint(camera.position)
    const reflectCoast=atPier&&this.frustum.intersectsBox(this.eastLake)
    const reflectMoon=nearMoon<233&&(!reflectCoast||nearMoon<coast)&&this.frustum.intersectsBox(this.moon)
    const level=reflectMoon?moonLevel:reflectCoast?EAST_LAKE:LAKE_LEVEL
    this.material.uniforms.uLakeLevel.value=level
    if(!fast&&camera.position.y>level+.15&&(reflectMoon||reflectCoast||
      this.lake.distanceToPoint(camera.position)<219&&this.frustum.intersectsBox(this.lake)))
      this.reflectLake(level)
    this.shoreline.visible=atPier
    for(const c of this.chunks) {
      const maxDist=fast&&c.distance<300?40:c.distance
      if(c.load && c.center.distanceToSquared(camera.position)<(maxDist+c.radius)**2
        &&this.frustum.intersectsSphere(c.mesh.geometry.boundingSphere!))c.load()
      c.mesh.visible=!c.load&&c.center.distanceToSquared(camera.position)<(maxDist+c.radius)**2
    }
    for(const mesh of this.signs) {
      mesh.visible=mesh.position.distanceToSquared(camera.position)<340**2&&this.frustum.intersectsObject(mesh)
      if(mesh.visible)mesh.userData.paint?.()
    }
    this.forest.update(camera,undefined,fast)
    if(this.renderer instanceof SoftwareRenderer) this.renderer.render(this.scene,camera,this.light,this.material,false,!stable)
    else {
      if(stable&&range<390)this.contact!.draw(this.renderer,this.scene,camera,this.depth,this.material)
      else this.material.uniforms.uContactUV.value.set(0,0,0,0)
      this.renderer.render(this.scene,camera)
    }
  }
}
