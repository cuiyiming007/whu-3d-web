import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { labDoor, wingCorner, wingAngle, wingDepth, wingEnd, wingRoof, wingTop, slopeRun } from './biologyPlan.ts'
import { collegeName } from './biologySigns.ts'

const ash=0xa6a09d,belt=0xe4dbcb,white=0xf5f1e8,steel=0x808582,tile=Skin.ceramic

function panel(m:Model,x:number,y:number,z:number,w:number,h:number) {
  m.wall(x,y,z-.006,w+.156,h+.115,0x7c7c76)
  const cols=Math.round(w/.214),rows=Math.round(h/.214)
  m.wall(x,y,z,w,h,0x677475,Skin.glassBlock,cols,rows)
  m.detail(()=>{
    line(1+cols,w,u=>m.wall(x+u,y,z+.024,.025,h,0xd6d2cd))
    line(1+rows,h,v=>m.wall(x,y+h/2+v,z+.026,w,.022,0xd6d2cd))
  })
  m.box(x,y-.126,z,w+.278,.127,.317,belt)
}

function pot(m:Model,x:number,y:number,z:number){
  m.column(x,y,z,.131,.366,0xcbc4b1,10,.191)
  m.column(x,y+.312,z,.202,.067,0xe8dece,10)
  m.ellipsoid(x,y+.536,z,.243,.19,.253,0x526934,8,4,true,Skin.foliage)
  m.detail(()=>{
    for(let i=0;i<13;i++){
      const a=i*Math.PI*2/13
      const d=.224+.103*Math.sin(i*2.643),h=y+.721+.135*Math.sin(3.671*i)
      m.beam([x,y+.421,z],[x+d*Math.sin(a),h,z+d*Math.cos(a)],.061,0x3e5928,5,.018)
    }
  })
}

function exhibition(m:Model){
  const {left,right,high:y}=labDoor,centre=(left+right)/2,span=right-left
  // Display panels in front of glass bricks. The doorway is to the
  // left, at right angles to the street.
  m.box(centre,y-.073,-3.856,span+.119,3.664,.282,0x756f66,tile)
  panel(m,centre,y+.254,-3.696,span-.268,2.573)
  m.at(left,y,-1.788,Math.PI/2,()=>{
    m.wall(0,0,.016,3.716,2.981,0x344041,Skin.glass,4,2)
    line(5,3.706,u=>m.box(u,.021,.067,.073,2.962,.113,steel))
    for(const t of [.926,2.394])m.box(0,t,.083,3.822,.075,.127,steel)
    for(const s of sides)m.box(.119*s,.931,.173,.055,.65,.087,white)
  })
  line(3,4.936,(x,i)=>{
    const v=x+centre+.352
    m.box(v,y,-3.219,1.376,.167,.589,0x302d30)
    m.box(v,y+.119,-3.223,1.197,2.372,.157,0x363640)
    m.detail(()=>{
      m.wall(v,y+.258,-3.128,1.035,2.128,[0x465164,0x43505b,0x6f7785][i])
      m.wall(v,y+.712,-3.112,.784,1.091,0x948c78)
      m.wall(v,y+1.098,-3.102,.713,.664,0xe4dbcd)
      for(const t of [.352,.431,2.078])m.wall(v,y+t,-3.096,.757,.019,belt)
    })
  })
  line(4,7.254,x=>pot(m,x+centre+.296,y,-3.124))
  // The notice board is tucked underneath the canopy, well behind the
  // projecting name. Avoid tying the model to a particular event.
  m.box(centre,4.275,-1.803,span+.17,.817,4.087,0xd0c6b8,tile)
  m.box(centre,4.264,.235,span-.034,.812,.154,0x2d2529)
  m.wall(centre,4.306,.318,span-.168,.727,0x381e23,Skin.grille,69,6)
}

const l=labDoor.x-wingCorner[0],r=labDoor.x-wingEnd
const face=labDoor.z-wingCorner[1]
const joint=(z:number)=>l+(face-z)/Math.tan(wingAngle)

function strip(m:Model,start:number,n:number,pitch:number,bottom:number){
  const w=n*pitch,x=start+w/2
  m.wall(x,bottom-.028,.031,w+.175,2.003,0x615f5b)
  m.wall(x,bottom,.05,w,1.904,0x465763,Skin.glass,n,1)
  m.box(x,bottom-.088,.072,w+.147,.093,.198,belt)
  line(n+1,w,u=>m.wall(x+u,bottom,.086,.086,1.973,white))
  m.wall(x,bottom+1.228,.098,w,.07,white)
  for(const t of [0,1.859])m.wall(x,bottom+t,.101,w,.065,white)
}

/** The upper rail descends from the tower. The masonry and the ribbon
 * windows below it recede behind the entrance at a steep angle. */
