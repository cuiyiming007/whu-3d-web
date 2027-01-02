import { schoolName } from './campusLettering.ts'
import type { Model } from './mesh.ts'

// Folded line of the school's mark. The two outer planes join at the
// lower centre, with the curve crossing in front of the middle plane.
export function emblem(m:Model,x:number,y:number,z:number,w:number,ink:string){
  m.label(x,y,z,w,.714*w,'城市设计学院',ink,'transparent',undefined,c=>{
    c.scale(c.canvas.width/110,c.canvas.height/79)
    c.lineWidth=2.019
    c.lineCap='round'
    c.lineJoin='round'
    c.strokeStyle=ink
    c.stroke(new Path2D('M2 65 V16 L25 3 V52 L2 65 L49 77 L72 64 V16 L49 29 V77 M25 52 L84 77 L107 64 V37 Q107 14 80 9 L61 3 L38 16 V65 L61 52 V3 M38 16 Q83 26 84 53 V77 M38 65 L49 68 M61 52 L107 64 M49 68 L72 55'))
  })
}

export function schoolWall(m:Model,x:number){
  emblem(m,x,14.151,10.971,1.444,'#534839')
  m.at(x,8.908,10.929,0,()=>schoolName(m,true,1.325,0x494338))
  m.label(x,8.908,10.975,.89,4.347,'城\n市\n设\n计\n学\n院','#383831','transparent')
}

export function screenSign(m:Model,x:number,y:number,z:number){
  m.at(x,y,z,Math.PI,()=>{
    emblem(m,-5.615,.281,.012,1.422,'#edeade')
    m.at(-2.635,.326,.013,0,()=>schoolName(m,false,.876,0xe8e5d6))
    m.label(2.897,.323,.077,6.983,1.073,'城市设计学院','#f1ece0','transparent')
    m.label(.006,-.478,.077,12.664,.471,'SCHOOL OF URBAN DESIGN, WUHAN UNIVERSITY','#f1ecdc','transparent')
  })
}
