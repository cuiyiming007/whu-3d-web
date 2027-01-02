import { Model, Skin } from './mesh.ts'
import { hedge, line, sides } from './details.ts'
import { highestGround } from './hillsideWalls.ts'
import { pave } from './pavement.ts'
import { guiyuan } from './guiDormPlan.ts'
import type { Block } from './contextPlan.ts'

type Edge=Block['edges'][number]

const porcelain=0xccc8bf,cream=0xdad5c4,stone=0x857665,rail=0x3c4143
const trim=0xe8e4d9,lip=0xa39e94,iron=0x696f71,glass=0x4d6371

/** The stair heads on the north roof are offset towards the west, and
 * have a different spacing on each of the five blocks. Positions read
 * along the facade from the west end, independent of OSM winding. */
function stairs(b:Block){
  const second=b.id==='103948537'?15.36:19.03
  return [b.w*.5-9.452,second-b.w*.5]
}

export function guiRoof(m:Model,b:Block){
  const {w,d,frame:f,h}=b
  const {modern}=guiyuan(b.info.name!)
  if(b.id==='103948546')eastVerge(m,b)
  // On Seven the front lane meets a paved apron and runs almost
  // parallel to it. Clip both half-courts to the sloping ground.
  if(b.id==='103948544'){
    const {wall:{frame:g,width},center}=b.doors[0]
    const court=(x:number,r:number,a:number,d:number,shade:number,dy:number)=>
      pave(m,b.relief,[g.world(x,a),g.world(x,d),g.world(r,d),g.world(r,a)],dy,shade,Skin.paving)
    court(-width/2-1.82,width/2+1.66,-.032,3.616,0xada695,.059)
    const kerb=8.061
    court(center-9.141,center+6.122,3.614,kerb,0xafa898,.059)
    court(center-11.524,center-3.373,2.475,kerb,0x86a693,.081)
  }
  const yaw=f.c<0?f.yaw-Math.PI:f.yaw
  m.at(f.x,h,f.z,yaw,()=>{
    if(b.id==='103948558')m.at(-w/2,b.low-h,d/2,0,()=>{
      // The hedge turns the corner at the junction, with an opening
      // in front of the service path along the south wall.
      hedge(m,-1.677,-8.66,1.134,17.386,.885,0)
      hedge(m,-1.141,1.688,2.318,1.096,.822,0)
      hedge(m,-5.958,-6.16,1.329,12.643,.889,0)
      hedge(m,-4.432,.387,4.582,1.089,.881,0)
      m.slab(-3.836,.024,-6.194,3.372,12.197,0x85a15b,Skin.lawn)
      m.slab(14.074,.016,2.34,28.326,4.621,0xb4ae9f,Skin.paving)
      m.detail(()=>{
        m.column(-.769,0,10.11,.127,10.024,iron,8,.072,Skin.metal)
        m.box(-1.333,9.967,10.11,1.234,.103,.089,iron)
        m.box(-2.189,9.992,10.11,.872,.197,.396,rail)
        m.box(-2.283,9.921,10.11,.635,.095,.322,0xf5e2b1)
      })
    })
    if(modern){
      // Cantilever, shaded fascia and two thin projecting courses.
      m.box(0,-.133,0,w+2.558,.367,d+1.936,0xc4bbab,Skin.render)
      m.platform(0,.209,0,w+2.714,.285,d+2.093,trim,Skin.render,0xd9d3c3,Skin.membrane)
      m.box(0,.457,0,w+2.792,.087,d+2.18,0xb3ab9c,Skin.membrane)
      for(const u of stairs(b)){
        const z=4.077-d/2
        m.box(-u,.54,z,3.778,1.618,7.732,porcelain,Skin.smallSlip)
        m.box(-u,2.114,z,4.024,.177,7.954,0x78756d,Skin.membrane)
        m.detail(()=>{
          m.wall(-u,1.132,z+3.877,2.705,.681,rail,Skin.louver)
          m.box(-u,2.237,z+3.691,3.724,.119,.16,lip)
        })
      }
      m.detail(()=>{
        for(const sign of sides){
          const end=sign*(w/2+.616)
          m.box(sign*(w/2+1.113),-.234,0,.103,.101,d+1.714,lip)
          // Short brackets are visible under the eaves of the blank ends.
          const n=Math.round(d/2.464)
          line(n,d-1.272,z=>m.box(end,-.414,z,1.273,.283,.166,0xb6aa96))
          m.box(0,-.267,sign*(d/2+.852),w+2.311,.139,.117,lip)
          m.box(0,.544,sign*(d/2+.69),w+1.466,.103,.138,iron)
        }
        // Service rails and grouped vents west of centre.
        const n=Math.floor((w-34)/2.38)
        for(let i=0;i<n;i++){
          const x=12.43-w/2+1.443*i
          for(const s of sides){
            m.box(x,.539,2.89*s-2.14,.468,.392,.47,lip)
            m.box(x,.92,2.89*s-2.14,.552,.093,.554,trim)
          }
        }
        m.box(13.02-w/2,.541,1.416,4.987,.726,1.39,0xbcb4a2,Skin.metal)
        m.wall(13.02-w/2,.73,2.123,4.421,.478,0x766b60,Skin.louver)
        m.slab(0,.555,-3.892,w-2.123,.305,0xbab0a4)
      })
    }else if(b.id==='103948544'){
      // No. 7 has lower-looking dark end bays, framing two fields of vents.
      for(const s of sides){
        m.slab(s*(w/2-4.21),.093,-4.063,7.734,4.796,0x7d8179,Skin.membrane)
        m.detail(()=>{
          for(let i=0;i<5;i++)for(const z of [-5.437,-3.524,3.193,5.167]){
            const x=s*(12.301+2.251*i)
            m.box(x,.074,z,.311,.524,.314,lip)
            m.box(x,.589,z,.429,.121,.432,0xb9b6ae)
          }
        })
      }
    }else if(b.id==='103948531'){
      m.box(-2.737,.078,-.341,22.729,.539,.18,lip)
    }
  })
}

