import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone } from './heritage.ts'
import { lerp, shade, type V2, type V3 } from './math.ts'
import { poetCourt } from './lionPlan.ts'
import { LIBRARY } from './terrain.ts'

// The lettering fills the left three fifths of the memorial. These are
// separate, unequal brush shapes on the same grid as the facing slabs.
function lettering(ctx:CanvasRenderingContext2D){
  ctx.scale(ctx.canvas.width/255,ctx.canvas.height/115)
  const brush=(d:string,width=0)=>{
    const p=new Path2D(d)
    if(width){ctx.lineWidth=width;ctx.stroke(p)}
    else ctx.fill(p)
  }
  ctx.lineJoin='round'
  ctx.lineCap='round'
  for(const [dx,dy,col] of [[-1,1,'#896027'],[0,0,'#f8cc55']] as const){
    ctx.save()
    ctx.translate(dx,dy)
    ctx.fillStyle=ctx.strokeStyle=col
    brush('M18 6 Q27 3 26 13 L16 32 L21 32 Q14 42 13 76 Q14 97 9 95 L5 91 Q6 57 13 37 L18 25 L15 25 Z M25 30 Q41 15 53 12 L63 6 L67 13 Q62 28 62 56 L61 84 Q59 97 48 80 L45 74 L55 77 Q57 54 57 18 Z')
    brush('M24 39L47 29L42 34L40 87M30 41L31 71M23 55L41 48 M18 73 Q26 67 41 58 L48 53 M31 61L45 62',3.2)
    brush('M106 45Q113 49 138 44L150 41Q160 42 158 56L155 59Q140 50 114 56Q104 54 106 45Z')
    brush('M234 4Q241 6 239 13L243 17L240 24L242 38L238 42Q246 44 244 51Q241 61 229 77Q213 101 191 112L209 94Q231 69 233 55L219 63L213 60L223 52L232 42L231 35Q222 44 211 48L209 45L225 32L231 24L230 19Q222 29 218 26Z')
    brush('M216 34L223 40M214 58L223 68 M240 44L226 52',3.1)
    ctx.restore()
  }
}

const bronze=0x425453,dark=0x202f32,light=0x697572
// Irregular horizontal sections form the planar facets of the bronze.
// Each section is y, offset in x and z, half width, half depth and tilt.
type Section=[number,number,number,number,number,number]
function cast(m:Model,rings:Section[],color:number){
  const section=([y,x,z,rx,rz,skew]:Section):V3[]=>
    [[-.97,-.35],[-.91,.43],[-.56,.89],[.08,1],[.59,.86],[.94,.41],[1,-.318],[.52,-.94],[-.39,-1]]
      .map(([u,v])=>[x+rx*u,y+skew*u,z+rz*v])
  let prev:V3[]=[]
  rings.forEach((args,i)=>{
    const row=section(args)
    for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length
      const c=shade(color,1.009+.154*Math.sin(i*68+j*3.81))
      if(i){
        m.tri(prev[j],prev[k],row[j],c,Skin.metal)
        m.tri(row[j],prev[k],row[k],shade(c,1.076),Skin.metal)
      }
      if(i===0||i===rings.length-1){
        const [y,x,z]=args
        const p:V3=[x,y,z]
        if(i)m.tri(row[j],row[k],p,c,Skin.metal)
        else m.tri(row[k],row[j],p,c,Skin.metal)
      }
    }
    prev=row
  })
}

