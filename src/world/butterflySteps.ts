import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { lerp, clamp, random, shade, smooth, type V2, type V3 } from './math.ts'
import { cut } from './pavement.ts'
import { lane, walkLevel, sillEnd, stairEnd, stairWidth, stairFront, railEnd, bottomRail,
  wallDepth, wallToe, wideSteps } from './butterflyPlan.ts'

const low=lane-walkLevel

// Pale worn treads, darker risers. Keep the edges flush with the walking
// plane and split the vertical face to vary the wear within each stone.
function stepBlock(m:Model,left:V3,right:V3,a:V3,b:V3,toe:number,tint:number,joint:boolean){
  const [x,y,z]=left,w=right[0]-x,d=right[2]-z
  const l=Math.hypot(w,d),n=Math.max(1,Math.ceil(l/.139))
  const normal:V3=[-d/l,0,w/l],p:V3=[x,toe,z],q:V3=[right[0],toe,right[2]]
  const r=random(5326+Math.round(693*x+2334*y))
  m.quad(left,right,b,a,shade(tint,1.041),Skin.weathered)
  for(let k=0;k<=n;k++){
    const t=k/n,u=x+t*w,v=z+t*d
    const damp=.89-.177*r()-.053*smooth(1.671,3.254,Math.abs(u))
    const i=m.index()
    for(const j of [0,1,2]){
      const value=j===0?damp*.763:j===1?damp+.049*r():damp+.187
      m.vertex([u,j===0?toe:j===1?y-.054-r()*.039:y,v],normal,
        shade(tint,value),Skin.weathered,u,j*.5)
      if(k&&j){
        m.face(i+j-4,i+j-1,i+j)
        m.face(i+j-4,i+j,i+j-3)
      }
    }
  }
  m.detail(()=>{
    if(joint){
      m.beam(a,left,.0067,0x716459,4)
      m.beam(left,p,.0087,0x594a3c,4)
    }
    m.beam(left,right,.0083,0xd1c5b1,5)
    if(l>.3){
      const at=(t:number,h:number):V3=>[lerp(p[0],q[0],t),h,lerp(p[2],q[2],t)+.003]
      const c=.27+r()*.45,rad=.023+r()*.043
      m.tri(at(c-rad,y-.007),at(c,y-.012-r()*.011),at(c+rad,y-.007),0x8c7b6a)
    }
  })
}

export function thresholdSteps(m:Model,step:number){
  const depth=(stairEnd-sillEnd)/4
  m.box(0,-.068,(sillEnd-.64)*.5,3.343,step+.068,sillEnd+.64,0xbba992,Skin.granite)
  for(let i=0;i<4;i++){
    const z=stairEnd-i*depth,y=(i+1)*step/4,width=2.352-.116*i
    const row=i%2?[0,.17,.349,.568,.798,1]:[0,.213,.461,.662,.871,1]
    const at=(k:number,back=false):V3=>[(row[k]*2-1)*width,y,z-(back?depth:0)]
    m.box(0,-.014,z-depth/2-.003,2*width,y+.009,depth-.006,0x9d8a74,Skin.weathered)
    for(let j=1;j<row.length;j++){
      stepBlock(m,at(j-1),at(j),at(j-1,true),at(j,true),y-step/4,(i+j)%3?0xb6a994:0xad9f8a,j>1)
    }
  }
}

// The two ends of each of the last three risers turn back toward the
// cheek walls. All other leading edges are straight. The top of the stairs
// is recessed between the two arms of the terrace.
export function wideFlight(m:Model){
  for(let i=0;i<wideSteps;i++){
    const t=i/wideSteps,v=(i+1)/wideSteps
    const a=stairWidth(t),b=stairWidth(v),h=t*low
    const count=Math.ceil(b*2/.843)
    const split=(j:number)=>clamp((j+(i%2?.23:-.23))/count)
    const at=(x:number,w:number,p:number,y:number):V3=>[x*w,y,stairFront(x*w,p)]
    // Stagger the stone joints. Add vertices at the mitres so the
    // long central section stays straight on the last tread.
    const cuts=[-1,...Array.from({length:count-1},(_,j)=>split(j+1)*2-1),1]
    if(i>=10)cuts.push(-2.544/b,2.544/b)
    cuts.sort((u,w)=>u-w)
    for(let j=1;j<cuts.length;j++){
      const u=cuts[j-1],w=cuts[j]
      const left=at(u,b,v,h),right=at(w,b,v,h)
      const toe=v*low-(i===wideSteps-1?.271:0)
      const tint=[0xbcb09c,0xb7ac99,0xb6a994,0xc0b39f,0xbaae9e][(j+2*i)%5]
      stepBlock(m,left,right,at(u,a,t,h),at(w,a,t,h),toe,tint,j>1)
    }
  }
  for(const s of sides)coping(m,s)
}

