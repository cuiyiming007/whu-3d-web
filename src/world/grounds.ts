import { Model, Skin } from './mesh.ts'
import { middleRoad } from './middleLanePlan.ts'
import { atSquareBend, squareWidths, streetPlan } from './streetPlan.ts'
import { upperRoad } from './villaLanePlan.ts'
import { sidePath } from './enlaiPlan.ts'
import { ShapeUtils, Vector2 } from 'three'
import { faculties } from './collegeSites.ts'
import { clockAxis, well } from './humanitiesPlan.ts'
import { besideRect, pave } from './pavement.ts'
import { cell, TOWER, xs, zs } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'
import { boundsOf, random, type V2, type V3 } from './math.ts'
import { ADMIN, AVENUE, GATE, LIBRARY, Relief, avenueZ, type CampusData } from './terrain.ts'
import { mountainPath } from './summitPlan.ts'
import { band, light, sides, stone } from './details.ts'

// A plan texture keeps the many footpaths attached to the relief, even at crossroads.
export class GroundPlan {
  canvas=document.createElement('canvas')
  ctx:CanvasRenderingContext2D
  private softShadow=document.createElement('canvas')
  constructor(data:CampusData) {
    this.canvas.width=this.canvas.height=2048
    this.ctx=this.canvas.getContext('2d',{alpha:false,willReadFrequently:true})!
    this.softShadow.width=this.softShadow.height=48
    const contact=this.softShadow.getContext('2d',{willReadFrequently:true})!
    const shadow=contact.createRadialGradient(24,24,0,24,24,24)
    shadow.addColorStop(0,'rgba(24,46,31,.57)')
    shadow.addColorStop(.53,'rgba(38,59,34,.29)')
    shadow.addColorStop(1,'rgba(36,66,41,0)')
    contact.fillStyle=shadow
    contact.fillRect(0,0,48,48)
    const ctx=this.ctx
    ctx.fillStyle='#a9bd71'
    ctx.fillRect(0,0,2048,2048)
    ctx.translate(940,640)
    ctx.lineJoin=ctx.lineCap='round'
    const path=(points:V2[])=>{
      ctx.beginPath()
      for(const [x,y] of points) ctx.lineTo(x,y)
    }
    const rand=random(212)
    // Small glades interrupt the canopy. Colour is season-adjusted in the material.
    for(let i=0;i<4150;i++) {
      ctx.fillStyle=['#b5c67a','#9db563','#b0c575','#9fba69'][Math.floor(rand()*4)]
      ctx.beginPath()
      ctx.ellipse(rand()*2048-940,rand()*2048-640,rand()*38+5,rand()*27+6,rand()*4,0,Math.PI*2)
      ctx.fill()
    }
    const g=data.garden
    path(g.lawn)
    const grass=ctx.createLinearGradient(-413,372,-371,594)
    grass.addColorStop(0,'#96b762')
    grass.addColorStop(.49,'#a0bf63')
    grass.addColorStop(1,'#95b65c')
    ctx.fillStyle=grass
    ctx.fill()
    ctx.save()
    ctx.clip()
    // Low contrast mowing stripes across the glade, beneath the shadow map.
    ctx.rotate(-.43)
    ctx.fillStyle='#f0ea8820'
    for(let i=-430;i<1040;i+=17)ctx.fillRect(-850,i,1000,8.5)
    ctx.restore()
    for(const [name,pts] of data.grounds) {
      if(name==='九一二操场'||name==='落英湖')continue
      path(pts)
      ctx.fillStyle=({soccer:'#91af65',basketball:'#bd937a',tennis:'#70a093',volleyball:'#c89470',plaza:'#dbcdb6',桂园操场:'#568e83',梅园小操场:'#bd9974'} as Record<string,string>)[name] ?? '#b59976'
      ctx.fill()
    }
    const paths=new Set(g.paths.map(([i])=>i))
    for (const pass of [0,1]) for (const [i,[width,pts]] of data.roads.entries()) {
      if(paths.has(i))continue
      const line=streetPlan(middleRoad(upperRoad(pts))),pad=pass?0:1.6
      ctx.strokeStyle=pass ? (width<4?'#e3d4b6':width>6?'#aaa99b':'#c5bca9') : (width<4?'#b3b07e':'#dfd2b7')
      if(atSquareBend(line)){
        // Keep the distant ground texture under the narrowing stone lane.
        for(let j=1;j<squareWidths.length;j++){
          path([line[j-1],line[j]])
          ctx.lineWidth=2*Math.min(squareWidths[j-1],squareWidths[j])+pad
          ctx.stroke()
        }
        path(line.slice(squareWidths.length-1))
      }else path(line)
      ctx.lineWidth=width+pad
      ctx.stroke()
    }
    for(const [area,color] of [[g.forecourt,'#c5beb2'],[g.yard,'#d6c7ac']] as const) {
      path(area)
      ctx.fillStyle=color
      ctx.fill()
    }
    for(const p of [...g.plots,...g.beds,g.traffic_island,...g.islands.map(a=>a[0])]){
      path(p)
      ctx.fillStyle='#718c46'
      ctx.fill()
    }
    for (const [id, ,pts] of data.buildings) {
      path(pts)
      ctx.closePath()
      for(const hole of data.courts[id]??[]){
        ctx.moveTo(...hole[0])
        for(const pt of hole)ctx.lineTo(...pt)
        ctx.closePath()
      }
      ctx.fillStyle='#a0967e'
      ctx.fill('evenodd')
      ctx.lineWidth=4
      ctx.strokeStyle='#837b5a'
      ctx.stroke()
    }
    ctx.fillStyle='#ddd0b6'
    ctx.fillRect(-108,-43,216,76)
    ctx.fillRect(-108,67,216,8)
    ctx.fillRect(152,30,136,34)
    ctx.beginPath()
    ctx.arc(468,721,3.8,0,Math.PI*2)
    ctx.fill()
    const forest=ctx.createRadialGradient(TOWER.x,TOWER.z,5.82,TOWER.x,TOWER.z,8.67)
    forest.addColorStop(0,'#95805a')
    forest.addColorStop(.46,'#a98f67')
    forest.addColorStop(1,'#887d4e00')
    ctx.fillStyle=forest
    ctx.beginPath()
    ctx.arc(TOWER.x,TOWER.z,8.67,0,Math.PI*2)
    ctx.fill()
    // An interpretive walk from the ridge to the water tower and the houses.
    ctx.lineWidth=3.6
    ctx.strokeStyle='#d4bd98'
    const towerPath:V2[]=[[676,725],[675.41,729],[675,731]]
    for(const pts of [mountainPath,villaPath,towerPath]) {
      path(pts)
      ctx.stroke()
    }
    this.canvas.dataset.role='plan'
  }
  contact(x:number,z:number,r:number) {
    if(x+r< -940||z+r< -640||x-r>1108||z-r>1408)return
    this.ctx.drawImage(this.softShadow,x-r,z-r,r*2,r*2)
  }
}
export { mountainPath }
export const villaPath:V2[]=[[679,733],[675,742.3],[680,757],...sidePath,[661.9,780]]

