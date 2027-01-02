import { line } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { boguan, boguanDecks, porch, sill, landing, steps, tread, rise, pier, columnDepth, half } from './boguanPlan.ts'
import { highestGround } from './hillsideWalls.ts'
import { pave } from './pavement.ts'
import type { Block } from './contextPlan.ts'

const ash=0xded5c5,trim=0xeee6da,stone=0xbeb4a2,glass=0x465563,brick=0xcdc4b7
type Edge=Block['edges'][number]

function upright(m:Model,x:number,y:number,h:number,w:number,bar:number){
  m.wall(x,y,.031,w,h,glass,Skin.glass,1,1)
  m.detail(()=>{
    for(const s of [-1,1])m.box(x+s*w*.5,y,.141,.044,h,.268,0x999999,Skin.metal)
    m.wall(x,y+bar,.048,w,.092,0xb3aba1)
    m.box(x,y-.075,.172,w+.053,.074,.338,trim)
  })
}

function westWall(m:Model,{y,h}:Block,w:number){
  const first=-25.27,pitch=5.413,gap=1.04,width=.553
  const start=y+4.766,end=h-.969,stride=(end-start)/4
  m.wall(0,y,0,w,h-y,ash,Skin.panel)
  m.box(0,y-1.678,.146,w,5.919,.33,0xc4bcb0,Skin.ashlar,.82,true)
  // Four floors behind eight pairs of full-height reveals. The returns
  // project beyond the sills. Don't split these fins at the floor lines.
  let prev=-w/2
  const pier=(l:number,r:number)=>m.box((l+r)/2,start,.135,r-l,end-start,.284,ash,Skin.panel,.863,true)
  for(let i=0;i<8;i++){
    const center=first+i*pitch
    for(const s of [-1,1]){
      const x=center+s*gap/2
      pier(prev,x-width/2)
      for(let j=0;j<4;j++){
        const floor=start+j*stride
        m.box(x,floor,.116,width,.31,.24,brick,Skin.panel,.781,true)
        upright(m,x,floor+.31,stride-.39,width,1.837)
        m.wall(x,floor+stride-.087,.036,width,.091,0x767974,Skin.metal)
      }
      prev=x+width/2
    }
    for(const s of [-1,1])m.box(center+s*.861,start-.186,.335,.091,end-start+.314,.197,trim,Skin.panel)
    if(i<7)m.wall(center,y+1.72,.321,2.334,1.101,glass,Skin.glass,2,1)
    if(i<7)m.detail(()=>{
      const x=center+pitch/2
      m.wall(x,start,.284,.048,end-start,0xaeaa9f)
      m.wall(x+.039,start,.287,.029,end-start,trim)
    })
  }
  // Looking down from 当代楼, the grille is nine continuous pale ribs
  // across eight lights. The whole bay stands proud of the paired slots.
  const c=21.809,d=.918,left=c-d*4,right=c+4*d
  const base=y+4.524,top=end-.291
  pier(prev,left-.158)
  pier(right+.158,w/2)
  for(const s of [-1,1]){
    m.box(c+s*(d*4+.492),base-.146,.207,.973,top-base+.784,.446,ash,Skin.panel)
    m.box(c+s*(d*4+.977),base-.146,.225,.078,top-base+.784,.513,trim)
  }
  for(let j=0;j<4;j++){
    const dh=(top-base)/4,floor=base+dh*j
    m.box(c,floor,.198,8*d,.747,.421,0xaea99e,Skin.panel)
    m.box(c,floor+.705,.429,8*d,.084,.115,stone,Skin.metal)
    line(8,d*7,u=>{
      const x=c+u
      m.wall(x,floor+.741,.286,d,dh-.723,0x374b60,Skin.glass,1,1)
      m.detail(()=>{
        m.box(x,floor+2.617,.388,d-.096,.069,.217,0xadb1af,Skin.metal)
        m.wall(x,floor+dh-.113,.322,d,.108,0x8b9294)
      })
    })
  }
  line(9,d*8,u=>{
    m.box(c+u,base-.213,.443,.131,top-base+.511,.403,trim,Skin.panel,.77)
    m.detail(()=>m.wall(c+u,base-.051,.652,.078,top-base+.115,0xf4f1e9))
  })
  m.box(c,top,.252,8*d+.364,.393,.548,brick,Skin.panel)
  m.box(c,top+.343,.344,8*d+.549,.103,.792,trim)
  m.box(0,end,.137,w,h-end+.384,.357,trim,Skin.panel)
  m.box(0,start-.351,.152,w,.49,.358,brick,Skin.panel)
  m.box(0,start-.479,.162,w,.216,.519,trim)
  m.box(0,h+.311,.042,w,.173,.502,stone)
  // The exposed roof strip has pale brackets set across a dark recess.
  const edge=15.628,len=edge+w/2,x=(edge-w/2)/2
  m.wall(x,h+.474,.079,len,1.732,0x66665f,Skin.screen,len*.826,1)
  line(17,len-.421,u=>m.box(x+u,h+.463,.202,.129,1.756,.437,trim,Skin.panel,.8))
  m.box(x,h+1.931,.094,len,.355,.545,0x385853,Skin.metal)
  m.detail(()=>{
    for(const yy of [.694,1.466,1.947])m.box(x,h+yy,.16,len,.073,.129,0x8e9491,Skin.metal)
    // The view over the life sciences roof shows pale panels closing
    // two bays in the otherwise open dark strip. Their backs are hidden.
    const spacing=(len-.421)/16
    for(const j of [4,14]){
      const u=x+spacing*(j-7.5)
      m.box(u,h+.504,.218,spacing-.182,1.332,.165,0xe3e1d3,Skin.panel)
      m.box(u,h+.508,.31,.042,1.318,.027,0xb9b9af,Skin.metal)
      m.box(u,h+1.808,.269,spacing-.139,.099,.29,trim,Skin.metal)
    }
  })
}

