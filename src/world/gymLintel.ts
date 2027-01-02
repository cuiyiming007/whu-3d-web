import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import type { V2, V3 } from './math.ts'
import { panel } from './stoneRelief.ts'

const white=0xeae6db, edge=0xbcb29f, shadow=0xb9b19e

// Points from the top petal to the tip on the right. The petal tips
// have a little peak, with a double hollow between adjacent lobes.
const quarter:V2[]=[[0,1],[.116,.883],[.346,.834],[.57,.67],[.619,.487],
  [.812,.437],[.956,.278],[.984,.116],[1,0]]
const outline:V2[]=[
  ...quarter.slice(0,-1),...quarter.slice(1).reverse().map(([x,y]):V2=>[x,-y]),
  ...quarter.slice(0,-1).map(([x,y]):V2=>[-x,-y]),
  ...quarter.slice(1).reverse().map(([x,y]):V2=>[-x,y]),
]

function flower(m:Model,x:number,h:number){
  const point=(k:number,r:number,z:number):V3=>{
    const [u,v]=outline[k%outline.length]
    return [x+u*r*.239,v*r*h*.382,z]
  }
  for(let i=0;i<outline.length;i++){
    const j=i+1
    m.quad(point(j,1,.211),point(i,1,.211),point(i,1,.25),point(j,1,.25),edge)
    m.quad(point(j,1,.25),point(i,1,.25),point(i,.591,.25),point(j,.591,.25),white,Skin.render)
    m.quad(point(i,.591,.25),point(j,.591,.25),point(j,.548,.214),point(i,.548,.214),0x9d9588)
    m.tri([x,0,.214],point(j,.548,.214),point(i,.548,.214),0xcac4b6,Skin.render)
  }
}

/** A long recessed field and two short stepped bands turn back at the
 * ends. Narrow side lintels omit the floral medallions. */
export function lintelRelief(m:Model,w:number,h:number){
  const long=w>=2.82||h>.5,b=w*.5-(long?Math.min(.792,w*.274):.193),r=b-.462
  m.at(0,h*.5,0,0,()=>{
    m.wall(0,-h*.467,.173,2*b+.067,h*.929,0xd0c8ba,Skin.render)
    const field:V2[]=[
      [-r,0],[-r-.061,h*.197],[-r-.042,h*.238],[r+.042,h*.238],[r+.061,h*.197],[r,0],
      [r+.061,-h*.197],[r+.042,-h*.238],[-r-.042,-h*.238],[-r-.061,-h*.197],
    ]
    panel(m,field,.173,.191,0xded7c9,edge,undefined,Skin.render)
    for(const s of sides){
      const band=(a:V2[],z:number)=>panel(m,a.map(([x,y])=>[s*x,y*h]),.174,z,white,shadow,undefined,Skin.render)
      // Outer half of the pattern runs into the narrow end post.
      band([[b+.028,.489],[b+.028,-.489],[b-.019,-.489],[b-.019,-.269],
        [b-.112,-.269],[b-.189,-.487],[b-.269,-.487],[b-.174,-.274],[b-.259,0],
        [b-.174,.274],[b-.269,.487],[b-.189,.487],[b-.112,.269],[b-.019,.269],[b-.019,.489]],.226)
      panel(m,[[s*(b-.004),-.105*h],[s*(b-.116),-.105*h],[s*(b-.159),0],
        [s*(b-.116),.105*h],[s*(b-.004),.105*h]],.174,.227,white,shadow)
      band([[r+.191,0],[r+.268,.235],[r+.214,.348],[r+.095,.348],[r+.156,.227],[r+.079,0],
        [r+.156,-.227],[r+.095,-.348],[r+.214,-.348],[r+.268,-.235]],.225)
      for(const t of sides){
        const p:V2[]=[[0,.254],[r+.041,.254],[r+.073,.197],[r+.011,.001],
          [r+.067,.001],[r+.134,.209],[r+.073,.342],[0,.342]]
        band(p.map(([x,y])=>[x,t*y]),.214)
      }
      if(long){
        const x=s*(w*.5-.347)
        m.box(x,-h*.456,.188,.669,.912*h,.051,0xd6d1c6,Skin.render)
        flower(m,x,h)
      }
    }
  })
}
