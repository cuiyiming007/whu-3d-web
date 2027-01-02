import { Model, Skin, unit } from './mesh.ts'
import { facade, line, sides, turns } from './details.ts'
import { science } from './sciencePlan.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { clamp, lerp, shade, type V3 } from './math.ts'
import { doors } from './collegeSites.ts'
import { labBelt, labWindow, lowerLabWall, upperLabWall } from './scienceLabWindows.ts'

const iron=0x413e39,pier=0xcac0ad,stone=0xbdb09e,edge=0x267779
const eave=7.487,ledge=6.399,leafHeight=eave-ledge,overhang=.567

/** The base flares outwards below the gutter. Each pair of lobes has
 * its own tongue and two curls. The soot and rain marks lie between
 * the leaves and continue over the ridged lips of the separating cuts. */
function leafBand(m:Model,width:number,count:number) {
  const span=width-2*labWindow.margin,step=span/count
  m.box(0,6.087,.017,width+.193,.131,.161,limestone,Skin.washed)
  m.box(0,6.213,.071,width+.282,.087,.172,cement)
  m.box(0,6.296,.061,width+.341,.117,.216,highlight)
  const z=(t:number)=>.167+(overhang-.167)*t*t
  const point=(u:number,t:number):V3=>[u*(width*.5+z(t)),ledge+leafHeight*t,z(t)]
  const bands=[0,.147,.313,.487,.554,.752,.898,1]
  for(const [i,t] of bands.entries()){
    for(const s of sides){
      const k=m.index()
      const p=point(s,t)
      m.vertex(p,unit(0,-.8*t,leafHeight),0xc9bcaa,Skin.runoff,p[0]/step+count/2,t)
      if(i&&s===1){
        m.face(k-3,k-2,k)
        m.face(k-3,k,k-1)
      }
    }
  }
  m.box(0,eave-.051,.346,width+overhang*2+.114,.067,.538,0xb6a790)
  m.detail(()=>{
    line(count,span-step,x=>{
      const point=(u:number,t:number,d:number):V3=>[x+u*step,ledge+leafHeight*t,z(t)+d+.009]
      // Each lobe is a folded relief. Its lower edge sweeps up from
      // the central split, then down to the outer tip of the arch.
      for(const s of sides){
        const pos=(u:number,t:number,z:number)=>point(s*u,t,z)
        const faces=(a:V3,b:V3,c:V3,d:V3,col:number)=>s>0?m.quad(a,b,c,d,col):m.quad(a,d,c,b,col)
        // Inner and outer edge of each level, from the tip to the stem.
        const rows=[
          [.307,.071,.018,.307,.071,.018],
          [.26,.201,.052,.284,.202,.069],
          [.207,.261,.049,.246,.302,.088],
          [.133,.286,.055,.169,.392,.096],
          [.064,.253,.064,.082,.479,.074],
          [.017,.177,.051,.036,.401,.053],
          [0,.101,.03,0,.298,.026],
        ]
        for(let i=1;i<rows.length;i++){
          const [x,t,d,u,v,q]=rows[i-1],[xx,tt,dd,uu,vv,qq]=rows[i]
          faces(pos(xx,tt,dd),pos(x,t,d),pos(u,v,q),pos(uu,vv,qq),pier)
          faces(pos(xx,tt,.002),pos(x,t,.002),pos(x,t,d),pos(xx,tt,dd),0x73695b)
          if(i<5)faces(pos(u,v,q),pos(uu,vv,qq),pos(uu,vv,.002),pos(u,v,.002),s>0?0x796e5d:weathered)
        }
        // The notch at the stem is concave. Take the short diagonal
        // from that inner bend to the midrib on both halves of the leaf.
        const a=pos(0,.298,.026),b=pos(.036,.401,.053),c=pos(.082,.479,.074),d=pos(0,.479,.031)
        m.tri(a,s>0?b:d,s>0?d:b,pier)
        m.tri(c,s>0?d:b,s>0?b:d,pier)
        for(const [y,w,h,t,u,v] of [[.479,.082,.074,.574,.051,.047],[.574,.051,.047,.725,.051,.039]]){
          faces(pos(0,y,.031),pos(w,y,h),pos(u,t,v),pos(0,t,.031),s>0?stone:pier)
          faces(pos(w,y,h),pos(w,y,.002),pos(u,t,.002),pos(u,t,v),s>0?0x766857:weathered)
        }
        faces(pos(0,.725,.031),pos(.051,.725,.039),pos(.051,.736,.003),pos(0,.736,.003),limestone)
        // The curled lower half stops short of the stem of the next leaf.
        const shoulder=[[.147,.487],[.313,.461],[.487,.438],[.554,.389],[.752,.314],[.898,.274],[1,.24]]
        for(const [i,[b,d]] of shoulder.entries()){
          if(!i)continue
          const [a,c]=shoulder[i-1]
          const l=point(s*c,a,.018),r=point(s*d,b,.018)
          const cut=m.index()
          for(const [v,t,h] of [[c,a,.018],[.498,a,.081*a],[.498,b,.081*b],[d,b,.018]]){
            m.vertex(point(s*v,t,h),unit(0,-.8*t,leafHeight),stone,Skin.runoff,.5+s*v,t)
          }
          if(s>0){m.face(cut,cut+1,cut+2);m.face(cut,cut+2,cut+3)}
          else {m.face(cut+1,cut,cut+2);m.face(cut+2,cut,cut+3)}
          faces(l,r,point(s*d,b,.113*b),point(s*c,a,.113*a),s<0?0x887962:limestone)
        }
      }
      m.box(x,eave-.127,.513,step*.574,.093,.167,pier)
    })
    // Small projecting scuppers interrupt the continuous upper fillet.
    for(const t of sides){
      const x=t*span*.25
      m.box(x,5.936,.169,.185,.237,.278,0x56504a)
      m.beam([x,6.142,.109],[x,5.982,.433],.087,0x555559,7)
      m.column(x,5.964,.229,.116,.071,iron,8)
    }
  })
}

