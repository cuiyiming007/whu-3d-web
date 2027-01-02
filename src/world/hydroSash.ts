import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { shade } from './math.ts'

const iron=0x272f30, bar=0x404648, rim=0x81796a
const sill=1.545, height=2.782

/** Thin wire, a hand's breadth in front of the sash. Each strand ends
 * at the frame. Use two shared triangles per strand so a viewer on the
 * terrace can see the glass behind it through real openings. */
function lattice(m:Model,w:number,h:number,z:number,n:number,rows:number,wire:number,color:number){
  const a=w/n,b=h/rows,r=wire*.5
  for(const s of sides){
    const d=z+s*.001
    for(let k=1-rows;k<n;k++){
      const j=Math.max(0,-k),t=Math.min(rows,n-k)
      const x0=s*((j+k)*a-w/2),x1=s*((t+k)*a-w/2)
      m.quad([x0-r,b*j,d],[x0+r,b*j,d],[x1+r,b*t,d],[x1-r,b*t,d],color)
    }
  }
}

function guard(m:Model,back:boolean){
  const w=back?2.649:2.205,z=back?.129:.023
  m.detail(()=>{
    for(const s of sides){
      m.box(s*w/2,sill-.021,z,.038,height+.052,.035,iron)
      if(back)for(let i=0;i<6;i++)m.box(s*(w*.5+.045),sill+.283+.445*i,z*.5,.133,.021,z+.026,bar)
    }
    for(let i=0;i<4;i++){
      const y=sill+i*height/3
      m.box(0,y-.018,z,w,.036,.044,iron)
      m.wall(0,y+.006,z+.024,w,.008,bar)
    }
    if(back)m.at(0,sill,0,0,()=>lattice(m,w,height,z-.025,22,22,.008,0x484a44))
  })
}

/** Square ventilation holes in the plinth have a fret behind a bevelled frame. */
export function airBrick(m:Model,x:number,z:number){
  const y=.519
  m.wall(x,y-.022,z,.461,.394,0x5a564d)
  m.wall(x,y,z+.004,.413,.348,0x1f2d2d)
  m.detail(()=>m.at(x,y,z,0,()=>{
    lattice(m,.411,.346,.019,3,3,.027,0x475b52)
    lattice(m,.411,.346,.023,3,3,.011,0x82897a)
    m.box(0,-.036,.011,.479,.034,.05,cement)
  }))
}

function casement(m:Model,back:boolean,j:number) {
  const width=back?2.463:2.19,b=sill,h=height,frame=back?-.113:-.161
  const c=[0x394d4f,0x3f5151,0x43555b,0x2e4145,0x4d6163,0x465858]
  m.wall(0,b,frame-.012,width+.044,h,iron)
  // Six lights across, seven high. The tree line on the upper lights
  // is broken up by the separate steel ventilators.
  const w=width-.067,dx=w/6,t=(h-.069)/7
  for(let i=0;i<6;i++){
    const x=(i-2.5)*dx
    const n=(j*5+i+72)%6,col=c[n]
    const f=b+.031
    m.wall(x,f,frame,dx,3*t,col,Skin.glass,1,3,.72)
    m.wall(x,f+3*t,frame,dx,2*t,shade(col,.77),Skin.glass,1,2)
    m.wall(x,f+5*t,frame,dx,2*t,n===1||n===5?0x719198:0x516467,Skin.glass,1,2)
  }
  m.detail(()=>{
    for(let i=0;i<=6;i++){
      const x=(i-3)*dx,s=i%2?.025:.046
      m.box(x,b,frame+.014,s,h,.054,iron)
      m.wall(x+s*.277,b,frame+.043,.008,h,bar)
    }
    for(let i=0;i<=7;i++){
      const y=b+.031+i*t,k=i===1||i===3||i===5
      m.box(0,y-.024,frame+.029,width,k?.058:.033,k?.063:.045,iron)
      if(k)m.wall(0,y+.014,frame+.063,width,.017,bar)
    }
  })
  guard(m,back)
}

// The hooked ends of the lintel sit just ahead of the inset reveal.
function lintel(m:Model,w:number){
  const t=sill+height,x=w/2
  m.box(0,t+.018,-.032,w+.283,.217,.361,limestone,Skin.washed,.8)
  m.box(0,t+.234,-.007,w+.364,.052,.357,cement)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*(x-.041),t-.091,.073,.121,.193,.15,weathered)
      m.box(s*(x-.087),t-.024,.092,.155,.168,.121,cement)
      m.box(s*(x-.147),t+.079,.099,.117,.081,.107,limestone)
    }
  })
}