/** Split the relief into frustum-cullable tiles. Adjacent tiles use the same
 * sampled vertices, including on the denser bands around the two summits. */
export function* terrainTiles(relief:Relief,includeWater:boolean,data:Pick<CampusData,'moon'|'grounds'>) {
  const jian=data.grounds.find(([name])=>name==='落英湖')![1].slice(0,-1)
  // Carve along grid lines, then triangulate only the dry area between
  // each opening and the actual bank. No cell may bridge a narrow inlet.
  const gaps=[data.moon.bank,jian].map(bank=>{
    const {l,r,n,s}=boundsOf(bank)
    return {bank,left:cell(xs,l),right:cell(xs,r)+1,back:cell(zs,n),front:cell(zs,s)+1}
  })
  const vec=(p:V2)=>new Vector2(...p)
  for(const {bank,left,right,back,front} of gaps) {
    const m=new Model()
    const frame:V2[]=[[xs[left],zs[back]],[xs[left],zs[front]],[xs[right],zs[front]],[xs[right],zs[back]]]
    const points=[...frame,...bank]
    for(const f of ShapeUtils.triangulateShape(frame.map(vec),[bank.map(vec)])){
      pave(m,relief,f.map(i=>points[i]),0,0xffffff,Skin.terrain)
    }
    yield m
  }
  const court=faculties.humanities
  const row=xs.length
  const heights=relief.heights
  const step=36
  for(let v=0;v<zs.length-1;v+=step) for(let u=0;u<row-1;u+=step) {
    const m=new Model()
    const infill:V2[][]=[]
    const cols=Math.min(step+1,row-u)
    for(let j=v;j<=Math.min(v+step,zs.length-1);j++) {
      const z=zs[j]
      for(let i=u;i<u+cols;i++){
        const x=xs[i],k=j*row+i
        const l=Math.max(i-1,0),r=Math.min(i+1,row-1)
        const b=Math.max(j-1,0),a=Math.min(j+1,zs.length-1)
        const dx=(heights[j*row+l]-heights[j*row+r])/(xs[r]-xs[l])
        const dz=(heights[b*row+i]-heights[a*row+i])/(zs[a]-zs[b])
        const scale=1/Math.hypot(dx,1,dz)
        m.vertex([x,heights[k],z],[dx*scale,scale,dz*scale],0xffffff,Skin.terrain,x,z)
        if(i>u&&j>v) {
          if(gaps.some(g=>i>g.left&&i<=g.right&&j>g.back&&j<=g.front))continue
          const index=(j-v)*cols+i-u, prior=index-cols
          // Two below-grade courts face the 9·12 field. Trim just the
          // intersecting cells, preserving the driveway and the road above.
          if(Math.abs(x-court.x)<52&&Math.abs(z-court.z)<46){
            const [a,b]=court.local(x-2.5,z-2.5),d=Math.abs(a-clockAxis)
            if(d>well.l-3.6&&d<well.r+3.6&&b>well.b-3.6&&b<well.f+3.6){
              const pts:V2[]=[[xs[i-1],zs[j-1]],[xs[i-1],z],[x,z],[x,zs[j-1]]]
              const plan=pts.map(p=>court.local(...p)),s=a<clockAxis?-1:1
              for(const p of besideRect(plan,clockAxis+s*(s<0?well.r:well.l),clockAxis+s*(s<0?well.l:well.r),well.b,well.f))
                infill.push(p.map(q=>court.world(...q)))
              continue
            }
          }
          m.face(prior-1,index-1,prior)
          m.face(index-1,index,prior)
        }
      }
    }
    for(const p of infill)pave(m,relief,p,0,0xffffff,Skin.terrain)
    yield m
  }
  if(includeWater) {
    const lake=new Model()
    lake.slab(0,-.18,0,15000,15000,0x72b6b6,Skin.water)
    yield lake
  }
}

