import { Model, Skin } from './mesh.ts'
import { line } from './details.ts'
import { type V3 } from './math.ts'
import { rock21 } from './twentyOneRock.ts'
import { driveLamp, rockBase } from './upperMasonry.ts'
import { hw, hz, paving, base, lip, rear, west, depth, rail, apron, turn, top,
  run, rise, lower, upper, foot, head, landing, bank, canopy, slope, post } from './twentyOnePlan.ts'

const stone=0xaba28f,path=0x90887e
function stairs(m:Model){
  const flight=(right:number,z0:number,n:number,y0:number)=>{
    const x=(rail+right)/2,w=right-rail
    for(let i=0;i<n;i++){
      const z=z0-(i+.5)*run,y=y0+(i+1)*rise
      m.box(x,-.623,z,w,y+.571,run,path,Skin.granite)
      m.box(x,y-.055,z+.008,w,.055,run+.017,0xb4ab9a,Skin.stone)
    }
  }
  flight(-hw,foot,lower,paving)
  m.box((rail-hw)/2,-.626,(lip+landing)/2,-hw-rail,turn+.626,landing-lip,path,Skin.paving)
  flight(west,lip,upper,turn)
  m.box((rail+west)/2,-.63,(rear+head)/2,west-rail,top+.63,head-rear,path,Skin.paving)
  m.box((rail+west)/2,.134,rear-.045,west-rail,top+.184,.131,0x867c68,Skin.rubble)
  m.box((rail+west)/2,top+.317,rear-.045,west-rail,.06,.159,stone,Skin.stone)
  m.at(-hw,0,0,-Math.PI/2,()=>{
    const g=base-paving
    rockBase(m,foot,hz,paving,base)
    rockBase(m,lip,landing,turn,turn+g)
    const s=(z:number,t:number,d:number):V3=>[z,(z===foot?paving:turn)+t,d]
    m.quad(s(landing,-.492,.021),s(foot,-.492,.021),s(foot,g,.021),s(landing,g,.021),stone,Skin.granite)
    for(let i=0;i<2;i++){
      const b=i*g/2,t=b+g/2
      m.quad(s(landing,b,.071),s(foot,b,.071),s(foot,t-.014,.071),s(landing,t-.014,.071),0xb9b09f,Skin.granite)
      m.quad(s(landing,t-.014,.071),s(foot,t-.014,.071),s(foot,t,.003),s(landing,t,.003),0xafa793,Skin.granite)
    }
    m.box(lip+.072,turn,.066,.128,1.222,.146,stone,Skin.granite)
  })
  m.at(west+depth/2,0,lip,0,()=>rockBase(m,-depth/2,depth/2,turn,turn+base-paving))
}

function bankWall(m:Model){
  const section=(i:number,n:number,f:number):V3=>{
    const [x,z,h]=bank[i],[a,b]=bank[Math.max(0,i-1)],[c,d]=bank[Math.min(bank.length-1,i+1)]
    const t=n/Math.hypot(c-a,d-b)
    return [x+(b-d)*t,h+f,z+(c-a)*t]
  }
  for(let i=1;i<bank.length;i++){
    const a=section(i-1,0,-.081),b=section(i,0,-.081)
    const low=([x,,z]:V3):V3=>[x,-.648,z]
    // A full-width perpendicular offset would turn back on itself at
    // the tight bend. Project the slope towards a common inland point.
    const back=([x,,z]:V3):V3=>[x+.397*(bank[bank.length-1][0]-x),-.379,z+.397*(rear-z)]
    const u=section(i-1,.223,.004),v=section(i,.223,.004)
    m.quad(low(a),low(b),b,a,0x786e5b,Skin.rubble)
    m.quad(a,b,section(i,0,0),section(i-1,0,0),stone,Skin.stone)
    m.quad(section(i-1,0,0),section(i,0,0),v,u,stone,Skin.stone)
    m.quad(u,v,back(b),back(a),0x83764e,Skin.lawn)
    if(i===1)m.quad(low(a),u,back(a),low(back(a)),0x736344,Skin.rubble)
  }
  rock21(m)
}

function canopyFrame(m:Model){
  const {front,back,end}=canopy,grey=0x928e88
  const point=(x:number,z:number,q=0):V3=>[x,2.235+.254*(x-hw)+q,z]
  m.quad(point(hw,front),point(end,front),point(end,back),point(hw,back),0xa19e94,Skin.metal)
  for(const z of [front,back]){
    m.quad(point(hw,z,-.152),point(end,z,-.152),point(end,z),point(hw,z),grey,Skin.metal)
    m.detail(()=>line(5,end-hw-1.054,x=>{
      const u=x+(end+hw)/2+.432
      m.box(u,-.403,z,.038,point(u,z)[1]+.391,.072,0x746f66)
    }))
  }
  const b=end-1.995
  m.box(b,0,back-1.06,4.291,5.178,2.112,0x77756f,Skin.render)
  m.wall(b,3.111,back+.034,4.011,1.921,0x514d48,Skin.grille,25,1)
  for(const y of [2.42,3.774,5.223])m.box(b,y,back+.113,4.347,.067,.179,grey)
  m.detail(()=>line(25,4.248,x=>m.box(b+x,.635,back+.174,.047,4.715,.12,0xb9b5a8)))
}

function eastWall(m:Model){
  // A second strip of broken stone runs just inside the roadside kerb,
  // changing height more slowly than the carriageway below it.
  for(let i=1;i<slope.length;i++){
    const point=(j:number,k:number):V3=>{
      const [x,z,y,h]=slope[j]
      if(k===0)return [x,-3.534,z]
      if(k===1)return [x,y-.083,z]
      if(k===2)return [x,y,z]
      if(k===3)return [x,y,z-.228]
      if(k===4)return [x,h,.231]
      return [x,h-.954,-1.85]
    }
    for(let k=0;k<5;k++){
      const fill=k<3
      m.quad(point(i-1,k),point(i,k),point(i,k+1),point(i-1,k+1),k===0?0x796e55:fill?stone:0x726740,
        k===0?Skin.rubble:fill?Skin.stone:Skin.lawn)
    }
    if(i===1||i===slope.length-1){
      const j=i===1?0:i
      for(let k=2;k<5;k++){
        const a=point(j,k),b=point(j,k+1)
        m.quad([a[0],-3.516,a[2]],[b[0],-3.516,b[2]],b,a,0x796e55,Skin.rubble)
      }
    }
  }
  driveLamp(m,post.x,paving,post.z)
}

export function ground21(m:Model){
  const pad=(x:number,u:number,z:number,t:number)=>{
    m.box((x+u)/2,-.83,(z+t)/2,u-x,paving+.83,t-z,path,Skin.paving)
  }
  pad(rail,hw+1.021,hz,apron)
  pad(rail,-hw,foot,hz)
  pad(hw,hw+1.021,.093,hz)
  stairs(m)
  bankWall(m)
  canopyFrame(m)
  eastWall(m)
}
