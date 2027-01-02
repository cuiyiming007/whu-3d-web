import { Model,Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { sides,line } from './details.ts'
import { labs } from './songyuanRows.ts'
import { hallLeft as l,hallRight as r,hallRear as rear,hallFront as front,bay,shop } from './songyuanLabsPlan.ts'

const warm=0xe1ded4,light=0xefede5,edge=0xbbbbb2
const frame=0x757774,glass=0x3b4d58,sheet=0x565f67,dust=0x9e9787
const roof=23.654

function shell(m:Model,a:number,b:number,n:number,s:number,h:number,c=dust){
  const x=(a+b)/2,z=(n+s)/2,w=b-a,d=s-n
  m.platform(x,11.17,z,w,h-11.17,d,warm,Skin.render,c,Skin.membrane,.851)
  m.box(x,11.11,z,w+.102,5.292,d+.108,0x959387,Skin.washed)
  m.box(x,h-.583,z,w+.239,.517,d+.236,warm,Skin.panel)
  m.box(x,h-.153,z,w+.392,.131,d+.389,edge,Skin.washed)
}

function lightRow(m:Model,n:number,d:number,w:number,levels=2,b=17.359,p=3.014){
  line(n,d,(x,i)=>{
    for(let j=0;j<levels;j++){
      const y=b+j*p,h=Math.min(2.629,p-.787)
      m.wall(x,y,.039,w,h,glass,Skin.glass,2,1)
      m.detail(()=>{
        m.box(x,y-.069,.116,w+.087,.083,.178,edge)
        m.wall(x,y+h*.715,.074,w,.074,frame)
        m.wall(x,y,.083,.068,h,frame)
        if(j===0||i%4===0)line(10,w-.107,u=>m.wall(x+u,y,.095,.028,h,0x9e9e96))
        if(i%3===1&&j===0){
          m.box(x,y+h+.065,.249,1.024,.652,.473,edge,Skin.panel)
          m.wall(x,y+h+.116,.498,.948,.582,0x888b85,Skin.compressor)
        }
      })
    }
  })
}

function vault(m:Model){
  // Section through the barrel light. The curb sits above the roof,
  // leaving the semicircular ends clear of the membrane.
  const rad=11.028,arc=.789,x0=9.413,half=rad*Math.sin(arc),n=14
  const pt=(i:number,x:number):V3=>{
    const a=arc*(2*i/n-1)
    return [x,.466+rad*(Math.cos(a)-Math.cos(arc)),rad*Math.sin(a)]
  }
  m.box(0,-.069,0,2*x0,.565,2*half,0x625f55,Skin.louver)
  for(let i=0;i<n;i++){
    m.quad(pt(i,x0),pt(i,-x0),pt(i+1,-x0),pt(i+1,x0),0xb3aa9d,Skin.skylight,18.823,1.263)
    for(const s of sides){
      const x=s*x0
      m.tri([x,.453,0],pt(i,x),pt(i+1,x),0x9e9f97,Skin.glassBlock)
      m.beam(pt(i,x),pt(i+1,x),.072,edge,5)
    }
    m.detail(()=>{
      if(i%2===0)m.beam(pt(i,-x0),pt(i,x0),.043,frame,4)
      line(17,2*x0-.069,x=>m.beam(pt(i,x),pt(i+1,x),.043,frame,4))
    })
  }
  for(const s of sides){
    m.box(s*x0,.401,0,.154,.158,2*half+.211,edge)
    m.detail(()=>line(10,2*half-1.243,z=>{
      const h=Math.sqrt(rad*rad-z*z)-rad*Math.cos(arc)
      m.box(s*x0,.463,z,.112,h,.087,light)
    }))
  }
}

function monitors(m:Model){
  // Six vertical window groups under the lower roof. The adjoining
  // range has a glazed gable and a second, higher ridge to the east.
  const a=73.582,b=92.026,c=107.916,d=4.057
  for(const [j,k,h,delta] of [[a,b,28.691,.758],[b,c,29.507,1.756]]){
    const x=(j+k)/2,z=(d+front)/2,u=(k-j)/2,v=(front-d)/2
    m.box(x,roof-.107,z,2*u,h-roof+.169,2*v,warm,Skin.render)
    for(const s of sides){
      m.at(x,roof,z,s>0?0:Math.PI,()=>{
        const count=j===a?6:5
        const y=h-roof
        line(count,2*u*(count-1)/count,x=>m.wall(x,.259,v+.042,2*u/count-.284,y-1.164,glass,Skin.glass,2,3))
        line(count+1,2*u,x=>m.box(x,0,v+.154,.293,y,.38,light,Skin.render))
        m.tri([-u,y,v],[u,y,v],[0,y+delta,v],0xb3bcc2,Skin.skylight)
        for(const sign of sides)m.beam([0,y+delta,v+.091],[sign*u,y,v+.091],.119,edge,4)
        m.quad([u+.458,y,v+.571],[u+.458,y,-v-.571],[0,y+delta,-v-.571],[0,y+delta,v+.571],
          sheet,Skin.standingSeam,2*v+1.14,u)
      })
    }
  }
  m.at(85.193,roof,-6.685,0,()=>{
    m.box(0,0,0,6.527,1.571,6.385,warm,Skin.render)
    m.slab(0,1.599,0,7.139,7.022,sheet,Skin.membrane)
    for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
      m.wall(0,.186,3.303,5.954,1.198,0x778187,Skin.louver)
      m.box(0,0,3.339,.203,1.552,.15,edge)
    })
  })
}

export function mechanicalLab(m:Model){
  m.at(labs.x,0,labs.z,labs.yaw,()=>{
    shell(m,l,r,rear,front,roof)
    shell(m,bay,r,-17.296,rear,roof+.133)
    m.at(l,0,(front+rear)/2,-Math.PI/2,()=>lightRow(m,8,27.112,1.376))
    m.at((l+bay)/2,0,rear,Math.PI,()=>lightRow(m,20,bay-l-3.299,1.548))
    m.at((l+r)/2,0,front,0,()=>lightRow(m,19,r-l-3.761,1.711))
    m.at((bay+r)/2,0,-17.296,Math.PI,()=>lightRow(m,3,8.172,1.544))
    m.at(62.61,roof,1.258,0,()=>vault(m))
    monitors(m)
    const mid=(r+shop)/2
    shell(m,r,shop,-9.358,30.722,27.446,0x706d67)
    m.at(shop,0,10.682,Math.PI/2,()=>lightRow(m,11,36.441,1.696,3,17.498,3.27))
    m.at(r,0,24.51,-Math.PI/2,()=>lightRow(m,3,7.54,1.921,3,17.377,3.27))
    m.at(mid,0,-9.358,Math.PI,()=>lightRow(m,4,10.893,1.676,3,17.552,3.262))
    m.at(mid,0,30.722,0,()=>{
      lightRow(m,4,10.63,1.647,2,20.422,3.282)
      for(const s of sides)m.wall(s*5.314,17.104,.077,1.711,2.182,glass,Skin.glass,2,1)
      m.wall(0,15.637,.091,5.664,3.557,glass,Skin.glass,6,1)
      m.box(0,15.169,.18,5.829,.502,.419,edge,Skin.granite)
      m.box(0,18.011,.134,5.714,.125,.144,frame)
      for(const s of sides)m.box(s*.15,16.428,.178,.056,.78,.079,edge)
      m.box(0,19.297,.728,6.118,.266,1.807,edge,Skin.washed)
    })
    m.box(mid,27.477,6.72,11.234,.417,29.59,0xb7ad9a,Skin.sheet)
  })
}
