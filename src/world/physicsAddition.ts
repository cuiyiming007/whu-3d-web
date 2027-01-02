import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { additionDoor as door, expansion, frontPier, gap, rightGap, throughColumns, throughRows } from './physicsPlan.ts'

const face=0xf8f5eb,pier=0xe8e3d9,glazing=0x394e62
const trim=0xb4ac9e,vent=0x73716e

/** 22.2 m high infill, between the old and new laboratory blocks. The
 * vehicle lane goes straight through. The footpath turns to the west
 * behind the south wall, at the end of the old lab. The roof has two separate banks of collectors. */
export function addition(m:Model) {
  const {l,r,n,s,h}=expansion
  const w=r-l,d=s-n,x=(l+r)/2,z=(n+s)/2
  southEntrance(m)
  const x0=(gap+rightGap)*.5
  m.box(x0,-.284,z-.254,rightGap-gap,4.863,d-.569,0xe7e2d7,Skin.slip)
  m.box(x,4.108,z-.084,w,h-5.259,d-1.023,0xe4dbca,Skin.slip)
  for(const v of throughRows){
    for(const u of throughColumns){
      if(v===throughRows[4]&&u===throughColumns[2])continue
      m.box(u,-.552,v,.619,4.927,.798,pier,Skin.panel)
      m.box(u,3.761,v,.731,.47,.89,0xcbc6b7)
    }
    m.box((rightGap+r)/2,3.769,v,r-rightGap,.39,.47,0xd5cebf)
  }
  // The pier at the mouth of the vehicle passage is wider than the
  // inner posts. It lines up with the wall above, not the fourth row.
  m.box(frontPier.x,-.254,frontPier.v,frontPier.width,4.435,.752,face,Skin.render)
  m.wall(frontPier.x,1.421,frontPier.v+.383,frontPier.width,.024,0xaea698)
  // Each of the four inner bays contains two recesses divided by a pale
  // brick mullion. The end bays are single, with a solid parapet above.
  const bays=[
    [l+1.651,gap,1],[4.931,9.931,2],[12.236,17.074,2],
    [19.636,24.474,2],[rightGap,31.779,2],[34.151,36.143,1],
  ]
  for(let j=0;j<5;j++){
    const a=3.947*j
    for(const [left,right,count] of bays){
      if(j===0&&right>rightGap)continue
      const mid=(left+right)/2,span=right-left
      const pane=(span-(count-1)*.994)/count
      m.wall(mid,a-.023,s-.321,span,4.212,0xb4a698,Skin.render)
      const paneHeight=j===0?2.713:j===4?2.39:2.306
      const sill=a+(j===0?1.351:1.787)
      line(count,span-pane,(t,i)=>{
        const px=mid+t
        m.wall(px,sill-.031,s-.308,pane,.068+paneHeight,0x45413c)
        m.wall(px,sill,s-.281,pane-.032,paneHeight,glazing,Skin.curtain,1,1)
        m.wall(px,sill+paneHeight*(j?.632:.478),s-.25,pane,.063,0x202d38)
        m.wall(px+(i||count===1&&left>rightGap?1:-1)*pane*.162,sill,s-.244,.061,paneHeight,0x243138)
        if(i>0)m.box(mid,j?a+.757:0,s-.188,.998,j?3.436:4.193,.257,face,Skin.render)
      })
      if(j)m.box(mid,a+.125,s-.143,span,.661,.318,0xdcd8cb,Skin.slip)
    }
    for(const u of [11.083,25.663]){
      m.wall(u,a+.25,s+.029,1.619,3.251,vent,Skin.louver)
      m.detail(()=>line(16,3.117,t=>m.box(u,a+1.862+t,s+.085,1.658,.06,.089,0xc2c2bb)))
    }
    if(j===0){
      m.wall(door.u,door.level,s-.186,2.198,2.614,0x292a27,Skin.curtain,2,1)
      m.box(door.u,door.level,s-.152,.048,2.61,.068,0x575044)
      m.wall(8.951,.628,s-.203,1.921,2.929,0x364345,Skin.curtain,1,2)
      m.box(6.928,3.497,s+.171,8.553,.451,1.456,pier,Skin.render)
      m.box(6.896,3.924,s+.191,8.645,.083,1.506,0xdcd6c6)
      for(const q of sides)m.box(door.u+q*.126,1.683,s-.072,.049,.316,.116,0xc3b8a2)
    }
    if(j>0){
      m.at(x,0,n,Math.PI,()=>{
        m.wall(0,a,.003,w,4.07,0xd9cebd,Skin.slip)
        line(11,w-3.541,u=>{
          m.wall(u,a+.836,.027,1.941,2.405,0x435666,Skin.curtain,2,2)
          m.wall(u,a+.327,.034,1.839,.473,trim,Skin.slip)
        })
        m.box(0,a+3.47,.058,w,.418,.188,0xe6ded1,Skin.slip)
      })
    }
    for(const u of [l,r])m.at(u,0,z,u===l?-Math.PI/2:Math.PI/2,()=>{
      const a=3.947*j
      if(j===0)return
      m.wall(0,a,0,d,4.12,pier,Skin.slip)
      line(6,d-5.43,v=>m.wall(v,a+.886,.024,2.36,2.613,glazing,Skin.curtain,2,2))
      m.box(0,a+3.683,.084,d,.384,.326,trim,Skin.slip)
    })
  }
  for(let j=0;j<=bays.length;j++){
    const p=j?bays[j-1][1]:l,q=j===bays.length?r:bays[j][0]
    const start=j>=5?4.034:.057
    m.box((p+q)/2,start,s-.305,q-p,h-start-.663,.618,face,Skin.plain)
    m.detail(()=>{
      for(let k=0;k<7;k++){
        const y=4.281+k*2.615
        m.wall((p+q)/2,y,s+.018,q-p,.021,0xb2a99e)
      }
    })
  }
  for(const u of [l,r])m.box(u+(u===l?.22:-.22),4.015,z,.471,h-4.133,d,face,Skin.panel)
  m.box((rightGap+r)/2,3.967,s-.389,r-rightGap,.738,.743,face,Skin.render)
  m.box(x,19.876,s-.352,w,h-19.876,.743,face,Skin.plain)
  m.box(x,20.097,n+.281,w,2.089,.675,face,Skin.panel)
  m.slab(x,21.212,z,w-.196,d-.857,0xb2a99d,Skin.paving)
  for(const side of sides){
    const a=x+side*7.021
    const rows=side===1?12:10
    for(let k=0;k<rows;k++){
      const v=s-2.427-k*1.761
      m.box(a,21.19,v,11.07,.194,.582,0x7a807c)
      m.quad([a-5.431,21.296,v+.81],[a+5.431,21.296,v+.81],
        [a+5.431,21.849,v-.776],[a-5.431,21.849,v-.776],0x3c4e59,Skin.metal,10,2)
      m.detail(()=>line(11,10.861,t=>m.beam([a+t,21.302,v+.81],[a+t,21.86,v-.776],.013,0x7c8888,4)))
    }
  }
}