// The upper floors seen from the east are rows of closely spaced
// lights and pale mullions. They turn the corner inside the court.
function courtWall(m:Model,b:Block,e:Edge){
  const {y,h,pitch:p}=b,w=e.width
  const n=Math.round((w-.778)/3.382)
  const d=(w-.778)/n
  m.wall(0,y,0,w,h-y,0xc2bdae,Skin.smallSlip)
  for(let j=0;j<5;j++){
    const floor=y+j*p
    line(n,w-d-.778,x=>{
      const a=Math.max(floor+.997,highestGround(b,e,x,d*.495)+.35),dy=floor+p-.432-a
      if(dy<.544)return
      m.wall(x,a,.032,d-.123,dy,0x60767e,Skin.glass,4,2)
      m.box(x,a-.093,.096,d-.043,.111,.238,trim)
      m.detail(()=>{
        line(5,d-.097,u=>m.box(x+u,a,.084,.065,dy,.132,0xb7c4bf))
        m.box(x,a+dy*.673,.071,d-.079,.048,.073,0xc8c3b8)
      })
    })
    if(j>0)m.box(0,floor-.204,.122,w,.168,.288,trim)
  }
  m.box(0,h-.214,.15,w,.241,.397,0xd5cdbd,Skin.panel)
}

/** Eleven axes are visible on the outside of the south wing in both
 * oblique aerial photographs. A pale sill band crosses the piers. */
function southWall(m:Model,b:Block,e:Edge){
  const {y,h,pitch:p}=b,w=e.width
  const spacing=4.467,first=-w/2+3.395,half=1.453
  m.wall(0,y,0,w,h-y,ash,Skin.panel)
  let edge=-w/2
  for(let i=0;i<11;i++){
    const x=first+i*spacing
    const l=x-half,r=x+half
    m.box((l+edge)/2,y,.127,l-edge,h-y,.282,ash,Skin.panel,.829,true)
    const floor=highestGround(b,e,x,half+.02)
    for(let j=0;j<5;j++){
      const base=y+p*j
      const sill=Math.max(base+.981,floor+.264)
      const dh=base+p-.483-sill
      if(dh<.612){
        m.box(x,base,.13,2*half,p,.274,ash,Skin.panel,.831,true)
        continue
      }
      m.box(x,base,.116,2*half,sill-base,.252,brick,Skin.panel,.832,true)
      m.box(x,sill+dh,.124,2*half,.483,.258,brick,Skin.panel)
      m.wall(x,sill,.046,2*half,dh,glass,Skin.glass,3,1)
      m.box(x,sill-.092,.155,2*half+.139,.103,.362,trim)
      m.detail(()=>{
        for(const s of [-1,1]){
          m.box(x+s*.493,sill,.097,.069,dh,.144,trim)
          m.box(x+s*(half-.037),sill,.13,.078,dh,.235,0xb0b2ad,Skin.metal)
        }
        m.box(x,sill+dh*.714,.086,half*2,.069,.116,0xbdbdb7,Skin.metal)
      })
    }
    for(const s of [-1,1])m.box(x+s*(half+.126),y,.295,.187,h-y,.29,trim,Skin.panel,.84,true)
    edge=r
  }
  m.box((edge+w/2)/2,y,.127,w/2-edge,h-y,.282,ash,Skin.panel,.829,true)
  for(let j=1;j<=5;j++){
    m.box(0,y+j*p-.338,.178,w,.197,.41,trim,Skin.panel)
    m.box(0,y+j*p-.149,.263,w,.096,.548,0xc1b9ac)
  }
  m.box(0,h+.281,.117,w,.179,.474,stone)
}

