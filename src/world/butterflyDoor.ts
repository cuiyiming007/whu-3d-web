import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { panel } from './stoneRelief.ts'
import { butterflyName } from './campusLettering.ts'

const enamel=0x72202a,stain=0x591d21,highlight=0x8d3540
const bronze=0x887155,brass=0xcaab6b

// Each double leaf has an inset star panel and a seven-unit lattice.
// The two tall lights occupy twice the height of the shorter lights.
function doorLeaf(m:Model,s:number){
  m.box(s*.479,0,-.225,.946,2.479,.167,enamel)
  m.box(s*1.214,0,-.241,.454,2.479,.159,enamel)
  m.box(s*.963,0,-.165,.067,2.482,.159,enamel)
  m.wall(s*.475,.751,-.133,.699,1.561,0x293230,Skin.glass,1,1)
  m.wall(s*1.217,.751,-.149,.189,1.561,0x303b3c,Skin.glass,1,1)
  m.detail(()=>{
    for(const [center,w,z] of [[.475,.699,-.119],[1.217,.19,-.133]]){
      for(const i of [0,1,3,4,6,7]){
        m.box(s*center,.736+i*.223,z,w,.027,.041,enamel)
      }
      const count=center<1?3:1
      for(let i=0;i<=count;i++){
        m.box(s*(center-w/2+i*w/count),.751,z,.023,1.561,.038,enamel)
      }
      const x=s*center,span=w-.051
      m.wall(x,.116,z-.007,span,.459,stain)
      m.wall(x,.139,z-.002,span-.036,.417,0x6c1f29)
      for(const g of sides){
        m.box(x+g*span*.5,.104,z,.028,.476,.037,enamel)
        m.box(x,g<0?.105:.551,z,span,.023,.041,g<0?highlight:stain)
      }
    }
    const star:V2[]=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5,r=i%2?.049:.104
      return [s*.475+r*Math.sin(a),.343+r*Math.cos(a)]
    })
    panel(m,star,-.122,-.097,0x772630,stain)
    star.forEach(([x,y],i)=>{
      const [u,v]=star[(i+1)%10]
      m.beam([x,y,-.098],[u,v,-.098],.005,highlight,4)
    })
    // The bronze backplate has a round chrysanthemum knob above the lock.
    const x=s*.047
    const outline:V2[]=[]
    for(const side of sides){
      for(let i=0;i<=8;i++){
        const a=Math.PI*(i/8-.5)
        outline.push([x+side*.029*Math.sin(a),(side<0?.859:1.108)+side*.012*Math.cos(a)])
      }
    }
    panel(m,outline,-.142,-.106,bronze,0x4e382b)
    for(let i=0;i<outline.length;i++){
      const [a,b]=outline[i],[u,v]=outline[(i+1)%outline.length]
      m.beam([a,b,-.106],[u,v,-.106],.0017,0xc9ad76,5)
    }
    for(const y of [.861,1.106]){
      m.ellipsoid(x,y,-.104,.0039,.0039,.003,brass,8,4)
      m.wall(x,y-.00064,-.1,.0061,.0012,0x594731)
    }
    m.beam([x,.919,-.106],[x,.919,-.099],.015,bronze,14)
    m.ellipsoid(x,.919,-.099,.014,.017,.002,0xb7a274,10,5)
    m.ellipsoid(x,.924,-.097,.006,.007,.002,0x392d25,10,4)
    m.wall(x,.908,-.094,.0063,.015,0x3e2e21)
    m.beam([x,1.018,-.125],[x,1.018,-.061],.019,bronze,10,.024)
    m.ellipsoid(x,1.018,-.062,.028,.028,.009,0x614422,16,5)
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8
      const point=(r:number,z:number):V3=>[x+r*Math.cos(a),1.018+r*Math.sin(a),z]
      m.beam(point(.007,-.05),point(.026,-.056),.0018,0xe2c37f,8,.0047)
      m.beam(point(.026,-.056),point(.032,-.061),.0047,0xd2a661,8,0)
      m.beam(point(.011,-.047),point(.028,-.052),.0005,0xffdd96,4)
    }
    m.ellipsoid(x,1.018,-.049,.008,.008,.005,0xd7b875,12,6)
  })
}

function visitingNotice(m:Model){
  m.box(-1.036,.211,.461,.647,.9,.033,0xb1b7af)
  m.label(-1.036,.42,.484,.59,.312,'游客勿入\n谢绝参观','#fffced','#345881')
  m.label(-1.036,1.012,.484,.59,.149,'武汉大学','#fdf8e9','#345881')
  m.detail(()=>{
    m.wall(-1.036,.572,.483,.59,.368,0x355982)
    for(const s of sides){
      const x=-1.036+.312*s
      m.box(x,0,.457,.022,1.194,.022,0x969791)
      m.box(x,.002,.37,.036,.029,.322,0x83857e)
    }
    m.box(-1.036,1.19,.457,.644,.019,.023,0xb6b7ad)
    m.ellipsoid(-1.036,.762,.485,.132,.132,.003,0xe9e7d7,18,4)
    m.ellipsoid(-1.036,.824,.496,.024,.024,.004,0x39362f,7,4)
    for(const s of sides){
      m.beam([-1.036,.795,.495],[-1.036+s*.054,.742,.495],.01,0x39362f,5)
      m.beam([-1.036,.733,.495],[-1.036+s*.035,.672,.495],.011,0x39362f,5)
    }
    m.box(-1.036,.724,.493,.044,.073,.008,0x39362f)
    const ring=(i:number):V3=>[-1.036+.132*Math.cos(i*Math.PI/12),.762+.132*Math.sin(i*Math.PI/12),.507]
    for(let i=0;i<24;i++)m.beam(ring(i),ring(i+1),.012,0xad2f32,5)
    m.beam(ring(9),ring(21),.012,0xad2f32,6)
  })
}

export function addressPlate(m:Model){
  m.box(0,0,.027,.946,.48,.042,0x172b54)
  m.wall(0,.012,.051,.909,.458,0xf8f5eb)
  m.label(-.162,.24,.056,.577,.437,'珞珈山\n六区','#fffbe7','#193b75')
  m.label(.294,.24,.056,.303,.438,'1','#bf2232','#fffdf5')
  m.box(-.382,-1.444,.034,.234,.142,.04,0x263969)
}

export function butterflyDoor(m:Model,main:boolean,step:number,w:number){
  m.box(0,step,-.319,2*w,2.556,.277,0x411a19)
  m.box(0,step+2.465,-.148,2*w,.071,.118,stain)
  for(const s of sides){
    m.box(s*(w-.028),step,-.154,.058,2.547,.147,stain)
    m.at(0,step,0,0,()=>doorLeaf(m,s))
  }
  m.detail(()=>m.at(0,3.951,-.017,0,()=>butterflyName(m)))
  if(main)m.at(0,step,0,0,()=>visitingNotice(m))
  m.detail(()=>{
    m.box(1.751,1.804,.021,.312,.414,.049,0x9b2132)
    m.wall(1.751,1.837,.049,.304,.31,0xeee6d7)
    for(let i=0;i<7;i++)m.wall(1.735,1.873+i*.036,.051,i%2?.223:.177,.008,0x998d7c)
  })
}
