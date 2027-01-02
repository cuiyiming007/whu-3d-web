import { Model, Skin, unit } from './mesh.ts'
import { clamp, lerp, shade, smooth, TAU, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { tileEnd, sealDrip } from './roofOrnaments.ts'
import { DORM } from './terrain.ts'
import { towerWall } from './sakuraRoom.ts'
import { cloud, hip } from './sakuraRidge.ts'

const ashlar=0xd7ccba, cream=0xe8ddc9, coping=0xe5d7bf, relief=0xa39481
const darkTile=0x194950,rafter=0xa28f76
const {towerWidth:w,towerDepth:d}=DORM

// At the foot of the gable the two upper planes meet the shorter
// transverse roof. Keep this line clear of the pair of round vents.
export const sakuraProfile={half:8.193,deep:5.428,end:5.667,foot:3.605,base:4.026,rise:3.813}
const {half,deep,end,foot,base,rise}=sakuraProfile
const join=1-foot/deep,length=Math.hypot(half-end,deep*join)
const lower=[0,.033,.078,.127,.183,.241,.292,join]
const upper=[join,.38,.419,.456,.487,.512,.541,.576,.619,.734,.862,1]
const rim=(s:number)=>{
  const t=s/length
  return base+1.085-1.196*t+1.23*t*t
}
// On the long face the pitch steepens beneath the ridge. The short
// pitch terminates at the higher sill of the two circular vents.
const mid=(t:number,side:boolean)=>base+rise*t*(side?.721+.279*t:.53+.47*t)

// The bargeboard is a raised stone member. Its long straight rake
// eases into a nearly level return, independently of the tile bed.
// Distances are horizontal offsets from the gable centre line.
function rakeHeight(d:number){
  const x=Math.abs(d)
  return 8.515-1.069*x+.184*Math.log1p(Math.exp((x-2.644)/.182))
}
const rakeLip=(d:number)=>.484-.087*smooth(2.32,3.28,d)
const span=(t:number,side:boolean)=>side?deep*(1-t):lerp(half,end,clamp(t/join))
function slope(t:number,u:number,side:boolean):V3 {
  const lift=t<=join?rim(length*t/join)-mid(t,side):(rim(length)-mid(join,side))*((1-t)/(1-join))**2
  return [u*span(t,side),mid(t,side)+lift*Math.abs(u)**(side?4.76:5.17),span(t,!side)]
}
const offset=([x,y,z]:V3,h:number,dz=0):V3=>[x,y+h,z+dz]

// Narrow gaps at the two stone cheeks are excluded from the pitch.
// The eastern gate has visibly different runs on the two short faces.
export function tileRow(gate:number,face:number) {
  const side=face%2===1
  const count=!side?74:gate===2?(face===1?50:46):48
  const pitch=2*(side?deep-.122:half-.144)/count
  // Compare the cool blue short faces of the east pavilion with
  // the warmer, more mottled glaze on the west one.
  return {side,count,pitch,lake:[0x257b7f,0x156d7a,0x105d7c][gate],gate}
}
type Row=ReturnType<typeof tileRow>
const across=(x:number,row:Row)=>(x/row.pitch+row.count/2+.5)/3.24
const courses=(t:number,side:boolean)=>side?t*11.18:t*(7.417+2.884*t)

const stopAt=(x:number,side:boolean)=>side?Math.min(join,1-Math.abs(x)/deep):
  Math.abs(x)<end-.245?1:Math.min(join,join*(half-Math.abs(x))/(half-end))
const pointAt=(t:number,x:number,side:boolean)=>slope(t,clamp(x/span(t,side),-1,1),side)

// The thin grey pans in the exposed channels are much shorter than the
// green covers. Close the mouth against the scalloped lip at the eave.
function channel(m:Model,x:number,row:Row) {
  const {side}=row
  const stop=stopAt(x,side),w=.071
  const at=(t:number,u:number)=>{
    const e=slope(t,(x+u*w)/span(t,side),side)
    return offset(e,.009+u*u*.011,t===0?.041:0)
  }
  const rows=[0,...lower.slice(1),...upper.slice(1)].filter(t=>t<stop-.008)
  rows.push(stop)
  const start=m.index()
  for(const [i,t] of rows.entries()){
    for(let u=-1;u<=1;u++){
      const p=at(t,u)
      const a=at(t,u-.01),b=at(t,u+.01)
      const lo=at(rows[Math.max(i-1,0)],u)
      const hi=at(rows[Math.min(i+1,rows.length-1)],u)
      const norm=unit((a[1]-b[1])/(w*.02),1,(hi[1]-lo[1])/(lo[2]-hi[2]))
      m.vertex(p,norm,u===0?0x615e60:0x444345,Skin.flatTile,across(p[0],row),courses(t,side)*2.36*3/3.38)
      if(i&&u>-1){
        const k=start+i*3+u+1
        m.face(k-4,k-3,k)
        m.face(k-4,k,k-1)
      }
    }
  }
}

// A roll follows a straight line in plan. The shorter ones run into the
// hip, not into the exposed gable. Wrap the same tile courses as the
// lower mesh so the roof reads consistently on approach and at distance.
function barrel(m:Model,x:number,row:Row,p:V3,r:number) {
  const {side}=row
  const index=Math.round(x/row.pitch-.5)+row.count/2
  const k=Math.sin(index*62.73+14.084*row.gate)*.083+Math.cos(index*3.345)*.037
  const lake=shade(row.lake,1+k)
  const tEnd=stopAt(x,side)
  const rows=[0,...[.038,.099,.183,.269,join,.461,.605,.734,.862].filter(t=>t<tEnd-.018),tEnd]
  let prev=0
  rows.forEach((t,j)=>{
    const start=m.index()
    const at=(v:number)=>pointAt(v,x,side)
    const q=at(t),b=at(Math.max(0,t-.005)),a=at(Math.min(t+.005,tEnd))
    const dy=(a[1]-b[1])/(b[2]-a[2]),scale=1/Math.sqrt(1+dy*dy)
    for(let i=0;i<=6;i++){
      const l=Math.cos(i*Math.PI/6),h=Math.sin(i*Math.PI/6),k=m.index()
      const pos:V3=[x+r*l,j?q[1]+.071*h+.016:p[1]+r*h,j?q[2]:p[2]+.016]
      m.vertex(pos,unit(l,h*scale,h*scale*dy),lake,Skin.glazedRoll,across(x,row)+.26*l/3.24,courses(t,side))
      if(i&&j){
        m.face(prev+i-1,k-1,k)
        m.face(prev+i-1,k,prev+i)
      }
    }
    prev=start
    // A narrow bedding of ochre mortar is visible at the springing
    // of the covers where the curved and flat tiles meet.
    if(j){
      const a=at(rows[j-1])
      for(const s of sides){
        const edge=(v:V3,h:number,dz=0):V3=>[x+s*(h>0?r:r+.005),v[1]+h,v[2]+dz]
        const near=edge(a,-.045,j===1?.051:0),far=edge(q,-.045)
        const high=edge(a,j===1?.012:.016,j===1?.099:0),back=edge(q,.016)
        if(s===1)m.quad(near,far,back,high,0xa68666,Skin.granite)
        else m.quad(far,near,high,back,0xa68666,Skin.granite)
      }
    }
  })
}

// The square rafter tails are evenly spaced through the middle of
// each face, then fan out on the kick. They do not follow the pitches
// of the rolls above them, even on the two different short eaves.
function rafters(m:Model,side:boolean,x0:number,z0:number) {
  const edge=span(0,side)
  const inner=side?12:22,pitch=side?.218:.205
  const fan=side?[.231,.243,.258,.279,.307,.345,.398,.476]:
    [.214,.223,.236,.252,.269,.288,.311,.337,.365,.393,.442]
  const place=(x:number,k:number)=>{
    const u=x/edge,y=slope(0,u,side)[1]
    const width=.101+.043*k,z=span(0,!side)-.051
    // Vertical cuts through the raked timbers. The inner and outer
    // lengths share an elbow, including the shaded underside.
    const row=(t:number,h:number,w:number,depth:number):V3[]=>{
      const cx=lerp(u*x0,x,t),cz=lerp(z0,z,t)
      return [[cx-w,h-depth,cz],[cx+w,h-depth,cz],[cx+w,h,cz],[cx-w,h,cz]]
    }
    const a=row(0,3.782,.043,.122),b=row(.724,lerp(3.782,y-.173,.724)-.04,width*.469,.152)
    const c=row(1,y-.162,width*.5,.137+k*.04)
    for(let j=0;j<3;j++){
      const i=j===0?0:j===1?1:3,l=(i+1)%4
      m.quad(a[i],a[l],b[l],b[i],i?0x796047:0x92775a)
      m.quad(b[i],b[l],c[l],c[i],i?0x927557:0xa78a69)
    }
    m.quad(c[0],c[1],c[2],c[3],0xd6c29f,Skin.washed,width,.147,.746)
  }
  for(let i=-inner;i<=inner;i++)place(i*pitch,0)
  let x=inner*pitch
  fan.forEach((step,i)=>{
    x+=step
    for(const s of sides)place(x*s,(i+1)/fan.length)
  })
}

function eave(m:Model,row:Row) {
  const {side,count,pitch:dx}=row
  const edge=span(0,side)
  const x0=(side?d:w)/2,z0=(side?w:d)/2
  const parts=count
  for(let i=0;i<parts;i++){
    const u=2*i/parts-1,v=u+2/parts
    const a=slope(0,u,side),b=slope(0,v,side)
    m.quad(offset(a,-.137),offset(b,-.137),b,a,darkTile)
    m.quad(offset(a,-.194),offset(b,-.194),offset(b,-.137),offset(a,-.137),rafter)
    const p:V3=[x0*u,3.791,z0],q:V3=[x0*v,3.791,z0]
    m.quad(p,q,offset(b,-.193),offset(a,-.193),0x64513e,0,1,1,.657)
  }
  m.detail(()=>{
    // Scalloped drips rotate with the kick at the corners. The round
    // head projects beyond the lip of the pan tile below it.
    line(count+1,count*dx,x=>{
      const a=slope(0,(x-.5*dx)/edge,side),b=slope(0,(x+.5*dx)/edge,side)
      const tilt=Math.atan2(b[1]-a[1],dx)
      channel(m,x,row)
      sealDrip(m,offset(slope(0,x/edge,side),-.016,.009),dx*.444,tilt,true)
    })
    line(count,(count-1)*dx,x=>{
      const u=x/edge,e=slope(0,u,side),lip=offset(e,.012,.087)
      tileEnd(m,lip,null,null,.074,shade(row.lake,1.145),'sakura')
      barrel(m,x,row,lip,.074)
    })
    rafters(m,side,x0,z0)
  })
}

function tiles(m:Model,row:Row) {
  const {side,count:n,lake}=row
  const rows=side?lower:[...lower,...upper.slice(1)]
  const start=m.index()
  rows.forEach((t,j)=>{
    for(let i=0;i<=n;i++){
      const u=2*i/n-1,p=slope(t,u,side)
      const a=slope(t,u-.001,side),b=slope(t,u+.001,side)
      const c=slope(Math.max(0,t-.001),u,side),d=slope(Math.min(t+.001,side?join:1),u,side)
      const dx=(b[1]-a[1])/(b[0]-a[0])
      const dz=(d[1]-c[1]-dx*(d[0]-c[0]))/(c[2]-d[2])
      m.vertex(offset(p,j?-.024:0),unit(-dx,1,dz),lake,Skin.roof,across(p[0],row),courses(t,side))
      if(i&&j) {
        const k=start+j*(n+1)+i
        m.face(k-n-2,k-n-1,k)
        m.face(k-n-2,k,k-1)
      }
    }
  })
  eave(m,row)
}
// A round opening with a stepped stone lining. Also used for the round
// medallion on the arch below, with a different centre and surround.
export function roundel(m:Model,x:number,y:number,z:number,r:number,centre:number,border:number) {
  const n=24
  const pt=(i:number,radius:number,depth:number):V3=>
    [x+r*radius*Math.cos(i*TAU/n),y+r*radius*Math.sin(i*TAU/n),z+depth]
  for(let i=0;i<n;i++) {
    m.tri([x,y,z],pt(i,.809,0),pt(i+1,.809,0),centre)
    m.quad(pt(i,.8,0),pt(i,.86,.077),pt(i+1,.86,.077),pt(i+1,.8,0),relief)
    m.quad(pt(i,.86,.077),pt(i,1,.077),pt(i+1,1,.077),pt(i+1,.86,.077),border)
    m.quad(pt(i,1,.077),pt(i,1,-.04),pt(i+1,1,-.04),pt(i+1,1,.077),ashlar)
  }
}


function gable(m:Model) {
  const bottom=mid(join,true)-.057
  for(const sign of sides) {
    const edge=(t:number):V3=>{
      const d=deep*(1-t)
      return [sign*d,rakeHeight(d)-rakeLip(d),end]
    }
    for(let i=1;i<upper.length;i++) {
      const a=edge(upper[i-1]),b=edge(upper[i])
      const left=sign>0?b:a,right=sign>0?a:b
      m.quad([left[0],bottom,end],[right[0],bottom,end],right,left,cream,Skin.ashlar)
      const cap=(t:number)=>rakeLip(deep*(1-t))
      const p=offset(a,cap(upper[i-1])),q=offset(b,cap(upper[i]))
      // Bargeboard with a return onto the long slope. Carry both the
      // shadow lines and the stepped outside edge up to the ridge.
      const strip=(l:V3,r:V3,low:number,high:number,dx:number,dz:number,col:number)=>{
        const x=sign>0?r:l,y=sign>0?l:r
        m.quad(offset(x,low,dx),offset(y,low,dx),offset(y,high,dz),offset(x,high,dz),col,Skin.granite)
      }
      const l=sign>0?q:p,r=sign>0?p:q
      m.quad(offset(left,-.154,.094),offset(right,-.154,.094),offset(r,0,.094),offset(l,0,.094),ashlar,Skin.render)
      m.quad(offset(right,-.191,-.242),offset(left,-.191,-.242),offset(l,.003,-.242),offset(r,.003,-.242),ashlar)
      strip(p,q,0,.022,.12,-.266,coping)
      strip(p,q,-.109,-.078,.094,.128,0x867864)
      strip(p,q,-.078,.006,.128,.121,coping)
      strip(a,b,-.196,-.128,.165,.131,coping)
      strip(a,b,-.201,-.176,.021,.165,0x7f715f)
      strip(a,b,-.263,-.224,.051,.051,ashlar)
      strip(a,b,-.279,-.263,.009,.051,relief)
      m.detail(()=>{
        strip(a,b,-.321,-.297,.003,.033,0x756451)
        strip(a,b,-.297,-.279,.033,.033,cream)
        strip(a,b,-.415,-.333,.022,.021,0xc8bba7)
        strip(a,b,-.432,-.412,.026,.044,0x897962)
        strip(a,b,-.464,-.432,.009,.026,coping)
      })
    }
    const p=edge(join)
    m.box(p[0],p[1]-.32,end-.019,.19,.672,.226,ashlar,Skin.granite)
    m.box(p[0]+sign*.022,p[1]+.307,end-.021,.237,.111,.286,coping)
    const x=sign*.634,y=6.059
    roundel(m,x,y,end+.016,.303,0x1d2021,coping)
    m.detail(()=>{
      for(let j=-3;j<=3;j++){
        const v=j*.062
        m.box(x,y+v,end+.043,2*Math.sqrt(.247**2-v*v),.018,.036,0x5c5349)
      }
    })
  }
  m.box(0,base+rise-.733,end+.113,.379,.974,.27,relief)
  for(let i=0;i<3;i++)m.box(0,base+rise-.804+i*.146,end+.121,.399+.021*i,.127,.344,ashlar)
  m.box(0,base+rise-.307,end+.161,.442,.57,.348,ashlar)
  m.box(0,base+rise+.241,end+.144,.489,.087,.396,coping)
  m.box(0,base+rise+.323,end+.128,.426,.332,.346,relief)
}

function ridge(m:Model) {
  const h=base+rise
  m.box(0,h-.123,0,end*2,.642,.39,ashlar,Skin.render)
  m.box(0,h+.447,0,end*2,.054,.449,relief)
  m.box(0,h+.498,0,end*2,.088,.478,coping)
  for(const sign of sides) {
    m.at(sign*end,h-.026,0,sign>0?0:Math.PI,()=>cloud(m,1.134))
    m.box(sign*end,h+.23,0,.032,1.002,.656,relief)
    m.box(sign*end,h+1.201,0,.031,.076,.684,coping)
  }
}

export function sakuraGate(m:Model,gate=1) {
  towerWall(m,gate)
  m.box(0,3.521,0,w+.184,.434,d+.21,0x917c63)
  for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
    tiles(m,tileRow(gate,i))
    if(i%2===1)gable(m)
    else for(const s of sides){
      // Ridge and corner post are not on the same diagonal in plan.
      const angle=Math.atan2(half-end,deep*join),post=Math.atan2(half-w/2,deep-d/2)
      m.at(s*half,0,deep,s*angle,()=>hip(m,length,rim,s*Math.tan(angle-post)))
    }
  })
  ridge(m)
}