// The east return is lit between the trees. Its long lower section
// shares a wall with a separate low shed in the court.
function serviceWall(m:Model,b:Block,e:Edge){
  const {y,h,pitch:p}=b,{at,height}=boguanDecks(b)
  const w=e.width,split=e===b.edges[3]?at:-w/2
  const span=w/2-split,c=(w/2+split)/2
  m.wall(c,y,0,span,height+.51-y,brick,Skin.panel)
  m.box(c,height-.208,.062,span,.217,.242,trim,Skin.ashlar)
  if(e!==b.edges[5]){
    const n=Math.round(span/4.372)
    line(n,span*(1-1/n),u=>{
      m.wall(c+u,height-2.475,.032,2.239,1.711,0x61717a,Skin.glass,3,1)
      m.box(c+u,height-2.584,.103,2.387,.134,.321,trim)
      m.detail(()=>{
        for(const s of [-1,1])m.box(c+u+s*.374,height-2.475,.071,.076,1.711,.12,trim)
      })
    })
  }
  if(e===b.edges[3]){
    const u=(at-w/2)/2,d=at+w/2
    m.wall(u,y,0,d,h+.51-y,ash,Skin.panel)
    for(let j=1;j<5;j++){
      const v=y+p*j
      m.box(u,v-.237,.12,d,.14,.267,trim,Skin.panel)
      line(4,12.618,x=>{
        m.wall(x+u,v+.956,.04,2.475,2.472,glass,Skin.glass,3,1)
        m.box(x+u,v+.823,.122,2.569,.147,.278,trim)
      })
    }
    m.box(u,h+.257,.052,d,.173,.217,stone)
  }
}

function equipmentDeck(m:Model,b:Block){
  const {height,corner}=boguanDecks(b)
  const [a,t]=b.pts[3],dx=corner[0]-a,dz=corner[1]-t
  const w=Math.hypot(dx,dz)
  // Close the high part of the north face where the parapets meet.
  m.at(a,0,t,Math.atan2(dz,-dx),()=>{
    m.wall(-w/2,height,0,w,b.h+.51-height,ash,Skin.panel)
    for(let j=2;j<=4;j++){
      const y=b.y+j*b.pitch
      line(3,w*.627,u=>{
        m.wall(u-w/2,y+1.032,.064,2.896,2.221,glass,Skin.glass,4,1)
        m.box(u-w/2,y+.913,.085,3.084,.124,.248,trim)
      })
    }
  })
  m.at(b.frame.x,height,b.frame.z,b.frame.yaw,()=>{
    // Small pale fan tops resolve as five along the north strip, four
    // along the next. Shapes below their rims are inferred.
    for(const [n,c,v] of [[5,23.81,-15.296],[4,24.964,-8.661]]){
      m.box(c,.053,v,n*1.623,.188,2.174,0x6e706c,Skin.membrane)
      line(n,(n-1)*1.626,u=>{
        const x=u+c
        m.box(x,.212,v,1.324,.991,1.613,0xb9b7ae,Skin.louver)
        m.column(x,1.197,v,.572,.126,0xe4e2d8,12)
        m.column(x,1.32,v,.422,.037,0x686f6c,12)
        m.detail(()=>{
          for(let i=-3;i<=3;i++){
            const d=i*.104,r=Math.sqrt(.407**2-d*d)
            m.box(x,1.358,v+d,2*r,.031,.037,0xdedfd6,Skin.metal)
          }
        })
      })
    }
    m.box(19.083,.071,-12.318,.985,.589,8.134,0xbfbdb6,Skin.panel)
    m.box(26.897,.061,-2.721,.946,.535,1.22,0xe1e1d8,Skin.louver)
    m.beam([26.894,.414,-2.72],[21.303,.354,10.021],.151,0xaba99e,9)
  })
}

