import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V3 } from './math.ts'
import { cement, limestone, weathered } from './heritage.ts'

const stone=0xc4b7a2,aged=0xae9f87,groove=0x695f53

/** The visible corners have a stepped pair of clouds facing the field
 * and a shorter return along the side. Motif positions are measured
 * from the intersection of the two parapet caps. */
function scroll(m:Model,small:boolean,orientation:number){
  const w=small?.586:.857,h=small?.637:.839
  const hand=small?-orientation:orientation
  const outline=[
    [0,1],[.707,.882],[.803,.758],[.881,.589],[.954,.294],
  ]
  m.box(0,-.083,0,w,.104,.368,aged,Skin.render)
  for(let i=0;i<outline.length;i++){
    const [y,k]=outline[i],height=(outline[i+1]?.[0]??1)-y
    const x=(.5*(1-k)-[0,.099,.165,.274,.453][i])*w*hand
    m.box(x,y*h,0,w*k,h*height,.352,stone,Skin.render,.846)
  }
  m.detail(()=>{
    // Shadow in the turn of the scroll and a second, narrower raised
    // fillet. Lay the continuous key across the stepped shoulders.
    const pattern=[
      [.454,.168],[.303,.168],[.303,.105],[-.169,.105],[-.169,.169],[-.342,.169],[-.342,.285],
      [-.426,.285],[-.426,.642],[-.337,.642],[-.337,.765],[-.269,.765],[-.269,.85],[-.192,.85],
      [-.192,.902],[.041,.902],[.041,.847],[.242,.847],[.242,.752],[.329,.752],[.329,.637],
      [.412,.637],[.412,.394],[.363,.394],[.363,.266],[.204,.266],[.204,.212],[-.121,.212],
      [-.121,.295],[-.214,.295],[-.214,.58],[-.132,.58],[-.132,.664],[.156,.664],
      [.156,.562],[.226,.562],[.226,.426],[.112,.426],[.112,.365],[-.011,.365],
    ]
    for(let i=1;i<pattern.length;i++){
      const [x,y]=pattern[i-1],[u,v]=pattern[i],a=hand*(x+u)*w*.5,b=Math.min(y,v)*h
      const l=Math.abs(u-x)*w,k=Math.abs(v-y)*h
      m.wall(a,b-.027,.183,l+.054,k+.054,groove)
      m.wall(a,b-.01,.194,l+.034,k+.029,i%3?limestone:cement)
    }
  })
}

export function scienceScroll(m:Model,s:number,width:number) {
  const x=s*(width/2-1.119)
  m.at(x,9.349,-.697,0,()=>{
    scroll(m,false,-s)
    m.at(-s*.696,0,0,0,()=>scroll(m,true,-s))
  })
  m.box(x+s*.314,9.232,-1.187,.449,.11,.772,cement)
  m.at(x+s*.334,9.324,-1.169,s*Math.PI/2,()=>scroll(m,true,-s))
}

function slots(m:Model,w:number) {
  const n=Math.round(w/.074)
  m.box(0,9.564,-.618,w+.046,.052,.091,0xc8bca9)
  m.box(0,9.339,-.618,w+.053,.028,.082,cement)
  m.detail(()=>{
    line(n+1,w,(x,i)=>{
      const r=i%15?.012:.021
      m.wall(x,9.352,-.592,r*2,.239,limestone)
      for(const s of sides){
        const u=x+s*r,z=s>0?-.592:-.647,d=-1.239-z
        m.quad([u,9.35,z],[u,9.35,d],[u,9.586,d],[u,9.586,z],s<0?aged:weathered)
      }
    })
  })
}

// Quarter-round concrete coping with transverse joints, mitered at the
// projecting ends of the cross. Keep a solid core under the curved skin.
export function coping(m:Model,w:number,ends=false,corner=0) {
  m.box(0,8.407,-.432,w-1.218,.716,.556,0xb6a28c,Skin.render)
  m.box(0,8.353,-.322,w+.084,.125,.897,aged,Skin.render)
  const p=(u:number,i:number,k=0):V3=>{
    const a=i*Math.PI/14,t=.844*(1-Math.cos(a))
    return [u*(w/2-t),8.493+(.789+k)*Math.sin(a),.107-t+k*Math.cos(a)]
  }
  for(let j=0;j<7;j++)m.quad(p(-1,j),p(1,j),p(1,j+1),p(-1,j+1),0xb39e80,Skin.render,w,.173,.879)
  const l=w-1.557
  m.box(0,9.207,-.697,l,.148,.344,limestone,Skin.granite,1,true)
  // End the side run behind the carved return. Before the return
  // there are two paired clouds in place of the vertical bars.
  const gap=corner?.738:0
  m.at(corner*gap/2,0,0,0,()=>slots(m,ends?l-2.45:l-gap))
  m.detail(()=>{
    m.box(0,8.381,.076,w+.085,.025,.174,0x66574b)
    m.box(0,8.47,.079,w+.067,.041,.121,cement)
    const n=Math.round(w/1.219)
    for(let j=1;j<n;j++)for(let k=0;k<7;k++){
      const u=j*2/n-1,d=.023/w
      m.quad(p(u-d,k,.009),p(u+d,k,.009),p(u+d,k+1,.009),p(u-d,k+1,.009),0x796b5d)
    }
  })
}