function bust(m:Model){
  cast(m,[
    [-.04,.016,.046,.382,.382,0],[.118,.021,.056,.319,.327,.04],
    [.204,.003,.088,.241,.289,.077],[.359,.009,.097,.248,.304,.012],
    [.502,0,.062,.291,.319,-.004],[.603,0,.035,.298,.291,-.009],
    [.695,.006,.03,.314,.348,0],[.82,.018,.023,.304,.343,.023],
    [.978,.036,.009,.341,.32,.014],
  ],bronze)
  // Swept mane, with an irregular concave underside above the temples.
  cast(m,[
    [.726,-.013,-.064,.355,.224,.023],[.89,.018,.027,.427,.377,.054],
    [1.013,.026,.052,.452,.384,.053],[1.14,.043,.061,.326,.329,.051],
    [1.22,.033,.083,.19,.21,.024],[1.269,.021,.089,.068,.083,-.021],
  ],0x36454a)
  cast(m,[[.409,0,.37,.048,.042,-.004],[.459,-.002,.418,.079,.076,0],
    [.509,-.006,.396,.058,.095,0],[.682,-.008,.352,.048,.036,.006]],bronze)
  // The lower beard spreads and bends left across the cap of the plinth.
  cast(m,[[-.045,-.153,.513,.067,.058,.014],[.039,-.115,.469,.119,.114,.024],
    [.148,-.032,.396,.161,.128,.048],[.241,.014,.333,.163,.093,.019],
    [.287,.014,.307,.127,.082,0]],0x344a4c)
  for(const s of sides){
    m.ellipsoid(s*.296,.543,.021,.048,.127,.073,bronze,7,4)
    // Raised collar and the two planes of the moustache.
    m.beam([s*.131,.076,.283],[s*.263,.359,-.06],.106,bronze,5,.078)
    cast(m,[[.21,s*.179,.317,.042,.032,.024*s],[.323,s*.139,.354,.088,.056,.029*-s],
      [.402,s*.061,.395,.078,.068,-.028*s],[.431,s*.033,.401,.049,.048,.001]],0x263739)
  }
  m.detail(()=>{
    m.beam([-.083,.309,.394],[.083,.309,.398],.017,light,5)
    m.beam([-.078,.33,.405],[.072,.329,.407],.01,dark,4)
    m.beam([-.082,.277,.392],[.094,.275,.398],.018,bronze,6)
    for(const s of sides){
      m.beam([s*.028,.683,.359],[s*.248,.721,.213],.047,bronze,5,.059)
      m.beam([s*.012,.674,.392],[s*.191,.714,.321],.019,dark,5,.03)
      m.ellipsoid(s*.124,.609,.304,.103,.038,.023,dark,8,4)
      m.beam([s*.064,.609,.321],[s*.18,.612,.319],.012,bronze,5)
      m.ellipsoid(s*.069,.458,.414,.044,.032,.049,bronze,6,4)
      m.ellipsoid(s*.054,.44,.454,.029,.015,.021,dark,6,4)
      m.beam([s*.251,.532,.206],[s*.187,.287,.304],.058,bronze,5,.029)
      // The wire rims are pitched to meet the bridge and brow.
      const lens=(t:number):V3=>[s*(.139+.107*Math.cos(t)),.606+.096*Math.sin(t),.397-.045*Math.cos(t)-.002*Math.sin(t)]
      for(let i=0;i<16;i++)m.beam(lens(i*Math.PI/8),lens((i+1)*Math.PI/8),.0085,0x243634,5)
      m.beam(lens(0),[s*.318,.623,.04],.009,dark,4)
      m.beam([s*.023,.633,.449],lens(Math.PI),.009,dark,5)
      m.beam([s*.319,.877,.163],[s*.355,1.011,.243],.084,bronze,5,.082)
      m.beam([s*.055,1.177,.349],[s*.269,.954,.336],.071,bronze,5,.054)
    }
    for(const s of sides)line(5,.23,(u,j)=>{
      const origin:V3=[s*.071+u,1.194+u,.31]
      const peak:V3=[s*(.108+u),1.077+.46*u,.409-.068*u*s]
      const tip:V3=[s*(.32+.41*u),.917+.25*u,.278-.043*u]
      const c=shade(0x36454a,1+.15*Math.cos(j*3.732))
      m.beam(origin,peak,.04,c,5,.044)
      m.beam(peak,tip,.044,c,5,.027)
    })
    m.beam([-.027,.633,.449],[.027,.633,.449],.009,dark,5)
    line(8,.194,(t,j)=>{
      const q=.031*Math.cos(j*.912),c=j%2?0x3a4949:bronze
      const p:V3=[t-.028,.153+q,.492-.058*Math.abs(t*8)]
      m.beam([t+.015,.201+q,.409],p,.032,c,5,.028)
      m.beam(p,[.794*t-.171,-.018+q,.565],.027,c,5,.014)
    })
  })
}

