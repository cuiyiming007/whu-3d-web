import type { DetailView } from './places.ts'
import { T1, T2, T3, T4, T5, T6, type Site } from './world/sites.ts'

import { fourthGate, rampAxis } from './world/fourthPlan.ts'

// Rectangular details on a vertical plane. Keep the view tied to the
// centre of the feature instead of the centre of the building.
function facade(f:Site,x:number,y:number,z:number,w:number,h:number){
  return {target:f.point(x,y,z),frame:[
    f.point(x-w/2,y+h/2,z),f.point(x+w/2,y+h/2,z),
    f.point(x-w/2,y-h/2,z),f.point(x+w/2,y-h/2,z)]}
}
export const firstViews:DetailView[]=[
  {slug:'plates',label:'金框红字',
    text:'三块方牌各嵌一个红字。细看金属框，走到四角时会折两下。蓝色雨棚的前沿低于牌底，下面有四道支撑。',
    eye:T1.point(.542,5.68,11.268),fov:36,maxRange:5,
    ...facade(T1,.35,5.434,8.463,2.312,.57),
  },{slug:'panels',label:'门扇压花',
    text:'两扇门上的大拱各有一对平肩，里面的小圆拱围住猫眼。下方各有四块凹板，两只铜把手从门缝向左右分开。',
    eye:T1.point(.722,3.416,11.056),fov:49,maxRange:4.57,
    ...facade(T1,.35,2.932,8.537,1.89,2.27),
    start:{walk:T1.world(.35,11.53),face:T1.world(.35,8.532),pitch:1.4,walkFov:52,walkSpan:2.145},
  },{slug:'bars',label:'窗栅',
    text:'二楼正中的窗前装着铁栅，十五根竖杆之间留出十四个空档。正中的横档从左通到右，上下的短横档彼此错开。',
    eye:T1.point(.516,6.605,10.995),fov:52,maxRange:4.68,
    ...facade(T1,.35,7.086,8.511,1.786,2.068),
  },
]
export const secondViews:DetailView[]=[
  {slug:'plates',label:'深色方牌',
    text:'教二也用三块方牌，边框和字都比教一深。中间的“二”上短下长，两端的“教”“楼”与教一门上的笔形相近。',
    eye:T2.point(.125,5.315,7.624),fov:39,maxRange:4.54,
    ...facade(T2,0,5.715,5.131,2.191,.589),
  },{slug:'petals',label:'铁花',
    text:'固定在门顶的铁花分成十三格。每格用一对细金属条弯出叶片。上排连成波纹，下面两排在竖杆旁合成菱形。',
    eye:T2.point(-.131,3.51,7.588),fov:39,maxRange:4.65,
    ...facade(T2,0,3.369,5.384,2.076,1.065),
    start:{walk:T2.world(.1,8.21),face:T2.world(0,5.39),pitch:24.7,walkFov:46,walkSpan:2.34},
  },
]
export const sixthViews:DetailView[]=[
  {slug:'plate',label:'弧形楼牌',
    text:'雨棚中央的银色楼牌向外拱起，四角各有一朵红花。转到侧面，可以看见上下两道金属收边都沿着弧面延伸。',
    eye:T6.point(.51,3.816,15.312),fov:29,maxRange:4.39,
    ...facade(T6,.13,4.153,12.827,1.291,.843),
  },{slug:'glass',label:'玻璃侧扇',
    text:'从四根方柱中间穿过，前方的不锈钢卷闸已经升起。两边的玻璃各有一道横条，中间留出入口，抬头可以看见檐下的方灯。',
    eye:T6.point(.14,1.926,14.55),fov:46,maxRange:8.67,
    ...facade(T6,.13,1.836,8.412,3.712,2.953),
    start:{walk:T6.world(.13,12.174),face:T6.world(.13,8.353),pitch:1.5,walkFov:56,walkSpan:3.448},
  },{slug:'lobby',label:'门厅',
    text:'隔着门口看进去，浅色墙裙上方有一个圈起来的“静”字，蓝门偏在右边。步行可以进入这段小门厅，模型止于尽头的墙面。',
    eye:T6.point(.123,1.969,10.21),fov:49,lookout:true,
    portrait:{eye:T6.point(.146,2.047,11.718)},
    ...facade(T6,.283,1.738,6.205,2.051,1.831),
    start:{walk:T6.world(.13,9.799),face:T6.world(.13,6.172),pitch:-1.73,walkFov:53,walkSpan:1.741},
  },
]