export function lamp(m:Model,x:number,y:number,z:number) {
  const iron=0x324947
  m.column(x,y,z,.225,.33,iron,8,.18)
  m.column(x,y+.23,z,.128,3.73,iron,8,.072)
  m.column(x,y+3.92,z,.295,.25,iron,8,.18)
  m.ellipsoid(x,y+4.44,z,.343,.39,.343,0xffefbd,9,6)
  m.column(x,y+4.72,z,.247,.16,iron,8,.063)
  m.detail(()=>{
    m.column(x,y+.7,z,.134,.084,band,8)
    m.column(x,y+3.65,z,.142,.082,band,8)
  })
}

export function bench(m:Model,x:number,y:number,z:number) {
  for(const s of sides){
    m.box(x+s*.78,y,z,.14,.43,.56,0x53625a)
    m.box(x+s*.78,y,z-.264,.096,.95,.11,0x53625a)
  }
  for(let i=0;i<4;i++) m.box(x,y+.43,z-.21+i*.14,2.09,.08,.123,0xa3734a)
  for(let i=0;i<3;i++) m.box(x,y+.56+i*.149,z-.236,2.09,.12,.072,0x916544)
}

export function bicycle(m:Model,c:number,basket=true) {
  const metal=0x414749,tyre=0x353939
  for(const s of sides) {
    const hub=s*.536
    const p=(a:number):[number,number,number]=>[0,.337+.314*Math.sin(a),hub+.314*Math.cos(a)]
    for(let k=0;k<14;k++){
      const a=k*Math.PI/7
      m.beam(p(a),p(a+Math.PI/7),.024,tyre,4)
      if(k%2===0)m.beam(p(a),[0,.337,hub],.008,0xa4a7a1,3)
    }
  }
  m.beam([0,.34,-.536],[0,.31,-.015],.03,metal,4)
  m.beam([0,.34,-.536],[0,.79,-.174],.024,c,4)
  m.beam([0,.31,-.015],[0,.94,-.206],.026,c,4)
  m.beam([0,.31,-.015],[0,.74,.394],.04,c,4)
  m.beam([0,.337,.536],[0,1.012,.347],.025,metal,4)
  m.beam([-.254,1.022,.347],[.254,1.022,.347],.024,tyre,5)
  m.box(0,.911,-.205,.19,.075,.237,tyre)
  if(basket)m.box(0,.71,.615,.35,.207,.264,metal,Skin.grille)
}

