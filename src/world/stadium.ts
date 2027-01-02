import { Model, Skin } from './mesh.ts'
import { facade, line, sides, hedge } from './details.ts'
import { type V3 } from './math.ts'
import { ANNEX, STADIUM } from './sites.ts'
import { zallName } from './campusLettering.ts'
import { hallRoof, slope, lowestRidge } from './stadiumRoof.ts'
import { stadiumGrounds } from './stadiumGrounds.ts'
import { hallLevel as deck, bay, doorLine } from './stadiumPlan.ts'

const slate=0x474c54, shadow=0x333c47, zinc=0x7e8689
const pale=0xe5e6e5,granite=0xcfd0cf,darkStone=0xb0b0b2

/** Each tapered pier has a recessed channel on its front face. The
 * paired stone cheeks continue on either side of the aluminium upright. */
function pier(m:Model,x:number,z:number,w:number,h:number,depth:number,notch=0){
  const setback=.563,slot=notch?.042:.079,rows=Math.round(h/.847)
  const cut=h-(notch?.454:0)
  const face=(y:number)=>z+depth-setback*y/h
  const corner=(s:number,y:number,back=false):V3=>[x+s*(w*.5-(notch?.184:.124)*y/h),deck+y,back?z:face(y)]
  const groove=(s:number,y:number,d=0,gap=slot):V3=>[x+s*gap,deck+y,face(y)-d]
  for(const s of sides){
    const a=corner(s,0),b=corner(s,h),c=corner(s,h,true),d=corner(s,0,true)
    m.quad(a,d,c,b,granite,Skin.panel,Math.round(depth/.821),rows,.84)
    m.quad(groove(s,0),a,corner(s,cut),groove(s,cut),pale,Skin.panel,1,rows-(notch?1:0),.871)
    const half=notch||slot
    m.quad(groove(s,h,0,half),b,c,[x+s*half,deck+h,z],darkStone)
    m.quad(groove(s,0,.111),groove(s,0),groove(s,cut),groove(s,cut,.111),darkStone,Skin.panel,1,rows)
    if(notch){
      // The slot opens into a fork around the sloping steel strut.
      m.quad(groove(s,cut,0,half),corner(s,cut),b,groove(s,h,0,half),pale,Skin.panel)
      m.quad(groove(s,h,0,half),groove(s,cut,0,half),groove(s,cut,.282,half),groove(s,h,.282,half),granite)
    }
  }
  if(notch){
    m.quad(groove(-1,cut,0,notch),groove(1,cut,0,notch),groove(1,cut,.282,notch),groove(-1,cut,.282,notch),darkStone)
    m.quad(groove(-1,cut,.282,notch),groove(1,cut,.282,notch),groove(1,h,.282,notch),groove(-1,h,.282,notch),slate)
  }
  m.quad(groove(-1,0,.111),groove(1,0,.111),groove(1,cut,.111),groove(-1,cut,.111),zinc,Skin.panel,1,rows)
}

// In the south elevation the outer wells cover only half a bay. The
// escape doors occupy the other half, and the next full bay is glazed.
function glassDoors(m:Model,i:number,north:boolean){
  const n=Math.abs(i),w=bay-1.482
  const half=!north&&n===3,entry=i===0||n===4||half
  const center=half?-Math.sign(i)*w/4:0
  const finish=north?0x354a5b:0x2b3947
  const sash=0x3c4148
  m.wall(0,deck,-.041,w+.072,4.04,0x27313c)
  m.wall(0,deck+.026,.016,w,2.668,finish,Skin.curtain,entry?8:4,1,.79)
  m.wall(0,deck+2.707,.016,w,1.188,0x2c3846,Skin.curtain,4,1)
  line(5,w,x=>m.box(x,deck,.039,.073,3.93,.107,sash))
  m.box(0,deck+2.68,.039,w,.095,.186,sash)
  m.box(0,deck+3.823,.043,w,.121,.123,slate)
  m.box(0,deck+.013,.061,w,.096,.133,sash)
  if(!entry||half){
    const span=half?w*.5:w
    if(north||n===2){
      m.box(-center,deck+1.12,.057,span,.089,.088,sash)
      m.wall(-center,deck+1.211,.036,span,.837,0x273743,Skin.curtain,4,1)
    }
    // Paired vertical lights down to the sill above the lower storey.
    m.detail(()=>line(half?2:4,span-w/4,u=>m.box(-center+u,deck+.089,.041,.041,2.583,.076,sash)))
  }
  if(!entry)return
  const leaves=half?2:4,span=leaves*w/4
  m.detail(()=>{
    line(leaves,span-w/4,u=>{
      const x=u+center
      m.box(x,deck+.058,.059,.056,2.568,.076,sash)
      for(const s of sides){
        m.box(x+s*.078,deck+.713,.139,.042,1.112,.049,0xc8c5b1)
        for(const y of [.798,1.725])m.box(x+s*.078,deck+y,.109,.042,.047,.139,0x84827b)
      }
    })
    if(north){
      m.box(0,deck+1.104,.101,w,.091,.015,0xddaa65)
      m.box(0,deck+1.202,.101,w,.104,.015,0x2a5e9d)
    }
  })
  if(!north){
    m.box(0,deck+3.942,.819,1.391,.449,.069,0x236449)
    m.label(0,deck+4.158,.869,1.236,.339,'安全出口','#c9dfb8','transparent')
  }
}