function clear(b:Block,e:Edge,x:number,r:number,y:number){
  if(y<highestGround(b,e,x,r)+.13)return false
  return !b.doors.some(d=>d.wall===e&&d.sill+3.46>y&&Math.abs(d.center-x)<r+d.width/2+.21)
}

function pane(m:Model,x:number,y:number,w:number,h:number,light:boolean,bars:boolean){
  m.wall(x,y,.026,w,h,light?0x405767:glass,Skin.glass,2,1)
  m.detail(()=>{
    const c=light?trim:0x424848,t=light?.091:.053
    const z=light?.116:.053
    for(const s of sides){
      m.wall(x+s*(w+t)*.5,y,z,w>1?t:.051,h,c)
      m.wall(x,s===1?y+h:y-t,z,w+2*t,t,c)
      // Inside cheeks and sill shade the glass in oblique views.
      if(light){
        const u=x+s*w/2
        m.quad([u,y,z],[u,y,0],[u,y+h,0],[u,y+h,z],lip)
      }
    }
    m.wall(x,y+h*.713,.042,w,.059,0x333c41)
    if(light)m.wall(x,y,.049,.035,h,0x393d3f)
    if(light)m.slab(x,y,.072,w,.109,0xb9b5ae)
    if(!bars)return
    line(14,w-.109,u=>m.wall(x+u,y,.084,.024,h,iron))
    for(const v of [.014,.317,.623,.978])m.wall(x,y+v*h,.089,w,.024,iron)
  })
}

// The fifth dorm's opening takes the middle loggia plus an adjacent
// room on either side. Cut the stone and the horizontal string course
// together so neither crosses the vestibule at an oblique angle.
const opening=3.472
function solid(x:number,w:number,door:number|undefined,build:(u:number,span:number)=>void){
  const l=x-w/2,r=x+w/2
  if(door===undefined||r<=door-opening||l>=door+opening)return build(x,w)
  if(l<door-opening)build((l+door-opening)/2,door-opening-l)
  if(r>door+opening)build((r+door+opening)/2,r-door-opening)
}

