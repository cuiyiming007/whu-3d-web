import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { engineeringPost } from './engineeringBalcony.ts'
import { cement, limestone } from './heritage.ts'
import { moulding, panel } from './stoneRelief.ts'

const warm=0xbfb2a2,lit=0xcfc3af,patina=0x9e8e80

// Nine posts on the road side of the central span. Each pair retains a
// solid low board with a recessed, clipped frame. The upturned capitals
// and stems between the board and top beam are open to the other side.
function bay(m:Model,w:number,dy:number){
  const slope=dy/w,y=(x:number)=>x*slope
  const strip=(l:number,r:number,base:number,h:number,d:number,col:number)=>{
    const p=(x:number,a:number,z:number):V3=>[x,y(x)+base+a,z]
    for(const k of sides){
      const a=k>0?l:r,b=k>0?r:l
      m.quad(p(a,0,k*d),p(b,0,k*d),p(b,h,k*d),p(a,h,k*d),col,Skin.weathered,w,h,.839)
    }
    m.quad(p(l,h,d),p(r,h,d),p(r,h,-d),p(l,h,-d),col,Skin.granite,w,2*d)
    m.quad(p(l,0,-d),p(r,0,-d),p(r,0,d),p(l,0,d),patina,Skin.granite,w,2*d)
  }
  strip(0,w,-.059,.465,.102,warm)
  strip(0,w,.762,.125,.083,lit)
  m.detail(()=>{
    strip(.094,w-.094,.383,.046,.119,lit)
    for(const s of sides){
      const place=([u,v,z]:V3):V3=>{
        const x=w*.5+s*u
        return [x,y(x)+v,s*z]
      }
      const h=w/2-.198
      if(h>.051){
        panel(m,[[-h,.024],[h,.024],[h,.348],[-h,.348]],.101,.105,patina,cement,place)
        panel(m,[[-h,.076],[.039-h,.076],[.039-h,.028],[h-.038,.028],[h-.038,.076],[h,.076],
          [h,.293],[h-.042,.293],[h-.042,.338],[.042-h,.338],[.042-h,.293],[-h,.293]],
          .104,.114,0xb6a99a,warm,place)
      }
    }
    if(w<.714)return
    const offsets=w>1.469?[.124,w*.5,w-.124]:[w*.5]
    for(const x of offsets){
      if(x===w*.5){
        m.column(x,y(x)+.423,0,.106,.061,limestone,8,.075)
        m.column(x,y(x)+.482,0,.074,.079,warm,8,.114)
        m.column(x,y(x)+.556,0,.118,.182,warm,8,.064)
      }
      for(const k of sides){
        if(k<0&&x<.14||k>0&&x>w-.14)continue
        for(const s of sides){
          const place=([u,v,z]:V3):V3=>[x+s*u,y(x+s*u)+v,s*z]
          const pts:V2[]=[[.031,.555],[.045,.646],[.075,.742],[.026,.772],[.18,.778],
            [.225,.732],[.218,.661],[.157,.608],[.103,.628],[.091,.675]]
          panel(m,pts.map(([u,v])=>[k*s*u,v]),-.002,.048,warm,patina,place)
          const curl:V2[]=[[.015,.569],[.042,.688],[.125,.753],[.188,.75],[.214,.705],
            [.197,.651],[.148,.625],[.104,.656],[.123,.694],[.148,.681]]
          moulding(m,curl.map(([u,v])=>[k*s*u,v]),.048,.028,.022,lit,patina,place)
        }
      }
    }
  })
}

export function fieldRailing(m:Model){
  const placed:V3[]=[]
  return (a:V2,b:V2,base:number,top=base,n=1,carved=true)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)/n,dy=(top-base)/n
    const yaw=Math.atan2(-dz,dx)
    for(let i=0;i<=n;i++){
      const x=a[0]+dx*i/n,y=base+i*dy,z=a[1]+dz*i/n
      m.at(x,y,z,yaw,()=>{
        if(placed.every(([u,v,t])=>Math.hypot(u-x,v-y,t-z)>.218)){
          engineeringPost(m,carved)
          placed.push([x,y,z])
        }
        if(i<n)bay(m,w,dy)
      })
    }
  }
}
