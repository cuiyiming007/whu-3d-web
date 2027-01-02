import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin } from './mesh.ts'
import { lerp, TAU, type V3 } from './math.ts'
import { sides } from './details.ts'
import { inscription } from './mottoPlan.ts'
import { mottoCuts } from './mottoCuts.ts'

const {half,toe,tail,bottom,top,panel,near,far,lip,lamp,lightZ}=inscription
const granite=0xcecbc5,edge=0xada89e,bed=0xbeb9b3
const run=near-far,rise=top-bottom,length=Math.hypot(run,rise)
const point=(x:number,y:number,depth:number):V3=>[
  x,lerp(bottom,top,y)+lip-depth*run/length,
  lerp(near,far,y)-depth*rise/length,
]

// The lettering is cut into the sloping slab. Cut holes in the pale
// surface, keep the islands inside the strokes, and return the dark sides to
// a slightly recessed floor. Coordinates run upward in the face plane.
function letters(m:Model){
  const widths=[0,448,854,1225,1700]
  const groove=.019
  const at=(v:Vector2,d:number)=>point(panel*(v.x/850-1),1+v.y/820,d)
  function fill(frame:Vector2[],holes:Vector2[][],d:number,ink:number){
    const faces=ShapeUtils.triangulateShape(frame,holes)
    const vertices=frame.concat(...holes).map(p=>at(p,d))
    for(const [a,b,c] of faces)m.tri(vertices[a],vertices[b],vertices[c],ink,Skin.granite)
  }
  function cut(ring:Vector2[],island:boolean){
    const n=ring.length
    const path=ShapeUtils.isClockWise(ring)===island?ring.slice().reverse():ring
    for(let j=0;j<n;j++){
      const a=path[j],b=path[(j+1)%n]
      m.quad(at(a,0),at(a,groove),at(b,groove),at(b,0),0x3a4146,Skin.carving)
    }
  }
  for(const [i,glyph] of mottoCuts.entries()){
    const x=widths[i%4],u=widths[i%4+1],t=i<4?0:-398,b=i<4?-398:-820
    const contour=[new Vector2(x,t),new Vector2(x,b),new Vector2(u,b),new Vector2(u,t)]
    const outlines=glyph.map(stroke=>stroke.map(coords=>{
      const v:Vector2[]=[]
      for(let j=0;j<coords.length;j+=2)v.push(new Vector2(coords[j],-coords[j+1]))
      return v
    }))
    fill(contour,outlines.map(g=>g[0]),0,granite)
    for(const [rim,...holes] of outlines){
      fill(rim,holes,groove,0x444949)
      cut(rim,false)
      for(const h of holes){
        fill(h,[],0,granite)
        cut(h,true)
      }
    }
  }
}

function groundLight(m:Model){
  m.column(0,.002,0,.159,.01,0x727672,28,.156,Skin.metal)
  m.column(0,.012,0,.139,.004,0x566e74,28,.133,Skin.lacquer)
  m.column(0,.016,0,.088,.002,0x769292,24,.088,Skin.lacquer)
  for(let i=0;i<6;i++){
    const x=Math.sin(i*TAU/6),z=Math.cos(i*TAU/6)
    m.column(.057*x,.018,.057*z,.023,.002,0xacb6b1,7)
    m.column(.146*x,.013,.146*z,.006,.003,0x353537,6)
  }
}

export function mottoStone(m:Model){
  m.platform(0,-.013,(toe+tail)/2,2*half,bottom+.013,toe-tail,edge,Skin.granite,bed,Skin.granite,.79)
  m.box(0,bottom,(far+tail)/2,2*half,top-bottom-.264,far-tail,edge,Skin.granite)
  m.box(0,top-.264,(far+tail)/2,2*half+.017,.264,far-tail+.024,bed,Skin.granite)
  m.quad([-half,bottom,near],[half,bottom,near],[half,top,far],[-half,top,far],bed,Skin.granite)
  for(const s of sides){
    const x=s*half
    const p:V3=[x,bottom,near],q:V3=[x,top,far],r:V3=[x,bottom,far]
    m.tri(p,s>0?r:q,s>0?q:r,edge,Skin.granite)
    const u=s*panel
    const a=s>0?near:far,b=s>0?far:near
    m.quad([u,s>0?bottom:top,a],[u,s>0?top:bottom,b],
      point(u,s>0?1:0,0),point(u,s>0?0:1,0),edge,Skin.granite)
    m.detail(()=>m.at(s*lamp,0,lightZ,0,()=>groundLight(m)))
  }
  m.quad([-panel,bottom,near],[panel,bottom,near],point(panel,0,0),point(-panel,0,0),0x938b82,Skin.granite)
  m.quad([panel,top,far],[-panel,top,far],point(-panel,1,0),point(panel,1,0),edge,Skin.granite)
  m.quad(point(-panel,0,.034),point(panel,0,.034),point(panel,1,.034),point(-panel,1,.034),granite,Skin.granite)
  m.detail(()=>letters(m))
}
