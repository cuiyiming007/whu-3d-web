import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2, type V3, lerp, random, shade } from './math.ts'
import { visitor } from './grounds.ts'
import { serviceCourt, stairFlowers } from './stadiumGarden.ts'
import { apron, bay, courts, courtRing, doorLine, gradeSouth, hallLevel as deck, landing, stairHalf, northStair, letterBed, stairFoot, stairsNorth } from './stadiumPlan.ts'

const granite=0xb8b4ad,edge=0x676861,rail=0x737c7c

function balustrade(m:Model,x:number,z:number,u:number,v:number,y=deck,well=false) {
  const n=Math.ceil(Math.hypot(x-u,z-v)/1.61)
  for(let i=0;i<=n;i++){
    const a=lerp(x,u,i/n),b=lerp(z,v,i/n)
    m.column(a,y,b,.042,1.1,rail,4)
  }
  m.beam([x,y+1.12,z],[u,y+1.12,v],well?.073:.057,0xb5b5aa,5)
  m.beam([x,y+.121,z],[u,y+.121,v],.072,0x9ca8a9,4)
  if(well)m.detail(()=>{
    // Only the bevels, clips and reflected top edge of the glass are
    // opaque, leaving the view into the well clear in both renderers.
    m.beam([x,y+.975,z],[u,y+.975,v],.028,0x9db9b3,4)
    m.beam([x,y+.064,z],[u,y+.064,v],.182,0xc8c4b9,4)
    for(let i=0;i<=n;i++){
      const a=lerp(x,u,i/n),b=lerp(z,v,i/n)
      for(const h of [.284,.842])m.box(a,y+h,b,x===u?.087:.169,.049,x===u?.169:.087,0xc1c2bb)
      if(i===n)continue
      const l=lerp(x,u,(i+.5)/n),p=lerp(z,v,(i+.5)/n)
      m.box(l,y+.141,p,.014,.84,.014,0x88aaa4)
      if(z<0&&i%4===2)m.box(l,y+.721,p,.197,.101,.022,0xd1b456)
    }
  })
}

function foundation(m:Model) {
  // Both entries look onto light wells in the roof of the lower storey.
  const holes=courts.map(courtRing)
  m.polygon(apron,deck,0xbec1c6,Skin.flagstone,holes)
  for(const ring of [apron,...holes]){
    const inside=ring!==apron,base=inside?.192:-.22
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const a:V3=[x,base,z],b:V3=[u,base,v],c:V3=[u,deck,v],d:V3=[x,deck,z]
      const length=Math.hypot(x-u,z-v)
      if(inside){
        m.quad(b,a,d,c,0x918e8a,Skin.panel,Math.ceil(length/.928),6,.39)
        // Continuous grey wall above a row of windows into the lower floor.
        const front=z===v && (z<0?z> -56:z<54)
        if(front){
          m.at((x+u)/2,base,z,z<0?Math.PI:0,()=>{
            m.wall(0,.079,.035,length-.142,3.391,0x35424b,Skin.curtain,Math.round(length/1.39),2,.69)
            m.box(0,3.445,.116,length,.183,.241,0x6c7274)
          })
        }else if(z===v||Math.abs(x)>28.6||Math.abs(x)<5||z>0){
          balustrade(m,x,z,u,v,deck,true)
        }
      }else{
        m.quad(a,b,c,d,granite,Skin.panel,Math.ceil(length/.923),6,.705)
        if(z===v){
          if(z===82)continue
          const stair=stairsNorth.find(step=>step.top===-z)
          if(stair){
            const w=stairHalf(stair,stair.top),l=stair.x-w,r=stair.x+w
            if(x>r+.04)balustrade(m,x,z,r,v)
            if(l>u+.04)balustrade(m,l,z,u,v)
            continue
          }
        }
        balustrade(m,x,z,u,v)
      }
    }
    if(inside)m.polygon(ring,base,0x585857,Skin.paving)
  }
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    for(let i=-4;i<=5;i++){
      const x=(i-.5)*bay,near=doorLine(Math.min(Math.abs(i-1),Math.abs(i)))+1.241
      const end=x< -37.19?stairsNorth[2].top:x< -20.38?stairsNorth[1].top:x>4.63?62.42:stairsNorth[0].top
      const far=s>0?(Math.abs(x)<7.45?82:75.317):end
      const start=s<0 && Math.abs(x)>5 && Math.abs(x)<29?56.406:near
      m.slab(x,deck+.017,(start+far)/2,1.194,far-start,0x72747c,Skin.flagstone)
    }
  })
  // Grates cross the longitudinal paving bands but stop at the
  // guardrails. The narrower outer wells are offset from the doors.
  const drain=(l:number,r:number,z:number)=>{
    const w=r-l
    m.slab((l+r)/2,deck+.026,z,w,.379,0xd6d2cb,Skin.flagstone)
    m.detail(()=>line(Math.floor(w/.216),w-.112,x=>m.slab((l+r)/2+x,deck+.034,z,.032,.286,0x595e61)))
  }
  drain(-4.938,4.938,56.368)
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    const z=54.189*s
    drain(11.921,24.946,z)
    drain(28.551,39.271,z)
  })
  // Side walks over the parking level. Paired lights are flush with the wall.
  for(const s of sides){
    const out=s<0?47.7:53.884,w=out-39.9
    line(11,84,(z,i)=>{
      m.slab(s*(out-w/2),deck+.019,z,w,.799,0x737781,Skin.flagstone)
      if(s>0)m.at(s*out,0,z,Math.PI/2,()=>{
        m.wall(0,.218,.014,7.124,3.813,0x38454b,Skin.curtain,7,2)
        m.box(0,2.791,.049,7.136,1.264,.182,i===0||i===9?0x353b42:0x656563,Skin.grille)
        m.box(0,4.04,.062,7.265,.117,.218,0x817d73)
      })
    })
  }
}

