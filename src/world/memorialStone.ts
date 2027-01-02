import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { random, shade, smooth, type V3 } from './math.ts'

// Transcribed vertically, right to left, from the current stone. The
// earlier sentence quoted in the university history has been removed.
const columns=[
  '民國三十六年六月一日昧旦武漢軍警千餘人突入珞珈山圍擾本大學黌舍',
  '之內遽爾騷然以出人意外師生舉倉卒不知所為一任其排闥執訊而已天既',
  '明而槍殷驟起移時始解去計鞭箠劫束挾以同走者二十人創而呻吟於室者',
  '十有九人肝腦膏地飲彈畢命者則黃生鳴崗王生志德陳生如豐三人也其後',
  '劫走者皆幸免歸傷者亦漸以起而齎恨於地下者則將忍此焉終古非甚可痛',
  '念者耶於是衆議作亭以志斯難鳩工庀材數月而成因命之曰六一紀念亭取',
  '以事繫日例也夫士以忠信為甲胄禮義為干櫓此特為守常者言耳孟子曰如',
  '有一朝之患則君子不患矣然乎否耶亭有碑不可無記故書其事備來者觀焉',
]

// A worn character is left as a full-width gap. Each biography ends
// in a short column. The last three columns are the concluding remarks.
const reverse=[
  '黃生鳴崗湖北枝江縣江口鎮百新里人也民國三十二年夏負笈入川肄讀國立第二中學三十五年秋來武昌改入本大學歷',
  '史學系生素羸弱而有大志嘗語人曰吾當為長空之雷　也事變時適以瘧作而伏聞槍聲遽起而彈貫腋下頓仆地痛極呼母',
  '而絕得年二十有五後二十日其家來迎其喪以歸',
  '王生志德本大學土木工程學系一年級學生也少孤家又窘於財以刻苦自奮得肄業於武進西郊中學民國三十五年春入南',
  '京臨時大學補習班是年秋由教育部分送來校肄讀生為人剛直不阿善數學及物理學師友稱之難作中彈死於階下年纔十',
  '九葬校側張家山之北生江蘇武進人',
  '陳生如豐台灣省台南縣新營人也方我興軍　復台灣與祖土隔絕故生既卒業台南第二中學即進日本就讀岡山醫學院時',
  '民國三十三年春也越明年倭人敗降生返里入台灣大學改習政治學科三十五年秋應教育部試選來本大學政治學系第一',
  '年級肄業生勤於攻讀善音樂喜運動當軍警擾攘之際生適取水於爐彈洞其首仆而不起年二十有二生之父母俱在　　　',
  '遠無由歸其旅櫬亦葬於張家山',
  '論曰甚矣造士之難也興學以養之延師以誨之別其行同能偶而課之以正業時然後考校之以率其不及誠以作育多士為建',
  '國之本而人才之成就又不可一日二日卒備故鄭重其事如此也今觀三生之事皆若可以有為者自就學以來蓋亦十餘年矣',
  '至於一旦而或夭折之則如是易易焉此其故何哉',
]

const base=0x958572,stone=0xada390,face=0xc9c3b6
const half=.238,depth=.116,foot=.986
const crown=(x:number)=>Math.abs(x)>.216?2.093:2.147-1.298*x*x
function lettering(m:Model,front:boolean) {
  const words=(x:number,y:number,w:number,h:number,lines:string[])=>{
    m.label(x,y,depth+.005,w,h,lines.join('\n'),front?'#2e2b26':'#4e493b','transparent')
  }
  if(front){
    words(.158,1.711,.056,.395,[...'六一紀念亭碑記'])
    words(-.151,1.331,.049,.389,[...'民國卅六年冬十一月立'])
    const rows=Array.from(columns[0],(_,i)=>columns.map(c=>c[i]).reverse().join(''))
    words(.003,1.528,.264,.979,rows)
  }else{
    words(.147,1.837,.053,.354,[...'死難三生傳'])
    const rows=Array.from({length:50},(_,i)=>reverse.map(c=>c[i]??'　').reverse().join(''))
    words(-.023,1.541,.276,1.087,rows)
  }
}

