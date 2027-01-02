import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { ADMIN, type Relief } from './terrain.ts'
import { eastBeds, flowerBoxes, verge } from './engineeringPlan.ts'

// Three timber tubs in front of the lower entrance. The middle tub
// stands above its neighbours, with a clear path on each side.
export function innerPlanters(m:Model){
  const {pitch,z,depth,base}=flowerBoxes
  for(const i of [-1,0,1]){
    const x=pitch*i,h=i?.432:.758,w=pitch-.013,t=base+h
    m.box(x,base,z,w,h,depth,0x795643,Skin.render)
    m.box(x,t-.037,z,w+.023,.046,depth+.023,0x996c51)
    m.slab(x,t+.014,z,w-.086,depth-.092,0x4a392a)
    m.ellipsoid(x,t+.121,z,w*.521,i?.36:.482,depth*.528,i?0x546632:0x415f37,10,6,false,Skin.foliage)
    m.detail(()=>{
      for(const s of sides){
        line(8,w-.126,u=>m.box(x+u,base,z+s*depth/2,.126,h-.009,.024,
          u<0?0x936149:0x93644c,Skin.render))
        line(6,depth-.138,v=>m.box(x+s*w/2,base,z+v,.021,h-.013,.13,0x765039,Skin.render))
        m.ellipsoid(x+s*.328,t+.128,z-.054,.259,.282,.261,0x588041,8,5,false,Skin.foliage)
      }
      line(7,w-.154,(u,j)=>{
        const y=t+.081+.081*Math.abs(Math.sin(j*3.84+i))
        m.ellipsoid(x+u,y,z+depth*.457,.089,.118,.079,j%2?0x77813d:0x516037,6,4)
        m.ellipsoid(x+u,y+.074,z+depth*.481,.052,.044,.046,(j+i)%3?0xf0c84f:0xc75939,6,3)
      })
    })
  }
}

function clipped(m:Model,x:number,z:number,w:number,h:number,col:number){
  // These crowns start just above the low raised bed. The wall and
  // branches behind show through below them, especially in profile.
  const r=random(Math.floor(x*73+4637))
  m.column(x,.199,z,.096,2.478,0x645137,7,.066)
  m.ellipsoid(x,h*.512+.262,z,w*.47,h*.514,.877,shade(col,.84),11,8,false,Skin.foliage)
  m.detail(()=>{
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const a=TAU*(i+.367*j)/8,b=(r()-.5)*.155,k=j===2?.723:.927
      const u=x+Math.cos(a)*w*.363*k,v=z+Math.sin(a)*.642*k
      const y=.483+h*(.196+.245*j+.36*b)
      m.ellipsoid(u,y,v,w*(.208+.243*b),h*(.221+b*.491),.453+.439*b,
        shade(col,.758+.106*j+.16*r()),7,4,false,Skin.foliage)
    }
  })
}

function kerbBoxes(m:Model,s:number){
  for(const [u,w] of [[10.2,2.736],[13.327,.641],[15.267,.483]]){
    const x=u*s,z=27.948
    m.box(x,.093,z,w,.297,.447,0x705845,Skin.render)
    const n=w>1?4:1
    line(n,w-.712,(a,j)=>{
      const h=.167+.086*Math.sin(j*4.571+u)
      m.ellipsoid(x+a,.45,z,Math.min(.517,w*.581),h+.09,.312,0x66783c,7,4,false,Skin.foliage)
      m.detail(()=>line(4,.429,(t,i)=>{
        m.ellipsoid(x+a+t,.537+h*.471,z+.123,.083,.077,.086,(j+i)%3?0xd1aa43:0x95a046,6,4)
      }))
    })
  }
}

