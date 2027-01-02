import { Road } from './streets.ts'
import { lerp, smooth, type V2 } from './math.ts'
import { GATE, HANLIN, SCIENCE } from './terrain.ts'
import { domeOffset } from './scienceTerrace.ts'
import { science } from './sciencePlan.ts'
import { KUNPENG } from './kunpengPlan.ts'
import { HOUSE_12, HOUSE_19 } from './villaPlan.ts'
import { ENLAI, guoStart, lowerWalk, sidePath, zhouEnd } from './enlaiPlan.ts'
import { MUSEUM, T5, museumEntry, museumSign, museumSteps } from './sites.ts'
import { PIER } from './lingboPlan.ts'

// Walk down the west side of the centre gatehouse. The overlook is
// on its projecting corner, clear of the recessed sun terrace.
export const terraceView={
  walk:[-9.32,65.84] as V2,face:[-26,94] as V2,pitch:-21.5,walkFov:61,
}
export const terraceWalk=new Road('走到樱顶观景',[
  [0,22],[0,26.7],[-4,28.1],[-7.3,29],[-8.54,30.5],
  [-8.54,53.3],[-8.82,58.4],[-9.13,62.55],terraceView.walk,
],2.4,false)

// Footway 1444783636, in walking order from the square to Sakura Avenue.
export const squarePath=new Road('鲲鹏广场东侧步道',[
  [-194.7,118.7],[-192.3,119.3],[-189.2,120.2],[-185.2,120.8],[-180.4,121],
  [-175.2,120.5],[-170.6,119.7],[-165.9,117.4],[-161.1,113.3],[-157.9,110.3],
  [-154.6,107.9],[-150.5,105.3],[-147.7,105],[-145.9,104.9],
],2.4,false)

// Stand on the landing one flight down and aim between the two columns.
export const inscriptionView={
  walk:KUNPENG.world(-1.13,5.61),face:KUNPENG.world(0,.65),pitch:13.8,walkFov:69.5,
}

// Start level with the inscription wall, climb the staggered stairs and
// walk around the east side of the stele to the woodland path.
export const kunpengWalk=new Road('沿樱花大道到老斋舍',[
  ...[[.24,19.5],[1.68,16],[2.29,14.31],[2.75,11.19],[2.75,9.34],[2.32,8.47],
    [1.47,8.26],[-.28,8.16],[-.71,7.57],[-.71,5.71],[-.35,3.05],[-.05,2.31],
    [.61,1.88],[1.4,1.58],[1.626,1.06],[1.65,-1.59],[1.71,-2.44],
    [2.17,-2.73],[3.52,-2.94],[3.95,-3.38],[3.71,-3.89],[2.32,-4.47],
    [2.06,-5.21],[2.88,-8.67],[3.48,-10.04],[4.22,-10.48],[5.35,-10.65]
  ].map(([u,v])=>KUNPENG.world(u,v)),
  ...squarePath.pts.slice(1),[-143.16,107.77],[-139.5,110.96],[-136.4,109.4],
  [-112,89.62],[-105,88.7],[-94,87.1],[-64,83.84],[-38,81.43],[-18,80.1],
  [-7.45,80.19],[-4.29,81.67],[-1.15,84.6],[0,90.3],
],2,false)

/** Routes follow the same centreline/projection rules as the mapped roads.
 * Reprojecting on resume lets a visitor turn around or take a few free steps. */
export const lakeWalk=new Road('沿湖走到万林馆',[
  [-116,211.9],[-123,214.2],[-143.7,220.4],[-151,225.1],[-161.9,233.3],
  [-164.1,239.2],[-163.55,243.22],[-157.97,248.19],[-147.3,258.6],[-132.6,273.8],
  [-139.8,279.7],[-148.15,281.9],[-154.32,282.64],[-158.18,284.21],[-153.9,293.9],MUSEUM.world(12.4,9.29),
  MUSEUM.world(10.719,4.511),MUSEUM.world(8.84,-1.898),MUSEUM.world(2.984,-8.323),
],3,false)

