import type { DetailView } from './places.ts'
import type { Frame, V3 } from './world/math.ts'
import { fourthDoor, fourthLevel, fourteenNorth, jointDoor, jointLevel, twelveSouth } from './world/lakeDormPlan.ts'

function doorView(f:Frame,h:number){
  return (u:number,v:number,d:number):V3=>{
    const [x,z]=f.world(u,d)
    return [x,h+v,z]
  }
}
const west=doorView(jointDoor,jointLevel),east=doorView(fourthDoor,fourthLevel)
const twelve=doorView(twelveSouth,2.376),fourteen=doorView(fourteenNorth,3.423)

export const lakeDormPlaces:DetailView[]=[{
  slug:'first',label:'一舍',
  venue:{title:'湖滨一舍',subtitle:'食堂南侧山坡',era:'湖滨',pin:[569.78,36.224,10.881],
    aliases:'湖滨1舍 湖滨学生一舍 湖滨学生1舍 湖一 湖滨宿舍 湖滨宿舍区'},
  text:'食堂南侧的学生一舍分成四段，沿山坡逐段转向。沿坡上行，门前的砖地渐渐让位给宽台阶。团山上的蝶楼也曾用过这个名字。',
  eye:[645,70,-74],target:[569.28,25.317,13.71],fov:43,
  frame:[[514.915,42.675,9.014],[518.991,24.03,21.507],[598.519,30.13,12.17],
    [622.664,29.7,19.844],[620.321,8.326,32.46]],
  start:{walk:[603.271,4.731],face:[595.853,11.672],pitch:7.313,walkFov:40,walkSpan:9.07},
},{
  slug:'joint',label:'一二单元',lookout:true,
  venue:{title:'湖滨一舍一、二单元',subtitle:'坡上入口',era:'湖滨',
    aliases:'一二单元 湖滨1舍1、2单元 湖滨一舍一二单元 湖滨一舍圆门牌'},
  text:'沿宽台阶上到挑檐下。抬头看，门上是一排菱格，右手边的墙上有块白底红字的圆牌，写着两个单元号。',
  eye:west(-.163,-.104,8.84),target:west(.193,1.65,1.16),fov:44,
  frame:[west(-2.521,3.296,1.526),west(2.962,3.296,1.526),west(-2.246,-.483,3.08),west(2.726,-.483,3.08)],
  portrait:{eye:west(-.073,.081,9.841),target:west(.271,1.781,1.044),
    frame:[west(-1.165,2.728,.192),west(1.79,2.717,.192),west(.27,-.697,3.796),west(.27,3.465,1.529)]},
  start:{walk:jointDoor.world(.172,9.272),face:jointDoor.world(.26,.71),pitch:14.522,walkFov:48,walkSpan:7.288},
},{
  slug:'fourth-door',label:'四单元',lookout:true,
  venue:{title:'湖滨一舍四单元',subtitle:'坡下入口',era:'湖滨',
    aliases:'湖滨1舍四单元 湖滨1舍4单元 湖滨一舍蓝门牌'},
  text:'走过门前错缝铺的砖地，沿着右侧小窗往上看，挑檐外的蓝牌上有一个红色的“1”。檐下的双扇玻璃门，两旁各嵌一扇窄窗。',
  eye:east(-4.56,1.188,10.895),target:east(1.772,1.811,1.922),fov:35,
  frame:[east(-1.276,3.463,1.694),east(-1.178,.013,.447),east(4.081,3.048,3.81),east(4.036,.277,3.782)],
  portrait:{eye:east(-5.116,1.327,11.205),target:east(1.869,1.984,1.793)},
  start:{walk:fourthDoor.world(-3.215,8.822),face:fourthDoor.world(1.741,1.643),pitch:7.473,walkFov:41,walkSpan:8.419},
},{
  slug:'two',label:'二舍',
  venue:{title:'湖滨二舍',subtitle:'面向十四舍',era:'湖滨',pin:[655.9,25.616,32.8],
    aliases:'湖滨2舍 湖滨学生二舍 湖滨学生2舍'},
  text:'每两间宿舍各有一扇窄窗，挨在同一处白色凸墙上。两侧的宽窗下，各有一台外机贴着凸墙一侧。回头能看到十四舍。',
  eye:[641.107,9.618,53.49],target:[646.725,11.138,40.493],fov:56,lookout:true,
  frame:[[639.791,8.824,38.927],[651.073,18.339,41.633],[645.163,7.797,40.341],[653.15,5.221,42.188]],
  portrait:{eye:[639.615,8.613,53.19],target:[646.321,12.142,40.39],
    frame:[[643.44,7.114,39.917],[646.164,16.12,40.411],[649.031,16.118,40.844]]},
  start:{walk:[637.527,47.583],face:[648.342,40.546],pitch:15.116,walkFov:56},
},{
  slug:'shore',label:'临湖',
  venue:{title:'湖滨临湖宿舍',subtitle:'凌波门西侧',era:'湖滨',pin:[646,23.29,-135.09],
    aliases:'湖滨九舍 湖滨十舍 湖滨十一舍 湖滨十二舍 湖滨9舍 湖滨10舍 湖滨11舍 湖滨12舍'},
  text:'从沿湖一侧看，四栋宿舍分成两组。两间宿舍的窄窗靠在一起，嵌在竖向的红墙里，顶层又换成白墙。下到十舍旁边，可以看到两侧窗台下的外机。',
  eye:[673,111,-248],target:[622.75,11.67,-165.665],fov:42,
  frame:[[590.716,23.124,-225.261],[554.137,23.771,-185.2],[600.56,3.73,-140.8],
    [653.236,2.311,-114.375],[700.213,23.21,-158.313],[644.652,22.903,-177.83]],
  start:{walk:[621,-116],face:[633,-121],pitch:21.238,walkFov:55},
},{
  slug:'stair-lights',label:'拱檐',lookout:true,
  venue:{title:'湖滨十二舍楼梯窗',subtitle:'临湖宿舍',era:'湖滨',aliases:'湖滨拱檐 湖滨楼梯窗 十二舍楼梯间'},
  text:'石色小窗两两成排，上方有一道弧形的檐口。两边的檐板在这里断开。楼梯间的细部取自同型老宿舍的照片。',
  eye:twelve(30.651,3.382,15.762),target:twelve(21.774,13.051,.507),fov:57,
  frame:[twelve(19.286,8.773,.424),twelve(28.543,8.626,.51),twelve(23.979,23.571,1.116),twelve(28.096,23.581,1.162)],
  portrait:{eye:twelve(29.29,3.425,16.564),target:twelve(25.528,14.651,.711),
    frame:[twelve(23.479,9.114,.524),twelve(28.478,9.114,.524),twelve(26.31,23.418,1.162)]},
  start:{walk:twelveSouth.world(28.712,16.625),face:twelveSouth.world(24.637,.136),pitch:32.713,walkFov:54,walkSpan:11.842},
},{
  slug:'thirteen',label:'十三舍',
  venue:{title:'湖滨十三舍',subtitle:'食堂北侧',era:'湖滨',pin:[634.08,26.165,-90.396],
    aliases:'湖滨13舍 湖滨学生十三舍 湖滨学生13舍'},
  text:'食堂和老宿舍之间是狭长的十三舍。深色檐口下，两列浅色竖墙夹着绿色阳台，楼梯间分居两头。',
  eye:[595,58,-22],target:[633.47,15.193,-87.331],fov:38,
  frame:[[594.497,5.26,-93.632],[599.84,28.269,-109.637],[637.825,25.625,-78.916],
    [666.53,5.013,-68.413],[670.33,28.271,-84.733]],
  start:{walk:[606,-75],face:[625,-82],pitch:18.11,walkFov:53},
},{
  slug:'fourteen',label:'十四舍',
  venue:{title:'湖滨十四舍',subtitle:'湖滨路转角',era:'湖滨',pin:[677.1,24.48,83.53],
    aliases:'湖滨14舍 湖滨学生十四舍 湖滨学生14舍'},
  text:'楼身在东端折向南面，围出一片空地。往短翼檐下走，能看清窗间的黑色百叶和窗台下伸出来的一小段深绿色竖框。',
  eye:[614,72,147],target:[659.635,12.928,82.471],fov:36,
  frame:[[625.361,7.093,76.391],[629.713,24.479,58.516],[676.851,26.827,66.961],
    [694.411,24.481,99.529],[674.66,3.163,104.282]],
  start:{walk:[696.485,108.128],face:[683.429,101.334],pitch:13.214,walkFov:55},
},{
  slug:'shutters',label:'百叶',lookout:true,
  venue:{title:'湖滨十四舍北面',subtitle:'二舍与十四舍之间',era:'湖滨',aliases:'湖滨百叶窗 湖滨14舍北面 十四舍北墙'},
  text:'沿着花树走，两组深色百叶夹着一排玻璃窗。每扇宽窗的绿框越过窗台，末端落在浅色墙板上。',
  eye:fourteen(-13.526,1.082,7.218),target:fourteen(-12.137,4.824,.122),fov:47.642,
  frame:[fourteen(-15.749,3.746,.126),fourteen(-9.796,3.68,.126),fourteen(-15.719,7.83,.16),fourteen(-9.806,7.712,.16)],
  portrait:{eye:fourteen(-14.152,.92,9.725),target:fourteen(-12.722,4.333,.154),
    frame:[fourteen(-14.734,3.714,.124),fourteen(-10.995,3.714,.124),fourteen(-12.824,6.641,.149)]},
  start:{walk:fourteenNorth.world(-13.041,8.034),face:fourteenNorth.world(-12.833,.155),pitch:21.387,walkFov:54,walkSpan:8.891},
}]
