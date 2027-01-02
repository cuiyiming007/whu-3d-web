import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { artsMarker, artsTree, lawMarker } from './lionPlan.ts'
import { random, TAU } from './math.ts'
import { spray } from './planting.ts'

// A condensed reading of the freestanding tablet, distinct from the
// national preservation plaque below the window beside the doorway.
const artsCaption=[
  '文学院简介',
  '　　武汉大学早期建筑坐落在珞珈山、狮子山等山丘之间，',
  '自一九三〇年三月开工，一九三七年九月基本竣工。',
  '　　文学院位于狮子山顶，居老图书馆东侧，与西侧的法学',
  '院相对。由美国建筑师开尔斯设计，汉口汉协盛营造厂承建。',
  '　　一九三〇年四月开工，一九三一年九月竣工，建筑面积',
  '三千九百二十八平方米。',
  '　　文学院为钢筋混凝土框架结构，平面呈「口」字形。',
  '楼中央开有天井，屋面铺绿色琉璃瓦。整座建筑利用山势，',
  '与东西轴线上的图书馆、法学院相呼应。',
  '　　建设控制地带　武汉大学珞珈山主校区。',
]
const lawCaption=[
  '法学院简介',
  '　　文学院和法学院坐落在狮子山顶。面向珞珈山，背靠',
  '东湖，两座楼分列在老图书馆东西两边。',
  '　　西侧是法学院，一九三五年八月开工，一九三六年八月',
  '竣工，建筑面积约四千零一十三平方米。',
  '　　法学院的北翼向湖面突出，平面呈「凸」字形。中庭',
  '四面环以楼房，屋顶铺绿色琉璃瓦。楼角有宽厚的石壁柱，',
  '壁柱之间排列窄长的窗，窗上装饰白色回纹。',
  '　　东侧的文学院先于法学院建成，建筑平面呈「口」字形。',
  '',
  '　　　　　　　　　　　据武汉大学基建管理部资料整理',
]
function lettering(c:CanvasRenderingContext2D,caption:string[]) {
  c.scale(c.canvas.width/1024,c.canvas.height/666)
  c.fillStyle='#d2cabc'
  c.font='47px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
  c.textAlign='center'
  c.fillText(caption[0],512,103)
  c.font='31px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
  c.textAlign='left'
  caption.slice(1).forEach((txt,i)=>c.fillText(txt,45,174+i*49,935))
}
function marker(m:Model,caption:string[]) {
  const ash=0xcac3b6,cap=0xded8ca
  m.box(0,.578,0,1.436,.932,.145,0x353536,Skin.granite)
  for(const s of sides){
    m.box(s*.812,-.025,0,.219,1.693,.23,ash,Skin.granite)
    for(const t of sides){
      m.box(s*.807,.017,t*.182,.229,.263,.261,ash,Skin.granite)
      m.beam([s*.807,.166,t*.283],[s*.807,.327,t*.142],.122,ash,8,.124,Skin.granite)
      m.box(s*.703,1.008+t*.452,0,.145,.141,.206,cap,Skin.granite)
    }
    m.box(s*.811,.381,0,.292,.064,.319,cap,Skin.granite)
  }
  m.box(0,.441,0,1.448,.151,.196,ash,Skin.granite)
  m.box(0,1.473,0,1.457,.183,.198,cap,Skin.granite)
  m.box(0,1.642,0,1.892,.063,.285,cap,Skin.granite)
  m.label(0,1.032,.079,1.401,.878,caption.join('\n'),'#d2cabc','transparent',undefined,c=>lettering(c,caption))
}

export function lawFront(m:Model) {
  m.at(lawMarker[0],.054,lawMarker[1],0,()=>marker(m,lawCaption))
}

export function artsCourt(m:Model) {
  m.at(artsMarker[0],.054,artsMarker[1],0,()=>marker(m,artsCaption))
  m.at(artsTree[0],.034,artsTree[1],0,()=>{
    m.ellipsoid(0,-.037,0,.825,.279,.757,0x7b8236,11,4,true,Skin.foliage)
    m.detail(()=>{
      const rand=random(23764)
      for(let i=0;i<58;i++){
        const a=TAU*rand(),r=.76*rand()
        spray(m,[Math.cos(a)*r,.179-.175*r*r,Math.sin(a)*r],.183,.151,0x86853a,rand)
      }
    })
  })
}
