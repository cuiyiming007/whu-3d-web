import type { DetailView } from './places.ts'
import { type V3 } from './world/math.ts'
import { guoStart } from './world/enlaiPlan.ts'
import { villas, type Villa } from './world/villaPlan.ts'

interface HouseView extends DetailView {
  no:number
  start:NonNullable<DetailView['start']>
  venue:NonNullable<DetailView['venue']>
}

interface Address {
  text:string
  name?:string
  aliases?:string
  slug?:string
  eye:V3
  // Eye-level position, sightline and elevation angle relative to the house.
  walk:[number,number,number,number,number,number]
}

const addresses:Record<number,Address>={
  1:{aliases:'杨端六 袁昌英',
    text:'白框里露出十字形的灰砖，右边三扇高窗封住了阳台。沿墙向左走，矮屋的两道白边拱门后面连着一条短廊。',
    eye:[-9.081,4.986,24.531],walk:[4.882,14.727,1.011,4.217,17.4,61]},
  2:{slug:'second',aliases:'国际法研究所 武汉大学国际法研究所',
    text:'凸窗的瓦檐上方伸出两扇老虎窗。东头的石阶朝向花圃，西头的在转角，靠近「国际法研究所」铭牌。抬头看，铁栏从阳台正面一直绕到侧面。',
    eye:[8.173,5.621,26.512],walk:[-17.376,6.138,-8.804,1.767,12.44,57]},
  3:{slug:'third',aliases:'查谦 桂质廷 金融发展与政策研究中心 武汉大学金融发展与政策研究中心',
    text:'楼上的小砖拱沿阳台转角排成两列，每列三道。门边的金属牌写着「金融发展与政策研究中心」。转到左边，可以看见两根烟囱之间的窗。',
    eye:[10.363,4.725,23.253],walk:[10.994,10.725,2.681,3.929,16.424,56]},
  4:{text:'两层浅赭色栏杆下是贯通的拱廊。从棕榈右边的门廊进去，穿过侧拱，沿东墙的石阶就能走到后门。',
    eye:[8.065,4.84,22.73],walk:[1.217,13.935,4.322,4.78,16.389,62]},
  5:{text:'两道拱门夹着小花圃。红瓦坡面上，半圆形顶窗在两座小山墙之间露出一截。2025 年，5、7、9 栋完成了这一轮修缮。',
    eye:[-4.338,7.684,23.491],walk:[-2.065,14.064,-4.881,4.611,14.986,62]},
  6:{name:'国学院',text:'两道红瓦山墙下各有两层白栏杆。国学院的横匾悬在两排窗子中间，左边的门廊上有一副楹联。',
    eye:[-2.976,5.797,23.801],walk:[-4.628,9.883,-1.969,3.426,22.116,68]},
  7:{text:'沿坡往东，山脚一排住宅就到这里了。正面两座凸出的门廊各有一道短脊。绕到后面，门上两道半圆窗棂之间，长短相间的细条向外散开。',
    eye:[5.178,5.739,23.016],walk:[1.83,12.112,3.779,3.411,17.625,62]},
  8:{aliases:'中国企业家研究中心 武汉大学中国企业家研究中心',text:'拱门左侧挂着「中国企业家研究中心」竖牌。正门上方是两层白栏杆，最高一层露天。绕到屋后的山坡上，可以沿台阶走到西侧带半圆气窗的木门。',
    eye:[-7.162,3.747,19.471],walk:[-5.311,13.719,-.041,5.324,27.213,57.364]},
  9:{text:'门前的树池一头圆，一头方。沿东墙走到屋后，墙脚的条石随着坡地抬高，托住楼梯间的矮窗。',
    eye:[-5.45,7.143,22.52],walk:[3.313,13.971,5.294,4.824,15.92,63]},
  10:{name:'闻一多纪念馆',aliases:'闻一多馆 闻一多纪念馆 武汉大学闻一多纪念馆',
    text:'2015 年，武汉大学闻一多纪念馆在这里揭牌。门额「聞一多紀念館」右侧有「楚圖南」落款。往东看，白色窗楣从正面四扇窗一直绕到转角后的两扇窗。',
    eye:[-9.324,4.238,21.891],walk:[-6.264,8.512,-6.153,4.091,6.077,42.182]},
  11:{text:'走过「湖北國學館」横匾下的拱廊，可以从两侧出去。正面的拱门偏向右边，抬头看，阳台的两排白栏杆又回到了山墙正中。',
    aliases:'湖北国学馆 湖北國學館',eye:[9.96,4.34,18.227],walk:[-1.856,10.631,-1.849,5.062,9.354,51.128]},
  12:{slug:'guo',name:'郭沫若故居',aliases:'郭沫若旧居 郭沫若 恩来小道 国家文化发展研究院',
    text:'郭沫若与于立群曾住在这里。左拱门上方和东墙各有一块蓝底楼号。站在门廊侧面，可以望穿四道拱。沿西边的石阶上山，能走到周恩来旧居。',
    eye:[-7.662,3.214,19.605],walk:[0,0,-5.316,5.223,13.741,63.014]},
  13:{text:'正中向前伸出的门廊上有两格开口，山墙顶端留着横向气孔。沿左侧绕到屋后，可从石阶走上侧门的短廊。',
    eye:[-7.126,4.798,20.419],walk:[.154,9.657,.064,6.574,41.581,53.476]},
  14:{text:'西墙的蓝色楼号贴在窄窗下。沿黑色栏杆走到尽头，红栏短梯通往北侧附房，下坡的石阶通往南面门廊。',
    eye:[-8.717,5.247,20.493],walk:[-20.023,-4.127,-4.714,-1.789,10.522,52]},
  16:{aliases:'台湾研究所',text:'白边圆拱嵌在正面墙里，两层阳台在西侧。沿东墙上行，可以绕过圆石桌，从主楼和附房之间的小路走到西门。',
    eye:[8.512,5.059,16.475],walk:[14.024,1.759,7.842,-1.152,-4.931,64]},
  17:{aliases:'荆楚文库工作室',text:'荆楚文库工作室的竖牌挂在正门左侧。由门廊穿过侧拱，沿西墙外的白色扶手上山，再折回砖栏里就是二楼侧门。',
    eye:[-8.798,5.347,19.186],walk:[-8.327,6.454,-5.424,-2.43,16.468,61]},
  18:{name:'前沿交叉学科研究院',text:'底层有三道白边拱门，左右相通。楼上的两层长廊连成一片。绕到西边，沿毛石墙登上十五级台阶，再向左转就是侧门。',
    eye:[-6.195,6.02,21.616],walk:[-2.376,13.361,-.784,4.891,18.429,66]},
  19:{slug:'porch',name:'周恩来旧居',aliases:'周恩来故居 周恩来 邓颖超',
    text:'从西侧砖拱下往右转，穿过铺满方砖的小院，能从侧面进入另一座拱廊。底层小窗两两成对，三楼露台朝天敞开。',
    eye:[-1.768,6.216,23.36],walk:[-5.811,10.944,-5.741,5.721,17.326,67]},
  20:{text:'沿着 19 栋前的山路往东，七扇矮窗之间只有一道门。抬头看，竖砖带托着六格宽窗，窗子绕到侧墙又分三格。左手边的石阶通往楼后。',
    eye:[-12.423,5.818,17.398],walk:[-16.713,9.66,-7.401,1.716,14.322,66.64]},
  21:{text:'红漆双门上的半圆气窗，窗格从里向外分成一格、四格和八格。绕到左侧，沿石阶上行，能看到西面的小露台和屋顶并排的两支烟道。',
    eye:[-5.447,6.282,13.743],walk:[-.253,11.422,-.589,3.831,18.94,70.65]},
}

