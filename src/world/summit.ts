import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin } from './mesh.ts'
import { shade, random, TAU, type V2, type V3 } from './math.ts'
import { summitRock } from './summitPlan.ts'
import { spray, surfaceArea } from './planting.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

/** The red character on the ridge leans into the rock. Trace the actual
 * bends, the separate strokes of 台 and the tilted, almost closed 口. */
function origin(ctx:CanvasRenderingContext2D) {
  ctx.scale(ctx.canvas.width/150,ctx.canvas.height/98)
  const cut=new Path2D(
    'M39 5Q49 5 46 16L36 49L27 56Q35 34 39 5Z '+
    'M7 36Q23 39 54 24Q73 13 87 26Q91 35 83 33Q69 22 55 32L14 49Q5 49 7 36Z '+
    'M62 32Q71 29 68 41Q60 72 25 90L22 88Q53 67 58 47Z '+
    'M39 47Q60 75 87 83L93 90Q85 94 76 88L48 66Z '+
    'M103 14L113 19L90 47Q105 44 120 35Q111 50 91 54Q84 54 88 45Z '+
    'M123 30Q139 37 142 49Q132 47 123 30Z '+
    'M98 60L138 54Q148 54 144 70L141 88Q119 93 104 88Z '+
    'M106 64Q106 81 116 83L135 81L137 62Z')
  ctx.fillStyle='#832836'
  ctx.fill(cut,'evenodd')
  ctx.translate(.21,1.82)
  ctx.fillStyle='#ee3446'
  ctx.fill(cut,'evenodd')
}

const rise=.482,run=Math.sqrt(1-rise*rise)
const tilt=(x:number,v:number,h=0):V3=>[x,.529+rise*v+run*h,-run*v+rise*h]

function carvedFace(m:Model) {
  // The flat upper face narrows at the high end, with a broken step below
  // the left edge, a broad notch at the foot and a smaller fissure at right.
  const edge:V2[][]=[
    [[-.61,-.573],[-.517,-.521],[-.492,-.441],[-.402,-.406],[-.496,-.349],[-.517,-.291],
      [-.664,-.178],[-.596,.158],[-.611,.248],[-.457,.56],[-.384,.594],
      [-.29,.695],[.109,.651],[.337,.594],[.54,.465],[.696,.186],[.699,.048],
      [.646,-.241],[.65,-.321],[.412,-.33],[.487,-.39],[.642,-.365],
      [.63,-.634],[.572,-.949],[.499,-.992],[.338,-.937],[.278,-.83],[.284,-.741],
      [.158,-.772],[.073,-.704],[.018,-.708],[-.062,-.771],[-.115,-.929],
      [-.389,-.956],[-.609,-.915],[-.741,-.828],[-.735,-.714],[-.641,-.458]],
    [[-.495,-.322],[-.596,-.16],[-.675,-.284],[-.739,-.581],[-.636,-.532],[-.514,-.43]],
  ]
  for(const [j,p] of edge.entries()){
    const top=p.map(([u,v])=>tilt(u,v,j?-.018:0))
    const middle=p.map(([u,v])=>tilt(u*1.12,v*1.081,-.125))
    const bottom=middle.map(([x,,z]):V3=>[1.06*x,-.149,z-.17])
    const c=j?0x565048:0x878073
    for(const [i,k,l] of ShapeUtils.triangulateShape(p.map(v=>new Vector2(...v)),[])){
      m.tri(top[i],top[k],top[l],c,Skin.granite)
    }
    for(const [i,a] of top.entries()){
      const k=(i+1)%top.length,b=top[k]
      m.quad(a,b,middle[k],middle[i],shade(c,.899),Skin.granite)
      m.quad(middle[i],middle[k],bottom[k],bottom[i],shade(c,.708),Skin.granite)
    }
  }
  const face=tilt(.222,.18,.006)
  m.label(...face,.567,.422,'始','#cf3144','transparent',[[1,0,0],[0,rise,-run]],origin)
  m.detail(()=>{
    const rand=random(8373)
    // Ochre, grey and olive inclusions feather into the darker cluster
    // around the step. Keep the letter-bearing patch continuous.
    for(let i=0;i<72;i++){
      const x=rand()*1.023-.523,v=-.757+rand()*1.266
      if(v>-.11&&x>-.096||x<-.39&&v<-.25)continue
      const radius=.016+.037*rand(),tone=[0x737568,0x716f60,0x8c876e,0x887f73][i%4]
      for(let j=0;j<14;j++){
        const a=x+radius*(rand()-.533),b=v+radius*(rand()-.5)
        m.tri(tilt(a,b,.0018),tilt(a-.011,b+.007,.0018),tilt(a+.017,b+.01,.0018),tone,Skin.granite)
      }
    }
    for(const [u,v,w,h] of [[-.522,.16,.063,.02],[-.208,.49,.25,.05],[-.289,-.339,.31,.07],
      [.217,-.461,.28,.058],[-.56,-.741,.059,.077],[.49,-.706,.032,.17]]){
      for(let i=0;i<21;i++){
        const x=u+w*rand(),y=v+h*rand()
        m.tri(tilt(x,y,.002),tilt(x-.037,y+.009,.002),tilt(x+.008,y+.018,.002),
          rand()<.47?0x666450:0x8a805d,Skin.granite)
      }
    }
  })
}

