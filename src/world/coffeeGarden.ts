import { Model, Skin } from './mesh.ts'
import { spray } from './planting.ts'
import { TAU, random } from './math.ts'
import { porch, terrace, shadeX, shadeZ } from './coffeePlan.ts'

const dark=0x4c5142,metal=0x4c5146,cedar=0x956242
const foliage=[0x5e7c32,0x729443,0x8fa852,0x427036,0x526d35]
function vase(m:Model,x:number,y:number,z:number,r:number,n:number){
  const h=r*1.41
  m.column(x,y,z,r*.74,h,[0xa85d3b,0xb4ac8e,0x87654b][n%3],8,r,Skin.render)
  m.column(x,y+h-.059,z,r*1.071,.064,0xcc996d,8,r*1.071)
  const t=h+r*.52
  m.ellipsoid(x,y+t,z,r*1.439,r*1.212,r*1.284,foliage[n%5],7,4,false,Skin.foliage)
  m.detail(()=>{
    const twig=random(n*928+392)
    for(let i=0;i<7;i++){
      const a=i*TAU/7,x0=x+Math.cos(a)*r,z0=z+Math.sin(a)*r
      const top=y+t+r*(1.68+.45*Math.sin(13*i+n*8))
      m.beam([x,y+t,z],[x0,top,z0],.012,foliage[(n+i)%5],4)
      const color=foliage[(n+i*2)%5]
      for(let j=0;j<3;j++)spray(m,[x0,top,z0],r*1.281,r*1.316,color,twig)
      if(i%3===1&&n%3===1)m.ellipsoid(x0,top+r*.7,z0,.045,.058,.043,0xe36048,5,3)
    }
  })
}

function planterRail(m:Model,w:number,n:number){
  m.box(0,.048,0,w,.101,.082,metal)
  m.box(0,.953,0,w,.062,.07,metal)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    m.box(x,0,0,.046,1.037,.056,dark)
    if(!i)continue
    const length=w/n,c=x-length/2
    m.box(c,.72,.104,length-.058,.247,.231,cedar,Skin.decking)
    for(let j=0;j<3;j++)
      m.ellipsoid(c+length*(j-1)*.319,.961,.097,length*.241,.145+.043*Math.sin(6*i+j),.193,foliage[(i*3+j)%5],6,3)
    m.detail(()=>{
      const twig=random(i*59374)
      for(let j=1;j<=3;j++){
        const dx=x-j*length/4
        m.box(dx,.073,0,.026,.82,.032,dark)
        if((i+j)%3)continue
        const k=3+(i*17+j)%6
        m.beam([dx,.909,.216],[dx+.057,.932-.164*k,.442],.014,dark,4)
        for(let l=0;l<k;l++)for(let t=0;t<3;t++)
          spray(m,[dx+.092*Math.sin(l*2.41),.903-.164*l,.254+.024*l],.211,.188,foliage[(l+2*i)%5],twig)
      }
    })
  }
}

function table(m:Model){
  m.box(0,.706,0,1.581,.087,.873,0x655541,Skin.decking)
  for(const s of [-1,1]){
    for(const j of [-1,1])m.box(s*.632,0,j*.328,.071,.708,.069,metal)
  }
  for(const s of [1,-1]){
    const c=s===1?0x759684:0xd28843
    m.box(0,.417,.795*s,.476,.049,.45,c,Skin.metal)
    m.box(0,.614,.983*s,.464,.263,.064,c,Skin.metal)
    for(const k of [-1,1])m.beam([k*.216,0,s*.587],[k*.183,.867,s*.984],.022,dark,4)
    for(const k of [-1,1])m.beam([k*.197,0,s*1.032],[k*.19,.45,.615*s],.024,dark,4)
  }
  vase(m,.134,.793,.187,.082,2)
}

export function coffeeGarden(m:Model){
  m.at(-2.644,terrace,-.177,0,()=>planterRail(m,5.974,7))
  m.at(-5.573,terrace,-2.473,-Math.PI/2,()=>planterRail(m,4.81,6))
  m.at(3.666,4.499,.262,0,()=>planterRail(m,4.078,5))
  m.at(shadeX,terrace,shadeZ,0,()=>{
    m.column(0,.037,0,.039,2.536,dark,7)
    m.column(0,2.114,0,1.664,.472,0xebe2c8,8,.07,Skin.render)
    m.column(0,2.543,0,.073,.104,cedar,8)
    m.detail(()=>{
      for(let j=0;j<8;j++)m.beam([0,2.568,0],[1.666*Math.cos(j*TAU/8),2.109,1.666*Math.sin(j*TAU/8)],.017,metal,4)
      table(m)
    })
  })
  m.at(4.526,porch,1.388,Math.PI*.5,()=>table(m))
  for(const [i,x] of [-5.111,-4.367,-2.477,-1.871,-1.147,-.609,3.941,4.414,5.373].entries())
    vase(m,x,.062,2.946+.089*(i%4),.174+.048*(i%3),i)
  m.platform(4.759,-.931,3.267,2.251,.993,.776,0x8a755c,Skin.ashlar,0x736952,Skin.lawn)
  m.detail(()=>{
    const leaves=random(388525)
    for(let j=0;j<51;j++){
      const x=-5.64+4.877*leaves(),v=3.161+.552*leaves(),h=.226+.649*leaves()
      for(let i=0;i<4;i++)spray(m,[x+i*.031,h,v],.361,.418,foliage[j%5],leaves)
    }
  })
  m.at(-4.136,.323,.34,0,()=>{
    m.box(.097,.571,0,2.913,.071,.48,cedar,Skin.decking)
    for(let i=0;i<5;i++)vase(m,-1.054+i*.567,.62,0,.115+.026*(i%3),i+1)
  })
}