function base(m:Model,b:Block,x:number,w:number,side=false,door?:number){
  const level=b.y+b.pitch+1.014
  const color=side?0xddd9ca:porcelain
  solid(x,w,door,(u,a)=>m.wall(u,b.y,0,a,level-b.y,stone,Skin.ashlar,a*3.34,(level-b.y)*4.581,.84))
  if(door!==undefined){
    const l=Math.max(x-w/2,door-opening),r=Math.min(x+w/2,door+opening)
    const top=b.y+2.755
    if(r>l)m.wall((l+r)/2,top,0,r-l,level-top,stone,Skin.ashlar,(r-l)*3.34,(level-top)*4.581)
  }
  m.wall(x,level,0,w,b.h-level,color,Skin.smallSlip,w,b.h-level,.877)
  if(side)return
  for(const y of [b.y+.711,level,b.h-b.pitch+.892]){
    const low=y<=level
    solid(x,w,y<level?door:undefined,(u,a)=>{
      m.box(u,y-.138,.101,a,.142,.243,low?0x7d786f:lip)
      m.detail(()=>{
        m.box(u,y-.274,.037,a,.136,.131,low?0xaca89d:0xd4cfc2)
        m.box(u,y+.004,.073,a,.039,.192,low?0xb2ad9f:trim)
      })
    })
  }
}

/** A real recess behind the balcony rail. A shared pier separates the
 * two doors. The sill of each adjacent room is above the balcony floor. */
function loggia(m:Model,b:Block,e:Edge,x:number,w:number,overDoor:boolean){
  const low=b.y+(overDoor?b.pitch:0),back=-1.095,top=b.h-.172
  m.wall(x,low,back,w,top-low,0x716a62,Skin.smallSlip,w,top-low,.744)
  m.box(x,low,-.832,.334,top-low,.553,0x938779,Skin.smallSlip)
  for(const s of sides){
    const u=x-s*w*.5,r=s>0?0:back,t=s>0?back:0
    m.quad([u,low,r],[u,low,t],[u,top,t],[u,top,r],0xa0998b,Skin.smallSlip,-back,top-low,.792)
  }
  for(let j=overDoor?1:0;j<b.floors;j++){
    const y=b.y+j*b.pitch
    const open=clear(b,e,x,w*.46,y+.17)&&b.relief.meshHeight(...e.frame.world(x,back))<y+.052
    if(!open){
      m.wall(x,y,0,w,Math.min(b.pitch,top-y),!j?stone:porcelain,!j?Skin.ashlar:Skin.smallSlip,!j?w*3.34:w,!j?b.pitch*4.581:b.pitch)
      continue
    }
    m.box(x,y-.123,-.462,w,.174,1.328,lip)
    m.wall(x,y+.102,back+.029,w-.171,2.361,0x344554,Skin.glass,2,1)
    if(overDoor)m.box(x,y,-.256,.582,b.pitch,.357,0x99948b,Skin.smallSlip)
    m.box(x,y+.973,.151,w,.064,.079,rail)
    m.detail(()=>{
      m.wall(x,y+.176,.154,w,.067,rail)
      m.wall(x,y+.834,.154,w,.033,rail)
      line(14,w-.093,u=>m.wall(x+u,y+.052,.139,.029,.932,rail))
      for(const s of sides)m.wall(x+s*w*.269,y+2.058,back+.05,w*.409,.062,trim)
      for(const sign of sides){
        // Five has pairs of low units behind the balustrade. On Two a
        // narrow downpipe and door lights remain visible between piers.
        if(b.id==='103948546'){
          const u=x+sign*w*.269
          m.box(u,y+.077,-.215,.775,.575,.374,0x99978a,Skin.render)
          m.wall(u,y+.094,-.018,.746,.534,0xb9b5ab,Skin.compressor,1,1)
        }else if(sign===1){
          m.box(x+w*.429,y+.046,-.233,.061,b.pitch,.091,0xaca497)
          m.wall(x,y+2.48,back+.041,w-.223,.317,0x3f4e54,Skin.glass,2,1)
        }
      }
    })
  }
}

