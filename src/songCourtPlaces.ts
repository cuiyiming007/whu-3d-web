import type { DetailView } from './places.ts'
import { home4, home5, home6, home9, home10, home12, home15, home16, home17, ninthShop, type Entry } from './world/songCourtsPlan.ts'

const four=home4.point,five=home5.point,six=home6.point
const nine=home9.point,ten=home10.point,twelve=home12.point
const fifteen=home15.point,sixteen=home16.point,seventeen=home17.point,shop=ninthShop.point

function house(n:number,words:string,entry:Entry,pinY:number,subtitle:string){
  const label=words+'舍'
  return {slug:'student'+n,label,lookout:true,
    venue:{title:'工学部'+label,subtitle,era:'松园',pin:entry.point(0,pinY,-3.224),
      aliases:'工学部学生'+label+' 工学部学生'+n+'舍 工学部'+n+'舍 松园'+label+' 松园'+n+'舍'}}
}

function start(p:Entry,u:number,v:number,pitch:number,walkFov:number,walkSpan:number,face=0){
  return {walk:p.frame.world(u,v),face:p.frame.world(face,0),pitch,walkFov,walkSpan}
}

export const southRow:DetailView[]=[
  {...house(4,'四',home4,21.846,'松园南排中段'),
    text:'四舍南墙中部略向外折，两列水管分列门厅两边。浅红色的雨棚下有两排方柱，楼顶靠近中间有两座小梯屋。',
    eye:four(-.29,1.783,23.371),target:four(-.184,8.393,.254),fov:48.371,
    frame:[four(-12.381,.177,1.884),four(12.382,.177,1.871),four(-10.672,19.341,-.973),four(10.664,19.349,-.982)],
    portrait:{eye:four(-.411,2.438,24.493),target:four(.04,7.619,0),
      frame:[four(-4.783,.124,3.416),four(4.776,.153,3.416),four(-4.177,17.187,-.074),four(4.177,17.188,-.084)]},
    start:start(home4,1.377,16.219,14.568,56.231,11.433)},
  {...house(5,'五',home5,20.184,'四舍西侧'),
    text:'五舍的短翼向北折，与六舍在院子两端相对。浅黄色外墙配窄长窗，沿门边的水管向上看，能看见顶层连续的檐带。',
    eye:five(7.454,2.291,18.487),target:five(.414,7.862,.581),fov:51.535,
    frame:[five(-8.613,.146,.154),five(9.322,.178,.147),five(-6.829,17.855,.022),five(7.116,16.638,.012)],
    portrait:{eye:five(1.172,3.894,19.492),target:five(-.771,7.323,.251),
      frame:[five(-4.46,.153,.17),five(4.153,.157,.161),five(-4.711,15.651,.163),five(4.324,15.651,.143)]},
    start:start(home5,2.785,12.418,18.107,55.823,8.483)},
  {...house(6,'六',home6,23.451,'四舍东侧'),
    text:'六舍在坡低处，墙脚有一圈深色勒脚。底层窗户装有铁栅，空调外机靠窗排列，东侧转角有一道蓝色格栅门。',
    eye:six(6.532,3.716,18.813),target:six(-3.844,7.521,2.011),fov:53.839,
    frame:[six(-8.128,.194,9.422),six(2.19,.145,2.272),six(-8.781,15.383,9.344),six(2.31,15.644,.047)],
    portrait:{eye:six(2.714,3.341,17.918),target:six(-1.395,5.939,2.444),
      frame:[six(-3.202,.216,7.829),six(2.31,.159,2.284),six(-3.411,9.852,9.731),six(2.754,12.388,.038)]},
    start:start(home6,2.441,14.873,10.814,55.178,9.561,-1.824)},
]

export const northRow:DetailView[]=[
  {...house(9,'九',home9,20.338,'松园北路北侧'),
    text:'两排楼里，九舍在靠南的一排。顺着入口左边的转角看，一排排白框窗从正面延伸到侧墙，窗下有浅色横带。',
    eye:nine(3.622,2.716,20.851),target:nine(-1.682,7.489,.576),fov:53.071,
    frame:[nine(-7.486,.386,6.832),nine(8.853,.225,.087),nine(-7.561,15.266,6.829),nine(8.969,17.163,.1)],
    portrait:{eye:nine(.752,2.817,18.795),target:nine(-.422,7.624,-.16),
      frame:[nine(-4.652,.245,.315),nine(4.292,.245,.311),nine(-4.926,16.232,.242),nine(4.677,16.231,.178)]},
    start:start(home9,.849,14.685,19.667,57.188,9.179)},
  {...house(10,'十',home10,20.387,'九舍北侧'),
    text:'十舍的两翼也一前一后错开。二层起是敞开的阳台，浅色栏板连到转角，站在院里能看到栏板后面的门窗和分户隔墙。',
    eye:ten(-1.712,3.84,22.218),target:ten(.872,8.762,1.531),fov:49.962,
    frame:[ten(-7.437,.471,5.854),ten(9.464,.318,.241),ten(-7.782,17.071,7.146),ten(9.755,18.916,1.67)],
    portrait:{eye:ten(-.459,3.455,19.412),target:ten(.163,7.729,1.673),
      frame:[ten(-4.845,.153,.237),ten(4.831,.157,.246),ten(-4.434,15.68,1.537),ten(4.434,15.68,1.534)]},
    start:start(home10,-2.614,16.943,19.334,56.961,10.036,.942)},
  {...house(12,'十二',home12,22.754,'九舍西侧'),
    text:'从上方看，十二舍的四翼沿斜线展开，中间另起一座四坡顶。东门在两翼夹出的院子里，门前的两株棕榈正对折窗。',
    eye:twelve(37.416,58.262,43.78),target:twelve(.527,10.831,-8.425),fov:45.891,
    frame:[twelve(-28.473,1.674,7.23),twelve(28.663,1.642,8.246),twelve(-23.642,19.563,-28.517),twelve(23.72,19.523,-28.2),twelve(1.082,22.167,-8.762)],
    portrait:{eye:twelve(-.812,4.637,17.251),target:twelve(-.13,7.373,-1.759),
      frame:[twelve(-4.822,.25,3.781),twelve(4.799,.25,3.781),twelve(-3.17,18.617,-2.414),twelve(3.183,18.617,-2.424)]},
    start:start(home12,.349,14.958,21.482,60.327,12.812)},
]