function gable(m:Model,north:boolean) {
  const spring=deck+4.913
  for(let i=-4;i<=4;i++){
    const x=i*bay,z=doorLine(i),w=bay/2
    m.at(x,0,z,0,()=>{
      // The jamb, ribbon of glass and screen step back together at each bay.
      const cap=(u:number)=>lowestRidge-Math.abs(x+u)*slope-.687
      const rake=(y:number)=>.796+.139*(y-spring)
      const from=cap(-w),to=cap(w)
      m.box(0,deck-.094,-5.013,bay+.017,4.489,9.832,0x4a4f53)
      glassDoors(m,i,north)
      m.box(0,spring-.985,.298,bay+.061,.98,.946,pale,Skin.panel,.9)
      m.wall(0,spring-.994,.773,bay-.224,.993,pale,Skin.panel,11,1,.917)
      for(const s of sides){
        const u=w*s,t=cap(u),face=rake(t)
        m.box(u-s*.499,deck,.321,.486,3.928,.889,granite,Skin.panel,.81)
        // Metal returns above the lintel, including the sloping set-back.
        m.quad([u,spring,-3.713],[u,spring,rake(spring)],[u,t,face],[u,t,-3.713],slate,Skin.panel,5,6,.8)
        m.quad([u,deck,-4.03],[u,deck,0],[u,spring,.756],[u,spring,-4.03],darkStone,Skin.panel,5,5)
        if(Math.abs(i+s)>Math.abs(i)){
          pier(m,u,-2.388,1.168,4.913,3.753)
          const beam=(y:number):V3=>[u,y,rake(y)+.071]
          m.beam(beam(spring),beam(t),.323,0x525763,4)
          m.quad([u-.179,spring,.959],[u+.179,spring,.959],[u+.179,t,face+.164],[u-.179,t,face+.164],0x595d68)
        }
      }
      m.quad([-w,spring,.267],[w,spring,.267],[w,to,rake(to)-.531],[-w,from,rake(from)-.531],0x334457,Skin.curtain,4,4,.76)
      if(i===0)m.tri([-w,from,rake(from)-.531],[w,to,rake(to)-.531],[0,cap(0),rake(cap(0))-.531],shadow)
      // Blades terminate at the vertical mullions. This makes the
      // stepped silhouette under the eaves visible against the soffit.
      const pitch=.226
      line(6,bay,u=>m.beam([u,spring,.69],[u,cap(u),rake(cap(u))-.097],.057,0x66676b,4))
      for(let j=0; ;j++){
        const y=spring+j*pitch+.083,half=(lowestRidge-.759-y)/slope
        if(half<Math.max(0,Math.abs(x)-w))break
        let l=-w,r=w
        while(l<w && x+l< -half-1e-6)l+=bay/5
        while(r> -w && x+r>half+1e-6)r-=bay/5
        if(r-l<.12)continue
        const v=rake(y)
        m.quad([l,y-.057,v],[r,y-.057,v],[r,y+.044,v],[l,y+.044,v],0x5b606b)
        m.detail(()=>m.quad([l,y+.044,v],[r,y+.044,v],[r,y+.102,v-.216],[l,y+.102,v-.216],0x85898f))
      }
      if(north&&i===0)m.label(0,spring-.502,.798,2.047,.752,'北 门','#265183','transparent')
      if(north&&i===-4)m.label(0,spring-.473,.798,6.451,.7,'卓尔室内体质测试室','#a04e41','transparent')
    })
  }
  if(north)return
  const y=deck+11.459,v=doorLine(0)+2.253
  for(const h of [-.783,-.083,.639])m.box(0,y+h,v-.134,11.657,.088,.135,0x50565d)
  for(const s of sides){
    m.box(s*bay/2,y-.812,v-.41,.129,1.516,.714,slate)
    m.box(s*2.131,y-.812,v-.152,.092,1.516,.082,slate)
  }
  m.at(0,y,v-.051,0,()=>zallName(m))
}
// A glass corner steps twice between the end gable and the long
// colonnade. Opening lights tilt out just above the lower panes.
function cornerLights(m:Model,x:number,w:number,h:number,open:boolean){
  const col=0x36414d
  m.wall(x,deck+h,.148,w,.058,col)
  if(!open)return
  const corner=(s:number,top:boolean):V3=>[x+s*(w-.042)/2,deck+h+(top?.956:0),top?.159:.537]
  m.quad(corner(-1,false),corner(1,false),corner(1,true),corner(-1,true),0x466276,Skin.curtain)
  m.detail(()=>{
    m.beam(corner(-1,false),corner(1,false),.06,col,4)
    for(const s of sides)m.beam(corner(s,false),corner(s,true),.059,col,4)
  })
}
function side(m:Model){
  const top=6.842
  m.at(40.214,0,0,Math.PI/2,()=>{
    m.wall(0,deck,0,58.926,11.406,0x6283a6,Skin.curtain,42,6,.71)
    line(15,58.8,(x,i)=>{
      pier(m,x,-.176,i===0||i===14?1.834:1.563,top,2.068,.207)
      m.box(x,deck+top-.268,.894,.328,4.627,.434,slate)
    })
    line(14,54.6,x=>{
      m.box(x,deck+top-.794,.763,3.284,.355,1.1,0x545960)
      m.wall(x,deck+.024,.064,2.87,2.863,0x344653,Skin.curtain,2,1)
      m.box(x,deck+2.879,.762,3.391,.101,1.529,slate)
      m.detail(()=>{
        for(const s of sides)m.box(x+s*1.36,deck,.119,.069,5.894,.241,slate)
        m.box(x,deck+2.881,1.479,3.037,.062,.146,0x70808b)
      })
    })
  })
  for(const s of sides){
    m.at(38.729,0,s*33.635,Math.PI/2,()=>{
      m.wall(0,deck,.019,8.553,9.567,0x6182aa,Skin.curtain,5,5,.76)
      line(6,8.536,x=>m.box(x,deck+.028,.052,.068,9.395,.113,slate))
      pier(m,-4.176*s,-1.448,1.931,5.247,3.028,.242)
      m.box(-4.176*s,deck+5.156,.211,.692,4.074,1.564,slate,Skin.panel)
      m.wall(0,deck+.016,.121,8.522,2.271,0x384952,Skin.curtain,5,1)
      line(5,6.816,(x,i)=>{
        cornerLights(m,x*s,1.704,2.301,i===2||i===3)
        if(i===4)m.wall(x*s,deck+3.268,.113,1.693,1.192,0x495363,Skin.louver,1.5,1.4)
      })
      m.box(4.222*s,deck,-.234,.464,11.039,3.411,slate,Skin.panel)
      m.box(0,deck+4.443,.084,8.51,.064,.107,slate)
    })
    m.at(37.861,0,s*41.653,Math.PI/2,()=>{
      m.wall(0,deck,.034,7.756,7.714,0x536d8c,Skin.curtain,5,5,.72)
      line(6,7.681,x=>m.box(x,deck,.088,.057,7.463,.081,slate))
      m.wall(0,deck+.016,.115,6.153,2.287,0x314352,Skin.curtain,4,1)
      for(const x of [-.799,.739]){
        for(const dir of sides)m.box(x*s+.077*dir,deck+.703,.204,.036,1.134,.06,0xd0cabc)
      }
      m.box(0,deck+2.303,.091,7.593,.064,.16,slate)
      for(const u of [-1,1])m.wall(1.536*s*u,deck+3.363+(u<0?1.539:0),.143,1.482,1.486,0x505761,Skin.louver,1.5,1.4)
      m.wall(0,deck+6.497,.151,7.367,.817,0x414a51,Skin.grille,5,1)
    })
  }
}