function paired(m:Model,b:Block,e:Edge){
  const {width:w,frame:f}=e
  if(Math.abs(f.c)<.72){
    base(m,b,0,w,true)
    if(b.id==='103948546'){
      const x=f.s>0?1.327:-1.327
      for(let j=0;j<b.floors;j++)for(const s of sides){
        const u=x+1.283*s,y=b.y+j*b.pitch+1.343
        if(!clear(b,e,u,.871,y))continue
        pane(m,u,y,1.485,1.682,false,j===0)
        if(s>0)m.detail(()=>{
          m.box(u+1.212,y,.227,.732,.581,.417,lip)
          m.wall(u+1.212,y+.029,.445,.699,.526,0xb6b3aa,Skin.compressor,1,1)
        })
      }
      m.box(x-.032,b.y,.073,.081,b.h-b.y+.034,.114,0xb6afa4)
      m.box(x+1.932,b.y,.077,.087,b.h-b.y+.039,.142,0x9c927f)
      return
    }
    for(const s of sides)m.box(s*.977,b.y-.812,.059,.096,b.h-b.y+.748,.129,0x948570)
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch+1.272
      if(clear(b,e,0,.879,y))pane(m,0,y,1.679,1.663,false,j===0)
    }
    return
  }
  const n=Math.round(w/7.505),step=w/n
  const rear=f.c<0,heads=stairs(b)
  const door=b.id==='103948546'?b.doors.find(d=>d.wall===e)?.center:undefined
  let left=-w*.5
  const room=(x:number)=>{
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch+(j?1.205:1.268)
      if(!j&&door!==undefined&&Math.abs(x-door)<opening+.902)continue
      if(clear(b,e,x,.891,y))pane(m,x,y,1.524,1.583,true,j===0)
    }
    m.detail(()=>m.wall(x,b.h-b.pitch+.421,.017,1.899,b.pitch-.661,0xd3cec2,Skin.smallSlip))
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w*.5,a=step*.148
    const stair=rear&&heads.some(u=>Math.abs(u-x)<step*.5)
    if(stair){
      room(x)
      continue
    }
    base(m,b,(left+x-a)/2,x-a-left,false,door)
    loggia(m,b,e,x,a*2,door!==undefined&&Math.abs(x-door)<a)
    for(const s of sides){
      room(x+s*step*.335)
      m.detail(()=>m.box(x+s*(a+.074),b.y+b.pitch+.813,.049,.142,b.h-b.y-b.pitch-.914,.121,0xd2cdbf))
    }
    left=x+a
  }
  base(m,b,(left+w*.5)/2,w*.5-left,false,door)
  m.wall(0,b.h-.172,.013,w,.172,lip)
}

// Angle irons beneath the windows are separate from the shorter
// condenser shelves in the gaps. Keep the outer frame open.
function airFrame(m:Model,x:number,y:number){
  m.box(x,y,.642,2.087,.035,.039,iron)
  for(const sign of sides){
    const u=x+sign*.888
    m.box(u,y,.318,.034,.037,.665,iron)
    m.quad([u-.019,y-.441,.017],[u+.019,y-.441,.017],[u+.019,y,.613],[u-.019,y,.613],iron)
  }
}

function compressor(m:Model,x:number,y:number){
  m.box(x,y,.224,.708,.552,.352,0xbdbdb3,Skin.render,.847)
  m.wall(x,y+.024,.412,.685,.508,0xd4d3c7,Skin.compressor,1,1)
  m.box(x,y-.051,.224,.759,.052,.453,iron)
  for(const s of sides){
    const r=x+s*.262
    m.quad([r-.019,y-.305,.019],[r+.019,y-.305,.019],[r+.019,y-.042,.406],[r-.019,y-.042,.406],iron)
  }
}

