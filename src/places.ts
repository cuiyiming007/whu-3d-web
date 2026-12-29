import { type V2, type V3 } from './world/math.ts'
import { BIO, CENTRAL, MUSEUM, STADIUM, T1, T2, T3, T4, T5, T6, type Site } from './world/sites.ts'
import { ADMIN, GATE, KUNPENG, SCIENCE } from './world/terrain.ts'
import { schoolPlaces } from './schoolPlaces.ts'
import { onPier, PIER } from './world/lingboPlan.ts'

export interface Place {
  id: string
  title: string
  subtitle: string
  era: string
  text: string
  eye: V3
  target: V3
  pin: V3
  walk: V2
  face: V2
  pitch: number
  fov?: number
  walkFov?: number
  marker?: string
  group?: 'campus'|'classes'|'schools'
  district?: 'west'|'middle'|'east'
  aliases?: string
}

function view(s:Site,eye:V3,target:V3,walk:V2,pitch:number,roof:number,fov=38,face:V2=[0,0]) {
  return {eye:s.point(...eye),target:s.point(...target),walk:s.world(...walk),face:s.world(...face),
    pin:s.point(0,roof,target[2]),pitch,fov}
}

export const overview={
  eye:[87,96,240] as V3, target:[0,38,26] as V3, fov:33,
}
// On the inner crosswalk, facing east-northeast just past the outer platform.
export const sunriseView={
  walk:PIER.world(-50.49,.12),face:PIER.world(4,-36),pitch:1.7,walkFov:56,
}
export const places: Place[] = [
  {
    id:'dorm',title:'老斋舍',subtitle:'樱园学生宿舍',era:'1931 年',
    text:'四栋宿舍顺狮子山南坡排开，三座拱门楼串起各层。石阶原有 108 级，路基抬高后露出 95 级。穿过门洞，沿石阶就能登上樱顶。',
    eye:[-26,49,141],target:[5,32.5,63],pin:[0,47.5,62],walk:[0,90.3],face:[0,49],pitch:15,
  },{
    id:'library',title:'老图书馆',subtitle:'武汉大学校史馆',era:'1935 年',
    text:'狮子山顶的图书馆平面呈“工”字。抬头看，十字相交的歇山顶上立着七环宝顶。转身向南，沿石阶两旁的浅色石板路就能走到樱顶边缘。',
    eye:[22,58.5,61],target:[0,53.5,-9],pin:[0,74.4,-16],walk:[0,26.7],face:[0,-10],pitch:18,fov:39,
  },{
    id:'admin',title:'行政楼',subtitle:'原工学院',era:'1936 年',
    text:'工学院坐南朝北，隔九一二操场与理学院相望。方形主楼的双层玻璃顶为中庭引光，台前一对小圆顶塔楼衬出它的方正。',
    eye:[148,70,206],target:[192,34.6,319],pin:[190,61,337],walk:ADMIN.world(0,71),face:[190,337],pitch:17,fov:36,
  },{
    id:'mountain',title:'珞珈山',subtitle:'东湖之滨',era:'自然地标',
    text:'从老图书馆向东南看，林木茂密的山脊便是珞珈山。沿山脊向东，可寻访当年为新校舍供水的八角形水塔。',
    eye:[636,215,948],target:[486,73,692],pin:[468,115,721],walk:[464.6,715.9],face:[48,38],pitch:-5,fov:42,walkFov:42,marker:'hill',
  },{
    id:'sakura',title:'樱花大道',subtitle:'狮子山南麓',era:'赏樱步道',
    text:'大道从老斋舍脚下经过。春天，浅粉色的花枝伸到路面上方。沿路向东，能看到老理学院的圆顶和九一二操场。',
    eye:[-60,37,89],target:[0,28,77],pin:[49,33,86],walk:[-33,80.6],face:[49,78.5],pitch:3,fov:48,marker:'flower',
  },{
    id:'gate',title:'校门牌楼',subtitle:'汉林广场',era:'2013 年',
    text:'从八一路穿过牌楼，沿石柱灯向前走，校训石就在长花坛前。绕过花坛，两旁的树荫一直延伸到自强大道。',
    eye:[-713.6,24,613.5],target:[-669.8,6.5,600.2],pin:[-678.75,12.73,604],walk:GATE.world(0,19.8),face:[-678.75,604],pitch:8.4,fov:37,walkFov:53,
  },{
    id:'science',title:'老理学院',subtitle:'理学楼',era:'1931 至 1936 年',
    text:'居中的科学会堂以八面墙托起圆穹顶，东西两翼是歇山顶的实验楼。站在操场上，可以把圆顶与南面工学院的方顶对照着看。',
    eye:[268,67,154],target:[220,39.5,39],pin:[221,58.8,43],walk:SCIENCE.world(0,70),face:[221,43],pitch:13,fov:37,walkFov:51,
  },{
    id:'gym',title:'宋卿体育馆',subtitle:'老体育馆',era:'1936 年',
    text:'体育馆因黎元洪的字“宋卿”得名。层叠的绿色琉璃屋面之间留出一排排高窗，引入日光，也为馆内通风。',
    eye:[-157,48,185],target:[-232,26,149],pin:[-232,40,149],walk:[-192,160],face:[-232,149],pitch:15,
  },{
    id:'arts',title:'老文学院',subtitle:'樱顶东侧',era:'1931 年',
    text:'文学院与西侧的法学院隔着老图书馆相望。环绕屋身的腰线、成排的窗和向上翘起的檐角，勾勒出樱顶东侧的轮廓。',
    eye:[28,62,50],target:[84,48,3],pin:[84,61.8,3],walk:[48,15],face:[84,3],pitch:15,
  },{
    id:'law',title:'老法学院',subtitle:'樱顶西侧',era:'1936 年',
    text:'这座曾作为外文楼的建筑与老文学院相对，外观相近，檐角更为平缓。从门前向东望去，便能看到老图书馆的侧翼。',
    eye:[-14,62,41],target:[-73,48,-4],pin:[-73,61.8,-4],walk:[-39.5,18.4],face:[-73,-4],pitch:15,
  },{
    id:'tower',title:'珞珈山水塔',subtitle:'八角亭',era:'1931 年',
    text:'这座亭阁是早期校园供水设施的一部分。下部蓄水，上方是八角阁楼与攒尖屋顶。沿山径向南下坡，可以走到十八栋。',
    eye:[700,115,764],target:[679,94,721],pin:[679,106,721],walk:[675,742.3],face:[679,721],pitch:21,fov:37,
  },{
    id:'field',title:'九一二操场',subtitle:'文理学部中心区',era:'校园地标',
    text:'这片下沉的运动场在老理学院与行政楼之间。站在场地中央，北望圆穹顶，南看方形玻璃屋顶，东西则可眺望人文馆和宋卿体育馆。',
    eye:[61,138,288],target:[207,19,197],pin:[205,20,196],walk:ADMIN.world(0,140),face:[190,337],pitch:6,fov:47,
  },{
    id:'villas',title:'十八栋',subtitle:'珞珈山教职员住宅区',era:'1931 年起',
    text:'山腰的教职员住宅以首期建成的十八栋得名，后来又有增建。眼前的十九栋两侧伸出拱廊，周恩来、邓颖超曾在这里居住。',
    eye:[683,105,814],target:[661,84,774],pin:[661,93.5,774],walk:[662.5,792.7],face:[661,774],pitch:13,fov:37,walkFov:57,
  },{
    id:'pavilion',title:'六一纪念亭',subtitle:'六角攒尖顶',era:'1948 年',
    text:'为纪念 1947 年武汉大学“六一”惨案中的遇难者而建。六根朱柱托起六角飞檐，碧瓦下立着一方石碑。沿台阶可走进亭中。',
    eye:[-293,24,309],target:[-286,14.9,289],pin:[-286,19.4,289],walk:[-286,300.7],face:[-286,289],pitch:10,fov:34,walkFov:49,
  },{
    id:'lingbo',title:'凌波门栈桥',subtitle:'东湖之滨',era:'凌波门游泳池',
    aliases:'东湖 凌波门 栈桥 东湖栈桥 凌波门游泳池 水上栈桥 凌波路 凌波门外',
    text:'凌波门外，三道窄桥从岸边伸入东湖。走中间这条，过两道横桥就到观景台。也可以拐向两旁，沿游泳池边缘绕一圈，再从另一头上岸。',
    eye:onPier(68,92,-141),target:onPier(-2,1,2),fov:40,pin:onPier(.4,3,-13),
    walk:PIER.world(.28,32.35),face:PIER.world(.28,0),pitch:-9,walkFov:62,
  },{
    id:'wanlin',title:'万林艺术博物馆',group:'campus',subtitle:'鉴湖之畔',era:'2015 年',
    text:'面向鉴湖的一端向外悬挑，入口收在下方的斜玻璃幕墙里。绕到侧面，银灰色外墙顺着坡度落到广场上。从空中能看到屋顶折回的红色步道。',
    ...view(MUSEUM,[110,65,42],[1,12,-27],[28,23.8],17.8,28,39,[2.7,-7.7]),
  },{
    id:'lake',title:'鉴湖',group:'campus',subtitle:'落英湖',era:'湖畔步道',
    text:'鉴湖也叫落英湖。站在北岸，隔着水面可以看到万林艺术博物馆的悬挑屋檐。沿西岸绕到南端，过学府路就到了博物馆。',
    eye:[-64,69,147],target:[-113,12,257],pin:[-110,12.8,255],walk:[-116,211.9],face:[-141,322],pitch:1,fov:40,
  },{
    id:'central',title:'图书馆总馆',group:'campus',subtitle:'新图书馆 · 文理学部',era:'1985 年起',
    text:'总馆坐落在珞珈山西麓，与樱顶的老图书馆遥相呼应。从科技路望去，长柱廊连接起高低错落的书库和阅览室，向内围出两处庭院。',
    ...view(CENTRAL,[-29,87,216],[-17,16,18],[13.7,90],13,49,38,[13.7,43]),
  },{
    id:'biology',title:'生命科学学院',group:'schools',district:'west',subtitle:'生科院 · 逸夫楼',era:'学府东路',
    text:'沿学府东路走，银灰色的弧形外墙和向外舒展的圆檐很醒目。从空中看，实验楼和连廊围着一方内院，南端的一翼斜向伸出。',
    ...view(BIO,[49,36,128],[0,10,24],[-4.4,82],14,26,37,[-4.4,35]),
  },{
    id:'zall',title:'卓尔体育馆',group:'campus',subtitle:'大学生体育活动中心',era:'2018 年',
    text:'层层出挑的绿色屋面覆盖大跨度场馆，天窗顺屋脊和坡面排开。沿弘毅路走到广场，正对着场馆南面一字排开的入口。',
    ...view(STADIUM,[78,77,173],[0,11,11],[1.2,97],12,31,38),
  },{
    id:'ziqiang',title:'自强大道',group:'campus',subtitle:'从校门进校园',era:'校园主干道',
    text:'自强大道从汉林广场向东北延伸。沿右侧树荫步行，绿化带随路弯向左前方。右手边是珞珈广场，再往前就到教五。',
    eye:[-645,75,611],target:[-508,4,507],pin:[-489,10,490],walk:[-586.7,574.4],face:[-530,538],pitch:2.4,fov:44,
  },{
    id:'quad',title:'珞珈广场',group:'campus',subtitle:'教五前大草坪',era:'文理学部',
    text:'教五门前的红色铺地接着圆花坛。沿弯曲的园路往南走，西边是扇形温室，东边有一段弧形长廊。草地一直铺到生科院前。',
    eye:[-518,105,609],target:[-381,5,459],pin:[-396,10,524],walk:[-319.28,395.08],face:[-384,508],pitch:.5,fov:46,walkFov:61,
  },{
    id:'greenhouse',title:'植物温室',group:'campus',subtitle:'珞珈广场西侧',era:'实验温室',
    text:'沿草坪西边的小路，能看到一排向阳展开的玻璃斜顶。温室由两个半圆组成，南面是扇形种植区，背面朝着教五。围栏外的小径可以绕到另一侧。',
    eye:[-384,35,483],target:[-380,8,424],pin:[-379.75,15,423.65],walk:[-392.9,461.5],face:[-379.75,423.65],pitch:3.4,fov:40,walkFov:47,
  },{
    id:'teaching1',title:'教一楼',group:'classes',subtitle:'第一教学楼 · 教1',era:'梅园',
    text:'教一在学府路和梅园一路之间，位于行政楼西侧。楼身沿着缓坡横向展开，站在门前可以看到树荫下的教学楼外廊。',
    ...view(T1,[-28,24,56],[0,6,2],[0,32],12,17,38),
  },{
    id:'teaching2',title:'教二楼',group:'classes',subtitle:'第二教学楼 · 教2',era:'桂园路',
    text:'灰瓦白墙，楼身只有两层。两端的屋顶与中段垂直，向前探出的短翼围合出小小的门前空地。从这里向南可到宋卿体育馆。',
    ...view(T2,[32,27,58],[0,5,1],[0,27],10,15,37),
  },{
    id:'teaching3',title:'教三楼',group:'classes',subtitle:'第三教学楼 · 教3',era:'桂园路',
    text:'教三和教六隔着桂园路相望。走近教三，能看到立柱之间一层层叠起的走廊，入口处的平檐下是一排红框玻璃门。',
    ...view(T3,[-32,27,60],[0,10,2],[1.1,32],19,23,39,[1.1,1]),walkFov:56,
  },{
    id:'teaching4',title:'教四楼',group:'classes',subtitle:'第四教学楼 · 教4',era:'六一纪念亭旁',
    text:'从六一纪念亭往东，教四的几间大教室像折扇一样排开。绕到另一侧，可以看到墙面随教室的轮廓反复转折。',
    ...view(T4,[-51,49,-81],[0,6,0],[-17,-30],12,15,39,[-26,-8]),
  },{
    id:'teaching5',title:'教五楼',group:'classes',subtitle:'第五教学楼 · 教5',era:'科技路',
    text:'从中央玻璃门厅下台阶，半圆形铺地的红色圆弧正对大草坪。面向草坪，右边的小路通往植物温室，左边是科技路和图书馆总馆。',
    ...view(T5,[60,69,168],[-11,5,36],[1.25,46],16,29,39),
  },{
    id:'teaching6',title:'教六楼',group:'classes',subtitle:'第六教学楼 · 教6',era:'桂园路',
    text:'这栋教学楼平行于桂园路，北面朝向教三，南面紧邻桂园操场。沿楼前小路向西走，可以接上桂园二路。',
    ...view(T6,[26,28,59],[0,8,0],[0,30.5],18,21,39),walkFov:55,
  },
  ...schoolPlaces,
  {
    id:'kunpeng',title:'鲲鹏广场',subtitle:'桂园路 · 鲲鹏石雕',era:'1982 年',
    aliases:'鲲鹏 鲲鹏像 鲲鹏雕塑 鲲鹏石雕 鲲鹏展翅 鯤鵬廣場',
    text:'教二与宋卿体育馆之间，鲲与鹏合为一座石雕。走近台阶，碑文从右上方的「北冥深广」读起。绕到侧面，能看见长翼向上舒展。',
    eye:[-224.15,29.44,115.2],target:[-203.35,19.95,110.18],pin:[KUNPENG.x,26.7,KUNPENG.z],fov:39,
    walk:KUNPENG.world(3.88,12.26),face:[KUNPENG.x,KUNPENG.z],pitch:16,walkFov:61,
  },
]
export function place(id:string) {
  return places.find(p=>p.id===id)
}

