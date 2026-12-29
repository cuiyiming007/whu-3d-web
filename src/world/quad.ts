import { Model, Skin } from './mesh.ts'
import { TAU, random, type V2, type V3 } from './math.ts'
import { Road } from './streets.ts'
import { blooms, planting, strip, surfaceArea } from './planting.ts'
import { bench, visitor } from './grounds.ts'
import { sides } from './details.ts'
import { pave } from './pavement.ts'
import type { CampusData, Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

const granite=0xd9cfc1
const paving=0xddd6c9
const at=(r:Relief,[x,z]:V2,dy:number):V3=>[x,r.meshHeight(x,z)+dy,z]
const close=(p:V2[])=>[...p,p[0]]
const path=(pts:V2[])=>new Road('',pts,0,false)

/** The eastern path has individual stepping stones rather than an asphalt strip. */
function steps(m:Model,r:Relief,way:Road,a:number,b:number) {
  const n=Math.round((b-a)/.91)
  for(let i=0;i<n;i++){
    const t=a+(b-a)*i/n,u=a+(b-a)*(i+.84)/n
    pave(m,r,[way.point(t,-.89),way.point(t,.89),way.point(u,.89),way.point(u,-.89)],
      .064,i%5===1?0xcbbca6:granite,Skin.plain)
  }
}

/** Open, gently curved pergola beside Technology Road. The inner and outer
 * eaves use the same measured arc as the walk through the colonnade. */
function colonnade(m:Model,r:Relief,route:Road,surface:WalkingSurface) {
  const n=12
  const pt=(s:number,v:number,h:number)=>at(r,route.point(s,v),h)
  const columns=0xe3d8bc
  const cap=0x83664d
  for(let i=0;i<n;i++) {
    const a=route.length*i/n,b=route.length*(i+1)/n
    for(const side of sides) {
      const v=side*1.38
      for(const h of [3,3.24])m.beam(pt(a,v,h),pt(b,v,h),.173,cap,4)
      if(i===0||i%2===0||i===n-1) {
        const [x,z]=route.point(i===n-1?b:a,v)
        const base=r.meshHeight(x,z)
        m.column(x,base,z,.241,3.12,columns,10,.195,Skin.stone)
        for(const offset of [0,2.8])m.column(x,base+offset,z,.29,.26,0xbfb095,10)
        surface.obstacle(x,z,.26)
      }
    }
    for(let j=0;j<5;j++){
      const t=a+(b-a)*j/5
      m.beam(pt(t,-1.99,3.49),pt(t,1.99,3.49),.104,j%3===1?0xac8960:0x977758,4)
    }
  }
  strip(m,r,route,-1.87,1.87,.084,0xc6b299)
}

export function quadGround(m:Model,data:CampusData,r:Relief,surface:WalkingSurface) {
  const g=data.garden
  for(const [i,[index,style]] of g.paths.entries()){
    const road=path(data.roads[index][1])
    if(style==='pergola'){colonnade(m,r,road,surface);continue}
    const glassWalk=style==='nursery'
    const half=style==='spine'?1.72:style==='sweep'?1.79:style==='wide'?1.57:glassWalk?.89:1.06
    if(style==='east') {
      const [p,q]=[road.near(-308.4,441.1).s,road.near(-308.3,478.9).s].sort((a,b)=>a-b)
      steps(m,r,road,0,p)
      steps(m,r,road,q,road.length)
      for(let i=1;i<road.pts.length;i++){
        const a=road.along[i-1],b=road.along[i]
        if(a<p-.01||b>q+.01)continue
        pave(m,r,[road.point(a,-half),road.point(b,-half),road.point(b,half),road.point(a,half)],.06,paving,Skin.paving)
      }
    } else if(style==='stones') {
      steps(m,r,road,0,road.length)
    } else {
      strip(m,r,road,-half,half,.054+(i%4)*.004,glassWalk?0xcbbca3:paving)
    }
  }
  for(const [i,pts] of g.plazas.entries())surfaceArea(m,r,pts,.075+.001*i,i===0?0xcfc7b6:granite)
  const colours=[0x466738,0x775335,0x82543d,0x6f7b35,0x4f7139,0x637e35,0x6b7b37,0x536e41,0x65814a,0x759541]
  for(const [i,p] of g.beds.entries()){
    const h=i===0?.89:i===1?.64:i===2?.56:.49
    planting(m,r,p,h,colours[i],0xbda992,i!==1&&i!==2)
    if(i===1||i===2)blooms(m,r,path(close(p)),0,h+.031,0xbd695a,Math.round(p.length*1.6),.21)
  }
  // Raised circle and another curved border flanking the broad, S-shaped
  // granite plaza. Two courses of darker inset paving follow its curves.
  const circle=(x:number,z:number,radius:number)=>Array.from({length:32},(_,i):V2=>
    [x+radius*Math.cos(i*TAU/32),z+radius*Math.sin(i*TAU/32)])
  surfaceArea(m,r,circle(-333.73,424.78,7.03),.081,granite)
  surfaceArea(m,r,circle(-460.9,544.5,5.27),.087,0x8fab51,Skin.foliage)
  surfaceArea(m,r,circle(-540.3,590.1,7.13),.085,granite)
  const arcs:V2[][]=[
    [[-451.8,536.3],[-450.4,532.2],[-448.1,529.2],[-444.3,526.8],[-439.3,525.4],[-435,525.1]],
    [[-427,529.4],[-421.2,526.7],[-416.3,523.4],[-413.4,519.7],[-410.4,513.7],[-406.4,509.7]],
    [[-430.2,496.1],[-429.1,499.1],[-425.7,502.6],[-419.9,505.4],[-414.5,506.7],[-408.2,506.7]],
    [[-484.8,561.7],[-486.4,563.5],[-490.1,568.6],[-492.1,573.3],[-494.2,582.3]],
  ]
  for(const arc of arcs) for(const offset of [0,1.1])strip(m,r,path(arc),offset-.17,offset+.17,.104,0xa58374)
  for(const [x,z,a] of [[-418.5,542.4,3.3],[-432.1,541.7,3.31],[-444.7,540.5,3.63],[-405.7,532.9,-1.7]]) {
    m.at(x,r.meshHeight(x,z)+.086,z,a,()=>bench(m,0,0,0))
    for(const d of [-.8,0,.8])surface.obstacle(x+Math.cos(a)*d,z-Math.sin(a)*d,.31)
  }
  // Slender path lights are set in the turf beside the walks.
  for(const [x,z] of [[-349,420],[-356.4,436.7],[-383,456.8],[-419.1,463.4],[-426.8,491],
    [-394,502],[-370,488.5],[-356.8,482.9],[-338,457.5],[-327.5,426],[-313,435.2],
    [-315.6,500.6],[-345.6,528.6],[-340.9,555.7],[-359,511.8],[-465,557.8],[-494,567.8],
    [-470,516.2],[-440.5,468.3],[-508,598.8],[-459,464.2]]){
    const y=r.meshHeight(x,z)
    m.column(x,y-.06,z,.066,3.53,0x40574f,6,.045)
    m.column(x,y+3.4,z,.082,.19,0xfff0bb,8,.326)
    m.column(x,y+3.58,z,.36,.112,0x58675d,8,.17)
    surface.obstacle(x,z,.085)
  }
}

/** Readers sit in pairs along the edges, leaving the centre of the lawn open. */
function reader(m:Model,x:number,y:number,z:number,a:number,c:number) {
  const trouser=0x454d5a
  m.at(x,y,z,a,()=>{
    m.ellipsoid(0,.34,0,.24,.29,.174,c,7,4)
    m.ellipsoid(0,.792,.078,.151,.188,.156,0xe2ac81,8,4)
    m.ellipsoid(0,.864,.04,.171,.173,.174,0x3b3836,8,4)
    for(const s of sides){
      m.beam([s*.135,.139,.015],[s*.35,.23,.276],.099,trouser,6)
      m.beam([s*.35,.23,.276],[-s*.171,.077,.55],.081,trouser,6)
      m.beam([s*.201,.493,.035],[s*.22,.295,.25],.068,c)
      m.beam([s*.22,.295,.25],[s*.146,.383,.421],.057,0xd09873)
      m.quad([0,.36,.36],[.209*s,.4,.36],[.209*s,.5,.59],[0,.46,.59],0xf1eddb)
    }
  })
}

export function quadVisitors(m:Model,r:Relief) {
  const colours=[0x346880,0xca8b36,0x9f4738,0xfbedd7,0xc4cdd2,0x396450,0x916260]
  const rand=random(295)
  for(const [i,[x,z]] of [[-354,459],[-326,451.5],[-370,473.8],[-401.7,485.3],[-393.6,466.2],
    [-416.6,477.6],[-385.8,487],[-346.1,535.8],[-370.2,542],[-405.6,561.2],
    [-385.5,576.3],[-363.1,495.7],[-352.9,502.6],[-393.4,527.3],[-436,552.6]].entries()) {
    const a=rand()*TAU
    reader(m,x,r.meshHeight(x,z)+.025,z,a,colours[i%7])
    if(i%4!==0){
      const u=x+Math.sin(a)*1.51,v=z+Math.cos(a)*1.51
      reader(m,u,r.meshHeight(u,v)+.025,v,a+Math.PI+.14,colours[(i+3)%7])
    }
  }
  for(const [i,[x,z]] of [[-328,425],[-338.9,422.3],[-363.1,412],[-363.9,439.3],[-379,451.6],
    [-394.3,453.1],[-395.6,452.8],[-423.8,464.3],[-428.6,480.7],[-452.7,514.3],[-442.3,528.9],
    [-426.7,537.2],[-424.6,537.6],[-413.3,522.7],[-416.1,510.5],[-414.3,512],[-447.7,510],
    [-358.1,512.2],[-343.6,525],[-337.4,466.8],[-428.9,506.7]].entries())
    visitor(m,x,r.meshHeight(x,z)+.089,z,1.43*rand()+i,colours[i%7])
}
