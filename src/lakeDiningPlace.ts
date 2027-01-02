import { workshopView, irrigationView, lakePlots } from './localViews.ts'
import { lakeDormPlaces } from './lakeDormPlaces.ts'
import type { Place } from './places.ts'
import { atHall as at, atSide, lakeHall, sidePoint, stairX } from './world/lakeDiningPlan.ts'

export const lakeDiningPlace:Place={
  id:'hubin',group:'campus',title:'湖滨食堂',subtitle:'凌波路与湖滨路口',era:'湖滨',
  aliases:'湖滨学生食堂 湖滨餐厅 湖滨二食堂',
  text:'沿凌波路往东湖走，左边是湖滨食堂。青绿色的檐篷伸在两片白墙之间。进门去一楼，或从两侧的石梯上二楼，再从平台上回望路口。',
  eye:at(-23.331,48.883,49.802),target:at(2.383,4.561,-1.889),fov:38,
  frame:[at(-16.503,8.707,-3),at(22.188,8.611,-8.21),at(-5.694,12.3,6.932),
    at(5.694,12.3,6.932),at(-13.184,.125,11.593),at(13.551,.125,11.593)],
  walk:lakeHall.world(-.513,18.73),face:lakeHall.world(.134,3.586),pitch:15.432,walkFov:51,walkSpan:15.434,
  pin:at(0,12.316,4.89),
  detail:{slug:'porch',label:'食堂与宿舍',firstLabel:'门廊',back:'食堂全景',lookout:true,
    text:'顺着两片斜墙往上看，墙在顶上向内折，收拢到正中的短墙。檐下的白梁围成一格格方框，灯就装在中间。',
    eye:at(3.805,1.45,21.842),target:at(1.245,5.898,5.223),fov:54.258,
    frame:[-1,1].flatMap(s=>[at(s*5.544,11.926,7.664),at(s*5.536,.221,7.661)]),
    portrait:{eye:at(1.832,1.687,28.662),target:at(.785,5.997,5.661)},
    start:{walk:lakeHall.world(.137,13.642),face:lakeHall.world(.31,3.711),pitch:23.89,walkFov:66},
    parts:[{
      slug:'gold',label:'金字',lookout:true,
      text:'墙上的金属字向外凸起，斜着看能看见笔画的厚度。下面的花池沿墙一直伸到门前空地。',
      eye:at(1.901,4.714,11.321),target:at(4.448,4.953,6.961),fov:41,
      portrait:{eye:at(1.609,4.682,11.653)},
      frame:[at(3.952,6.66,6.625),at(4.905,6.66,7.331),at(3.952,3.251,6.625),at(4.905,3.251,7.331)],
      start:{walk:lakeHall.world(2.782,11.274),face:lakeHall.world(4.438,6.97),pitch:33.042,walkFov:52},
    },{
      slug:'terrace',label:'双梯',lookout:true,
      text:'两道石梯在半层各有一处缓步台。梯脚用卷草形石雕收尾，二楼的连廊上可以从一边走到另一边。',
      eye:at(11.977,4.372,19.637),target:at(7.613,2.819,7.32),fov:46,
      frame:[at(6.868,.083,11.731),at(10.019,.083,11.725),at(7.091,4.372,5.61),at(10.031,4.378,5.616)],
      start:{walk:lakeHall.world(stairX,14.769),face:lakeHall.world(stairX,5.17),pitch:16.581,walkFov:59},
    },{
      slug:'upstairs',label:'回廊',lookout:true,
      text:'这里是二楼廊前。走到对面再下楼，能看到两片墙之间的一层入口。',
      eye:at(8.576,5.074,2.381),target:at(-.914,4.882,4.16),fov:57,
      frame:[at(-1.419,4.18,.516),at(-1.428,6.227,4.633),at(1.635,4.051,4.394)],
      start:{walk:lakeHall.world(8.576,2.381),face:lakeHall.world(-.914,4.16),pitch:1.092,walkFov:66},
    },{
      slug:'ceiling',label:'檐底',lookout:true,
      text:'在二楼平台上仰头看。白色梁格围出二十个小方格，中央四格的位置连成一座大格。五盏黑色筒灯一盏居中，四盏分列四角。',
      eye:at(.011,4.147,4.018),target:at(.01,7.495,3.308),fov:67,minRange:1.511,
      portrait:{eye:at(.011,3.628,4.189)},
      frame:[-1,1].flatMap(s=>[at(s*1.281,7.389,1.91),at(s*1.281,7.389,4.698)]),
      start:{walk:lakeHall.world(6.32,3.511),face:lakeHall.world(.003,3.324),pitch:19.77,walkFov:56},
    },{
      slug:'card',label:'窗间',lookout:true,
      text:'二楼三扇高窗正对斜墙间的开口。中窗前的金属百叶横向排列，右侧窄墙上方能看见空调卡自助充值的白底招牌。',
      eye:at(.97,5.118,4.017),target:at(1.088,5.53,.283),fov:57,minRange:1.753,
      portrait:{eye:at(.979,5.389,5.437)},
      frame:[at(-1.04,7.251,.218),at(2.277,7.296,.218),at(2.19,3.808,.461),at(-1.091,3.577,.461)],
      start:{walk:lakeHall.world(6.254,4.47),face:lakeHall.world(1.453,.253),pitch:4.127,walkFov:42},
    },{
      slug:'entry',label:'下层',lookout:true,
      text:'平台下的一层门廊向里凹进。两根方柱之间是后退的玻璃门，左右两侧各有一组较宽的出入口。',
      eye:at(.371,1.371,9.877),target:at(.036,1.728,2.357),fov:36,minRange:4.314,
      portrait:{eye:at(.421,1.431,12.664)},
      frame:[at(-3.127,3.382,5.518),at(3.127,3.382,5.518),at(-3.222,.011,2.412),at(3.222,.011,2.412)],
      start:{walk:lakeHall.world(.073,5.459),face:lakeHall.world(.015,.193),pitch:-1.763,walkFov:55},
    },{
      slug:'west',label:'风味',venue:{title:'湖滨风味食堂',subtitle:'湖滨食堂二楼',era:'湖滨',
        aliases:'湖滨风味餐厅 湖滨食堂二楼',pin:atSide(0,7.513,1.18)},
      text:'从靠山的小路走过来，另一处入口只有一段红色台阶。顺坡上来，已经是东侧门廊的二楼了。',
      eye:atSide(-3.826,3.173,14.324),target:atSide(0,4.417,.368),fov:41,
      frame:[-1,1].flatMap(s=>[atSide(s*2.281,7.611,1.354),atSide(s*2.315,1.624,4.554)]),
      start:{walk:sidePoint(-.617,11.724),face:sidePoint(.219,.251),pitch:9.703,walkFov:52},
    },...lakeDormPlaces,workshopView,irrigationView,lakePlots]},
}
