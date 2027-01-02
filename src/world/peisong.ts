import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type Context } from './collegeParts.ts'
import { department } from './peisongInk.ts'
import { officeWindow } from './campusFittings.ts'
import { tileBand } from './campusEaves.ts'
import { peisong, plaza } from './peisongPlan.ts'
import { grey, joinery, peisongFront, plaster } from './peisongFront.ts'

const eaves=12.102,rise=4.994,slate=0x636b70,crest=0xf1ecdc
const {pitch,x:door}=peisong
const face=peisong.post+.244

function pane(m:Model,u:number,side:number,open:boolean){
  const y=plaza+peisong.rise+.058,glass=peisong.glass
  // On the right-hand pair, only the outer leaf swings forward.
  m.at(u+.862*side,y,glass,open?side*1.423:0,()=>{
    const x=-.428*side
    m.box(x,0,0,.854,2.395,.065,joinery)
    m.wall(x,.139,.037,.705,2.175,open?0x636c6d:0x40525a,Skin.glass,1,1,.903)
    m.detail(()=>{
      m.wall(x,.143,.042,.703,.221,0x43525c,Skin.glass)
      m.wall(x,.142,.045,.009,2.176,0x222529)
      for(const v of [.811,1.536,2.236])m.wall(x,v,.046,.712,.01,0x292a29)
      m.box(-side*.741,.566,.093,.029,1.436,.047,0x504949)
      for(const h of [.634,1.941])m.box(-side*.74,h,.066,.035,.037,.078,0x999284)
      m.wall(x,.049,.048,.823,.035,0x35383a)
    })
  })
}

// Only the small portion of the lobby visible through the right door.
// Side walls taper into a shaded recess beyond the weather strip.
function vestibule(m:Model,y:number){
  const z=peisong.glass-.058
  m.at(pitch,y,0,0,()=>{
    m.box(0,.006,-1.361,1.857,.05,2.977,0x8e8172,Skin.granite)
    m.box(0,2.464,-1.34,1.87,.077,2.964,0x9b8c7a)
    m.wall(0,0,-2.797,1.866,2.492,0x423635)
    m.wall(.32,.072,-2.771,.862,1.998,0x302b2c)
    m.box(0,2.432,z,1.843,.111,.097,joinery)
    for(const s of sides){
      m.box(s*.889,.042,z,.071,2.413,.108,joinery)
      m.box(s*.922,.021,-1.382,.061,2.474,2.914,0xae9674,Skin.marble)
    }
    m.detail(()=>{
      for(const v of [-2.475,-1.657,-.826])m.box(.879,.082,v,.035,2.331,.025,0x715849)
      for(const h of [.61,1.211,1.812,2.409])m.box(.881,h,-1.337,.031,.018,2.853,0x7a624e)
      m.box(.858,.056,-1.918,.072,2.143,.828,0x5c3c2c)
      m.box(.807,.057,-1.918,.04,1.993,.697,0x382927)
      m.box(.87,.442,-.704,.084,1.447,.692,0x75523c)
      m.box(.825,.503,-.704,.067,1.319,.574,0x48352c)
      m.box(.667,.058,-.837,.397,.669,.837,0x52382a)
      m.box(.641,.721,-.837,.479,.048,.913,0x754b36)
      for(const k of [-1,1])m.box(.458,.387,-.837+k*.211,.031,.284,.355,0x382620)
      m.column(.657,.771,-.639,.064,.099,0xb79551,8,.074)
      for(const [x,h,v] of [[.622,.878,-.623],[.681,.91,-.678],[.674,.858,-.586]])
        m.ellipsoid(x,h,v,.059,.086,.053,0x42634c,6,3)
      m.box(.512,2.423,-1.15,.197,.039,1.017,0xf0ddaf)
      m.slab(0,.059,-.242,1.557,.453,0x393e43)
    })
  })
}