export function visitor(m:Model,x:number,y:number,z:number,angle:number,col:number) {
  m.at(x,y,z,angle,()=>{
    for (const s of sides) {
      m.beam([s*.133,.09,s*.12],[s*.105,.75,0],.09,0x485060,6,.106)
      m.beam([s*.24,1.26,0],[s*.279,.79,-s*.11],.096,col,7,.068)
      m.detail(()=>{
        m.ellipsoid(s*.13,.067,s*.12+.057,.093,.085,.145,0x3d3834,7,3)
        m.ellipsoid(s*.28,.78,-s*.11,.068,.094,.068,0xb87e55,6,3)
      })
    }
    m.column(0,.73,0,.24,.6,col,8,.22)
    m.ellipsoid(0,1.24,0,.24,.137,.23,col,6,3)
    m.ellipsoid(0,1.52,0,.179,.225,.185,0xe4ae80,7,4)
    m.ellipsoid(0,1.59,-.026,.195,.19,.205,0x403932,7,4)
    m.detail(()=>m.ellipsoid(0,1.02,-.197,.184,.259,.11,0x675448,7,4))
  })
}

export function streetLife(relief:Relief, surface:WalkingSurface) {
  const m=new Model(),blocks=new Map<string,Model>()
  function seat(x:number,z:number) {
    for(const dx of [-.8,-.4,0,.4,.8])surface.obstacle(x+dx,z,.29)
  }
  // Separate groups keep the benches and people on the other side of campus
  // out of the draw list when looking down an alley or standing at a gate.
  const local=(x:number,z:number)=>{
    const key=Math.round(x/70)+','+Math.round(z/62)
    if(!blocks.has(key))blocks.set(key,new Model())
    return blocks.get(key)!
  }
  // Paved pedestrian edges, curbs and an asphalt carriageway on Sakura Avenue.
  const path=(x:number,off:number,y:number):V3=>[x,AVENUE+y,avenueZ(x)+off]
  for(let x=-112;x<264;x+=4) {
    const ribbons=[
      [-9,-4.16,.175,0xe2cfaa,Skin.paving],[-4.16,4.16,.07,0xa49e91,Skin.road],
      [4.16,8,.175,0xe3d1b5,Skin.paving],
    ]
    for (const [a,b,y,color,skin] of ribbons) m.quad(path(x,b,y),path(x+4,b,y),path(x+4,a,y),path(x,a,y),color,skin,4,b-a)
    for (const s of sides) {
      const a=s*4.16
      m.quad(path(x,a,.07),path(x+4,a,.07),path(x+4,a,.213),path(x,a,.213),band)
      m.quad(path(x,a+.11,.213),path(x+4,a+.11,.213),path(x+4,a-.11,.213),path(x,a-.11,.213),light)
    }
  }
  for(const x of [-54,0,54]) {
    m.slab(x,AVENUE+.049,71,7.8,8.8,0xdfd0b6,Skin.paving)
    const z=avenueZ(x)
    for(const s of sides) {
      m.column(x+s*3.11,AVENUE+.105,z-5,.176,.71,0x6d716b,8)
      m.column(x+s*3.11,AVENUE+.74,z-5,.18,.066,bronzeAccent,8)
      surface.obstacle(x+s*3.11,z-5,.18)
    }
  }
  for(let i=-5;i<12;i++) {
    const x=i*22.2+9.1,z=avenueZ(x)
    lamp(m,x,AVENUE+.176,z-4.98)
    surface.obstacle(x,z-4.98,.15)
    if(i%2===0&&i<5) {
      m.at(x+4,AVENUE+.179,z+6.95,Math.PI,()=>bench(m,0,0,0))
      seat(x+4,z+6.95)
    }
  }
  for(const s of sides) {
    for(const x of [10,38]) {
      lamp(m,x*s,LIBRARY+.06,27)
      bench(m,x*s+2.63,LIBRARY+.06,27)
      surface.obstacle(x*s,27,.15)
      seat(x*s+2.63,27)
    }
    {
      const x=s*32,z=22.56
      m.box(x,LIBRARY+.04,z,17,.43,3.51,stone,Skin.stone)
      m.box(x,LIBRARY+.47,z,17.17,.18,3.59,light)
      m.box(x,LIBRARY+.65,z,16.45,.54,3,0x688044,Skin.foliage)
    }
    const admin=local(ADMIN.x,ADMIN.z)
    admin.at(ADMIN.x,28,ADMIN.z,ADMIN.yaw,()=>lamp(admin,s*26.968,.086,28.019))
  }
  const rand=random(511)
  const clothes=[0x274b68,0xb2573e,0xd69144,0x6389a5,0xe7cdb4,0xebe1cc,0xcc8b90,0x4a6163]
  for(let i=0;i<47;i++) {
    const x=rand()*208-104,z=avenueZ(x)+(rand()>.5?1:-1)*(1+rand()*4.48)
    visitor(local(x,z),Math.abs(x)<1.35?x+2.96:x,AVENUE+.12,z,rand()*6.28,clothes[i%clothes.length])
  }
  for(let i=0;i<28;i++){
    const x=rand()*91-45,z=9+rand()*11
    if(x< -33&&z>10)continue
    visitor(local(x,z),Math.abs(x)<1.35?x+2.96:x,LIBRARY+.08,z,rand()*6.28,clothes[i%clothes.length])
  }
  for(let i=0;i<18;i++){
    const [x,z]=ADMIN.world(rand()*29-14.5,29.122+rand()*4.214)
    visitor(local(x,z),x,relief.height(x,z)+.1,z,rand()*6.28,clothes[i%clothes.length])
  }
  // Leave a clear view of the central inscription through the photo groups.
  for(const [i,[u,v,a]] of [[-4.8,2.1,.4],[-5.8,2.6,1.11],[-5.15,6.7,3.05],
    [7.95,.43,-2.3],[8.5,4.7,-2.5],[6,9.8,-1.9],[-8.9,13.2,2.9],[-7.7,13.6,-2.9],
    [3.72,17,.56],[-5,22.4,3.6],[-4.04,22.5,2.58],[9.1,23.8,1.43]].entries()){
    const [x,z]=GATE.world(u,v)
    visitor(local(x,z),x,relief.height(x,z)+.11,z,GATE.yaw+a,clothes[i%clothes.length])
  }
  return [m,...blocks.values()]
}
const bronzeAccent=0xcfac73
