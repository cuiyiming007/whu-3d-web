import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import { arch, bamboo, court, eastEdge, westEdge, drain, flightWidth as width, stairRun, front, rear, half, landing, paving, platform, sign, sill,
  wall, westPaving } from './nineteenPlan.ts'

const limestone=0xb8ad9c,curb=0x9a907c
function courtAndStreet(m:Model){
  const d=front-wall,z=(wall+front)/2
  m.box(0,-.54,z,2*court,paving+.538,d,0x766e62)
  // Thin dark joints and a narrow drain each side of the flagged court.
  const w=2*court-.286,dx=w/22,dz=(d-.113)/9
  m.slab(0,paving,z+.051,w,d-.113,limestone,Skin.terrazzo)
  m.detail(()=>{
    for(let i=0;i<=22;i++)m.slab(-w/2+dx*i,paving+.003,z,.015,d,0x635f58)
    for(let j=0;j<=9;j++)m.slab(0,paving+.005,front-j*dz,w,.017,0x605f57)
    for(const s of sides)m.slab((court-.093)*s,paving+.003,z,.073,d,0x504d45)
  })
  m.box((eastEdge+westEdge)/2,-.56,front+.965,eastEdge-westEdge,paving+.56,1.93,limestone,Skin.terrazzo)
  m.detail(()=>{
    // Small inset metal cover just off the centre of the tiled court.
    m.slab(.663,paving+.006,7.319,.421,.411,0x60605d,Skin.metal)
    m.column(.663,paving+.006,7.319,.071,.004,0x96948b,18)
    m.column(.663,paving+.01,7.319,.063,.003,0x595955,18)
  })
  m.box(arch,-.232,front+.528,1.494,landing+.232,1.056,0xb7af9f,Skin.stone)
  const h=sill-.034,a=front,b=front+1.725,x=-westPaving,l=x-1.085,r=x+1.085
  m.quad([l,h,a],[l,paving+.003,b],[r,paving+.003,b],[r,h,a],limestone,Skin.terrazzo)
  for(const u of [l,r])m.tri([u,h,a],[u,paving-.003,a],[u,paving,b],curb,Skin.stone)
}

function returns(m:Model){
  const edge=half+width,back=-front-2.178
  const sideWidth=12.026-half
  for(const s of sides){
    const {foot,step,rise,count,topStep}=stairRun(s),length=front-foot
    const x=s*(half+width/2),t=s*(half+(width+drain)/2)
    m.box(s*(half+sideWidth/2),-.488,(front+foot)/2,sideWidth,paving+.488,length,0x999386,Skin.paving)
    for(let j=0;j<count;j++){
      const h=paving+(j+1)*rise,z=foot-(j+.5)*step
      m.box(t,-.197,z,width-drain,h+.196,step+.004,curb,Skin.render)
      m.box(t,h-.062,z,width-drain,.062,step+.01,limestone,Skin.render)
    }
    const g=s*(half+.034),c=s*(half+drain+.002)
    // A dark drain falls with the steps against the battered base of the wall.
    m.quad([g,paving,foot],[g,platform,topStep],[c,platform,topStep],[c,paving,foot],0x4b524d)
    for(const j of [s*(half+.048),c])m.beam([j,paving+.063,foot],[j,platform+.067,topStep],.042,curb,5)
    const face=(z:number)=>paving+(platform-paving)*(foot-z)/(foot-topStep)
    const head=s>0?[[foot,paving+.541],[topStep,platform+.541]]:
      [[foot,paving+.541],[-1.798,.886],[-2.695,.886],[-2.994,face(-2.994)+.541],[topStep,platform+.541]]
    for(let i=1;i<head.length;i++){
      const [a,h]=head[i-1],[b,t]=head[i]
      m.quad([g,face(a),a],[g,h,a],[g,t,b],[g,face(b),b],0x766d5f,Skin.render)
    }
    if(topStep>rear)m.box(g,platform-.218,(topStep+rear)/2,.045,.759,topStep-rear,0x766d5f,Skin.render)
    if(s>0)m.detail(()=>{
      // The white pipe bends away from the end of the wall at pavement level.
      const path:V3[]=[[g+.027,1.023,-.839],[g+.047,.958,-.912],[g+.057,.814,-.964],
        [g+.046,.675,-.921],[g+.087,.479,-.737],[g+.113,.299,-.565],[g+.128,.204,-.371],[g+.169,.078,-.346]]
      for(let j=1;j<path.length;j++)m.beam(path[j-1],path[j],.024,0xdfdbd0,7)
      m.beam([g,paving+.021,-.38],[g,paving+.021,front-.018],.019,0xc2baac,6)
    })
    m.box(x,-.277,(topStep+back)/2,width,platform+.277,topStep-back,0x989283,Skin.paving)
    const end=s*(edge+.055),d=topStep-back
    m.box(end,-.236,(topStep+back)/2,.169,platform+.742,d,curb,Skin.rubble)
    m.box(end,platform+.461,(topStep+back)/2,.234,.091,d,limestone,Skin.stone)
    const a=foot+.037,b=topStep-.03
    m.quad([end,-.237,a],[end,-.237,b],[end,platform+.53,b],[end,paving+.499,a],curb,Skin.rubble)
    m.beam([end,paving+.499,a],[end,platform+.53,b],.122,limestone,5)
    m.box(s*(half+width+.957),-.376,foot-.095,1.732,paving+.376,.552,0x928775,Skin.paving)
  }
  // The landings are visible from the two ends. The path between them
  // behind the building is inferred from the rise of the hill.
  const d=rear-back,z=(back+rear)/2
  m.box(0,-.228,z,half*2,platform+.228,d,0x9e9789,Skin.paving)
  m.box(0,-.277,back,2*edge+.235,platform+.803,.184,curb,Skin.rubble)
  m.box(0,platform+.512,back,2*edge+.345,.089,.239,limestone,Skin.stone)
}

