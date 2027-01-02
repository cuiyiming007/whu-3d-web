import { random, clamp } from './math.ts'
import type { plantTrees } from './trees.ts'

/**
 * Look up only trees close to the midpoint of a 20 m reflected ray.
 * The search disk follows the ray. Each 8 m grid cell stores a range in
 * the same RGBA32F array, shared by the shader and the software renderer.
 * Entries overlap adjacent cells, including the fade at the disk's edge.
 */
export const strip=1024
const cells=256,span=8,reach=11,limit=16
type Tree=ReturnType<typeof plantTrees>[number]
export function canopyGrid(trees:Tree[]){
  const bins:number[][]=Array.from({length:cells*cells},()=>[])
  for(let i=0;i<trees.length;i++){
    const {x,z,h,w}=trees[i]
    if(h<2||w<1)continue
    const a=(x+940)/span,b=(z+640)/span
    for(let j=Math.max(0,Math.floor(b-reach/span));j<=Math.min(cells-1,b+reach/span);j++){
      const dz=Math.max(0,Math.abs(j+.5-b)-.5)*span
      for(let k=Math.max(0,Math.floor(a-reach/span));k<=Math.min(cells-1,a+reach/span);k++){
        const dx=Math.max(0,Math.abs(k+.5-a)-.5)*span
        if(dx*dx+dz*dz<reach*reach)bins[j*cells+k].push(i)
      }
    }
  }
  const count=bins.reduce((n,bin)=>n+Math.min(limit,bin.length),bins.length)
  const grid=new Float32Array(strip*4*Math.ceil(count/strip))
  let p=bins.length
  for(let i=0;i<bins.length;i++){
    const bin=bins[i]
    if(!bin.length)continue
    if(bin.length>limit){
      const x=(i%cells+.5)*span-940,z=(Math.floor(i/cells)+.5)*span-640
      const dist=(t:Tree)=>(t.x-x)**2+(t.z-z)**2
      bin.sort((a,b)=>dist(trees[a])-dist(trees[b]))
      bin.length=limit
    }
    grid[i*4]=p
    grid[i*4+1]=bin.length
    for(const index of bin){
      const {x,y,z,h,w,kind}=trees[index]
      const stamp=kind==='cedar'?3:kind==='plane'?2:kind==='cherry'?1:0
      grid[p*4]=x
      grid[p*4+1]=y
      grid[p*4+2]=z
      // Two ten-bit dimensions in 1/32 m steps and a two-bit crown type.
      grid[p*4+3]=Math.min(1023,Math.round(h*32))*4096+Math.min(1023,Math.round(w*32))*4+stamp
      p++
    }
  }
  return grid
}

/** Four silhouettes for the glass only. Red marks the branching wood,
 * green the clusters of leaves. The high forks of the plane trees show
 * particularly clearly across the old sash windows. */
export function crownAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')!
  c.fillStyle='#000'
  c.fillRect(0,0,512,512)
  const rnd=random(787)
  for(let kind=0;kind<4;kind++){
    c.save()
    c.translate(kind%2*256,Math.floor(kind/2)*256)
    c.beginPath()
    c.rect(1,1,254,254)
    c.clip()
    const cedar=kind===3,plane=kind===2
    c.lineCap='round'
    c.strokeStyle='#c70000'
    function limb(x:number,y:number,u:number,v:number,w:number){
      c.lineWidth=w
      c.beginPath()
      c.moveTo(x,y)
      c.quadraticCurveTo(.45*x+.55*u+.11*(y-v)*(rnd()-.5),.56*y+.44*v,u,v)
      c.stroke()
    }
    function tuft(x:number,y:number,r:number){
      for(let i=0;i<46;i++){
        const a=rnd()*6.283,spread=r*Math.sqrt(rnd())
        const u=x+Math.cos(a)*spread,v=y+Math.sin(a)*spread*.79
        const d=r*(.09+rnd()*.27)
        c.fillStyle='rgb(0,'+Math.floor(116+rnd()*134)+',0)'
        c.beginPath()
        c.ellipse(u,v,d,.48*d,a,0,6.284)
        c.fill()
      }
    }
    function bough(x:number,y:number,u:number,v:number,depth:number){
      limb(x,y,u,v,[.51,.88,1.34,2.518][depth])
      if(depth===0){
        tuft(u,v,cedar?9:6.8+rnd()*11)
        return
      }
      const k=depth===2?.64:.46
      const a=x+(u-x)*k,b=y+(v-y)*k
      for(const s of [-1,1]){
        const endX=clamp(u+s*(4+depth*6)*(.53+rnd()*.6),14,242)
        const endY=Math.max(13,v-depth*(1+rnd()*(cedar?3:6.13)))
        bough(a,b,endX,endY,depth-1)
      }
    }
    const fork=plane?186:199
    limb(128,261,126,fork,cedar?8:6.8)
    limb(126,fork,130,cedar?15:69,2.885)
    if(cedar){
      for(let i=0;i<13;i++){
        const h=176-i*12
        for(const s of [-1,1])bough(128,h-13,128+s*h*.575,h+rnd()*16,2)
      }
      tuft(128,19,13)
    }else{
      for(let i=0;i<13;i++){
        const a=i*2.4,t=i/12
        const x=128+Math.cos(a)*(82-30*t),y=(plane?133:163)-(plane?63:96)*t
        bough(126+4*t,fork-(plane?53:73)*t,x,y,3)
      }
    }
    c.restore()
  }
  return canvas
}
