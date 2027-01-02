import { Model } from './mesh.ts'
import { line } from './details.ts'
import { letter, universityArc, universityCharacter } from './campusLettering.ts'
import { capitalsLine } from './raisedType.ts'

/** Folded, square cut strokes of the west sign. Even 科 has an angular
 * stem and very short, horizontal cross strokes on this particular sign. */
const college:Record<string,number[][][]>={
  化:[
    [[13,2,29,2,23,25,23,98,8,98,8,36,1,36,1,22,7,22]],
    [[34,2,49,2,49,45,70,45,74,43,80,3,96,3,89,46,86,54,81,58,76,59,49,59,49,82,52,84,96,84,96,97,42,97,37,95,34,90]],
  ],
  学:[
    [[2,9,9,9,7,1,26,1,29,9,39,9,36,1,55,1,59,9,71,9,74,1,92,1,90,9,97,9,97,28,82,28,82,22,17,22,17,28,2,28]],
    [[4,31,94,31,94,41,75,55,99,55,99,69,73,69,73,90,70,96,64,99,10,99,10,85,55,85,56,83,56,69,2,69,2,55,56,55,56,51,68,44,4,44]],
  ],
  与:[
    [[8,2,23,2,23,8,98,8,98,21,22,21,21,40,98,40,97,89,94,96,89,99,65,99,65,85,80,85,82,82,82,53,4,53]],
    [[4,62,76,62,76,75,4,75]],
  ],
  分:[
    [[17,2,34,2,26,32,23,37,18,39,2,39,2,25,10,25]],
    [[43,2,90,2,93,25,100,25,100,39,85,39,81,36,77,16,43,16]],
    [[2,42,94,42,94,91,90,97,85,99,44,99,44,85,76,85,78,83,78,55,40,55,32,92,28,97,23,99,3,99,3,85,15,85,17,83,23,55,2,55]],
  ],
  子:[
    [[4,3,96,3,96,18,77,42,77,54,99,54,99,68,77,68,77,92,75,96,69,99,12,99,12,85,58,85,61,82,61,68,1,68,1,54,61,54,61,45,37,45,37,32,64,32,74,17,4,17]],
  ],
  科:[
    [[1,7,32,7,34,3,49,3,49,16,34,19,34,24,49,24,49,37,34,37,34,99,20,99,20,37,1,37,1,24,20,24,20,20,1,20]],
    [[5,41,18,41,17,92,14,97,2,97,4,86]],
    [[51,8,65,8,67,23,74,23,74,37,61,37,56,35,54,31]],
    [[52,41,66,41,68,54,74,54,74,68,60,68,56,66,54,61]],
    [[37,41,49,41,50,77,76,73,76,2,91,2,91,70,99,70,99,83,91,84,91,99,76,99,76,87,51,90,51,97,41,97,38,94]],
  ],
  院:[
    [[1,4,39,4,39,42,36,48,40,53,40,88,39,93,35,96,18,96,18,99,2,99],
      [17,17,24,17,24,42,17,42],[18,54,25,54,25,82,18,82]],
    [[42,8,62,8,63,4,79,4,80,8,99,8,99,28,85,28,85,22,57,22,57,28,42,28]],
    [[44,31,96,31,96,43,44,43]],
    [[42,46,99,46,99,59,90,59,90,84,92,86,100,86,100,98,80,98,76,95,75,91,75,59,69,59,67,91,65,96,61,98,42,98,42,86,52,86,55,59,42,59]],
  ],
}

