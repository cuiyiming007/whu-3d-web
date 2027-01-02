import { Model, Skin } from './mesh.ts'
import { random, shade, smooth } from './math.ts'

/** The western wall is exposed except below the three corbelled balconies.
 * Their runoff fans out around the returns. Two dark streaks start near
 * the ends of the centre slab and fade towards the next sill. */
export function specimenWash(m:Model,w:number,top:number,axis:number,step:number,tower=false){
  const seed=random(tower?8913:7123),cols=tower?33:53,rows=tower?57:64
  const base=tower?-.21:.897,coat=tower?0xc8baa2:0xd3c5ae,depth=tower?.007:.015
  // Keep the combined jitter below one cell. Larger offsets can fold a
  // triangle back across the diagonal and leave a pinhole in the wash.
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=w*((i+(i&&i<cols?(seed()-.5)*.456:0))/cols-.5)
    const y=base+(top-base)*(j+(j&&j<rows?(seed()-.5)*.503:0))/rows
    const d=x-axis,t=top-y,noise=seed()**2
    let stain=.123*(1-smooth(.052,.827,t))+.061*noise
    if(tower){
      const mark=Math.cos(8.561*x)+Math.cos(6.788*x)+.64*Math.cos(x*17.974)
      stain+=.137*smooth(1.593,2.277,t)*(.611+noise)
      stain+=.218*smooth(.7,2.16,mark)*(1-smooth(.38,2.889,t))
      stain+=.111*smooth(.066,1.174,x)*(1-smooth(2.781,4.167,t))
    }else{
      const u=d+Math.sin(y*3.87)*.051
      for(let k=1;k<4;k++){
        const fall=.992+k*step-y
        const shadeEdge=smooth(.019,.433,fall)*(1-smooth(.401,2.396,fall))
        const band=1-smooth(1.166,1.967,Math.abs(d))
        stain+=band*shadeEdge*(.136+.12*noise)
        if(k!==2)continue
        const run=smooth(-1.046,.169,fall)*(1-smooth(1.468,4.735,fall))
        const left=1-smooth(.189,.791,Math.abs(u+1.78))
        const right=1-smooth(.048,.467,Math.abs(u-1.297))
        stain+=run*(left+.706*right)*(.128+noise*.231)
      }
      stain+=.069*smooth(1.4,3.731,t)*(1-smooth(3.193,4.119,t+.087*d))
    }
    const n=m.index()
    m.vertex([x,y,depth],[0,0,1],shade(coat,1-stain),Skin.washed,x+w*.5,(y-base)/(top-base))
    if(i&&j){
      m.face(n-cols-2,n-cols-1,n)
      m.face(n-cols-2,n,n-1)
    }
  }
}
