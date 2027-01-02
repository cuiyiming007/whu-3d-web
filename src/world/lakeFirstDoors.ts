import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { fourthLevel, jointLevel, jointSteps, jointApron, apronX, apronZ, apronCorner } from './lakeDormPlan.ts'
import type { V3 } from './math.ts'

const slab=0xc2b7a4,iron=0xadaeaa,paint=0xd9cfc2,white=0xefece4
const dark=0x413c39,maroon=0x673a31,glazing=0x425255,greyFrame=0xc4c6c0,concreteTone=0xb1a899

// The folding screen at units 1 and 2 stops short of the centre.
// Cross braces occur in three bands. The top light is a separate grille.
function accordion(m:Model,a:number,b:number,n:number,y:number,h:number,bands:number){
  const w=(b-a)/n
  for(let j=0;j<=n;j++)m.box(a+j*w,y,.212,.022,h,.037,iron,Skin.metal)
  for(let j=0;j<bands;j++){
    const v=y+h*(j+.5)/bands
    const r=Math.min(.147,h*.236)
    for(let i=0;i<n;i++)for(const k of sides)
      m.beam([a+i*w,v-k*r,.223],[a+(i+1)*w,v+k*r,.225],.009,0xc9c8bd,4)
  }
}

function westSteps(m:Model){
  const {n,rise,run,edge,half,x,toe}=jointSteps,d=run/n,w=2*half
  m.platform(x,-2.882,edge/2-.03,w,2.882,edge+.06,slab,Skin.render,0xb3a99d,Skin.paving)
  for(let i=0;i<n;i++){
    const v=edge+(i+.5)*d,y=-(i+1)*rise
    m.box(x,-2.843,v,w,2.843+y+rise-.009,d,0xa99685,Skin.granite)
    m.box(x,y+rise-.029,v+.013,w+.022,.029,d+.026,0xd6c8b4,Skin.granite)
    m.wall(x,y+.016,v+.5*d+.003,w,.027,0x938474)
  }
  const foot=edge+run
  for(const s of sides){
    const u=x+s*half
    const p=(a:number,b:number,y:number):V3=>[u+a*.099,y,b]
    const cap=(v:number,t:number,y:number,h:number)=>{
      for(const k of sides)
        m.quad(p(k,v,-2.842),p(k,t,-2.842),p(k,t,h),p(k,v,y),slab,Skin.render)
      m.quad(p(-1,t,h),p(1,t,h),p(1,v,y),p(-1,v,y),paint,Skin.granite)
      m.quad(p(-1,t,-2.842),p(1,t,-2.842),p(1,t,h),p(-1,t,h),slab,Skin.render)
    }
    cap(0,edge,.882,.882)
    cap(edge,foot+.086,.882,.882-rise*n)
  }
  // The apron follows the slope of the path. A short vertical return
  // along each side closes the joint to the hill.
  const a=x-half,b=x+half
  const q=(u:number,t:number,h=0):V3=>[u,jointApron(u,t)-jointLevel+h,foot+t*toe]
  m.quad(q(a,1),q(b,1),q(b,0),q(a,0),0xc5b7a5,Skin.paving,w,toe)
  for(const u of [a,b])m.quad(q(u,0,-.92),q(u,1,-.92),q(u,1),q(u,0),slab,Skin.render)
  m.quad(q(a,1,-.56),q(b,1,-.56),q(b,1),q(a,1),slab,Skin.granite)
}

function roundBoard(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/400,c.canvas.height/400)
  c.beginPath()
  c.arc(200,200,196,0,Math.PI*2)
  c.fillStyle='#f1ece4'
  c.fill()
  c.fillStyle='#9c2528'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='700 79px "Noto Sans CJK SC",sans-serif'
  c.fillText('湖滨1舍',200,151,316)
  c.fillText('1、2单元',200,255,315)
}
function blueBoard(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/614,c.canvas.height/388)
  c.lineWidth=7
  c.strokeStyle=c.fillStyle='#f6f8f3'
  c.strokeRect(14,14,586,360)
  c.font='600 35px "Noto Sans CJK SC",sans-serif'
  c.textAlign='center'
  c.fillText('武汉大学学生宿舍',309,74,506)
  c.font='700 103px "Noto Sans CJK SC",sans-serif'
  c.fillText('湖滨',162,241)
  c.fillText('舍',497,241)
  c.fillStyle='#dc434b'
  c.font='700 170px sans-serif'
  c.fillText('1',355,245)
  c.fillStyle='#f6f8f3'
  c.font='600 60px "Noto Sans CJK SC",sans-serif'
  c.fillText('四 单 元',307,331)
}

// Both boards are on returns at right angles to the entrance, away
// from the centre of the stairwell windows above the concrete slab.
export function firstReturn(m:Model,west:boolean){
  m.at(0,west?jointLevel:fourthLevel,0,0,()=>{
    if(west){
      m.ellipsoid(-.603,2.516,.051,.292,.292,.039,0xafa69b,24,5)
      m.label(-.603,2.516,.101,.584,.584,'湖滨1舍\n1、2单元','#971f23','transparent',undefined,roundBoard)
    }else{
      m.wall(-.182,.946,.037,.925,1.541,white)
      m.wall(-.182,1.022,.046,.811,1.4,0x4f595e,Skin.glass,2,1)
      m.wall(-.182,2.073,.058,.824,.073,greyFrame)
      m.box(1.503,2.459,.047,.743,.497,.092,0x1b4484,Skin.lacquer)
      m.label(1.503,2.703,.106,.734,.484,'湖滨1舍','#fdf9eb','transparent',undefined,blueBoard)
      m.box(-1.342,1.033,.093,.354,.497,.235,0x884433,Skin.metal)
      m.wall(-1.342,1.147,.22,.248,.314,0xa6998e,Skin.glass)
    }
    m.detail(()=>{
      for(let i=0;i<4;i++)m.wall(0,.746+i*1.061,.021,west?2.5:3.89,.013,0x8a7871)
      const u=west?-.311:1.006
      m.beam([u,3.613,.061],[u,3.793,.361],.023,iron,5)
      m.box(u,3.745,.418,.17,.111,.337,0xdedbd3,Skin.metal)
      m.box(u,3.764,.418,.212,.059,.401,white,Skin.metal)
    })
  })
}