export function boguanWall(m:Model,b:Block,e:Edge){
  const w=e.width,{low,h,y}=b
  m.wall(0,low-1.45,0,w,y-low+1.451,stone,Skin.ashlar,w,y-low+1.45,.79)
  if(e===b.entries[0].wall)westWall(m,b,w)
  else if([6,7].includes(b.edges.indexOf(e)))courtWall(m,b,e)
  else if(e===b.edges[2])southWall(m,b,e)
  else if([3,4,5].includes(b.edges.indexOf(e)))return serviceWall(m,b,e)
  else m.wall(0,y,0,w,h-y,brick,Skin.panel)
  m.wall(0,h,0,w,.51,ash,Skin.render)
}

/** Short piers below the canopy align with the two visible supports.
 * Wrap the entry steps around the corner until they meet the rising road. */
export function boguanEntry(m:Model,b:Block){
  m.at(boguan.x,sill,boguan.z,boguan.yaw,()=>{
    const canopy=14.036,depth=5.532
    for(const x of [b.entries[0].center,porch+.338,porch+4.676]){
      m.wall(x,-.063,.342,2.955,3.423,0x8b8e88,Skin.metal)
      m.wall(x,.122,.37,2.774,3.164,0x3c5454,Skin.glass,4,1)
      m.wall(x,2.44,.383,2.907,.101,0xb8b4aa)
      m.wall(x,.132,.403,.059,2.343,0xcfcfc3)
      m.detail(()=>{
        for(const s of [-1,1]){
          m.wall(x+s*.704,.097,.393,.054,2.293,0xadb1a1)
          m.box(x+s*.177,.773,.441,.037,.788,.072,0xb5ae95,Skin.metal)
        }
      })
    }
    // The pale outer fascia wraps around a much darker roof surface.
    m.box(porch,3.424,depth/2,canopy,.539,depth,stone,Skin.panel)
    m.platform(porch,3.947,depth/2,canopy+.118,.109,depth+.12,trim,Skin.panel,0x4d4e50,Skin.membrane)
    m.box(porch,3.894,depth-.197,canopy+.166,.264,.556,0xe1d8c9,Skin.ashlar)
    m.detail(()=>{
      line(9,11.755,u=>{
        m.box(porch+u,3.416,depth-.16,.07,.507,.372,0xb0a896)
        m.box(porch+u,3.413,depth/2,.089,.174,depth-.227,trim,Skin.metal)
      })
      m.box(porch,3.886,depth+.04,canopy+.194,.056,.095,0x9f998e,Skin.metal)
      m.box(porch,4.051,3.087,canopy,.038,.114,0x777979,Skin.metal)
      line(6,10.737,u=>m.box(porch+u,4.05,2.698,.066,.037,4.561,0x72736e,Skin.metal))
    })
    for(const s of [-1,1]){
      const x=porch+s*pier
      m.box(x,-.124,columnDepth,.462,3.637,.613,trim,Skin.panel)
      m.box(x,-.061,columnDepth,.603,.497,.758,0x84776c,Skin.granite)
      m.box(x,3.311,columnDepth,.593,.134,.796,stone,Skin.ashlar)
    }
  })
}

export function boguanCourt(m:Model,b:Block){
  m.at(boguan.x,sill,boguan.z,boguan.yaw,()=>{
    for(let k=0;k<=steps;k++){
      const d=landing+k*tread
      m.platform(porch,-k*rise-(k===steps?.695:rise+.018),d/2,2*(half+k*tread),
        k===steps?.695:rise+.018,d,stone,Skin.granite,0xcebea9,Skin.paving,.872)
    }
  })
  const p=(i:number,j:number)=>boguan.world(porch+i,j)
  pave(m,b.relief,[p(-39.524,.01),p(-39.524,8.764),p(-10.344,8.764),p(-10.344,.01)],.051,0xafa495,Skin.paving)
  pave(m,b.relief,[p(-10.37,.002),p(-10.37,9.156),p(8.769,9.156),p(8.769,.002)],.068,0xbab3a3,Skin.paving)
}