export function zall(m:Model){
  m.at(STADIUM.x,STADIUM.base,STADIUM.z,STADIUM.yaw,()=>{
    stadiumGrounds(m)
    m.box(0,deck-.072,0,80.303,9.854,59.043,shadow)
    m.box(0,deck,0,77.386,8.228,75.731,shadow)
    m.box(0,deck,0,75.582,6.153,85.881,shadow)
    m.box(0,deck+6.116,0,63,5.05,73.413,shadow)
    for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
      gable(m,s<0)
      side(m)
    })
    hallRoof(m)
  })
}

// The long west sheet carries past the centre line, creating an east
// facing strip of high windows. Both end bays have a lower, centred ridge.
function annexRoof(m:Model) {
  const pitch=.214,d=13.127,offset=3.418,cover=18.388,width=21.66
  const edge=0x1a4758
  for(const s of sides){
    const roof=(centre:boolean,t:number)=>{
      const ridge=centre?offset:0
      const y=(x:number)=>(centre?14.145:13.832)-pitch*x*s
      const p=(x:number,z:number,dy=0):V3=>[x,y(x)+dy,z]
      const lo=centre?-d:t>0?d:-21.75,hi=centre?d:t>0?21.75:-d
      const a=s>0?hi:lo,b=s>0?lo:hi,u=cover*s,v=width*s
      const enamel=s>0?0x155e6e:0x226e78
      m.quad(p(ridge,a),p(u,a),p(u,b),p(ridge,b),enamel,Skin.battenSeam)
      m.quad(p(u,a,-.42),p(u,b,-.42),p(u,b),p(u,a),edge)
      // A pair of glass panes spans the projecting eave. The long
      // direction has roughly two panes between successive steel ribs.
      m.quad(p(u,a,-.135),p(v,a,-.135),p(v,b,-.135),p(u,b,-.135),0x324954,Skin.ridgeGlass,2,centre?26:8)
      m.quad(p(v,a,-.478),p(v,b,-.478),p(v,b,-.111),p(v,a,-.111),edge)
      m.beam(p(v,lo,-.124),p(v,hi,-.124),.113,0x447e88,4)
      m.beam(p(u,lo),p(u,hi),.092,edge,4)
      m.detail(()=>{
        const n=centre?12:4
        m.beam(p(v-.143*s,lo+.093,-.106),p(v-.143*s,hi-.093,-.106),.043,0xaabcc0,5)
        m.beam(p(u+.098*s,lo,-.115),p(u+.098*s,hi,-.115),.093,0x0f3241,4)
        line(n+1,n*2.1,(dz,i)=>{
          const z=(lo+hi)/2+dz
          m.beam(p(u,z,-.316),p(v,z,-.344),i%2?.086:.153,slate,4)
          if(i%2||!centre&&Math.abs(z)<14)return
          const h=p(v-.216*s,z,-.379)
          m.beam([u,7.854,z],h,.119,0x424854,4)
          m.beam(p(u,z,-.641),h,.122,0x464c54,4)
          m.box(u,7.733,z,.258,.217,.278,slate)
        })
      })
      for(const z of [a,b]){
        if(!centre&&Math.abs(z)===d)continue
        m.quad(p(ridge,z,-.521),p(u,z,-.521),p(u,z),p(ridge,z),edge)
        m.quad(p(u,z,-.481),p(v,z,-.481),p(v,z,-.125),p(u,z,-.125),edge)
        m.beam(p(ridge,z),p(u,z),.107,0x487e83,4)
        const f=z-Math.sign(z)*.169
        m.quad([ridge,8.644,f],[u,8.644,f],p(u,f,-.111),p(ridge,f,-.111),slate,Skin.curtain,Math.round(Math.abs(u-ridge)/1.856),2,.84)
        m.beam(p(ridge,f,-.487),p(u,f,-.487),.124,edge,4)
      }
    }
    roof(true,1)
    for(const end of sides)roof(false,end)
  }
  const high=14.145+pitch*offset,low=14.145-pitch*offset
  m.box(offset,low-.096,0,.123,high-low+.092,2*d,0x395867)
  m.at(offset+.079,low,0,Math.PI/2,()=>m.wall(0,0,0,d*2,high-low-.148,0x718c9a,Skin.curtain,18,1))
  const cap=high-.103
  m.box(offset-.136,cap,0,.604,.17,2*d+.034,0x1e505d)
  m.beam([offset+.165,high+.048,-d],[offset+.165,high+.048,d],.052,0x7f9ea0,4)
  for(const s of sides){
    m.beam([0,13.839,13.13*s],[0,13.839,21.686*s],.109,0x547882,4)
    m.beam([0,14.175,d*s],[offset,high+.035,d*s],.097,0x97b4ba,4)
    for(const side of sides){
      const v=side>0?3.418:0
      m.beam([v,14.19-.214*side*v,d*s],[21.619*side,9.563,d*s],.119,0x608993,4)
    }
  }
}

