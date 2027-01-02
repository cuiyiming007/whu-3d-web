import { Model,Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { arms8,edge8,north8,south8,depth8 } from './songyuanEightPlan.ts'

const tile=0x48596d,cap=0x8e918f,edge=0x334456,ridgeTrim=0x647383
const rise=5.622,over=1.273

function roofTile(m:Model,a:V3,b:V3,c:V3,d:V3,tone=tile){
  const k=m.index()
  const h=d[1]-a[1],run=a[2]-d[2],l=Math.hypot(run,h)
  for(const p of [a,b,c,d]){
    const v=p===c||p===d
    m.vertex(p,[0,run/l,h/l],tone,Skin.roof,p[0]*1.233,v?1.384*l:0)
  }
  m.face(k,k+1,k+2)
  m.face(k,k+2,k+3)
}

function rim(m:Model,w:number,d:number,h:number){
  m.box(0,h-.228,0,w-.631,.193,d-.631,0xd5cbb8,Skin.render)
  m.box(0,h-.063,0,w,.475,d,edge)
  m.detail(()=>m.box(0,h+.297,0,w+.064,.072,d+.064,ridgeTrim))
}

function spine(m:Model,x:number,l:number,step=false){
  const y=rise+.356
  m.box(x,y-.037,0,l,.326,.465,cap,Skin.weathered)
  m.box(x,y+.281,0,l,.115,.566,0x848889)
  if(step){
    // Three short setbacks above the continuous ridge, centered on the
    // entrance and not on the unequal pair of side wings.
    for(let i=0;i<3;i++){
      const w=7.713-1.027*i
      m.box(0,y+.378+i*.145,0,w,.171,.682,cap,Skin.weathered)
    }
  }
  m.detail(()=>{
    const n=Math.round(l/1.264)
    for(let i=0;i<n;i++){
      const u=x-l/2+(i+.5)*l/n
      m.box(u,y-.116,0,.081,.339,1.024,cap)
    }
  })
}

const profile=(t:number)=>.395+rise*t*(.891+.109*t)
// Two sloped bands frame a diamond air vent. Close the back of the
// recess well behind the reveal so the edge casts its own shadow.
function gable(m:Model,k:number,r:number,h:number,g:number){
  const y=g-1.714,w=.969,b=.496,z=r-.223
  const top:V3=[0,y+b,z],base:V3=[0,y-b,z]
  const peak:V3=[0,g,z],foot:V3=[0,h-.062,z]
  const stone=0xc4bfb3,plaster=0xb3b2ae
  for(const s of [-1,1]){
    const corner:V3=[s*k,h-.062,z],middle:V3=[s*w,y,z]
    const pitch:V3=[s*k*(g-y)/(g-h),y,z]
    m.quad(peak,pitch,middle,top,plaster,Skin.render)
    m.quad(middle,pitch,corner,base,plaster,Skin.render)
    m.tri(base,corner,foot,plaster,Skin.render)
    for(const p of [top,base]){
      const rear:V3=[0,p[1],z-.412],q:V3=[s*w,y,z-.412]
      m.quad(p,middle,q,rear,0x686960,Skin.washed)
      m.tri(q,rear,[0,y,z-.412],0x282e33)
      m.beam(p,middle,.079,stone,5)
    }
    m.beam([0,g,r],[s*k,h,r],.258,stone,4)
    m.beam([0,g-.307,r],[s*(k-.633),h+.019,r],.107,edge,4)
  }
  m.box(0,h-.065,r-.109,k*2,.186,.456,stone,Skin.washed)
}

function arm(m:Model,w:number,d:number,x:number){
  const a=w/2+over,b=d/2+over,p=4.042,r=b-p
  const t0=p/a,h=profile(t0),k=a-p
  rim(m,2*a,2*b,0)
  for(const s of [0,Math.PI])m.at(0,0,0,s,()=>{
    // Smaller lower slope closes off the triangular end of each roof.
    roofTile(m,[-a,.395,b],[a,.395,b],[k,h,r],[-k,h,r])
    const g=profile(1)
    gable(m,k,r,h,g)
    for(const side of [-1,1]){
      m.beam([side*a,.438,b],[side*k,h+.072,r],.104,ridgeTrim,6)
      m.beam([side*k,h+.072,r],[0,g+.072,r],.126,edge,6)
      m.beam([side*(k-.303),h,r+.141],[0,g-.196,r+.141],.07,0x59504a,6)
    }
    m.at(0,0,0,Math.PI/2,()=>{
      const steps=[0,t0/2,t0,.576,.802,1]
      const pt=(t:number,s:number):V3=>[s*(b-Math.min(p,t*a)),profile(t),a*(1-t)]
      // From across the lawn two small patches of red tile are visible
      // behind the grey ridge, both facing the enclosed court.
      const face=s===0?1:-1,inside=x*face<0
      const join=(t:number):V3=>[face*(north8+south8+depth8)/2,profile(t),a*(1-t)]
      for(let i=1;i<steps.length;i++){
        const u=steps[i-1],v=steps[i]
        if(!inside)roofTile(m,pt(u,-1),pt(u,1),pt(v,1),pt(v,-1))
        else{
          roofTile(m,pt(u,-1),join(u),join(v),pt(v,-1),face<0?0xb45b39:tile)
          roofTile(m,join(u),pt(u,1),pt(v,1),join(v),face>0?0xb45b39:tile)
        }
      }
    })
  })
  m.at(0,0,0,Math.PI/2,()=>spine(m,0,2*r+.294))
}

export function eightRoof(m:Model){
  for(const {x,w} of arms8)
    m.at(x,edge8,(south8+north8)/2,0,()=>arm(m,w,north8-south8,x))
  const a=depth8/2+over,left=arms8[0],right=arms8[1]
  m.at(0,edge8,-depth8/2,0,()=>{
    const u=left.x+left.w/2,v=right.x-right.w/2
    m.at((v+u)/2,0,0,0,()=>rim(m,v-u+.148,2*a,0))
    for(const s of [0,Math.PI])m.at(0,0,0,s,()=>{
      const sign=s===0?1:-1
      const pt=(t:number,k:number):V3=>{
        const side=sign*k
        const b=side>0?right:left
        // Intersect the pitches of the three ranges at the valleys.
        return [sign*b.x-k*(1-t)*(b.w/2+over),profile(t)+.013,(1-t)*a]
      }
      for(let i=0;i<5;i++){
        const u=i/5,v=(i+1)/5
        roofTile(m,pt(u,-1),pt(u,1),pt(v,1),pt(v,-1))
      }
    })
    spine(m,(right.x+left.x)/2,right.x-left.x,true)
  })
}
