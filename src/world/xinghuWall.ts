import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { highestGround } from './hillsideWalls.ts'

/** Only the entrance elevations are supported by the two older street
 * photographs. Follow the photograph's jambs, exposed pipes and guard
 * bars here. Use the plainer range of punched windows on the returns. */
export function xinghuFront(m:Model,b:Block,edge:Block['edges'][number],wall:number,hotel:boolean,axis:number){
  const {width:w}=edge,{y,h,pitch,floors}=b
  const light=hotel?0xefece1:0xe6dacf
  const n=hotel?8:7,step=(w-.343)/(2*n+1)
  const width=hotel?1.925:1.642
  m.wall(0,y,0,w,h-y,wall,hotel?Skin.render:Skin.smallSlip,w,h-y,.851)
  for(let i=-n;i<=n;i++){
    const x=axis+i*step
    const ground=highestGround(b,edge,x,width*.5)
    for(let j=0;j<floors;j++){
      if(!hotel&&!i&&j<2||hotel&&j===0&&Math.abs(i)<2)continue
      const vh=hotel?1.872:1.808,base=y+j*pitch+(hotel?.958:.773)
      const sill=hotel&&j===1&&Math.abs(i)<=1?base+.214:base
      if(sill<=ground+.128)continue
      m.wall(x,sill-.093,.036,width+.182,vh+.194,light,Skin.panel)
      m.wall(x,sill,.063,width,vh,hotel?0x6e8686:0x6b7977,Skin.glass,2,1)
      m.detail(()=>{
        m.box(x,sill+vh*.71,.087,width,.061,.077,light)
        m.box(x,sill+.014,.08,.056,vh*.73,.063,light)
        if(!hotel&&j<=1){
          for(let k=-5;k<=5;k++)m.wall(x+k*.142,sill,.149,.032,vh,light)
          m.box(x,sill-.044,.093,width+.114,.064,.241,light)
        }
      })
    }
  }
  m.detail(()=>{
    for(let j=1;j<=floors;j++){
      const band=y+j*pitch-.218
      if(!hotel&&j===2){
        const span=(w-4.45)/2
        for(const t of [-1,1])m.box(t*(span/2+2.225),band,.038,span,.078,.112,0xb39e93)
      }else m.box(0,band,.037,w,.088,.105,hotel?0xc0b9a9:0xbfa297)
    }
    for(let i=-n;i<n;i+=2){
      const u=axis+(i+.5)*step
      if(Math.abs(u)<4.226)continue
      m.column(u,b.low-.212,.163,.069,h-b.low+.438,light,6)
      if(hotel){
        for(let j=1;j<floors;j++){
          const base=y+j*pitch+.762
          m.box(u-.698,base,.259,.99,.776,.527,0xa5a7a3,Skin.metal)
          m.wall(u-.698,base,.549,.987,.773,0xc1c5c3,Skin.louver)
        }
      }
    }
  })
}