function lowerDoors(m:Model){
  const y=plaza+peisong.rise,g=peisong.glass
  for(const [l,r] of [[-5.026,pitch-.916],[pitch+.916,5.026]]){
    m.box((l+r)/2,.217,.037,r-l,4.536,.118,0xf6f5f0,Skin.render,.955)
  }
  m.box(pitch,y+2.542,.037,1.832,1.326,.118,0xf6f5f0,Skin.render,.955)
  vestibule(m,y)
  line(3,pitch*2,u=>{
    if(u<1)m.box(u,y+.013,g-.059,1.834,2.524,.071,joinery)
    for(const s of sides)pane(m,u,s,u>1&&s===1)
    m.box(u,y+.012,g+.034,1.856,.045,.258,0x7e7973,Skin.granite)
  })
  m.detail(()=>{
    for(const s of sides){
      const u=s*pitch*.5
      m.box(u,2.186,.125,.739,1.634,.051,0x836644)
      m.wall(u,2.226,.154,.716,.557,0xbdb8ab,Skin.metal)
      m.wall(u,2.82,.154,.683,.414,0x665442,Skin.metal)
      m.wall(u,3.267,.154,.679,.53,0x967544,Skin.metal)
      for(const v of [3.514,3.606])m.wall(u,v,.158,.541,.023,0x674732)
    }
    // The directory and keypad occupy the short pier past the open doors.
    m.box(4.281,2.051,.135,.331,.628,.065,0x393736)
    m.wall(4.281,2.13,.173,.295,.457,0xbebcb6,Skin.paving)
    for(let j=0;j<5;j++)m.wall(4.281,2.181+j*.086,.181,.271,.011,0x858681)
    m.box(4.325,1.836,.139,.109,.174,.084,joinery)
    m.wall(4.267,1.535,.157,.347,.196,0xd4c4b8)
  })
}

// Three recessed rectangles, with clipped corners on the inner panels.
// Keep the back of each reveal behind the forward faces of the four posts.
function frieze(m:Model){
  m.box(0,3.735,face/2-.065,10.049,1.612,face-.121,plaster,Skin.plain,.995)
  m.box(0,3.736,face-.061,10.076,.552,.129,plaster)
  m.box(0,4.248,face-.009,10.073,.058,.171,0xebe8e4)
  m.box(0,4.31,face-.049,10.048,.209,.134,plaster)
  m.box(0,5.061,face-.049,10.059,.325,.134,plaster)
  m.box(0,5.343,face*.506,10.177,.144,face*1.031,0xfdfbf6)
  m.slab(0,5.488,face*.483,9.971,face*.976,0xb2b0ac,Skin.paving)
  m.detail(()=>{
    line(3,2*pitch,u=>{
      const a=1.097,y=4.544,h=.422,z=face-.035,c=.077
      m.wall(u,y-.021,z-.006,2.362,h+.092,0xf5f3ee)
      m.wall(u,y,z,a*2,h,0xfdfbf8)
      m.wall(u,5.004,face-.045,2.357,.061,0xd8d5ce)
      m.box(u,y-.035,z+.008,2.328,.034,.096,0xf0edea)
      m.box(u,y+.008,z+.02,2*a-2*c,.035,.058,0xdedbd6)
      m.box(u,y+h-.018,z+.02,2*a-2*c,.018,.042,0xe6e4df)
      for(const s of sides){
        const l=u+s*a,b=l-s*c
        m.beam([b,y+.027,z+.037],[l,y+c+.026,z+.038],.016,0xd5d2ce,4)
        m.beam([b,y+h-.012,z+.037],[l,y+h-c,z+.038],.013,0xe5e3df,4)
        m.wall(l,y+.091,z+.038,.024,h-.154,0xe4e1da)
      }
    })
  })
}

