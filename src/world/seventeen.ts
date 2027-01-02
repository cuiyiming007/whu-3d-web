import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { facade, sides } from './details.ts'
import { verandaRoof } from './villaHip.ts'
import { badge } from './villaMasonry.ts'
import { windowBays, panelLeaf, plinth, type Bay } from './villaBays.ts'
import { singleArcade } from './verandas.ts'
import * as plan from './seventeenPlan.ts'
import { jingchu } from './seventeenSign.ts'
import { canopy, stacks, westInfill, glazedLeaf, notice, porchDetails } from './seventeenDetails.ts'
import { half, front, wall, projection, cx, edge, sill, plinthTop, first, belt, second, high, west } from './seventeenPlan.ts'
import { grounds17 } from './seventeenGround.ts'

const brick=0x7b8085,trim=0xebe8de,tile=0x63463d,red=0x85232a,roof=9.013
const width=1.096,doorHeight=2.26,depth=front+wall,entry=west.door+projection/2

/** A lintel over the rectangular opening in the brick wall would cut the
 * fanlight in two. Fill just the spandrels and line the curved reveal. */
function sideDoor(m:Model){
  const rad=.628,r=.546,spring=first+2.034
  m.at(entry,0,0,0,()=>{
    panelLeaf(m,0,first,rad*2,2.043,red)
    const p=(i:number,d:number,z:number):V3=>[d*Math.cos(i*Math.PI/18),spring+d*Math.sin(i*Math.PI/18),z]
    for(let j=0;j<18;j++){
      const a=p(j,rad,0),b=p(j+1,rad,0)
      m.quad(a,b,[b[0],spring+rad,0],[a[0],spring+rad,0],brick,Skin.bond)
      m.quad(a,b,p(j+1,rad,-.204),p(j,rad,-.204),0x8a7c72)
      m.quad(p(j+1,rad,.032),p(j,rad,.032),p(j,rad+.089,.032),p(j+1,rad+.089,.032),trim)
      m.quad(p(j+1,r,-.164),p(j,r,-.164),p(j,rad,-.164),p(j+1,rad,-.164),red)
      m.tri([0,spring,-.17],p(j,r,-.17),p(j+1,r,-.17),0x313739)
      if(j%3===0)m.beam([0,spring,-.128],p(j,r,-.128),.021,red,4)
    }
    m.box(0,spring-.026,-.123,1.207,.063,.096,red)
    for(const s of sides)m.box(s*(rad+.045),first,.006,.091,2.043,.066,trim)
    canopy(m)
  })
}

function windows(k:number){
  const bays:Bay[]=[]
  const pair=(x:number,y:number,w=1.14)=>bays.push({x,y,w,h:1.701,transom:true,paint:red,sill:y>belt})
  const low=(x:number,lights=2)=>bays.push({x,y:1.099,w:.838,h:1.122,lights,
    bars:lights===1?3:0,sill:false,paint:red})
  if(!k){
    low(-2.291,1)
    for(const y of [belt,high])pair(-2.101,y,1.191)
    for(const y of [sill,first,second])bays.push({x:cx,y,w:width,h:doorHeight,lights:0})
  }else if(k===3){
    const x=depth/2-2.236
    low(x)
    for(const y of [belt,high])pair(x,y)
    bays.push({x:entry,y:first,w:1.256,h:2.662,lights:0,lintel:false})
  }else if(k===1){
    const x=1.561-depth/2
    low(x)
    for(const y of [belt,high])pair(x,y)
  }else{
    for(const y of [belt,high])pair(-2.447,y)
    pair(1.965,high,.824)
    bays.push({x:1.177,y:first,w:1.145,h:2.214,lights:0})
  }
  return bays
}

function rooms(m:Model){
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-3.975,0,2*half,3.724,depth,brick,Skin.bond)
    facade(m,2*half,depth,(w,k)=>{
      windowBays(m,-w/2,w/2,roof,brick,windows(k))
      const stripe=(a:number,b:number)=>m.box((a+b)/2,belt-.141,.024,b-a+.117,.141,.163,trim)
      if(!k){
        plinth(m,-half,cx-width/2,plinthTop)
        plinth(m,cx+width/2,half,plinthTop)
        stripe(-half,cx-edge)
        panelLeaf(m,cx,sill,width,doorHeight,0x612524)
        for(const a of sides)m.box(cx+a*(width/2-.03),sill,-.009,.086,doorHeight,.068,trim)
        m.box(cx,sill+doorHeight-.058,.004,width+.03,.082,.054,trim)
        for(const y of [first,second])glazedLeaf(m,y,width,doorHeight,trim)
        notice(m)
      }else{
        plinth(m,-w/2,w/2,plinthTop)
        if(k===3){
          stripe(west.turn+projection*.5,w/2)
          sideDoor(m)
          westInfill(m)
        }else if(k===2){
          stripe(-half,.502)
          stripe(1.846,half)
          panelLeaf(m,1.177,first,1.145,2.214,red)
        }else{
          stripe(-w/2,w/2)
          badge(m,-w/2+.072,5.405,.019,17)
        }
      }
    })
    stacks(m)
  })
}

function arcade(m:Model){
  singleArcade(m,plan,brick,trim,roof)
  porchDetails(m,trim)
  badge(m,-edge+.473,5.399,.032,17)
  const u=-edge+.415
  m.box(u,.784,.029,.423,2.047,.063,0x592322)
  m.label(u,1.804,.064,.409,2.036,[...'荆楚文库工作室'].join('\n'),'#9bd9bf','transparent',undefined,jingchu)
}

export function seventeenth(m:Model){
  rooms(m)
  verandaRoof(m,plan,brick,tile,{
    base:roof+.217,eave:9.08,peak:10.714,edge:.668,rake:.366,overhang:.405,pitch:.568,curved:true,
  })
  m.at(cx,0,front,0,()=>arcade(m))
  grounds17(m,brick,tile)
}