/** The two maintenance series show surface-mounted paired condensers
 * on Nos. 6 and 7. No. 8 follows the same window detail. No. 9, a
 * separate older building, has balconies on the south side. */
function older(m:Model,b:Block,e:Edge,balcony:boolean){
  const {width:w,frame:f}=e
  const {y,h,floors,pitch}=b
  const end=Math.abs(f.c)<.6,six=b.id==='103948548',seven=b.id==='103948544'
  const corner=six&&f.c>.94&&w<8.8
  const first=seven?.959:.895
  if(seven){
    m.wall(0,y,0,w,first-.063,0xaba69b,Skin.ashlar,w*2.32,(first-.063)*3.18,.956)
    m.box(0,y+first-.101,.042,w,.067,.134,0xbab6aa)
  }
  const bottom=seven?y+first-.063:y
  m.wall(0,bottom,0,w,h-bottom+.51,cream,Skin.render,w,h-bottom+.51,.856)
  m.box(0,h-.148,.193,w+.441,.562,.483,0xdbd7c9)
  m.detail(()=>{
    m.box(0,h+.381,.18,w+.537,.117,.552,trim)
    for(let j=1;j<floors;j++){
      m.wall(0,y+j*pitch,.017,w,.029,0x87857d)
      if(six&&end)m.wall(0,y+j*pitch-.838,.017,w,.022,0x938f86)
    }
    if(six||seven)for(const s of sides)m.box(s*(w/2-.122),y,.044,.068,h-y,.107,0xbdb8a6)

  })
  if(w<4.45)return
  const n=end?1:Math.max(2,Math.round(w/3.555)),p=w/n
  const railFace=balcony&&f.c>.85
  line(n,w-p,(u0,i)=>{
    const x=six&&end&&f.s>.86?1.846:corner?u0-Math.sign(u0)*.213:u0
    const wing=(six||seven)&&f.c>.94
    for(let j=0;j<floors;j++){
      const v=y+j*pitch
      if(!clear(b,e,x,.986,v+(railFace?.069:.739)))continue
      if(railFace){
        m.wall(x,v+.062,.03,p*.717,2.497,glass,Skin.glass,3,1)
        m.box(x,v-.136,.381,p,.178,.862,lip)
        m.wall(x,v+.04,.81,p,.767,0xacafa7,Skin.panel)
        m.box(x,v+.901,.81,p,.078,.087,rail)
        m.detail(()=>{
          for(const s of sides)m.wall(x+s*p*.44,v+.784,.814,.058,.146,rail)
        })
      }else{
        const foot=v+first,width=end?six?1.315:1.468:1.723
        const barred=!end&&(seven?j===0||j===1&&Math.abs(x)<8.3:j<2)
        pane(m,x,foot,width,six?1.997:1.857,false,barred)
        if(wing)m.detail(()=>{
          if(j>0&&!corner)airFrame(m,x,foot-.152)
          if(six&&corner){
            for(const sign of sides)m.wall(x+sign*.997,v,.053,.12,pitch,0xe8e5da)
            if(j===1)m.box(x,foot-.226,.043,2.112,.179,.141,0xf2ecde)
          }
        })
      }
    }
    if(corner&&i===0){
      m.detail(()=>{
        const a=x-1.323
        m.box(a,y,.076,.066,h-y,.114,0xafa994)
        for(let j=0;j<floors;j++){
          const v=y+j*pitch+1.161
          if(clear(b,e,a,.434,v-.349))compressor(m,a,v)
        }
      })
    }
    if(end||railFace||corner||i%2!==0||i===n-1)return
    const u=x+p*.5
    m.detail(()=>{
      m.box(u,y,.08,.073,h-y,.125,0xbcb9a9)
      for(let j=0;j<floors;j++){
        const v=y+(j+.468)*pitch
        if(!clear(b,e,u,.882,v-.395))continue
        for(const s of sides)compressor(m,u+s*.492,v)
      }
    })
  })
}