function porch(m:Model){
  const top=plaza+peisong.rise,granite=0x343236
  const w=peisong.width,z=peisong.glass+peisong.apron,d=peisong.run/3
  const pier=peisong.post
  for(let i=0;i<3;i++){
    const v=z+(i+.5)*d,h=top-i*peisong.rise/3
    m.box(0,plaza-.117,v,w,h-plaza+.117,d+.001,granite,Skin.granite)
    m.box(0,h-.026,v+d*.5,w+.012,.027,.035,0x514d4c)
    m.detail(()=>line(9,9.786,u=>m.wall(u,h-.141,v+d/2+.006,.012,.111,0x211f21)))
  }
  m.box(0,-.083,z/2,w-.527,top+.083,z+.016,granite,Skin.granite)
  lowerDoors(m)
  frieze(m)
  line(4,pitch*3,u=>{
    m.box(u,top,pier,.748,3.776,.488,plaster,Skin.plain,.997)
    m.box(u,top,pier,.776,.165,.509,granite,Skin.granite)
    m.box(u,4.287,face-.068,.748,.953,.179,plaster)
    m.box(u,4.269,face-.028,.877,.068,.289,0xeceae5)
    if(Math.abs(u)>2){
      m.box(u,top,.742,.615,3.267,1.484,plaster,Skin.render,.989)
      m.column(u-Math.sign(u)*.368,top,.387,.032,3.203,0xdbd9d5,7)
      return
    }
    m.box(u,1.27,face+.027,.584,2.483,.056,0xfcfaf7)
    const name=u>0?'武汉大学新闻与传播学院':'武汉大学媒体发展研究中心'
    m.label(u,2.512,face+.062,.562,2.441,name.split('').join('\n'),'#201f24','transparent',undefined,department(name))
    m.detail(()=>{
      for(const s of sides)m.wall(u+s*.21,3.675,face+.069,.019,.021,0x6d6864)
      m.wall(u,1.257,face+.058,.588,.021,0x948e86)
    })
  })
}

function sidesOfCourt(m:Model,x:number,z:number,yaw:number,w:number,n:number){
  m.at(x,0,z,yaw,()=>{
    m.wall(0,-2.34,0,w,3.161,0x918a80,Skin.granite)
    m.wall(0,.813,0,w,eaves-.71,grey,Skin.render,w,eaves,.867)
    const pitch=w/n
    for(const y of [.786,4.76,8.712])m.box(0,y,.015,w,.122,.161,0xc8c8be)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*pitch
      for(const y of [1.041,5.012,8.918])
        officeWindow(m,u,y,1.199,2.231,2,0x455661,joinery)
      if(i===0)continue
      m.box(u-pitch/2,.711,.052,1.214,10.928,.192,plaster,Skin.render,.812,true)
      if(i%3!==0)m.box(u-pitch/2,7.883,.354,1.217,1.28,.714,0x9c9b97,Skin.louver,.88,true)
    }
  })
}

// Slim projecting fascia below the last course of tiles.
function tiles(m:Model,w:number,d:number){
  const run=Math.min(w,d)
  m.box(0,-.288,0,w,.278,d,plaster,Skin.lime,.966)
  m.box(0,-.039,0,w+.043,.054,d+.043,0x393a3b)
  tileBand(m,w,d,w-run,d-run,rise,slate,Skin.roof)
}

