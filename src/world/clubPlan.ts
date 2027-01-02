import { clamp, distToSegment, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'

// OSM 1443847861/63, 1443847864/66 and 1444795220. The vertical
// photograph shows a gap between the southwest hip of the law school
// and the hall. Keep the whole stair visible from the southeast.
export const club=new Frame(-125.327,4.092,-.29)
export const terrace=new Frame(...club.world(29.58,0),-.132)
// Retain the two approaches and the public passage at the kitchen.
// The east stair occupies the last 5.16 m of a much longer bridge.
export const courtLevel=35.906, landing=41.578, hillLevel=39.04
export const clubBody={
  offset:-2.672,east:24.587,south:10.606,arcade:16.937,octagon:20.796,door:22.38,
  head:27.063,foot:32.223,rail:1.191,risers:17,
}
// The two landings end above the eaves, at much the same distance from
// the doors. Only the east stair descends all the way to the hill.
// Coordinates below are in the club frame, including the gate centre.
export const westBridge={
  head:clubBody.offset-clubBody.head,foot:-32.638,wing:-33.88,upper:4.127,
  inset:.746,rail:1.232,risers:9,gate:-30.829,exit:10.695,halfOpening:.993,
}
export const auditorium=new Frame(...club.world(clubBody.offset,0),club.yaw)
export const atHall=(u:number,y:number,v:number):V3=>{
  const [x,z]=auditorium.world(u,v)
  return [x,courtLevel+y,z]
}
export const riseStart=clubBody.offset+clubBody.head, riseEnd=clubBody.offset+clubBody.foot
// The side stair flares towards its foot. The brown parapet ends
// before the upper landing. The higher pale wall turns back on itself.
export const stairHalf=3.678
export const stairNorth=(t:number)=>13.372+.174*t
export const stairSouth=(t:number)=>15.987+.112*t
export const darkEnd=2.019,paleEnd=2.747,returnAt=-1.874
export const stairReturn=18.344,stairLip=15.634
// The north passage (OSM way 1443996797) goes straight up beside
// the octagonal dining-room window. The grade and the retaining wall
// share the same opening, even where it turns away from the hall.
export const northStair=new Frame(...auditorium.world(28.356,-13.588),auditorium.yaw+.0983)
export const northRun=4.917,northHalf=1.029,northRisers=16
const northLanding=[northStair.world(0,-northHalf),northStair.world(0,northHalf)]
const wallFoot=-2.886
export const clubPoint=(u:number,y:number,v:number):V3=>{
  const [x,z]=club.world(u,v)
  return [x,y,z]
}
// At the northwest corner of the law school the retaining wall turns
// gradually towards the road. Use the same edge for the high pavement,
// the low court, the brick parapet and the clearance on both sides.
export const bendZ=-21.414,apronX=-99,rampX=-114
export const rampHeight=(x:number)=>lerp(courtLevel,hillLevel,clamp((x-rampX)/(apronX-rampX)))
export const wallPath:V2[]=[
  [apronX,bendZ],
  ...[[-4.622,-33.396],[-3.689,-33.16],[-2.785,-32.734],[-1.986,-32.048],
    [-1.279,-31.105],[-.769,-30.021],[-.369,-27.644],[-.756,-24.441],
    [-1.021,-19.868]].map(([u,v])=>terrace.world(u,v)),
  ...northLanding,
  ...[[-2.113,-10.52],[-2.287,-3.942],
    [-2.341,-1.982],[-2.46,1.234],[wallFoot,stairNorth(wallFoot)]]
    .map(([u,v])=>terrace.world(u,v)),
]
export const opensOntoStairs=(j:number)=>wallPath[j]===northLanding[1]||j===wallPath.length-2
export const stairCorner=terrace.world(-stairHalf,stairSouth(-stairHalf))
export const clubCourt:V2[]=[
  [-82.38,-11.27],[-63.22,-12.95],[-21.43,-17.19],[-10,-19.67],club.local(rampX,bendZ),
  ...wallPath.map(p=>club.local(...p)),
  club.local(...terrace.world(-stairHalf,stairNorth(-stairHalf))),
  club.local(...stairCorner),club.local(-107.5,stairCorner[1]),club.local(-107.5,30.925),
  [19.43,26.85],[-20.8,26.53],[-46.48,11.32],[-82.38,11.19],
]
// The north forecourt abuts the bend in 樱园西路. Leave the carriageway
// clear even at the western tip of the stone. These coordinates, like
// the cafe furniture, are relative to the hall, not the original OSM box.
export const clubStone=new Frame(4.972,-23.844,Math.PI+.382)
export const clubGuide=new Frame(22.71,-11.372,Math.PI+.616)
export const clubTables:V2[]=[[-12,20.772],[-5.87,21.064],[.31,20.448],[6.49,21.13],[12.498,20.025]]
// Carry the upper pavement to the irregular west edge above the side stair.
export const westApron:V2[]=[
  [apronX,-23],[-80,-23],[-80,30.925],[-107.5,30.925],[-107.5,stairCorner[1]],stairCorner,
  terrace.world(stairHalf,stairSouth(stairHalf)),terrace.world(stairHalf,stairNorth(stairHalf)),...wallPath.slice().reverse(),
]
export const atClub=(x:number,z:number)=>x< -85&&x> -224&&z> -50&&z<50

export function gradeClub(x:number,z:number,y:number){
  if(!atClub(x,z))return y
  const [u,v]=club.local(x,z),[t,s]=terrace.local(x,z)
  const back=Math.min(-13,Math.max(-32,-23-.44*u))
  const outer=Math.max(-86-u,back-v-4.7,v-clamp(42+u*.576,15,32))
  const edge=Math.max(t-4.86,Math.min(s-21.1,u-24))
  const distance=Math.max(outer,edge)
  const ground=lerp(courtLevel-.074,y,smooth(0,7.2,distance))
  // Crown the approach above the sunken courtyard. The lower road meets
  // the club forecourt to the west of the inscription stone.
  if(z<=-23&&z> -38&&x> -146&&x< -80){
    const slope=rampHeight(x)-.052
    return lerp(ground,slope,smooth(-146,-134,x)*smooth(-38,-33,z))
  }
  return ground
}

export function clubFloor(x:number,z:number,previous?:number|null):number|null|undefined {
  const [u,v]=club.local(x,z),[t,s]=terrace.local(x,z),b=Math.abs(v)
  if(s>12&&s<19&&t<stairHalf+.285&&t> -stairHalf-.364){
    const n=stairNorth(t),far=stairSouth(t)
    if(t<=darkEnd+.305&&Math.abs(s-n)<.371||
      t<=paleEnd+.325&&Math.abs(s-far)<.373||
      Math.abs(t-paleEnd)<.384&&s>stairLip-.301&&s<far+.214||
      Math.abs(t-returnAt)<.384&&s>=far&&s<stairReturn+.267)return null
    if(s>=n&&s<=far)return lerp(courtLevel,hillLevel,clamp(.5+t/(2*stairHalf)))
  }
  if(v< -11&&v> -16){
    const [run,side]=northStair.local(x,z)
    if(run> -northRun-.277&&run<.312&&Math.abs(Math.abs(side)-northHalf)<.353)return null
    if(run>=-northRun&&run<=0&&Math.abs(side)<northHalf)
      return lerp(courtLevel,hillLevel,1+run/northRun)
  }
  const {offset,east,south,arcade,door,rail}=clubBody
  const w=u-offset
  if(b<rail+.357&&w>=door&&u<=riseEnd+.251){
    // From 樱顶 the stair leads to the upper door. Coming around the
    // dining hall at ground level, keep walking under the same bridge.
    if(previous!=null&&previous<courtLevel+1){
      if(t> -2.746-.037*s||w<east+.31)return null
      return courtLevel
    }
    if(b>rail-.234||w<door+.562)return null
    return lerp(landing,hillLevel,clamp((u-riseStart)/(riseEnd-riseStart)))
  }
  const west=westBridge
  if(w<=-door&&u>=west.wing-1.245&&b<west.rail+.365){
    if(previous!=null&&previous<courtLevel+1){
      if(w> -east-.31||u<west.wing-west.inset+.31)return null
      return courtLevel
    }
    if(w> -door-.562||b>west.rail-.249)return null
    return lerp(landing,courtLevel+west.upper,clamp((u-west.head)/(west.foot-west.head)))
  }
  if(s<13.4&&s> -34&&t> -8.5&&t<.5&&b>1.1){
    for(let j=1;j<wallPath.length;j++){
      if(opensOntoStairs(j))continue
      if(distToSegment(x,z,wallPath[j-1],wallPath[j])<.372)return null
    }
  }
  if(x>=rampX&&x<=apronX){
    if(x>rampX+.33&&Math.abs(z-bendZ)<.373)return null
    if(z>=-23&&z<=bendZ)return rampHeight(x)
  }
  if(t<=-stairHalf&&x> -107.848&&Math.abs(z-stairCorner[1])<.34)return null
  if(x< -107.116&&x> -107.796&&z>=stairCorner[1]&&z<=30.925)return null
  if(Math.abs(w)<east+.31&&b<south+.326||u<west.wing-west.inset+.31&&u> -82.7&&b<11.58)return null
  if(u<offset-east&&u>west.wing-west.inset&&Math.abs(b-west.exit)<1.628&&Math.abs(u-west.gate)>west.halfOpening-.356)return null
  if(Math.abs(w)<arcade+.098&&b>=south+.326&&b<south+1.461)
    return courtLevel+clamp((south+1.461-b)/.961)*.513
  if(w>east+.267&&w<east+1.188&&Math.abs(b-8.474)<.934)
    return courtLevel+clamp((east+1.188-w)/.924)*.483
  if(Math.hypot(w-clubGuide.x,v-clubGuide.z)<.58)return null
  if(v< -21&&w>1.73&&w<14.26) {
    const [a,b]=clubStone.local(w,v)
    if(Math.abs(b)<.837&&Math.abs(a)<2.427||Math.abs(b)<.498&&a> -9.211&&a< -2.562)return null
  }
  if(v>16.6&&v<24.62){
    if(Math.abs(v-24.186)<.306&&w> -15.107&&w<16.275)return null
    for(const [x,z] of clubTables){
      if(Math.hypot(w-x,v-z)<1.529||Math.abs(z-v-2.041)<.722&&Math.abs(w-x-1.414)<1.334)return null
    }
  }
  if(inside(clubCourt,u,v))return courtLevel
  if(inside(westApron,x,z))return hillLevel
}
