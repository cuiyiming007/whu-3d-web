import { Model, Skin } from './mesh.ts'
import { lerp, type V3 } from './math.ts'

// The broken arris is easiest to see looking along the south wall. Each
// face turns back into the corner and touches the return on the next wall.
// Keep the width of that notch as the two faces lean in towards the roof.
const wash=0xbbaea0, toe=0xb2a190, light=0xc8bcaf, under=0x938373
const foot=1.712, neck=7.824, cut=.303
// Height, projection, side overhang, colour of the band below the point.
type Course=[number,number,number,number]
const outer=.566, head=.341

function profile(corner:boolean):Course[]{
  const b=corner?outer:.502,t=corner?head:.346
  return [
    [-.261,b+.131,.126,toe],[.508,b+.131,.126,toe],
    [.53,b+.106,.102,light],[.584,b+.106,.102,wash],
    [.591,b+.081,.081,light],[.629,b+.022,.039,wash],
    [.688,b-.024,.001,wash],[.752,b-.052,-.031,wash],
    [.839,b-.069,-.047,wash],[.922,b-.071,-.048,wash],
    [.942,b-.066,-.041,toe],[.968,b+.048,.046,under],
    [foot-.036,b+.048,.046,wash],[foot,b,0,light],
    [neck,t,0,wash],[7.862,t+.038,.031,under],
    [7.896,t+.043,.035,light],[7.911,t+.024,.025,toe],
    [7.963,t+.024,.025,under],[7.992,t+.082,.067,wash],
    [8.034,t+.082,.067,light],[8.051,t+.065,.052,under],
    [8.099,t+.138,.105,under],[8.14,t+.194,.158,wash],
    [8.424,t+.194,.158,wash],[8.457,t+.213,.179,light],
    [8.554,t+.213,.179,light],
  ]
}

export function artsPier(m:Model,s:number,start:number,end:number,corner=false){
  const rows=profile(corner)
  // In the outside pair the turn ends on the diagonal in plan. There is
  // no diagonal stone face at this level. It starts in the brickwork above.
  const shape=([y,z,w]:Course):V3[]=>{
    const l=s*(start-w),r=s*(end+(corner?z-cut:w))
    return [[l,y,-.018],[l,y,z],[r,y,z],[r,y,corner?z-cut:-.018]]
  }
  const rings=rows.map(shape)
  for(let i=1;i<rows.length;i++){
    const [y,,,stone]=rows[i],a=rings[i-1],b=rings[i]
    const finish=y===neck||y===foot-.036||y===.508?Skin.washed:Skin.render
    for(let j=0;j<3;j++){
      const u=j+(s<0?1:0),v=j+(s>0?1:0)
      m.quad(a[u],a[v],b[v],b[u],stone,finish,1,1,y===.508?.796:.978)
    }
  }
  const top=rings.at(-1)!
  // One return reaches the adjacent cap. The two cap polygons share the
  // short diagonal from the re-entrant corner to the wall core.
  const back:V3=[s*(corner?end-.018:end+.179),top[0][1],-.018]
  const ring=corner?[...top,back]:top
  m.cap(s>0?ring:ring.reverse(),light,Skin.render)
  m.detail(()=>joints(m,s,start,end,corner))
}

// Eleven horizontal divisions run through the recess and around the
// exposed sides. The staggered vertical joints stop at the neck and foot.
function joints(m:Model,s:number,start:number,end:number,corner:boolean){
  const base=corner?outer:.502,crown=corner?head:.346
  const at=(y:number)=>lerp(base,crown,(y-foot)/(neck-foot))
  const front=(y:number,t:number,offset=.003):V3=>{
    const z=at(y),x=lerp(start,end+(corner?z-cut:0),t)
    return [s*x,y,z+offset]
  }
  const pitch=(neck-foot)/11
  for(let i=0;i<11;i++){
    const a=foot+i*pitch,b=a+pitch
    if(i>0){
      const face=(y:number,h:number,paint:number)=>{
        const t=s>0?0:1
        m.quad(front(y,t),front(y,1-t),front(y+h,1-t),front(y+h,t),paint)
      }
      face(a-.006,.011,0x877c70)
      face(a+.005,.007,0xcfc3b7)
      for(const e of [0,1]){
        const side=e===1?s:-s
        const p=(y:number,t:number):V3=>{
          const [x,,z]=front(y,e,0)
          return [x+side*.003,y,lerp(z,corner&&e?z-cut:.12,t)]
        }
        const t=side>0?0:1
        m.quad(p(a-.006,t),p(a-.006,1-t),p(a+.005,1-t),p(a+.005,t),0x84776a)
      }
    }
    const dt=.004/(end-start)
    for(const t of i%2?[.254,.746]:[.5]){
      m.quad(front(a+.013,t-s*dt),front(a+.013,t+s*dt),
        front(b-.009,t+s*dt),front(b-.009,t-s*dt),0x9e9082)
    }
  }
}
