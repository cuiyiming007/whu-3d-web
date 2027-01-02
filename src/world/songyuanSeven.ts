import { Model, Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { song7,highVoltage } from './songyuanRows.ts'
import { pitch5 } from './songyuanFivePlan.ts'
import { front7,wing7,arm7,back7,entry7,landing7,stair7,tread7,rise7,forecourt7,walk7,
  hallW,hallD } from './songyuanSevenPlan.ts'

const bay7=4.071
const chalk=0xe5ddcf,beige=0xd9cfbd,foot=0x868583,sand=0xc0b6a8,granite=0x313238
const mullion=0x383d42,grille=0x626762,shadow=0x484f58
const high=pitch5*3,cap=high+.971

/** The laboratory and the adjacent high hall are separate volumes.
 * A flat roof and a raised plaster coping conceal the short setback
 * at the west return of the L. */
function shell(m:Model,w:number,d:number,tall=false){
  const ground=tall?-5.774:-3.261
  m.box(0,ground,0,w,.899-ground,d,foot,Skin.washed,.774)
  m.box(0,.899,0,w,cap-.899,d,chalk,Skin.render,.888)
  m.box(0,.924,0,w+.084,.067,d+.084,sand)
  for(let i=0;i<=2;i++){
    m.box(0,i*pitch5+.943,0,w+.112,.064,d+.112,0xbcb6a8)
  }
  m.box(0,high-.062,0,w+.717,.185,d+.717,beige,Skin.render)
  m.box(0,high+.115,0,w+.487,.147,d+.487,0x9f988d)
  m.box(0,high+.226,0,w+.374,.687,d+.374,chalk,Skin.render)
  m.box(0,cap-.063,0,w+.497,.121,d+.497,sand,Skin.membrane)
  m.slab(0,cap+.065,0,w-.191,d-.191,0x89857e,Skin.membrane)
}

function bay(m:Model,x:number,w=1.842,bars=true,lower=0){
  for(let i=lower;i<3;i++){
    const y=1.373+i*pitch5,h=2.236
    m.wall(x,y,.018,w,h,mullion)
    m.wall(x,y+.082,.026,w-.121,h-.144,i===2?0x465460:shadow,Skin.glass,1,1)
    m.box(x,y-.092,.083,w+.138,.097,.187,0xe8e0d2)
    m.wall(x,y+1.662,.037,w,.082,mullion)
    m.detail(()=>{
      m.wall(x,y,.046,.063,h,mullion)
      if(!bars||i===2)return
      m.wall(x,y+1.243,.098,w,.034,grille)
      m.wall(x,y+.372,.098,w,.032,grille)
      line(13,w-.084,u=>m.wall(x+u,y,.096,.034,h,grille))
    })
  }
}

function cooler(m:Model,x:number,y:number){
  m.box(x,y,.417,1.334,1.753,.833,grille,Skin.louver,.674)
  m.detail(()=>{
    m.wall(x,y+.036,.842,1.325,1.712,0x788188,Skin.louver,1,2)
    for(const s of sides)m.box(x+s*.636,y,.863,.067,1.774,.068,grille)
    m.box(x,y-.086,.441,1.457,.104,.891,sand)
    m.beam([x,y+.282,.247],[x-1.019,y+.384,.053],.043,foot,5)
  })
}

function laboratoryDoor(m:Model){
  const z=landing7-front7,level=2*rise7,w=2.858
  m.wall(0,level,.034,4.541,3.692,granite,Skin.granite)
  m.wall(0,level,.047,2.288,2.783,0x4f5556,Skin.glass,2,1)
  m.box(0,level+2.201,.089,2.373,.106,.121,0x333434)
  m.box(0,level+.031,.086,.064,2.174,.092,0x363639)
  for(const s of sides){
    m.box(s*1.132,level,.111,.108,2.824,.161,0x5e5f59)
    m.box(s*.087,1.106,.164,.046,.787,.077,0xc7b994)
    m.box(s*2.246,level,z-.246,.447,3.56,.495,granite,Skin.granite)
  }
  m.box(1.571,1.242,.091,.674,1.757,.127,0xc7b37e,Skin.metal)
  m.box(0,3.776,z/2,5.056,.336,z+.714,0xccc7bd,Skin.render)
  m.box(0,3.899,z+.061,5.139,.873,.474,granite,Skin.granite)
  for(const y of [3.874,4.753])m.box(0,y,z+.047,5.387,.116,.652,0x46443f)
  m.label(0,4.454,z+.311,4.694,.319,'电气工程学院高电压与绝缘技术系','#d9bf80','transparent')
  m.label(0,4.137,z+.311,4.711,.172,'Department of High Voltage and Insulation Technology','#d9bf80','transparent')
  m.platform(0,-.813,z/2,2*w,level+.813,z,0x9b9083,Skin.granite,0xc5b9a8,Skin.granite)
  for(let i=0;i<2;i++)m.platform(0,-.645,z+(i+.5)*tread7,2*w,(2-i)*rise7+.645,tread7,
    foot,Skin.granite,0xcfc6b8,Skin.granite)
  for(let i=0;i<12;i++){
    const step=(walk7-stair7)/12,a=stair7+i*step,b=a+step,l=a-front7,r=b-front7
    const A=forecourt7(a),B=forecourt7(b)
    m.quad([-w,B,r],[w,B,r],[w,A,l],[-w,A,l],0xc7bca7,Skin.paving,2*w,step)
    for(const s of sides){
      m.quad([s*w,B-.727,r],[s*w,A-.727,l],[s*w,A,l],[s*w,B,r],sand,Skin.washed,step,.7)
    }
  }
  m.wall(0,forecourt7(walk7)-.427,walk7-front7,2*w,.427,sand)
}

export function songSeven(m:Model){
  const f=song7
  m.at(f.x,f.level,f.z,f.yaw,()=>{
    const v=(back7-front7)/2,x=(arm7+wing7)/2
    shell(m,wing7*2,front7*2)
    m.at(x,-.033,v,0,()=>shell(m,wing7-arm7,-front7-back7))
    m.at(0,0,front7,0,()=>{
      for(let i=-5;i<=7;i++){
        const X=entry7+bay7*i
        bay(m,X,1.947,true,i===0?1:0)
        if(i===-4||i===-1||i===2||i===5||i===7)cooler(m,X-.5*bay7,1.405)
        if(i===-3||i===0||i===3||i===6)cooler(m,X+.5*bay7,9.327)
      }
      for(const k of [-4.5,-2.5,2.5,5.5])m.column(entry7+k*bay7,-.231,.134,.068,high+.264,0x94918a,6)
      m.at(entry7,0,0,0,()=>laboratoryDoor(m))
    })
    m.at(0,0,-front7,Math.PI,()=>line(12,36.524,x=>bay(m,x+7.553)))
    m.at(x,0,back7,Math.PI,()=>line(4,10.682,x=>bay(m,x)))
    m.at(arm7,0,v,-Math.PI/2,()=>line(5,14.687,x=>bay(m,x)))
    m.at(wing7,0,(front7+back7)/2,Math.PI/2,()=>{
      line(11,33.961,(x,i)=>{
        if(i!==2&&i!==3)bay(m,x)
        else m.wall(x,.491,.036,3.382,11.357,0x4c5b62,Skin.glass,2,6)
      })
    })
    // Service walk across the flat roof, set back from both parapets.
    m.box(-.211,cap+.003,-2.541,39.471,.661,6.466,beige,Skin.render)
    m.slab(-.211,cap+.678,-2.541,39.527,6.58,0x89847d,Skin.membrane)
    for(const s of sides)m.box(21.065*s,cap+.008,2.139,6.815,1.723,9.507,foot,Skin.membrane)
  })
}

export function songHighHall(m:Model){
  const f=highVoltage
  m.at(f.x,f.level,f.z,f.yaw,()=>{
    shell(m,2*hallW,2*hallD,true)
    m.at(0,0,hallD,0,()=>{
      for(let i=-3;i<=1;i++)bay(m,i*3.434+.66,1.901,false)
      for(const s of [5.919,10.988])m.column(s,-4.522,.103,.092,16.893,sand,6)
      // First landing of the bridge is at the level of this raised floor.
      for(let j=0;j<3;j++)m.wall(9.291,j*pitch5,.027,3.011,3.156,shadow,Skin.glass,2,3)
      m.box(2.341,-3.765,.098,17.495,.151,.141,foot)
      cooler(m,6.184,-3.618)
      cooler(m,6.184,7.914)
    })
    m.at(0,0,-hallD,Math.PI,()=>line(6,19.064,x=>bay(m,x,1.768,false)))
    for(const s of sides){
      m.at(s*hallW,0,0,s*Math.PI/2,()=>{
        line(10,38.518,(x,i)=>{
          if(s>0&&i>2&&i<8)return
          m.box(x-1.952,-4.391,.115,.311,high+4.361,.241,beige,Skin.render)
          if(s>0&&i<3)bay(m,x,1.914,false)
          else m.wall(x,4.866,.034,1.728,6.867,0x44535e,Skin.glass,2,5)
        })
      })
    }
    m.box(0,cap-.052,0,hallW*2-.847,.143,hallD*2-1.151,0x777972,Skin.membrane)
  })
}