const z=.412, bottom=.939, seam=.004, head=2.358
function marble(m:Model){
  // Sloping foot and vertical cladding are jointed independently. Only
  // the right edge breaks line, first outwards, then in a long bevel.
  const x0=-1.837, corners:V2[]=[[x0,bottom],[1.861,bottom],[2.038,1.494],
    [.987,2.515],[-.202,head],[x0,head]]
  const point=(i:number,s:number):V3=>[...corners[i],s*z]
  for(let i=0;i<corners.length;i++){
    const j=(i+1)%corners.length
    m.quad(point(i,1),point(i,-1),point(j,-1),point(j,1),cement,Skin.marble)
  }
  for(const s of sides){
    const left=s<0?1.861:x0,right=s<0?x0:1.861
    m.quad([s*-2.566,.286,s*1.166],[s*2.566,.286,s*1.166],[right,bottom,s*z],[left,bottom,s*z],
      0xbeb1a1,Skin.marble,5.09,.955,.814)
    const a=s>0?1.861:x0
    m.quad([s*2.566,.286,s*1.166],[s*2.566,.286,-s*1.166],[a,bottom,-s*z],[a,bottom,s*z],
      limestone,Skin.marble,2.332,.954,.861)
    for(let i=1;i<corners.length-1;i++)m.tri(point(0,s),point(i+(s<0?1:0),s),point(i+(s>0?1:0),s),0x99907e,Skin.marble)
  }
  m.detail(()=>{
    const edges=[x0,-1.389,-.939,-.489,-.039,.411,.861,1.311,1.761,2.049]
    const heights=[bottom,1.395,1.846,2.293]
    const cut=(pts:V2[],distance:(p:V2)=>number)=>{
      const result:V2[]=[]
      for(let i=0;i<pts.length;i++){
        const a=pts[i],b=pts[(i+1)%pts.length],da=distance(a),db=distance(b)
        if(da>=0)result.push(a)
        if((da<0)!==(db<0))result.push([lerp(a[0],b[0],da/(da-db)),lerp(a[1],b[1],da/(da-db))])
      }
      return result
    }
    for(let j=0;j<heights.length;j++)for(let i=0;i<edges.length-1;i++){
      let pts=cut(corners,([x])=>x-edges[i]-seam)
      pts=cut(pts,([x])=>edges[i+1]-x-seam)
      pts=cut(pts,([,y])=>y-heights[j]-seam)
      pts=cut(pts,([,y])=>(heights[j+1]??2.55)-y-seam)
      const c=shade(0xd2c9bc,.947+.112*Math.sin(12.478*i+j*8.12))
      const v=(k:number):V3=>[...pts[k],z+.007]
      for(let k=2;k<pts.length;k++)m.tri(v(0),v(k-1),v(k),c,Skin.marble)
    }
    for(let i=0;i<10;i++){
      for(let j=0;j<2;j++){
        const at=(p:number,t:number):V3=>[lerp(-2.564+t*.733,2.563-t*.704,p),.288+.652*t,1.173-.754*t]
        const l=i/10+.001,r=l+.098,a=j/2,b=a+.493
        const c=i===3?0x8a9398:shade(0xc3b6a6,.91+.085*Math.sin(i*2.086+j*4.13))
        m.quad(at(l,a),at(r,a),at(r,b),at(l,b),c,Skin.marble)
      }
    }
  })
  m.label(-.647,1.851,z+.021,1.622,.706,'闻一多','#dda747','transparent',undefined,lettering)
  m.label(.682,1.382,z+.021,.597,.214,'李先念','#d9a535','transparent')
}

function bouquet(m:Model){
  m.beam([-.439,head-.031,z+.045],[.709,head+.159,z-.14],.05,bronze,6,.081)
  m.detail(()=>{
    for(let j=0;j<3;j++){
      const x=.205+j*.213,y=head+.107+j*.022
      m.beam([-.468+j*.078,head-.066,z+.037],[x,y,z-.12],.024,light,5,.027)
      m.ellipsoid(x,y+.074,z-.109,.103,.078,.095,dark,7,4)
      line(5,.151,(u,i)=>m.ellipsoid(x+u,y+.107+.042*Math.sin(i*2.521),z-.056,.043,.054,.058,bronze,6,3))
    }
    for(const s of sides)m.beam([-.248,head+.072,z-.06],[-.156,head+.047*s,z+.056],.046,light,5,.024)
  })
}

export function poetMemorial(m:Model){
  m.at(poetCourt.x,LIBRARY,poetCourt.z,poetCourt.yaw,()=>{
    m.platform(-1.79,-.64,3.58,16.24,.752,23.332,cement,Skin.rubble,0xd4cdbc,Skin.paving)
    m.box(-5.966,.089,8.901,2.173,.051,1.81,cement,Skin.granite)
    m.slab(-5.966,.152,8.901,1.912,1.545,0x877661)

    m.at(0,.124,0,0,()=>memorial(m))
  })
}

function memorial(m:Model){
  m.platform(0,-.517,0,8.184,.744,5.437,cement,Skin.ashlar,0x788446,Skin.lawn)
  m.platform(0,.222,0,6.784,.056,4.215,cement,Skin.granite,0xc9bca5,Skin.paving)
  m.box(0,.275,0,5.164,.065,2.36,0x988c7d,Skin.granite)
  for(const s of sides){
    m.box(0,.192,s*2.695,8.191,.051,.115,cement)
    m.box(s*4.023,.192,0,.136,.052,5.393,cement)
  }
  m.detail(()=>{
    // Narrow border of low mondo grass around the paved apron.
    for(const s of sides)for(const end of [true,false]){
      line(end?82:41,end?7.716:4.256,(u,i)=>{
        const off=.106*Math.cos(17.814*i),k=end?2.382:3.686
        const x=end?u:(k+off)*s,z=end?(k+off)*s:u
        for(let j=0;j<8;j++){
          const t=j*2.377+i*.488,dx=.196*Math.cos(t),dz=.197*Math.sin(t)
          const a:V3=[x-.224*dz,.225,z+.224*dx],b:V3=[x+.224*dz,.225,z-.224*dx]
          const y=.353+.061*Math.sin(1.143*j+2.13*i)
          m.tri(a,b,[x+dx,y,z+dz],shade(0x567328,1+.234*Math.sin(3.7*i+2.581*j)))
        }
      })
    }
  })
  marble(m)
  m.at(-.536,head,.007,-.07,()=>bust(m))
  bouquet(m)
}
