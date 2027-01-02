import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { axis,south,west,east,wide,floor,doorHeight,summit } from './songDiningPlan.ts'
import { diningTitle } from './songDiningName.ts'
import { stoneRail } from './songDiningSteps.ts'

export const tile=0xd0cec5,joint=0x89867b,metal=0x414647,teal=0x4c8388
export const tower=21.365,facade=14.883,high=13.849

export function panes(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,k:number){
  m.wall(x,y,z,w,h,0x38474f,Skin.glass,n,k)
  m.detail(()=>{
    line(n+1,w,a=>m.box(x+a,y,z+.039,.071,h,.076,metal,Skin.metal))
    for(let i=1;i<k;i++)m.wall(x,y+i*h/k-.026,z+.055,w,.052,metal)
    m.box(x,y-.084,z+.078,w+.187,.095,.284,joint,Skin.washed)
  })
}

function entrance(m:Model){
  const edge=4.785,b=doorHeight
  m.at(axis,0,south,0,()=>{
    m.box(0,-2.71,-1.696,2*wide,floor+2.229,2.974,tile,Skin.smallSlip)
    m.box(0,b,-.73,2*wide,summit-b,1.46,tile,Skin.smallSlip)
    m.box(0,b+.331,.051,2*wide+.07,.108,.182,0xbcb8ad,Skin.washed)
    m.at(0,b+.489,.172,0,()=>diningTitle(m))
    const z=-1.313
    panes(m,0,floor,z,edge*2,b-floor,6,1)
    for(const s of sides){
      const w=wide-edge
      m.box(s*(edge+w/2),floor-.537,-.739,w,b-floor+.537,1.479,tile,Skin.smallSlip)
      m.box(s*4.028,floor,-.971,.402,b-floor,.779,0xb4afa3,Skin.smallSlip)
      for(let i=0;i<3;i++)panes(m,s*(1.29+i*1.183),.223,-.153,.991,3.138,3,5)
    }
    m.box(0,3.37,-.09,2*wide,.197,.259,joint,Skin.louver)
    m.box(0,floor+2.458,z+.352,5.742,.367,.216,0x988d75,Skin.metal)
    for(const s of sides)m.box(2.796*s,floor,z+.351,.176,2.474,.209,0x948877,Skin.metal)
    panes(m,0,floor,z+.373,5.41,2.413,6,1)
    m.detail(()=>{
      m.wall(0,floor+1.141,z+.469,5.407,.137,0x325583)
      for(const s of sides){
        for(const x of [.121,1.609,1.887])m.box(s*x,floor+.798,z+.52,.041,.764,.097,0xc1b8a0,Skin.metal)
        for(let i=1;i<=4;i++)m.wall(s*3.636,floor+i*.562,z+.081,2.087,.039,metal)
      }
    })
  })
}

function bay(m:Model,x:number,z:number,w:number,rail:boolean){
  m.at(x,0,z,0,()=>{
    m.box(0,-2.66,-1.269,w,summit+2.47,1.741,0xb2afa4,Skin.smallSlip)
    for(const s of sides){
      m.box(s*(w/2-.398),-1.916,-.294,.796,summit+1.916,.589,tile,Skin.smallSlip)
      m.box(s*(w/2-.011),-.047,.012,.051,summit-.044,.057,joint)
    }
    m.box(0,doorHeight,-.252,w-1.592,summit-doorHeight,.515,tile,Skin.smallSlip)
    m.box(0,floor-.843,-.219,w-1.592,.843,.614,tile,Skin.smallSlip)
    const dx=w-1.647
    panes(m,0,floor,-.391,dx,doorHeight-floor,5,3)
    m.box(0,floor,-.188,.459,doorHeight-floor,.415,0xb9b4ab,Skin.smallSlip)
    panes(m,0,-.074,-.391,dx,floor-.865,4,4)
    if(rail)stoneRail(m,[-dx/2+.179,floor,-.077],[dx/2-.179,floor,-.077],2)
    m.detail(()=>{
      line(22,dx,u=>m.box(u,.036,-.263,.041,floor-.894,.059,0x68665b))
      m.box(0,.19,-.23,dx,.061,.055,joint)
    })
  })
}

function endTower(m:Model,x:number,w:number){
  m.at(x,0,south,0,()=>{
    const d=x<0?10.217:6.362
    m.platform(0,-2.6,-d/2,w,high+2.6,d,tile,Skin.smallSlip,0xaa9a84,Skin.membrane)
    for(const h of [8.938,high-1.523,high-.788,high-.164])
      m.box(0,h,-d/2,w+.35,.223,d+.319,0xa8a499,Skin.washed)
    // Three continuous strips of dark glass below a relief diamond.
    const b=-.814,h=9.283,step=.985
    panes(m,0,b,.039,3*step,h-b,3,7)
    for(const i of [-1.5,-.5,.5,1.5])m.box(i*step,b,.179,.143,h-b+.031,.32,joint,Skin.washed)
    for(const s of sides){
      const c=s>0?0xaea99d:0xe1ded6
      for(const sign of sides)m.tri([0,10.628+1.056*sign,.06],[s*.851,10.628,.061],
        [0,10.628,.378],c)
    }
  })
}

export function diningFront(m:Model){
  entrance(m)
  for(const s of sides){
    const a=axis+s*wide,b=axis+s*facade
    bay(m,(a+b)/2,south,facade-wide,true)
    bay(m,(b+s*tower)/2,south-.161,Math.abs(s*tower-b),false)
    const edge=s<0?west:east
    endTower(m,(edge+s*tower)/2,Math.abs(edge-s*tower))
    const x=(b+s*tower)/2,t=Math.abs(s*tower-b)/2
    m.quad([x-t,summit,south+.491],[x+t,summit,south+.491],
      [x+t,summit+.836,south-1.132],[x-t,summit+.836,south-1.132],teal,Skin.flatTile,t*2,1.781)
    m.box(x,summit-.123,south+.321,2*t,.167,.407,joint)
  }
  m.box(axis,summit-.324,south+.144,2*facade+.209,.493,.867,0xc6c4bb,Skin.smallSlip)
  m.box(axis,summit+.161,south+.194,2*facade+.433,.088,.965,0xa4a191,Skin.metal)
}