function tablet(m:Model){
  m.at(sign.x,paving,sign.z,0,()=>{
    const {label}=readingBoard(m,1.074,.614,.764,1.074,.151,.146,0x5d3e32,0xa74743)
    label(.371,.793,.059,'武汉大学早期建筑教授别墅群简介','#ffedd0',-.053)
    label(.371,.081,.061,'19栋','#ffefdb',.415)
    label(.278,.438,.044,'国家重点文物保护单位','#ffefd8')
    label(.181,.916,.046,'周恩来、邓颖超伉俪，汤藻真、刘永济等曾在此居住。','#ffefd8')
    label(-.012,.913,.091,'周恩来（1898—1976）　1938 年在武汉期间，\n曾在珞珈山的这所住宅居住。','#ffefd8')
    label(-.211,.913,.076,'汤藻真（1898—1951）　数学家，武汉大学数学系教授。','#ffefd8')
    label(-.35,.913,.076,'刘永济（1887—1966）　武汉大学中文系教授、古典文学研究者。','#ffefd8')
    m.detail(()=>m.beam([-.439,.967,-.074],[.439,.967,-.074],.004,0xdba799,4))
  })
}

// The clump beside the southwest corner leaves a way through to the
// stone steps. New shoots carry fewer leaves than the taller culms.
function westCorner(m:Model){
  m.at(bamboo.x,paving,bamboo.z,0,()=>{
    const rng=random(1965)
    m.column(0,-.084,0,.321,.091,0x66563f,10,.297)
    for(let i=0;i<19;i++){
      const a=i*2.4,x=Math.sin(a)*.257,z=Math.cos(a)*.314
      const h=i%4===3?.717+rng()*.811:1.512+2.916*rng()
      const s=shade(0x627f42,.903+rng()*.344)
      const dx=x*1.519,dz=z*1.627
      m.beam([x*.516,-.036,z*.528],[dx,h,dz],.022,s,5,.009)
      for(let j=0;j<28;j++){
        const t=rng()*Math.PI*2,k=1-rng()*.819
        const u=Math.cos(t),v=Math.sin(t),w=.043+rng()*.051
        const l=.209+rng()*.301
        const x0=x*(.516+1.003*k),z0=z*(.528+1.099*k)
        const root:V3=[x0,k*h,z0],tip:V3=[x0+l*u,k*h-.349*rng(),z0+l*v]
        const cx=x0+u*l*.64,cz=z0+v*l*.64,top=h*k+.103*rng()
        m.tri(root,[cx-w*v,top,cz+w*u],tip,shade(s,.639+rng()*.361))
        m.tri(root,tip,[cx+w*v,top-.028,cz-w*u],shade(s,.816+rng()*.493))
      }
      const seed=9353+i
      m.detail(()=>{
        const r=random(seed)
        for(let j=0;j<2+Math.floor(h*1.834);j++){
          const k=1-j*.106,ang=j*2.53+a,l=.212+r()*.294
          const cx=x*(.516+1.003*k),cz=z*(.528+1.099*k)
          const root:V3=[cx+l*Math.cos(ang),h*k+.096,cz+l*Math.sin(ang)]
          m.beam([cx,h*k,cz],root,.009,s,4,.005)
          for(let t=-4;t<=4;t++){
            const dir=ang+t*.461,u=Math.sin(dir),v=Math.cos(dir),len=.081+r()*.176
            const fall=.038+r()*.23
            const tip:V3=[root[0]+v*len,root[1]-fall,root[2]+u*len]
            const p:V3=[root[0]+v*len*.61,root[1]+.066-.466*fall,root[2]+u*len*.61]
            const green=shade(s,.557+r()*.739)
            m.tri(root,[p[0]+u*.036,p[1],p[2]-v*.036],tip,green)
            m.tri(root,tip,[p[0]-u*.034,p[1]-.026,p[2]+v*.034],shade(green,.809))
          }
        }
      })
    }
  })
}

export function nineteenthGround(m:Model){
  courtAndStreet(m)
  returns(m)
  tablet(m)
  westCorner(m)
}
