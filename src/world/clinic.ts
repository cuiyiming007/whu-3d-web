import { clinic, front, landing, leftEdge, lowerRise, lowerStart, lowerTread, rampEnd, rampHeight,
  rampStart, rightEdge, threshold, tread } from './clinicPlan.ts'
import { clinicName } from './clinicName.ts'
import type { Block } from './contextPlan.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { Model, Skin } from './mesh.ts'

const render=0xdfdfd5,stone=0xa99f9e,sheet=0xe3e3df,aluminium=0xf6f6f2,metal=0x54595b
const glass=0x668389
type Edge=Block['edges'][number]

/** The two lower wings meet at an angle. Alternating narrow vertical
 * screens and inset pairs of sashes continue around that bend. */
function clinicWing(m:Model,b:Block,e:Edge,left:number,right:number,count:number){
  const w=right-left,p=w/count,l=p*.384
  m.wall((right+left)/2,b.y,.013,w,b.h-b.y,0xa49e9a,Skin.render,w,b.h-b.y)
  for(let i=0;i<count;i++){
    const u=left+p*i,lx=u+l*.5,x=u+(p+l)*.5
    m.wall(lx,b.y,.202,l,b.h-b.y-.132,0x54595a,Skin.louver,l,b.h-b.y)
    m.box(u+l,b.y-.7,.117,.157,b.h-b.y+.723,.272,render,Skin.render,.83,true)
    m.box(u+.051,b.y-.65,.111,.102,b.h-b.y+.664,.262,render,Skin.render,.83,true)
    const high=highestGround(b,e,x,(p-l)*.5)
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch+1.078
      if(y<high+.16)continue
      m.wall(x,y,.052,p-l-.118,1.927,aluminium)
      m.wall(x,y+.08,.074,p-l-.274,1.769,glass,Skin.glass,2,1)
      m.detail(()=>{
        m.wall(x,y+1.432,.102,p-l-.221,.063,aluminium)
        m.wall(x,y+.08,.105,.063,1.4,aluminium)
        m.box(x,y-.081,.134,p-l,.119,.307,render)
      })
    }
  }
  m.detail(()=>{
    for(let j=1;j<b.floors;j++)m.box((left+right)/2,b.y+j*b.pitch,.133,w,.15,.279,render)
  })
}
export function clinicWall(m:Model,b:Block,e:Edge){
  const {width:w}=e,{y,low,h}=b
  m.wall(0,low-1.47,0,w,y-low+1.47,0xbcb7ac,Skin.ashlar,w,y-low+1.47,.72)
  if(e===b.entries[0].wall||e.frame.s<-.88&&w>25){
    m.wall(0,y,0,w,h-y,render,Skin.render,w,h-y)
    if(e===b.entries[0].wall)clinicWing(m,b,e,b.entries[0].center+5.603,w/2,9)
    else clinicWing(m,b,e,-w/2,w/2,8)
  }else if(w<4)m.wall(0,y,0,w,h-y,render,Skin.render,w,h-y)
  else windowBays(m,b,e,Math.round(w/3.326),Skin.academic,render)
  m.wall(0,h,0,w,.51,render,Skin.panel)
  m.box(0,h-.48,.145,w,.98,.335,render,Skin.render,.92,true)
}

