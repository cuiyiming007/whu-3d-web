import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { TAU, type V3 } from './math.ts'

// Curled modern lions on the porticoes of the humanities building and
// Luojia Mountain Villa. The latter stand on low, white capstones.
export function stoneLion(m:Model,s:number,k=1,stone=0xb6a78d,dark=0x8d7f6c,ash=0xc5beac,low=false){
  const top=low?.258:.819,offset=top-.819
  const p=(x:number,y:number,z:number):V3=>[x*k,(offset+y)*k,z*k]
  function form(x:number,y:number,z:number,a:number,b:number,c:number,paint=stone,n=8,rows=5){
    m.ellipsoid(...p(x,y,z),a*k,b*k,c*k,paint,n,rows,false,Skin.carving)
  }
  if(low){
    m.box(0,0,0,1.725*k,.227*k,1.849*k,ash,Skin.granite)
    m.box(0,.22*k,0,1.068*k,.099*k,1.151*k,stone,Skin.carving)
  }else{
    m.box(0,0,0,.908*k,.819*k,.989*k,stone,Skin.ashlar)
    m.box(0,.759*k,0,1.016*k,.136*k,1.084*k,ash)
  }
  form(0,1.381,-.089,.349,.574,.396,stone,9,6)
  form(0,1.619,.065,.376,.326,.346)
  form(0,2.067,.063,.438,.401,.408,stone,10,7)
  form(0,1.958,.386,.271,.116,.156,dark)
  form(0,1.872,.408,.246,.074,.132)
  form(0,2.057,.381,.29,.114,.181,stone,9)
  for(const a of sides){
    const x=.253*a,h=a===-s?.209:0
    form(x,1.11,-.168,.195,.281,.324)
    form(x,.953,.337,.146,.115,.162)
    m.beam(p(x,.972+h,.358),p(x,1.643,.177),.101*k,stone,8,.158*k,Skin.carving)
    form(x,1.29+h*.443,.312,.123,.227,.124)
    form(x,2.312,.12,.126,.11,.159,stone,7,4)
    m.detail(()=>{
      form(x*.574,2.178,.435,.071,.061,.04,dark)
      form(x*.526,2.186,.449,.049,.042,.035,ash)
      form(x*.447,2.06,.498,.106,.093,.081)
      m.beam(p(x*.315,2.219,.486),p(x*.91,2.247,.402),.046*k,ash,5)
      form(x*.711,1.999,.508,.032,.061,.036,ash,6,4)
      form(x,.967+h,.406,.14,.093,.091)
      for(let i=-1;i<=1;i++)form(x+i*.082,.938+h,.468,.05,.068,.061,ash,6,4)
    })
  }
  form(-.253*s,.989,.416,.154,.161,.155)
  m.detail(()=>{
    form(0,2.124,.528,.103,.071,.043,dark)
    form(0,1.691,.403,.093,.076,.052,ash)
    for(let i=0;i<15;i++){
      const t=-.82+i*(Math.PI+1.64)/14,x=Math.cos(t),y=Math.sin(t)
      form(.381*x,2.03+.381*y,.249,.098,.091,.122,stone,7,4)
      form(.381*x,2.03+.381*y,.348,.054,.059,.041,ash,6,4)
    }
    for(let i=0;i<12;i++){
      const t=TAU*i/12
      form(.411*Math.cos(t),2.064+.34*Math.sin(t),-.006,.107,.112,.154,stone,6,4)
    }
  })
}
