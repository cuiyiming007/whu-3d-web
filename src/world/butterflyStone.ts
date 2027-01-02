import { Model, Skin } from './mesh.ts'
import { random, shade, smooth } from './math.ts'

/** Mottled terrazzo. The jambs below the main scroll retain darker,
 * faintly red rectangular patches. The marks are illegible in the photographs.
 * The wing on the far side of the western porch was added later. */
export function butterflyStone(m:Model,s:number,width:number,main:boolean,flank=false){
  const floor=flank?1.742:.043,top=flank?main?11.025:9.017:7.829
  const rand=random(8331+s*3111+(flank?117:0)+(main?813:0))
  const rows=flank?31:29,cols=flank?11:7
  const stone=main?0xd0c1ac:0xb9b29f
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=width*((i+(i&&i<cols?(rand()-.5)*.592:0))/cols-.5)
    const y=floor+(top-floor)*(j+(j&&j<rows?(rand()-.5)*.597:0))/rows
    const u=s*x/width+.5,v=y+.064*Math.sin(x*7.43+y*2.806)
    const drip=flank?smooth(.34,1,u):1-smooth(.132,.421,u)
    let damage=(1-smooth(0,1.272,v-floor))*(flank?.062:.144)
    damage+=smooth(top-1.679,top,v)*.086+.052*drip
    const tide=main&&flank&&s>0?smooth(2.56,3.98,v)*(1-smooth(6.96,8.66,v)):.36
    damage+=tide*(.016+rand()**3*.165)
    // Between the top window and the fanlight the faded red patches on
    // the right jamb end abruptly above a few much paler replacement panels.
    const patch=main&&!flank&&s>0&&v>5.321&&v<6.551
    const stain=main&&!flank&&v>2.551&&v<7.576&&u>.073&&u<.886
    const tone=patch?0xded1bb:stain&&rand()>(s>0?.306:.625)?0xbf9789:stone
    const k=m.index()
    m.vertex([x,y,.006],[0,0,1],shade(tone,1.021-damage+.108*(rand()-.457)),Skin.scoredStone)
    if(i&&j){
      m.face(k-cols-2,k-cols-1,k)
      m.face(k-cols-2,k,k-1)
    }
  }
  // Pale staggered repairs directly below the enamel house number.
  if(main&&flank&&s>0){
    const dz=1/2.758
    for(const [k,x] of [.813,.467,-.24].entries()){
      const widthLeft=width*.5-x-.002
      const y=1.941+k*dz
      m.wall(x+widthLeft/2,y,.012,widthLeft,dz-.012,[0xc6bca8,0xd4cebd,0xded8c8][k],Skin.lime)
      if(k===2)m.wall(x+.977,y,.018,.009,dz-.012,0x837762)
    }
  }
}
