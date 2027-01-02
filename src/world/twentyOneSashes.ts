import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'

const red=0x61252b
/** The curtains are tucked into the bottom pairs and move with the
 * sash. The steel bars stay in the reveal, visible in the narrow gap. */
export function lowSash21(m:Model,w:number,h:number,angle:number,curtain=true){
  const a=w/2-.048,base=.032,height=h-.064
  m.wall(0,0,-.292,w,h,0x292021)
  m.detail(()=>{
    line(10,h-.244,y=>m.box(0,h/2+y,-.214,w-.031,.016,.017,0x827c6f))
    for(const s of sides)m.box(s*(w/2-.023),0,-.224,.063,h,.066,red)
  })
  for(const s of sides){
    m.at(s*a,base,-.17,s===-1?-angle:0,()=>{
      const x=-s*a/2
      const glass=curtain?0xccc4ae:0x526164
      m.box(x,0,0,a,height,.058,red)
      if(!curtain)m.wall(x,.059,.033,a-.117,height-.117,glass,Skin.glass,1,3)
      else {
        m.wall(x,.052,.031,a-.112,height-.103,glass,Skin.render)
        m.detail(()=>{
          line(12,a-.142,(u,i)=>{
            const tone=i%3===1?.836:i%3===2?1.062:.984
            m.wall(x+u,.057,.033,(a-.142)/11+.0004,height-.111,shade(glass,tone),Skin.render)
          })
        })
      }
      m.detail(()=>{
        for(const y of [height/3,height*2/3])m.box(x,y-.012,.036,a-.091,.023,.026,0x4b2021)
        for(const t of sides)m.box(x+t*(a-.102)/2,.048,.029,.016,height-.094,.033,0x421c1b)
        if(s>0||!angle)return
        const lock=a-.035
        m.box(lock,height*.418,.045,.026,.105,.022,0x997859)
        m.box(lock-.034,height*.451,.065,.092,.014,.024,0xbba286)
        m.box(lock,height*.459,-.055,.025,.036,.065,0x35271c)
      })
    })
  }
}

/** Fading, flaked paint and the original white outlines on the arch.
 * All chips are placed on their corresponding panel plane. */
export function wear21(m:Model,d:number){
  const seed=random(212404)
  m.detail(()=>{
    const scuff=(x:number,y:number,z:number,w:number,h:number,c:number)=>{
      const edge=(i:number,r:number):V3=>{
        const a=i*Math.PI/6
        return [x+w*r*Math.cos(a)+w*.543*Math.sin(a),y+h*r*Math.sin(a),z]
      }
      const p=Array.from({length:12},(_,i)=>edge(i,.626+.443*seed()))
      for(let j=0;j<p.length;j++)m.tri([x,y,z+.0001],p[j],p[(j+1)%p.length],shade(c,.9+.215*seed()))
    }
    scuff(.08,.454,.009-d,.039,.076,0x502323)
    scuff(-.184,.375,.012-d,.028,.061,0x7f4736)
    for(let i=0;i<111;i++){
      const x=seed()*.991-.495,b=.004+.008*seed()
      scuff(x,.084+.511*seed(),.013-d,b*.647,b*1.092,seed()<.471?0x562e2e:0x8e5142)
    }
    for(const [x,b,t] of [[-.18,1.542,1.863],[-.039,1.572,1.861],[.186,1.409,1.782],[.378,1.416,1.713]])
      m.wall(x,b,.014-d,.009,t-b,0xb19473)
    for(const [x,y,w] of [[-.746,1.122,.153],[-.76,1.966,.141],[.742,2.009,.083],[.096,2.783,.31]])
      line(13,w,u=>scuff(x+u,y+seed()*.019,.009,.008,.018,0xcccbc2))
    for(let i=0;i<31;i++)scuff(-.753+seed()*.074,1.114+.793*seed(),.009,.009,.016,0xd4d2ca)
  })
}