// Green glazed-tile belt. On the end faces the middle section lifts
// a second time over the three tall lights of the stairwell.
function waist(m:Model,i:number,a:number,b:number,door?:number){
  const side=i%2===1,w=a+1.039
  const panel=(l:number,r:number)=>{
    const p=(t:number,u:number):V3=>{
      const x=lerp(l,r,(u+1)*.5)
      const v=x+1.053*t*lerp(l===-w?1:0,r===w?-1:0,(u+1)/2)
      const shoulder=clamp(1-Math.abs(Math.abs(x)-a*.414)/1.661)
      const curl=.934*(x/w)**(side?12:22)+(side?.502*shoulder**2:0)
      const step=side?.37*clamp(a*.514-Math.abs(x)):0
      return [v,.293*t+.694*t*t+curl*(1-t),b+1.039-1.053*t+step]
    }
    m.at(0,labBelt,0,0,()=>{
      tiledSlope(m,p,[0,.14,.286,.508,.771,1],edge,side?58:Math.max(11,Math.round((r-l)/.425)),
        0xa29a90,false,'belt',true)
      for(const s of sides){
        const a=p(0,s),b=p(1,s)
        if(l===-w&&s<0||r===w&&s>0){
          const c=p(.37,s)
          m.beam(a,c,.079,cement,7)
          m.beam(c,b,.079,cement,7)
        }else{
          // Finish the two cuts beside the cornice of the north door.
          m.quad([a[0],-.19,a[2]],a,b,[b[0],-.211,b[2]],stone,Skin.render)
        }
      }
    })
  }
  if(door!==undefined){
    panel(-w,door-2.062)
    panel(door+2.062,w)
  }else panel(-w,w)
}

function shallowRoof(m:Model,w:number,d:number,s:number){
  const ridge=eave+.891
  for(const [i,yaw] of turns.entries())m.at(0,0,0,yaw,()=>{
    const a=(i%2?d:w)/2,b=(i%2?w:d)/2
    const door=i===2&&s>0?(science.end+science.entry[1])*.5-doors.durham.localFrame.x:undefined
    waist(m,i,a,b,door)
    const p=(t:number,k:number):V3=>[k*lerp(a+overhang,i%2?.015:a-b,t),lerp(eave,ridge,t),lerp(b+overhang,.019,t)]
    m.quad(p(0,-1),p(0,1),p(1,1),p(1,-1),shade(0x423f3e,i%2?.977:1.083),Skin.membrane,a*2,b)
    m.beam(p(0,1),p(1,1),.053,iron,4)
    m.beam(p(0,1),p(0,-1),.063,iron,4)
    m.detail(()=>{
      line(i%2?11:22,a*2+.366,x=>m.box(x,eave+.016,b+.342,.038,.196,.032,iron))
      m.box(0,eave+.191,b+.351,a*2+.706,.038,.034,iron)
      for(const t of [.227,.423,.619,.815])m.beam(p(t,-1),p(t,1),.017,0x625951,4)
    })
  })
  m.box(0,ridge-.045,0,w-d,.092,.161,iron)
  for(const t of sides){
    const x=(w-d)*t*.5
    m.box(x,ridge-.059,0,1.851,.131,2.017,0x423f3a)
    m.column(x,ridge+.059,0,.161,.399,iron,8)
    m.column(x,ridge+.417,0,.194,.096,stone,8)
    if(s>0&&t<0){
      m.box(x+.539,ridge-.162,.154,2.096,.827,1.735,cement)
      m.box(x+.56,ridge+.634,.154,2.268,.171,1.791,iron)
      for(const u of [-.438,.438])m.column(x+u+.522,ridge+.761,.154,.207,.329,iron,7)
    }
  }
}

export function rearLab(m:Model,s:number) {
  const start=science.entry[+(s>0)],w=science.end-start,d=science.rearFront-science.rear
  m.box(0,-4.757,0,w-.591,4.757+eave,d-.591,0x665646,Skin.render,.863,true)
  facade(m,w,d,(width,i)=>{
    const n=i%2?4:8
    leafBand(m,width,n*3)
    upperLabWall(m,width,n,i===0)
    const door=s>0&&i===2?(start+science.end)*.5-doors.durham.localFrame.x:undefined
    lowerLabWall(m,width,i,door)
  })
  shallowRoof(m,w,d,s)
}
