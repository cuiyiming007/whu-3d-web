import { Model, Skin } from './mesh.ts'
import { boundsOf, distToSegment, inside, lerp, random, shade, type V2, type V3 } from './math.ts'
import type { CampusData, Relief } from './terrain.ts'
import { strip, surfaceArea } from './planting.ts'
import { kunpengStone } from './kunpengStone.ts'
import { KUNPENG, SQUARE_PAVING, levels, landings, flights, walls, extraBeds,
  links, linkPoint, returnSteps, squareBeds, rearTreads } from './kunpengPlan.ts'
import { squarePath } from './trails.ts'
import { sides } from './details.ts'
import { lamp, visitor } from './grounds.ts'
import type { WalkingSurface } from './walking.ts'

const stone=0xd3cbbe, cap=0xe3ddd0, granite=0xbcb5a9, mortar=0x918d83
const [ground,low,middle,high,top]=levels
const start=ground-.24

// Clad each change of level in jointed courses of light grey granite.
function facing(m:Model,a:V2,b:V2,y:number,hue:number,base=start) {
  const [x,z]=a,[u,v]=b,len=Math.hypot(u-x,v-z)
  if(len<.01)return
  const p=(t:number,h:number):V3=>[lerp(x,u,t),h,lerp(z,v,t)]
  m.quad(p(0,base),p(1,base),p(1,y),p(0,y),hue,0,1,1,.74)
  m.detail(()=>{
    const count=Math.max(1,Math.round(len/1.04))
    for(let i=1;i<count;i++)m.beam(p(i/count,base),p(i/count,y),.007,mortar,4)
    for(let h=y-.47;h>base;h-=.47)m.beam(p(0,h),p(1,h),.006,mortar,4)
  })
}
function block(m:Model,poly:V2[],height:number,colour:number,skin=0,wall=granite) {
  m.polygon(poly,height,colour,skin)
  poly.forEach((a,i)=>facing(m,a,poly[(i+1)%poly.length],height,wall))
}

function flight(m:Model,w:number,run:number,n:number,a:number,b:number) {
  const d=run/n
  for(let i=0;i<n;i++){
    const y=lerp(a,b,(i+1)/n),v=-i*d
    m.box(0,start,v-d/2,w,y-start,d+.003,i%2?0xd2cbbb:stone,0,.76,true)
    m.box(0,y-.044,v,w+.016,.044,.046,cap)
    m.detail(()=>{
      const count=Math.ceil(w/1.1)
      for(let j=1;j<count;j++) {
        const u=w*(j/count-.5)
        m.box(u,y-.001,v-d/2,.009,.003,d,mortar)
        m.wall(u,lerp(a,b,i/n),v+.004,.009,(b-a)/n,mortar)
      }
    })
  }
}
function terraces(m:Model) {
  for(const {level,outline} of landings)block(m,outline,levels[level],0xdcd2c2,Skin.paving)
  for(const {level,left,right,foot,head,count} of flights)
    m.at((left+right)/2,0,foot,0,()=>flight(m,right-left,foot-head,count,levels[level-1],levels[level]))
  const a=returnSteps
  m.at(a.right,0,(a.back+a.front)/2,Math.PI/2,()=>flight(m,a.front-a.back,a.right-a.left,a.count,high,top))
  // Four risers at a time with a flat stone landing between each run.
  const ends=[0,...rearTreads.map(s=>s.from),1]
  for(let j=1;j<ends.length;j++) {
    const a=ends[j-1],b=ends[j],h=linkPoint(0,b,0)[1]
    const p=(t:number,s:number):V2=>{
      const [x,,z]=linkPoint(0,t,s)
      return [x,z]
    }
    block(m,[p(a,0),p(a,1),p(b,1),p(b,0)],h,stone,Skin.paving)
    if(j>1) {
      const [x,z]=p(a,0),[u,v]=p(a,1)
      m.beam([x,h,z],[u,h,v],.029,cap,4)
    }
  }
  for(let i=1;i<links.length;i++) {
    const p=(t:number,s:number):V3=>[...linkPoint(i,t,s)]
    const bl=p(0,0),br=p(0,1),fl=p(1,0),fr=p(1,1)
    m.quad(fl,fr,br,bl,stone,Skin.paving,fr[0]-fl[0],fr[2]-br[2])
    for(const [a,b] of [[bl,fl],[fr,br]])m.quad([a[0],start,a[2]],[b[0],start,b[2]],b,a,granite)
  }
  const heights=[ground+1.48,high+.12,top+.49,top+1.47]
  for(const [i,outline] of walls.entries()){
    const {x,z,width,depth}=boundsOf(outline),y=heights[i]
    m.box(x,start,z,width,y-start,depth,i===3?0xbfb7a8:stone,0,.87,true)
    m.box(x,y-.044,z,width+.02,.05,depth+.02,cap)
  }
  // The name is on the low garden wall facing the forecourt, not the stele.
  m.label(-5.14,ground+1.127,10.057,4.27,.648,'鯤　鵬　廣　場','#145d5c','transparent')
  m.detail(()=>{
    for(let x=-7.38;x< -1.5;x+=.947)m.wall(x,ground+.19,10.043,.009,1.24,0xaca797)
    m.wall(-4.7,ground+.794,10.044,6.6,.012,0xaca797)
    // Fine vertical rows on the separate memorial slab behind the lamp.
    for(let i=0;i<38;i++)for(let j=0;j<13;j++) {
      if((i*7+j*3)%29===0)continue
      m.wall(-3.075+i*.069,top+.21+j*.085,-3.546,.021,.059,0x998f80)
    }
  })
}

