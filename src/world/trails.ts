import { Road } from './streets.ts'
import { lerp, smooth, type V2 } from './math.ts'
import { GATE, HANLIN, KUNPENG } from './terrain.ts'
import { MUSEUM } from './sites.ts'
import { PIER } from './lingboPlan.ts'

// Turn at the library, take the west side of the centre stairs, then fan
// out along the south parapet once the last light well is behind us.
export const terraceView={
  walk:[-22.5,65.84] as V2,face:[-42,97] as V2,pitch:-19.1,walkFov:61,
}
export const terraceWalk=new Road('走到樱顶观景',[
  [0,22],[0,26.7],[-4,28.1],[-7.3,29],[-8.54,30.5],
  [-8.54,59.45],[-8.9,60.96],[-10.56,62.52],[-16.4,64.4],terraceView.walk,
],2.4,false)

// Footway 1444783636, in walking order from the square to Sakura Avenue.
export const squarePath=new Road('鲲鹏广场东侧步道',[
  [-194.7,118.7],[-192.3,119.3],[-189.2,120.2],[-185.2,120.8],[-180.4,121],
  [-175.2,120.5],[-170.6,119.7],[-165.9,117.4],[-161.1,113.3],[-157.9,110.3],
  [-154.6,107.9],[-150.5,105.3],[-147.7,105],[-145.9,104.9],
],2.4,false)

// Pass the inscription, round the right side of the sculpture and leave
// between the beds. The curved path meets the west end of the avenue.
export const kunpengWalk=new Road('沿樱花大道到老斋舍',[
  ...[[3.88,12.26],[2.12,11.29],[-.23,10.78],[-.71,10.19],[-.81,6.22],[-.52,5.16],
    [1.32,4.98],[3.36,4.9],[3.92,4.22],[4.85,.75],[5.63,-2.7],[5.16,-3.6],
    [2.92,-4.14],[2.2,-5.07],[2.75,-8.9],[3.43,-10.43],[5.35,-10.65]
  ].map(([u,v])=>KUNPENG.world(u,v)),
  ...squarePath.pts.slice(1),[-143.16,107.77],[-139.5,110.96],[-136.4,109.4],
  [-112,89.62],[-105,88.7],[-94,87.1],[-64,83.84],[-38,81.43],[-18,80.1],
  [-7.45,80.19],[-4.29,81.67],[-1.15,84.6],[0,90.3],
],2,false)

/** Routes follow the same centreline/projection rules as the mapped roads.
 * Reprojecting on resume lets a visitor turn around or take a few free steps. */
export const lakeWalk=new Road('沿湖走到万林馆',[
  [-116,211.9],[-123,214.2],[-143.7,220.4],[-151,225.1],[-161.9,233.3],
  [-164.1,239.2],[-163.55,243.22],[-158.7,248.8],[-147.3,258.6],[-132.6,273.8],
  [-139.8,279.7],[-145,285.6],[-153.9,293.9],[-142.6,314.6],
],3,false)

// Step onto the raised court, pass under the cantilever to the raked
// glazing and leave at the gap in the low railing on the west.
export const libraryWalk=new Road('看万林馆，走到总馆',[
  [-167,290.2],[-161.1,293.5],[-154.5,296.6],[-151.2,302.9],[-148.24,314.8],
  MUSEUM.world(5.4,-7.8),MUSEUM.world(2.1,-13.36),MUSEUM.world(2.25,-17.85),
  MUSEUM.world(4.92,-19.83),MUSEUM.world(10.6,-17.9),
  [-157.8,328],[-166.4,334.8],[-172.9,332.5],[-192,377.3],
  [-208.4,369.7],[-224.5,362.52],[-250.77,419.86],[-273.6,469],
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
  [-355,370.6],[-338.4,376.88],[-323.5,384.3],[-319,389.6],[-319.28,395.08],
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

export function pathFrom(id?:string) {
  switch(id){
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
    if(s<33) {
      const turn=smooth(19,28,s)
      const pitch=16-6*smooth(5,10,s)+35*smooth(11,18,s)
      const [a,b]=route.point(s+5+9*smooth(27,33,s))
      return [[lerp(KUNPENG.x,a,turn),lerp(KUNPENG.z,b,turn)],lerp(pitch,2,turn)]
    }
    const finish=1-smooth(14,41,end)
    const arch=smooth(143,166,s)*(1-smooth(173,191,s))
    if(arch>0)return [look([-54,62],.44*arch),2+15*arch]
    return [look([0,60],finish),2+13*finish]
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
    return [look([-139,337],.48*t+.52*smooth(123,route.length,s)),3+12*smooth(83,route.length,s)]
  }
  if(s<113){
    const entry=smooth(11,33,s),side=smooth(46,62,s),leave=smooth(70,96,s)
    const u=lerp(lerp(3.3,-.76,entry),15.43,side)
    const v=lerp(lerp(-9.62,-24.2,entry),-28.84,side)-leave*26
    return [look(MUSEUM.world(u,v),1-smooth(72,113,s)),17-12*smooth(17,49,s)+7*side-10*leave]
  }
  const t=1-smooth(15,92,end)
  // Aim across the front court first, then towards the columns as we turn in.
  return [look([-240,485],t),2+13*t]
}