function landings(m:Model){
  for(const stair of stairsNorth) {
    const {x,foot}=stair
    const edge=(s:number,t:number)=>x+s*stairHalf(stair,t)
    const flights=northStair(stair)
    for(const [i,{start,end,high,low,n}] of flights.entries()){
      const run=(end-start)/n,rise=(high-low)/n
      // The railings converge in plan. The risers, side returns and
      // collision polygons all follow those same sloping lines.
      const p=(s:number,y:number,t:number):V3=>[edge(s,t),y,-t]
      for(let k=0;k<n;k++){
        const y=high-k*rise,u=start+k*run,v=u+run
        const c=k%2?0x999699:0xa5a2a2
        m.quad(p(-1,y,u),p(1,y,u),p(1,y,v),p(-1,y,v),c,Skin.granite,10,.42)
        m.quad(p(1,y-rise,v),p(-1,y-rise,v),p(-1,y,v),p(1,y,v),granite,Skin.panel,10,1,.76)
        m.beam(p(-1,y-.022,v),p(1,y-.022,v),.044,0xc5c2bc,4)
      }
      if(i<2){
        m.quad(p(-1,low,end),p(1,low,end),p(1,low,end+landing),p(-1,low,end+landing),0xb2ada4,Skin.flagstone)
      }
      for(const s of sides){
        const a=p(s,high,start),b=p(s,low,end)
        const h=(p:V3,d:number):V3=>[p[0],p[1]+d,p[2]]
        m.quad(p(s,-.01,start),p(s,-.01,end),h(b,.133),h(a,.133),granite,Skin.panel,6,5,.75)
        m.beam(h(a,.136),h(b,.136),.177,0xd4d0c9,4)
        m.beam(h(a,1.087),h(b,1.087),.049,rail,5)
        m.beam(h(a,.247),h(b,.247),.034,0x819198,4)
        line(5,1,t=>{
          const v=p(s,lerp(high,low,t+.5),lerp(start,end,t+.5))
          m.beam(v,h(v,1.087),.046,rail,4)
        })
        if(i<2){
          const c=p(s,low,end+landing)
          m.quad(p(s,-.01,end),p(s,-.01,end+landing),h(c,.133),h(b,.133),granite,Skin.panel,3,5,.75)
          balustrade(m,b[0],b[2],c[0],c[2],low)
        }
      }
    }
    m.slab(x,stairFoot,-foot-1.21,2*stairHalf(stair,foot)+.324,2.451,0xbab5ad,Skin.flagstone)
  }
}

