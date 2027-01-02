import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

const iron=0x49463f,catchLight=0xa19783,steel=0x76746c
const sill=8.857,head=10.301,rail=head-.195

// An open sash has its own pane, with a return on the back, a handle
// on the free stile and a stay between the frame and the opening light.
function swing(m:Model,hinge:number,side:number,w:number,h:number,angle:number){
  const x=-side*w*.5,y=sill+.048
  m.at(hinge,y,.129,angle*side,()=>{
    m.wall(x,0,0,w,h,0x78868a,Skin.glass,1,1,.874)
    m.at(2*x,0,-.006,Math.PI,()=>m.wall(x,0,0,w,h,0x6d797f,Skin.glass))
    for(const u of [0,2*x])m.box(u,0,0,.031,h,.048,iron)
    for(const v of [0,h-.032])m.box(x,v,0,w,.032,.049,iron)
    m.box(2*x+side*.026,.374,.037,.053,.019,.046,steel)
    m.box(2*x+side*.04,.369,.057,.018,.122,.026,iron)
  })
  m.beam([hinge-side*w*.779,y+.033,.123],
    [hinge-side*w*.739*Math.cos(angle),y+.036,.129+w*.739*Math.sin(angle)],.012,iron,5)
}

// In the long arcade three broad leaves are separated by paired
// stiles. The brick end bays have narrower leaves and wide margins.
export function lawCasement(m:Model,x:number,w:number,brick:boolean,open:boolean) {
  const h=head-sill,pitch=(w-(brick?.031:.073))/3
  const light=pitch-(brick?.287:.144),gap=(pitch-light)/2
  m.wall(x,sill,.046,w,h,0x302d2b)
  m.wall(x,rail,.061,w-.065,head-rail-.028,0x708086,Skin.glass,3,1,.74)
  line(3,2*pitch,(offset,j)=>{
    const u=x+offset,ajar=open&&j!==1
    m.wall(u,sill+.035,.064,light,rail-sill-.049,ajar?0x414345:0x7b888d,
      ajar?Skin.render:Skin.glass,1,1,.775)
    for(const s of sides)m.wall(u+s*(light+gap)/2,sill+.041,.066,gap-.005,rail-sill-.054,
      0x788589,Skin.glass,1,1,.817)
    m.detail(()=>{
      for(const s of sides){
        const a=u+s*light*.5
        m.box(a,sill,.095,.035,h,.04,iron)
        m.wall(a+.013,sill+.013,.117,.008,h-.028,catchLight)
      }
      if(ajar)swing(m,u+Math.sign(offset)*light*.5,Math.sign(offset),light-.029,rail-sill-.069,j===0?1.232:1.089)
    })
  })
  m.detail(()=>{
    if(brick)line(4,pitch*3,u=>m.wall(x+u,sill,.11,.022,h,steel))
    for(const y of [sill+.035,rail,head-.048]){
      m.box(x,y-.018,.095,w,.036,.052,iron)
      m.wall(x,y+.009,.123,w,.009,catchLight)
    }
  })
}

// Behind the north return the arcade stops at the annex. Two separate
// windows with a rendered pier replace each three-light group.
export function lawReturnLights(m:Model,side:number) {
  const x=side*7.637,w=1.023,gap=.267,pitch=w+gap,bay=2*w+gap
  const finish=0xe0bf82,left=side<0?-8.938:6.317,right=side<0?-5.39:8.939
  const jamb=(a:number,b:number)=>m.box((a+b)/2,sill,.062,b-a,head-sill,.244,finish,Skin.render)
  jamb(left,x-bay*.5)
  jamb(x-gap*.5,x+gap*.5)
  jamb(x+bay*.5,right)
  for(const s of sides){
    const u=x+s*pitch/2
    m.wall(u,sill,.042,w,head-sill,0x2c2c2c)
    m.wall(u+s*w*.227,sill+.038,.053,w*.471,head-sill-.094,0x6d7b80,Skin.glass)
    m.detail(()=>{
      for(const y of [sill+.034,head-.054])m.wall(u,y,.095,w,.041,iron)
      for(const d of [-1,0,1])m.box(u+d*(w-.031)*.5,sill,.079,.032,head-sill,.044,iron)
      swing(m,u-s*(w-.042)/2,-s,w*.467,head-sill-.104,1.286)
    })
  }
}