// Short circular return above the first few risers, between the flight
// and the exposed rubble of the cheek wall. Build a continuous solid skirt
// so no daylight shows through the splayed corners at walking height.
function coping(m:Model,s:number){
  function point(t:number,outer:boolean):V3{
    const x=stairWidth(t)
    const z=stairFront(x,t)
    const w=outer?lerp(railEnd+.03,bottomRail+.043,(z-wallDepth)/(wallToe-wallDepth)):x
    const toe=clamp((t-.715)/.285)
    const rise=low*t+.174*clamp(t*wideSteps)+.024+.041*Math.sin(Math.PI*toe)-.165*toe**5
    return [s*w,rise,z]
  }
  const base=([x,,z]:V3):V3=>[x,low-.276,z]
  const n=wideSteps*2
  for(let i=0;i<n;i++){
    const a=point(i/n,false),b=point(i/n,true),c=point((i+1)/n,false),d=point((i+1)/n,true)
    const tint=i<20?0xc3b8a5:0xb8ae9c
    if(s>0)m.quad(a,c,d,b,tint,Skin.granite)
    else m.quad(b,d,c,a,tint,Skin.granite)
    m.quad(base(a),base(c),c,a,0x968870,Skin.granite)
    m.quad(base(d),base(b),b,d,0x928774,Skin.rubble)
    if(i%7===0||i===20)m.detail(()=>m.beam(a,b,.005,0x857864,5))
  }
  for(const t of [0,1]){
    const a=point(t,false),b=point(t,true)
    m.quad(base(a),base(b),b,a,0xbab29f,Skin.granite)
  }
}

/** Rough rubble bedded in pale pointing below the black railing. Clip
 * each stone to the perpendicular bisectors of its neighbours. Leave a
 * small bevel and a different projection on each exposed face. */
export function cheekStones(m:Model,length:number,seed:number){
  const rnd=random(11377+seed)
  const nx=Math.round(length/.492),ny=6
  const base=low-.172,height=(-.135-base),dy=height/ny,dx=length/nx
  const mortar=0xbab4a3
  m.wall(length*.5,base,.004,length,height,mortar,Skin.weathered)
  const palette=[0x8e8474,0x796c64,0x948474,0x656358,0x836d5b,0x858178,0xa29683,0x706c5b]
  const seeds=Array.from({length:ny},(_,j)=>Array.from({length:nx},(_,i)=>
    [i+.147+rnd()*.69,j+.184+rnd()*.642] as V2))
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const [x,y]=seeds[j][i]
    let points:V2[]=[[0,0],[nx,0],[nx,ny],[0,ny]]
    for(let row=Math.max(0,j-2);row<Math.min(ny,j+3);row++){
      for(let col=Math.max(0,i-2);col<Math.min(nx,i+3);col++){
        if(row===j&&col===i)continue
        const [u,v]=seeds[row][col]
        points=cut(points,u-x,v-y,(u*u+v*v-x*x-y*y)/2)
      }
    }
    const tint=shade(palette[Math.floor(rnd()*palette.length)],.792+.31*y/ny)
    const p=(k:number,a:number,z:number):V3=>[lerp(x,points[k][0],a)*dx,base+lerp(y,points[k][1],a)*dy,z]
    const front=.019+rnd()*.018
    const rim=points.map((_,k)=>p(k,.818+rnd()*.132,front))
    for(let k=0;k<points.length;k++){
      const l=(k+1)%points.length
      m.tri([x*dx,base+y*dy,front+.009],rim[k],rim[l],tint,Skin.weathered)
      m.folded(p(k,.966,.003),p(l,.966,.003),rim[l],rim[k],shade(tint,.928),Skin.weathered)
    }
  }
  // A small amber reflector is fixed high on the left turn.
  if(seed===-1){
    m.box(.319,-.655,.056,.134,.181,.044,0xa24621)
    m.wall(.319,-.627,.082,.118,.14,0xe66724)
    m.wall(.319,-.552,.085,.086,.044,0xffedce)
  }
}
