import * as T from 'three'
import { type CampusData, type Relief, ARCHES, GATE, ADMIN, AVENUE, HOUSE_19, KUNPENG, LIBRARY, MEMORIAL, avenueZ } from './terrain.ts'
import { Model, Skin } from './mesh.ts'
import { clamp, inside, random, shade, TAU, type V2, type V3 } from './math.ts'
import { Road, campusRoads } from './streets.ts'
import { blocksEntrance } from './collegeSites.ts'
import { GroundPlan, mountainPath, villaPath } from './grounds.ts'
import { approachEnd, bankApproach, bankAt, nearLingbo, PIER, PROMENADE, span } from './lingboPlan.ts'
import { BIO, CENTRAL, MUSEUM, STADIUM, T1, T2, T3, T4, T5, T6, type Site } from './sites.ts'

type Kind = 'cherry' | 'green' | 'cedar'
type Tree = {x:number,y:number,z:number,h:number,w:number,kind:Kind,tone:number,rotation:number}
const kinds:Kind[]=['cherry','green','cedar']
const palettes = {
  cherry:[0xffc6cd,0xf8b2bf,0xffd5d4,0xffc5cf,0xffe2da,0xf7aab7],
  green:[0x658743,0x739447,0x9eb351,0x7f9e41,0x618850,0x497451,0xafba58,0x63894c,0x436e4e],
  cedar:[0x375f49,0x4c754f,0x537758,0x366a57,0x47704a],
}

/** The closer variant adds a branching trunk and many irregular lobes.
 * The far variant shares the same size and palette to avoid a change of silhouette. */
function treeGeometry(kind:Kind,quality:number,material:T.Material) {
  const m=new Model(), rand=random(539+quality)
  const skin=kind==='cherry'?Skin.cherry:kind==='cedar'?Skin.pine:Skin.foliage
  const cherry=kind==='cherry'
  const branches=random(4928+quality)
  const cedar=kind==='cedar'
  function tuft(x:number,y:number,z:number,rx:number,ry:number,rz:number,brightness:number) {
    const c=shade(0xffffff,clamp(brightness,.48,1))
    const slices=quality===2?7:5
    const rings=quality===2?5:3
    const head=m.index()
    const phase=rand()*6.28
    for(let j=0;j<=rings;j++) {
      const a=(j/rings-.5)*Math.PI
      const lat=Math.sin(a),rr=Math.cos(a)
      for(let i=0;i<slices;i++) {
        const theta=i*TAU/slices+phase+j*.43
        const nx=rr*Math.cos(theta),nz=rr*Math.sin(theta)
        const jagged=1+rr*(rand()-.5)*(quality?.39:.28)
        const offset=rr*(rand()-.5)*.22
        const tint=shade(c,.87+lat*.125+offset*.53)
        const scale=quality===2&&cherry?.81:quality===0?1.13:.94
        m.vertex([x+nx*rx*jagged*scale,y+(lat+offset)*ry*scale,z+nz*rz*jagged*scale],[nx,lat,nz],tint,skin)
        if(j>0) {
          const left=head+slices*j+i, right=head+slices*j+(i+1)%slices
          if(j>1)m.face(left-slices,left,right-slices)
          if(j<rings)m.face(left,right,right-slices)
        }
      }
    }
    if(quality>0) {
      // Small cutouts wrap individual parts of the crown in world space.
      // Their orientations are fixed, so the branches look solid when orbiting.
      const count=quality===2?(cherry?26:cedar?7:14):(cherry?6:cedar?2:3)
      const u0=cherry?.5:0,v0=cedar?.5:0
      for(let i=0;i<count;i++) {
        const angle=i*2.399963+phase,ny=2*(i+.5)/count-1,r=Math.sqrt(1-ny*ny)
        const nx=r*Math.sin(angle),nz=r*Math.cos(angle)
        const j=.84+branches()*.25
        const p:V3=[x+nx*rx*j,y+ny*ry*j,z+nz*rz*j]
        const size=(.32+branches()*.35)*(quality===1?1.17:1)
        const k=m.index()
        const tilt=clamp(ny+(branches()-.5)*.82,-.94,.94)
        const lift=Math.sqrt(1-tilt*tilt)
        const a=angle+(branches()-.5)*2.4,si=Math.sin(a),co=Math.cos(a)
        const n:V3=[nx,ny,nz],color=shade(c,.91+.091*ny+branches()*.093)
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          m.vertex([p[0]+size*rx*(u*co-v*si*tilt),p[1]+v*size*ry*lift,p[2]+size*rz*(-u*si-v*co*tilt)],n,color,
            skin+5,u0+.25+u*.249,v0+.25+v*.249)
        }
        m.face(k,k+1,k+2)
        m.face(k,k+2,k+3)
      }
    }
  }
  if(quality===0) {
    tuft(0,.61,0,.49,kind==='cedar'?.43:.39,.49,1)
  } else {
    const trunk=0x71503e
    m.beam([0,-.08,0],[-.011,.223,.012],cherry?.029:.036,trunk,7,.021,Skin.bark)
    m.beam([-.011,.221,.012],[.024,.59,-.022],.021,trunk,6,.008,Skin.bark)
    if(kind==='cedar') {
      for(let i=0;i<6;i++){
        const radius=(.55-i*.072)*(.92+branches()*.15)
        const h=.25+i*.123
        tuft(Math.cos(i*3.2)*.04,h+.063,Math.sin(i*2.08)*.04,radius,.176,radius,.88+i*.024)
        if(quality>1)for(let j=0;j<4;j++) {
          const t=j*Math.PI/2+i*1.21
          tuft(Math.cos(t)*radius*.8,h,Math.sin(t)*radius*.8,radius*.34,.086,radius*.37,.9+i*.018)
        }
      }
    } else {
      const count=quality===2 ? (cherry?16:12) : 6
      for(let i=0;i<count;i++) {
        const t=i*2.399
        const f=i/count, radius=(.32-.21*f)*(.84+rand()*.32)
        const x=Math.cos(t)*radius,z=Math.sin(t)*radius
        const y=(cherry?.465:.42)+f*(cherry?.376:.41)+rand()*.055
        const r=(.175+.074*rand())*(quality===1?1.23:1)
        const fork:V3=[x*.48+(branches()-.5)*.061,.32+.23*f,z*.48+(branches()-.5)*.061]
        if(i<(cherry?11:8)&&quality>1) {
          m.beam([-.011+.021*f,.21+.123*f,.009-.016*f],fork,.0133,trunk,5,.0078,Skin.bark)
          m.beam(fork,[x,y,z],.0084,trunk,5,.002,Skin.bark)
          m.beam(fork,[x-z*.41,y-.048,z+x*.41],.006,trunk,5,.0015,Skin.bark)
        }
        tuft(x,y,z,r,cherry?r*.64:r*.86,r*.93,.91+rand()*.14)
        if(quality===2&&i<7)tuft(x*1.39,y-.023,z*1.39,r*.52,r*.48,r*.55,.94+rand()*.075)
      }
      tuft(.014,.842,0,.237,.163,.237,1.04)
    }
  }
  return m.chunks(material,kind)[0].mesh.geometry
}

