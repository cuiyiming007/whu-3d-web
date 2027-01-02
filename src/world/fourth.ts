import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, type V2, type V3 } from './math.ts'
import { sides, line } from './details.ts'
import { fourthApproach } from './fourthApproach.ts'
import { fourthHall } from './fourthHall.ts'
import { fourthPortico } from './fourthPortico.ts'
import { fourthBay } from './fourthBay.ts'
import { tiledRim } from './tiledRim.ts'
import { condenser, drain } from './campusFittings.ts'
import { fans, eaveHeights, fourthGate, sideBeds } from './fourthPlan.ts'

const cement=0xc4bdb1, polished=0xd8d1c1, metal=0x303a3c, tiles=0x367e6d

/** Irregular curtains of ivy, confined to the masonry at the sides of
 * window openings. The leaf clusters take the same season as the trees. */
function ivy(m:Model,x:number,y:number,length:number,spread:number,seed:number) {
  const rng=random(seed)
  let dx=0
  const n=Math.max(2,Math.floor(length/.294))
  const vine=0x645337
  for(let i=0;i<n;i++) {
    const t=i/n,p=y-t*length,s=spread*(1-t*.631)
    const u=x+dx
    dx=(dx+(rng()-.5)*.35)*.78
    const c=shade(0x54772f,.776+rng()*.534),tip=x+dx
    if(i%2===0)m.ellipsoid(u,p,.17,s*(.549+rng()*.397),.429,.239,c,5,3,false,Skin.foliage)
    m.detail(()=>{
      const rng=random(37*seed+i*173)
      m.beam([u,p,.342],[tip,p-length/n,.338],.019,vine,3)
      for(let j=0;j<5;j++){
        const a=u+(rng()-.5)*s*1.788,b=p+(rng()-.5)*.459
        const r=.082+.131*rng(),z=.289+rng()*.178,e=r*(rng()-.5)
        const col=shade(c,.813+rng()*.477)
        m.folded([a+e,b-r,z],[a+r,b+.04,z-.015],[a-e*.51,b+r,z-.08],[a-r,b,z+.093],col,Skin.foliage)
      }
    })
  }
}

function largePane(m:Model,x:number,y:number,w:number,h:number,cols=3,rows=3){
  m.wall(x,y-.079,.027,w+.183,h+.154,0x56514b)
  m.wall(x,y,.056,w,h,0x4a656d,Skin.glass,cols,rows,.81)
  m.box(x,y-.147,.094,w+.243,.116,.26,0xb3ab9e)
  m.detail(()=>{
    line(cols+1,w,u=>m.box(u+x,y-.019,.114,.074,h+.092,.081,metal))
    line(rows+1,h,v=>m.box(x,y+v+h*.5,.112,w+.085,.076,.095,metal))
  })
}

// A pair of slit vents above each pier, with the stippled, scored surface
// of the cast façade continued all the way to the underside of the tiles.
function vents(m:Model,x:number,h:number) {
  for(const s of sides) {
    m.wall(x+s*.276,h-1.095,.053,.243,.462,0x49443c)
    m.detail(()=>{
      m.wall(x+s*.276,h-1.095,.081,.043,.462,0x988f7e)
      m.wall(x+s*.276,h-.953,.087,.243,.037,0xc3b8a3)
    })
  }
}

// The wing nearest No. 5 has a second row of classrooms. At the bend
// between them, much smaller windows pick out the stair landings.
function upperWing(m:Model,i:number,w:number,h:number) {
  if(i===1||i===4){
    const count=i===1?2:3,span=i===1?3.778:8.393,offset=i===1?0:-1.04
    line(count,span-span/count,(x,j)=>{
      for(const y of [1.599,7.209])largePane(m,offset+x,y,span/count*.749,2.951,2,3)
      if(i===1||j!==1)condenser(m,offset+x+(j===0?-.339:.367),6.245)
    })
    if(i===4){
      line(4,8.053,v=>largePane(m,w/2-1.638,6.02+v,.634,.64,1,1))
      line(9,10.37,y=>m.wall(0,5.988+y,.011,w,.023,0xa09889))
      line(8,10.286,x=>m.wall(x,.712,.014,.021,10.861,0x9f998c))
    }
  }else if(i===2){
    for(const y of [1.793,4.471,7.112,9.697])largePane(m,w*.276,y,1.935,.87,2,1)
    for(const x of [-.373,.142,.415])ivy(m,w*x,h-.975,7.916,.592,Math.round(x*73))
  }else if(i===3){
    for(let j=0;j<4;j++)ivy(m,-w*.39+j*.234*w,h-1.363,6.841+(j%3)*.637,.511,j+437)
  }else{
    const count=Math.max(1,Math.floor(w/3.562))
    line(count,w-w/count,x=>{
      largePane(m,x,1.896,Math.min(w/count*.695,2.361),3.271)
      largePane(m,x,7.204,Math.min(w/count*.695,2.361),2.962,2,3)
    })
  }
  drain(m,-w/2+.282,h-.457,0xc5c4b5)
  ivy(m,-w/2+.171,h-.683,h-1.38,.637,837*i)
}

