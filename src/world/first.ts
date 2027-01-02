import { spray } from './planting.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { classroomSigns } from './classroomPlates.ts'
import { condenser, drain, sash } from './campusFittings.ts'
import { periodRoof } from './heritageRoof.ts'
import { blue, firstHandle, firstLeaf, firstWindow, pairedUnits } from './firstJoinery.ts'
import { firstDoor } from './sites.ts'

const chalk=0xeeede6,trim=0x446377,steel=0x6e797b

function blueDoor(m:Model) {
  m.wall(0,0,.022,1.886,2.851,0x49433d)
  m.box(0,.002,.125,1.763,.048,.206,0x969080,Skin.granite)
  for(const s of sides){
    m.box(s*.899,0,.104,.064,2.786,.118,blue)
    m.at(s*.435,0,0,0,()=>firstLeaf(m))
    firstHandle(m,s)
  }
  m.wall(0,2.167,.076,1.79,.599,0x243944,Skin.glass,2,1)
  for(const h of [2.127,2.717])m.box(0,h,.119,1.76,.075,.089,blue)
  m.detail(()=>{
    line(25,1.706,u=>m.wall(u,2.19,.125,.017,.547,blue))
    for(const h of [2.389,2.551])m.wall(0,h,.133,1.76,.025,trim)
  })
  // The awning is present in the later photograph. A narrow gap separates
  // the three gold-bordered signs from its front edge.
  m.box(0,3.138,.354,2.482,.042,.709,0x54bfd6)
  m.box(0,3.135,.713,2.492,.047,.034,0x8e8677)
  for(const x of [-1.18,-.403,.403,1.18]){
    m.box(x,3.088,.351,.033,.059,.707,steel)
    if(Math.abs(x)>1)m.beam([x,2.821,.098],[x,3.1,.623],.021,steel)
  }
  classroomSigns(m,'一',3.675,.033,.893,.482)
  // Small red enamel notice with a rounded head. The characters on
  // the insert are too small to identify, so only its rules are shown.
  m.box(-1.092,1.608,.031,.318,.418,.047,0x9e3431)
  m.ellipsoid(-1.092,2.014,.042,.159,.052,.018,0xa42c31,13,4,true)
  m.wall(-1.092,1.653,.056,.298,.306,0xf0ebe6)
  m.detail(()=>{
    for(const h of [1.707,1.787,1.866])m.wall(-1.092,h,.058,.271,.009,0x98968b)
    m.wall(-1.194,1.809,.06,.022,.035,0x8b4236)
    m.wall(-1.089,2.111,.051,.251,.073,0x823135)
    m.beam([-1.292,3.013,.127],[-4.776,2.427,.059],.008,0x63574b,4)
  })
  pairedUnits(m)
  condenser(m,-1.562,4.66,1,false,true)
  m.detail(()=>{
    for(const x of [-1.252,-1.299]){
      const h=1.92-x
      m.box(x,.095,.038,.026,h-.281,.043,0xa9a28e)
      m.box(.098,h,.037,2.318,.027,.037,0xa39c85)
      const p=(k:number):V3=>[x+.193*(1-Math.cos(k*TAU/24)),h-.193*(1-Math.sin(k*TAU/24)),.038]
      for(let k=0;k<6;k++)m.beam(p(k),p(k+1),.015,0xa39c85,5)
    }
    m.box(-1.538,0,.081,.047,4.829,.06,0xc5bba4)
  })
}