export function boguanRoof(m:Model,b:Block){
  const {x,z,yaw}=b.frame
  equipmentDeck(m,b)
  m.at(x,b.h,z,yaw,()=>{
    // At the top of the tall west wall the aerial view shows the brown
    // roof between two parallel upstands, not an extra enclosed storey.
    m.box(-29.82,.068,-9.162,2.731,.357,43.11,0x807b70,Skin.membrane)
    m.box(-31.15,.331,-9.326,.369,1.689,43.381,0x707573,Skin.screen)
    m.box(-26.84,.061,-9.216,.381,1.948,43.202,0x9c988c,Skin.panel)
    m.box(-26.831,1.987,-9.217,.519,.181,43.28,0x525654,Skin.metal)
    m.box(-29.091,.278,-30.708,4.268,1.971,.242,stone,Skin.panel)
    line(17,42.84,u=>{
      m.box(-30.943,1.625,u-9.33,.885,.547,.141,stone,Skin.metal)
      m.box(-31.15,2.143,u-9.33,.923,.148,.157,trim,Skin.metal)
    })
    const room=-25.738,center=18.374
    m.box(room,.067,center,10.91,4.174,11.226,0x637969,Skin.louver)
    for(const k of [2.172,3.978])m.box(room,k,center,11.15,.218,11.418,0x3e6d60)
    m.box(room,4.189,center,11.031,.197,11.33,0xbcaf99,Skin.membrane)
    m.box(room,4.348,15.438,11.096,.413,5.422,trim,Skin.standingSeam)
    m.detail(()=>{
      for(const s of [-1,1])m.box(room+5.469*s,4.366,15.435,.114,.455,5.461,0x655c53,Skin.metal)
      m.box(room,4.362,18.164,11.066,.455,.128,0x655c53,Skin.metal)
      for(const u of [-2.52,.275,1.994]){
        m.box(room+u,4.38,20.117,.672,.142,.688,0x8a857a)
        m.column(room+u,4.513,20.117,.252,.296,0x66645b,9)
      }
    })
    m.at(-31.106,0,center,-Math.PI/2,()=>{
      m.wall(0,.421,.263,11.35,1.86,0x69776f,Skin.screen,11,1)
      line(8,10.766,u=>m.box(u,.427,.295,.147,3.756,.464,0x9baca3,Skin.metal))
      for(const k of [1.899,2.289,3.184,4.138])m.box(0,k,.294,11.411,.104,.582,0x4b7467,Skin.metal)
      m.box(0,.367,.277,11.496,.274,.861,trim,Skin.panel)
    })

    // The dark blue upstand faces the open apron. Its upper edge, not
    // the edge nearest the courtyard, is the high side of the sheet roof.
    const l=-16.452,r=30.941,d=6.322,front=21.309,back=front-d
    const mid=(l+r)/2,hi=2.366,lo=.494
    m.box(mid,.071,(back+front)/2,r-l,lo-.076,d,0x767977,Skin.panel)
    m.quad([l,hi,front],[r,hi,front],[r,lo,back],[l,lo,back],0x4884af,Skin.standingSeam,r-l,d)
    m.wall(mid,lo-.014,front,r-l,hi-lo+.016,0x324c68,Skin.standingSeam)
    m.box(mid,hi-.087,front,r-l+.092,.162,.173,0xb5cad1,Skin.metal)
    m.box(mid,lo-.114,back,r-l+.079,.126,.156,0x6b8fac,Skin.metal)
    m.tri([l,lo-.012,front],[l,hi,front],[l,lo-.012,back],0x466377)
    m.tri([r,lo-.012,front],[r,lo-.012,back],[r,hi,front],0x466377)
    m.detail(()=>{
      line(15,r-l-.164,u=>m.box(mid+u,lo-.046,front+.013,.092,hi-lo-.037,.137,0x45627e,Skin.metal))
      for(const x of [l,r])m.beam([x,hi,front],[x,lo,back],.077,0xbbcbd3,4)
    })
    for(const [u,v] of [[9.37,24.504],[23.93,26.07],[24.72,25.132]]){
      m.box(u,.054,v,.683,.241,.685,0xb2b2aa,Skin.membrane)
      m.column(u,.283,v,.184,.494,0x97958a,8)
      m.column(u,.742,v,.276,.113,trim,9)
    }
    m.box(mid,.439,30.988,r-l,.116,.325,stone,Skin.metal)
  })
}