// Step onto the raised court, pass under the cantilever to the raked
// glazing and leave at the gap in the low railing on the west.
export const libraryWalk=new Road('看万林馆，走到总馆',[
  [-167,290.2],MUSEUM.world(30.31,20.72),
  ...[[13.37,16.02],[.55,8.84],[.44,8.118],[1.15,7.99],[10.39,7.781],[11.05,7.595],[21.32,0]]
    .map(([x,z])=>MUSEUM.world(...museumSteps.world(x,z))),
  MUSEUM.world(25.63,-1.28),MUSEUM.world(11.1,-4.67),
  MUSEUM.world(5.4,-7.8),MUSEUM.world(...museumEntry.world(0,5.31)),MUSEUM.world(...museumEntry.world(0,2.61)),
  MUSEUM.world(...museumEntry.world(4.792,2.66)),MUSEUM.world(10.6,-17.9),
  [-157.8,328],[-166.4,334.8],[-172.9,332.5],MUSEUM.world(40.18,-26.697),MUSEUM.world(43.089,-32.993),[-192,377.3],
  [-208.4,369.7],[-226.913,362.52],[-250.77,419.86],[-273.6,469],
  [-266.06,472.42],
],3,false)

export const gateWalk=new Road('穿过牌坊到自强大道',[
  GATE.world(0,19.8),GATE.world(0,1.5),GATE.world(.26,-4.2),
  HANLIN.world(1.9,26.9),HANLIN.world(4.9,21.84),HANLIN.world(5.65,15.6),
  HANLIN.world(6,-11.5),HANLIN.world(6.75,-23.6),HANLIN.world(9.45,-35.6),
  HANLIN.world(9.48,-43.28),HANLIN.world(11.7,-51.2),[-586.7,574.4],
],3,false)

/** Follow the inward pavement past the two real gaps and turn towards the
 * west end of the fifth classroom building at the stop beside Guiyuan. */
export const boulevardWalk=new Road('沿自强大道到教五',[
  gateWalk.point(gateWalk.length),[-572.5,567.1],[-558,560.1],[-543.6,552.7],
  [-529.5,544.3],[-516.5,534.2],[-504.2,523.2],[-493,511.4],[-482.4,499.1],
  [-472.9,485.5],[-464.8,471.6],[-457.2,457.4],[-450,443],[-443,428.6],
  [-432.2,407.2],[-420.8,386.1],[-412.5,372.9],[-403.6,359.8],[-394.3,347.1],
  [-389,340.4],[-384.5,341.2],[-380.4,344.3],[-367,358.6],[-365,364.4],
  T5.world(-45.8,21.1),T5.world(-34.1,23.26),T5.world(-22.2,23.581),T5.world(-10.8,23.584),
  T5.world(-4.5,23.559),T5.world(-1.959,23.766),T5.world(.517,24.623),[-319.28,395.08],
],3,false)

export const lawnWalk=new Road('穿过草坪到温室',[
  boulevardWalk.point(boulevardWalk.length),[-329.1,415.1],[-331.3,419.9],[-334.86,419.6],[-337.5,420.9],
  [-338.97,424.27],[-338.14,427.59],[-335.9,430.1],[-337.2,436.7],[-333.7,448.5],
  [-335.7,457.1],[-337.2,462.5],[-343.2,467.6],[-350.8,470.7],[-358.2,472.5],
  [-366.4,477.2],[-374.2,481.4],[-380.2,479.6],[-385.6,473.9],[-392.9,461.5],
],3,false)

// From the central stairs skirt the western pool, then turn out to the
// viewing platform. There are no overlapping segments when resuming a walk.
export const pierWalk=new Road('沿栈桥看东湖',[
  [.28,32.35],[.28,1.06],[-.57,.12],[-50.79,.12],[-51.44,-.6],
  [-51.4,-25.68],[-50.66,-26.39],[-.06,-26.39],[.73,-27.27],[.78,-34.94],
].map(([u,v])=>PIER.world(u,v)),1.5,false)

