import type { DetailView } from './places.ts'
import { Frame, type V3 } from './world/math.ts'
import { atBoguan as bg, boguan } from './world/boguanPlan.ts'
import { suppliesDoor } from './world/annexPlan.ts'
import { eastFrame, westFrame } from './world/wingPlan.ts'

// The door frames face out from the wall. Use the adjoining pavement
// level as the height datum, especially on the hillside by 梅园二路.
function basis(f:Frame,h:number){
  const at=(x:number,y:number,z:number):V3=>{
    const [u,v]=f.world(x,z)
    return [u,h+y,v]
  }
  const start=(x:number,z:number,faceX:number,faceZ:number,pitch:number,walkFov:number,walkSpan:number)=>
    ({walk:f.world(x,z),face:f.world(faceX,faceZ),pitch,walkFov,walkSpan})
  return {at,start}
}

const {at:east,start:eastStart}=basis(eastFrame,37.4270)
export const eastView:DetailView={
  slug:'east',label:'东侧低屋',
  text:'隔着小路看水工所东山墙。近处的低屋伸出左右两翼，中间向里退了一段，沿外墙能走进凹口。低屋的用途、门位和檐高还待核实。',
  eye:east(-9,18,16),target:east(0,4,-.2),fov:46,lookout:true,
  frame:[east(-9,4,2.3),east(9,4,2.3),east(-6,5.8,-.4),east(6,5.8,-.4),east(0,.24,-.39),east(0,10,-8)],
  start:eastStart(.1,8.2,0,-.39,13,54,7.6),
}

const {at:west,start:westStart}=basis(westFrame,7.1740)
export const octagonView:DetailView={
  slug:'octagon',label:'八角楼',
  venue:{title:'博观楼八角配楼',subtitle:'博观楼西南侧',era:'科技路',aliases:'八角配楼 八边形配楼 八角楼',pin:west(-3,8.91,0)},
  text:'沿博观楼外墙转过来，一段短翼接着八边形的配楼。上层窗带绕过墙角，檐口和两层窗之间各有一道浅色横带。',
  eye:west(-12,14,21),target:west(-2,5,0),fov:46,lookout:true,
  frame:[west(-10.44,7.3,3.2),west(-3,8.26,0),west(3.7,7.3,3.3),west(6.9,6.3,1.38),west(-6.8,0,6.9),west(0,0,6.9)],
  start:westStart(-3,14.7,-3,6.95,17,54,7.5),
}

const {at:collection,start:collectionStart}=basis(new Frame(-268.636191,776.982837,1.127979038),14.5503)
export const collectionView:DetailView={
  slug:'collection',label:'保藏中心',
  venue:{title:'典型培养物保藏中心',subtitle:'学府东路',era:'实验楼',aliases:'中国典型培养物保藏中心 保藏中心 CCTCC',pin:collection(0,9.62,-3)},
  text:'外墙贴着白色小方砖，金属包边的雨篷在门前划出一道弧线。顺着棕红色门柱向上看，二楼一排窄窗正对门廊。',
  eye:collection(1,2.83,16.181),target:collection(0,3.515,.35),fov:33,lookout:true,
  frame:[collection(-5,3.42,1.53),collection(5,3.42,1.53),collection(0,.17,.15),collection(0,6.97,.159)],
  start:collectionStart(0,11.93,0,.165,6.9,42,10),
}

const {at:supplies,start:suppliesStart}=basis(suppliesDoor,29.8593)
export const suppliesView:DetailView={
  slug:'supplies',label:'饮食',
  venue:{title:'饮食服务中心',subtitle:'梅园二路',era:'后勤服务',aliases:'饮食中心',pin:supplies(0,12.6,-3)},
  text:'从梅园二路走上台阶，玻璃门上方的雨篷与二楼窗台相接。路面低于门槛，台阶数量和栏杆样式根据坡度推定。',
  eye:supplies(2,1.5,12.32),target:supplies(0,2.453,1.854),fov:48,lookout:true,
  frame:[supplies(-2.54,-1.06,3.4),supplies(2.54,-1.06,3.4),supplies(-3,3.9,1.65),supplies(3,3.9,1.65),supplies(0,6.22,.165)],
  portrait:{eye:supplies(.56,1.5,12.84),target:supplies(0,2.01,1.69),
    frame:[supplies(-2.47,-1.06,3.4),supplies(2.47,-1.06,3.4),supplies(-3,3.94,1.62),supplies(3,3.94,1.62),supplies(0,5.14,.16)]},
  start:suppliesStart(0,8.5,0,.165,14,56,6.2),
}