// Continuous grey slopes over each side wing. The cross roof joins
// both inner pitches in valleys. Only the rear service deck is level.
function roof(m:Model){
  for(const [x,w] of [[-22.317,17.454],[22.882,16.532]]){
    m.at(x,eaves,.04,0,()=>tiles(m,w,62.495))
    m.box(x,eaves+rise,-.31,.283,.321,46.468,crest,Skin.render)
    for(const s of sides){
      const r=w/2,z=31.25*s
      for(const k of sides)m.beam([x+r*k,eaves+.036,z],[x,eaves+rise+.072,z-r*s],.125,crest)
    }
  }
  const x=.282
  m.at(x,eaves,13.754,0,()=>tiles(m,59.991,17.564))
  m.box(x,eaves+rise,13.754,45.31,.334,.324,crest,Skin.render)
  m.detail(()=>{
    line(22,29.947,u=>m.wall(u,eaves-.278,22.54,.018,.224,0xc8c1b6))
    for(let i=0;i<168;i++){
      const u=(i-83.5)*.179
      m.beam([u,eaves+.004,22.551],[u,eaves+.115,22.339],.039,slate,6)
    }
  })
  m.at(door,eaves+rise,13.754,0,()=>{
    m.box(0,.249,0,4.263,.213,.386,crest)
    m.box(0,.315,0,2.713,.318,.414,crest)
    m.box(0,.526,0,2.346,.211,.399,crest)
    m.detail(()=>{ // Mirrored key-fret in shallow relief on both faces.
      for(const s of sides)m.at(0,0,0,s>0?0:Math.PI,()=>{
        m.wall(0,.206,.211,2.546,.414,0xd7cebe,Skin.render)
        for(const dir of sides){
          for(const [x,y,w,h] of [[1.425,.337,.774,.055],[1.792,.129,.049,.207],[1.408,.161,.526,.043],
            [1.649,.189,.043,.087],[1.382,.238,.563,.044],[1.051,.164,.058,.325],
            [.96,.445,.054,.138],[.483,.576,1.057,.049],[.091,.19,.057,.427],[.273,.189,.365,.061],
            [.438,.216,.058,.237],[.644,.428,.447,.055],[.641,.247,.043,.171],[.736,.223,.229,.053],
            [.833,.239,.047,.227]])m.box(x*dir*1.173,y,.223,w*1.173,h,.056,crest)
        }
      })
    })
  })
  // The side ridges meet a pair of capped gables on the service deck.
  const depth=10.294,b=7.971,l=12.817,r=22.875,z=-20.953
  const h=rise*(1-b/depth)
  m.box(x,eaves-.482,z,r*2,.481,2*depth,plaster,Skin.render)
  m.at(x,eaves,z,0,()=>{
    m.slab(0,h,0,2*l,2*b,0xdfdac9,Skin.paving)
    for(const s of sides){
      const edge=l+.062
      for(const sign of sides)m.at(0,0,0,sign>0?0:Math.PI,()=>{
        if(s===1){
          m.quad([-r,0,depth],[r,0,depth],[r,h,b],[-r,h,b],slate,Skin.roof,2*r,depth-b)
          m.box(0,h,b,l*2,.234,.172,crest)
          m.box(0,-.122,depth,2*r,.144,.104,0x423e3d)
        }
        const a=s*sign,i=a>0?l:r,j=a>0?r:l
        m.quad([i*a,h,b],[j*a,h,b],[(a>0?r:edge)*a,rise,0],[(a>0?edge:r)*a,rise,0],slate,Skin.roof,r-l,b)
        m.beam([l*a,h+.047,b],[edge*a,rise+.071,0],.091,crest)
      })
      m.tri([l*s,h,-b*s],[l*s,h,b*s],[edge*s,rise,0],0x928b82)
      for(const q of sides)m.beam([l*s,h,b*q],[edge*s,rise+.076,0],.174,crest,5)
      m.box((r+edge)*s/2,rise-.073,0,r-edge,.291,.246,crest)
    }
  })
}

export function journalism({m}:Context){
  m.at(0,0,peisong.z,0,()=>peisongFront(m,eaves))
  m.at(door,0,peisong.z,0,()=>porch(m))
  for(const [x,w] of [[-22.243,15.664],[22.896,14.556]])
    sidesOfCourt(m,x,30.216,0,w,5)
  sidesOfCourt(m,-30.075,.062,-Math.PI/2,60.317,19)
  sidesOfCourt(m,30.177,.062,Math.PI/2,60.317,19)
  sidesOfCourt(m,.051,-30.096,Math.PI,60.252,19)
  sidesOfCourt(m,-14.411,25.778,Math.PI/2,8.898,3)
  sidesOfCourt(m,15.618,25.778,-Math.PI/2,8.898,3)
  sidesOfCourt(m,.717,-11.662,0,30.627,10)
  sidesOfCourt(m,.717,6.047,Math.PI,30.627,10)
  sidesOfCourt(m,-14.596,-2.808,Math.PI/2,17.711,6)
  sidesOfCourt(m,16.03,-2.808,-Math.PI/2,17.711,6)
  m.slab(.712,.139,-2.812,30.632,17.711,0x718152,Skin.lawn)
  m.slab(.712,.16,-2.812,2.118,17.723,0xc8baa2,Skin.paving)
  roof(m)
}