function diagonal(m:Model){
  const w=wingDepth
  m.at(l,0,face,wingAngle,()=>{
    m.wall(w/2,-.81,0,w,wingRoof+.81,ash,tile)
    m.tri([0,wingRoof,0],[slopeRun,wingRoof,0],[0,wingTop,0],0x968f8d,tile)
    const a=wingTop,b=wingRoof,post=.894
    m.box(0,.34,0,.493,a-.296,.525,belt,tile)
    for(const y of [8.762,12.514])m.wall(w/2,y,.019,w,.822,belt,tile)
    strip(m,.427,4,.681,10.525)
    for(const y of [6.936,10.525])strip(m,y>10?3.624:7.113,y>10?22:17,.706,y)
    m.box(3.204,6.097,.046,1.521,2.404,.156,0x766e67)
    m.wall(3.194,6.161,.138,1.184,2.176,0x525656,Skin.glass,2,1)
    for(const y of [2.973,6.936,10.525])strip(m,21.469,20,.761,y)
    m.detail(()=>{
      for(const t of [0,.437,.86]){
        m.beam([0,a+t,0],[slopeRun,b+t,0],t?.034:.071,steel,5)
        m.box((w+slopeRun)/2,b+t,0,w-slopeRun,.068,.069,steel)
      }
      for(let i=0;i<=13;i++)m.box(slopeRun*i/13,a+(b-a)*i/13,0,.058,post,.062,steel)
      line(9,w-slopeRun-2.14,u=>m.box((w+slopeRun)/2+u+1.07,b,0,.059,post,.062,steel))
    })
  })
}

function bridge(m:Model){
  const z=-16.829,bottom=9.759,top=12.658,d=3.408
  // The two ends terminate against different walls. One end of the
  // bridge is cut obliquely by the window wall.
  const x=joint(z)-.074,w=r-x,mid=(r+x)/2
  m.box(mid,bottom,z-d/2,w,top-bottom,d,0x235f61,Skin.curtain)
  for(const s of sides){
    const v=s>0?z:z-d
    m.at(mid,0,v,s>0?0:Math.PI,()=>{
      m.wall(0,bottom,.02,w,top-bottom,0x276c66,Skin.curtain,9,3)
      line(10,w-.052,u=>m.box(u,bottom,.052,.079,top-bottom,.126,belt))
      for(const h of [bottom,bottom+.758,top-.677,top])
        m.box(0,h,.067,w,.066,.129,belt)
    })
  }
  m.box(mid,bottom-.182,z-d/2,w,.207,d+.201,0x6d7975)
  m.box(mid,top+.04,z-d/2,w,.136,d+.241,steel,Skin.sheet)
  m.detail(()=>line(5,w-.094,u=>m.box(mid+u,top+.164,z-d/2,.122,.073,d,0xc0c3b6)))
  const back=-24.217,end=face-wingDepth*Math.sin(wingAngle)
  m.polygon([[joint(back),back],[r,back],[r,end]],wingRoof-.36,0x365897,Skin.sheet)
  m.box((joint(back)+r)/2,wingRoof-.634,back,r-joint(back),.29,.19,steel)
}

const top=6.174,signFront=2.957
function handrail(m:Model,x:number,z:number,w:number,n:number,turn=0){
  m.at(x,top,z,turn,()=>{
    line(n+1,w,u=>{
      for(const s of sides)m.box(u+s*.061,0,0,.028,.873,.033,steel)
      for(const y of [.202,.61])m.box(u,y,0,.178,.036,.029,belt)
    })
    for(const y of [.243,.566,.852])m.box(0,y,0,w+.091,.041,.048,steel)
  })
}

function terrace(m:Model){
  const {left,right}=labDoor
  for(const [a,b] of [[l,left],[right,r]]){
    const x=(a+b)/2,w=b-a
    m.box(x,-.33,-1.937,w,5.296,4.348,belt,tile)
    m.wall(x,4.147,.26,w-.225,.672,0xd1cfcc)
    m.box(x,4.849,-1.853,w,top-4.849,4.753,belt,tile)
  }
  panel(m,-7.283,1.589,.291,3.194,2.559)
  panel(m,5.686,1.589,.291,3.119,2.559)
  const x=-.551,w=9.881,z=signFront,t=5.048
  m.box(x,t,(z-4.211)/2,w,top-t,z+4.211,belt,tile)
  collegeName(m,x,5.604,z-.003,1.494,.752)
  m.box(x,top-.014,z-.098,w+.066,.068,.265,steel)
  m.detail(()=>{
    line(6,8.036,u=>{
      m.column(x+u,t-.185,z-.355,.023,.187,steel,6)
      m.column(x+u,t-.203,z-.355,.059,.099,white,6)
    })
    handrail(m,x,z-.206,w-.652,7)
    for(const s of sides){
      const end=x+s*(w/2-.326),edge=s<0?l+.264:r-.157
      handrail(m,end,(z+.031)/2,z-.443,2,Math.PI/2)
      handrail(m,(edge+end)/2,.237,Math.abs(edge-end),3)
    }
    for(const u of [-4.53,3.63]){
      m.column(u,top,.733,.038,1.91,steel,6)
      m.column(u,top+.468,.733,.247,1.368,0x713a48,9,.054)
    }
    for(const u of [-3.041,1.941])pot(m,u,top,1.128)
  })
}

export function labEntrance(m:Model){
  m.at(labDoor.x,0,labDoor.z,Math.PI,()=>{
    m.polygon([[l,face],[r,face],[r,face-wingDepth*Math.sin(wingAngle)]],.071,0x948c7b,Skin.paving)
    diagonal(m)
    bridge(m)
    terrace(m)
    exhibition(m)
  })
}
