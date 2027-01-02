import { doors, type EntranceId } from './collegeSites.ts'
import { eastBanks, eastLevels, historyStone, philosophy, planters } from './zhenhuaPlan.ts'
import { bicycle } from './grounds.ts'
import { type V2, random } from './math.ts'
import { sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

export function literarySquares(m:Model,r:Relief,surface:WalkingSurface,id:EntranceId){
  const d=doors[id],site=d.site
  const square=(a:number,b:number,c:number,e:number):V2[]=>[
    d.world(a,b),d.world(c,b),d.world(c,e),d.world(a,e)]
  const stone=(l:number,n:number,u:number,s:number,y=.048,color=0xbfbbaa)=>
    pave(m,r,square(l,n,u,s),y,color,Skin.paving)
  const hedge=(a:number,b:number,w:number,h:number,y:number,tint:number)=>{
    planting(m,r,square(a-w/2,b-h/2,a+w/2,b+h/2),y,tint,0x958c78)
    for(let i=.49;i<w+.1;i+=.91)for(let j=.43;j<h+.17;j+=.91)
      surface.obstacle(...d.world(a-w/2+i,b-h/2+j),.489)
  }
  const bikeRack=(u:number,v:number,n:number)=>{
    const rand=random(n*839)
    for(let i=0;i<n;i++){
      const [x,z]=d.world(u+.732*i,v+rand()*.279)
      surface.obstacle(x,z,.473)
      const angle=d.yaw+.477-rand()*.48,stand=rand()>.61
      m.detail(()=>m.at(x,r.meshHeight(x,z)+.061,z,angle,
        ()=>bicycle(m,[0x737f82,0x376779,0xaa4245,0x5b554e,0x376b99][i%5],stand)))
    }
  }
  if(id==='history'){
    stone(-6.244,0,6.211,10.729)
    stone(-6.427,1.242,13.921,3.261,.062)
    const [x,z]=site.world(...historyStone)
    surface.obstacle(x,z,1.095)
    m.at(x,r.meshHeight(x,z),z,d.yaw+.216,()=>{
      m.ellipsoid(0,.694,-.073,1.296,1.064,.589,0x948c76,8,5,false,Skin.granite)
      m.box(0,.198,.265,1.75,1.134,.484,0xa69c82,Skin.granite)
      m.label(0,.807,.524,1.408,.648,'究天人之际\n通古今之变','#8e3a26','transparent')
    })
    return
  }
  if(id==='philosophy'){
    stone(-7.297,-2.697,7.297,23.452,.063,0xc2bca9)
    // Approach from the high landing of the eastern stairs. Keep to the
    // outside of the clipped hedge and to the inside of the lamp post.
    stone(-30.227,2.039,-14.117,7.668,.064)
    stone(-14.37,4.151,-5.976,7.668,.059)
    for(const s of sides){
      hedge(s*10.268,2.484,6.545,2.773,.85,0x526c37)
      hedge(s*10.868,11.87,5.721,8.767,.714,0x65773e)
      const [x,z]=d.world(s*8.337,7.153)
      surface.obstacle(x,z,.183)
      m.at(x,r.meshHeight(x,z),z,d.yaw,()=>{
        const gray=0x363d39
        m.column(0,.039,0,.127,.437,gray,6)
        m.column(0,.347,0,.065,3.163,gray,6)
        for(const a of sides)m.beam([0,3.164,0],[a*.382,3.921,0],.04,gray,5)
        m.column(0,3.863,0,.263,.132,0xebe5c6,9,.418)
        m.column(0,3.99,0,.465,.089,gray,9,.294)
      })
    }
    bikeRack(7.823,4.56,5)
    bikeRack(-9.172,4.84,3)
    return
  }
  stone(-23.71,0,39.566,16.424)
  stone(-23.71,16.421,36.842,32.026,.047)
  stone(-21.226,32.023,36.842,44.197,.046)
  stone(17.652,-45.43,24.243,.044,.052)
  stone(23.419,-16.32,40.986,.031,.049)
  stone(36.652,-.484,41.116,6.779,.054)
  m.at(site.x,site.base,site.z,site.yaw,()=>eastTerraces(m))
  for(const f of eastLevels.slice(0,2))surface.obstacle(...site.world(f.end+.718,f.s+.218),.322)
  stone(-23.68,-2.141,-19.129,.013,.047)
  // Resurfaced paths underneath the link.
  stone(-19.565,-47.345,23.181,-44.889,.058)
  stone(-17.44,-70.257,21.64,-67.874,.059)
  stone(19.758,-69.052,21.964,-45.859,.06)
  for(const s of sides){
    hedge(s*17.866,2.579,4.388,4.777,.473,0x66513b)
    hedge(s*10.369,.485,6.021,.711,.498,0x6d7f41)
    bikeRack(s>0?8.387:-13.23,4.47,s>0?7:4)
  }
  for(const [u,v] of planters) {
    hedge(u,v,4.464,3.522,.462,0x7a8239)
    const [x,z]=d.world(u,v)
    m.detail(()=>m.at(x,r.meshHeight(x,z),z,d.yaw,()=>{
      m.box(0,.452,0,4.695,.078,3.643,0x897e66,Skin.granite)
      m.slab(0,.543,0,4.182,3.128,0x787942,Skin.lawn)
      for(const s of sides)m.box(0,.42,s*1.798,4.646,.173,.189,0xb3ab9b,Skin.granite)
    }))
  }
}

/** Broad stairs in the forecourt turn twice, following the setback of
 * each successive bay. The long pale seat walls return across the lawn. */
function eastTerraces(m:Model) {
  const stone=0xa79c8e,trim=0x999188
  const rise=philosophy.level/3
  for(const {l,r,n,s,height} of eastBanks){
    const y=height-.026
    m.quad([l,0,s],[r,0,s],[r,y,n],[l,y,n],0x8da05f,Skin.lawn,r-l,s-n)
    for(const x of [l,r])m.tri([x,y,n],[x,-.111,n],[x,-.111,s+.093],trim)
  }
  for(const {x,n,s,end,right,near,low,count} of eastLevels){
    const step=(end-x)/count,deck=low+rise+.087
    const slab=(l:number,r:number,a:number,b:number,h:number,top:number,skin:number)=>
      m.platform((l+r)/2,-.39,(a+b)/2,r-l,h+.39,b-a,stone,Skin.granite,top,skin)
    slab(end,right,near,s,deck,0xc3beae,Skin.paving)
    if(low<2){
      // Grass between each landing and the next projecting bay.
      const front=low>0?19.757:26.941
      slab(end,right,front,near,deck-.186,0x8b9b57,Skin.lawn)
      slab(right-1.31,right-.202,front,near,deck-.141,0xc5baa6,Skin.paving)
    }
    for(let i=0;i<count;i++){
      const y=low+.087+rise*(i+1)/count
      slab(x+step*i,x+step*(i+1),n,s,y,0x9c9489,Skin.granite)
      m.box(x+step*i+.027,y-.042,(s+n)/2,.068,.049,s-n,0xbab4ab)
    }
    for(const v of [n,s]){
      m.beam([x,low+.243,v],[end,deck+.209,v],.222,trim,4)
      m.box((end+x)/2,low-.251,v,end-x,.42,.262,stone)
    }
    slab(end,right,s,s+.316,deck+.127,trim,Skin.granite)
    if(low<2){
      slab(end-.412,end,near,n,deck+.119,trim,Skin.granite)
      slab(x-.126,end,n-.273,n,deck+.116,trim,Skin.granite)
      const tail=low<1?63.27:55.993
      slab(x,x+.864,s,tail,deck-.017,0x9d978b,Skin.granite)
      slab(x+.848,x+1.874,s,tail,deck+.049,0xc8c3b5,Skin.ashlar)
      const u=end+.718
      m.column(u,deck-.19,s+.218,.077,3.919,0x4a4b44,7)
      m.column(u,deck+3.715,s+.218,.176,.177,0x4a4b44,9,.391)
      m.column(u,deck+3.892,s+.218,.391,.058,0x98958c,9)
    }
  }
}