function panel(m:Model,c:number,w:number,t:number,h:number,col:number){
  m.box(c,-.123,.031,w+.08,h+.152,.083,col,Skin.metal)
  m.wall(c,.046,.084,w-.054,h-.113,col===maroon?0x2b2628:glazing,Skin.glass,4,1)
  m.box(c,t,.096,w+.023,.062,.029,col,Skin.metal)
  for(const v of [-.275,0,.275]){
    m.box(c+v*w,.011,.108,.049,v===0?t:h-.029,.082,col,Skin.metal)
  }
  m.detail(()=>{
    for(const s of sides){
      m.box(c+s*w*.149,t-.117,.123,.273*w,.057,.031,col,Skin.metal)
      m.box(c+s*.096,.819,.151,.021,.523,.081,iron,Skin.metal)
    }
  })
}

export function jointEntrance(m:Model){
  m.at(0,jointLevel,0,0,()=>{
    westSteps(m)
    panel(m,.325,2.881,2.045,2.718,maroon)
    m.box(.219,2.896,.747,5.485,.403,1.563,0xa59a8f,Skin.weathered,.822)
    m.box(.213,2.884,.774,5.454,.044,1.536,greyFrame,Skin.render)
    m.ellipsoid(.353,3.084,1.548,.237,.226,.039,0xc6ae77,28,6)
    m.column(.361,2.833,1.173,.124,.054,0x858179,10)
    for(const x of [-2.068,2.649])m.box(x,0,.122,.318,2.923,.367,slab,Skin.render)
    m.detail(()=>{
      accordion(m,-1.124,-.602,9,.014,2.037,3)
      accordion(m,.597,1.767,11,.014,2.037,3)
      accordion(m,-1.124,1.767,24,2.088,.596,2)
      for(const u of [-1.124,1.767])m.box(u,0,.213,.033,2.697,.07,iron,Skin.metal)
      for(const h of [2.035,2.687])m.box(.32,h,.209,2.928,.045,.083,iron,Skin.metal)
      for(const s of sides)for(let j=0;j<2;j++)m.wall(s*1.928,.763+j*1.063,.022,1.381,.015,0x917f71)
      m.wall(-1.339,1.458,.092,.253,.371,white)
      m.wall(-1.339,1.793,.099,.259,.073,0xb84442)
    })
  })
}

function lowApron(m:Model){
  const q=(i:number,j:number,k=0):V3=>[apronX[i],apronCorner(i,j)-fourthLevel+k,apronZ[j]]
  const nx=apronX.length-1,nz=apronZ.length-1
  for(let i=0;i<nx;i++){
    for(let j=0;j<nz;j++){
      const w=apronX[i+1]-apronX[i],h=apronZ[j+1]-apronZ[j]
      // Whole courses per panel, so staggered joints meet along each seam.
      m.folded(q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j),0xb6b59d,Skin.slip,w/(.24*4.89),h/(.12*15.67))
    }
    m.quad(q(i,nz,-.49),q(i+1,nz,-.49),q(i+1,nz),q(i,nz),slab,Skin.granite)
    m.quad(q(i,0,-.62),q(i+1,0,-.62),q(i+1,0),q(i,0),slab,Skin.granite)
  }
  for(const i of [0,nx])for(let j=0;j<nz;j++)
    m.quad(q(i,j,-.42),q(i,j+1,-.42),q(i,j+1),q(i,j),slab,Skin.granite)
}

export function fourthEntrance(m:Model){
  m.at(0,fourthLevel,0,0,()=>{
    lowApron(m)
    panel(m,.772,3.267,2.019,2.54,dark)
    m.box(.238,2.926,.816,6.626,.533,1.751,0xb2a69b,Skin.weathered)
    m.box(.238,2.871,.824,6.615,.055,1.738,greyFrame,Skin.render)
    for(const u of [-1.109,2.636])m.box(u,-.618,.2,.39,3.497,.498,paint,Skin.render)
    m.box(.772,-1.027,.276,3.313,1.073,.629,0xac9c88,Skin.granite)
    m.detail(()=>{
      m.box(.782,2.474,.095,3.258,.413,.118,concreteTone,Skin.render)
      line(5,3.121,x=>m.wall(x+.788,2.491,.162,.017,.388,0x85796c))
      m.box(-1.654,.06,.25,.666,1.938,.492,0x929997,Skin.metal)
      m.wall(-1.654,.92,.502,.498,.835,0x64838a,Skin.glass,1,1)
      m.box(2.069,1.146,.12,.248,.45,.059,white,Skin.render)
      m.wall(2.069,1.536,.156,.249,.078,0xa9352a)
    })
  })
}