function seal(c:CanvasRenderingContext2D){
  const r=c.canvas.width/2
  c.translate(r,r)
  c.scale(r/200,r/200)
  c.fillStyle='#fcfcf3'
  c.beginPath()
  c.arc(0,0,199,0,Math.PI*2)
  c.fill()
  c.fillStyle='#0a8d97'
  c.beginPath()
  c.arc(0,0,190,0,Math.PI*2)
  c.arc(0,0,133,0,Math.PI*2,true)
  c.fill()
  c.fillStyle='#fffff9'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 36px "KaiTi","STKaiti",serif'
  for(const [i,ch] of Array.from('化学与分子科学学院').entries()){
    c.save()
    c.rotate((i-4)*.372)
    c.fillText(ch,0,-161)
    c.restore()
  }
  universityArc(c)
  const ink='#123e87'
  c.fillStyle=ink
  c.fill(new Path2D('M-3 -102H3V-76H20Q15 -57 37 -65L35 -58Q35 -50 52 -57L44 -44Q0 -53 -44 -44L-52 -57Q-35 -50 -35 -58L-37 -65Q-15 -57 -20 -76H-3Z'))
  for(const s of [-1,1]){
    c.save()
    c.scale(s,1)
    c.fill(new Path2D('M0 -34H53Q64 -33 72 -51Q83 -29 106 -46Q103 -30 91 -24H0ZM0 -21H91V22H98L104 31H53V18H-1Z'))
    c.fillStyle='#fffdf1'
    for(const x of [59,71,83])c.fillRect(x-3,-14,6,4)
    for(const x of [18,38,58])c.fillRect(x,-31,2,6)
    c.fill(new Path2D('M0 -14H16L22 -8V16H9V-4H-1ZM29 16V-8Q38 -22 44 -9V16Z'))
    c.restore()
  }
  for(let j=-3;j<=3;j++)c.fillRect(j*13-4,-43,8,4)
  for(let i=0;i<=3;i++)c.fillRect(-46-1.4*i,21+i*3,92+i*2.8,1.6)
  c.fillRect(-104,34,208,4)
  c.fillRect(-101,40,202,2)
  c.save()
  c.translate(3,75)
  c.transform(1,0,-.141,1,0,0)
  for(const x of [-69,-36])c.fill(new Path2D(`M${x+33} -16h-17c-22 0 -22 34 0 34h17l-6 -8h-11c-10 0 -10 -18 0 -18h11z`))
  c.fill(new Path2D('M-2 18V1Q-2 -16 14 -16H43V18H33V-7H15Q8 -7 8 3V18Z M45 17V9H58Q64 9 56 4L49 0Q38 -10 54 -16H71V-8H58Q53 -7 59 -4L67 2Q78 15 60 17Z'))
  c.fillStyle='#078693'
  c.fillRect(17,-3,10,21)
  c.restore()
}

/** Porcelain badge and individual letters fixed to a thin steel gantry
 * outside the railing. The bottoms of the two rows sit on separate rails. */
export function chemistrySign(m:Model){
  const blue=0x4c8ae9,back=0x223e6a
  m.at(3.556,19.076,.768,0,()=>{
    for(const y of [-.916,-.293,.043,.411])
      m.box(9.392,y,0,21.075,.051,.067,y<-.2?0x635f59:0xb1ada4)
    line(7,19.336,x=>{
      m.box(x+9.391,-1.242,-.063,.074,2.063,.058,0x71716b)
      m.box(x+9.391,-1.283,-.263,.18,.179,.531,0x75716b)
    })
    m.ellipsoid(0,0,.162,1.264,1.264,.122,0xf2f0df,32,7)
    m.label(0,0,.301,2.523,2.523,'CCMS','#186192','transparent',undefined,seal)
    for(const [i,[x,y]] of [[2.464,.197],[4.213,.1],[5.669,.064],[7.167,.093]].entries())
      m.at(x,y,.056,0,()=>universityCharacter(m,i,1.542,blue,back))
    m.at(0,0,.045,0,()=>{
      for(const [i,ch] of Array.from('化学与分子科学学院').entries())
        letter(m,college[ch],8.491+i*1.439,.053,100,100,.01119,.113,blue,.01181,back)
    })
    m.at(11.176,0,.038,0,()=>capitalsLine(m,
      'COLLEGE OF CHEMISTRY AND MOLECULAR SCIENCES WUHAN UNIVERSITY',-.898,18.974,.323,6,blue))
  })
}
