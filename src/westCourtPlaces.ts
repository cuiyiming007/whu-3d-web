import type { DetailView } from './places.ts'
import { Frame, type V3 } from './world/math.ts'

// Use the two ends of the lane to orient the view. The sign and the
// printing shop occupy the same facade, with the shop on the right.
const entrance=new Frame(-617.0856,-199.7036,1.814445)
const dorm=new Frame(-580.7708,-329.5374,-.15809)
const union=new Frame(-534.504,-390.4513,-.126394)
const flats=new Frame(-523.5053,-463.9366,-.126056)
const east=new Frame(-382.8411,-413.0827,-.114678)
const point=(u:number,y:number,v:number):V3=>{
  const [x,z]=entrance.world(u,v)
  return [x,1.5+y,z]
}

export const westCourtPlaces:DetailView[]=[
  {slug:'bazaar',label:'集贸市场',lookout:true,
    venue:{title:'工学部集贸市场',subtitle:'巷口的两行金字',era:'工学部西区',pin:point(0,4.182,1.242),
      aliases:'工学部菜市场 田园集贸市场 工学部集市 华兴印务'},
    text:'蓝边雨棚下，两行金字分开写着“工学部”和“集贸市场”。左侧能看到高处的通风百叶，右边是低一些的印务店。转到上空，还能看见一排排横跨屋面的采光带。',
    eye:point(-1.495,1.811,12.123),target:point(.441,2.63,.181),fov:33.62,
    frame:[point(-3.368,.19,.278),point(4.211,.182,.186),point(-2.926,5.895,.468),point(2.132,4.748,1.255)],
    portrait:{eye:point(.151,1.812,13.219),target:point(.032,2.671,.311),
      frame:[point(-1.836,.148,.213),point(1.794,.146,.213),point(-2.094,4.704,1.247),point(2.167,4.763,1.204)]},
    start:{walk:entrance.world(.063,10.387),face:entrance.world(.1,.149),pitch:5.83,walkFov:41.653,walkSpan:7.619}},
  {slug:'westdorm',label:'新一、四栋',
    venue:{title:'学生新一栋与新四栋',subtitle:'田园食堂南面',era:'工学部西区',pin:[-582.9,24.487,-337.622],
      aliases:'学生新1栋 学生新4栋 学生新一栋 学生新四栋 教工新3栋 教工新三栋'},
    text:'两栋楼在入口处分别向后退了一步。新一栋的红瓦屋面转了一个直角，和新四栋的深色平屋面隔着一条窄巷。南面还有一座进深更小的教工楼。',
    eye:[-554.317,67.22,-273.87],target:[-577,12.61,-332.88],fov:38.899,
    frame:[[-583.82,3.146,-330.217],[-578.592,25.206,-341.435],[-566.618,22.712,-327.528],[-568.3,4.42,-331.25],
      [-604.756,25.88,-335.579],[-550.31,22.744,-321.316]],
    start:{walk:dorm.world(-.045,8.81),face:dorm.world(-.264,0),pitch:14.483,walkFov:66.489,walkSpan:8.611}},
  {slug:'westunion',label:'工会楼',
    venue:{title:'工学部工会楼',subtitle:'田园食堂北面',era:'工学部西区',pin:[-532.675,21.702,-397.35],
      aliases:'青年教师公寓55栋 青年教师公寓五十五栋 工会红楼'},
    text:'工会楼的屋脊沿长边拉直，红瓦向两面分坡。东端紧挨着青年教师公寓 55 栋，楼顶的三座小屋沿着南北方向排开。',
    eye:[-555,45.321,-366.721],target:[-523.276,17.385,-389.544],fov:43.554,
    frame:[[-551.311,19.2,-392.725],[-550.023,21.856,-401.342],[-513.714,19.19,-404.616],
      [-505.642,23.927,-397.431],[-513.623,24.906,-377.753],[-534.42,12.996,-389.664]],
    start:{walk:union.world(.06,5.683),face:union.world(.022,-.113),pitch:26.64,walkFov:66.453,walkSpan:5.428}},
  {slug:'postdoc',label:'博士后公寓',
    venue:{title:'博士后公寓',subtitle:'屋面分区',era:'工学部西区',pin:[-523.49,25.641,-464.461],aliases:'工学部博士后公寓'},
    text:'沿中间空出的窄道看，几组深色长条分布在浅色楼顶上，东南角留着一块较宽的平台。各组的用途和支架高度还没有近照可核实。',
    eye:[-539.107,55.12,-428.634],target:[-525.177,17.52,-469.655],fov:43.224,
    frame:[[-544.127,24.428,-486.551],[-502.897,24.421,-465.644],[-541.267,8.945,-465.59],[-523.891,7.756,-463.531]],
    start:{walk:flats.world(.04,7.721),face:flats.world(0,1.996),pitch:7.4,walkFov:65.727,walkSpan:9.184}},
  {slug:'westtwo',label:'新二栋',
    venue:{title:'学生新二栋',subtitle:'错开的南北两翼',era:'工学部西区',pin:[-388.754,33.298,-421.652],aliases:'学生新2栋 工学部新二栋'},
    text:'两段长墙在中部错开，西段屋顶浅，东段露台上有一个深色方顶。门窗开间取同一片宿舍区的尺度，仍待正面照片核对。',
    eye:[-370.827,57.834,-367.288],target:[-397.175,20.564,-418.453],fov:41.34,
    frame:[[-424.875,33.452,-417.66],[-370.573,32.758,-422.417],[-408.536,10.382,-413.459],[-381.21,11.17,-413.433]],
    start:{walk:east.world(.044,14.268),face:east.world(.008,.19),pitch:24.388,walkFov:62.549,walkSpan:9.27}},
]
