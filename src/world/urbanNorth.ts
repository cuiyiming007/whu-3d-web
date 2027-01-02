import type { V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { screenSign } from './urbanIdentity.ts'
import { bay, east, firstBay, joint, north, west, wing } from './urbanPlan.ts'
import { brace, brick, concrete, edge, lights, rail, shutter, steel } from './urbanParts.ts'

const floor=3.834
const blue=0x287d85,cap=0x79a6a5,post=0x235b61

/** Each tall opening contains an open stair and curved solid balustrade.
 * First climb straight from the back, then turn through the semicircle. */
function landing(m:Model,y:number){
  m.box(0,y-.266,-2.427,bay,.302,6.871,concrete,Skin.panel)
  rail(m,0,y+.041,.957,bay-.17)
  m.box(0,y+2*floor-.376,-2.854,bay,.364,5.895,edge,Skin.panel)
  for(let j=0;j<2;j++)lights(m,0,y+j*floor+.351,-5.267,bay-.543,3.122,7)
  for(const s of [-1,1]){
    m.box(s*(bay*.5-.13),y,-2.593,.26,floor*2-.261,5.377,edge,Skin.panel,.8,true)
    m.box(s*bay*.49,y-.174,.399,.137,.256,1.255,concrete)
  }
  const p=(t:number,y:number,r:number):V3=>[1.106+r*Math.cos(t),y,-2.795+r*Math.sin(t)]
  const turn=2.117
  m.box(1.129,y+turn-.22,-2.762,3.143,.22,.316,concrete)
  for(let k=0;k<16;k++){
    const a=Math.PI*k/16,b=Math.PI*(k+1)/16
    m.quad(p(a,y+turn-.22,1.576),p(b,y+turn-.22,1.576),p(b,y+turn+1,1.576),p(a,y+turn+1,1.576),edge,Skin.render,.31,1.23,.79)
    m.tri(p(a,y+turn-.212,1.576),p(b,y+turn-.212,1.576),p(a,y+turn-.212,0),concrete)
  }
  m.detail(()=>{
    for(let k=0;k<13;k++){
      const z=-5.048+.21*k
      m.box(1.973,y+k*turn/13-.108,z,1.456,turn/13+.108,.216,concrete)
    }
    const balustrade=(x:number,a:number,b:number,z:number,dz:number)=>{
      m.beam([x,y+a+.92,z],[x,y+b+.92,z+dz],.043,steel)
      for(let j=0;j<=6;j++){
        const at=z+dz*j/6,h=y+a+(b-a)*j/6
        m.beam([x,h-.061,at],[x,h+.92,at],.024,steel,4)
      }
    }
    balustrade(2.675,0,turn,-5.011,2.399)
    for(let k=0;k<11;k++){
      const z=-2.834-.215*k
      m.box(.227,y+turn-.089+k*(floor-turn)/11,z,1.374,.089+(floor-turn)/11,.217,edge)
    }
    balustrade(-.424,turn,floor,-2.797,-2.257)
    for(let i=0;i<16;i++){
      const a=Math.PI*i/16,b=Math.PI*(i+1)/16
      m.beam(p(a,y+turn+1.039,1.583),p(b,y+turn+1.039,1.583),.032,steel,4)
    }
  })
}

/** North range seen from the tree-lined street. Three double-height
 * openings ascend successively, independently of the studio floors. */
function backRange(m:Model){
  for(let i=1;i<9;i++){
    const x=joint(i+.5),rows=i<5?4:5
    const hole=i===2?0:i===5?1:i===7?2:-5
    m.at(x,0,north,Math.PI,()=>{
      m.box(0,-6.335,-8.201,bay,6.335+rows*floor,5.381,brick,Skin.bond,.82,true)
      for(let j=-1;j<rows;j++){
        const y=j*floor
        if(j===hole){
          landing(m,y)
          continue
        }
        if(j===hole+1)continue
        const low=j===-1?-6.335:y
        m.box(0,low,-2.78,bay,y+floor-low,5.565,brick,Skin.bond,.771,true)
        for(const s of [-1,1]){
          if(j!==-1||i>=4){
            lights(m,s*bay*.25-.433,y+1.156,.043,2.615,2.312,2)
            shutter(m,s*bay*.25-.433,y+.087,.045,2.613,1.063)
          }
          m.box(s*bay*.25+1.433,y+2.683,.158,.978,.159,.343,concrete,Skin.panel,.824,true)
        }
        m.box(0,y-.309,.139,bay,.408,.379,concrete,Skin.panel)
        m.box(0,y,.136,.26,floor,.424,concrete,Skin.panel,.918,true)
      }
      for(const sign of [-1,1])m.box(sign*(bay/2-.116),-4.879,.116,.242,rows*floor+4.85,.49,concrete,Skin.panel,.816,true)
      m.box(0,rows*floor-.419,.088,bay,.503,.659,edge)
      if(i===3||i===4)m.box(0,15.306,-5.173,bay,1.069,10.601,brick,Skin.bond)
    })
  }
  m.at(east,0,-5.357,Math.PI*.5,()=>{
    for(let j=0;j<5;j++){
      const y=j*floor
      lights(m,.713,y+1.227,.054,5.625,2.103,4)
      m.box(0,y-.31,.754,10.903,.374,1.69,concrete,Skin.panel)
      rail(m,0,y+.073,1.571,10.804)
    }
    lights(m,.796,-4.23,.076,4.739,3.762,4)
    m.box(1.262,-.563,.912,5.828,.244,2.223,concrete)
  })
}

function screen(m:Model){
  const l=west-1.071,r=wing-6.598,w=r-l,x=(l+r)/2
  const bottom=.65,top=17.764
  const depth=(y:number)=>-12.15-.987*((y-8.526)/9.182)**4
  // Sweep back the bottom courses and carry the top edge over the flat
  // roof. Model the spaces between the metal battens, including the sky.
  for(let i=0;i<93;i++){
    const y=bottom+(top-bottom)*i/92,z=depth(y)
    m.box(x,y,z,w,.091,.152,i<3||i>=91?cap:blue,Skin.metal,.718,true)
  }
  for(let i=0;i<=10;i++){
    const a=l+i*w/10
    for(let k=0;k<8;k++){
      const y=bottom+(top-bottom)*k/8,h=(top-bottom)/8
      m.beam([a,y,depth(y)+.052],[a,y+h,depth(y+h)+.052],.084,post,4)
    }
    m.box(a,top-.096,-9.965,.14,.147,6.581,blue,Skin.metal)
  }
  for(let j=0;j<16;j++)m.box(x,top-.126,-13.237+.381*j,w,.108,.124,cap,Skin.metal)
  m.box(x-.547,top-.103,-10.269,8.846,.169,5.321,0x236487,Skin.sheet)
  screenSign(m,-46.945,10.667,-12.43)
}

export function rearStudios(m:Model){
  backRange(m)
  const n=5,w=(wing-west)/n
  for(let i=0;i<n;i++){
    const x=west+(i+.5)*w
    m.at(x,0,north,Math.PI,()=>{
      m.box(0,-5.306,-6.111,w,20.467,9.514,brick,Skin.bond,.761,true)
      for(let j=0;j<4;j++){
        const a=j*floor
        lights(m,0,a+.438,-1.316,w-.98,2.971,7)
        m.box(0,a-.372,-.604,w,.382,2.122,concrete)
        rail(m,0,a+.011,.327,w-.092)
      }
      m.box(-w*.5+.123,-3.38,-.011,.269,18.493,.525,concrete,Skin.panel,.84,true)
    })
  }
  m.at(west,0,-5.471,-Math.PI*.5,()=>{
    for(let j=0;j<4;j++){
      m.box(0,j*floor-.227,.596,10.531,.352,1.508,concrete)
      rail(m,0,j*floor+.119,1.249,10.268)
      lights(m,0,j*floor+.34,.038,6.729,2.761,5)
    }
  })
  brace(m,west-.15,-2.998,west+1.676,.97+2.998,north-.093,.512,.604)
  const gap=joint(1)-firstBay
  m.box(firstBay+gap/2,-5.991,-5.51,gap,21.812,11.373,concrete,Skin.panel,.84,true)
  m.at(firstBay+gap/2,0,-11.173,Math.PI,()=>{
    lights(m,0,.108,.08,3.015,14.808,3)
    for(const s of [-1,1])m.box(s*3.114,-2.914,1.009,2.395,19.19,2.483,concrete,Skin.panel,.818,true)
  })
  screen(m)
}
