import { extrudeStrokes } from './campusLettering.ts'
import { sides } from './details.ts'
import { Model } from './mesh.ts'
import { type V3 } from './math.ts'
import { universitySeal } from './universitySeal.ts'

// Read looking at the Law School. English runs across the upper arc. Two
// studs separate it from the seven characters facing out on the lower arc.
function schoolOfLaw(c:CanvasRenderingContext2D){
  c.save()
  c.scale(c.canvas.width/400,c.canvas.height/400)
  c.translate(200,200)
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#6c5434'
  for(const [text,angle,r,size] of [['WUHAN UNIVERSITY SCHOOL OF LAW',.0998,-168,18.6],
                                    ['武汉大学法学院',-.414,168,33]] as const){
    c.font='bold '+size+'px "Noto Serif CJK SC",serif'
    for(const [i,char] of [...text].entries()){
      c.save()
      c.rotate((i-(text.length-1)/2)*angle)
      c.fillText(char,0,r)
      c.restore()
    }
  }
  c.strokeStyle='#a98a54'
  c.lineWidth=3
  for(const r of [196,149,144]){
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.stroke()
  }
  c.restore()
}

// Coordinates from the close frontal view, on the same diameter as the
// ring above. The pierced outline, balance and pagoda project from it.
function shield(m:Model){
  const gold=0xe6c480,edge=0x96703c
  const at=(u:number,v:number,d=0):V3=>[u*.00321,-v*.00321,.142+d]
  const line=(a:number,b:number,c:number,d:number,r=.009,h=.027)=>{
    m.beam(at(a,b,h),at(c,d,h),r,gold,6)
  }
  const metal=(outer:number[],hole?:number[])=>{
    extrudeStrokes(m,[hole?[outer,hole]:[outer]],.025,gold,at)
  }
  metal([-81,-31,-56,-48,57,-48,81,-31,80,26,76,48,66,67,50,82,0,123,-50,82,-66,67,-76,48,-80,26],
    [-69,-27,-51,-37,51,-37,69,-27,69,28,64,46,53,67,0,109,-53,67,-64,46,-69,28])
  metal([-84,-42,-85,-66,-60,-58,60,-58,85,-66,84,-42,59,-54,-60,-54])
  metal([-91,-84,-79,-77,-65,-80,-49,-87,-24,-89,-22,-101,-7,-101,-6,-130,6,-130,7,-101,
    23,-101,25,-89,46,-87,68,-79,81,-77,92,-84,88,-71,74,-67,59,-71,-58,-71,-74,-67,-87,-72])
  for(const s of sides){
    line(51*s,-94,51*s,-84,.008)
    line(37*s,-99,37*s,-87,.008)
    line(0,-22,43*s,-15,.009)
    for(const k of sides)line(s*41,-12,s*41+k*15,23,.005)
    m.ellipsoid(...at(s*41,23,.026),.058,.014,.022,gold,10,5)
    m.ellipsoid(...at(s*171,10,.006),.023,.023,.016,edge,8,5)
  }
  m.ellipsoid(...at(0,-22,.031),.022,.021,.015,gold,10,5)
  line(0,-19,0,41,.011)
  line(-21,43,21,43,.013)
  m.label(0,-.216,.179,.185,.063,'1908','#5d472b','transparent')
}

export function roundel(m:Model,law:boolean){
  m.ellipsoid(0,0,.043,.666,.666,.081,0xc3a472,32,8)
  const gold=0xc6aa77
  // Flat field and a thin raised lip so the curved lettering reads
  // at a grazing angle from the plaza.
  const p=(i:number,d:number):V3=>[.651*Math.cos(i*Math.PI/20),.651*Math.sin(i*Math.PI/20),d]
  for(let i=0;i<40;i++){
    m.tri([0,0,.126],p(i,.126),p(i+1,.126),0xfffcf0)
    m.quad(p(i,.055),p(i+1,.055),p(i+1,.126),p(i,.126),gold)
  }
  if(law)shield(m)
  m.label(0,0,.134,1.292,1.292,law?'武汉大学法学院':'武汉大学校徽','#a88348','transparent',undefined,
    law?schoolOfLaw:c=>universitySeal(c,'#af843e','#ab7f3f','#fffcf4'))
}