export const thirdViews:DetailView[]=[
  {slug:'plate',label:'楼牌',
    text:'三楼中间这一跨最宽。两边浅黄栏板之间换成一整块银色楼牌。三个字的笔势和教一、教二不同，四角各有一朵小红花。',
    eye:T3.point(1.372,10.024,7.63),fov:27,maxRange:6.71,
    ...facade(T3,1.1,9.533,3.489,2.978,1.239),
  },{slug:'doors',label:'格门',maxRange:13.91,
    text:'格门上方的三排玻璃连成一线。中间四扇门已向里收起，两侧还留着一截金属挡板。可以步行进门，看尽头的菱形花格。',
    eye:T3.point(1.4,2.608,13.505),fov:38,
    ...facade(T3,1.1,2.791,6.424,5.977,3.659),
    start:{walk:T3.world(1.1,9.771),face:T3.world(1.1,1.094),pitch:2.5,walkSpan:4.81,walkFov:56},
  },{slug:'light',label:'双灯',
    text:'两根中柱各装一对壁灯。黑色灯架分成两支，乳白的灯罩下宽上尖，两个尖顶向外分开。',
    eye:T3.point(4.941,3.205,8.432),fov:39,maxRange:3.133,
    ...facade(T3,3.852,3.301,6.706,.73,1.236),
    start:{walk:T3.world(4.733,9.271),face:T3.world(3.852,6.697),pitch:29.86,walkFov:42,walkSpan:1.364},
  },{slug:'steps',label:'阶沿',lookout:true,
    text:'沿扶手往下看。两块斜栏板夹在短柱之间，末端的黄墙比最后一级台阶伸得更远，顶边沿着几段小弧线落到地面。',
    eye:T3.point(4.72,2.128,12.106),target:T3.point(7.94,1.122,8.884),fov:42,
    frame:[T3.point(7.72,2.2,7.22),T3.point(8.093,.958,7.32),T3.point(8.113,.082,10.54),T3.point(8.09,1.369,9.462)],
  },{slug:'screen',label:'花格',maxRange:7.083,
    text:'侧梯旁的短墙只到三楼。前面两扇八角花格上下排列，第三扇靠里，位置又高出一截。每扇两端是长方回纹，中间像几行错缝的砖。',
    eye:T3.point(14.303,5.714,9.851),target:T3.point(18.061,5.442,8.595),fov:58,
    frame:[T3.point(18.038,7.281,6.491),T3.point(18.038,6.354,6.459),T3.point(18.038,3.638,10.32),T3.point(18.038,6.28,10.31)],
    start:{walk:T3.world(16.577,9.426),face:T3.world(18.076,9.638),pitch:39.25,walkFov:43,walkSpan:1.48},
  },{slug:'wing',label:'转角',maxRange:10.116,
    text:'从外廊转角看向东翼。中段还有一层挑廊，两翼的屋檐在这里降下一层。外墙上，浅黄色横带分开上下两排窗。',
    eye:T3.point(20.443,14.606,14.247),target:T3.point(16.001,13.519,5.391),fov:63,
    frame:[T3.point(11.056,17.532,4.122),T3.point(14.527,8.887,6.174),T3.point(21.632,16.812,6.361),T3.point(20.173,10.224,6.313)],
  },
]

export function atFourth(x:number,y:number,z:number){
  const [u,v]=fourthGate.world(x,z)
  return T4.point(u,y,v)
}

