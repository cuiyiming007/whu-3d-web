import type { DetailView } from './places.ts'
import type { V3 } from './world/math.ts'
import { MUSEUM as hall, museumEntry, museumSteps, museumLevel } from './world/sites.ts'
import { eastMark, markPoint } from './world/museumMounts.ts'

const p=(...v:V3)=>hall.point(...v)
const entry=(x:number,y:number,z:number)=>{
  const [a,b]=museumEntry.world(x,z)
  return p(a,y+museumLevel,b)
}
const step=(x:number,y:number,z:number)=>{
  const [a,b]=museumSteps.world(x,z)
  return p(a,y,b)
}
const start=(x:number,z:number,faceX:number,faceZ:number,pitch:number,walkFov:number,walkSpan:number)=>
  ({walk:hall.world(x,z),face:hall.world(faceX,faceZ),pitch,walkFov,walkSpan})

// Both inscriptions have the same outline, but their supporting planes
// lean in different directions. Centre the view on the lettering too.
function nameplate(at:typeof markPoint) {
  const m=(x:number,y:number,z=0)=>p(...at(x,y,z))
  return {eye:m(0,-1,10.35),target:m(0,-1),fov:35,lookout:true,
    portrait:{eye:m(0,-1,11.96)},
    frame:[m(-2.86,-1.7),m(2.86,-1.7),m(-2.08,.92),m(2.08,.92),m(-2.2,-2.74),m(2.2,-2.74)]}
}
export const museumViews:DetailView[]=[
  {slug:'mark',label:'西馆标',
    text:'顺着铝板的斜缝往上看，五道带细棱的金属笔画连成山峰。左下和右上各嵌着一组小三角，下面两行分别是英文和中文馆名。',
    ...nameplate(markPoint),
  },{slug:'east',label:'东馆标',
    text:'绕到临湖玻璃的另一侧，这组馆标离墙顶更近。馆名仍然正读，底下铝板的斜缝却换了方向。',
    ...nameplate(eastMark),
  },{slug:'glass',label:'斜窗',
    text:'朝向鉴湖的玻璃墙上宽下窄。竖梃在靠近窗脚时与边框相交，最右一格收成尖角。上排窄窗中有几扇下缘略微外挑。',
    eye:p(14,17.08,3.8),target:p(7,16.2,-4.44),fov:54,maxRange:19,
    frame:[p(4.42,20.24,-1.32),p(10.56,20.52,-3.67),p(4.64,12.04,-5.38),p(9.9,12.13,-7.12)],
  },{slug:'entry',label:'门厅',
    text:'走到悬挑下，门厅上沿向外探出。正中四扇玻璃门退到斜窗里面，左右两端的玻璃转过墙角，沿着广场向后收拢。',
    eye:p(4.88,4.76,-6.68),target:p(.32,5.136,-18.81),fov:45,maxRange:16,
    portrait:{eye:p(5.76,5.892,-6.21),frame:[
      entry(-3.53,4.23,1.74),entry(3.53,4.23,1.74),entry(-3.44,0,0),entry(3.44,0,0)]},
    frame:[entry(-5.77,4.23,1.74),entry(5.77,4.23,1.74),entry(-3.87,0,0),entry(3.87,0,0)],
    start:start(...museumEntry.world(.051,10.1),.33,-18.86,3.8,56,9.2),
  },{slug:'doors',label:'玻璃门',
    text:'从正面可以看见门顶横梁与上方斜窗之间的进深。左边两扇是出口，右边两扇是入口，红色的防撞条横贯四扇门。',
    eye:p(2,4.73,-14.4),target:p(.33,5.05,-18.864),fov:57,maxRange:9,
    frame:[entry(-1.97,0,0),entry(1.97,0,0),entry(-2.02,3.14,0),entry(2.02,3.14,0)],
    start:start(...museumEntry.world(0,5.72),.33,-18.86,2.4,49,4.46),
  },{slug:'wing',label:'三角窗',
    text:'门厅右侧的玻璃墙从转角一直延伸到铝板墙脚。抬头看，窄长的玻璃沿斜边逐格变矮，最后一块落在铺地上。',
    eye:p(25.66,4.69,7.26),target:p(4,5.7,-20.9),fov:19,lookout:true,
    frame:[p(4.05,3.04,-20.2478),p(6.38,7.35,-19.2485),p(8.4,3.467,-32.8)],
    start:start(15.39,-7.54,6.03,-22.4,2.6,44,9),
  },{slug:'steps',label:'石阶',
    text:'从鉴湖走来，两段浅色坡道斜穿石阶，在中间的平台转弯。左侧的黑色栏杆跟着平台错开，右侧的草坡上立着刻石。',
    eye:step(15.8,13.43,34.4),target:step(12.84,1.68,7.833),fov:42,lookout:true,
    portrait:{eye:step(12.61,18.326,29.461),target:step(12.65,1.576,7.769),
      frame:[step(5.93,3.04,0),step(20.64,3.04,0),step(7.81,.115,16.02),step(17.42,.115,16.02)]},
    frame:[step(-6.89,3.04,0),step(30.41,3.04,0),step(-4.44,.115,16.02),step(21.33,.115,16.02)],
    start:start(30.31,20.72,16.4,9.5,1.8,57,18),
  },{slug:'south',label:'西南角',
    text:'西南侧的墙脚先贴着铺地延伸，再向上折起。留意斜墙上的深色凹口，它的上沿和两侧都没有顺着竖直方向切齐。',
    eye:p(29.1,4.73,-78.66),target:p(15.15,4.75,-72.2),fov:32,lookout:true,
    frame:[p(19.3,3.07,-70.32),p(16.76,5.82,-72.82),p(9.31,3.11,-72.65),p(6.54,5.64,-75.19)],
    start:start(29.1,-78.66,15.15,-72.2,.8,42,10),
  },
]
