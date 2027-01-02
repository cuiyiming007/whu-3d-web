import { Vector2 } from 'three'
import { type Model, Skin } from './mesh.ts'
import { shade, type V2, type V3 } from './math.ts'
import { raisedScript } from './raisedScript.ts'

// The two entrances share the same cursive forms of 教 and 楼.
// Outlines and counters are measured on a 210 × 210 frontal view.
// The numeral, enamel, metal rim and spacing change between the two.
const teach=[
  [[48,124,50,127,58,124,87,97,90,102,96,103,97,105,64,139,67,156,72,164,78,168,86,167,99,158,
    109,158,122,154,135,144,152,157,151,159,143,159,142,161,158,166,164,162,159,152,140,136,142,117,138,102,
    133,97,123,95,145,57,144,52,125,64,108,82,90,95,89,93,95,76,103,74,106,70,102,66,95,65,
    91,52,83,49,88,67,74,75,76,77,86,77,85,84,76,97,52,116],
   [99,118,106,108,110,110,128,103,134,106,137,115,133,132,119,127,103,125],
   [104,149,106,135,127,141,107,150],
   [75,138,79,131,82,135,97,134,96,144,82,138],
   [90,125,95,121,97,125,90,128],
   [70,148,71,146,80,147,89,154,84,158,76,158]],
]
const one=[
  [[70,99,68,102,70,105,90,110,122,106,137,106,140,102,135,96,125,93,91,98]],
]
const two=[
  [[65,111,61,113,60,117,62,121,67,122,87,122,125,118,143,125,148,124,149,120,145,113,125,105]],
  [[86,82,82,88,84,91,97,93,118,91,122,86,117,81]],
]
const building=[
  [[55,146,56,156,59,157,71,132,75,153,80,157,85,155,82,145,81,116,83,110,99,121,92,128,89,136,
    90,143,95,148,107,151,119,149,129,143,137,134,151,146,151,154,146,161,135,166,116,169,114,172,115,176,
    133,175,148,169,158,155,158,147,156,139,149,130,137,124,131,113,115,106,117,102,126,100,149,100,150,95,
    148,92,123,92,121,90,124,83,129,81,153,80,156,77,155,73,151,71,127,74,122,60,116,55,111,54,
    106,57,103,64,105,65,112,63,116,64,118,69,117,77,89,86,86,69,81,65,75,63,79,79,77,92,
    59,96,64,103,73,104,74,107,58,134],
   [103,141,102,139,108,128,129,131,127,135,120,139],
   [111,118,113,113,126,119,112,120],
   [84,107,84,99,95,93,113,88,111,94,93,103,91,108],
   [96,110,96,108,102,107,104,116]],
]

function steppedRim(m:Model,r:number,color:number) {
  const corner:V2[]=[[.848,1],[.848,.932],[.932,.932],[.932,.848],[1,.848]]
  const outline:V2[]=[]
  for(let i=0;i<4;i++){
    for(let [x,y] of corner){
      for(let j=0;j<i;j++)[x,y]=[y,-x]
      outline.push([r*x,r*y])
    }
  }
  const point=(i:number,k:number,z:number):V3=>[k*outline[i][0],k*outline[i][1],z]
  const side=shade(color,.652),light=shade(color,1.153)
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length
    const band=(k:number,z:number,t:number,w:number,c:number)=>
      m.quad(point(i,k,z),point(i,t,w),point(j,t,w),point(j,k,z),c,Skin.patina)
    band(1,-.019,1,.027,side)
    band(1,.027,.96,.034,light)
    band(.96,.034,.87,.034,color)
    band(.87,.034,.84,.027,color)
    band(.84,.027,.84,.004,side)
  }
}

export function classroomSigns(m:Model,n:'一'|'二',y:number,z:number,gap:number,size:number){
  const gold=n==='一',color=gold?0xb44d55:0x393d3b
  const forms=[teach,gold?one:two,building]
  const place=(u:number,v:number)=>new Vector2((u-105)*size/210,(105-v)*size/210)
  forms.forEach((form,i)=>m.at((i-1)*gap,y,z,0,()=>{
    m.box(0,-size*.435,0,size*.87,size*.87,.022,0xf6f3e8,Skin.lacquer)
    steppedRim(m,size*.5,gold?0xd4a235:0x333537)
    // Paint the same outline on the backing plate when the high-detail
    // mesh is culled. Keep the plaque names available to both renderers.
    const ink=gold?'#802931':'#303331'
    m.label(0,0,.014,size*.8,size*.8,['教',n,'楼'][i],ink,'transparent',undefined,ctx=>{
      ctx.scale(ctx.canvas.width/168,ctx.canvas.height/168)
      ctx.translate(-21,-21)
      ctx.fillStyle=ink
      for(const strokes of form){
        ctx.beginPath()
        for(const ring of strokes){
          ctx.moveTo(ring[0],ring[1])
          for(let j=2;j<ring.length;j+=2)ctx.lineTo(ring[j],ring[j+1])
          ctx.closePath()
        }
        ctx.fill('evenodd')
      }
    })
    m.detail(()=>m.at(0,0,.011,0,()=>raisedScript(m,form,color,.025,place)))
  }))
}
