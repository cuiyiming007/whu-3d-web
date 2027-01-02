import { type Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides, line } from './details.ts'
import { mix } from './museumMetal.ts'
import { lobbyBase, lobbyHead, lobbyJamb, desk, doorPitch, doorHeight, doorDepth, transom,
  museumEntry, museumLevel, foot, soffit, tips } from './museumPlan.ts'

const frame=0xc0c2b9,shade=0x565c5b,trim=0xdbdbd3
function wings(m:Model,i:number){
  const count=i===1?13:11
  const col=i===1?0x507069:0x435e5d
  const from=(j:number)=>mix(foot[i],tips[i],j/count)
  const to=(j:number)=>mix(soffit[i],tips[i],j/count)
  for(let j=0;j<count;j++){
    const a=i===1?j:j+1,b=i===1?j+1:j
    m.quad(from(a),from(b),to(b),to(a),col,Skin.curtain,1,1,.786)
    m.beam(from(j),to(j),j===0?.063:.039,frame,4)
  }
  m.beam(foot[i],tips[i],.056,shade,4)
  m.beam(soffit[i],tips[i],.068,frame,4)
}

function returns(m:Model){
  // Each margin has a triangular light and two full-height lights. The
  // two skew pieces adjoining the portal end at the vertical steel jambs.
  for(const s of sides){
    for(let i=2;i<=4;i++){
      const u=s*i,v=s*(i===4?6:i+1)
      const l=s===1?u:v,r=s===1?v:u
      const floor=(i:number)=>lobbyBase(Math.max(-4,Math.min(i,4)))
      m.quad(floor(l),floor(r),lobbyHead(r),lobbyHead(l),i===2&&s===-1?0x435b55:i===4?0x9caaa0:0x7a9185,Skin.curtain,1,1,.771)
      m.beam(lobbyBase(u),lobbyHead(u),.041,frame,4)
    }
    const a=lobbyBase(s*2),p=lobbyJamb(s*2),x=s*doorPitch*1.944
    const l:V3=[x,.012,-doorDepth],h:V3=[x,doorHeight,-doorDepth]
    if(s<0)m.folded(a,l,h,p,0x879086,Skin.render)
    else m.folded(l,a,p,h,0x747973,Skin.render)
    m.beam(a,p,.046,frame,4)
    m.beam(l,h,.068,trim,4)
  }
  m.beam(lobbyHead(-6),lobbyHead(6),.082,shade,5)
  for(let i=-2;i<2;i++){
    m.quad(lobbyJamb(i),lobbyJamb(i+1),lobbyHead(i+1),lobbyHead(i),0x667e77,Skin.curtain,1,1,.88)
    if(i!==-2)m.beam(lobbyJamb(i),lobbyHead(i),.043,frame,4)
  }
  const a=lobbyJamb(-2),b=lobbyJamb(2),w=doorPitch*1.944
  m.beam(a,b,.049,trim,4)
  m.quad(a,b,[w,doorHeight,-doorDepth],[-w,doorHeight,-doorDepth],0x7a7e75,Skin.metal,3,.913)
  m.detail(()=>line(3,1.942,x=>m.beam([x,doorHeight-.026,-doorDepth],[x,transom-.026,a[2]],.014,shade,4)))
  for(const s of sides){
    const x=s*.977-.055,z=a[2]-.048
    m.box(x,2.761,z,.673,.18,.028,0xe6e5de)
    m.label(x+.059,2.85,z+.021,.482,.158,s===1?'入口  ENTRY':'出口  EXIT','#2b3837','transparent')
    m.detail(()=>{
      m.box(x-.243,2.788,z+.018,.127,.122,.011,0x333b3c)
      m.beam([x-.279,2.829,z+.032],[x-.21,2.881,z+.032],.009,trim,5)
      m.beam([x-.21,2.881,z+.032],[x-.21,2.844,z+.032],.009,trim,5)
      m.beam([x-.21,2.881,z+.032],[x-.25,2.881,z+.032],.009,trim,5)
    })
  }
}

function doors(m:Model){
  const w=doorPitch*.97,z=-doorDepth
  m.box(0,.011,z-.122,4*w+.036,doorHeight,.116,0x394541)
  for(let i=-2;i<2;i++){
    const x=(i+.5)*w
    m.wall(x,.079,z-.053,w-.085,doorHeight-.158,0x3c5555,Skin.curtain,1,1)
    for(const s of sides){
      m.box(x+s*(w*.5-.055),.02,z-.025,.105,doorHeight-.024,.095,0xd0d2c6)
      m.box(x+s*(w*.5-.116),.163,z-.049,.018,doorHeight-.31,.041,shade)
    }
    m.box(x,.021,z-.041,w-.006,.157,.117,frame)
    m.box(x,doorHeight-.15,z-.041,w-.006,.156,.117,trim)
    m.box(x,1.213,z-.043,w-.207,.067,.017,0x9d4736)
    m.detail(()=>{
      m.box(x,1.22,z-.027,.046,.051,.009,0xe4d3b7)
      for(const y of [.462,2.526])m.box(x+.427*(i%2===0?-1:1),y,z+.079,.073,.092,.023,shade)
    })
  }
  m.slab(0,.024,.768,4.342,1.729,0x814938,Skin.paving)
  m.slab(-1.082,.032,.296,1.113,.65,0xaaa18a)
}

function table(m:Model){
  const [x,z]=desk
  m.box(x,.696,z,1.537,.081,.633,0xd1c8b4)
  m.box(x,.277,z,1.309,.397,.035,0xcac1a8)
  for(const s of sides){
    m.box(x+.607*s,.022,z,.037,.687,.041,frame)
    m.box(x+.607*s,.01,z,.058,.042,.61,shade)
    m.box(x+.607*s,.635,z,.061,.065,.553,frame)
  }
}

export function lobby(m:Model){
  for(let i=0;i<2;i++)wings(m,i)
  m.at(museumEntry.x,museumLevel,museumEntry.z,museumEntry.yaw,()=>{
    returns(m)
    doors(m)
    table(m)
  })
}