function border(m:Model) {
  const end=2.001
  const rim=(x:number,y:number):V3=>[x,y,depth+.002]
  for(const side of sides){
    m.box(side*.191,1.008,depth,.006,end-1.008,.005,0x897f71)
    m.beam(rim(side*.191,end),rim(side*.179,end+.013),.0039,base,5)
  }
  m.box(0,1.003,depth,.386,.007,.005,base)
  const at=(t:number):V3=>rim(.179*Math.sin(t),end+.013+.062*Math.cos(t))
  for(let i=-8;i<8;i++)m.beam(at(i*Math.PI/16),at((i+1)*Math.PI/16),.004,base,4)
}

// Water has darkened the edges of the inscription and the joint below
// it. Sample colour on the stone faces, leaving the glyphs independent.
function panel(m:Model,back:boolean){
  const rand=random(back?75231:2832),cols=20,rows=38
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=half*(2*(i+(i===0||i===cols?0:.431*(rand()-.5)))/cols-1)
    const k=(j+(j===0||j===rows?0:.542*(rand()-.5)))/rows
    const y=foot+k*(2.067-foot)
    const edge=smooth(.136,half,Math.abs(x))
    const tide=1-smooth(foot,foot+.075,y-.008*Math.sin(x*34))
    const shadeLine=back?0:1-smooth(.001,.018,Math.abs(Math.abs(x)-.191))
    const tint=1-.145*tide-.038*edge-.052*shadeLine-(.048+.13*edge+.171*tide)*rand()**3
    const n=m.index()
    m.vertex([x,y,depth],[0,0,1],shade(face,tint),Skin.carving)
    if(i&&j){
      m.face(n-cols-2,n-cols-1,n)
      m.face(n-cols-2,n,n-1)
    }
  }
}

// Soft chips on the corners of the light foot and two darker steps.
// Both the bevel and the narrow rim underneath it catch the light.
function step(m:Model,y:number,w:number,d:number,h:number,stone:number,b:number){
  const ring=(a:number,level:number):V3[]=>{
    const u=w-a,v=d-a,c=b*.84
    return [[-u+c,level,v],[u-c,level,v],[u,level,v-c],[u,level,c-v],
      [u-c,level,-v],[c-u,level,-v],[-u,level,c-v],[-u,level,v-c]]
  }
  const low=ring(0,y),rim=ring(0,y+h-b),top=ring(.82*b,y+h)
  m.cap(top,stone,Skin.granite)
  for(let i=0;i<8;i++){
    const j=(i+1)%8,light=i%2?.946:1
    m.quad(low[i],low[j],rim[j],rim[i],shade(stone,light),Skin.granite,1,1,.823)
    m.quad(rim[i],rim[j],top[j],top[i],shade(stone,.924),Skin.granite)
  }
}

export function tablet(m:Model){
  step(m,.51,.461,.394,.175,0xcfcac0,.006)
  step(m,.685,.386,.338,.131,base,.009)
  step(m,.816,.351,.294,.051,stone,.007)
  m.box(0,.867,0,.391,.074,.436,base,Skin.granite,.77)
  m.box(0,.941,0,.401,.045,.344,0x9e907d,Skin.granite,.81)
  for(const s of sides){
    m.at(s*.264,0,0,0,()=>step(m,.867,.068,.257,.126,0xb5a991,.006))
    m.at(0,0,0,s<0?Math.PI:0,()=>{
      panel(m,s<0)
      m.quad([half,foot,depth],[half,foot,-depth],[half,2.067,-depth],[half,2.067,depth],
        0xb9b3a4,Skin.carving,1,1,.876)
      m.quad([half,2.067,depth],[half,2.067,-depth],[half,crown(half),-depth],[half,crown(half),depth],face,Skin.carving)
      for(let j=0;j<16;j++){
        const a=half*(j/8-1),b=half*((j+1)/8-1)
        m.quad([a,2.067,depth],[b,2.067,depth],[b,crown(b),depth],[a,crown(a),depth],face,Skin.carving)
        if(s>0)m.quad([a,crown(a),depth],[b,crown(b),depth],[b,crown(b),-depth],[a,crown(a),-depth],stone,Skin.granite)
      }
      if(s>0)m.detail(()=>border(m))
      lettering(m,s>0)
    })
  }
}
