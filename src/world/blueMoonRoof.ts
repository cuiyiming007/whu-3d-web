import { Model,Skin,unit } from './mesh.ts'
import { lerp,type V2,type V3 } from './math.ts'
import { west,east,north,front,left,right,court,rear,linkBack,linkFront } from './blueMoonPlan.ts'

const angle=(front-north)/(east-west),scale=Math.hypot(1,angle)
export const peak=14.267,low=11.762,rim=0x969d9f
const bends=[0,13.165,29.143,42.783,56.819,70.448,east-west]
const offset=([x,z]:V2)=>x-west+(front-z)/angle
const height=(t:number,i:number)=>{
  const f=(t-bends[i])/(bends[i+1]-bends[i])
  return lerp(low,peak,i%2?1-f:f)
}
const at=(x:number,t:number):V2=>[x,front-angle*(t-x+west)]

export function southProfile(l:number,r:number,draw:(a:number,b:number,p:number,q:number)=>void){
  for(let i=0;i<bends.length-1;i++){
    const a=Math.max(l,bends[i]+west),b=Math.min(r,bends[i+1]+west)
    if(a<b)draw(a,b,height(a-west,i),height(b-west,i))
  }
}

// Clip each slope to the four parts of the building separately. In this
// coordinate system the ridges are parallel to the lakeside wall.
function cut(poly:V2[],bound:number,s:number){
  const out:V2[]=[]
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length]
    const a=(offset(p)-bound)*s,b=(offset(q)-bound)*s
    if(a>=-.0001)out.push(p)
    if(a*b<0&&Math.min(Math.abs(a),Math.abs(b))>.0001)
      out.push([lerp(p[0],q[0],a/(a-b)),lerp(p[1],q[1],a/(a-b))])
  }
  return out
}

// A single slope can run past an open part of the court and continue
// over the bridge. Split its edge at each wall return before capping it.
function perimeter(poly:V2[]){
  const out:V2[]=[]
  for(let i=0;i<poly.length;i++){
    const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length]
    out.push(poly[i])
    if(Math.abs(x-u)>.001||Math.min(Math.abs(x-left),Math.abs(x-right))>.001)continue
    const cuts=[linkBack(x),linkFront(x),court]
    for(const t of z<v?cuts:cuts.reverse())
      if(t>Math.min(z,v)+.001&&t<Math.max(z,v)-.001)out.push([x,t])
  }
  return out
}

function fold(m:Model,outline:V2[]){
  for(let i=0;i<bends.length-1;i++){
    const a=bends[i],b=bends[i+1]
    const poly=cut(cut(outline,a,1),b,-1)
    if(poly.length<3)continue
    const slope=(height(b,i)-height(a,i))/(b-a)
    const n=unit(-slope,1,slope/angle),k=m.index()
    // The parallel seams run down each of the six planes, without
    // starting the pattern over on either side of the open court.
    for(const p of poly){
      const [x,z]=p,t=offset(p)
      m.vertex([x,height(t,i),z],n,i%2?0x9eabb2:0xacb5ba,Skin.standingSeam,
        (x+angle*z)/scale,t*angle/scale)
    }
    for(let j=1;j+1<poly.length;j++)m.face(k,k+j,k+j+1)
    const outlineEdge=perimeter(poly)
    for(let j=0;j<outlineEdge.length;j++){
      const u=outlineEdge[j],v=outlineEdge[(j+1)%outlineEdge.length]
      const [x,z]=u,[r,s]=v,p=height(offset(u),i),q=height(offset(v),i)
      const d=Math.hypot(x-r,z-s)
      if(Math.abs(x-r)<.01&&(Math.abs(x-left)<.01||Math.abs(x-right)<.01)){
        const z0=(s+z)/2
        if(z0>court||z0>linkBack(x)&&z0<linkFront(x))continue
      }
      // Colour the cut edge and the ends of the roof. The adjoining
      // lower walls finish just inside the metal flashing.
      const slopeEdge=Math.abs(offset(u)-offset(v))<.01
      if(slopeEdge&&i>0&&offset(u)<a+.01)continue
      const south=Math.abs(z-front)<.01&&Math.abs(s-front)<.01
      if(!south&&(!slopeEdge||offset(u)>east-west-.01)){
        m.quad([x,low-.212,z],[r,low-.212,s],[r,q,s],[x,p,z],
          0xc7c8c2,Skin.panel,d,(p+q)/2-low+.25)
      }
      m.beam([x,p-.073,z],[r,q-.073,s],slopeEdge?.12:.144,rim,5)
    }
  }
}

// Four oblique skylights. The two on the long northern slope are
// separated by the slot in the plan and the cross passage.
function lights(m:Model,x:number,t:number,w:number,d:number,i:number){
  const q=(a:number,b:number,h:number):V3=>{
    const [u,v]=at(x+a*w,t+b*d)
    return [u,height(t+b*d,i)+h,v]
  }
  for(const [a,b,u,v] of [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0]]){
    m.quad(q(a,b,-.061),q(u,v,-.061),q(u,v,.188),q(a,b,.188),rim)
    m.beam(q(a,b,.237),q(u,v,.237),.082,0xd4d5cb,4)
  }
  m.quad(q(0,0,.184),q(1,0,.184),q(1,1,.184),q(0,1,.184),
    0x627e88,Skin.skylight,w,d*.78)
  for(let j=1;j<4;j++)m.beam(q(j/4,0,.211),q(j/4,1,.211),.041,0x848f8c,4)
}

export function blueRoof(m:Model){
  fold(m,[[west,front],[left,front],[left,rear(left)],[west,north]])
  fold(m,[[right,front],[east,front],[right,rear(right)]])
  fold(m,[[left,front],[right,front],[right,court],[left,court]])
  fold(m,[[left,linkFront(left)],[right,linkFront(right)],[right,linkBack(right)],[left,linkBack(left)]])
  lights(m,-39.812,20.053,8.847,8.269,1)
  lights(m,-39.954,48.148,8.968,8.123,3)
  lights(m,-39.925,76.313,8.974,10.331,5)
  lights(m,1.525,76.515,9.201,10.253,5)
}