// WHU is planted on the eastern two thirds of the stairs below the testing
// centre. Three separate banks sit between the two horizontal landings.
function flowers(m:Model){
  const {l,r,stair}=letterBed
  const flights=northStair(stair)
  const rand=random(20180828)
  for(const [i,{start,end,high,low}] of flights.entries()){
    const z=start+.039,d=end-start-.08
    const point=(x:number,v:number,h=0):V3=>[x,lerp(high,low,(v-z)/d)+h,-v]
    const panel=(x:number,v:number,u:number,t:number,h:number,tint:number)=>
      m.quad(point(x,v,h),point(u,v,h),point(u,t,h),point(x,t,h),tint,Skin.foliage)
    panel(l,z,r,z+d,.214,0x813444)
    m.quad(point(l,z+d),point(l,z),point(l,z,.214),point(l,z+d,.214),0x715040)
    m.quad(point(l,z+d),point(l,z+d,.214),point(r,z+d,.214),point(r,z+d),0x7d533d)
    // Sketch the letters with broad strokes, then break the edges into flowers.
    const stroke=(x:number,v:number,u:number,t:number)=>{
      const a=lerp(l,r,x),b=z+d*v,c=lerp(l,r,u),e=z+d*t
      const scale=.163/Math.hypot(c-a,e-b),dx=scale*(e-b),dz=scale*(a-c)
      m.quad(point(a-dx,b-dz,.288),point(a+dx,b+dz,.288),point(c+dx,e+dz,.288),point(c-dx,e-dz,.288),0xebe453,Skin.foliage)
      m.detail(()=>line(15,1,f=>{
        const x=lerp(a,c,f+.5)+.14*(rand()-.5),v=lerp(b,e,f+.5)+.11*(rand()-.5)
        m.ellipsoid(...point(x,v,.283),.207,.086,.224,shade(0xffdd37,.83+rand()*.25),6,2,true,Skin.foliage)
      }))
    }
    if(!i) {
      stroke(.114,.128,.31,.883)
      stroke(.31,.883,.5,.409)
      stroke(.5,.409,.69,.883)
      stroke(.69,.883,.886,.128)
    }else{
      for(const x of [.186,.814])stroke(x,.154,x,i===1?.888:.748)
      if(i===1)stroke(.186,.525,.814,.525)
      else{
        stroke(.186,.748,.339,.853)
        stroke(.339,.853,.661,.853)
        stroke(.661,.853,.814,.748)
      }
    }
    if(i<2)m.box((l+r)/2,low,-end-landing/2,r-l,.177,landing+.012,0x80964c,Skin.foliage)
    m.detail(()=>line(12,d-.211,(t,row)=>{
      const v=z+d/2+t
      panel(l,v-.086,r,v+.082,.23,shade(0xc34c68,1+rand()*.21))
      line(16,r-l-.161,u=>{
        const x=(l+r)/2+u+(rand()-.5)*.063
        const c=row%3||rand()<.63?0xba5369:0xe98387
        m.ellipsoid(...point(x,v,.22),.191,.067+rand()*.018,.137,shade(c,.823+.38*rand()),5,1,true)
      })
    }))
  }
  // Continuous paving between the side doors and the stair landings.
  const [a,b,c]=stairsNorth
  const northCourt:V2[]=[[-4.93,-100.13],[-4.93,-a.top],[4.363,-a.top],[4.363,-a.foot],
    [20.378,-a.foot],[20.378,-b.foot],[37.185,-b.foot],[37.185,-c.foot],[53.884,-c.foot],
    [53.884,-c.top],[59.142,-c.top],[59.142,-82.32],[41.284,-82.32],[41.284,-91.11],
    [25.433,-91.11],[25.433,-100.13]]
  m.polygon(northCourt,.094,0xb5b2ac,Skin.paving)
  m.detail(()=>line(15,32.72,(x,i)=>{
    m.ellipsoid(x-27.244,deck+.071,-64.384,1.617,.624+.711*(i%4===1?1:.3),1.291,i%3?0x6d913b:0x465d37,7,3,true,Skin.foliage)
  }))
  m.slab(-2.216,.126,-100.233,7.115,46.711,0xb6b3ad,Skin.paving)
  m.slab(-25.924,.148,-122.189,45.053,4.552,0xb7b4a8,Skin.paving)
  serviceCourt(m)
  m.detail(()=>stairFlowers(m))
}