const fourthWalk=(x:number,z:number)=>T4.world(...fourthGate.world(x,z))
const q=atFourth
export const fourthViews:DetailView[]=[
  {slug:'tablet',label:'门楣',
    text:'“第四教学楼”五个金字落在一道浅凹槽里，槽上有细长的压条。横梁下悬着两只摄像头，左小右大。',
    eye:q(.382,5.12,8.86),target:q(0,5.287,5.525),fov:36,maxRange:6.791,
    frame:[q(-1.193,5.528,5.527),q(1.214,5.524,5.527),q(.118,4.567,5.427),q(-.911,4.671,5.43)],
  },{slug:'drips',label:'瓦当',
    text:'门廊正檐有三十二枚圆瓦当，正中对着一块尖头滴水。沿瓦头向上看，筒瓦一节搭一节，直到转角的石脊。',
    eye:q(3.311,5.51,10.591),target:q(3.06,6.336,6.982),fov:36,maxRange:6.421,
    frame:[q(1.774,6.102,7.024),q(4.347,6.598,7.013),q(4.48,7.185,7.123)],
  },{slug:'corner',label:'转角',
    text:'门廊右侧还能看到另一重较高的绿瓦檐。它绕着楼梯间斜墙转弯，檐下有两扇细窄气窗，气窗下方是红色门牌。',
    eye:q(9.117,6.233,11.838),target:q(4.709,5.918,3.561),fov:46,
    frame:[q(3.547,6.325,6.956),q(5.728,8.186,3.575),q(7.875,7.819,.627),q(6.098,3.554,1.192),q(3.435,3.224,2.371)],
  },{slug:'octagon',label:'八角窗',lookout:true,
    text:'斜墙上的两扇八角窗上下相对。沿窗洞往里看，四角的斜杆接到中间的方框，下面一扇的小窗向外撑开。',
    eye:q(8.563,4.588,3.745),target:q(6.119,4.795,1.17),fov:48,
    portrait:{eye:q(9.57,4.634,4.283)},
    frame:[q(6.121,6.073,1.171),q(6.115,3.51,1.174),q(5.745,4.226,1.601),q(6.521,5.495,.817)],
  },{slug:'steps',label:'内阶',
    text:'从两根方柱之间进去，七级石阶升向玻璃门。深色扶手在最后一级前收住，卷闸上方并列五格高窗。',
    eye:q(.274,2.921,4.972),target:q(0,3.855,-1.281),fov:49,maxRange:8.231,
    frame:[q(-2.028,6.124,-1.442),q(2.028,6.124,-1.442),q(-2.102,2.136,.489),q(2.097,2.132,.508)],
    start:{walk:fourthWalk(0,4.259),face:fourthWalk(0,-1.541),pitch:6.7,walkFov:53,walkSpan:4.469},
  },{slug:'ramps',label:'双坡',
    text:'正中六级台阶直达平台，石栏在最下一级收住。左右两条坡道向外斜展，坡脚之间的空地划出自行车停放区。切换步行可从右坡上楼。',
    eye:q(2.151,13.234,22.847),target:q(0,2.456,6.685),fov:53,
    frame:[q(-9.531,.691,10.269),q(9.527,.691,10.263),q(-3.664,6.357,6.972),q(3.648,6.383,6.994),q(0,.437,8.132)],
    start:{walk:fourthWalk(...rampAxis.world(0,10.319)),face:fourthWalk(...rampAxis.world(0,0)),pitch:6,walkFov:55,walkSpan:5.313},
  },
]

export const fifthViews:DetailView[]=[
  {slug:'sign',label:'雨棚',
    text:'雨棚上沿往里收，下沿向外探。五个金字顺着蓝绿色面板一起倾斜。转向侧面看，能看见笔画凸出面板的厚度。',
    eye:T5.point(1.021,4.811,23.217),fov:38,maxRange:12.15,
    ...facade(T5,0,5.952,15.487,5.941,1.039),
  },{slug:'gilt',label:'八字',
    text:'陶瓷砖竖向排列，八个金字分作上下两行。第二个字和第三个字之间留着较宽的空隙。斜着看，可以辨认字侧窄窄的一圈金边。',
    eye:T5.point(2.537,18.96,21.578),fov:43,maxRange:15.981,
    ...facade(T5,0,19.789,10.671,9.148,3.863),
  },{slug:'doors',label:'双扇',
    text:'两排红色石柱前宽后窄。后排两柱之间，四组双扇玻璃门依次排开。每对长拉手背后都有两道细横线。',
    eye:T5.point(.572,2.643,17.348),fov:51,maxRange:11.82,
    ...facade(T5,0,2.873,10.391,8.368,3.106),
    start:{walk:T5.world(0,15.371),face:T5.world(0,10.271),pitch:1.47,walkFov:59,walkSpan:7.615},
  },{slug:'gallery',label:'顶廊',
    text:'西翼下方每间教室有一排长窗。往上数到第四层，窗子矮了一截。再向上，窄柱把敞廊分为八间，后墙的窗也改成了小窗。',
    eye:T5.point(-45.837,22.184,33.086),target:T5.point(-32.563,16.756,10.749),fov:44,
    frame:[T5.point(-43.241,22.94,11.372),T5.point(-43.241,10.251,10.334),
      T5.point(-22.315,11.136,10.113),T5.point(-21.889,22.89,11.445)],
  },{slug:'deck',label:'屋面',
    text:'中段屋面高于东西两翼。弧形线缆从后部两端垂下，屋面上有几条深色修补带，一直延伸到靠近玻璃幕墙的矮墙前。',
    eye:T5.point(-14.438,49.911,19.61),target:T5.point(0,26.681,.59),fov:50,
    frame:[T5.point(-11.832,25.448,9.519),T5.point(11.88,25.448,9.51),
      T5.point(-11.838,26.817,-9.611),T5.point(11.872,26.811,-9.616),T5.point(0,27.835,10.524)],
  },{slug:'shaft',label:'管井',
    text:'西端围墙里有两片波纹板，颜色一深一浅。旁边的细圆管高过矮墙。向东转，可以和另一端较空的屋面作比较。',
    eye:T5.point(-50.412,38.719,16.763),target:T5.point(-46.132,24.513,.093),fov:45,
    frame:[T5.point(-53.046,24.821,6.649),T5.point(-53.093,24.847,-10.364),
      T5.point(-45.48,27.518,-8),T5.point(-43.447,24.69,7.538),T5.point(-46.231,28.369,-1.79)],
  },
]
