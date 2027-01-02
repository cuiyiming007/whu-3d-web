import { suppliesView, bankView } from './annexViews.ts'
import { postView, officeView } from './localViews.ts'
import { hall, atHall as at } from './world/meiDiningPlan.ts'
import { express, expressPoint as atExpress } from './world/meiExpressPlan.ts'
import { clinic } from './world/clinicPlan.ts'
import type { V3 } from './world/math.ts'
import type { Place } from './places.ts'

const atDoor=(u:number,y:number,v:number):V3=>{
  const [x,z]=clinic.world(u,v)
  return [x,y,z]
}

export const meiDiningPlace:Place={
  id:'meiyuan',group:'campus',title:'梅园食堂',subtitle:'梅园一路',era:'梅园',
  aliases:'梅园学生食堂 梅园宿舍 梅园一舍 梅园二舍 梅园生活区',
  text:'食堂嵌在两条路之间。从梅园一路拾级而上，绕过台阶中的树池，右转去学生食堂。沿弧形长窗走到另一头，还能上到梅园二路。',
  eye:at(53.841,65.712,-111.711),target:at(-.74,5.21,-4.415),fov:35,
  frame:[at(-56.544,0,-13.271),at(-55.117,14.26,18.843),at(32.278,17.683,9.76),at(49,14.271,18.71),
    at(55.457,4.623,-13.717),at(51.29,-4.056,-36.483),at(-25.314,-4.056,-24.693)],
  pin:at(-7.063,16.121,-6.772),walk:hall.world(-20.154,-27.381),face:hall.world(-21.483,-18.677),
  pitch:9.422,walkFov:57,
  detail:{slug:'stone',label:'逛梅园',firstLabel:'石墙',back:'食堂全景',
    text:'“梅园食堂”四个白字固定在深灰色的叠石墙上。台阶在这里折了两次，左边通往门廊，右手边是自强超市。',
    eye:at(-18.284,-.706,-22.356),target:at(-23.719,-.817,-18.764),lookout:true,fov:39,
    frame:[at(-19.487,-2.178,-18.761),at(-25.946,-1.577,-18.761),at(-25.724,1.015,-18.717),at(-21.629,1.055,-18.717)],
    portrait:{eye:at(-18.961,-.795,-22.543),target:at(-23.841,-.936,-18.703),
      frame:[at(-21.951,-1.236,-18.767),at(-25.913,-1.211,-18.767),at(-23.846,1.024,-18.732)]},
    start:{walk:hall.world(-19.991,-22.249),face:hall.world(-23.054,-18.825),pitch:6.82,walkFov:52},
    parts:[{
      slug:'tree',label:'树阶',text:'梅园一路边，石阶在树干两侧分成两道。树池的石边也随台阶倾斜。绕过树池就能看见食堂的叠石墙。',
      eye:at(-19.794,-2.475,-31.213),target:at(-22.348,-1.447,-21.345),lookout:true,fov:45,
      frame:[at(-24.808,-3.892,-24.423),at(-18.892,-3.86,-24.394),at(-21.973,2.139,-21.925),at(-25.433,.483,-18.742)],
      portrait:{eye:at(-18.583,-2.412,-33.651)},
      start:{walk:hall.world(-20.352,-28.42),face:hall.world(-21.946,-20.334),pitch:9.54,walkFov:61,walkSpan:6.111},
    },{
      slug:'door',label:'门廊',text:'这座门廊按 2018 年的照片复原。两根方柱托起蓝瓦檐，檐上有四扇格窗。右侧竖写的“梅园”二字旁有朱红小印。',
      eye:at(-20.033,2.486,-19.091),target:at(-21.874,2.783,-10.133),lookout:true,fov:37,
      frame:[at(-26.478,5.684,-11.578),at(-26.44,.058,-11.561),at(-17.592,3.17,-11.626),at(-18.367,.215,-10.91)],
      portrait:{eye:at(-16.5,3.332,-25.636),target:at(-21.365,2.873,-10.391),
        frame:[at(-26.319,5.523,-11.481),at(-26.23,.27,-11.577),at(-17.072,3.161,-11.988)]},
      start:{walk:hall.world(-22.342,-15.367),face:hall.world(-21.627,-9.598),pitch:15.863,walkFov:69,walkSpan:9.73},
    },{
      slug:'glass',label:'弧窗',text:'长窗顺着山势转弯，檐下露出一排短梁。窗外的红砖平台比路面高出一截，桌椅顺着树荫排开。',
      eye:at(8.53,1.685,-21.582),target:at(27.497,1.86,-19.195),lookout:true,fov:49,
      portrait:{eye:at(6.481,1.874,-21.731)},
      frame:[at(15.591,.126,-23.177),at(15.591,3.022,-17.919),at(32.162,4.32,-17.803)],
      start:{walk:hall.world(8.53,-21.582),face:hall.world(27.497,-19.195),pitch:1.941,walkFov:60},
    },{
      slug:'counter',label:'窗边',text:'顺着窗缝看，金属夹件在横竖交接的地方成对出现。靠窗的木台和高脚凳沿弧线排开。',
      eye:at(13.744,1.392,-20.031),target:at(8.553,1.486,-17.71),lookout:true,fov:58,
      frame:[at(11.73,.163,-17.581),at(11.73,2.817,-17.581),at(3.617,.139,-16.355),at(2.381,2.913,-17.627)],
      portrait:{eye:at(14.537,1.42,-20.134),target:at(9.332,1.59,-17.283)},
      start:{walk:hall.world(13.701,-19.533),face:hall.world(9.836,-17.563),pitch:-2.218,walkFov:65},
    },{
      slug:'corner',label:'东梯',text:'东边两条石阶在转角会合。抬头能看到两块招牌，下方的“梅园食堂”嵌在石墙上，上面一块深绿色横牌装在栏杆前。',
      eye:at(44.986,-.813,-31.662),target:at(41.017,-.219,-23.676),lookout:true,fov:35,
      frame:[at(42.748,-1.393,-23.419),at(42.748,1.082,-23.419),at(39.316,-1.331,-24.017),at(39.316,1.053,-24.017)],
      portrait:{eye:at(44.511,-.471,-31.746)},
      start:{walk:hall.world(43.878,-25.583),face:hall.world(41.017,-23.676),pitch:-4.867,walkFov:56,walkSpan:3.321},
    },{
      slug:'staff',label:'教工',
      venue:{title:'梅园教工食堂',subtitle:'西侧入口',era:'梅园',aliases:'梅园教职工食堂',pin:at(-49.373,6.062,-5.217)},
      text:'从梅园一路拐进树荫，砖道尽头就是教工食堂。入口靠左，檐下的五把遮阳伞从门边一路排到右墙。',
      eye:at(-72.121,3.931,-15.931),target:at(-55.513,2.773,-4.521),lookout:true,fov:36,
      portrait:{eye:at(-74.271,4.071,-17.883)},
      frame:[at(-57.736,5.233,-12.294),at(-57.694,.023,-12.272),at(-57.737,5.24,3.218),at(-57.62,.051,3.186)],
      start:{walk:hall.world(-61.016,-7.459),face:hall.world(-55.421,-4.582),pitch:9.961,walkFov:64},
    },{
      slug:'blossom',label:'梅花',text:'同一朵五瓣梅，一处刻在门旁的砖柱上，一处用金色线条勾在横向格栅上。枝头的小花一直延伸到招牌两端。',
      eye:at(-64.99,2.49,-8.517),target:at(-55.828,4.102,-7.352),lookout:true,fov:32,
      frame:[at(-58.077,3.061,-12.911),at(-58.077,4.844,-12.51),at(-55.831,5.451,-1.746),at(-55.845,3.789,-1.711)],
      portrait:{eye:at(-64.101,2.861,-9.545),target:at(-55.844,4.427,-9.388),
        frame:[at(-55.896,5.336,-11.526),at(-55.911,5.468,-5.07),at(-56.834,2.687,-10.71)]},
      start:{walk:hall.world(-64.404,-9.917),face:hall.world(-55.821,-9.595),pitch:18.393,walkFov:55,walkSpan:7.374},
    },{
      slug:'shops',label:'街面',
      venue:{title:'梅园商业街',subtitle:'梅园二路',era:'梅园',aliases:'梅园cbd 梅园商业区 肯德基',pin:at(5.371,15.636,12.983)},
      text:'从梅园二路看，临街橱窗几乎和人行道齐平。往下走到学生食堂时，才会察觉这排店面还在食堂楼上。',
      eye:at(6.976,8.731,28.142),target:at(-1.098,10.081,13.194),lookout:true,fov:39,
      portrait:{eye:at(7.724,8.731,29.932)},
      frame:[at(-8.947,6.966,13.194),at(-8.941,13.733,13.204),at(4.833,7.02,13.32),at(4.84,13.551,13.306)],
      start:{walk:hall.world(3.633,23.364),face:hall.world(-3.613,13.073),pitch:6.283,walkFov:58},
    },{
      slug:'three',label:'三舍',lookout:true,
      venue:{title:'梅园三舍',subtitle:'梅园宿舍',era:'梅园',aliases:'梅园3舍 梅三',pin:[17.609,36.744,358.532]},
      text:'梅园三舍与一舍、二舍同为三层长楼。灰瓦坡顶上有一道浅色屋脊，檐下的白墙上排着一对对方窗。',
      eye:[36.203,60.742,305.05],target:[17.933,29.636,356.424],fov:34,
      frame:[[-9.49,22.498,351.787],[-9.49,33.753,366.473],[44.495,33.63,350.299],[44.577,28.832,364.876],[18.378,36.329,358.02]],
      portrait:{eye:[37.545,63.544,300.762]},
      start:{walk:[17.59,339.612],face:[17.893,350.91],pitch:12.493,walkFov:56},
    },{
      slug:'pair',label:'四五舍',
      venue:{title:'梅园四舍、五舍',subtitle:'梅园一路',era:'梅园',aliases:'梅园四舍 梅园五舍 梅园4舍 梅园5舍 梅四 梅五',pin:[55.731,47.329,426.633]},
      text:'沿坡相接的两栋楼错开了高度。转到阳台一面，连续的栏板在楼梯间断开，狭长的竖窗把楼层串在一起。',
      eye:[77.247,105.421,489.722],target:[56.93,37.936,428.015],fov:32,
      frame:[[15.482,44.137,443.124],[16.027,24.543,443.271],[96.369,26.882,425.279],[97.183,47.278,405.275],[54.923,47.623,425.922]],
      start:{walk:[46.4,410.7],face:[34.4,421.6],pitch:15.893,walkFov:54},
    },{
      slug:'express',label:'快递',
      venue:{title:'梅园快递服务中心',subtitle:'梅园一路',era:'梅园',aliases:'梅园快递站 梅园快递中心 梅园菜鸟驿站',pin:atExpress(-1.651,3.945,4.856)},
      text:'梅园四、五舍对面，沿路的蓝色檐板下排着落地玻璃。两组对开门之间夹着蓝色方柱，门顶的一排小窗也映着树影。',
      eye:atExpress(-4.98,1.683,12.64),target:atExpress(-1.703,1.995,4.563),lookout:true,fov:41,
      frame:[atExpress(-5.731,.157,4.416),atExpress(2.612,.157,4.416),atExpress(-5.793,3.861,4.93),atExpress(2.746,3.845,4.936)],
      portrait:{eye:atExpress(-5.451,1.643,15.58),target:atExpress(-1.664,2.117,4.58)},
      start:{walk:express.world(-4.326,11.153),face:express.world(-1.74,4.54),pitch:3.441,walkFov:57,walkSpan:6.927},
    },{
      slug:'six',label:'六舍',
      venue:{title:'梅园六舍',subtitle:'梅园一路',era:'梅园',aliases:'梅园6舍 梅六',pin:[-54.347,35.672,419.733]},
      text:'六舍的平屋顶与邻近的瓦顶很容易区分。站在楼下能看见浅色楼层线，屋面上的通风口只从高处才看得清。',
      eye:[-90.017,62.7,468.518],target:[-54.476,26.821,419.934],fov:33,
      frame:[[-81.473,13.58,427.712],[-81.621,33.868,413.543],[-27.476,33.842,411.429],[-27.498,18.12,426.188]],
      start:{walk:[-72.594,401.912],face:[-72.046,413.281],pitch:18.838,walkFov:55},
    },{
      slug:'clinic',label:'校医院',
      venue:{title:'武汉大学医院',subtitle:'文理学部院区',era:'梅园',aliases:'校医院 校医院本部 文理学部校医院 梅园校医院 武汉大学医院文理学部院区',pin:atDoor(0,43.83,-4.71)},
      text:'门诊楼前，左侧竖排着“武汉大学医院”六个字。玻璃雨棚上方的四排长窗各分五组。从侧面能看清两翼的折角。',
      eye:atDoor(.731,22.361,21.438),target:atDoor(-1.059,29.544,.94),lookout:true,fov:58,
      frame:[atDoor(-7.976,41.78,1.6),atDoor(4.462,41.451,2.616),atDoor(-4.6,21.805,2.42),atDoor(4.6,21.805,2.42)],
      portrait:{eye:atDoor(2.512,22.885,32.362),target:atDoor(-1.201,30.456,1.829),
        frame:[atDoor(-7.976,36.49,1.61),atDoor(4.459,41.451,2.616),atDoor(-4.3,21.805,2.42),atDoor(4.3,21.805,2.42)]},
      start:{walk:clinic.world(1.743,16.279),face:clinic.world(-1.026,1.639),pitch:24.443,walkFov:72,walkSpan:14.629},
    },{
      slug:'outpatient',label:'门诊',
      venue:{title:'校医院门诊入口',subtitle:'梅园 · 文理学部院区',era:'门诊楼',aliases:'门诊楼 门诊大厅',pin:atDoor(.64,25.612,2.684)},
      text:'左边的门口挂着成排的软帘，右边的玻璃门上有两条蓝绿色横线。仰头看，九根短钢梁托着雨棚，梁上还伸出夹住玻璃的细爪。',
      eye:atDoor(-1.991,23.316,11.159),target:atDoor(-.276,24.491,1.497),lookout:true,fov:41,
      frame:[atDoor(-5.092,22.397,1.07),atDoor(4.387,22.39,1.033),atDoor(-4.572,26.242,3.56),atDoor(4.586,26.232,3.558)],
      portrait:{eye:atDoor(-1.69,23.416,14.881)},
      start:{walk:clinic.world(-.337,8.12),face:clinic.world(-.201,1.063),pitch:7.93,walkFov:60,walkSpan:10.08},
    },{
      slug:'copper',label:'院名',
      venue:{title:'校医院竖排院名',subtitle:'门诊楼左侧',era:'梅园',aliases:'校医院金属字',pin:atDoor(-6.173,32.82,1.708)},
      text:'从坡道旁看过去，六个金属字沿深灰色墙面竖排下来。“武”字的一捺很长，“院”字的末笔又向上挑。右侧凹槽里，有两处外机上下叠放。',
      eye:atDoor(-3.874,23.548,8.121),target:atDoor(-6.16,30.234,1.697),lookout:true,fov:48,
      frame:[atDoor(-6.801,37.354,1.727),atDoor(-5.713,36.09,1.727),atDoor(-6.808,28.196,1.727),atDoor(-5.595,28.282,1.727)],
      portrait:{eye:atDoor(-3.149,23.53,8.882),target:atDoor(-6.131,31.48,1.71)},
      start:{walk:clinic.world(-3.833,8.382),face:clinic.world(-6.194,1.704),pitch:48.874,walkFov:61,walkSpan:3.867},
    },postView,officeView,suppliesView,bankView]},
}
