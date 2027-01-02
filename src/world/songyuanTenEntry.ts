import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { goldLetters } from './songyuanLettering.ts'
import { east,south,centre,side,porch,depth,top10 as y,sideY,sideStep,stairs,upper,middle,tread,
  lawn,first,second,third,half,flightRise as rise } from './songyuanTenPlan.ts'
import { stoneLion } from './stoneLion.ts'

const stone=0xddd5c6,light=0xede6dc,granite=0xb6b4ad,pavement=0xd1ccc3
const bronze=0x564c3e,black=0x313637,blue=0x203d5d

function logo(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas
  c.save()
  c.translate(w/2,h/2)
  c.scale(w/2,h/2)
  const blue='#1f395c',white='#f6f3e7'
  const ring=(r:number,col:string,n=48)=>{
    c.fillStyle=col
    c.beginPath()
    for(let i=0;i<n;i++)c.lineTo(r*Math.sin(i*2*Math.PI/n),r*Math.cos(i*2*Math.PI/n))
    c.fill()
  }
  ring(.992,blue)
  ring(.941,white)
  ring(.736,blue)
  ring(.507,white,6)
  ring(.433,blue,6)
  ring(.369,white,6)
  c.strokeStyle=blue
  c.lineWidth=.029
  for(let i=0;i<6;i++){
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(0,.308)
    c.moveTo(-.079,.123)
    c.lineTo(0,.201)
    c.lineTo(.079,.123)
    c.stroke()
    c.rotate(Math.PI/3)
  }
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle=blue
  const words='武汉大学土木建筑工程学院'
  c.font='bold 0.134px sans-serif'
  for(let i=0;i<words.length;i++){
    c.save()
    c.rotate((i-5.5)*.239)
    c.fillText(words[i],0,-.832,.156)
    c.restore()
  }
  c.restore()
}

function entrance(m:Model,main:boolean){
  const w=main?13.3:6.439,aperture=main?11.665:3.983,d=main?porch:.854
  const head=main?4.092:3.431,cap=main?1.932:1.082,edge=main?4.268:2.152
  const width=main?16.346:7.247,h=main?3.316:3.297,b=y+head
  m.box(0,y,d/2,w,head,d,light,Skin.ashlar)
  m.box(0,b,edge/2,width,cap,edge,stone,Skin.ashlar)
  for(const z of [b,b+cap*.919])m.box(0,z,edge/2,width+.253,.145,edge+.276,light,Skin.granite)
  if(main)m.box(0,b+1.152,edge/2,width+.027,.161,edge+.109,light)
  for(const s of sides)m.column(s*width*.224,b-.024,(d+edge)/2,.169,.037,granite,10)
  m.box(0,y,d,aperture+.253,h+.155,.147,black)
  m.wall(0,y+.061,d+.099,aperture,h-.064,0x3e4d53,Skin.glass,main?8:3,1)
  m.box(0,y+2.552,d+.145,aperture,.089,.117,black,Skin.metal)
  m.detail(()=>{
    const n=main?8:3
    line(n+1,aperture,x=>m.box(x,y,d+.162,.097,h,.124,black,Skin.metal))
    line(n,aperture*(n-1)/n,x=>{
      m.box(x,y,d+.17,.045,2.54,.108,black)
      m.wall(x,y+1.221,d+.241,aperture/n-.119,.132,main?blue:0x762219)
    })
    for(const s of sides){
      for(const i of (main?[-1,1]:[0]))m.box(s*.16+i*aperture*.263,y+.883,d+.266,.047,.804,.084,bronze)
    }
  })
  const post=(w+aperture)/4
  m.box(-post,y+2.141,d+.07,.368,.559,.088,bronze)
  m.label(-post,y+2.428,d+.122,.323,.503,main?'东门':'南门','#554a36','#e9dfc3',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.font='bold '+h*.266+'px "Noto Serif CJK SC",serif'
    c.textAlign='center'
    c.fillStyle='#584631'
    c.fillText(main?'东':'南',w*.5,h*.358)
    c.fillText('门',w*.5,h*.654)
    for(let i=0;i<3;i++)c.fillRect(.056*w,h*(.71+i*.084),(.34-.094*i)*w,.046*h)
  })
  m.box(post,y+2.076,d+.055,.396,.559,.116,blue,Skin.metal)
  m.wall(post,y+2.162,d+.123,.286,.361,0x9eafad,Skin.louver)
  if(main){
    m.label(-4.963,b+.674,edge+.042,.714,.714,'土木建筑工程学院院徽','#1f395c','transparent',undefined,logo)
    goldLetters(m,.379,b+.671,edge+.045,.766,.734,'武汉大学土木建筑工程学院')
  }else goldLetters(m,0,b+.581,edge+.038,.751,.691,'土木建筑工程学院')
}

function flight(m:Model,z:number,steps:number,h:number,run:number,w:number,height=rise){
  for(let j=0;j<steps;j++){
    const a=z+j*run,b=h-height*j
    m.platform(0,-.164,a+run/2,w,b+.164,run,0xaaa698,Skin.washed,pavement,Skin.granite)
    m.detail(()=>{
      m.box(0,b-.051,a+run,w,.051,.061,granite,Skin.granite)
      for(let x=.861-w/2;x<w/2;x+=1.328)m.wall(x,b-height,a+run+.018,.017,height-.064,0x8d897d)
    })
  }
}

export function structureEntry(m:Model){
  m.at(east,0,centre,Math.PI/2,()=>{
    m.platform(0,-.264,stairs/2,15.017,y+.264,stairs,granite,Skin.washed,pavement,Skin.granite)
    flight(m,stairs,upper,y,tread,15.017)
    m.platform(0,-.143,(first+second)/2,2*half,lawn+.143,second-first,granite,Skin.rubble,pavement,Skin.paving)
    flight(m,second,middle,lawn,tread,2*half)
    const last=third-1.32
    m.platform(0,-.192,third-.66,2*half+1.249,3*rise+.192,1.32,granite,Skin.washed,pavement,Skin.granite)
    flight(m,third,3,rise*3,tread,2*half+1.249)
    for(const s of sides){
      m.at(s*half,3*rise,last+.657,-.03*s,()=>stoneLion(m,s,1.034,0xbeb3a0,0x82776a,0xd4c7ae))
      m.box(s*half,lawn-.068,second,.329,.189,.345,granite)
      m.beam([s*half,lawn+.024,second],[s*half,rise*3+.17,last],.154,stone,4)
    }
    entrance(m,true)
  })
  m.at(side,0,south,0,()=>{
    m.platform(0,-.153,depth/2,7.296,y+.153,depth,granite,Skin.washed,pavement,Skin.granite)
    flight(m,depth,4,y,sideStep,7.971,(y-sideY)/4)
    entrance(m,false)
  })
}