// The upper edge of the tiled skirt is proud of the waterproofing.
// Braces divide the gutter at regular intervals on the flat side.
function roofEdge(m:Model,w:number,h:number,rail:boolean){
  const n=Math.max(1,Math.round((w-.34)/3.087))
  m.wall(0,h+.041,-.244,w,.146,0x88847c)
  line(n+1,w-.41,u=>m.box(u,h+.059,-.233,.268,.573,.387,0xb7ad9a,Skin.weathered))
  if(rail){
    for(const y of [h+1.034,h+1.253])m.box(0,y,-.193,w,.042,.031,metal)
    line(n*2+1,w-.041,u=>m.box(u,h+.826,-.178,.046,.451,.051,metal))
  }
}

function wing(m:Model,plan:V2[],index:number){
  const h=eaveHeights[index]
  for(const [i,[x,z]] of plan.entries()){
    const [a,b]=plan[(i+1)%plan.length],w=Math.hypot(x-a,z-b)
    const joint=(index===0&&i===plan.length-1)||(index!==0&&i===0)||(index===1&&i===6)
    m.at((x+a)/2,0,(z+b)/2,Math.atan2(z-b,a-x),()=>{
      if(!joint)m.detail(()=>roofEdge(m,w,h,index>0&&(i===2||i===4||i===8||i===10)))
      if(index===0&&i===0)return // articulated entrance front, below
      m.wall(0,-2,0,w,h+2,cement,Skin.granite,w,h,.734)
      if(joint||w<2.99||index===2&&i===plan.length-1)return
      m.wall(0,-.16,.023,w,1.492,0xb6ad9d,Skin.ashlar)
      if(index===0)return upperWing(m,i,w,h)
      const count=Math.max(1,Math.round(w/4.13))
      line(count,w-w/count,(u,j)=>{
        const rise=4.554,base=h-rise-1.962
        largePane(m,u,base,Math.min(2.941,w/count*.732),rise)
        if((!j||j===count-1)&&w>7.331)condenser(m,u+.349,base-1.11,1,true)
        if(j===count-1)return
        const p=u+w/count*.5
        vents(m,p,h)
        m.detail(()=>m.wall(p,-.052,.037,.023,h-1.058,0x82786d))
        if((j+i+index)%2===0||b< -7)ivy(m,p,h-1.221,h*(.394+.391*((i+index)%3)/2),.697,43*i+7*j)
      })
      if(w>7.4){
        drain(m,-w/2+.463,h-.464,0xccc7bb)
        ivy(m,w/2-.484,h-.896,h-1.124,.662,i*16+index)
        for(let j=0;j<Math.floor(w/1.13);j++){
          if((i+j*2)%7===4)continue
          ivy(m,-w/2+.683+j*1.082,h-.603,.73+.372*(j%4),.807,i*43+j*11)
        }
      }
    })
  }
  const upper=index===0
  tiledRim(m,plan,h,1.376,.765,.409,tiles,0xdad0bd,upper?0x979491:0xc8c4bc,true,{cast:'board',drips:upper,deck:upper?Skin.membrane:Skin.paving})
  if(upper)m.detail(()=>{
    m.box(-21.147,h+.043,-.905,.937,.113,.764,0xaca592,Skin.metal)
    m.box(-21.147,h+.148,-.905,.828,.06,.664,0xc7c9bf,Skin.metal)
    for(const x of [-31.84,-16.11])m.box(x,h+.039,-3.719,.253,.156,.379,metal)
  })
}