export function headerBrackets(m:Model,width:number,count:number) {
  m.wall(0,4.76,.056,width+.125,.495,0x554d42,Skin.render)
  m.box(0,4.701,.044,width+.213,.067,.139,cement)
  m.detail(()=>{
    const a=width/count
    line(count,width-a,x=>{
      m.box(x,4.827,.137,.183,.357,.272,weathered,Skin.granite,.8)
      m.box(x,4.969,.126,.237,.146,.428,0x95856f)
      m.box(x,5.067,.125,a*.843,.174,.221,cement,Skin.granite)
      for(const s of sides){
        m.box(x+s*a*.31,4.931,.12,a*.191,.174,.177,weathered)
        m.box(x+s*a*.38,4.969,.23,a*.184,.086,.191,cement)
      }
      m.box(x,5.086,.323,.157,.163,.366,weathered)
      m.wall(x,5.093,.511,.155,.087,cement)
    })
  })
}

/** The entrance posts are shared with the adjacent bay. Keep their
 * centre clear for the cast-iron downpipe that runs behind the bases. */
export function pilaster(m:Model,x:number){
  const w=.279
  m.box(x,1.299,.023,w,4.032,.336,limestone,Skin.washed,.849)
  m.box(x,1.277,.076,w+.133,.122,.423,cement,Skin.granite)
  m.box(x,1.383,.102,w+.077,.088,.387,limestone,Skin.granite)
  m.box(x,4.507,.068,w+.045,.744,.427,cement,Skin.washed)
  m.detail(()=>{
    m.box(x,1.461,.143,w+.033,.054,.235,cement)
    m.box(x,4.393,.102,.164,.245,.258,rim)
    for(let k=0;k<3;k++)m.box(x,4.434+k*.059,.219,.127+.012*k,.033,.09+k*.029,limestone)
    m.box(x,4.617,.165,w+.024,.114,.271,limestone)
    m.box(x,5.121,.171,w+.081,.155,.323,weathered)
  })
}

export function waterBay(m:Model,pitch:number,j:number,back:boolean) {
  const w=back?2.471:2.198,t=sill+height
  // Set the glass behind a return on all four sides. Near the ends
  // a substantial part of the outer light disappears in raking views.
  for(const s of sides){
    const gap=(pitch-w)*.5
    m.box(s*(w+gap)*.5,1.326,-.092,gap,t-1.314,.279,0xb3a38c,Skin.washed,.893)
    m.detail(()=>m.box(s*(w+.076)*.5,1.491,.021,.073,t-1.49,.168,limestone,Skin.granite))
    pilaster(m,s*(pitch-.573)*.5)
  }
  m.box(0,1.313,-.011,w+.214,sill-1.312,.425,limestone,Skin.granite)
  m.box(0,t,-.119,pitch,.359,.311,0xc7b79d,Skin.washed)
  lintel(m,w)
  casement(m,back,j)
  headerBrackets(m,2.681,4)
  airBrick(m,back?.114:.273,.209)
}

export function highRibbon(m:Model,back:boolean){
  const w=56.22,y=5.907,z=.007,h=.968,n=79,step=55.916/n
  m.box(0,5.724,-.101,w,.208,.304,weathered,Skin.granite)
  m.box(0,y+h,-.099,w,.409,.298,limestone,Skin.washed,.81)
  m.box(0,y+h+.115,-.012,w,.093,.187,cement,Skin.granite)
  line(n,step*(n-1),(x,i)=>{
    const lit=(i*7+3)%11
    m.box(x-step*.5,y,-.058,.107,h,.207,limestone,Skin.render)
    m.wall(x,y,z,step-.089,h,iron)
    m.wall(x,y+.031,z+.011,step-.132,h-.061,
      lit===2?0x8d9fa1:lit===7?0x597277:back?0x455254:0x465658,Skin.glass,2,2,.74)
    m.detail(()=>{
      m.box(x,y+.031,z+.017,.024,h-.061,.037,iron)
      m.box(x,y+h*.5-.016,z+.026,step-.097,.031,.043,bar)
      m.box(x,y-.024,.007,step-.062,.082,.195,limestone)
      m.box(x,y+h-.022,-.043,step-.049,.07,.267,cement)
      if(i%4===0)m.box(x-step*.5,y+h,-.013,.107,.301,.204,limestone)
    })
  })
  for(const s of sides)m.box(s*27.997,y,-.082,.211,h,.319,limestone)
}