export function plantTrees(data:CampusData,relief:Relief,plan:GroundPlan) {
  const trees:Tree[]=[],rand=random(39287)
  const mask=document.createElement('canvas')
  mask.width=2700
  mask.height=2250
  const ctx=mask.getContext('2d',{willReadFrequently:true})!
  ctx.translate(1200,810)
  ctx.fillStyle=ctx.strokeStyle='#fff'
  function path(pts:V2[],width:number,fill=false) {
    ctx.beginPath()
    for(const [x,z] of pts) ctx.lineTo(x,z)
    if(fill) {ctx.closePath();ctx.fill()}
    ctx.lineWidth=width
    ctx.stroke()
  }
  for(const [, ,pts] of data.buildings) path(pts,5,true)
  for(const [w,pts] of data.roads) path(pts,w+3.9)
  for(const [,pts] of data.grounds) path(pts,3,true)
  for(const pts of data.lake) path(pts,3,true)
  path(mountainPath,7)
  path(villaPath,7)
  path([[661,774],[663,801]],24)
  path([[665,780],[684,811]],15)
  path([[-286,289],[-286,309]],13)
  for(const [x,z,r] of [[679,721,17],[468,721,19],[-286,289,11]]) {
    ctx.beginPath()
    ctx.arc(x,z,r,0,TAU)
    ctx.fill()
  }
  ctx.fillRect(-110,-44,220,140)
  ctx.fillRect(-108,89,216,15)
  ctx.fillRect(-204,-31,115,54)
  ctx.fillRect(151,7,138,96)
  ctx.fillRect(330,152,80,92)
  path([[675,746],[680,718]],23)
  path([[684,724],[700,764]],15)
  path([[-192,160],[-232,149]],15)
  ctx.fillRect(-260,120,60,62)
  ctx.fillRect(147,533,57,34)
  path([[-110,82],[102,79],[275,95]],22)
  path([ADMIN.world(0,0),ADMIN.world(0,232)],119)
  path([GATE.world(0,-74),GATE.world(0,49)],46)
  const pixels=ctx.getImageData(0,0,mask.width,mask.height).data
  const clear=(x:number,z:number)=>!pixels[((Math.round(z)+810)*mask.width+Math.round(x)+1200)*4+3]
  // Thin only the approaches. Preserve the original random sequence for
  // the flowering trees and the mountain woodland on the far side of campus.
  const approaches:[Site,number,number,number,number][]=[
    [CENTRAL,-84,76,37,83],[CENTRAL,-12,38,75,119],[BIO,-43,35,30,85],
    [MUSEUM,-28,51,-96,22],[STADIUM,-60,60,-68,127],
    [T1,-24,24,6,35],[T2,-28,27,4,37],[T3,-33,33,0,31],[T4,-40,9,-42,-7],
    [T5,-55,55,6,27],[T5,-39,39,22,53],[T6,-28,28,5,30],
  ]
  const g=data.garden
  const avenue=campusRoads(data).filter(r=>r.name==='自强大道'&&r.pts.some(p=>p[0]< -450))
  const inPlaza=(x:number,z:number)=>{
    if(x < -800||x>137||z< -43||z>775)return false
    if(x< -234&&x> -630&&z>300&&z<660) {
      if(inside(g.lawn,x,z)||inside(g.yard,x,z))return true
      if(avenue.some(road=>road.near(x,z).distance<12.4))return true
    }
    if(x> -171&&x< -53&&z>205&&z<308)return true
    for(const [f,l,r,n,s] of approaches) {
      if(Math.abs(x-f.x)>152||Math.abs(z-f.z)>152)continue
      const [u,v]=f.local(x,z)
      if(u>l&&u<r&&v>n&&v<s)return true
    }
    return false
  }
  function add(x:number,z:number,h:number,w:number,kind:Kind,y=relief.height(x,z)) {
    // Keep the approach to the gatehouses and the view from the summit clear.
    if(z>94&&z<143&&Math.abs(x+(z-67)*.354)<11)h=Math.min(h,6.8)
    if(z>94&&z<127&&Math.abs(x-214)<11)return
    if(x>283&&x<510&&z>556&&z<721) {
      const distance=(468-x)*.532+(721-z)*.847
      const offset=(468-x)*.847-(721-z)*.532
      if(distance>0&&Math.abs(offset)<distance*.59+4) {
        h=Math.min(h,99-y-.16*distance+Math.abs(offset)*.085)
        if(h<1.2)return
        w=Math.min(h*1.16,w)
      }
    }
    const palette=palettes[kind]
    trees.push({x,y:y-.27,z,w,h,kind,tone:palette[Math.floor(rand()*palette.length)],rotation:rand()*TAU})
    if(w>2.6) plan.contact(x,z,w*.66)
  }
  // Staggered two-sided alley. Keep gaps on the three stairway sight lines.
  for(let i=-17;i<=39;i++) {
    for(const s of [-1,1]) {
      const x=i*6.83+(s>0?3:0)+1.4*rand()
      if (ARCHES.some(v=>Math.abs(x-v)<(s>0?6.1:5.2))||Math.abs(x-217)<7)continue
      const z=avenueZ(x)+s*(6.65+rand()*1.68)
      add(x,z,6.34+rand()*2.81,8.8+rand()*3.17,'cherry',AVENUE+.08)
    }
  }
  for(let i=-13;i<=13;i++) {
    const x=i*8.14+rand()*1.98
    if(ARCHES.some(v=>Math.abs(x-v)<8.8)) continue
    add(x,94+rand()*6,8+rand()*5.3,7+rand()*6,rand()<.5?'cherry':'green')
  }
  for(const side of [-1,1]) {
    for(const z of [6,22.56]) for(const x of [26.4,32,37.9])
      add(side*x,z,x===32?11:7.6+rand()*2,x===32?5.2:7.1,x===32?'cedar':z===6?'green':'cherry',LIBRARY+.96)
    for(const x of [23.5,29,34,54,61.3]) {
      for(const z of [-9,-19.85,-36,-46]) {
        if(x<33.5 && z<-14)continue
        add(side*x,z,10+rand()*7,5+rand()*4,rand()<.67?'cedar':'green',LIBRARY)
      }
    }
    for(const z of [30,43,57,69]) add(111.4*side,z,10+rand()*5,7.4+rand()*3.5,'cedar')
    for(let i=0;i<11;i++){
      const [x,z]=GATE.world(16.43*side+1.12,i*10.61-71)
      add(x,z,11.4+rand()*2.8,11.3,'green')
    }
    for(let i=0;i<13;i++){
      const [x,z]=ADMIN.world(side*(24+rand()*24),21+rand()*5)
      add(x,z,8.5+rand()*5.5,6.5+rand()*5,i%3?'green':'cedar',28)
    }
    for(let i=0;i<8;i++){
      const [x,z]=ADMIN.world(side*(30+4*i),36+rand()*7)
      add(x,z,8.3+rand()*6.2,9.6,'green')
    }
  }
  for(let i=0;i<130;i++) {
    const x=rand()*398-80,z=rand()*33+104
    if(!clear(x,z)|| Math.abs(x)<10 || x>142)continue
    const kind=rand()<.28?'cherry':'green'
    add(x,z,5+rand()*5,5+rand()*5,kind)
  }
  // Woodland gets denser on Luojia Hill. Jitter suppresses any obvious grid.
  for(let i=-1180;i<1460;i+=8)for(let j=-790;j<1400;j+=8) {
    const x=i+8*rand(),z=j+8*rand(),y=relief.height(x,z)
    if(y<.39||!clear(x,z))continue
    const near=x>-900&&x<1100&&z>-590&&z<1040
    const mountain=y>46 && x>100 && z>410
    if(!mountain && rand()>(near?.58:.28))continue
    const cedar=rand()<(mountain?.32:.2)
    const cherry=!cedar&&!mountain&&rand()<(Math.abs(x)<350&&Math.abs(z)<280?.085:.012)
    const h=(cedar?10:6.3)+rand()*(mountain?12:9)
    const w=cedar?h*.45:h*(.79+rand()*.32)
    if(inPlaza(x,z)){rand();rand();continue}
    add(x,z,h,w,cedar?'cedar':cherry?'cherry':'green',y)
  }
  // Courtyard shade, the wooded edge of Lion Hill and the two return stairs.
  for(let i=0;i<28;i++){
    const x=-108+8*i+rand()*3
    const z=-48-rand()*15
    if(clear(x,z))add(x,z,14+rand()*10,10+rand()*7,i%4?'green':'cedar')
  }
  for(const [x,z] of [[-73,21],[84,27.4]]){
    for(const side of [-1,1]){
      add(x+side*6,z,10+rand()*3.2,7.8+rand()*2,'green',LIBRARY+.6)
      add(x+side*1.8,z,7.71,5.61,'cedar',LIBRARY+.6)
    }
  }
  for(const side of [-1,1]) {
    for(let j=0;j<4;j++) {
      add(side*(44.74+rand()*2.3),[-14,-5,.3,26.7][j],9.55+rand()*4,7.7+rand()*1.3,j%2?'green':'cedar',LIBRARY+.27)
    }
    for(const u of [26,32,39]) {
      const [x,z]=ADMIN.world(side*u,38.7)
      add(x,z,5+rand()*5,5.6,'cedar')
    }
  }
  // Evergreen shrubs frame the two walks without blocking either entrance.
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      const a=side*(.48+i*.21)
      add(...MEMORIAL.world(6.12*Math.sin(a),6.12*Math.cos(a)),1.25+rand()*.76,2.1,'green')
    }
    for(let j=0;j<4;j++)add(...HOUSE_19.world(side*(3.4+j*1.41),11.18),1.37+rand()*.48,1.97,'green')
    add(...HOUSE_19.world(side*11.3,6.72),6.32,3.52,'cedar')
  }
  // Rows of cypress, broad-leaved trees and flowering courtyard trees.
  for(const side of [-1,1]){
    for(const u of [13.7+22*side,-40.6+18.4*side])
      add(...CENTRAL.world(u,72),10+rand()*3,5.4,'cedar',CENTRAL.base+.92)
    for(let j=0;j<3;j++)add(...CENTRAL.world(-18.9+side*8,6+j*15),9,7,j%2?'green':'cherry')
    add(...BIO.world(-8+side*9,10),10,9,'cherry')
    for(const f of [T1,T2,T3,T6])add(...f.world(side*(f===T3?26:20),15.5),9.3,8,'green')
    for(const i of [0,1])add(...T5.world(side*(40+10*i),17.7),10,7.6,i?'green':'cedar')
    for(let i=0;i<6;i++)add(...STADIUM.world(side*55,70+9.3*i),9,7.4,'green')
    for(const t of [0,1,2])add(...MUSEUM.world(side<0?-21-t*4.7:37+t*4.7,-10-18.2*t),10.1,7.9,t===2?'cherry':'green')
  }
  add(...MUSEUM.world(-11.7,4.94),16.6,9.21,'green',13.04)
  for(let i=0;i<6;i++)add(...MUSEUM.world(-25-i*.6,-10-i*8.7),15,12.5,'green')
  // Use the mapped trees in the quad. The line of young trees on the
  // south edge is narrow enough to see the entire lawn between their trunks.
  const extra=random(9684)
  const avoid=(x:number,z:number)=>Math.hypot(x+432,z-476)<2||
    Math.hypot(x+377,z-452)<2.5||Math.hypot(x+334,z-425)<4.4
  for(const [x,z] of g.trees) {
    if(avoid(x,z)||T5.local(x,z)[1]<19&&z<410)continue
    const young=z>565&&x> -458||Math.hypot(x+343,z-431)<23||Math.hypot(x+305,z-458)<20
    const rounded=Math.hypot(x+374,z-427)<34||Math.hypot(x+348,z-471)<26
    const h=young?4.2+extra()*2.4:rounded?5.6+extra()*1.7:8.9+extra()*4.3
    add(x,z,h,h*(young?.52:rounded?.87:.91+extra()*.16),'green',relief.meshHeight(x,z))
  }
  // Place the two avenue rows separately, leaving each opening free.
  const row=(r:Road,step:number,offset:number,h:number,kind:Kind)=>{
    const n=Math.max(1,Math.round(r.length/step))
    for(let j=0;j<n;j++){
      const [x,z]=r.point((j+.5)*r.length/n,offset)
      if(avoid(x,z)||inside(g.yard,x,z)||Math.hypot(x+393,z-332)<6.5)continue
      if(g.trees.some(p=>Math.hypot(x-p[0],z-p[1])<4.8))continue
      if(g.paths.some(([index])=>{
        const path=data.roads[index][1]
        return path.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.83)
      }))continue
      const height=h*(.87+extra()*.2)
      add(x,z,height,height*(kind==='cedar'?.41:.83+extra()*.1),kind,relief.meshHeight(x,z))
    }
  }
  g.rows.forEach((p,i)=>{
    const trees=new Road('',p,0,false)
    row(trees,i<5?7.9:9.3,0,i<5?11.6:i===5||i===8?9.8:10.1,i>=11&&i<15?'cedar':'green')
  })
  for(const west of avenue)if(west.pts[0][0]>-480){
    const n=Math.floor(west.length/8.1)
    for(let j=1;j<n;j++) {
      const s=j*8.1
      if(west.junctions.some(t=>Math.abs(s-t)<9.4)||west.crossings.some(t=>Math.abs(s-t)<4.5))continue
      const [x,z]=west.point(s,6.8)
      add(x,z,10.6+extra()*2,10.4,'green',relief.meshHeight(x,z))
    }
  }
  // Replace the scattered trees on the former beach with two plane-tree
  // rows. Do this after campus planting to preserve its random sequence.
  const original=trees.length
  for(let i=-17;i<=17;i++) {
    const u=i*8.21+.75*extra(),{wall,road}=bankAt(u)
    if(Math.abs(u+65)>10&&Math.abs(u+80)>2.5)
      add(...PIER.world(u,road+6.36),11.6+extra()*4,10.6+extra()*3,'green',PROMENADE)
    if(Math.abs(u)>9&&Math.abs(u+71)>5.1&&road-wall>9.68)
      add(...PIER.world(u,wall+.53),10.4+extra()*3.63,9.2+extra()*3,'green',PROMENADE)
  }
  const beforeSquare=trees.length
  const squareTrees:[number,number,number,number,Kind][]=[
    [-6.2,10.36,9.4,8.2,'green'],[-6.55,-2.8,8.5,8.46,'cherry'],
    [-3.72,-8.09,11.61,9.5,'green'],[.33,-7.58,8.2,8.6,'cherry'],
    [7.22,2.34,7.4,6.9,'cherry'],[9.69,4.65,6.59,5.72,'green'],
    [5.34,-6.3,8.5,7.67,'green'],[11.18,-4.81,9.82,8.86,'cherry'],
  ]
  for(const [u,v,h,w,kind] of squareTrees) {
    const [x,z]=KUNPENG.world(u,v)
    add(x,z,h,w,kind,relief.meshHeight(x,z)+.37)
  }
  return trees.filter(({x,z},i)=>{
    if(i<beforeSquare&&x> -243&&x< -181&&z>82&&z<139&&inside(data.kunpeng.paving,x,z))return false
    if(i<original&&nearLingbo(x,z)){
      const [u,v]=PIER.local(x,z)
      if(Math.abs(u)<=span&&v<bankAt(u).road+13)return false
      if(Math.abs(u)>span&&Math.abs(u)<approachEnd&&v<bankApproach(u).rear+1)return false
    }
    return !blocksEntrance(x,z)
  })
}

