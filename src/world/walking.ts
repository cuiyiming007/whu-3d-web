import { centre,marketId,marketBarriers,marketFloor,nearMarket } from './gongxuePlan.ts'
import { canteen,canteenFloor,canteenId,canteenWalls,socialId,activityWalls,byCanteen,underDining,level as canteenBase } from './songDiningPlan.ts'
import { moonId,moonFloor,moonBarriers,nearMoon,blueMoon } from './blueMoonPlan.ts'
import { stadiumId,stadium,plaza as stadiumBase,nearStadium,stadiumBarriers,stadiumFloor,belowStairs } from './songyuanStadiumPlan.ts'
import { songyuanBarriers, songyuanFloor, songyuanId, nearSongyuan } from './songyuanPlan.ts'
import { nearRows, rowFloor, songBarriers, songBlocks } from './songyuanRows.ts'
import { nearUrban, urban, passage, aisle } from './urbanPlan.ts'
import { nearCoffee, coffeeFloor } from './coffeePlan.ts'
import { boguanFloor } from './boguanPlan.ts'
import { nearCourts, entranceFloor } from './songCourtsPlan.ts'
import { northDormFloor,dormOutline } from './songDormPlan.ts'
import { formerEight, formerEleven, dorm14Plan, fourteenFloor } from './songFourteenPlan.ts'
import { modelHallFloor } from './hydraulicPlan.ts'
import { practiceFloor } from './practicePlan.ts'
import { expressFloor } from './meiExpressPlan.ts'
import { westServiceFloor } from './westServicesPlan.ts'
import { clinicFloor } from './clinicPlan.ts'
import { courtBarriers, mapleThreeWalls } from './mapleDormPlan.ts'
import { exitA, shafts } from './xiaohongshanPlan.ts'
import { buildingOutline } from './wingPlan.ts'
import { underBalcony } from './swanPlan.ts'
import { atArcade, pillars } from './enterprisePlan.ts'
import { atFusion, fusionId, fusionWalls } from './fusionPlan.ts'
import { sifangFloor } from './sifangPlan.ts'
import { bsBoxes } from './banshanPlan.ts'
import { ADMIN, ADMIN_BASE, ARCHES, AVENUE, DORM, GATE, LIBRARY, MEMORIAL, SCIENCE, STAIR_BACK, STAIR_FRONT, avenueZ, customFootprints, stairHeight, type CampusData, type Relief } from './terrain.ts'
import { boundsOf, clamp, distToSegment, inside, type V2 } from './math.ts'
import { byVillas, driveLevel, laneGap } from './villaLanePlan.ts'
import { middleFloor } from './middleLanePlan.ts'
import { floor21 } from './twentyOnePlan.ts'
import { floor20 } from './twentyPlan.ts'
import { forecourtHeight } from './nineteenPlan.ts'
import { hinge, doorTip, radius as tankRadius } from './towerPlan.ts'
import { mottoBed, mottoPlinth } from './mottoPlan.ts'
import { COTTAGE_BASE, HOUSE_19, gatePiers, TOWER } from './terrain.ts'
import { KUNPENG, extraBeds, walls, SQUARE_PAVING, nearSquare, squareHeight, squareBeds } from './kunpengPlan.ts'
import { approachHeight, modernIds, newBuildingWalls } from './sites.ts'
import { dormLocal, westJoint, westVentYaw } from './dormPlan.ts'
import { libraryFloor, sisterHallFloor, poetFloor, roofVents } from './lionPlan.ts'
import { courts, fieldFloor, lightPoles } from './fieldPlan.ts'
import { scienceFloor } from './sciencePlan.ts'
import { fieldStairFloor } from './fieldStairPlan.ts'
import { engineeringFloor } from './engineeringPlan.ts'
import { GYM, gymFloor, nearGym, guiyuanFloor, byPitch } from './gymPlan.ts'
import { guiCourts, pitchYaw, PITCH, refereeX } from './guiyuan.ts'
import { historicWalls, heritageFloor } from './heritageSites.ts'
import { nearTuan, butterflyFloor } from './butterflyPlan.ts'
import { atClub, clubFloor } from './clubPlan.ts'
import { postRadius, memorialFloor } from './memorialPlan.ts'
import { approachLevel, approachEdge } from './terrain.ts'
import { ENLAI, nearEnlai, enlaiFloor, shoulder, bankWidth, beginStair, endStair, edgeStair } from './enlaiPlan.ts'
import { floor12 } from './twelvePlan.ts'
import { HOUSE_12, HOUSE_20, HOUSE_21, laterFloor, upperFloor, villaIds, villaWalls } from './villaPlan.ts'
import { sieWalls } from './internationalPlan.ts'
import { computingOutline, towerBays, towerHalf } from './computerPlan.ts'
import { han } from './fengyuanPlan.ts'
import { sociologyWalls } from './sociologyPlan.ts'
import { doors, faculties } from './collegeSites.ts'
import { northPlan } from './informationPlan.ts'
import { emsWalls } from './liangshengPlan.ts'
import { halfGardens, walkArc } from './marxismPlan.ts'
import { clockAxis, humanitiesWalls } from './humanitiesPlan.ts'
import { officeWalls } from './hongyiPlan.ts'
import { technologyWalls } from './leijunPlan.ts'
import { instituteWalls } from './advancedPlan.ts'
import { physicsWalls } from './physicsPlan.ts'
import { zhenhuaWalls } from './zhenhuaPlan.ts'
import { labWalls } from './chemistryPlan.ts'
import { gradeWalls as yugangWalls } from './yugangPlan.ts'
import { hubinWalls } from './hubinPlan.ts'
import { mapleFloor, mapleWalls } from './mapleDiningPlan.ts'
import { jointWalls, jointFloor } from './lakeDormPlan.ts'
import { lakeHallWalls, lakeHallFloor } from './lakeDiningPlan.ts'
import { hallWalls, hallFloor } from './meiDiningPlan.ts'
import { diningFloor, diningWalls } from './diningPlan.ts'
import { walkEdge, windBase, windDoor, windHall } from './guiWestPlan.ts'
import { lodgeWalls, lodgeFloor } from './lodgePlan.ts'
import { barriers, sportsFloor } from './meiCourtsPlan.ts'
import { byMei, MEI, meiFloor } from './meicaoPlan.ts'
import { garden as nursery, atNursery, nurseryWallAt } from './nurseryPlan.ts'
import { suppliesLevel } from './annexPlan.ts'
import { primaryFloor, nearSchool, gateApron } from './primaryPlan.ts'
import { sideOutline } from './outbuildingPlan.ts'
import { overMoonDeck } from './moonLake.ts'
import { DECK, gateCourt, lingboFloor, nearLingbo, slideOnPier } from './lingboPlan.ts'

