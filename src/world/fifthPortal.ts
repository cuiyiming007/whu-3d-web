import { type Model, Skin } from './mesh.ts'
import { fifthLobby } from './fifthLobby.ts'
import { line, sides } from './details.ts'
import { fifthDoor, fifthPost } from './fifthPlan.ts'

const {h}=fifthDoor,steel=0xb8b7ae
const doorWidth=2.054,z=10.271

function post(m:Model,s:number,rear:boolean){
  // The second pair follows the door jambs and is closer together.
  const {x,w,front,backX}=fifthPost
  const u=s*(rear?backX:x),v=rear?fifthPost.rear:front,height=rear?3.214:3.432
  const r=w/2
  m.at(u,h,v,0,()=>{
    m.box(0,0,0,w,height,w,rear?0x765649:0x956c64,Skin.granite,.899)
    m.box(0,0,0,w+.054,.092,w+.054,0x999488,Skin.granite)
    m.detail(()=>{
      for(let j=1;j<5;j++){
        m.box(0,j*.682,0,w+.006,.013,w+.006,0x674e44)
      }
      if(rear){
        m.box(0,2.075,r+.019,.571,.228,.037,0x204963)
        line(5,.391,a=>m.wall(a,2.143,r+.041,.039,.083,0xb3cbca))
      }else{
        m.wall(-s*.137,1.349,r+.011,.207,.316,0xe4dfd2)
        m.wall(-s*.137,1.539,r+.017,.111,.032,0x646464)
        m.at(-s*r,1.367,0,-s*Math.PI/2,()=>{
          m.wall(0,.034,.007,.199,.264,0xc4b6a4)
          m.box(0,.436,.027,.255,.16,.055,0x972928)
        })
      }
    })
  })
}

function pairedDoors(m:Model){
  // Five continuous stiles, a short header and four pairs of leaves.
  line(5,4*doorWidth,x=>m.box(x,h,z+.049,.091,3.105,.154,steel,Skin.patina))
  m.box(0,h+2.313,z+.066,8.259,.142,.114,0xbcbeb8,Skin.patina)
  m.box(0,h+2.416,z+.033,8.216,.044,.057,0x48504b)
  line(4,3*doorWidth,x=>{
    m.box(x,h+.013,z+.019,doorWidth-.095,.043,.094,0x534f46,Skin.patina)
    for(const s of sides)m.wall(x+s*.96,h+.035,z+.034,.039,2.271,0x425251)
    m.wall(x,h+2.409,z+.021,doorWidth,.574,0x202d32,Skin.curtain,1,1,.731)
    m.box(x,h+.011,z+.063,.022,2.313,.061,0x434b4a)
    m.detail(()=>{
      for(const s of sides){
        // Thin double bands run across the glass, behind the paired pulls.
        m.wall(x,h+1.482+s*.048,z+.099,doorWidth-.117,.018,0xadaea6)
        const a=x+s*.094
        m.box(a,h+.606,z+.176,.027,1.28,.032,0xd8d8c9,Skin.patina)
        for(const b of [.752,1.771]){
          m.box(a,h+b,z+.124,.036,.034,.136,0xd3c7ab)
        }
        m.box(x+s*(doorWidth/2-.084),h+.023,z+.102,.105,.091,.034,0x626459)
      }
      m.box(x,h+2.29,z+.129,1.668,.069,.057,0xe1dfd5,Skin.patina)
    })
  })
  m.box(0,h+2.972,z+.028,8.357,.136,.176,0x656558,Skin.metal)
}

export function fifthPortal(m:Model){
  fifthLobby(m,z)
  for(const s of sides)m.wall(s*5.617,h,z-.036,3.041,3.114,0x223236,Skin.curtain,3,1,.651)
  pairedDoors(m)
  for(const s of sides){
    post(m,s,false)
    post(m,s,true)
    for(const x of [4.977,6.033,7.024])m.box(x*s,h,z+.054,.063,3.039,.127,0x5d615e)
  }
  m.box(0,4.432,12.565,13.784,.068,4.842,0xc2b8a9,Skin.panel)
  m.detail(()=>{
    line(5,4*doorWidth,x=>m.box(x,4.312,12.538,.061,.118,4.436,0xb6aca0))
    line(4,3*doorWidth,x=>{
      for(const v of [11.72,13.874]){
        m.column(x,4.398,v,.083,.036,steel,9)
        m.column(x,4.394,v,.061,.008,0xeee5c6,9)
      }
    })
  })
}