function stairs(m:Model) {
  const {x,y,top,foot,width,count,base,throat,upper,turn,landing}=firstDoor
  const granite=0x928877
  m.box(x,-.16,(top+8.35)/2,throat,y+.16,top-8.35,granite,Skin.granite)
  function flight(lo:number,hi:number,v:number,end:number,n:number,w:number){
    const depth=(v-end)/n
    for(let j=0;j<n;j++){
      const z=v-depth*(j+.5),h=lo+(hi-lo)*(j+1)/n
      m.box(x,-.162,z,w,h+.157,depth+.012,0x9d8967,Skin.stainedStep,.835,true)
      m.box(x,h-.019,z+.007,w+.011,.019,depth+.016,0xc4bda8,Skin.granite)
    }
  }
  flight(base,turn,foot,landing,count-upper,width)
  flight(turn,y,landing,top,upper,throat)
  for(const s of sides){
    const u=x+s*(throat/2+.616),v=landing-1.094
    m.box(x+s*(width+throat)/4,-.2,(landing+8.36)/2,(width-throat)/2,turn+.194,landing-8.36,granite,Skin.weathered)
    m.box(u,turn-.015,v,1.232,.472,1.184,0xa99b83,Skin.stainedStep)
    m.slab(u,turn+.46,v,1.183,1.143,0x483a30)
    const leaf=s>0?0x365526:0x364c25
    m.column(u,turn+.454,v,.072,.523,0x765842,7)
    m.ellipsoid(u,turn+.94,v,.816,.593,.744,leaf,13,7,false,Skin.foliage)
    m.detail(()=>{
      const rand=random(54327+s)
      for(let k=0;k<5;k++){
        const h=k*.365-.657,span=Math.sqrt(1-h*h)
        for(let i=0;i<49;i++){
          const a=i*2.376,r=span*(.796+rand()*.092)
          const p:V3=[u+Math.cos(a)*r,turn+.943+h*.727+rand()*.073,v+.933*Math.sin(a)*r]
          spray(m,p,.173,.169,shade(leaf,.82+rand()*.611),rand)
        }
      }
    })
    for(let i=0;i<7;i++)m.ellipsoid(x+s*(3.975+i*1.997),-.008,9.04,1.123,1.065+Math.sin(i)*.156,.7,0x779054,7,4,true,Skin.foliage)
  }
}

export function first(m:Model) {
  const w=42.2,d=16.8,h=12.766
  const {x,y}=firstDoor
  m.box(0,-1.48,0,w,h+1.34,d,chalk,Skin.render,.87,true)
  // Interrupt the grey plinth and stringcourse at the door opening.
  facade(m,w,d,(span,i)=>{
    const plinth=(a:number,b:number)=>{
      m.box((a+b)/2,-.55,.027,b-a,3.058,.091,0x9b9c9a,Skin.render,.77,true)
      m.box((a+b)/2,2.462,.041,b-a,.115,.134,0xb0b2ac)
    }
    if(i===0){
      plinth(-span/2-.071,x-.937)
      plinth(x+.937,span/2+.071)
    }else plinth(-span/2-.071,span/2+.071)
  })
  m.box(0,9.462,0,w+.292,.111,d+.295,0xe5e2d6)
  m.box(0,h-.524,0,w+.4,.22,d+.426,0xe8e5d8)
  m.at(0,h,0,0,()=>periodRoof(m,44.48,18.152,3.708,
    {cut:.53,lift:.317,flat:true,color:0x646569,gable:'plain',limeRidge:true}))
  facade(m,w,d,(_,i)=>{
    const ends=i%2===1
    line(ends?3:13,ends?9.49:39.433,(u,j)=>{
      for(let k=0;k<3;k++){
        if(i===0&&k===0&&j===6)continue
        const p=u+(i===0?x:0),a=y+.877+3.472*k, blind=ends&&j===1
        const tint=(j+3*k)%5===0?0x455853:0x6a7778
        if(i===0&&Math.abs(u)<7)firstWindow(m,p,a,tint)
        else sash(m,p,a,blind?1.06:1.651,blind?1.49:1.941,0xd8d2c4,tint,k===0?'vertical':undefined)
        if(!ends&&Math.abs(u)>7&&(j+k*4)%5===2)condenser(m,p,a-.897,1,k===0)
      }
    })
    if(!ends)for(const s of sides)drain(m,s*14.83,h-.45,0xc6c5ba)
  })
  m.at(x,y,d/2,0,()=>blueDoor(m))
  stairs(m)
  const post=0x394344
  m.column(4.112,-.02,11.663,.095,4.59,post,8,.068)
  m.column(4.112,4.546,11.663,.212,.678,0xc6c8bd,12)
  for(const v of [4.543,5.2])m.column(4.112,v,11.663,.277,.071,post,12)
  m.column(4.112,5.26,11.663,.31,.121,0x697269,12,.091)
}