// Five pairs of lights per floor. The transoms sit behind four deep
// projecting aprons, with the condenser brackets in their left reveal.
function windows(m:Model){
  const w=8.93,z=2.626,h=1.822,p=3.613
  m.box(0,3.216,-5.169,w,15.791,14.989,sheet,Skin.panel,.88,true)
  for(let j=0;j<4;j++){
    const y=4.762+j*p
    m.box(0,y-(j?p-h:1.533),2.309,w,j?p-h:1.533,.634,sheet,Skin.ceramic,.952)
    m.wall(0,y,z-.247,w-.268,h,0x506362,Skin.glass,5,1)
    m.box(0,y+h*.697,z-.203,w-.237,.096,.127,aluminium,Skin.metal)
    for(let i=0;i<=5;i++){
      const x=(i-2.5)*1.723
      m.box(x,y,2.382,.131,h,.194,aluminium,Skin.metal,1,true)
      if(i===5)continue
      m.wall(x+.8615,y+.011,2.433,.074,h*.699,aluminium)
      // The sliding lights share one undivided transom. On some windows
      // both frames are visible where one light slid in front of the other.
      m.detail(()=>{
        m.wall(x+.8615,y+.049,2.414,1.639,.055,aluminium)
        m.wall(x+.8615,y+1.203,2.415,1.676,.042,aluminium)
        for(const dx of [.101,1.616])m.wall(x+dx,y+.076,2.41,.062,1.169,aluminium)
        if((i===2&&j===0)||(i===3&&j===1)||(i===1&&j===2))
          m.box(x+1.069,y+.068,2.439,.066,1.182,.052,aluminium)
        if((i+j)%3!==1){
          const a=i%2?.149:.909
          for(let k=0;k<6;k++)m.wall(x+a+k*.114,y+.101,2.395,.117,1.103,
            [0x81908d,0x9daaa6,0xa9b3b0,0x95a29e][k%4],Skin.render)
        }
        if(j===0&&i===1)for(const dx of [.465,1.389]){
          m.wall(x+dx,y+.912,2.39,.245,.061,0xd5d5bf)
          m.wall(x+dx,y+.712,2.39,.161,.032,0xbabcad)
        }
      })
    }
    m.detail(()=>{
      m.wall(0,y+h-.062,z-.184,w-.232,.063,aluminium)
    })
  }
  m.box(0,17.423,2.309,w,1.596,.634,sheet,Skin.ceramic,.962)
  m.detail(()=>{
    for(let i=-24;i<=24;i++)m.wall(i*.179,4.034,2.629,.008,.71,0xb9bbb6)
  })
  m.box(0,18.988,-5.042,w+.046,.102,15.376,0xc6c4b3,Skin.membrane)
}

// In the recessed strip beside the name, the lowest and third
// brackets each support a pair. Their heights differ from the sills.
function recess(m:Model){
  m.box(-5.048,4.722,1.63,.062,10.541,.071,0x686860,Skin.metal)
  m.box(-5.053,2.878,1.257,.06,1.986,.071,metal,Skin.metal)
  for(const [i,h] of [3.754,7.578,10.681,14.687].entries()){
    const two=i%2===0
    const back=i===0?1.561:1.044
    const front=i===0?2.294:2.078
    m.box(-4.735,h,(back+front)/2,.593,.057,front-back,metal)
    for(let j=0;j<(two?2:1);j++){
      const y=h+.077+.684*j
      m.box(-4.739,y,i===0?1.834:1.59,.373,.633,i===0?.378:.866,0xdad9d5,Skin.panel)
      m.wall(-4.739,y+.089,2.028,.296,.439,0x9c9c94,Skin.louver)
      m.box(-4.734,y-.033,2.016,.392,.028,.049,metal)
      m.box(-4.574,y+.437,2.031,.099,.103,.024,0x667878,Skin.metal)
      m.beam([-4.942,y+.503,1.769],[-4.576,y+.112,2.245],.018,metal,4)
      m.beam([-4.892,y+.066,2.034],[-4.555,y+.344,2.364],.021,metal,5)
    }
    m.beam([-4.743,h-.262,1.119],[-4.753,h,2.061],.024,metal,5)
    m.beam([-5.048,h-.367,1.63],[-4.568,h-.062,1.213],.023,metal,4)
  }
}

function nameplates(m:Model){
  const dark=0x293136
  m.box(4.188,.01,.928,.468,2.732,.066,0x887e6b,Skin.metal)
  m.label(4.188,1.37,.973,.319,2.331,'武\n汉\n大\n学\n医\n院','#30291e','transparent')
  for(const x of [-4.812,-4.356])m.box(x,.069,.938,.413,2.562,.068,0x918468,Skin.metal)
  // Only the larger lettering on the narrow bronze plaque can be read.
  m.label(-4.812,1.737,.983,.274,1.623,'武\n汉\n大\n学\n中\n南\n医\n院','#24211d','transparent')
  m.detail(()=>{
    function lines(x:number,y:number,n:number){
      for(let j=0;j<n;j++){
        const v=y+j*.16
        m.wall(x,v,.983,.018,.119,dark)
        for(let t=0;t<3;t++)m.wall(x,v+.021+.039*t,.983,.062+.033*((j+t)%3),.017,dark)
        m.wall(x+.036*(j%2?1:-1),v+.022,.983,.013,.068,dark)
      }
    }
    lines(-4.812,.211,4)
    lines(-4.356,.133,13)
    m.beam([-4.356,2.405,.978],[-4.356,2.405,.989],.141,dark,16)
    m.beam([-4.356,2.405,.988],[-4.356,2.405,.993],.122,0xb09e7c,16)
    m.beam([-4.356,2.405,.992],[-4.356,2.405,.999],.093,dark,16)
    m.box(-4.615,2.806,1.531,.687,.293,.063,0x224563)
    for(let j=-3;j<=3;j++){
      const x=-4.615+j*.076
      m.wall(x,2.878,1.568,.017,.082,0xbbc5c1)
      for(const y of [2.896,2.942])m.wall(x,y,1.568,.051,.013,0xd9e3da)
    }
    m.wall(-4.615,2.993,1.568,.166,.015,0xc0c8c4)
    for(const x of [-5.968,-5.218])m.box(x,1.981,1.624,.709,.399,.065,0x4f5351,Skin.metal)
    m.box(-5.218,1.535,1.624,.709,.408,.065,0x9c825a,Skin.metal)
  })
}

