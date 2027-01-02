import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { highestGround } from './hillsideWalls.ts'
import { fourteen, thirteen } from './lakeDormPlan.ts'
import type { V2 } from './math.ts'
import { Model, Skin } from './mesh.ts'

const cladding=0xe2ddd0,grey=0x8e8c83,board=0xd2cbbd,light=0xeeeade
const reveal=0x514e49,screen=0x414245,glass=0x455b62,moss=0x3b6455,slate=0x454f61
type Edge=Block['edges'][number]

function stairHead(m:Model,b:Block,at:V2,yaw:number){
  m.at(at[0],b.h+.074,at[1],yaw,()=>{
    m.box(0,0,0,3.65,2.879,8.338,cladding,Skin.panel)
    m.box(0,2.868,0,3.934,.192,8.628,slate)
    m.box(0,3.022,0,3.589,.121,8.248,0x81909b,Skin.skylight)
    m.detail(()=>{
      for(const s of sides)m.box(s*1.809,3.033,0,.117,.142,8.459,slate)
      line(8,8.176,z=>m.box(0,3.112,z,3.551,.047,.079,slate))
    })
  })
}

/** Two heads with very different positions. The short wing on No. 14
 * turns the glazing and ends at a stair, rather than an extra gable. */
export function lakeRoof(m:Model,b:Block){
  if(b.id===thirteen){
    const f=b.edges[1].frame
    for(const s of sides)stairHead(m,b,f.world(s*32.846,-14.61),f.yaw)
    m.at(b.frame.x,b.h+.087,b.frame.z,b.frame.yaw,()=>{
      for(const s of sides)m.slab(s*17.114,0,-4.796,30.431,6.063,0x8e9087,Skin.sheet)
      m.slab(15.571,.004,3.526,29.815,6.798,0xaba89a,Skin.sheet)
    })
  }else if(b.id===fourteen){
    const north=b.edges[4].frame,end=b.edges[2].frame
    stairHead(m,b,north.world(-12.634,-4.831),north.yaw)
    stairHead(m,b,end.world(6.914,-4.183),end.yaw)
    m.at(b.frame.x,b.h+.092,b.frame.z,b.frame.yaw,()=>{
      m.slab(-15.151,0,-7.755,28.61,11.535,0x797e7b,Skin.sheet)
      m.slab(4.631,0,-10.251,9.771,8.015,0x929689,Skin.sheet)
    })
  }
}

function end(m:Model,b:Block,e:Edge,head:boolean){
  const {width:w}=e
  const x=head?w/2-2.965:-.37
  const wide=head?2.478:1.139
  const ground=highestGround(b,e,x,wide/2)
  if(head)m.box(x,b.y,.218,4.395,b.h-b.y+.506,.49,board,Skin.panel)
  for(let j=0;j<b.floors;j++){
    const v=b.y+j*b.pitch
    if(v+.727<ground||b.doors.some(d=>d.wall===e&&d.sill+3.53>v+.73&&Math.abs(x-d.center)<3.23))continue
    if(head)m.wall(x,v,.497,wide+.287,b.pitch,reveal)
    m.wall(x,v+.766,head?.537:.052,wide,head?2.334:1.483,glass,Skin.glass,head?3:1,2)
  }
  if(b.id===thirteen){
    const a=w*.34
    m.box(a,b.y,.27,3.842,b.h-b.y+.21,.644,cladding,Skin.panel)
    m.box(a,b.y,.635,1.341,b.h-b.y,.094,slate,Skin.louver)
    m.box(0,b.y+3.48,.82,w*.544,.315,2.018,grey)
    for(const s of sides)m.box(s*w*.241,b.low-.53,.941,.507,b.y-b.low+4.189,1.424,board)
  }
}

/** White rainscreen, pairs of dark louvres, green verticals continuing
 * below the lights into the spandrel. The parapet is a separate surface. */
function lights(m:Model,b:Block,e:Edge,u:number,w:number,j:number,open:boolean){
  const y=b.y+j*b.pitch,ground=highestGround(b,e,u,w*.53)
  if(y+.718<ground)return
  const dark=j===b.floors-1
  const newWing=b.id===fourteen
  const low=y+(open?.342:newWing?1.056:.843)
  const t=Math.max(low,ground+.187)
  const top=y+b.pitch-(newWing?.35:.394)
  m.wall(u,t-.092,.034,w+.173,top-t+.18,reveal)
  m.wall(u,t,.058,w,top-t,glass,Skin.glass,4,1)
  const z=open?.438:.129
  m.box(u,low-.118,z/2,w+.237,.139,z+.045,moss)
  const drop=newWing?.823:.434
  m.wall(u,low-drop,z+.014,newWing?.277:.143,top-low+drop+.014,moss)
  if(open){
    m.wall(u,low-.023,z,w,.685,moss,Skin.grille,Math.round(w*5),1)
    m.box(u,low+.682,z,w,.061,.078,moss)
  }
  m.detail(()=>{
    for(const s of sides)m.wall(u+s*w*.487,t,z,.082,top-t,moss)
    if(newWing)for(const s of sides){
      m.box(u+s*.104,low-.117,z+.021,.027,top-low+.113,.071,0x284a41)
      m.box(u+s*w*.249,t,z-.019,.034,top-t,.067,moss)
    }
    for(let i=0;i<(dark?1:3);i++)m.wall(u,top-.172-i*.146,.091,w,.072,moss)
    m.wall(u,top-.613,.094,w,.073,screen)
  })
}

export function newLakeWall(m:Model,b:Block,e:Edge){
  const {width:w}=e
  const a=b.id===thirteen,idx=b.edges.indexOf(e)
  const blank=a?idx===0||idx===2:idx===5
  const head=!a&&idx===2
  const h=b.h-b.y
  m.wall(0,b.y,0,w,h+.51,cladding,Skin.panel,w/1.178,(h+.51)/.783,.811)
  m.box(0,b.h-.213,.313,w+.655,.228,.729,slate)
  m.box(0,b.h-.318,.322,w+.644,.113,.716,grey)
  if(blank)return end(m,b,e,false)
  const span=head?w-5.473:w
  if(head)end(m,b,e,true)
  const n=Math.round((span-1.183)/(a?6.996:6.277))
  const p=(span-1.183)/n
  line(n,p*(n-1),(u,index)=>{
    const x=u+(span-w)*.5
    const glassWidth=p*(a?.719:.574)
    const open=a&&Math.abs(index-(n-1)*.5)>.57
    if(open){
      for(const s of sides)m.box(x+s*p*.445,b.y,.224,p*.113,h,.482,light,Skin.panel)
    }
    for(const s of sides){
      const u=x+s*p*(a?.394:.408)
      const high=highestGround(b,e,u,p*.095)
      for(let j=0;j<b.floors;j++){
        const y=b.y+j*b.pitch+.349
        if(y<high)continue
        const size=p*(a?.144:.158),height=b.pitch-.641
        m.wall(u,y,.092,size,height,screen,Skin.louver,1,height)
        if(!a)m.detail(()=>{
          for(const t of sides)m.box(u+t*size*.493,y,.096,.037,height,.083,0x36383d)
          for(const v of [y,y+height-.036])m.box(u,v,.103,size,.036,.087,screen)
        })
      }
    }
    for(let j=0;j<b.floors;j++)lights(m,b,e,x,glassWidth,j,open)
  })
  if(head)return
  if(!a)m.detail(()=>{
    for(let j=1;j<b.floors;j++)m.wall(0,b.y+j*b.pitch-.087,.017,w,.021,grey)
  })
}
