import { universityPrint } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'

// Daytime cloth behind the red tabs. Reuse the campus lettering and seal.
// The faint blue silhouette on the lower half is a simplified pen drawing.
export function meiBackdrop(c:CanvasRenderingContext2D){
  const w=c.canvas.width,h=c.canvas.height
  c.save()
  c.translate(.273*w,.081*h)
  c.scale(.143,.143*w/h)
  universitySeal(c,'#2e505a','#2e4252','#e3e0d6')
  c.restore()
  c.scale(w/1000,h/400)
  c.save()
  c.translate(438,132)
  c.fillStyle='#8f3331'
  universityPrint(c,262)
  c.restore()
  c.fillStyle='#354049'
  c.font='bold 24px "Times New Roman",serif'
  c.textAlign='left'
  c.fillText('WUHAN UNIVERSITY',438,205,264)

  const shade=c.createLinearGradient(0,0,0,400)
  shade.addColorStop(0,'#748bae0a')
  shade.addColorStop(.61,'#5f8cc727')
  shade.addColorStop(1,'#5b739843')
  c.fillStyle=shade
  c.fillRect(0,0,1000,400)
  for(const path of [
    'M12 0Q82 340 380 400H279Q58 330 12 0Z',
    'M0 60Q78 332 342 400H198Q42 332 0 60Z',
    'M165 400Q359 328 553 347L811 331Q967 312 1000 281V400Z'
  ])c.fill(new Path2D(path))

  c.fillStyle='#283f50'
  c.font='bold 28px "KaiTi","STKaiti","Noto Serif CJK SC",serif'
  for(const [x,y,w] of [[215,170,'自强'],[174,145,'弘毅'],[128,201,'求是'],[152,253,'拓新']] as const)
    for(let i=0;i<2;i++)c.fillText(w[i],x,y+31*i)

  c.translate(609,222)
  const roof=(x:number,y:number,w:number,r:number)=>{
    c.fillStyle='rgba(52,84,119,.31)'
    c.fill(new Path2D('M'+(x-w)+' '+y+' q'+w*.64+' 4 '+w+' '+(-r)+' q'+w*.36+' '+(r+4)+' '+w+' '+r+' l-6 6 h'+(12-2*w)+'Z'))
    c.fillStyle='rgba(64,98,134,.21)'
    c.fillRect(x-w+8,y+6,2*w-16,4)
  }
  roof(0,21,35,16)
  roof(0,43,47,9)
  roof(0,70,58,7)
  for(const s of [-1,1]){
    roof(s*147,107,148,20)
    roof(s*267,129,97,13)
    roof(s*109,142,158,16)
    for(let i=1;i<=13;i++)c.fillRect(s*(i*19)-4,116,7,17)
  }
  roof(0,103,102,14)
  for(let i=-3;i<=3;i++){
    c.fillRect(10*i-2,53,5,14)
    c.fillRect(17*i-4,113,8,26)
    c.fillRect(24*i-5,153,10,21)
  }
}
