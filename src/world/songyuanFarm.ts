import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { labs } from './songyuanRows.ts'
import { farmRoof } from './songyuanFarmRoof.ts'
import { passage } from './songyuanPassage.ts'
import { wing,span,front,back,projection,porch,landing,steps,tread,rise,end } from './songyuanLabsPlan.ts'

const paint=0xe3dfd2,trim=0xc2bdb2,base=0x999185,shade=0x394957
const edge=0xb4b2a7,granite=0xc7c6c0,glass=0x445562

function openings(m:Model,n:number,d:number,w=1.838){
  line(n,d,(x,i)=>{
    for(let j=0;j<3;j++){
      const y=18.259+j*3.459
      m.wall(x,y,.038,w,2.402,shade)
      m.wall(x,y+.063,.067,w-.12,2.284,glass,Skin.glass,2,1)
      m.detail(()=>{
        m.wall(x,y+1.633,.103,w,.076,0x9b9c92)
        m.box(x,y-.089,.122,w+.091,.109,.243,trim,Skin.washed)
        if(!j)line(9,w-.07,u=>m.wall(x+u,y,.125,.033,2.387,0x838b89))
        if(j!==2&&i%3===1){
          m.box(x,y+2.435,.224,.951,.617,.518,edge,Skin.panel)
          m.wall(x,y+2.469,.519,.889,.536,0xa6a7a2,Skin.compressor)
        }
      })
    }
  })
}

function entrance(m:Model){
  const wood=0x393c3e
  m.at(-.076,landing,projection,0,()=>{
    m.box(0,0,.047,5.473,3.161,.158,wood,Skin.metal)
    m.wall(0,.076,.138,5.258,2.971,glass,Skin.glass,6,1)
    m.box(0,2.41,.146,5.254,.093,.143,wood)
    const l=porch-projection
    m.box(0,3.032,l/2,6.729,.253,l+.689,trim,Skin.washed)
    m.box(0,3.261,l/2,6.828,.082,l+.793,shade)
    m.platform(0,-1.368,l/2,7.709,1.368,l,base,Skin.washed,granite,Skin.granite)
    for(const s of sides){
      m.box(2.887*s,0,.168,.382,3.212,.478,edge,Skin.granite)
      m.box(.141*s,.913,.197,.041,.643,.079,0x998257)
      m.box(5.396*s,3.468,.096,.617,6.639,.201,paint,Skin.render)
    }
    for(let i=0;i<steps;i++)
      m.platform(0,-1.424,l+tread*(i+.5),7.709,1.424-i*rise,tread,base,Skin.washed,granite,Skin.granite)
    m.platform(0,-.891,end-projection+.271,7.709,.891-steps*rise,.542,base,Skin.washed,granite,Skin.granite)
    for(let j=0;j<2;j++)line(3,6.36,x=>m.wall(x,3.988+j*3.503,.129,2.802,2.404,glass,Skin.glass,3,2))
    for(const k of sides)for(const i of [1,2])m.at(k*(3.91+i*2.461),-landing,0,0,()=>openings(m,1,0))
  })
}

/** 农田水利楼. The central doors face the service road on the south.
 * The end ranges meet the back of No. 8, leaving the courtyard open. */
export function waterFarm(m:Model){
  m.at(labs.x,0,labs.z,labs.yaw,()=>{
    const z=(front+back)/2,d=front-back
    m.box(0,11,z,2*wing,17.168,d,paint,Skin.render,.871)
    m.box(0,11,z,2*wing+.113,5.456,d+.096,base,Skin.washed)
    m.box(0,27.841,z,2*wing+.715,.282,d+.756,trim,Skin.washed)
    m.box(-.076,11,(front+projection)/2,2*span,17.17,projection-front,paint,Skin.render,.887)
    m.at(0,0,back,Math.PI,()=>openings(m,12,41.322))
    for(const s of sides){
      m.at(s*wing,0,z,s*Math.PI/2,()=>openings(m,6,17.446,2.015))
      m.at(s*(wing+span)/2,0,front,0,()=>openings(m,9,27.419))
      m.at(s*span-.076,0,z+12.55,s*Math.PI/2,()=>openings(m,1,0,1.282))
    }
    entrance(m)
    farmRoof(m)
    passage(m)
  })
}