export class Forest {
  private entries: {pos:T.Vector3, transform:T.Matrix4, color:T.Color,kind:Kind}[]
  private meshes:Record<Kind,T.InstancedMesh[]>
  private origin=new T.Vector3(1e6,0,0)
  private forward=new T.Vector3()
  private previousFov=0
  private previousFast=false
  private frustum=new T.Frustum()
  private clipSpace=new T.Matrix4()
  private sphere=new T.Sphere()
  constructor(scene:T.Scene,material:T.Material,trees:Tree[]) {
    this.meshes={green:[],cherry:[],cedar:[]}
    this.entries=trees.map(t=>{
      const transform=new T.Matrix4().makeRotationY(t.rotation)
      transform.scale(new T.Vector3(t.w,t.h,t.w))
      transform.setPosition(t.x,t.y,t.z)
      const color=new T.Color().setRGB((t.tone>>16)/255,((t.tone>>8)&255)/255,(t.tone&255)/255)
      return {transform,color,pos:new T.Vector3(t.x,t.y+t.h/2,t.z),kind:t.kind}
    })
    for (const kind of kinds) {
      const count=trees.filter(t=>t.kind===kind).length
      for(let l=0;l<3;l++) {
        const mesh=new T.InstancedMesh(treeGeometry(kind,l,material),material,count)
        mesh.name=kind+' / '+l
        mesh.frustumCulled=false
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        this.meshes[kind].push(mesh)
        scene.add(mesh)
      }
    }
  }
  update(camera:T.PerspectiveCamera,light?:T.OrthographicCamera,fast=false) {
    const direction=camera.getWorldDirection(new T.Vector3())
    const fov=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.hypot(camera.aspect,1))
    if(!light&&this.previousFast===fast && this.origin.distanceToSquared(camera.position)<36 && this.forward.dot(direction)>.998 && Math.abs(fov-this.previousFov)<.027)return
    this.origin.copy(camera.position)
    if(light)this.origin.x+=1e6
    this.forward.copy(direction)
    this.previousFov=fov
    this.previousFast=fast
    const view=light??camera
    this.frustum.setFromProjectionMatrix(this.clipSpace.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
    const delta=new T.Vector3()
    const far=fast?Math.max(665,camera.position.y*2.2+480):Math.max(1120,camera.position.y*2.2+680)
    for(const kind of kinds) for(const mesh of this.meshes[kind])mesh.count=0
    for (const {pos,transform,color,kind} of this.entries) {
      delta.subVectors(pos,camera.position)
      if(!light&&delta.lengthSq()>far*far)continue
      const distance=delta.length()
      this.sphere.center.copy(pos)
      this.sphere.radius=light?19:20+distance*.098
      if(!this.frustum.intersectsSphere(this.sphere))continue
      const close=kind==='cherry'?(fast?33:104):(fast?22:75)
      const mid=kind==='cherry'?(fast?313:440):(fast?181:306)
      const level=light ? (distance<mid ? 1 : 0) : distance<close?2:distance<mid?1:0
      const mesh=this.meshes[kind][level]
      mesh.setMatrixAt(mesh.count,transform)
      mesh.setColorAt(mesh.count,color)
      mesh.count++
    }
    for(const kind of kinds) for(const mesh of this.meshes[kind]) {
      mesh.visible=mesh.count>0
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
    }
  }
}
