import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, TAU, type V3 } from './math.ts'
import { spray } from './planting.ts'
import { artsTree, courtTrees, courtSaplings } from './lionPlan.ts'

// The four old cypresses have several narrow leaders growing from the
// same fork. Keep the gaps visible between them when looking up from
// the tablet or across the yard from the windows on the roof terrace.
type Leader=[x:number,y:number,z:number,radius:number,skirt:number]
const tops:Leader[][]=[
  [[-1.82,18.71,.91,2.19,.62],[2.147,14.327,1.74,1.937,.45],
   [-3.504,14.621,-.257,1.76,.314],[-.344,17.442,-1.013,2.037,.494],
   [.296,9.413,1.237,2.71,.137],[-2.083,11.287,-1.477,2.24,.111]],
  [[3.372,20.319,1.135,2.29,.524],[-.196,17.966,.864,1.96,.426],
   [-3.392,11.613,.352,1.582,.421],[5.715,15.304,-1.074,2.142,.631],
   [1.816,12.632,-1.651,2.188,.214],[3.492,9.248,1.319,2.382,.117]],
  [[-1.503,12.634,1.892,2.527,.279],[-.153,11.564,1.341,1.738,.263],
   [-4.09,10.143,2.644,1.768,.369],[-.334,11.882,-1.427,1.664,.242],
   [-3.066,10.544,-1.026,2.754,.236],[1.063,7.97,.284,1.571,.104]],
  [[-.084,18.392,2.174,2.181,.494],[1.525,16.577,1.744,1.759,.531],
   [3.634,13.764,.93,1.705,.414],[-3.21,11.178,1.829,1.744,.388],
   [.546,13.215,-1.634,2.58,.289],[-.429,9.173,.892,2.809,.131],
   [3.177,7.043,-.832,1.803,.156]],
]

const wood=0x614939
function crown(m:Model,base:V3,leader:Leader,rand:()=>number,ink:number) {
  const [x,y,z,r,skirt]=leader
  const stem:V3=[lerp(base[0],x,.744),lerp(base[1],y,.18),lerp(base[2],z,.646)]
  const knee:V3=[lerp(stem[0],x,.718),lerp(stem[1],y,.671),lerp(stem[2],z,.759)]
  m.beam(base,stem,.128,wood,7,.092,Skin.bark)
  m.beam(stem,knee,.103,wood,7,.061,Skin.bark)
  m.beam(knee,[x,y-.587,z],.061,wood,6,.018,Skin.bark)
  const h=(y-base[1])*(1-skirt),bottom=y-h
  // Broad lower sprays and a narrow, broken spire. Rotate each tier
  // independently so the same silhouette doesn't repeat on the returns.
  for(let j=0;j<5;j++){
    const t=j/4,a=rand()*TAU,b=lerp(bottom,y,t*.803+.143)
    const u=lerp(stem[0],x,(b-stem[1])/(y-stem[1])),v=lerp(stem[2],z,(b-stem[1])/(y-stem[1]))
    const w=r*[.756,.906,.806,.538,.217][j]
    const tint=shade(ink,.844+t*.171+rand()*.124)
    const centre:V3=[u+w*.17*Math.sin(a),b,v+w*.17*Math.cos(a)]
    m.ellipsoid(...centre,w,h*[.234,.222,.178,.162,.074][j],w*.858,tint,7,4,false,Skin.pine)
    m.detail(()=>{
      const brush=random(Math.round(317*x+782*z+69*b))
      for(let i=0;i<7;i++){
        const angle=a+i*2.3999,dx=Math.cos(angle),dz=Math.sin(angle)
        const width=w*(.751+brush()*.292),l=width*.466
        const p:V3=[centre[0]+dx*width,b+h*(brush()-.52)*[.214,.231,.192,.123,.069][j],centre[2]+dz*width*.884]
        const hue=shade(tint,.876+.153*brush())
        m.ellipsoid(...p,l,l*(1.054+.417*brush()),l*.841,hue,5,3,false,Skin.pine)
        for(let k=0;k<7;k++){
          const theta=brush()*TAU,tilt=brush()*2-1,side=Math.sqrt(1-tilt*tilt)*l
          spray(m,[p[0]+side*Math.cos(theta),p[1]+tilt*l*1.33,p[2]+side*Math.sin(theta)],
            l*.589,l*.963,hue,brush,true)
        }
      }
    })
  }
}