const numbers='一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 二十一'.split(' ')
export const villaRows=['山脚一排','山腰中排','山上后排']
export const villaRow=(no:number)=>no<8?0:no<15?1:2

function houseView(h:Villa):HouseView{
  const {no}=h,a=h.w/2,b=h.d/2
  const {name,aliases='',text,eye,slug='house'+no,walk:[u,v,x,z,pitch,walkFov]}=addresses[no]
  const label=numbers[no-1]+'栋',row=villaRows[villaRow(no)]
  const point=(u:number,y:number,v:number):V3=>{
    const [x,z]=h.world(u,v)
    return [x,h.base+y,z]
  }
  const title=name??'十八栋 · '+no+' 栋'
  // No. 6 and No. 18 have their own faculty entries and search terms.
  const keys=no===6||no===18?'':`${no}栋 第${no}栋 ${label} 第${label} ${aliases} 一区${no}栋 十八栋${no}栋`
  const venue={title,subtitle:name?'十八栋 · 第 '+no+' 栋':row,era:'珞珈山南麓 · '+(no<4?'1933 年起':'1931 年'),
    aliases:keys,pin:point(0,no===2?10:12,0)}
  const start={walk:no===12?guoStart:h.world(u,v),face:h.world(x,z),pitch,walkFov}
  const shared={no,slug,label,venue,text,eye:point(...eye),start}
  if(no===12)return {...shared,lookout:true,fov:52,target:point(-1.174,4.339,4.161),
    frame:[point(-a,.048,b),point(-a,7.33,b),
      point(-a-.66,9.667,h.front+.692),point(a,.041,b),point(2.363,1.338,b+.178)],
    portrait:{eye:point(-7.872,3.114,18.413),target:point(-5.522,4.025,4.97),
      frame:[point(-a,7.38,b),point(-3.691,7.33,b),point(-7.041,.058,b),point(-1.742,.133,5.641)]}}
  const height=no===1?10.354:no===3?10.148:no===2?9.293:11.712
  const frame=[point(0,height,no<4?b:0)]
  for(const s of [-1,1]){
    const x=s<0&&no===1?-11.059:s<0&&no===3?-8.812:s*a
    frame.push(point(x,.057,b),point(x+s*.55,no<=3?6.215:9.461,h.front+.297))
  }
  if(h.form==='gables'||h.form==='single')for(const x of h.porches)frame.push(point(x,10.775,b))
  const target=point(no===1?-.681:0,height*.463,b-1.578)
  // A portrait screen needs more distance to include both loggias,
  // particularly on the double houses. Stay above the next row downhill.
  const distance=no===21?14.297:no===1?32.2:no===2?38.216:b+(h.w+1.546)*1.627
  const portrait=distance>eye[2]+2?
    {eye:point(eye[0]*.937,eye[1]+(distance-eye[2])*.127,distance)}:undefined
  return {...shared,frame,portrait,lookout:true,fov:no===19?36:38,target}
}

export const villaViews=villas.map(houseView)
export const villaWalks=villaViews.map(v=>({id:'villas',slug:v.slug+'-walk',view:v.start}))
const residence=villaViews.find(v=>v.no===19)!
export const villaDetail={...residence,label:'近看住宅',firstLabel:'十九栋',back:'回到十九栋',
  parts:villaViews.filter(v=>v!==residence)}