function doors(m:Model){
  m.box(0,-2.11,.378,8.941,5.342,1.044,0xd9d6c8,Skin.panel,.76)
  m.box(0,2.964,1.609,8.89,.264,1.577,render,Skin.panel)
  m.box(.81,-.198,.927,.241,3.413,.265,0xb1afa6,Skin.metal)
  m.box(-4.348,.002,.918,1.524,2.964,.043,0x706c5f,Skin.metal)

  // Recessed doors behind a strip curtain on the left, clear sliding
  // doors with a pair of turquoise bands in the smaller right bay.
  for(const [x,w] of [[-1.65,4.644],[2.437,2.993]]){
    m.wall(x,0,.952,w,2.925,0x6d6a61,Skin.metal)
    m.wall(x,.023,.957,w-.065,2.494,x<0?0x282f33:0x364444,Skin.glass,4,1)
    m.wall(x,2.495,.968,w,.077,metal)
    for(let i=-1;i<=1;i++)m.wall(x+i*w/4,0,.967,.042,2.528,metal)
  }
  m.detail(()=>{
    for(const x of [-2.446,-1.823,-1.069,-.49])
      m.wall(x,2.017,.975,.042,.615,0x76817f)
    m.box(-1.65,2.758,.998,4.637,.118,.095,0x514f45,Skin.metal)
    for(let i=0;i<22;i++){
      const x=-3.816+i*.207
      const gap=i>=6&&i<=15
      const tint=gap?0x656563:[0x827d68,0x827e6f,0x908d7c][i%3]
      m.wall(x,2.481,1.009,.206,.28,tint,Skin.metal)
      m.wall(x+.09,2.481,1.016,.029,.28,0x59574d)
      if(gap)continue
      m.wall(x,.033,1.015,.206,2.455,tint,Skin.glass,1,1,.9)
      m.wall(x+.101,.033,1.026,.026,2.455,0xafa890,Skin.metal)
    }
    for(const y of [1.165,1.254])m.wall(2.443,y,.984,2.925,.058,0x5caeb6)
    for(let i=0;i<2;i++){
      const x=1.795+.898*i
      m.wall(x,2.012,.972,.079,.524,0xb2bbb5)
      m.wall(x+.057,2.012,.973,.02,.524,0x777f79)
    }
    // Notice in the lower left glazing. Keep the narrow print abstract.
    m.wall(1.511,.092,1,.932,1.46,0xd8dcd8)
    for(let k=0;k<4;k++){
      m.wall(1.511,.381+k*.318,1.005,.814,.089,k===3?0xab625d:0x61a1a0)
      for(let j=0;j<3;j++)m.wall(1.511,.217+k*.318+j*.041,1.005,.738,.014,0x80918a)
    }
    m.box(.805,1.948,1.067,.262,.213,.018,0xdbdbcc)
    for(const x of [-4.084,3.889]){
      m.box(x,2.89,1.34,.317,.081,.169,metal)
      for(const dx of [-.088,.088])m.box(x+dx,2.91,1.432,.115,.067,.055,0xe7e8d5)
    }
  })
  nameplates(m)
  m.box(-6.54,-2.325,.618,2.874,21.695,1.964,stone,Skin.render,.86)
  m.box(-4.775,-2.325,.274,.66,21.695,1.097,0x726e6c,Skin.render,.84)
  m.box(-4.752,3.014,1.215,1.139,1.732,.819,stone,Skin.render,.92)
  m.detail(()=>m.at(0,0,1.599,0,()=>clinicName(m)))
}