/** Broken rock with irregular courses around a tilted upper facet. */
function outcrop(m:Model,x:number,y:number,z:number,w:number,h:number,d:number,c:number,rand:()=>number) {
  const n=7,angle=TAU*rand(),a=rand()-.5,b=rand()-.5
  const point=(i:number,scale:number,t:number):V3=>{
    const u=Math.cos(angle+i*TAU/n),v=Math.sin(angle+i*TAU/n)
    return [x+w*(u*scale+.211*a*t),y+h*t,z+d*(v*scale+.38*b*t)]
  }
  const foot:V3[]=[],waist:V3[]=[],cap:V3[]=[]
  for(let j=0;j<n;j++) {
    const s=.773+.338*rand()
    foot.push(point(j,s,-.23))
    waist.push(point(j,s*.994,.21+.38*rand()))
    cap.push(point(j,.29+s*.34,.83+.21*rand()+.339*a*Math.cos(j*TAU/n)))
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n,tint=shade(c,.828+rand()*.243)
    m.quad(foot[k],foot[j],waist[j],waist[k],tint,Skin.granite,1,1,.7)
    m.tri(waist[k],waist[j],cap[k],tint,Skin.granite)
    m.tri(cap[k],waist[j],cap[j],c,Skin.granite)
    if(j>0&&k)m.tri(cap[0],cap[k],cap[j],shade(c,1.034),Skin.granite)
  }
}