function gardens(m:Model) {
  const panel=(l:number,r:number,n:number,s:number,color:number,h:number,skin:number)=>{
    const y=gradeSouth(s)+h,t=gradeSouth(n)+h
    m.quad([l,y,s],[r,y,s],[r,t,n],[l,t,n],color,skin,r-l,s-n)
  }
  panel(-39.32,45.41,82,126,0xbec1c6,0,Skin.flagstone)
  for(const x of [-39.32,45.41]){
    m.quad([x,-.22,126],[x,-.22,82],[x,deck,82],[x,.202,126],granite,Skin.panel,34,6)
    m.beam([x,deck,82],[x,.217,126],.167,edge,4)
  }
  // A broad planted terrace with one step in its outline. Paths below
  // descend between long beds, leaving the mapped walk at x=-11.77 clear.
  const bed=(l:number,r:number,n:number,s:number,col=0x788c4c)=>{
    panel(l,r,n,s,0xb9ad9a,.058,Skin.paving)
    panel(l+.23,r-.23,n+.219,s-.219,col,.104,Skin.foliage)
  }
  bed(-45.369,-9.341,-71.967,-62.51)
  bed(-34.85,-13.622,75.736,82)
  bed(7.316,45.41,75.736,82)
  bed(7.316,45.41,82,96.452)
  panel(7.65,45.149,81.67,82,0x788c4c,.108,Skin.foliage)
  panel(7.65,45.149,82,82.35,0x788c4c,.108,Skin.foliage)
  const rand=random(419)
  const shrubs=(l:number,r:number,z:number,count:number)=>{
    line(count,r-l,x=>{
      const u=(l+r)/2+x,v=z+(rand()-.5)*1.381,t=rand(),h=gradeSouth(v)+.219
      m.ellipsoid(u,h,v,1.211,.573+t*.441,.969,t>.919?0x713849:t>.57?0x4b703d:0x6f923d,7,3,true,Skin.foliage)
    })
  }
  m.detail(()=>{
    shrubs(-43.392,-11.625,-68.195,22)
    shrubs(10.434,41.87,80.814,7)
    shrubs(10.43,42.823,91.963,19)
    shrubs(-32.691,-17.137,78.94,6)
  })
  for(const [l,r] of [[-34.918,-13.652],[-10.144,2.061],[6.989,22.53],[22.66,33.944],[34.09,44.967]]){
    if(l<0)for(const [i,c] of [0x80974e,0x939651,0x769147].entries())bed(l,r,83.129+i*4.557,87.639+i*4.557,c)
    const from=l<0?98.19:99.381
    for(const [i,c] of [0x8ba155,0x698640,0x598043].entries()){
      const width=(r-l)/3
      bed(l+i*width,l+(i+1)*width,from,111.42,c)
      bed(l+i*width,l+(i+1)*width,113.68,125.63,i%2?0x8a9248:0x859e4d)
    }
  }
  for(const [x,z] of [[-17.31,69.24],[-16.25,66.87],[2.44,61.91],[3.41,63.21],[27.78,70.14]])
    visitor(m,x,deck,z,x*.22,x<0?0xb47154:0x39567a)
}

export function stadiumGrounds(m:Model) {
  foundation(m)
  landings(m)
  flowers(m)
  gardens(m)
}