export const groups=[['classic','经典地标'],['campus','校园新貌'],['classes','教学楼'],['schools','院系']] as const
export type PlaceGroup=typeof groups[number][0]
const aliases:Record<string,string>={
  quad:'大草坪 大草地 教五草坪 珞珈大草坪 教五前的草坪',greenhouse:'珞珈广场温室 玻璃温室 植物园 教五温室 温室大棚',
  gate:'正门 牌坊 武大校门 大门',ziqiang:'主路 主干道 进校门的路 自强路',dorm:'樱顶 樱园 老斋舍屋顶',
  wanlin:'万林馆 万林博物馆 万林美术馆',central:'新图 总图 武汉大学图书馆',biology:'生科楼 生科院',
  zall:'新体育馆 体育中心',gym:'老体育馆',lake:'未名湖 中心湖',library:'老图',sakura:'樱花路',
}

export function findPlaces(group:PlaceGroup,query:string) {
  const text=query.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
  if(['院系','文理学部'].includes(text))return places.filter(p=>p.group==='schools')
  if(!text)return places.filter(p=>(p.group??'classic')===group)
  const exact=places.find(p=>p.title===text||p.id===text||p.group==='classes'&&p.title===text+'楼')
    ??places.find(p=>(p.aliases??aliases[p.id])?.toLowerCase().split(' ').includes(text))
  if(exact)return [exact]
  return places.filter(p=>{
    const index=p.group==='classes'?p.id.slice(-1):''
    const alternate=index?`教${index}楼 第${index}教学楼`:p.aliases??aliases[p.id]??''
    return [p.title,p.subtitle,p.id,alternate].some(v=>v.toLowerCase().replace(/\s+/g,'').includes(text))
  })
}