// From No. 12, up the steps between the two rows of cottages and past
// the retaining wall to the courtyard of No. 19.
export const enlaiWalk=new Road('沿恩来小道到十九栋',[
  guoStart,HOUSE_12.world(-7.413,8.249),HOUSE_12.world(-8.516,7.214),
  ENLAI.world(5.819,lowerWalk(5.819)),ENLAI.world(1.132,37.762),ENLAI.world(.057,37.125),
  ENLAI.world(0,36.169),ENLAI.world(0,1.191),...sidePath,zhouEnd,
],1.67,false)

// The axis from the stadium ends at a retaining wall. Turn right on
// its lower walk, round the foot of the eastern stair and return above.
export const scienceWalk=new Road('沿东侧石阶上理学院',[
  SCIENCE.world(0,70),
  ...[[0,47.027],[0,38.906],[.513,35.951],[2.03,34.686],[2.034,29.1],
    [2.043,25.193],[2.447,23.488],[3.415,22.918],[5.238,22.763],[16.725,22.739],
    [18.392,22.358],[18.946,21.433],[18.93,20.214],[18.255,19.589],[17.064,19.413],
    [9.464,19.417],[5.373,20.21],[2.819,20.33],[.075,20.367]].map(([u,v])=>SCIENCE.world(u,v+domeOffset)),
],2,false)

export function pathFrom(id?:string) {
  switch(id){
    case 'science':return scienceWalk
    case 'villas':return enlaiWalk
    case 'library':return terraceWalk
    case 'kunpeng':return kunpengWalk
    case 'lingbo':return pierWalk
    case 'lake':return lakeWalk
    case 'wanlin':return libraryWalk
    case 'gate':return gateWalk
    case 'ziqiang':return boulevardWalk
    case 'quad':return lawnWalk
  }
}