export function guiWall(m:Model,b:Block,e:Edge){
  const {low,y}=b
  const {modern,balcony}=guiyuan(b.info.name!)
  const entry=b.id==='103948546'?b.doors.find(d=>d.wall===e):undefined
  // Carry the foundation under the recessed vestibule. Only remove
  // the courses above the terrazzo threshold, never the footing.
  const bottom=low-1.47,level=entry?Math.min(y,entry.sill+.154):y
  m.wall(0,bottom,0,e.width,level-bottom,modern?stone:0xaba69b,Skin.ashlar,
    e.width*(modern?3.34:2.32),(level-bottom)*(modern?4.581:3.18),.756)
  if(entry&&level<y)solid(0,e.width,entry.center,(u,a)=>
    m.wall(u,level,0,a,y-level,stone,Skin.ashlar,a*3.34,(y-level)*4.581))
  if(modern)paired(m,b,e)
  else older(m,b,e,balcony)
}

/** 桂园五舍，a projecting two-course fascia. The pink number plate
 * occupies one central panel. The darker ashlar stops at the canopy. */
export function guiFiveEntry(m:Model){
  // The deep shadow in the 2025 view is an open recess. The glazing
  // belongs on the doors inside, well behind the two stone jambs.
  m.box(0,-.916,-1.103,2*opening+.097,1.075,4.767,0xa79d8b,Skin.granite)
  m.slab(0,.165,-1.693,2*opening,3.403,0x746855,Skin.terrazzo)
  m.slab(0,.169,-2.574,2*opening,1.631,0x4a4237,Skin.terrazzo)
  m.wall(0,.12,-3.406,opening*2,2.946,0x312d28,Skin.render)
  m.box(0,2.964,-1.841,opening*2,.443,3.784,0x7f7769,Skin.render)
  for(const s of sides){
    m.box(s*(opening+.134),-.184,-1.659,.269,3.229,3.448,0x8d8273,Skin.ashlar,.616)
    m.wall(s*(opening+.074),.14,.082,.163,2.863,0xb7aa93)
    m.box(s*2.062,.142,-2.198,2.807,2.839,.133,0x383631,Skin.panel)
    m.wall(s*1.94,.335,-2.121,2.401,2.289,0x293235,Skin.glass,3,1)
    m.detail(()=>{
      // Paired frames, partially opened, at the shaded inner threshold.
      m.at(s*.709,.17,-2.108,s*1.172,()=>{
        m.box(-s*.439,.015,0,.901,2.526,.072,0x827b6c,Skin.metal)
        m.wall(-s*.439,.122,.046,.75,2.336,0x263433,Skin.glass,1,3)
        m.wall(-s*.439,1.257,.063,.841,.074,0xb4af9f)
        m.box(-s*.806,1.011,.096,.032,.492,.041,0xafa48b)
      })
      for(const y of [.632,1.167,2.241])m.wall(s*1.894,y,-2.093,2.778,.047,0x827c6e)
      m.wall(s*3.334,.189,-.612,.057,2.712,0xbeb5a2)
    })
  }
  m.box(0,2.965,.834,7.924,.375,1.798,0xc6bbaa,Skin.render)
  m.box(0,3.324,.67,7.642,1.311,1.442,0xe1d4bd,Skin.panel)
  m.box(0,4.582,.742,8.045,.204,1.626,0xc9c1b2,Skin.render)
  m.box(0,4.765,.738,8.071,.063,1.673,0x716d62)
  m.box(0,4.046,1.412,7.675,.076,.093,0x908a7d)
  m.box(0,3.553,1.412,7.683,.041,.067,0xc9c2b2)
  m.label(0,3.892,1.514,.708,.522,'桂园五舍','#bb4d75','transparent',undefined,c=>{
    c.scale(c.canvas.width/152,c.canvas.height/104)
    c.fillStyle='#ebe4e5'
    c.strokeStyle='#966180'
    c.lineWidth=4
    c.beginPath()
    c.ellipse(76,52,73,49,0,0,Math.PI*2)
    c.fill()
    c.stroke()
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#b03f66'
    c.font='bold 23px sans-serif'
    c.fillText('桂园',34,52)
    c.fillText('舍',125,52)
    c.font='bold 70px sans-serif'
    c.fillText('5',86,54)
  })
  m.detail(()=>{
    line(20,7.113,x=>m.wall(x,3.638,1.422,.032,.431,0x67665f))
    line(10,6.727,x=>m.wall(x,4.113,1.423,.023,.456,0x8b877e))
    // The open steel shelf on the right is tucked into the reveal.
    for(const x of [2.282,3.194])for(const z of [-.732,-.147])
      m.box(x,.17,z,.048,2.326,.044,0x9c9c93)
    for(let i=0;i<5;i++){
      const y=.283+.461*i
      m.box(2.739,y,-.439,.978,.041,.694,0x7f8686,Skin.metal)
      if(i!==3)m.box(i%2?2.883:2.554,y+.041,-.478,i%2?.458:.372,.229,.389,0x886f52,Skin.render)
    }
    // A notice panel standing against the opposite return.
    m.at(-2.868,.174,-.834,-.347,()=>{
      m.box(0,0,0,.921,1.783,.104,0x746c58)
      m.wall(0,.306,.059,.85,1.451,0xd0c5ad,Skin.panel)
      m.wall(0,1.494,.071,.834,.213,0x6d837b)
      for(const s of sides)m.wall(s*.196,.685,.067,.359,.627,0xe7e0ce)
    })
    m.column(-6.672,-.546,1.863,.079,4.437,iron,8,.046,Skin.metal)
    m.beam([-6.672,3.89,1.863],[-7.424,4.528,1.863],.054,iron,6)
    m.box(-7.592,4.461,1.863,.691,.113,.248,rail)
  })
}