const key=(x:number,z:number)=>Math.floor(x/50)+Math.floor(z/50)*100

/** Small spatial index for the remaining campus buildings and water. */
export class WalkingSurface {
  private grid=new Map<number,V2[][]>()
  private posts=new Map<number,number[]>()
  private pier:V2[][]
  private moon:CampusData['moon']
  private square:V2[]
  constructor(private relief:Relief, data:CampusData) {
    this.pier=data.lingbo.deck
    this.moon=data.moon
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
    const customCollege=new Set([...faculties.sociology.blocks,...faculties.banshan.blocks,...faculties.humanities.blocks,...faculties.yugang.blocks,...faculties.chemistry.blocks,...faculties.zhenhua.blocks,
      ...faculties.physics.blocks,...faculties.advanced.blocks,...faculties.leijun.blocks,...faculties.hongyi.blocks,...faculties.economics.blocks,faculties.international.blocks[0],...faculties.socialresearch.blocks])
    for(const [x,z] of pillars)this.obstacle(x,z,.591)
    const pc=faculties.computer
    for(const [id,,poly] of data.buildings){
      if(id===formerEleven)continue
      if(id===exitA)for(const p of shafts)mark(p)
      if(id===fusionId){for(const p of fusionWalls)mark(p);continue}
      if(id===formerEight)mark(dorm14Plan)
      else if(id===songyuanId)songyuanBarriers(mark)
      else if(id===stadiumId)stadiumBarriers(mark)
      else if(id===canteenId)canteenWalls(mark)
      else if(id===marketId)marketBarriers(mark)
      else if(id===socialId)activityWalls(mark)
      else if(id===moonId)moonBarriers(mark)
      else if(songBlocks.has(id))songBarriers(id,mark)
      else if(id===pc.blocks[0]){
        const plan=computingOutline(poly.map(p=>pc.local(...p)))
        mark(plan.map(p=>pc.world(...p)))
        const t=towerHalf+.083
        for(const {x,z} of towerBays)
          mark([pc.world(x-t,z-t),pc.world(x+t,z-t),pc.world(x+t,z+t),pc.world(x-t,z+t)])
        // The limestone uprights and projecting sills on the east wing.
        mark([pc.world(66,3),pc.world(67.94,3),pc.world(67.94,45.21),pc.world(66,45.21)])
      }else if(!customFootprints.has(id)&&!villaIds.has(id)&&!modernIds.has(id)&&!customCollege.has(id))mark(dormOutline(id,buildingOutline(id,poly)))
    }
    courtBarriers(mark)
    const bs=faculties.banshan
    for(const [l,r,n,s] of bsBoxes)mark([bs.world(l,n),bs.world(r,n),bs.world(r,s),bs.world(l,s)])
    labWalls(poly=>mark(poly.map(p=>faculties.chemistry.world(...p))))
    for(const {z,s} of halfGardens)mark(walkArc(z,s,4.261).map(p=>faculties.marxism.world(...p)))
    const clock=(x:number,v:number)=>faculties.humanities.world(x+clockAxis,v)
    humanitiesWalls((l,r,b,f)=>mark([clock(l,b),clock(r,b),clock(r,f),clock(l,f)]))
    // The front of the statue plinth is straight, with a path to its edge.
    const granite=(u:number,v:number)=>doors.lawschool.world(...han.world(1.262*u,1.091*v))
    mark([granite(-1,-1),granite(1,-1),granite(1,1),granite(-1,1)])
    sociologyWalls(p=>mark(p.map(q=>faculties.sociology.world(...q))))
    hubinWalls(p=>mark(p.map(q=>faculties.socialresearch.world(...q))))
    sieWalls(p=>mark(p.map(q=>faculties.international.world(...q))))
    mark(northPlan.map(p=>doors.information.world(...p)))
    emsWalls(p=>mark(p.map(q=>faculties.economics.world(...q))))
    officeWalls(p=>mark(p.map(q=>faculties.hongyi.world(...q))))
    technologyWalls(p=>mark(p.map(q=>faculties.leijun.world(...q))))
    instituteWalls(p=>mark(p.map(q=>faculties.advanced.world(...q))))
    const ph=faculties.physics
    physicsWalls((l,r,n,s)=>mark([ph.world(l,n),ph.world(r,n),ph.world(r,s),ph.world(l,s)]))
    const zh=faculties.zhenhua
    zhenhuaWalls((l,r,n,s)=>mark([zh.world(l,n),zh.world(r,n),zh.world(r,s),zh.world(l,s)]))
    const yg=faculties.yugang
    yugangWalls((l,r,n,s)=>mark([yg.world(l,n),yg.world(r,n),yg.world(r,s),yg.world(l,s)]))
    diningWalls(mark)
    for(const s of [-1,1]){
      const x=windDoor+s*1.076
      mark([windHall.world(x-.124,13.81),windHall.world(x+.124,13.81),
        windHall.world(x+.117-s*.223,15.176),windHall.world(x-.117-s*.223,15.176)])
    }
    hallWalls(mark)
    lakeHallWalls(mark)
    jointWalls(mark)
    mapleThreeWalls(mark)
    mapleWalls(mark)
    villaWalls(mark)
    historicWalls(mark)
    newBuildingWalls(mark)
    for(const bed of squareBeds(data.kunpeng.beds))mark(bed)
    for(const p of [...extraBeds,...walls])mark(p.map(([u,v])=>KUNPENG.world(u,v)))
    for(const d of Object.values(doors)){
      // Recessed entrances have their own full-depth ground plans.
      if(d===doors.humanities||d===doors.sociology||d.site===bs||d.site===zh||d.site===ph||d.site===faculties.advanced||d.site===faculties.hongyi)continue
      const w=d.width*.425
      mark([d.world(-w,-2),d.world(w,-2),d.world(w,d.glass),d.world(-w,d.glass)])
    }
    const g=data.garden
    for(const bed of [mottoBed,mottoPlinth,...g.beds,g.traffic_island,...g.islands.map(([p])=>p)])mark(bed)
    // Keep the public path outside the experimental garden's perimeter.
    mark(g.yard)
    this.obstacle(MEMORIAL.x,MEMORIAL.z,.511)
    for(const p of lightPoles)this.obstacle(...ADMIN.world(...p),.337)
    for(const {x,z,basket} of guiCourts(data)){
      const [a,b]=GYM.world(x,z)
      const yaw=pitchYaw+(basket?0:Math.PI/2)
      if(!basket)this.obstacle(a-Math.sin(yaw)*refereeX,b-Math.cos(yaw)*refereeX,.506)
      for(const s of [-1,1]){
        const t=s*(basket?14.768:5.14)
        this.obstacle(a+Math.sin(yaw)*t,b+Math.cos(yaw)*t,basket?.44:.36)
      }
    }
    for(const s of [-1,1])for(const sign of [-1,1]) {
      const u=3.66*s,v=48.29*sign
      this.obstacle(PITCH[0]+Math.cos(pitchYaw)*u+Math.sin(pitchYaw)*v,PITCH[1]-Math.sin(pitchYaw)*u+Math.cos(pitchYaw)*v,.142)
    }
    for(const {kind,x,z} of courts(data))for(const s of [-1,1]){
      if(kind==='basketball')this.obstacle(...ADMIN.world(x,z+14.768*s),.44)
      if(kind==='volleyball')this.obstacle(...ADMIN.world(x+s*5.14,z),.36)
    }
    for(const s of [-1,1])mark([[.616+s*1.586,231.636],[.616+s*4.02,231.636],
      [.616+s*4.02,231.715],[.616+s*1.586,231.715]].map(([u,v])=>ADMIN.world(u,v)))
    for(let i=0;i<6;i++) {
      const a=(i+.5)*Math.PI/3
      this.obstacle(...MEMORIAL.world(postRadius*Math.sin(a),postRadius*Math.cos(a)),.327)
      if(i!==5){
        const b=a+Math.PI/3
        mark([postRadius-.218,postRadius+.294].flatMap((r,j)=>(j?[b,a]:[a,b]).map(t=>MEMORIAL.world(r*Math.sin(t),r*Math.cos(t)))))
      }
    }
    barriers(data,mark)
    lodgeWalls(mark)
    for(const [kind,poly] of data.grounds) if(kind==='落英湖')mark(poly)
    for(const poly of data.lake)mark(poly)
    mark(data.moon.bank)
    mark(sideOutline)
  }
  /** Index small solid objects separately from the large building polygons. */
  obstacle(x:number,z:number,radius:number) {
    const r=radius+.26
    if(x< -900&&!atFusion(x,z)&&!atArcade(x,z)||x>1160||z< -550||z>1260)return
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
  floor(x:number,z:number,previous?:number|null):number | null {
    // The lawn and the two adjoining teaching buildings extend past the
    // original north cutoff. The shore itself is bounded by the water.
    if(x< -890&&!atFusion(x,z)&&!atArcade(x,z)||x>1150||z>1250)return null
    if(z< -540&&(x< -199||x>161||z<(x< -76?-623:-576)))return null
    const posts=this.posts.get(key(x,z))
    if(posts)for(let i=0;i<posts.length;i+=3) {
      if((posts[i]-x)**2+(posts[i+1]-z)**2<posts[i+2])return null
    }
    if(nearCoffee(x,z)){
      const h=coffeeFloor(x,z)
      if(h!==undefined)return h
    }
    if(x>905&&x<937&&z>107&&z<177){
      const h=overMoonDeck(this.moon,x,z)
      if(h!==undefined)return h
    }
    if(nearLingbo(x,z)){
      const gate=gateCourt(x,z)
      if(gate!==undefined)return gate
      const h=lingboFloor(this.pier,x,z)
      if(h!==undefined)return h
    }
    const a=Math.abs(x)
    // The courtyard at No. 19 cuts into the building's rectangular outline.
    if(Math.abs(x-661)<16&&Math.abs(z-774)<18) {
      const y=forecourtHeight(...HOUSE_19.local(x,z))
      if(y!==undefined)return this.inBlock(x,z)?null:COTTAGE_BASE+y
    }
    if (Math.abs(x-MEMORIAL.x)<7.4&&Math.abs(z-MEMORIAL.z)<14.7){
      if(this.inBlock(x,z))return null
      const h=memorialFloor(...MEMORIAL.local(x,z))
      if(h!==undefined)return h
    }
    if(x>=-110 && x<=106 && z>=STAIR_BACK-.1 && z<=STAIR_FRONT+.34){
      const gap=Math.min(...ARCHES.map(c=>Math.abs(x-c)))
      // The arch on Cherry Blossom Avenue narrows only at the outer jamb.
      // Inside it the landing opens out again, including at the date tablet.
      if(gap<=2.43){
        if(z>DORM.archFront-DORM.archDepth-.23&&z<DORM.archFront+.23&&gap>DORM.frontHalf-.23)return null
        if(z>=DORM.archBack-.226&&z<=DORM.archBack+DORM.archDepth+.226&&gap>DORM.rearHalf-.221)return null
        return stairHeight(z)
      }
      const [u,v]=dormLocal(x,z)
      if(v>=67.54&&z<approachEdge-.18&&x> -108.91&&x<104.74)return AVENUE+approachLevel
      if(gap<DORM.stairHalf+.4||Math.abs(u)>104.28||v>DORM.parapetZ-DORM.capDepth/2-.26)return null
      if(z<36&&roofVents.some(([a,b])=>{
        const dx=x-a,dz=z-b
        if(a>=westJoint)return Math.abs(dx)<1.248&&Math.abs(dz)<1.248
        const c=Math.cos(westVentYaw),s=Math.sin(westVentYaw)
        return Math.abs(c*dx-s*dz)<1.248&&Math.abs(c*dz+s*dx)<1.248
      }))return null
      const side=Math.abs(z-DORM.towerZ)
      if(gap<DORM.towerWidth/2+.43&&side<DORM.towerDepth/2+.43)return null
      for(const bay of DORM.bays) {
        if(Math.abs(u-bay)>DORM.wellWidth/2+.49)continue
        const [[back,front],[sun]]=DORM.wells
        // Only the side platforms reach the front coping. Beyond the
        // second well, the drying terrace is a storey below the roof walk.
        if(v>back-.49&&v<front+.49||v>sun-.49)return null
      }
      if(gap<=DORM.baseWidth/2&&side<=DORM.baseDepth/2)return LIBRARY+DORM.step
      return LIBRARY+.05
    }
    if(x>102&&x<120&&z> -7&&z<19){
      const h=poetFloor(x,z)
      if(h!==undefined)return h
    }
    if(x< -85&&x> -97&&z<23&&z> -29){
      const h=sisterHallFloor(x,z)
      if(h!==undefined)return h
    }
    if(nearTuan(x,z)){
      const h=butterflyFloor(x,z)
      if(h!==undefined)return h
    }
    if(atClub(x,z)){
      const h=clubFloor(x,z,previous)
      if(h!==undefined)return h
      if(z<=-23&&z> -41&&x>=-117)return this.relief.meshHeight(x,z)+.068
    }
    if(a<107.7 && z> -44.5 && z<STAIR_BACK) {
      if(a<27.1)return libraryFloor(x,z)
      if(a>50){
        const h=sisterHallFloor(x,z)
        if(h!==undefined)return h
      }
      if(Math.abs(a-32)<8.94&&Math.abs(z-22.56)<2.08)return null
      return LIBRARY+.06
    }
    if(x>146&&x<292&&z>4&&z<94) {
      const [u,v]=SCIENCE.local(x,z)
      const dome=scienceFloor(u,v)
      if(dome!==undefined)return dome
    }
    if (x>=-110&&x<264 && Math.abs(z-avenueZ(x))<8.6) {
      if(a<108&&z<66.95)return null
      return AVENUE+(Math.abs(z-avenueZ(x))<4.15?.071:.176)
    }
    if(x>159&&x<209&&z>373&&z<441){
      const h=sifangFloor(...ADMIN.local(x,z))
      if(h!==undefined)return this.inBlock(x,z)?null:h
    }
    if(x>=80&&x<=329&&z> -1&&z<411) {
      const [u,v]=ADMIN.local(x,z)
      if(v>=231.924&&v<242) {
        const [r,t]=SCIENCE.local(x,z)
        if(Math.abs(r)<5.54&&t>=53.646&&t<=62.56)return 18.08+clamp((62.56-t)/8.14)*5.1
        if(r> -3.39&&r<2.756&&t>62.56&&t<64.23)return 18.084
      }
      const h=engineeringFloor(u,v)
      if(h!==undefined)return h
      const stairs=fieldStairFloor(u,v,previous==null?undefined:previous-ADMIN_BASE)
      if(stairs!==undefined)return stairs===null?null:stairs+ADMIN_BASE
      const arena=fieldFloor(u,v)
      if(arena!==undefined)return arena
    }
    if(Math.abs(x-TOWER.x)<7&&Math.abs(z-TOWER.z)<7){
      const [u,v]=TOWER.local(x,z)
      const d=Math.max(Math.abs(u),Math.abs(v),(Math.abs(u)+Math.abs(v))/Math.SQRT2)
      if(d<tankRadius*Math.cos(Math.PI/8)+.437||distToSegment(u,v,hinge,doorTip)<.351)return null
    }
    if(nearGym(x,z)){
      const h=gymFloor(...GYM.local(x,z))
      if(h!==undefined)return h
    }
    if(byPitch(x,z)){
      const h=guiyuanFloor(...GYM.local(x,z))
      if(h!==undefined)return h
    }
    if(x< -595&&z>490){
      const [u,v]=GATE.local(x,z)
      if(Math.abs(v)<1.956&&gatePiers.some(d=>Math.abs(Math.abs(u)-d)<(Math.abs(v)<.62?.67:.398)))return null
    }
    if(byCanteen(x,z)&&previous!=null&&previous<canteenBase+.69&&underDining(...canteen.local(x,z)))return canteenBase
    if(nearStadium(x,z)&&previous!=null&&previous<stadiumBase+1.06&&belowStairs(...stadium.local(x,z)))return stadiumBase
    if(nearSchool(x,z)){
      const h=primaryFloor(x,z,this.relief.meshHeight(x,z))
      if(h!==undefined)return h
    }
    if(this.inBlock(x,z))return null
    if(atNursery(x,z)&&nurseryWallAt(...nursery.local(x,z)))return null
    const steps=suppliesLevel(x,z)
    if(steps!==undefined)return steps
    const gate=gateApron(x,z)
    if(gate!==undefined)return gate
    if(nearMarket(x,z)){
      const h=marketFloor(...centre.local(x,z),previous)
      if(h!==undefined)return h
    }
    if(byCanteen(x,z)){
      const h=canteenFloor(...canteen.local(x,z))
      if(h!==undefined)return h
    }
    if(nearMoon(x,z)){
      const h=moonFloor(...blueMoon.local(x,z))
      if(h!==undefined)return h
    }
    if(nearStadium(x,z)){
      const h=stadiumFloor(...stadium.local(x,z))
      if(h!==undefined)return stadiumBase+h
    }
    if(nearRows(x,z)){
      const h=rowFloor(x,z)
      if(h!==undefined)return h
    }
    if(nearSongyuan(x,z)){
      const h=songyuanFloor(x,z)
      if(h!==undefined)return h
    }
    if(nearUrban(x,z)){
      const [u,v]=urban.local(x,z)
      if(v>=-14.641&&v<=24.951&&Math.abs(u-passage)<=aisle)return this.relief.meshHeight(x,z)+.112
      if(u>=-26.665&&u<=13.848&&v>=-6.122&&v<=16.682)return this.relief.meshHeight(x,z)+.081
    }
    if(x> -426&&x< -404&&z>706&&z<731){
      const h=boguanFloor(x,z,this.relief.meshHeight(x,z))
      if(h!==undefined)return h
    }
    if(x> -157&&x< -133&&z>709&&z<732){
      const h=clinicFloor(x,z,this.relief.meshHeight(x,z))
      if(h!==undefined)return h
    }
    if(nearCourts(x,z)){
      const h=entranceFloor(x,z)
      if(h!==undefined)return h
    }
    if(x>91&&x<328&&z< -181&&z> -345){
      const h=northDormFloor(x,z)
      if(h!==undefined)return h
    }
    if(x>104&&x<227&&z> -431&&z< -333){
      const h=fourteenFloor(x,z,this.relief.meshHeight(x,z))
      if(h!==undefined)return h
    }
    if(x>140&&x<217&&z> -448&&z< -427){
      const h=modelHallFloor(x,z,this.relief.meshHeight(x,z))
      if(h!==undefined)return h
    }
    if(x>108&&x<132&&z< -450){
      const h=practiceFloor(x,z)
      if(h!==undefined)return h
    }
    if(z< -265&&x< -333){
      const level=westServiceFloor(x,z)
      if(level!==undefined)return level
    }
    if(x>30&&x<79&&z>373&&z<399){
      const level=expressFloor(x,z,this.relief.meshHeight(x,z))
      if(level!==undefined)return level
    }
    const cottage=laterFloor(x,z)??upperFloor(x,z,this.relief)
    if(cottage!==undefined)return cottage
    const street=middleFloor(x,z)
    if(nearEnlai(x,z)){
      const [a,b]=ENLAI.local(x,z)
      const h=enlaiFloor(a,b)
      const [u,v]=HOUSE_12.local(x,z)
      const porch=floor12(u,v)
      if(porch!==undefined)return Math.max(HOUSE_12.base+porch,h??0)
      if(h!==undefined)return h
      if(Math.abs(a)>=edgeStair&&Math.abs(a)<=bankWidth&&b>=beginStair-1.18&&b<=endStair+1.18){
        return Math.max(this.relief.meshHeight(x,z),shoulder(this.relief,a,b),street??0)
      }
    }
    if(street!==undefined)return street
    if(byVillas(x,z)){
      if(Math.abs(x-HOUSE_21.x)<10&&Math.abs(z-HOUSE_21.z)<9){
        const y=floor21(...HOUSE_21.local(x,z))
        if(y!==undefined)return HOUSE_21.base+y
      }
      if(Math.abs(x-HOUSE_20.x)<14&&Math.abs(z-HOUSE_20.z)<10){
        const y=floor20(...HOUSE_20.local(x,z))
        if(y!==undefined)return HOUSE_20.base+y
      }
      const [u,v]=HOUSE_19.local(x,z)
      if(laneGap(u,v)<.154)return driveLevel(u,this.relief.meshHeight(x,z))
    }
    if(x> -433&&x< -396&&z>52&&z<169){
      const [u,v]=windHall.local(x,z)
      if(Math.abs(u)<42.855&&v>13.588&&v<walkEdge(u))return windBase+.109
    }
    if(x> -524&&x< -434&&z>43&&z<129){
      const dining=diningFloor(x,z,this.relief.meshHeight(x,z))
      if(dining!==undefined)return dining
    }
    const landing=jointFloor(x,z)
    if(landing!==undefined)return landing
    const eastHall=lakeHallFloor(x,z,previous)
    if(eastHall!==undefined)return eastHall
    const maple=mapleFloor(x,z)
    if(maple!==undefined)return maple
    const hall=hallFloor(x,z)
    if(hall!==undefined)return hall
    const hotel=lodgeFloor(x,z)
    if(hotel!==undefined)return hotel
    const games=sportsFloor(x,z)
    if(games!==undefined)return games
    if(byMei(x,z)){
      const h=meiFloor(...MEI.local(x,z))
      if(h!==undefined)return h
    }
    if(nearSquare(x,z)&&inside(this.square,x,z)){
      const [u,v]=KUNPENG.local(x,z)
      if(Math.abs(u)<1.2&&Math.abs(v)<1.2)return null
      return squareHeight(u,v,this.relief.meshHeight(x,z)+SQUARE_PAVING)
    }
    const historic=heritageFloor(x,z)
    if(historic!==undefined)return historic
    const step=approachHeight(x,z)
    if(step!==undefined)return step
    // Stair landings in the historic ensemble follow explicit terrace levels.
    if(atArcade(x,z)||underBalcony(x,z))return this.relief.meshHeight(x,z)+.087
    if(atFusion(x,z))return this.relief.meshHeight(x,z)+.107
    const y=x>118&&x<305&&z>76&&z<130?this.relief.height(x,z):this.relief.meshHeight(x,z)
    return y>=.25?y:null
  }
  /** Slide along walls instead of cancelling all motion. Substeps prevent tunnelling. */
  move(start:V2, dx:number,dz:number,previous?:number):V2 {
    let [x,z]=start
    let h=this.floor(x,z,previous)
    const count=Math.ceil(Math.hypot(dx,dz)/.18)
    for(let i=0;i<count;i++) {
      const a=x+dx/count,b=z+dz/count
      const trial=(nx:number,nz:number)=>{
        const y=this.floor(nx,nz,h)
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