/** Look beyond corners, with a brief turn toward the fountain or the portico. */
export function trailView(route:Road,s:number):[V2,number] {
  const far=route.point(Math.min(s+14,route.length))
  const look=(target:V2,t:number):V2=>[lerp(far[0],target[0],t),lerp(far[1],target[1],t)]
  const end=route.length-s
  if(route===kunpengWalk) {
    if(s<41) {
      const turn=smooth(27,33,s)
      // Read the two columns first, then tilt up as the wings turn in profile.
      const pitch=11.4+9*smooth(3,11,s)-6*smooth(13,17,s)+14*smooth(17,20,s)
        +45*smooth(20,22.7,s)-15*smooth(23.9,27.5,s)
      const [a,b]=route.point(s+5+9*smooth(32,41,s))
      return [[lerp(KUNPENG.x,a,turn),lerp(KUNPENG.z,b,turn)],lerp(pitch,2,turn)]
    }
    const finish=1-smooth(14,41,end)
    const arch=smooth(43,59,end)*(1-smooth(67,87,end))
    if(arch>0)return [look([-54,62],.44*arch),2+15*arch]
    return [look([0,60],finish),2+13*finish]
  }
  if(route===scienceWalk){
    // Shorten the sightline before turning through the narrow hairpin.
    const a=route.along
    const ahead=lerp(9.631,3.063,smooth(a[6]-2,a[7],s))
    const turn=smooth(a[10]-2,a[12],s)
    const first=18.4-15*smooth(11,19,s)+11.7*smooth(24,31,s)-14.3*smooth(a[7]-3,a[8]+1,s)
    const pitch=first+turn*(6+12.3*smooth(a[14]-2,a[15],s)-14.6*smooth(a[16],a[17],s))
    const point=route.point(Math.min(s+ahead,route.length)),door=SCIENCE.world(0,science.front+domeOffset)
    const t=1-smooth(1.68,8.294,end)
    return [[lerp(point[0],door[0],t),lerp(point[1],door[1],t)],lerp(pitch,24.579,t)]
  }
  if(route===enlaiWalk){
    const start=route.along[5],top=route.along[7]
    const turn=smooth(1.174,5.513,s)
    if(s<start){
      const [x,z]=HOUSE_12.world(-5.624,5.223),[u,v]=route.point(Math.min(start+3,s+7))
      return [[lerp(x,u,turn),lerp(z,v,turn)],13.6-14.1*turn+19*smooth(start-4.282,start+.21,s)]
    }
    const summit=smooth(top-3.73,top+1.583,s)
    const [x,z]=route.point(Math.min(s+6.6,top+.485))
    const [u,v]=route.point(Math.min(route.length,s+5.768))
    if(s<top+1.583)return [[lerp(x,u,summit),lerp(z,v,summit)],18.5-16.1*summit]
    const seeDoor=1-smooth(1.58,13.742,end)
    return [look(HOUSE_19.world(-5.766,6.081),seeDoor),2.4+11.5*seeDoor]
  }
  if(route===terraceWalk) {
    const turn=1-smooth(2,16,end)
    return [look(terraceView.face,turn),-4+(terraceView.pitch+4)*turn]
  }
  if(route===pierWalk){
    const open=smooth(6,22,s)
    const glance=smooth(40,51,s)*(1-smooth(57,76,s))
    const finish=smooth(0,19,19-end)
    if(finish>0)return [look(PIER.world(57,-78),finish),-5+6*finish]
    return [look(PIER.world(-40,-38),.35*glance),-10+open*5.6]
  }
  if(route===gateWalk) {
    if(s<18)return [look([GATE.x,GATE.z],1-smooth(7,17,s)),7*(1-smooth(8,18,s))]
    if(s<67)return [look(HANLIN.world(0,4),.37*smooth(18,29,s)*(1-smooth(38,67,s))),-.84]
    return [look([-540,544],.11+.89*(1-smooth(0,23,end))),1.54]
  }
  if(route===boulevardWalk){
    const toQuad=smooth(94,123,s)*(1-smooth(136,168,s))
    if(toQuad>0)return [look([-397,494],toQuad*.295),1.41]
    if(end>71)return [far,1.62]
    const turn=1-smooth(9,56,end)
    return [look([-308.9,370.5],.73*turn+.27*(1-smooth(0,13,end))),2+12*turn]
  }
  if(route===lawnWalk){
    if(s<33)return [look([-393,503],.51*(1-smooth(12,33,s))),-.85]
    if(s<62)return [look([-353,490],.13*(1-smooth(42,62,s))),0]
    const t=smooth(62,92,s)
    return [look([-379.7,423.6],t*.53+.47*(1-smooth(0,32,end))),3*t]
  }
  if(route===lakeWalk) {
    if(s<55)return [look([-112,253],.36*(1-smooth(36,55,s))),2.5]
    const t=smooth(55,80,s)
    return [look(MUSEUM.world(museumEntry.x,museumEntry.z),.48*t+.52*smooth(123,route.length,s)),
      3+12*smooth(83,139,s)-11*smooth(139,route.length,s)]
  }
  if(s<113){
    const entry=smooth(11,33,s),side=smooth(46,62,s),leave=smooth(70,96,s)
    const u=lerp(lerp(3.3,museumEntry.x,entry),museumSign.x,side)
    const v=lerp(lerp(-9.62,museumEntry.z,entry),museumSign.z,side)-leave*26
    return [look(MUSEUM.world(u,v),1-smooth(72,113,s)),17-12*smooth(17,49,s)+7*side-10*leave]
  }
  const t=1-smooth(15,92,end)
  // Aim across the front court first, then towards the columns as we turn in.
  return [look([-240,485],t),2+13*t]
}