export function stadiumAnnex(m:Model) {
  m.at(ANNEX.x,ANNEX.base,ANNEX.z,ANNEX.yaw,()=>{
    const floor=.194
    m.slab(0,floor,0,41.385,45.812,0xbebcb6,Skin.paving)
    m.box(0,-.343,0,36.472,9.255,42.381,darkStone,Skin.panel,.74,true)
    facade(m,36.509,42.472,(w,i)=>{
      const side=i%2
      m.wall(0,floor,.023,w-.088,9.723,0x384956,Skin.curtain,20,4)
      m.box(0,8.755,.136,w,.21,.351,shadow)
      if(!side){
        line(11,w-.347,x=>m.box(x,floor,.157,.261,8.638,.344,slate,Skin.panel))
        m.box(0,4.198,.194,w,.356,.341,slate)
        m.wall(0,floor,.369,6.972,3.913,0x324652,Skin.curtain,8,2)
        m.box(0,4.019,.76,7.246,.188,1.589,zinc)
        for(const s of sides)m.box(s*(w*.5-.59),floor,.231,1.147,8.495,.628,granite,Skin.panel)
        return
      }
      // The dark posts split into two vertical profiles above the
      // continuous stone lintel. The upper wall has its own narrow grid.
      m.box(0,4.022,.317,w,.516,.936,pale,Skin.panel)
      m.wall(0,4.538,.158,w,5.137,0x929ca2,Skin.panel,40,6,.794)
      line(11,42,x=>{
        m.box(x,floor,.446,.878,4.343,.942,pale,Skin.panel,.784)
        m.box(x,4.537,.335,.396,5.043,.487,0x323946)
        m.detail(()=>{
          for(const s of sides)m.box(x+s*.134,4.537,.534,.077,4.914,.217,0x636876)
          m.box(x,4.543,.423,.495,.111,.681,slate)
        })
      })
      line(10,37.8,(x,index)=>{
        m.wall(x,floor,.147,3.325,3.825,0x263844,Skin.curtain,4,1,.792)
        m.wall(x,2.923,.164,3.329,.074,slate)
        m.wall(x,1.438,.172,3.318,.133,0x236298)
        m.detail(()=>{
          for(const t of [-1,0,1])m.box(x+.831*t,floor,.179,.063,3.809,.121,0x303941)
          m.box(x,floor,.234,3.351,.129,.347,granite)
          if(index===4||index===5)return
          hedge(m,x,1.381,4.202,.637,.412,floor+.026)
        })
      })
      for(const s of sides){
        m.slab(12.743*s,floor+.031,1.442,16.926,1.037,0x5d8458,Skin.lawn)
        m.detail(()=>line(4,12.6,t=>{
          const x=12.6*s+t
          m.box(x,floor+.269,1.405,1.198,.717,.684,0x597240,Skin.foliage)
          m.ellipsoid(x,floor+.989,1.405,.707,.217,.377,0x739149,8,3,true,Skin.foliage)
        }))
      }
    })
    annexRoof(m)
  })
}
