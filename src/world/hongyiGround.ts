import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { doors } from './collegeSites.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import { bicycle } from './grounds.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'
import type { V2 } from './math.ts'

export function undergraduateSquare(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.hongyi
  const rect=(l:number,b:number,u:number,f:number):V2[]=>[
    d.world(l,b),d.world(u,b),d.world(u,f),d.world(l,f)]
  pave(m,r,rect(-5.479,.453,5.481,12.831),.128,0xc4bcad,Skin.paving)
  pave(m,r,rect(-16.313,-3.961,16.314,.326),.136,0xc3b99f,Skin.paving)
  for(const s of sides){
    const bed:V2[]=[[s*5.487,1.15],[s*16.746,1.15],[s*16.511,9.243],[s*16.05,10.071],
      [s*14.483,10.784],[s*7.077,11.454],[s*6.131,11.186],[s*5.487,10.437]]
    pave(m,r,bed.map(a=>d.world(...a)),.089,0x879956,Skin.lawn)
    const u=s*8.836
    planting(m,r,rect(u-2.657,-2.767,u+2.657,-2.058),.541,0x566837)
    for(let t=-2.4;t<=2.4;t+=.7)surface.obstacle(...d.world(u+t,-2.411),.316)
    for(const h of [2.114,10.554]){
      const turn=(x:number)=>h+.391*Math.min(1,(5.481-Math.abs(x))/3.71)
      const pts=[s*5.481,s*1.77,0]
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],y=turn(a),z=turn(b)
        pave(m,r,[d.world(a,y),d.world(b,z),d.world(b,z+.17),d.world(a,y+.17)],.15,0x958f7f,Skin.paving)
      }
    }
  }
  for(const u of [-7.482,7.901]){
    const [a,b]=d.world(u,-1.428),h=r.meshHeight(a,b)
    m.column(a,h,b,.109,3.133,0x514031,7)
    for(const [y,w] of [[.689,1.174],[1.906,1.056],[3.202,1.232]])
      m.ellipsoid(a,h+y,b,w,w*(u>0?.978:.814),w*.829,0x476332,11,7,false,Skin.foliage)
    surface.obstacle(a,b,.973)
  }
  // The two granite balls in the broad forecourt line up with the end of
  // the cycle rack. Leave the centre of the approach clear.
  for(const [u,v] of [[3.633,7.138],[3.187,10.194]]){
    const [x,z]=d.world(u,v),y=r.meshHeight(x,z)+.128
    m.column(x,y,z,.375,.104,0x85827e,18,.35,Skin.granite)
    m.column(x,y+.103,z,.311,.049,0xa4a19e,18,.283,Skin.granite)
    m.ellipsoid(x,y+.447,z,.365,.365,.365,0xa29f9b,15,11,false,Skin.granite)
    surface.obstacle(x,z,.39)
  }
  // A row of stainless-steel rails separates the cycle bay from the path.
  for(let i=0;i<6;i++){
    const [x,z]=d.world(5.533+i*1.32,1.519),h=r.meshHeight(x,z)
    m.column(x,h+.117,z,.047,1.031,0xaeb3b1,7)
    if(i<5){
      const [u,v]=d.world(5.533+(i+1)*1.32,1.519),y=r.meshHeight(u,v)
      for(const level of [.872,1.112])m.beam([x,h+level,z],[u,y+level,v],.046,0xbec0b9,7)
    }
    if(i<5)for(const t of [.02,.45,.89])surface.obstacle(...d.world(5.533+i*1.32+t,1.519),.174)
    else surface.obstacle(x,z,.158)
  }
  for(const u of [-2.961,-2.371,2.443,2.972,6.221,9.461,10.381]){
    const v=u>6?.081:-1.284
    const [x,z]=d.world(u,v)
    m.detail(()=>m.at(x,u>6?r.meshHeight(x,z)+.136:d.base+d.rise+.087,z,d.yaw+(u>0?.247:-.158),()=>
      bicycle(m,u<0?0xc4c2b1:0x305654)))
    surface.obstacle(x,z,.426)
  }
}
