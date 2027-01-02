import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lerp, shade, type V3 } from './math.ts'
import { gymHip } from './gymHip.ts'
import { roofPanel, shift, tiledSlope, type Slope } from './heritageRoof.ts'
import { highWindows, clerestoryEnd } from './gymClerestory.ts'
import { tileEnd } from './roofOrnaments.ts'
import { highlight } from './heritage.ts'
import { gymSection } from './gymPlan.ts'
import { gymGable } from './gymGable.ts'

const stucco=0xe2dbcb, blue=0x278591
const {half,span,lantern,spring,ridge,levels,eaves,lowerLight,upperLight,waist}=gymSection
const [foot,middle,top]=eaves,[eave,y2,y1]=levels,over=foot-span
const stations=[0,5.243,top,9.586,span]
const heights=[14.343,12.367,10.964,8.929,spring]

// Outside the two rows of lights the tiles change pitch along the arch
// frames. Each short eave between sections continues right to the gable.
function arch(z:number){
  const k=Math.max(1,stations.findIndex(t=>t>=Math.abs(z)-1e-5))
  const t=(Math.abs(z)-stations[k-1])/(stations[k]-stations[k-1])
  return lerp(heights[k-1],heights[k],t)
}

function sidePanels(m:Model) {
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    for(const sign of sides){
      const l=sign<0?-half:lantern,r=sign<0?-lantern:half
      const p=(x:number,z:number):V3=>[x,arch(z),z]
      // Tile axes continue into the next facet at every change in
      // pitch. The laps along the three ridges sit above actual rolls.
      const n=21,scale=n/((r-l)*3.24)
      const slope:Slope=(t,u)=>p(lerp(l,r,(u+1)/2),lerp(b,a,t))
      roofPanel(m,slope,[0,1],shade(blue,1.041),1,{origin:l,scale,run:0})
      if(i>1){
        m.beam(p(l,a),p(r,a),.066,0x206872,6)
        m.detail(()=>line(n,(r-l)*(n-1)/n,x=>{
          const u=(l+r)/2+x
          m.beam(p(u,a),[u,arch(a)+.096,a-.189],.065,0x418f91,5)
        }))
      }
    }
  }
  const skirt:Slope=(t,u)=>{
    const z=lerp(span,lowerLight,t)
    return [lantern*u,arch(z),z]
  }
  roofPanel(m,skirt,[0,1],blue,1,{origin:-lantern,scale:93/(2*lantern*3.24),run:0})
}

const joints=[0,.118,.256,.423,.67,.81,1]
// Above the high windows a thin, pale concrete lip projects only a few
// decimetres. Keeping it separate from the full-depth lower eave leaves
// the top rails of the glazing clear of the short rafter tails.
function windowHood(m:Model,p:Slope,reach:number){
  const rolls=93,step=2*lantern/rolls,segments=22
  roofPanel(m,p,joints,blue,segments,{origin:-lantern,scale:1/(step*3.24),run:0})
  for(let i=0;i<segments;i++){
    const a=p(0,2*i/segments-1),b=p(0,2*(i+1)/segments-1)
    const l=shift(a,-.112),r=shift(b,-.112)
    m.quad(l,r,b,a,stucco,Skin.washed)
    m.quad(shift(l,-.013,-reach),shift(r,-.013,-reach),r,l,0xc6bcaa,Skin.render)
    m.beam(l,r,.019,highlight,4)
  }
  m.detail(()=>{
    for(let i=0;i<rolls;i++){
      const u=(i+.5)*2/rolls-1
      const tip=p(0,u),[x,y,z]=tip
      tileEnd(m,tip,p(0,u-1/rolls),p(.031,u),step*.302,blue)
      m.box(x,y-.187,z-reach/2-.044,.112,.078,reach-.044,0xe2d9c9,Skin.render)
    }
  })
}

function tier(m:Model,y:number,z:number,end:number,height:number){
  m.at(0,y,0,0,()=>{
    const p:Slope=(t,u)=>[lantern*u,height*(.97*t+.03*t*t)+.071*u**12*(1-t)**2,lerp(z,end,t)]
    windowHood(m,p,z-(z===top?upperLight:lowerLight))
    for(const s of sides){
      const pt=(t:number,dy:number):V3=>{
        const [x,v,z]=p(t,s)
        return [x,v+dy,z]
      }
      const edge=(u:number):V3=>[s*lantern,arch(u)-y-.126,u]
      // Intersect each change in roof pitch. Connecting only the ends
      // leaves triangular holes alongside the clerestory cheeks.
      const cuts=[...stations.filter(d=>d>end&&d<z),...joints.map(t=>lerp(z,end,t))].sort((a,b)=>b-a)
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i]
        const l=(z-a)/(z-end),r=(z-b)/(z-end)
        const wall=[edge(a),edge(b),pt(r,.138),pt(l,.138)]
        if(s<0)wall.reverse()
        m.quad(wall[0],wall[1],wall[2],wall[3],stucco,Skin.render,1,1)
      }
      for(let i=1;i<joints.length;i++){
        const a=joints[i-1],b=joints[i]
        m.beam(pt(a,.102),pt(b,.102),.126,highlight,4)
      }
      clerestoryEnd(m,s,z,arch(z)-y-.075,z===top)
    }
  })
}

export function gymRoof(m:Model){
  const shed=(length:number,depth:number):Slope=>(t,u)=>[
    u*(length+over*(1-t)),(spring-eave)*(.36*t+.64*t*t)+.671*Math.abs(u)**7*(1-t)**3,
    depth+over*(1-t)]
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>{
      m.at(0,eave,0,0,()=>{
        const p=shed(half,span)
        tiledSlope(m,p,joints,blue,30,0xe0d7c2,false,'gym')
        for(const side of sides)gymHip(m,t=>p(t,side))
      })
      sidePanels(m)
      highWindows(m,arch(lowerLight),lowerLight,y2-arch(lowerLight))
      highWindows(m,waist,upperLight,y1-waist,true)
      tier(m,y2,middle,upperLight,waist-y2)
      tier(m,y1,top,0,ridge-y1)
    })
    m.at(s*half,0,0,s*Math.PI/2,()=>{
      gymGable(m)
      m.at(0,eave,0,0,()=>tiledSlope(m,shed(span,0),joints,blue,20,0xe1d7c2,false,'gym'))
    })
  }
  spine(m)
}

// A flat cap on three levels, with a short raised panel at the centre.
// At each end the outer section drops over the lower return of the roof.
function spine(m:Model){
  const cap=(x:number,w:number,y:number,d:number)=>{
    m.box(x,14.277,0,w,y-14.357,d,stucco,Skin.washed)
    m.box(x,y-.08,0,w,.08,d+.053,highlight,Skin.washed)
  }
  cap(0,2*lantern,15.157,.334)
  cap(0,3.743,15.342,.411)
  for(const s of sides){
    cap(s*2.119,.547,15.258,.423)
    cap(s*lantern,.563,15.392,.615)
    cap(s*(half+lantern)*.5,half-lantern,14.812,.327)
    for(const x of [lantern+.503,half-.802])cap(s*x,.667,14.971,.399)
    cap(s*(half-.135),.647,15.215,.449)
    m.detail(()=>{
      m.column(s*half,15.157,0,.017,.958,0x776d5b,6,.008,Skin.metal)
      m.column(s*half,15.202,0,.043,.133,0x706759,8,.018,Skin.metal)
      m.box(s*lantern,14.962,0,.608,.046,.681,highlight)
      m.box(s*2.119,14.924,0,.389,.164,.447,0xc6bdab,Skin.washed)
    })
  }
}
