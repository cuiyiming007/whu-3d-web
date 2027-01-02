import { ShapeUtils,Vector2 } from 'three'
import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { cycad } from './centralPorches.ts'
import { type V2,type V3,shade } from './math.ts'
import { stair8,garden8,lower8,slope8,stop8,tread8,flights8,left8,right8 } from './songyuanEightPlan.ts'

const blush=0x883e39,leaf=0x9eac35,stone=0xbdb19f,brick=0xb19d86,edge=0xded2bf
const depth=lower8-garden8
const bed=(z:number)=>-.016-slope8*(z-garden8)/depth

/** Individual patches of clipped hedge. Their tops follow the bank,
 * with a small lip where the burgundy planting stands above the lime. */
function patch(m:Model,outline:V2[],height:number,color:number,thickness=.137){
  const base=m.index(),k=1/Math.hypot(1,slope8/depth)
  const ring=outline.map(([x,z])=>new Vector2(x,z))
  const faces=ShapeUtils.triangulateShape(ring,[])
  for(const [x,z] of outline){
    m.vertex([x,bed(z)+height,z],[0,k,k*slope8/depth],
      shade(color,1+.056*Math.sin(x*2.839+z*4.45)),Skin.foliage,x,z)
  }
  for(const [i,j,k] of faces)m.face(base+i,base+k,base+j)
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
    const a=bed(z)+height,b=bed(v)+height
    m.quad([x,a-thickness,z],[u,b-thickness,v],[u,b,v],[x,a,z],color,Skin.foliage,
      Math.hypot(x-u,z-v),thickness,.643)
  }
}

function roundShrub(m:Model,x:number,y:number,z:number,h:number,r:number,c:number){
  m.ellipsoid(x,y+.402*h,z,r,.583*h,r,c,14,8,false,Skin.foliage)
  m.detail(()=>{
    for(let i=0;i<8;i++){
      const a=i*2.4,dy=(.394+.275*Math.sin(i*.39))*h,rr=r*(.838-.103*Math.sin(i*.39))
      m.ellipsoid(x+Math.cos(a)*rr,y+dy,z+Math.sin(a)*rr,.17*r,.198*h,.172*r,
        shade(c,i%3===0?1.103:.959),7,4,false,Skin.foliage)
    }
  })
}

function plantedSlope(m:Model){
  const w=stair8-.101,L=lower8
  m.box(0,-slope8-.394,(garden8+L)/2,2*stair8,.51,depth+.19,0x8c826f,Skin.granite)
  const a=garden8,b=L-.061
  patch(m,[[-w,a],[w,a],[w,b],[-w,b]],.472,leaf,.516)
  patch(m,[[-w,a],[-6.849,a],[-6.457,10.331],[-5.719,11.241],[-4.253,12.393],[-3.412,13.192],
    [-3.271,b],[-w,b]],.528,0x8b5040)
  patch(m,[[3.251,a],[w,a],[w,b],[3.439,b],[5.812,13.901],[7.245,13.286],[8.021,12.543],
    [8.105,11.772],[7.713,10.954],[6.521,10.191],[5.194,9.75]],.524,blush)
  // A continuous ribbon with an upturned tip, traced against the
  // front view rather than a flat mark laid on the vertical wall.
  patch(m,[[-5.122,11.536],[-4.676,11.041],[-3.846,10.763],[-2.991,10.887],[-2.226,11.274],
    [-1.114,12.295],[-.571,12.683],[.894,12.723],[1.682,12.539],[2.081,12.041],[1.889,11.342],
    [1.336,10.762],[.186,10.456],[-1.481,10.427],[-2.471,10.614],[-2.151,10.126],
    [-1.19,9.831],[.011,9.712],[1.293,9.829],[2.493,10.193],[3.878,11.04],[4.532,11.714],
    [5.463,12.115],[6.743,12.312],[5.327,12.754],[2.722,13.116],[-.866,13.666],
    [-1.92,12.579],[-3.297,11.593],[-3.943,11.349],[-4.551,11.318]],.598,blush,.157)
  m.box(0,-.581,garden8-.377,2*w,.771,.773,0x708537,Skin.foliage,.672)
  line(9,16.492,(x,i)=>{
    const h=1.211+.054*Math.sin(i*2.833)
    roundShrub(m,x,.201,garden8-.143,h,.909,i%3===0?0x84473c:0x984440)
  })
}

function stair(m:Model,x:number){
  const w=stop8-stair8,h=slope8/flights8
  for(let i=0;i<flights8;i++){
    const top=-h*i,z=garden8+(i+.5)*tread8
    m.platform(x,-slope8-.537,z,w,top+slope8+.537,tread8+.002,brick,Skin.granite,stone,Skin.granite)
    m.detail(()=>m.box(x,top-.041,z+tread8*.5,w,.037,.047,edge))
  }
  for(const s of sides){
    const u=x+s*w/2
    const q=(z:number,k:number,y:number):V3=>[u+k*.146,bed(z)+y,z]
    m.quad(q(lower8,-1,.119),q(lower8,1,.119),q(garden8,1,.119),q(garden8,-1,.119),edge,Skin.granite,.292,5.53)
    for(const k of sides)m.quad(q(lower8,k,-.871),q(garden8,k,-.871),
      q(garden8,k,.119),q(lower8,k,.119),0x998c7c,Skin.granite,5.53,.991)
  }
}

export function eightGarden(m:Model){
  const w=right8-left8
  m.platform((left8+right8)/2,-1.134,garden8/2,w,1.134,garden8,stone,Skin.washed,0xd5c8b5,Skin.paving)
  for(const s of sides){
    const u=s*11.792
    m.platform(u,-.153,2.69,16.756,.44,4.923,brick,Skin.granite,0x678449,Skin.lawn)
    line(20,15.971,(x,i)=>m.ellipsoid(x+u,.483,4.718,.641,.348,.486,i%3?0x773f37:0x694238,7,4,false,Skin.foliage))
    for(let i=0;i<4;i++)roundShrub(m,s*(7.351+2.985*i),.248,2.424+.634*Math.sin(i*2.33),.774,.893,0x718f46)
    cycad(m,s*4.824,3.427,0x6d5f44,.261)
    m.box(s*18.116,-.982,garden8+.021,5.629,1.116,.251,0xa49783,Skin.granite)
    stair(m,s*(stop8+stair8)/2)
  }
  m.ellipsoid(8.266,.479,3.623,1.123,.733,.791,0x968a73,7,4,false,Skin.rubble)
  m.ellipsoid(8.744,.354,3.677,1.01,.387,.668,0x887e68,8,4,false,Skin.rubble)
  plantedSlope(m)
}