function canopy(m:Model){
  // Nine outriggers, two longitudinal bars and four-point glass clamps.
  m.box(0,3.802,3.084,9.293,.046,.972,0xb8c8bf,Skin.skylight)
  m.box(0,3.802,3.563,9.293,.049,.021,0x667f7a)
  for(let i=-4;i<=4;i++){
    const x=i*1.091
    m.box(x,3.442,3.013,.092,.164,1.076,metal)
    m.box(x,3.586,3.269,.049,.206,.049,metal)
    m.detail(()=>{
      m.box(x,3.42,2.642,.189,.269,.056,metal)
      m.box(x,3.451,3.009,.143,.025,1.063,metal)
      for(const s of [-1,1])for(const d of [-1,1]){
        const u=x+s*.135,v=3.269+d*.164
        m.beam([x,3.644,3.269],[u,3.78,v],.017,metal,5)
        m.box(u,3.761,v,.062,.096,.063,metal)
      }
      m.wall(x,3.802,3.577,.012,.046,metal)
    })
  }
  for(const z of [2.874,3.198])m.box(0,3.617,z,8.886,.057,.059,metal)
}
export function clinicEntry(m:Model){
  m.at(clinic.x,threshold,clinic.z,clinic.yaw,()=>{
    windows(m)
    doors(m)
    canopy(m)
    m.detail(()=>recess(m))
  })
}

/** A short flight at the doors and a wider, lower flight at the foot of
 * the forecourt. Each surface also has a matching walkable plane. */
export function clinicCourt(m:Model) {
  m.at(clinic.x,0,clinic.z,clinic.yaw,()=>{
    m.box(-.231,19.681,lowerStart/2-.05,11.426,landing-19.681,lowerStart+.1,0xc3b9a9,Skin.granite,.749,true)
    m.box(-.629,landing-.195,front*.5,10.636,.795,front,0xb5af9f,Skin.granite,.81,true)
    for(let k=0;k<3;k++){
      const y=threshold-.15*(k+1)
      m.box(0,landing-.105,front+(k+.5)*tread,9.38,y-landing+.105,tread,0xbcb5a8,Skin.granite,.722,true)
    }
    for(let k=0;k<10;k++){
      const y=landing-lowerRise*(k+1)
      m.box((leftEdge+rightEdge)/2,19.519,lowerStart+(k+.5)*lowerTread,rightEdge-leftEdge,
        y-19.519,lowerTread,0xb9b2a7,Skin.granite,.936,true)
    }
    const a=leftEdge,c=-4.688
    m.quad([a,landing,rampEnd],[c,landing,rampEnd],[c,threshold,rampStart],[a,threshold,rampStart],
      0xc2b8ab,Skin.granite,c-a,rampEnd-rampStart)
    for(const x of [a,c]){
      const [v,w]=x===a?[rampStart,rampEnd]:[rampEnd,rampStart]
      m.quad([x,landing-.14,v],[x,landing-.14,w],[x,rampHeight(w),w],[x,rampHeight(v),v],0xa29887,Skin.granite)
    }
    m.detail(()=>{
      for(const x of [-5.88,-4.735]){
        for(let i=0;i<=30;i++){
          const z=rampStart+i*(rampEnd-rampStart)/30
          const main=i%6===0
          m.column(x,rampHeight(z)+(main?-.03:.132),z,main?.028:.013,main?.878:.622,0x707675,6)
        }
        for(const y of [.132,.728,.853])m.beam([x,threshold+y,rampStart],[x,landing+y,rampEnd],y>.81?.034:.019,0x7d8482,7)
      }
      // The sloping handholds stop at the edge of the upper
      // landing, leaving a crosswalk between the doors and ramp.
      for(const s of [-1,1]){
        const x=4.513*s
        for(let j=1;j<8;j++)m.column(x,threshold+.154-.075*j,front+j*tread/2,.011,.698,0x808689,5)
        m.beam([x,threshold+.155,front],[x,landing+.155,front+3.96*tread],.019,0x808689)
        m.beam([x,threshold+.845,front],[x,landing+.845,front+3.96*tread],.039,metal)
        m.box(x,landing,front+3.96*tread,.058,.848,.058,metal)
        m.box(x,landing,front,.058,1.442,.058,metal)
      }
    })
  })
}
