import { ADMIN, ADMIN_BASE, ARCHES, ATHLETICS, AVENUE, DORM, GATE, LIBRARY, MEMORIAL, PAVILION_BASE, SCIENCE, STAIR_BACK, STAIR_FRONT, avenueZ, customFootprints, stairHeight, type CampusData, type Relief } from './terrain.ts'
import { boundsOf, clamp, distToSegment, inside, type V2 } from './math.ts'
import { COTTAGE_BASE, HOUSE_18_ID, HOUSE_19, HOUSE_19_ID, gatePiers, HANLIN, KUNPENG, DAIS, SQUARE_PAVING } from './terrain.ts'
import { approachHeight, modernIds, newBuildingWalls, T4 } from './sites.ts'
import { doors, house18 } from './collegeSites.ts'
import { DECK, lingboFloor, nearLingbo, slideOnPier } from './lingboPlan.ts'

const key=(x:number,z:number)=>Math.floor(x/50)+Math.floor(z/50)*100

/** Small spatial index for the remaining campus buildings and water. */
export class WalkingSurface {
  private grid=new Map<number,V2[][]>()
  private posts=new Map<number,number[]>()
  private pier:V2[][]
  private square:V2[]
  constructor(private relief:Relief, data:CampusData) {
    this.pier=data.lingbo.deck
    this.square=data.kunpeng.paving
    const mark=(poly:V2[])=>{
      const {l,r,n,s}=boundsOf(poly)
      for(let i=Math.floor((l-.45)/50);i<=Math.floor((r+.45)/50);i++)
        for(let j=Math.floor((n-.45)/50);j<=Math.floor((s+.45)/50);j++){
          const k=i+j*100
          if(!this.grid.has(k))this.grid.set(k,[])
          this.grid.get(k)!.push(poly)
        }
    }
    for(const [id,,poly] of data.buildings)
      if(!customFootprints.has(id)&&id!==HOUSE_19_ID&&id!==HOUSE_18_ID&&(!modernIds.has(id)||id===T4.id))mark(poly)
    // Three open arches at No. 18. A single rectangular footprint would
    // fence off the entire loggia, including the approach to the door.
    mark([house18.world(-8.72,-4.87),house18.world(8.72,-4.87),
      house18.world(8.72,1.17),house18.world(-8.72,1.17)])
    for(const s of [-1,1]){
      for(const u of [2.9,8.32])this.obstacle(...house18.world(s*u,4.58),.52)
      this.obstacle(...house18.world(s*8.46,1.72),.43)
    }
    newBuildingWalls(mark)
    for(const bed of data.kunpeng.beds)mark(bed)
    for(const d of Object.values(doors)){
      const w=d.width*.425
      mark([d.world(-w,-2),d.world(w,-2),d.world(w,d.glass),d.world(-w,d.glass)])
    }
    const g=data.garden
    for(const bed of [g.motto,...g.beds,g.traffic_island,...g.islands.map(([p])=>p)])mark(bed)
    // Keep the public path outside the experimental garden's perimeter.
    mark(g.yard)
    mark([HANLIN.world(-1.87,17.7),HANLIN.world(1.87,17.7),HANLIN.world(1.87,18.72),HANLIN.world(-1.87,18.72)])
    this.obstacle(MEMORIAL.x,MEMORIAL.z,.64)
    for(let i=0;i<6;i++) {
      const a=(i+.5)*Math.PI/3
      this.obstacle(...MEMORIAL.world(2.86*Math.sin(a),2.86*Math.cos(a)),.22)
    }
    for(const [kind,poly] of data.grounds) if(kind==='落英湖')mark(poly)
    for(const poly of data.lake)mark(poly)
  }
  /** Index small solid objects separately from the large building polygons. */
  obstacle(x:number,z:number,radius:number) {
    const r=radius+.26
    if(x< -900||x>1160||z< -550||z>1260)return
    for(let i=Math.floor((x-r)/50);i<=Math.floor((x+r)/50);i++){
      for(let j=Math.floor((z-r)/50);j<=Math.floor((z+r)/50);j++){
        const k=i+j*100
        if(!this.posts.has(k))this.posts.set(k,[])
        this.posts.get(k)!.push(x,z,r*r)
      }
    }
  }
  private inBlock(x:number,z:number) {
    const blocks=this.grid.get(key(x,z))
    if(!blocks)return false
    for (const poly of blocks) {
      if(inside(poly,x,z))return true
      for(let i=0;i<poly.length;i++)if(distToSegment(x,z,poly[i],poly[(i+1)%poly.length])<.34)return true
    }
    return false
  }
  floor(x:number,z:number):number | null {
    if(x< -890||x>1150||z< -540||z>1250)return null
    const posts=this.posts.get(key(x,z))
    if(posts)for(let i=0;i<posts.length;i+=3) {
      if((posts[i]-x)**2+(posts[i+1]-z)**2<posts[i+2])return null
    }
    if(nearLingbo(x,z)){
      const h=lingboFloor(this.pier,x,z)
      if(h!==undefined)return h
    }
    const a=Math.abs(x)
    // The courtyard at No. 19 cuts into the building's rectangular outline.
    if(Math.abs(x-661)<16&&Math.abs(z-774)<18) {
      const [u,v]=HOUSE_19.local(x,z),side=Math.abs(u)
      if(side<9.97&&v>=-6.06&&v<2.32)return null
      if(v>=2.32&&v<6.02&&Math.abs(v-3.83)>1.09&&
        (Math.abs(side-9.3)<.67||Math.abs(side-5.37)<.68))return null
      if(v>=2.32&&v<=9.96&&side<10.85)return COTTAGE_BASE+.096
    }
    if (Math.abs(x-MEMORIAL.x)<4.6&&Math.abs(z-MEMORIAL.z)<4.6) {
      const [u,v]=MEMORIAL.local(x,z)
      const r=Math.max(Math.abs(v)*2/Math.sqrt(3),Math.abs(u)+Math.abs(v)/Math.sqrt(3))
      return PAVILION_BASE+clamp((4.28-r)/.91)*.51
    }
    if(a<=106 && z>=STAIR_BACK-.1 && z<=STAIR_FRONT+.34){
      const gap=Math.min(...ARCHES.map(c=>Math.abs(x-c)))
      if(gap<=2.43)return stairHeight(z)
      if(gap<3.71||a>104.28||z>DORM.parapetZ-DORM.capDepth/2-.26)return null
      const side=Math.abs(z-DORM.towerZ)
      if(gap<DORM.towerWidth/2+.43&&side<DORM.towerDepth/2+.43)return null
      for(const bay of DORM.bays) {
        if(Math.abs(x-bay)>DORM.wellWidth/2+.49)continue
        for(const [back,front] of DORM.wells)if(z>back-.49&&z<front+.49)return null
      }
      if(gap<=DORM.baseWidth/2&&side<=DORM.baseDepth/2)return LIBRARY+DORM.step
      return LIBRARY+.05
    }
    if(a<107.7 && z> -44.5 && z<STAIR_BACK) {
      // The north stacks are wider than the recessed centre of the library.
      if(z>=-38.5 && z<=1.26 && (a<14.5 || z<-22.15&&a<27.1 || z>-14.5&&a<21.3))return null
      if(x>67.6&&x<100.4&&z>-17.1&&z<23.2)return null
      if(Math.abs(x+73+.139*(z+4))<16.75&&Math.abs(z+4-.139*(x+73))<20.23)return null
      if(Math.abs(a-32)<8.94&&(Math.abs(z-5.88)<2.09||Math.abs(z-22.56)<2.08))return null
      if(Math.abs(x-84)<9.65&&Math.abs(z-27.4)<2.26||Math.abs(x+73)<9.65&&Math.abs(z-21)<2.26)return null
      if(z<=4.7&&a<8.71)return LIBRARY+.06+clamp((4.7-z)/3.53)*1.3
      return LIBRARY+.06
    }
    if(x>454&&x<483&&z>704&&z<729) {
      const dx=x-468,dz=z-721
      const u=dx*.814-dz*.581,v=-dx*.581-dz*.814
      if(Math.abs(u)<7.8 && v>2.72&&v<9.28) return v>8.67?null:98.25
    }
    if(x>147&&x<290&&z>39&&z<90) {
      const [u,v]=SCIENCE.local(x,z)
      if(Math.abs(u)<5.52&&v>26&&v<37.71)return 23.02+clamp((37.65-v)/11.4)*8.05
      if(Math.abs(u)>=5.52&&Math.abs(u)<=60.32&&v>25.82&&v<26.48)return null
    }
    if (x>=-110&&x<264 && Math.abs(z-avenueZ(x))<8.6) {
      if(a<108&&z<66.95)return null
      return AVENUE+(Math.abs(z-avenueZ(x))<4.15?.071:.176)
    }
    if(x>=80&&x<=329&&z> -1&&z<411) {
      const [u,v]=ADMIN.local(x,z),ax=Math.abs(u)
      if(v>=232&&v<242) {
        const [r,t]=SCIENCE.local(x,z)
        if(Math.abs(r)<5.54&&t>=54.4&&t<=62.56)return 18.08+clamp((62.56-t)/8.14)*5.1
      }
      if (ax<15.18&&Math.abs(v)<16.51 || ax>24.74&&ax<42.02&&Math.abs(v)<25.17 ||
          ax<35&&ax>14.23&&v< -16&&v> -26.17 || Math.abs(ax-11.88)<3.07&&Math.abs(v-23.14)<3.14)return null
      if(ax<52&&v> -34&&v<35.9) {
        if(ax<6.1&&v<=23.57)return ADMIN_BASE+.06+clamp((23.57-v)/5.65)*2.52
        if(ax<13.4&&v<18.25)return null
        return ADMIN_BASE+.095
      }
      if(ax<52&&v>=35.9&&v<45.12) {
        if(v<36.7) return ax>17.79&&ax<21.3?ADMIN_BASE+.08:null
        if(ax<4.36&&v<44.46)return ATHLETICS+4.2
        if(v<40.35&&ax<21.31)return ATHLETICS+4.2+clamp((ax-4.66)/12.94)*5.8
        if(v>40.91&&v<44.46&&ax<21.31)
          return ATHLETICS+4.2-clamp((ax-4.66)/3.58)*1.47-clamp((ax-14.76)/6.11)*2.73
        if(v>40.91&&ax>=20.96&&ax<=21.7)return ATHLETICS+.08
        if(ax>21.7&&v>41.93)return this.relief.height(x,z)
        return null
      }
      if(ax<61&&v>47&&v<232) return ATHLETICS+.27
      const [r,t]=SCIENCE.local(x,z)
      if(Math.abs(r)<5.66&&t>16.94&&t<=22.74)return 31+clamp((22.74-t)/6.55)*2.86
      if(Math.hypot(r,t)<17.5 || Math.abs(r)>14 && Math.abs(r)<62.5&&Math.abs(t+6)<19.6)return null
    }
    if(x< -97&&x> -203&&Math.abs(z-(x+111)*.264-7)<12)return null
    if(Math.hypot(x-679,z-721)<6.4||Math.abs(x+232)<16&&Math.abs(z-149)<24)return null
    if(x< -595&&z>490){
      const [u,v]=GATE.local(x,z)
      if(Math.abs(v)<1.34&&gatePiers.some(d=>Math.abs(Math.abs(u)-d)<.73))return null
    }
    if(this.inBlock(x,z))return null
    if(x> -243&&x< -181&&z>82&&z<139&&inside(this.square,x,z)){
      const [u,v]=KUNPENG.local(x,z)
      if(Math.abs(u)<1.17&&Math.abs(v)<1.11)return null
      const floor=this.relief.meshHeight(x,z)+SQUARE_PAVING
      if(Math.abs(u-DAIS.x)<DAIS.width/2&&v>DAIS.back)
        return floor+DAIS.rise*clamp((DAIS.front+DAIS.run-v)/DAIS.run)
      return floor
    }
    const step=approachHeight(x,z)
    if(step!==undefined)return step
    // Stair landings in the historic ensemble follow explicit terrace levels.
    const y=x>118&&x<305&&z>0&&z<130?this.relief.height(x,z):this.relief.meshHeight(x,z)
    return y>=.25?y:null
  }
  /** Slide along walls instead of cancelling all motion. Substeps prevent tunnelling. */
  move(start:V2, dx:number,dz:number):V2 {
    let [x,z]=start
    let h=this.floor(x,z)
    const count=Math.ceil(Math.hypot(dx,dz)/.18)
    for(let i=0;i<count;i++) {
      const a=x+dx/count,b=z+dz/count
      const trial=(nx:number,nz:number)=>{
        const y=this.floor(nx,nz)
        if (y===null||h!==null&&Math.abs(y-h)>.49)return false
        x=nx;z=nz;h=y
        return true
      }
      if(!trial(a,b)) {
        const along=h===DECK&&nearLingbo(x,z)&&slideOnPier(this.pier,x,z,a-x,b-z)
        if(along)trial(x+along[0],z+along[1])
        else { trial(a,z);trial(x,b) }
      }
    }
    return [x,z]
  }
}