const {at:bank,start:bankStart}=basis(new Frame(19.881691,490.885597,-2.237376961),28.7082)
export const bankView:DetailView={
  slug:'bank',label:'农行',
  venue:{title:'中国农业银行',subtitle:'梅园二路',era:'梅园网点',aliases:'农业银行 农行',pin:bank(0,9.73,-3)},
  text:'顺坡往北，银行门前的两根方柱托起雨篷。正门两旁是成对的长窗，外墙在山坡一侧逐渐变矮。招牌和窗格样式为估计。',
  eye:bank(1,2.83,14.712),target:bank(0,3.26,.35),fov:42,lookout:true,
  frame:[bank(-6.98,3.94,.232),bank(6.98,3.94,.232),bank(0,.172,.18),bank(0,7,.17)],
  portrait:{eye:bank(.29,3.12,15.17),frame:[bank(-4.9,3.94,1.172),bank(4.9,3.94,1.172),bank(0,.2,.174),bank(0,6.98,.172)]},
  start:bankStart(0,9.851,0,.165,13,52,9.7),
}

const {at:retired,start:retiredStart}=basis(new Frame(34.620038,937.537927,-3.027152348),17.5178)
export const retiredView:DetailView={
  slug:'retired',label:'活动楼',
  venue:{title:'离退休教职工活动中心',subtitle:'珞珈山路',era:'老年大学',aliases:'老干部活动中心 离退休工作处 老年大学',pin:retired(0,12.45,-3)},
  text:'两翼沿院子折成一个转角，三层教室面向街道。屋面沿用航拍中的深浅两色，入口和门牌的位置按楼形推定。',
  eye:retired(7,15.35,28),target:retired(-4,5.815,-3),fov:50,lookout:true,
  frame:[retired(-15,10.91,-1.1),retired(5.79,11,-1),retired(0,.21,.21),retired(-9,5.1,-11)],
  portrait:{eye:retired(1,2.83,12.493),target:retired(0,4.496,.35),
    frame:[retired(-3.7,4.04,1.36),retired(3.7,4.04,1.36),retired(0,.2,.17),retired(0,9.98,.21)]},
  start:retiredStart(0,11,0,.165,12,53,9.4),
}

const {at:shop,start:shopStart}=basis(new Frame(221.098826,972.112563,-3.063231500),21.0694)
export const fifthView:DetailView={
  slug:'fifth',label:'超市',
  venue:{title:'珞珈自强超市五店',subtitle:'珞珈山路',era:'第五连锁店',aliases:'自强五店 第五连锁店 珞珈自强超市第五连锁店',pin:shop(0,13,-3)},
  text:'走近红色店招，右下角可以读到「第五连锁店」。门旁的窗上有卷帘，二楼的外机挨着窗台。旁边几家店铺按地图位置排布。',
  eye:shop(-3.8,3.17,12.8),target:shop(0,2.989,.591),fov:46,lookout:true,
  frame:[shop(-6.624,5.13,1.42),shop(6.624,5.13,1.42),shop(-2,.21,.21),shop(2,.21,.21),shop(0,7,.21)],
  portrait:{eye:shop(-.195,3.124,16.44),frame:[shop(-5.917,4.11,1.42),shop(6.145,4.11,1.42),shop(0,.22,.17),shop(0,6.4,.2)]},
  start:shopStart(0,11.683,0,.165,3.553,58,13.65),
}