function entranceWall(m:Model) {
  const h=eaveHeights[0]
  m.wall(-3.21,6.236,.003,21.435,h-6.236,cement,Skin.washed,21.435,h-6.236,.932)
  for(const [x,w] of [[-8.258,11.338],[4.574,3.801]])m.wall(x,-1.831,.003,w,8.078,cement,Skin.washed,w,8.078,.717)
  // Fine joints and the woody stems that run across the lintels.
  m.detail(()=>{
    for(let i=0;i<8;i++)for(const [x,w] of [[-8.258,11.338],[4.574,3.801]])
      m.wall(x,.95+i*1.327,.032,w,.024,0x948b7d)
    for(let i=0;i<4;i++){
      const p=(x:number):V3=>[x,10.813+.178*Math.cos(x*1.69+i)+.077*i,.139+.013*i]
      for(let j=0;j<26;j++){
        const u=j*.706-11.93
        m.beam(p(u),p(u+.706),.016,0x5c5346,3)
        if((j+i*2)%7===0)m.beam(p(u),[u-.377,10.46,.131],.013,0x5c5346,3)
      }
    }
  })
  // Three pairs immediately above the portico, two more to the left.
  for(let k=-3;k<=1;k++) {
    for(const s of sides)largePane(m,k*4.197+s*.873,7.825,1.465,2.617,2,2)
    vents(m,(k+.5)*4.197,h+.133)
    if(k< -1){
      largePane(m,k*4.154,2.082,2.626,3.896)
      if(k===-2)condenser(m,k*4.154+.571,1.036)
    }
  }
  for(const x of [-10.398,-6.251,-2.073,2.063,6.219]) {
    m.wall(x,6.244,.039,.023,h-7.649,0x918575)
    if(Math.abs(x)>4.5)ivy(m,x,h-1.066,6.395,.322,Math.round(x*213.1))
  }
  drain(m,-6.656,h-.404,0xded9cc)
  fourthHall(m)
  fourthBay(m)
}

// The smaller doorway between the two north-facing fans. The pointed
// roof in the night photograph is separate from the lintel of the door.
function sideDoor(m:Model) {
  m.wall(0,.017,.022,4.467,8.155,cement,Skin.granite)
  m.wall(0,.093,.084,3.634,2.798,0x435f61,Skin.glass,6,2)
  line(7,3.597,x=>m.box(x,.094,.136,.065,2.836,.078,metal))
  for(const s of sides)m.box(s*.099,.838,.247,.033,.614,.048,polished)
  largePane(m,0,3.455,3.287,3.678,3,3)
  m.box(0,2.901,.655,4.884,.385,1.771,polished,Skin.granite)
  m.box(0,3.252,.655,4.922,.121,1.838,tiles)
  const p:V3=[0,8.11,3.771]
  m.tri([-2.971,8.113,.18],[2.971,8.113,.18],p,cement)
  m.tri([2.971,8.573,.18],[-2.971,8.573,.18],[0,8.559,3.771],0xa19989)
  for(const s of sides)m.at(-1.472*s,8.415,1.944,-s*.886,()=>{
    m.box(0,-.306,0,4.716,.388,.321,cement,Skin.granite)
    m.box(0,.062,0,4.898,.151,.373,tiles,Skin.roof)
  })
}

function plantedCourt(m:Model) {
  m.polygon([[7.556,-8.274],[2.896,-19.32],[20.201,-19.32],[15.716,-8.274]],.098,0xb8b0a1,Skin.paving)
  for(const bed of sideBeds) {
    m.polygon(bed,.389,0x527638,Skin.lawn)
    for(let i=0;i<4;i++){
      const [x,z]=bed[i],[a,b]=bed[(i+1)%4]
      m.at((x+a)/2,0,(z+b)/2,Math.atan2(z-b,a-x),()=>{
        const w=Math.hypot(x-a,z-b)
        m.box(0,-.178,0,w+.048,.559,.158,0x988d80,Skin.ashlar)
        m.box(0,.382,0,w+.08,.074,.184,polished,Skin.granite)
      })
    }
    for(let i=0;i<13;i++){
      const t=(i+.5)/13
      const p=(j:number)=>lerp((bed[0][j]+bed[3][j])/2,(bed[1][j]+bed[2][j])/2,t)
      m.ellipsoid(p(0),.398,p(1),.752,.8+.173*Math.sin(i*2.342),.775,i%3?0x5c7c3a:0x698442,8,4,true,Skin.foliage)
    }
  }
}

export function fourth(m:Model) {
  plantedCourt(m)
  fans.forEach((plan,i)=>wing(m,plan,i))
  m.at(fourthGate.x,0,fourthGate.z,fourthGate.yaw,()=>{
    entranceWall(m)
    fourthPortico(m)
    fourthApproach(m)
  })
  m.at(11.868,0,-8.328,Math.PI,()=>sideDoor(m))
}