/** The white canopy on Seven extends past the door on both sides.
 * Its underside and the dark inner frame show separately from below. */
export function guiSevenEntry(m:Model){
  m.box(0,-.602,.604,4.286,.776,1.322,0x8c877b,Skin.terrazzo)
  m.box(0,.152,.141,3.961,3.163,.315,0x413e36,Skin.render)
  m.wall(0,.212,.313,3.466,2.981,0x25363b,Skin.glass,4,1)
  m.box(0,3.271,.816,5.294,.427,1.728,0xddd9c9,Skin.render)
  m.box(0,3.693,.832,5.355,.084,1.762,0xbfbbae)
  m.label(0,2.882,.369,1.164,.306,'桂园七舍','#fffbea','#475d56')
  m.detail(()=>{
    m.wall(0,2.588,.345,3.494,.081,0x514e42)
    for(const s of sides){
      m.box(s*1.905,-.375,.211,.185,3.668,.454,0xc5c4b7,Skin.render)
      m.box(s*.121,1.075,.384,.041,.526,.066,0xa6a99d)
      m.wall(s*1.326,.352,.357,.73,.447,0x454f4d)
    }
  })
}

/** The fence follows the grade between the east wall of Five and the
 * curved approach to Guiyuan Road. Keep both ends off the crossings. */
function eastVerge(m:Model,b:Block){
  const point=(x:number,z:number,h:number):[number,number,number]=>[x,b.relief.meshHeight(x,z)+h,z]
  const corner=[-393.759,10.717]
  const posts=[[-393.915,-.668],[-393.877,1.241],[-393.861,3.16],[-393.829,5.079],[-393.796,6.972],
    [-393.784,8.85],corner,[-393.886,12.405],[-394.661,13.504],[-396.304,13.853],[-397.981,13.789],
    [-399.791,13.729],[-401.555,13.655]]
  m.detail(()=>{
    posts.forEach(([x,z],i)=>{
      const [u,y,v]=point(x,z,-.117)
      m.column(u,y,v,.042,1.295,0x939793,6,.041,Skin.metal)
      if(!i)return
      const [a,c]=posts[i-1]
      for(const h of [.188,.479,.782,1.131])
        m.beam(point(x,z,h),point(a,c,h),h>1?.041:.021,0x92958d,5)
    })
  })
}