// Spring planting on Xuefu Road. The denser run stops at the east
// balcony. There is a lower purple hedge and a long bench to the west.
export function streetGarden(m:Model){
  innerPlanters(m)
  for(const s of sides){
    const {from,to,z}=verge,x=s*(from+to)/2,w=to-from
    m.box(x,.071,z,w,.195,1.016,0xb5ae9b,Skin.granite)
    m.box(x,.229,z,w-.174,.318,.796,0x626438,Skin.foliage)
    for(const [a,k,h,c] of [[17.796,3.187,5.432,0x586e39],[21.47,3.981,5.593,0x4c6731],
        [25.191,3.779,5.886,0x526735],[40.334,3.119,5.611,0x566b36]]){
      clipped(m,a*s,z,k,h+.141*s,c)
    }
    if(s<0){
      clipped(m,-29.327,z,3.87,5.718,0x4a632f)
      clipped(m,-33.03,z,3.456,5.39,0x536733)
    }else{
      clipped(m,28.794,z,2.161,4.651,0x586b37)
    }
    kerbBoxes(m,s)
    m.detail(()=>{
      const span=s<0?5.428:10.784,center=s<0?-36.509:34.139
      line(s<0?11:21,span,(t,i)=>{
        const h=.331+.061*Math.cos(11.4*i)
        m.ellipsoid(center+t,.707,z,.437,h,.458,i%3?0x724245:0x633738,8,5,false,Skin.foliage)
      })
      const length=s<0?4.246:10.432,u=s<0?-36.237:34.487
      // The long slabs are carried by individual short posts.
      m.box(u,.441,z+.789,length,.119,.393,0xc0baa6,Skin.granite)
      line(s<0?4:7,length-.486,a=>{
        m.box(u+a,.089,z+.776,.157,.356,.304,0xafa794,Skin.granite)
      })
    })
  }
}

// The east flight looks out between two planted squares. The one by
// Xuefu Road has dark corner patches, a ring of yellow-green topiary,
// a maroon centre and a single rounded shrub in the middle. Drape each
// short piece across the slope instead of levelling the whole garden.
export function engineeringBeds(m:Model,relief:Relief){
  const rand=random(6812)
  m.at(ADMIN.x,0,ADMIN.z,ADMIN.yaw,()=>{
    const height=(x:number,z:number)=>relief.meshHeight(...ADMIN.world(x,z))
    const point=(x:number,z:number,h:number):V3=>[x,height(x,z)+h,z]
    for(const [k,b] of eastBeds.entries()){
      const {x,z,w,d}=b
      const nx=8,nz=10
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        const l=x+w*(i/nx-.5),r=l+w/nx,f=z+d*(j/nz-.5),a=f+d/nz
        m.quad(point(l,a,.147),point(r,a,.147),point(r,f,.147),point(l,f,.147),0x595237,Skin.lawn)
        for(const [u,v,t,q] of [[l,f,l,a],[r,a,r,f],[r,f,l,f],[l,a,r,a]]){
          if(u===t?(u===l?i>0:i+1<nx):(v===f?j>0:j+1<nz))continue
          m.beam(point(u,v,.118),point(t,q,.118),.135,0xb7aa96,4)
        }
      }
      const shrub=(u:number,v:number,r:number,h:number,t:number,c:number)=>{
        const a=x+u,q=z+v
        m.ellipsoid(a,height(a,q)+.105+h*.324,q,r,h*.747,t,shade(c,.94+.144*rand()),8,5,false,Skin.foliage)
      }
      const dark=0x593342,bright=0x98a541
      for(const s of sides)for(const t of sides){
        for(let j=0;j<6;j++){
          shrub(s*(w*.5-.91),t*(1.237+j*(d*.5-2.361)/5),.938,.537,1.244,dark)
          if(j<4)shrub(s*(1.644+j*.93),t*(d*.5-.937),1.074,.49,.94,dark)
        }
      }
      if(!k){
        for(let j=0;j<36;j++){
          const a=j*TAU/36,r=4.07+.386*Math.cos(a*4)
          shrub(r*Math.cos(a),r*Math.sin(a)*1.213,1.073,.679,1.216,bright)
        }
        for(let j=0;j<20;j++){
          const a=j*TAU/20
          shrub(2.229*Math.cos(a),2.176*Math.sin(a),1.063,.598,1.174,dark)
        }
        shrub(0,0,1.763,1.684,1.592,0x506c32)
      }else{
        for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)
          shrub(i*2.116,j*3.63,2.27,j?1.334:2.168,2.34,(i+j)%2?0x647936:0x7a8434)
      }
    }
  })
}