export function summit(m:Model,r:Relief,surface:WalkingSurface) {
  const site=summitRock
  const y=r.meshHeight(site.x,site.z)
  const rim:V2[]=[]
  const rand=random(7373)
  // The exposed earth stops at the trees, leaving the view between them open.
  for(let j=0;j<45;j++){
    const t=TAU*j/45,k=.91+rand()*.17
    rim.push(site.world(4.17*Math.cos(t)*k,4.8*Math.sin(t)*k+1.412))
  }
  surfaceArea(m,r,rim,.023,0x80684f,Skin.granite)
  for(const [u,v] of [[0,0],[-.434,.423],[.46,.388],[.317,-.44],[-.419,-.448]]){
    surface.obstacle(...site.world(u,v),.463)
  }
  m.at(site.x,y,site.z,site.yaw,()=>carvedFace(m))
  const rocks=[
    [-1.15,.679,.258,.215,.28],[1.467,.671,.607,.358,.471],[2.08,-.231,.439,.212,.314],
    [-1.427,-.641,.453,.311,.53],[.43,-1.21,.64,.367,.513],[-2.468,2.882,.515,.238,.418],
    [2.64,2.618,.378,.294,.356],[-3.54,4.381,.51,.58,.631],
    [-2.373,17.83,.88,.994,.857],[1.457,17.564,.531,.412,.739],[-1.198,18.18,.601,.341,.572],
    [-2.705,16.64,.42,.584,.713],[2.405,18.669,.76,.785,.78],[3.31,16.62,.681,.51,.58],
  ]
  for(const [u,v,w,h,d] of rocks) {
    const p=site.world(u,v)
    const c=shade(0x777269,.799+.3*rand())
    outcrop(m,p[0],r.meshHeight(...p),p[1],w,h,d,c,rand)
    if(h>.25)surface.obstacle(...p,.83*Math.min(w,d))
  }
  m.detail(()=>{
    const leaf=random(3277)
    for(let i=0;i<116;i++){
      const u=(i%2?1:-1)*(.614+leaf()*2.56),v=15.61+leaf()*3.79
      const [x,z]=site.world(u,v),h=r.meshHeight(x,z)
      const c=shade(0x63783c,.7+.56*leaf())
      spray(m,[x,h+.137+(u>0?.135:0),z],.379,.31,c,leaf)
      spray(m,[x-.126,h+.244,z+.14],.27,.351,c,leaf)
    }
    for(let j=0;j<175;j++){
      const a=TAU*leaf(),rho=leaf()*2.62
      const p=site.world(Math.cos(a)*rho,.883+Math.sin(a)*rho)
      const w=.027+.062*leaf()
      outcrop(m,p[0],r.meshHeight(...p)+.023,p[1],w,.018+.033*leaf(),w*.73,
        shade(leaf()>.38?0x826b53:0x847c71,.73+.412*leaf()),leaf)
    }
    for(let j=0;j<1857;j++){
      const a=TAU*leaf(),rho=.02+leaf()*4.79
      const [x,z]=site.world(Math.sin(a)*rho,.96+Math.cos(a)*rho)
      const h=r.meshHeight(x,z)+.026+.021*leaf()
      const c=shade(leaf()>.294?0x775533:0xe1b171,.81+.427*leaf())
      m.at(x,h,z,TAU*leaf(),()=>{
        m.quad([-.057,.016,.009],[-.01,.004,.021],[.058,0,-.004],[.012,.009,-.021],c,Skin.plain)
      })
    }
    // Dense foliage behind the inscription and at the margins of the
    // viewpoint, gradually thinning out towards the walkable centre.
    for(let j=0;j<83;j++){
      const high=j>=59
      const u=high?(j%2?1:-1)*(2.304+leaf()*1.942):leaf()*12-6
      const v=high?17.86+1.98*leaf():-1.647-2.71*leaf()
      const [x,z]=site.world(u,v),w=.396+leaf()*.437
      const y=r.meshHeight(x,z)+.275+leaf()*(high?.653:1.074)
      const c=shade(high?0x627734:0x365b34,.735+.68*leaf())
      m.ellipsoid(x,y,z,w,w,w*.87,c,5,3,false,Skin.foliage)
      if(y-w>r.meshHeight(x,z)+.12)m.beam([x-.13,r.meshHeight(x,z)-.09,z],[x,y,z],.039,0x61452d,5,.026)
      for(let i=0;i<18;i++){
        const t=TAU*leaf()
        spray(m,[x+w*.916*Math.sin(t),y+w*(leaf()*1.73-.735),z+w*.893*Math.cos(t)],.48,.436,c,leaf)
      }
    }
    for(let j=0;j<54;j++){
      const angle=-1.191+leaf()*5.437,d=1.476+leaf()*2.45
      const p=site.world(Math.cos(angle)*d,-Math.sin(angle)*d*.895-.82)
      if(site.local(...p)[1]>.123&&Math.abs(Math.cos(angle))<.83)continue
      const h=r.meshHeight(...p),w=.19+.238*leaf(),c=shade(0x50693b,.761+.529*leaf())
      m.ellipsoid(p[0],h+.123,p[1],w,w*.858,w,c,6,3,false,Skin.foliage)
      // Compound leaves on the low understory shrubs.
      for(let i=0;i<13;i++){
        const a=TAU*leaf(),dx=Math.cos(a)*w,dz=Math.sin(a)*w
        spray(m,[p[0]+dx,h+leaf()*w+.15,p[1]+dz],w*.938,w*.825,c,leaf)
      }
    }
  })
}