export function hallCypresses(m:Model,arts:boolean) {
  // At blossom time the smaller deciduous trees have only just come
  // into leaf. Their open forks keep the school name and piers legible.
  if(arts)m.at(artsTree[0],.06,artsTree[1],0,()=>sapling(m,3,6.483,.546))
  for(const tree of (arts?courtTrees.arts:courtTrees.law)){
    const {id,root,fork,props}=tree
    const [x,z]=courtSaplings[id]
    const height=[5.677,7.192,6.526,6.105][id],lean=[-.84,-.742,-.094,-.094][id]
    m.at(x,.06,z,0,()=>sapling(m,id,height,lean))
    const rand=random(8812+id)
    m.at(root[0],.054,root[1],0,()=>{
      const lean:V3=[fork[0]*.412,1.055,fork[2]*.372]
      m.beam([0,-.076,0],lean,.391,wood,11,.312,Skin.bark)
      m.beam(lean,fork,.326,wood,10,.247,Skin.bark)
      const ink=[0x596a43,0x536b46,0x576936,0x4c6542][id]
      for(const leader of tops[id])crown(m,fork,leader,rand,ink)
      m.detail(()=>{
        for(let k=0;k<8;k++){
          const a=TAU*k/8,r=.468+rand()*.179
          m.beam([r*Math.cos(a),-.044,r*Math.sin(a)],[lean[0]*.67,.73,lean[2]*.67],.149,wood,6,.062,Skin.bark)
        }
        for(const [x,z] of props){
          const at=(u:number):V3=>[lerp(x,fork[0],u),u*fork[1],lerp(z,fork[2],u)]
          for(let j=0;j<7;j++)m.beam(at(j/7),at((j+1)/7),.065,j%2?0xd9b345:0x285343,7,.065,Skin.metal)
        }
      })
    })
  }
}

// Place the buds on the smaller forks rather than wrapping a continuous
// crown around the stem. The silhouette is also used in the far mesh.
function sapling(m:Model,id:number,h:number,lean:number){
  const rand=random(1012+73*id)
  const knee:V3=[lean*.42,.866,.086],fork:V3=[lean,2.127,-.013]
  m.beam([0,-.13,0],knee,.144,wood,8,.115,Skin.bark)
  m.beam(knee,fork,.116,wood,8,.078,Skin.bark)
  for(let i=0;i<8;i++){
    const a=i*2.399,b=.597+rand()*.486
    const joint:V3=[lean+Math.cos(a)*b,2.4+rand()*1.7,Math.sin(a)*b]
    m.beam(fork,joint,.055,wood,6,.036,Skin.bark)
    for(let j=-1;j<=1;j++){
      const t=a+j*.648,r=b+.593+rand()*.789
      const end:V3=[lean+r*Math.cos(t),Math.max(joint[1]+.41,h-r*.502+rand()*.81),r*Math.sin(t)]
      m.beam(joint,end,.037,wood,5,.014,Skin.bark)
      const colour=shade(0x98ae55,.773+.226*rand())
      spray(m,end,.314,.359,colour,rand)
      m.detail(()=>{
        const buds=random(131+i*719+j*277+id*593)
        for(let k=0;k<5;k++){
          const a=t-1.38+k*.693
          const p:V3=[end[0]+Math.cos(a)*.582,end[1]+.781*buds(),end[2]+Math.sin(a)*.544]
          m.beam(end,p,.014,wood,4,.005,Skin.bark)
          spray(m,p,.247,.312,colour,buds)
        }
      })
    }
  }
}
