import type { DetailView } from './places.ts'
import { mapleCourt as court, mapleThreeFace as front, mapleApron, lowerWing } from './world/mapleDormPlan.ts'
import type { V3 } from './world/math.ts'

function third(u:number,y:number,v:number):V3{
  const [x,z]=front.world(u,v)
  return [x,mapleApron+y,z]
}
function second(u:number,y:number,v:number):V3{
  const [x,z]=lowerWing.world(u,v)
  return [x,15.508+y,z]
}
function at(u:number,y:number,v:number):V3 {
  const [x,z]=court.world(u,v)
  return [x,y,z]
}
export const mapleDormPlaces:DetailView[]=[{
  slug:'dorms',label:'西坡',
  venue:{title:'枫园一至三舍',subtitle:'枫园西坡',era:'枫园',pin:[642.68,31.5,451.2],
    aliases:'枫园宿舍 枫园宿舍区 枫园一舍 枫园1舍 枫园二舍 枫园2舍 枫园三舍 枫园3舍'},
  text:'从路旁看，二舍和三舍的两个楼段都错开半个楼身。楼下坡陡，背坡一侧有些窗台几乎贴着地面。一舍的两翼则围出一个小院。',
  eye:[643,152,526],target:[631,24,426],fov:41,
  frame:[[603,31,386],[688,31,383],[574,42,449],[617,41,478],[657,33,459]],
  start:{walk:[647.339,469.413],face:[645.713,457.852],pitch:20.371,walkFov:64,walkSpan:11.471},
},{
  slug:'second',label:'灰墙',lookout:true,
  venue:{title:'枫园二舍阳台',subtitle:'东翼转角',era:'枫园',pin:second(-8.367,5.081,1.241),aliases:'枫园二舍灰墙 枫园二舍格栅'},
  text:'翻修时二舍刷成了灰色。这里参照同期的枫园照片，给二层阳台加上错开短横的白色格栅，底边留一排窄缝。照片未标楼号，格栅样式按同组宿舍推定。',
  eye:second(-13.714,1.946,7.462),target:second(-7.99,6.243,.632),fov:51.648,
  frame:[second(-10.068,3.057,.11),second(-10.042,8.931,1.29),second(-3.501,3.417,1.12)],
  portrait:{eye:second(-12.275,2.819,8.484),target:second(-7.839,6.865,.998),
    frame:[second(-9.828,3.358,1.28),second(-9.271,11.1,1.29),second(-5.32,5.917,1.259)]},
  start:{walk:lowerWing.world(-11.664,7.212),face:lowerWing.world(-6.713,1.133),pitch:26.145,walkFov:58.921,walkSpan:7.838},
},{
  slug:'third',label:'三舍门前',
  venue:{title:'枫园三舍门前',subtitle:'西翼入口',era:'枫园',pin:third(3.215,2.669,2.693),
    aliases:'枫园三舍门牌 枫三门前 三舍门厅 枫园3舍门口'},
  text:'三舍门前有块蓝底圆牌，红色的「3」夹在白字中间。沿着雨棚往左看，五间阳台由竖墙隔开，栏板两端留出深色百叶。',
  eye:third(8.443,2.164,17.799),target:third(-.611,7.194,1.19),lookout:true,fov:51.682,
  frame:[third(-9.419,15.881,1.611),third(8.79,15.882,1.562),third(6.979,.206,2.798),third(-8.511,.561,2.458)],
  portrait:{eye:third(7.624,2.36,23.479),target:third(1.155,8.343,1.237),
    frame:[third(-5.827,15.942,1.557),third(8.783,15.873,1.564),third(6.989,.316,2.784)]},
  start:{walk:front.world(2.287,9.129),face:front.world(4.714,2.783),pitch:11.593,walkFov:59.821,walkSpan:6.796},
},{
  slug:'breeze',label:'花墙',lookout:true,
  venue:{title:'枫园三舍花墙',subtitle:'楼梯间',era:'枫园',pin:third(7.956,8.361,.9),aliases:'三舍花墙 枫园花墙'},
  text:'紧挨着三舍阳台，四层花墙分别嵌在楼梯间的梁下。竖条或长或短，横条从旁边接过来，透过小孔能看见后面的暗窗。',
  eye:third(4.856,7.077,6.073),target:third(7.481,8.11,.937),fov:43.811,
  frame:[third(6.745,6.69,.906),third(9.151,9.317,.906),third(6.106,7.322,1.328)],
  portrait:{eye:third(5.114,6.248,8.282),target:third(7.65,8.158,.925),
    frame:[third(6.751,6.685,.906),third(9.112,9.306,.901)]},
  start:{walk:front.world(4.184,10.221),face:front.world(7.858,.9),pitch:30.859,walkFov:63.192,walkSpan:10.019},
},{
  slug:'east',label:'东坡',
  venue:{title:'枫园四至十舍',subtitle:'食堂东侧',era:'枫园',pin:[784.328,32.691,497.165],
    aliases:'枫园四舍 枫园4舍 枫园五舍 枫园5舍 枫园六舍 枫园6舍 枫园七舍 枫园7舍 枫园八舍 枫园8舍 枫园九舍 枫园9舍 枫园十舍 枫园10舍'},
  text:'四舍有阳台，隔着小路相望的五舍只有窗。再往东，六舍和七舍连成一栋。沿路一直往东，八舍和十舍的入口隔着小路相对。',
  eye:[789,134,613],target:[823,22,518],fov:43,
  frame:[[762,31,487],[762,33,534],[886,31,508],[882,32,551],[851,39,545]],
  start:{walk:[799.515,514.624],face:[777.127,510.394],pitch:13.168,walkFov:63,walkSpan:20.717},
},{
  slug:'north',label:'北坡',
  venue:{title:'枫园十一至十三舍',subtitle:'篮球场两侧',era:'枫园',pin:[717.7,29.432,428.086],
    aliases:'枫园十一舍 枫园11舍 枫园十二舍 枫园12舍 枫园十三舍 枫园13舍'},
  text:'从楼前的小路看十三舍，二楼阳台外罩着金属格栅。回头沿路往西，过了篮球场就到了十一舍和十二舍。',
  eye:[703.45,108.665,509.781],target:[745.541,14.441,404.491],fov:43,
  frame:[[701,24,375],[804,26,371],[811,28,388],[694,30,434],[744,30,437]],
  start:{walk:[777.169,394.853],face:[785.188,384.292],pitch:16.866,walkFov:63.762,walkSpan:12.88},
},{
  slug:'fourteen',label:'十四舍',
  venue:{title:'枫园十四舍',subtitle:'枫园路北侧',era:'枫园',pin:at(0,53.237,-4.482),
    aliases:'枫园14舍 公主楼 枫14 枫十四'},
  text:'从东侧的坡道进院，朝左拐才到门厅。正面七层楼的阳台两两成组，三楼和五楼用整块栏板。右手边的楼梯窗比阳台高出半层。',
  eye:at(14.121,35.284,36.422),target:at(-5.743,39.782,1.021),lookout:true,fov:48,
  frame:[at(-20.383,54.97,17.142),at(-19.124,49.6,1.402),at(19.586,51.81,1.433),at(.273,29.171,1.424)],
  portrait:{eye:at(8.217,35.632,40.473),target:at(-.751,39.528,1.861),
    frame:[at(-10.793,52.668,1.373),at(10.943,52.398,1.392),at(.432,28.767,1.292)]},
  start:{walk:court.world(15.713,26.423),face:court.world(2.437,1.302),pitch:16.365,walkFov:55.842,walkSpan:28.449},
}]
