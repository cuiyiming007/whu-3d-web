import { letter, schoolName } from './campusLettering.ts'
import { shade } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { goldLetters } from './songyuanLettering.ts'
import { outside, strip } from './workshopPlan.ts'

// The free-standing letters face the avenue. Their uprights, serifs and
// returns are visible from the arcade, including the backs of the letters.
const characters=[
  [
    [[14,12,42,12,49,5,58,14,55,17,14,17]],
    [[4,31,61,31,59,3,73,6,70,11,71,31,84,31,91,24,100,33,97,36,71,36,74,56,79,72,86,82,93,86,98,69,
      99,91,96,100,87,98,77,90,68,73,63,58,61,36,5,36]],
    [[75,7,87,10,94,15,94,21,89,24,83,14]],
    [[1,85,15,82,15,49,27,52,24,57,24,80,35,78,35,39,48,42,45,46,45,55,50,55,54,50,61,58,59,60,
      45,60,45,76,64,72,39,84,9,96]]
  ],
  [
    [[3,32,44,32,45,3,59,6,56,10,55,32,80,32,88,23,99,34,96,38,
      57,38,61,51,69,64,81,76,100,86,90,96,78,88,68,78,60,65,54,49,
      49,63,42,75,32,84,20,91,0,98,18,86,31,72,39,58,43,38,4,38]]
  ],
  [
    [[9,17,74,17,82,9,93,19,90,23,56,23,56,84,80,84,89,74,100,86,97,90,
      1,90,0,84,44,84,44,23,10,23]]
  ],
  [
    [[22,1,36,5,33,9,55,23,57,32,51,34,42,22,30,13,23,24,10,37,0,43,10,28,18,13]],
    [[10,38,22,42,40,42,45,37,54,45,51,49,48,65,44,70,35,72,33,67,26,63,37,63,40,61,41,47,
      21,47,21,82,24,84,41,84,45,82,49,72,52,82,56,87,53,91,46,94,19,94,12,91,10,85]],
    [[62,17,75,20,72,24,72,67,62,70]],
    [[85,4,99,8,96,13,96,87,93,94,81,99,77,93,65,87,82,88,85,85]]
  ]
]

const white=0xfffce6
export const name='大学生工程训练与创新实践中心'

export function workshopName(m:Model){
  m.at(4.41,7.519,.018,0,()=>schoolName(m,false,.486,0xeac273))
  goldLetters(m,4.412,6.396,.048,.499,.509,name)
  m.at(outside,0,-.943,Math.PI/2,()=>{
    m.label(0,7.041,.044,.365,5.196,name,'#f2f0dc','transparent',undefined,c=>{
      const {width:w,height:h}=c.canvas
      c.font='bold '+Math.round(w*.912)+'px sans-serif'
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillStyle='#faf9f1'
      c.shadowColor='#503020'
      c.shadowOffsetX=.054*w
      c.shadowOffsetY=.054*w
      for(let i=0;i<name.length;i++)c.fillText(name[i],w/2,h*(i+.5)/name.length,w*.962)
    })
  })
  m.ellipsoid(.823,4.505,.028,.286,.206,.052,0x175644,14,6)
  m.label(.823,4.501,.093,.495,.182,'工创 A 栋','#fff2b8','transparent')
}

export function workshopPlanter(m:Model){
  const [l,r,n,s]=strip,z=(n+s)/2
  for(const [a,b,h,c] of [[l,r,.287,0x93a655],[l,-5.723,.555,0x668044],[-5.723,5.752,.532,0x73463e]]){
    m.box((a+b)/2,-.292,z,b-a,h+.292,s-n,0xb2704e,Skin.brick)
    m.box((a+b)/2,h,z,b-a,.039,s-n,0xbf8060,Skin.smallSlip)
    m.box((a+b)/2,h+.034,z,b-a-.179,.097,s-n-.206,c,Skin.lawn)
    if(h<.3)continue
    const count=Math.floor((b-a)*2.293)
    for(let j=0;j<count;j++){
      const u=a+.39+(b-a-.78)*j/(count-1)
      m.ellipsoid(u,h+.146,z,.546,.29+.051*Math.cos(8*j),.71,shade(c,.956+.094*Math.sin(1.75*j)),7,4,false,Skin.foliage)
      m.detail(()=>{
        for(let k=0;k<4;k++){
          const v=k*1.739+j*4.236,t=Math.sin(v*3)
          m.ellipsoid(u+.205*Math.cos(v),h+.418+t*.038,z+Math.sin(v)*.423,
            .229,.133,.297,shade(c,1.234+.267*Math.cos(4*v)),5,3,false,Skin.foliage)
        }
      })
    }
  }
  for(let i=0;i<4;i++){
    const x=2.634+(i-1.5)*1.181
    m.box(x,.531,z-.097,.085,1.087,.091,0x3a302b,Skin.metal)
    m.at(x,1.684,z-.086,0,()=>{
      letter(m,characters[i],0,0,100,100,.01007,.192,white,.00854,0xe3dcca)
    })
  }
  for(let i=0;i<5;i++){
    const x=2.664+1.378*(i-2)
    m.column(x,.586,s-.149,.027,.518,0xb4afa0,6)
    m.box(x,1.089,s-.143,.187,.152,.127,0x51493e,Skin.metal)
    m.box(x,1.147,s-.21,.148,.085,.061,0xfff2cd)
  }
}
