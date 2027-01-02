import { primaryViews } from './primaryViews.ts'
import { marketView } from './localViews.ts'
import { schoolhouse as house } from './world/gengziPlan.ts'
import type { Place } from './places.ts'

const at=(x:number,y:number,z:number)=>house.point(x,y,z)
export const gengziPlace:Place={
  id:'gengzi',title:'东湖中学旧校舍',subtitle:'庚子烈士纪念馆',era:'约 1935 年',
  aliases:'私立武昌东湖中学 武大一附小 武汉大学第一附属小学 武大附小 庚子革命烈士纪念馆',
  text:'珞珈山西南麓，红瓦下的两翼和中间的礼堂拼成一个丁字。临街山墙刷白，靠球场的一头露出青灰砖。这里曾是私立东湖中学的礼堂和教室，也曾用来藏书、办公。如今小楼留在武大一附小内。',
  eye:at(7.797,36.642,46.081),target:at(.215,3.866,-.091),pin:at(0,9.164,.375),fov:41,
  frame:[-1,1].flatMap(s=>[at(s*18.4,7.866,-9.891),at(s*17.994,.145,0),at(s*4.515,7.91,13.421),at(s*4.271,.088,13.421)]),
  walk:house.world(-12.936,22.012),face:house.world(-6.328,11.644),pitch:11.164,walkFov:48,walkSpan:14.79,
  detail:{slug:'road',label:'沿街看',firstLabel:'路旁',back:'校舍全景',lookout:true,
    text:'沿学府东路的弯道看过去，铁栏杆上下各有一道卷花。白墙的方窗和拱窗在楼角交会，三扇小圆头窗朝向路旁。',
    eye:at(-12.936,1.644,22.012),target:at(-6.328,4.287,11.644),fov:41.124,
    frame:[at(-10.812,4.119,.02),at(-10.062,6.577,.11),at(-4.21,6.741,13.246),at(2.224,3.811,13.246),at(0,9.026,13.246)],
    portrait:{eye:at(-17.834,2.451,25.216),target:at(-3.583,5.063,7.423),
      frame:[at(-9.583,5.739,.11),at(-4.21,6.94,13.246),at(.464,3.839,13.246),at(0,9.032,13.246)]},
    parts:[{
      slug:'light',label:'扇窗',lookout:true,
      text:'两翼楼上各有四扇拱窗。看白墙这一侧，细棂从圆心向外展开，中间穿过两道弧线，连同外框共三圈。下面还有两排方格。',
      eye:at(-10.462,4.162,4.932),target:at(-9.533,4.917,-.072),fov:30,
      frame:[at(-10.651,3.937,.11),at(-8.413,3.932,.11),at(-9.426,5.838,.067)],
      portrait:{eye:at(-10.241,4.289,5.754)},
    },{
      slug:'gable',label:'山墙',lookout:true,
      text:'山墙上三扇窄窗共用一道横窗台。和落成时的校史照片相比，屋檐下仍能看到一排木头，门上的装饰已换成雨篷和卷帘。',
      eye:at(3.147,3.995,24.879),target:at(0,5.376,13.317),fov:39,
      frame:[at(-4.222,3.179,13.21),at(4.17,3.179,13.213),at(0,9.082,13.348)],
      portrait:{eye:at(2.159,4.083,26.798),target:at(0,5.512,13.423),
        frame:[at(-1.922,4.057,13.322),at(1.921,4.057,13.322),at(0,9.082,13.413)]},
      start:{walk:house.world(2.792,25.714),face:house.world(.216,13.249),pitch:17.415,walkFov:55},
    },{
      slug:'brick',label:'青砖',lookout:true,
      text:'球场边的青灰砖一直砌到白色檐带下方。顺着落水管往上看，楼上的一对窄窗正对着楼下靠门的那对。檐带的折线在墙角转过弯。',
      eye:at(30.773,1.847,7.032),target:at(17.919,3.673,-3.383),fov:34.715,
      frame:[at(18.118,.291,-8.512),at(18.189,6.998,-8.762),at(13.892,.116,.05),at(14.076,7.304,.044)],
      portrait:{eye:at(33.606,2.176,7.791),target:at(17.919,3.629,-3.193)},
      start:{walk:house.world(27.384,5.287),face:house.world(17.94,-2.416),pitch:9.778,walkFov:59},
    },{
      slug:'turn',label:'角廊',lookout:true,
      text:'从拱窗下的门洞可以望见后墙。沿白色墙裙走进廊下，往右一转，从另一扇门回到球场。两处门洞按照片相接，廊内进深为估算。',
      eye:at(14.721,1.451,5.462),target:at(16.296,1.984,-.774),fov:51,
      frame:[at(14.92,.068,.119),at(16.96,.09,.119),at(16.924,3.255,.121),at(15.324,3.286,.118)],
      portrait:{eye:at(14.952,1.678,6.63),target:at(16.042,1.711,-.541)},
      start:{walk:house.world(15.944,4.619),face:house.world(15.941,-2.786),pitch:1.641,walkFov:68},
    },{
      slug:'red',label:'红瓦',lookout:true,
      text:'两道屋脊在楼顶垂直相交。横楼的两端各有一道朝外的短坡，交接处的瓦面向四条斜沟倾斜。',
      eye:at(-15.176,38.82,14.174),target:at(-.464,6.949,.426),fov:46,
      frame:[-1,1].flatMap(s=>[at(s*17.996,7.816,-8.994),at(s*17.996,7.816,.088),at(s*4.346,8,13.147)]),
      portrait:{eye:at(-26.337,57.225,5.763),target:at(-.171,8.13,-.77),
        frame:[at(-17.992,7.816,-9.753),at(17.729,8.114,-9.625),at(-4.644,7.812,13.432),at(4.52,7.974,-13.612)]},
    },...primaryViews,marketView]},
}
