import { type Model, Skin, unit } from './mesh.ts'
import { random, shade, TAU, type V2, type V3 } from './math.ts'
import { spray } from './planting.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

// The three dense, clipped crowns follow the nursery fence. Across the
// grass are two short rows of light, upright trees. Use the surveyed
// planting points for both, with a separate form for the slender stems.
export function quadTree(x:number,z:number) {
  if(x===-370.7&&z===451)return 1
  if(x===-362.4&&z===442.8)return 2
  if(x===-357.5&&z===433.3)return 3
  if(x>=-358.1&&x<=-345&&z>=429.8&&z<=449.1)return -1
  if(x>=-321.3&&x<=-313.4&&z>=472.4&&z<=506.7)return -2
  return 0
}

function sapling(m:Model,x:number,y:number,z:number,row:number,rand:()=>number){
  const tall=(row===-1?4.583:4.166)+rand()*1.72
  const lean=(rand()-.5)*.36,twist=rand()*TAU
  const bark=rand()<.5?0x948168:0x8f755d
  const twig=(f:number):V3=>[x+lean*f,y+f*tall,z-.052*f]
  m.column(x,y-.042,z,.594,.127,0x947449,11,.422,Skin.plain)
  m.beam(twig(0),twig(.371),.039,bark,6,.028,Skin.bark)
  m.beam(twig(.371),twig(.78),.028,bark,5,.018,Skin.bark)
  m.beam(twig(.78),twig(1),.021,bark,4,.006,Skin.bark)
  const seed=Math.floor(rand()*10000)
  for(let j=0;j<11;j++){
    const t=twist+j*2.391,h=.331+.047*j,d=(.426+.603*rand())*(1-.047*j)
    const branch=(a:number,b:number,w=0):V3=>{
      const [u,v,p]=twig(h+b)
      return [u+d*a*Math.cos(t)-w*Math.sin(t),v,p+d*a*Math.sin(t)+w*Math.cos(t)]
    }
    const leaf=branch(1,.215),fork=branch(.577,.088)
    const tint=shade(row===-1?0x729241:0x829d4b,.719+rand()*.427)
    m.beam(twig(h),fork,.018,bark,4,.013,Skin.bark)
    m.beam(fork,leaf,.013,bark,3,.004,Skin.bark)
    m.ellipsoid(...leaf,.253,.271,.207,tint,5,3,false,Skin.foliage)
    m.detail(()=>{
      const r=random(seed+791*j)
      for(const s of [-1,1]){
        const p=branch(.898,.181,.226*s)
        m.beam(fork,p,.01,bark,3,.004,Skin.bark)
        spray(m,p,.217,.199,tint,r)
      }
      for(let i=0;i<7;i++)
        spray(m,branch(.714+.527*r(),.174+.071*r(),.372*(r()-.5)),.233,.231,tint,r)
    })
  }
}

function clipped(m:Model,x:number,y:number,z:number,index:number){
  const rand=random(17343*index),base=0x3b5d2c,r=[0,2.255,2.262,1.981][index]
  const h=[0,4.775,4.548,4.343][index],n=22
  const rings=[[.036,.581],[.094,.893],[.236,.976],[.427,1],[.589,.936],[.747,.781],
    [.883,.571],[.965,.312],[1,.04]]
  const point=(t:number,a:number,k:number):V3=>[x+r*k*Math.cos(a),y+h*t,z+r*k*Math.sin(a)]
  let i=m.index()
  for(const [j,[t,k]] of rings.entries()){
    for(let b=0;b<n;b++){
      const a=b*TAU/n
      const nor=unit(Math.cos(a),j<=1?-.36:(t-.342)*1.38/k,Math.sin(a))
      m.vertex(point(t,a,k+rand()*.034),nor,shade(base,.693+.317*rand()+t*.395),Skin.foliage)
      if(j){
        const u=i+b,v=i+(b+1)%n
        m.face(u-n,u,v)
        m.face(v,v-n,u-n)
      }
    }
    i+=n
  }
  m.vertex([x,y+h+.009,z],[0,1,0],base,Skin.foliage)
  for(let j=0;j<n;j++)m.face(i,i-n+(j+1)%n,i-n+j)
  m.detail(()=>{
    const f=random(index*18813)
    for(let j=1;j<rings.length;j++){
      const [t,k]=rings[j],[a,b]=rings[j-1]
      for(let q=0;q<Math.ceil(94*k);q++){
        const u=f()
        const p=point(a+(t-a)*u,f()*TAU,b+(k-b)*u+.03)
        spray(m,p,.239,.227,shade(base,.92+.33*t),f)
      }
    }
  })
}

export function quadTrees(m:Model,r:Relief,points:V2[],surface:WalkingSurface){
  const rand=random(1217)
  for(const [x,z] of points){
    const mark=quadTree(x,z)
    if(!mark)continue
    const y=r.meshHeight(x,z)
    if(mark>0)clipped(m,x,y,z,mark)
    else sapling(m,x,y,z,mark,rand)
    surface.obstacle(x,z,mark>0?1.726:.073)
  }
}