export const hillRow:DetailView[]=[
  {...house(15,'十五',home15,20.319,'松园南侧坡地'),
    text:'十五舍长翼中间高出一层，两侧的屋面铺着深色瓦，青灰色檐带在转角折过去。沿楼往西走，墙脚还有一间自强超市。',
    eye:fifteen(12.914,14.431,25.687),target:fifteen(.681,10.396,-.634),fov:48.896,
    frame:[fifteen(-15.272,.936,.156),fifteen(14.333,.921,.134),fifteen(-14.573,20.223,-.375),fifteen(14.22,20.211,-.355)],
    portrait:{eye:fifteen(1.548,5.034,20.893),target:fifteen(.435,8.744,.061),
      frame:[fifteen(-5.926,.189,3.813),fifteen(5.947,.189,3.813),fifteen(-5.964,19.995,.576),fifteen(5.783,19.99,.57),fifteen(0,22.62,.112)]},
    start:start(home15,1.826,13.992,17.461,58.361,10.246)},
  {slug:'ninth',label:'九店',lookout:true,
    venue:{title:'珞珈自强超市九店',subtitle:'十五舍楼下',era:'工学部',pin:shop(.11,4.816,.414),
      aliases:'第九连锁店 珞珈自强超市第九连锁店 工学部十五舍超市 工学部15舍超市'},
    text:'沿小路拐进十五舍的侧巷，几级台阶通向窄店门。灰砖墙上立着几根银灰色管子，红色店牌分两行写着店名和分店号。',
    eye:shop(-1.28,1.732,6.638),target:shop(.009,1.868,.076),fov:35.154,
    frame:[shop(-1.872,.151,1.81),shop(1.713,.15,1.791),shop(1.733,3.584,.289),shop(-1.863,3.584,.289)],
    portrait:{eye:shop(.094,1.831,7.919),target:shop(.003,1.913,.263),
      frame:[shop(-1.748,.151,1.865),shop(1.748,.151,1.865),shop(-1.75,3.637,.331),shop(1.75,3.637,.331)]},
    start:start(ninthShop,-1.017,6.935,3.248,41.185,5.163)},
  {...house(16,'十六',home16,26.578,'十五舍南面'),
    text:'十六舍北门的踏步从巷边向上，檐口顺着两段楼身错开。入口正上方是一座方形屋架，四根斜梁在中心相交，梁下能看见天空。',
    eye:sixteen(-4.723,10.927,24.274),target:sixteen(-1.106,12.215,-1.052),fov:55.366,
    frame:[sixteen(-11.176,.191,2.181),sixteen(9.558,.211,2.17),sixteen(-3.777,23.628,-.993),sixteen(0,26.152,-4.721),sixteen(9.049,21.242,.256)],
    // A strip of sky separates the nameplate from the open roof frame
    // on small screens. Stay on the lane side of the facing dormitory.
    portrait:{eye:sixteen(-.47,4.436,23.379),target:sixteen(.147,11.281,-1.237),
      frame:[sixteen(-4.667,.118,6.147),sixteen(4.686,.118,6.151),sixteen(-3.83,23.076,-.917),sixteen(0,26.116,-4.721),sixteen(0,30.301,-4.721)]},
    start:start(home16,.116,16.578,19.667,57.946,11.467)},
  {...house(17,'十七',home17,28.282,'十六舍东侧'),
    text:'从北侧看，左边比右边多一层，墙脚是灰色台基。正门上方的屋架高过两边的檐口，两侧扶手顺着台阶向下。',
    eye:seventeen(-15.82,16.157,35.292),target:seventeen(-2,11,-.26),fov:46.197,
    frame:[seventeen(-17.583,1.243,.246),seventeen(16.337,1.193,3.291),seventeen(-17.383,22.652,.442),seventeen(15.462,19.913,3.161),seventeen(-.393,27.944,-4.197)],
    portrait:{eye:seventeen(-2.171,12.733,30.916),target:seventeen(-.604,11.553,-.158),
      frame:[seventeen(-6.887,.461,8.083),seventeen(6.684,.341,8.082),seventeen(-.391,27.955,-4.2),seventeen(6.84,19.145,3.171)]},
    start:start(home17,-2.413,19.359,18.76,56.28,11.859)},
]