/** The small canopy covers a pair of dark leaves. The lower rail at
 * left runs in front of a full window, then turns across the landing. */
function southEntrance(m:Model){
  const {start,top,front,back,edge,steps,level:y,paving,run}=door
  const {l,s}=expansion
  const w=top-start,d=front-back
  const rail=0x727061,tread=0xb6afa3
  m.box((l+gap)/2,-.426,s-.533,gap-l,4.65,.398,pier,Skin.panel)
  m.box((top+steps)/2,-.41,(s+front)/2,steps-top,.41+y,front-s,tread,Skin.granite)
  m.quad([start,paving,front],[top,y,front],[top,y,back],[start,paving,back],tread,Skin.granite,w,d)
  for(const v of [back,front]){
    m.quad([start,-.154,v],[top,-.154,v],[top,y,v],[start,paving,v],tread,Skin.granite,w,y)
    m.beam([start,paving+.853,v],[top,y+.853,v],.029,rail,6)
    m.beam([top,y+.853,v],[edge,y+.853,v],.029,rail,6)
    for(let j=0;j<=4;j++)m.column(start+w*j/4,paving+(y-paving)*j/4,v,.026,.867,rail,6)
    for(let j=1;j<=3;j++)m.column(top+(edge-top)*j/3,y,v,.026,.853,rail,6)
    m.detail(()=>{
      for(let j=1;j<48;j++)if(j%12)m.column(start+w*j/48,paving+(y-paving)*j/48,v,.012,.853,rail,4)
      for(let j=1;j<12;j++)if(j%4)m.column(top+(edge-top)*j/12,y,v,.012,.853,rail,4)
    })
  }
  for(let j=0;j<4;j++){
    const a=y-(y-paving)*j/4,v=front+run*(j+1)/4
    m.box((edge+steps)/2,-.174,v-run/8,steps-edge,a+.174,run/4+.005,tread,Skin.granite)
    m.box((edge+steps)/2,a-.043,v,steps-edge,.046,.056,0xe2d8c4)
  }
  m.box(steps,0,(back+front)/2,.114,y+.129,d,0xc4bcae,Skin.granite)
}