function bed(m:Model,outline:V2[],height:number,foliage:number,seed:number,dense=false) {
  const rand=random(seed),{l,r,n,s}=boundsOf(outline)
  block(m,outline,height-.032,foliage,Skin.lawn,stone)
  for(let j=0;j<outline.length;j++) {
    const [u,v]=outline[j],[a,b]=outline[(j+1)%outline.length]
    const length=Math.hypot(a-u,b-v),angle=Math.atan2(v-b,a-u)
    m.at((a+u)/2,height,(v+b)/2,angle,()=>{
      m.box(0,-.132,0,length+.15,.132,.202,cap,0,.91)
      m.detail(()=>{
        const k=Math.round(length/1.08)
        for(let i=1;i<k;i++)m.box(length*(i/k-.5),-.003,0,.011,.005,.204,0xb6ae9e)
      })
    })
  }
  m.detail(()=>{
    const pitch=dense?.335:.55
    for(let u=l+.26;u<r;u+=pitch)for(let v=n+.25;v<s;v+=pitch) {
      const x=u+.1*rand(),z=v+.1*rand()
      if(!inside(outline,x,z)||outline.some((p,j)=>distToSegment(x,z,p,outline[(j+1)%outline.length])<.235))continue
      const small=!dense&&rand()<.42
      const h=(dense?.28:small?.015:.067)+rand()*(small?.026:dense?.142:.081)
      m.ellipsoid(x,height-.03,z,pitch*.72,h,pitch*.68,shade(foliage,.84+rand()*.37),6,3,true,Skin.foliage)
    }
  })
}

function gardens(m:Model,beds:V2[][]) {
  // Keep the angled outlines along Guiyuan Road. The long western bed
  // has a low apron in front of the lettering and two terraces behind it.
  const local=beds.map(b=>b.map(p=>KUNPENG.local(...p)))
  const heights=[middle,top+.044,high+.112,low+.08,high+.075]
  for(const [i,y] of heights.entries())bed(m,local[i],y,i===1?0x7c9847:0x768b42,2203+i)
  const garden=local[5]
  const split=(z:number):V2=>[-7.94,z]
  bed(m,[garden[0],garden[1],[-2.45,9.97],split(9.97)],ground+.235,0x738b3b,407,true)
  bed(m,[split(9.62),[-2.46,9.62],garden[2],split(flights[2].head)],middle+.32,0x719040,73,true)
  bed(m,[split(flights[2].head),...garden.slice(3)],high+.27,0x668335,76)
  bed(m,extraBeds[0],middle+.02,0x6f8c3e,90,true)
}

// High pole with a single round projector, plus low bollards and ground spots.
function lighting(m:Model,surface:WalkingSurface) {
  const post=(u:number,y:number,v:number,draw:()=>void,r=.14)=>{
    m.at(u,y,v,0,draw)
    surface.obstacle(...KUNPENG.world(u,v),r)
  }
  for(const [u,v,y] of [[-2.94,6.76,middle+.32],[2.58,2.16,top+.044],[3.83,-1.4,top+.044],[4.92,6.83,high+.112],
      [-6.8,-3.57,high+.27],[4.96,13.79,low+.08]]) {
    post(u,y,v,()=>{
      m.column(0,0,0,.09,.384,0x565d5c,10)
      m.column(0,.384,0,.095,.195,0xf5ead7,10)
      m.column(0,.579,0,.108,.04,0x474f50,10)
    })
  }
  post(-4.277,high+.27,.85,()=>{
    m.column(0,0,0,.129,10.35,0xb9bcb4,10,.072)
    m.beam([0,10.16,0],[.39,10.36,0],.047,0x888d85)
    m.beam([.36,10.46,0],[.61,10.21,.063],.19,0x596060,14,.234)
    m.beam([.36,10.46,0],[.295,10.523,-.015],.19,0x505851,14,0)
    m.beam([.609,10.211,.063],[.643,10.177,.071],.212,0xe0dec9,14,0)
  })
}

/** Plaque, planting beds, landings and collision geometry share one frame. */
export function kunpengSquare(m:Model,{kunpeng}:CampusData,r:Relief,surface:WalkingSurface) {
  surfaceArea(m,r,kunpeng.paving,SQUARE_PAVING,0xd7cdbb)
  const half=squarePath.width/2
  strip(m,r,squarePath,-half,half,.081,0xdecfb8)
  for(const s of sides) {
    strip(m,r,squarePath,s*half,s*(half+.17),.092,0xb5a690)
    strip(m,r,squarePath,s*(half-.11),s*half,.087,0xf2e3c7)
  }
  for(const t of [9.5,32.4]) {
    const [x,z]=squarePath.point(t,1.97)
    lamp(m,x,r.meshHeight(x,z),z)
    surface.obstacle(x,z,.18)
  }
  m.at(KUNPENG.x,0,KUNPENG.z,KUNPENG.yaw,()=>{
    terraces(m)
    gardens(m,squareBeds(kunpeng.beds))
    m.at(0,top,0,0,()=>kunpengStone(m))
    lighting(m,surface)
    m.detail(()=>{
      for(const [u,v,a,c] of [[-8.88,13.64,.92,0x476979],[-9.53,13.9,2.63,0xd49a5d],
         [-2.38,-.95,2.3,0xf2e9d7],[5.36,10.97,1.83,0x355e68],[4.1,16.78,.87,0xb98865]]) {
        const floor=surface.floor(...KUNPENG.world(u,v))
        if(floor!==null)visitor(m,u,floor,v,a,c)
      }
    })
  })
}
