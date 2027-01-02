import { Model, Skin } from './mesh.ts'
import { type V3, lerp } from './math.ts'
import { panel } from './stoneRelief.ts'
import { sides } from './details.ts'

// The two halls have a broad, pale, flat cap to each diagonal ridge.
// The turned-up profile extends over the timber below the last tile.
export function cappedHip(m:Model,edge:(t:number)=>V3) {
  const a=edge(0),b=edge(1),x=a[0]-b[0],z=a[2]-b[2],l=Math.hypot(x,z)
  const p=(t:number,u:number,v:number):V3=>{
    const [X,Y,Z]=edge(t)
    return [X+u*z/l,Y+v,Z-u*x/l]
  }
  for(let j=0;j<16;j++){
    const u=j/16,v=(j+1)/16
    m.quad(p(u,-.156,.402),p(u,.156,.402),p(v,.156,.402),p(v,-.156,.402),0xe7d8bd,Skin.granite)
    for(const s of sides){
      const a=s<0?v:u,b=s<0?u:v
      m.quad(p(a,s*.132,-.095),p(b,s*.132,-.095),p(b,s*.132,.336),p(a,s*.132,.336),0xcfbfa7,Skin.granite)
      m.quad(p(a,s*.132,.336),p(b,s*.132,.336),p(b,s*.156,.355),p(a,s*.156,.355),0x958676)
      m.quad(p(a,s*.156,.355),p(b,s*.156,.355),p(b,s*.156,.402),p(a,s*.156,.402),0xf2e2c8)
    }
  }
  // Rake the last few centimetres of the cap beyond the eave joint.
  // The lip turns down over the binding, clear of the two fascia ends.
  const profile=[[.132,-.204,.078],[.132,.336,.18],[.156,.355,.191],[.156,.402,.207]]
  const tip=(i:number,s:number):V3=>{
    const [u,v,d]=profile[i],q=p(0,u*s,v)
    return [q[0]+d*x/l,q[1]+d*.413,q[2]+d*z/l]
  }
  for(let i=0;i<3;i++){
    const [u,v]=profile[i],[r,h]=profile[i+1]
    const col=[0xc9b797,0x958676,0xe0caab][i]
    m.quad(tip(i,-1),tip(i,1),tip(i+1,1),tip(i+1,-1),col)
    for(const s of sides){
      const a=p(0,s*u,v),b=p(0,s*r,h)
      if(s>0)m.quad(tip(i,s),a,b,tip(i+1,s),col)
      else m.quad(a,tip(i,s),tip(i+1,s),b,col)
    }
  }
  m.quad(tip(3,-1),tip(3,1),p(0,.156,.402),p(0,-.156,.402),0xe7d8bd,Skin.granite)
  m.quad(p(0,-.132,-.204),p(0,.132,-.204),tip(0,1),tip(0,-1),0x93785e)
}

// A rafter is cut to the actual two planes of the soffit. Along the
// upturn the inner length is nearly level, the shorter outer piece
// bends upwards with the tiles and projects a little past the joint.
export function hallRafter(m:Model,inner:V3,knee:V3,tip:V3,white=false,width=1) {
  const run=(a:V3,b:V3,w:number,h:number,offset:number)=>{
    const at=([x,y,z]:V3,s:number,d:number):V3=>[x+w*s,y+offset-d,z]
    m.quad(at(a,-1,h),at(a,1,h),at(b,1,h),at(b,-1,h),white?0xe6decd:0x967456)
    for(const s of sides) {
      const l=s<0?a:b,r=s<0?b:a
      m.quad(at(l,s,h),at(r,s,h),at(r,s,0),at(l,s,0),white?0xc8bfb0:0x795338)
    }
    m.quad(at(b,-1,h),at(b,1,h),at(b,1,0),at(b,-1,0),white?0xf3ede1:0xb7976c)
  }
  const lap:V3=[lerp(knee[0],tip[0],.067),lerp(knee[1],tip[1],.067),lerp(knee[2],tip[2],.067)]
  run(inner,lap,.066*width,.168,.026)
  run(knee,tip,.064*width,.117,.023)
}

// This deeper beam follows the seam between the front and side rafters.
// Measure z along the diagonal, back from the end of the hip.
export function hallAngle(m:Model,length:number,lift:number,arts:boolean) {
  // A thin projecting end under the end tile and a deeper, shorter
  // heel. In the view up the diagonal both pieces have a rounded toe.
  const wood=arts?0x8e694a:0x986632,lit=arts?0xae835c:0xbb8849
  const end=(shape:[number,number][],w:number)=>
    panel(m,shape,-w,w,lit,wood,([d,y,x])=>[x,y,-d],Skin.render,true)
  const joint=.137*length
  const shoulder=arts?-.552*lift-.183:.026-.49*lift,seat=(arts?-.156:.424)-lift
  const along=(d:number)=>lerp(-.183,shoulder,(d+.041)/(joint+.041))
  const line=(z:number,d:number):V3=>[0,along(z)-d,-z]
  const k=joint*.713
  for(const s of sides)m.at(.149*s,0,0,0,()=>{
    // The side bead continues through the joint, clear of the cap.
    m.beam(line(.045,.021),line(k,.018),.017,lit,5)
  })
  end([[-.126,-.194],[-.092,-.149],[.088,-.151],[k,along(k)+.023],[joint,shoulder+.022],
    [length*.358,seat],[length*.358,seat-.204],[joint,shoulder-.196],
    [k,along(k)-.172],[k*.57,along(k*.57)-.164],[.143,-.362],[.004,-.333],
    [-.077,-.305],[-.116,-.261]],.153)
  const d=joint*.963
  end([[d,shoulder-.172],[d+.028,shoulder-.085],[length*.372,seat-.128],
    [length*.374,seat-.387],[d+.27,shoulder-.403],[d+.157,shoulder-.415],
    [d+.079,shoulder-.398],[d+.023,shoulder-.349],[d,shoulder-.295]],.191)
}