const {at:guest,start:guestStart}=basis(new Frame(974.907618,668.806464,2.437978871),15.6596)
export const guestView:DetailView={
  slug:'guest',label:'外专楼',
  venue:{title:'外专楼',subtitle:'枫园东侧',era:'四层楼',aliases:'武汉大学外国专家招待所 外国专家招待所',pin:guest(0,16.7,-3)},
  text:'外专楼依山而建，米黄色墙面上能看到四层窗。绕向山坡，底层逐渐隐入坡地。入口和窗台的高度根据地形估计。',
  eye:guest(-9,23,37),target:guest(0,8,-2),fov:46,lookout:true,
  frame:[guest(-14.6,14.94,-2.15),guest(16,14.94,-2.15),guest(0,.21,.21),guest(-11,3.9,.13),guest(15,3.9,.13)],
  start:guestStart(-.5,12.3,0,.165,22,60,11.23),
}

const boguanSteps={
  walk:boguan.world(21.837,14.75),face:boguan.world(21.771,.611),
  pitch:21.16,walkFov:60,walkSpan:13.72,
}
export const boguanViews:DetailView[]=[
  {slug:'slots',label:'成对窄窗',
    venue:{title:'博观楼西面',subtitle:'科技路',era:'珞珈广场南'},
    text:'沿科技路走，四层高的窄窗两两成对。竖肋从一层顶上的腰线一直伸到屋檐，屋檐上方还能看到一排白色支架。',
    eye:bg(-27.57,21.94,23.88),target:bg(-5.65,11.13,.1),fov:53,lookout:true,
    frame:[bg(-26.27,4.34,0),bg(-26.27,22.21,0),bg(13.551,4.34,0),bg(13.551,21.743,0)],
    portrait:{eye:bg(-21.841,13.183,19.486),target:bg(-14.37,12.33,.2),
      frame:[bg(-20.964,4.71,.3),bg(-20.964,19.058,.3),bg(-8.17,4.711,.3),bg(-8.17,19.058,.3)]},
    start:{walk:boguan.world(-8.586,12.371),face:boguan.world(-5.588,.3),pitch:34.238,walkFov:64,walkSpan:11.94}},
  {slug:'grille',label:'八列窗',
    venue:{title:'博观楼门廊',subtitle:'雨棚上方',era:'科技路'},
    text:'门口两根方柱托着宽雨棚。抬头看，九道白色细肋夹着八列深色玻璃，窗格和旁边的成对窄窗有不同的宽度。',
    eye:bg(18.146,10.742,15.562),target:bg(21.8,11.031,.362),fov:54,lookout:true,
    frame:[bg(17.63,18.995,.51),bg(25.95,18.995,.51),bg(17.63,4.432,.51),bg(25.95,4.432,.51)],
    portrait:{eye:bg(17.491,10.639,18.546)},
    start:boguanSteps},
  {slug:'return',label:'南翼',
    venue:{title:'博观楼南翼',subtitle:'桂园方向',era:'科技路东'},
    text:'转到南面，窗洞变宽了。十一组窗从西向东一字排开，每扇窗下面都伸出一小段白色窗台，靠近八角楼的一端留有一段实墙。',
    eye:bg(63.253,28.649,-59.844),target:bg(34.38,11.125,-38.252),fov:48,
    frame:[bg(34.38,19.923,-13.231),bg(34.38,2.36,-13.231),bg(34.38,19.923,-62.38),bg(34.38,2.783,-62.38)],
    portrait:{eye:bg(52.63,18.473,-56.551),target:bg(34.38,11.02,-49.161),
      frame:[bg(34.38,4.672,-56.138),bg(34.38,20.279,-56.138),bg(34.38,4.672,-41.629),bg(34.38,20.279,-41.629)]},
    start:{walk:boguan.world(46.132,-52.129),face:boguan.world(34.411,-49.268),pitch:26.121,walkFov:55,walkSpan:11.32}},
  {slug:'apron',label:'蓝棚',
    venue:{title:'博观楼屋面',subtitle:'南翼与东台',era:'科技路东'},
    text:'蓝棚向院子里倾斜，外侧的平屋面一直留到南檐。东边另有一片低平台，上面能看到两排设备。平台高度按航拍中的遮挡关系估算。',
    eye:bg(57.15,58.62,-55.113),target:bg(19.839,16.641,-43.163),fov:44,
    frame:[bg(33.956,20.359,-61.736),bg(24.479,22.31,-14.956),bg(33.817,20.356,-12.314),bg(-14.415,9.523,-59.531)],
    start:boguanSteps},
]
