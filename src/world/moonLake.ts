import { Model, Skin } from './mesh.ts'
import { boundsOf, distToSegment, inside, lerp, random, type V2 } from './math.ts'
import type { CampusData, Relief } from './terrain.ts'
import { pave } from './pavement.ts'

type Lake=CampusData['moon']
export const moonLevel=.632, moonDeck=1.758
const concrete=0xb5b3a6,rail=0x5c544b

/** The mapped path makes several right turns. Keep the corners of the
 * buffered polygon, including the two short extensions over dry ground. */
function endFace(a:V2,b:V2,bridge:V2[]){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  return [bridge[0],bridge[bridge.length-1]].some(p=>Math.hypot(p[0]-x,p[1]-z)<1.19)
}
export function overMoonDeck({deck,bridge}:Lake,x:number,z:number){
  if(!inside(deck,x,z))return
  for(let i=0;i<deck.length;i++){
    const a=deck[i],b=deck[(i+1)%deck.length]
    if(distToSegment(x,z,a,b)<.245&&!endFace(a,b,bridge))return null
  }
  return moonDeck
}

function bankWall(m:Model,r:Relief,loop:V2[],island:boolean){
  const base=moonLevel-.208
  for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length]
    const w=Math.hypot(b[0]-a[0],b[1]-a[1])
    const steps=Math.ceil(w/1.45)
    for(let j=0;j<steps;j++){
      const x=lerp(a[0],b[0],j/steps),z=lerp(a[1],b[1],j/steps)
      const u=lerp(a[0],b[0],(j+1)/steps),v=lerp(a[1],b[1],(j+1)/steps)
      const p=r.meshHeight(x,z)+.054,q=r.meshHeight(u,v)+.054
      m.quad([x,base,z],[u,base,v],[u,q,v],[x,p,z],island?0x817451:0x928979,Skin.rubble,w/steps,p-base,.58)
      if(!island)m.beam([x,p,z],[u,q,v],.097,0xa39b87,5)
    }
  }
}

function crossing(m:Model,{bridge,deck}:Lake){
  const y=moonDeck
  m.polygon(deck,y,0xafa89c,Skin.paving)
  for(let i=0;i<deck.length;i++){
    const [x,z]=deck[i],[a,b]=deck[(i+1)%deck.length]
    const length=Math.hypot(a-x,b-z)
    m.quad([x,y-.304,z],[a,y-.304,b],[a,y,b],[x,y,z],concrete,Skin.render,length,.304,.6)
    if(endFace([x,z],[a,b],bridge))continue
    const at=(d:number,h:number):[number,number,number]=>[lerp(x,a,d),y+h,lerp(z,b,d)]
    for(const h of [.104,.987])m.beam(at(0,h),at(1,h),.073,rail,6)
    const n=Math.ceil(length/2.027)
    for(let j=0;j<=n;j++){
      const [u,,v]=at(j/n,0)
      m.box(u,y-.021,v,.112,1.085,.112,rail)
      if(j%2===0)m.box(u,moonLevel-.15,v,.242,y-moonLevel+.104,.242,0x8b887c,Skin.render)
    }
    m.detail(()=>{
      for(const h of [.376,.693])m.beam(at(0,h),at(1,h),.026,0x625a50,5)
      const n=Math.ceil(length/.22)
      for(let j=1;j<n;j++)m.beam(at(j/n,.116),at(j/n,.98),.017,rail,4)
    })
  }
}

export function moonLake(r:Relief,moon:Lake) {
  const m=new Model(),{bank,island}=moon
  m.polygon(bank,moonLevel,0x467c77,Skin.lake,[island])
  pave(m,r,island,0,0x72793b,Skin.lawn)
  bankWall(m,r,bank,false)
  bankWall(m,r,island,true)
  crossing(m,moon)

  const {x,z}=boundsOf(island),rand=random(1476)
  for(let j=0;j<13;j++) {
    const a=j*2.399,b=4.449*Math.sqrt(j/13),u=x+b*Math.sin(a),v=z+b*Math.cos(a),h=1.4+rand()*2
    const floor=r.meshHeight(u,v)
    m.column(u,floor-.077,v,.107,h,0x594731,6,.062)
    m.ellipsoid(u,floor+h,v,1.607,1.68+rand()*1.871,1.679,j%2?0x586d37:0x6f823d,8,5,false,Skin.foliage)
  }
  return m
}
