import type { DetailView } from './places.ts'
import { garden } from './world/nurseryPlan.ts'
import { arch, front } from './world/primaryPlan.ts'
import { Frame, type V3 } from './world/math.ts'

function viewPoint(f:Frame){
  return (u:number,y:number,v:number):V3=>{
    const [x,z]=f.world(u,v)
    return [x,y,z]
  }
}

const gate=viewPoint(front),hall=viewPoint(arch)
export const primaryViews:DetailView[]=[{
  slug:'primary',label:'一附小',lookout:true,
  venue:{title:'武汉大学第一附属小学',subtitle:'球场上方',era:'一附小',
    aliases:'一附小 武大一附小 武大附小 武大第一附属小学 一附小教学楼',pin:hall(0,30.79,-2.512)},
  text:'站在蓝色球场上，左边是东湖中学旧校舍，正前方是两幅壁画。沿台阶穿过拱门就能进入教学楼内院。画面按实景配色重新绘制。',
  eye:hall(0,10.645,30.042),target:hall(0,18.427,0),fov:44.57,
  frame:[-1,1].flatMap(k=>[hall(12.318*k,27.428,1.256),hall(10.643*k,29.628,.35),hall(5.862*k,9.025,7.44)]),
  portrait:{eye:hall(.317,11.426,38.668),target:hall(.162,19.619,0),
    frame:[-1,1].flatMap(k=>[hall(11.278*k,28.66,.763),hall(6.155*k,9.134,7.439)])},
  start:{walk:arch.world(0,20.627),face:arch.world(0,-3.311),pitch:16.62,walkFov:63,walkSpan:10.15},
},{
  slug:'yard',label:'内院',lookout:true,
  venue:{title:'一附小内院',subtitle:'拱门内侧',era:'一附小',aliases:'一附小连廊',pin:hall(0,28.765,-5.88)},
  text:'回头看拱门。上面三层窗横跨两侧走廊，左手是小拱廊和带方孔的花墙，右手是圆柱托起的挑廊。廊宽和窗距按照片推算。',
  eye:hall(-.776,13.127,-26.186),target:hall(.503,18.731,-6.54),fov:54.632,
  frame:[hall(-4.603,11.537,-6.69),hall(5.31,11.537,-6.71),hall(-4.564,27.316,-6.734),
    hall(5.222,27.45,-6.72),hall(5.611,23.217,-14.274),hall(-4.153,19.31,-15.331)],
  portrait:{eye:hall(.356,13.242,-30.281),target:hall(.237,18.493,-6.56),
    frame:[hall(-4.517,11.521,-6.69),hall(5.329,11.561,-6.69),hall(-4.577,27.607,-6.73),hall(5.376,27.601,-6.748)]},
  start:{walk:arch.world(.491,-24.765),face:arch.world(.404,-5.743),pitch:14.719,walkFov:61,walkSpan:7.1},
},{
  slug:'schoolgate',label:'校门',lookout:true,
  venue:{title:'一附小校门',subtitle:'八一路一侧',era:'一附小',aliases:'一附小南门 一附小大门',pin:gate(.041,22.529,-2.642)},
  text:'校名横排在雨篷上方，左侧立柱上还有一行竖排校名。台阶中间的石牌从左到右竖写“诚信、睿智、健康、乐观”。',
  eye:gate(2.425,7.126,21.937),target:gate(.228,11.295,3.238),fov:43.169,
  frame:[-1,1].flatMap(s=>[gate(8.365*s,15.935,3.565),gate(6.732*s,5.552,6.763)]),
  portrait:{eye:gate(.132,7.567,29.661),target:gate(.062,11.196,3.164),
    frame:[gate(-7.703,16.046,3.597),gate(7.689,16.11,3.66),gate(-4.238,6.47,4.31),gate(4.125,5.636,6.17)]},
  start:{walk:front.world(.612,17.364),face:front.world(.118,2.534),pitch:15.115,walkFov:62,walkSpan:6.95},
}]

const north=new Frame(-516.9226,-129.7467,.0454233),at=viewPoint(north)
export const secondView:DetailView={
  slug:'second',label:'二附小',
  venue:{title:'武汉大学第二附属小学',subtitle:'桂园西北侧',era:'工学部校区',
    aliases:'二附小 武大二附小 二附小工学部校区',pin:at(-3.961,17.72,14.493)},
  text:'茶港路旁，两排教学楼一长一短，东端用走廊连接。空中可以看见朝西敞开的院子。外廊、楼层和窗列按屋顶轮廓估计。',
  eye:at(-73.537,55.451,35.992),target:at(1.154,8.263,1.167),fov:39.52,
  frame:[at(-36.189,17.457,19.446),at(-36.137,1.575,9.686),at(-10.885,17.26,-19.452),
    at(33.258,17.432,-19.417),at(36.23,1.873,16.835),at(35.713,17.29,10.44)],
  start:{walk:north.world(-23.221,-1.43),face:north.world(20.411,.418),pitch:9.43,walkFov:61,walkSpan:12.59},
}

const point=viewPoint(garden)
export const nurseryView:DetailView={
  slug:'nursery',label:'一分园',lookout:true,
  venue:{title:'武汉大学幼儿园一分园',subtitle:'珞珈山南侧',era:'一分园',
    aliases:'武汉大学幼儿园 武大幼儿园 幼儿园一分园 武大一分园 一分园',pin:point(-13.211,29.955,-4.892)},
  text:'沿操场看，红楼在这里拐了一个弯。两座尖山墙各开三扇圆窗，紧挨着锥顶楼梯塔。长窗下的金字写着「享珞珈之灵秀，育书香之稚子」。',
  eye:point(12.314,19.715,-29.973),target:point(-12.318,23.17,-9.548),fov:35.31,
  frame:[point(-23.682,17.612,-14.32),point(-21.38,32.391,-14.294),point(-19.278,30.963,-9.573),
    point(-12.453,31.117,-5.816),point(-3.839,17.41,-9.022),point(-4.65,28.33,-8.68)],
  portrait:{eye:point(11.819,20.754,-33.42),target:point(-14.134,23.39,-9.394),
    frame:[point(-23.644,17.56,-14.42),point(-21.378,32.487,-14.294),point(-12.437,31.023,-5.84),
      point(-6.14,28.362,-5.703),point(-6.14,17.366,-5.703)]},
  start:{walk:garden.world(1.608,-25.274),face:garden.world(-14.867,-9.836),pitch:10.372,walkFov:52.6,walkSpan:12.631},
}
