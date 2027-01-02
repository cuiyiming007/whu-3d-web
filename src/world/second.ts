import { spray } from './planting.ts'
import { random, shade, type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { classroomSigns } from './classroomPlates.ts'
import { condenser, drain } from './campusFittings.ts'
import { eaves, secondRoof } from './secondRoof.ts'
import { secondDoor, secondPlan } from './sites.ts'

const lime=0xefece4, stone=0xbdb7a8, iron=0x484f4f, pale=0xbdbdb2
const {wing,wingHalf,center,wingEnd,front}=secondPlan
const middle=wing-wingHalf

/** Standard high casements below a string of smaller four-light windows.
 * The small heads have two clipped corners, and the hood between windows
 * is recessed between narrow shafts. */
function bay(m:Model,x:number,entry=false,short=false){
  if(!entry){
    m.wall(x,2.026,.014,1.719,2.993,0x3d3f3e)
    m.wall(x,2.096,.044,1.636,2.827,x<0?0x384144:0x485961,Skin.glass,1,2,.854)
    m.detail(()=>{
      m.box(x,1.953,.077,1.763,.085,.205,0xc3beb0)
      for(const h of [3.203,3.536,4.551])m.wall(x,h,.059,1.68,.063,iron)
      for(const s of sides)m.wall(x+s*.542,2.062,.064,.055,2.971,iron)
      if(x>=0){
        line(6,2.271,h=>m.wall(x,3.381+h,.091,1.653,.018,iron))
        for(const s of sides)m.wall(x+s*.673,2.074,.095,.023,2.762,iron)
      }else line(15,1.572,u=>m.wall(x+u,2.041,.084,.021,2.97,0x393934))
    })
  }
  const w=short?1.411:2.196
  m.wall(x,6.884,.018,w,1.244,0x796f61)
  m.wall(x,6.918,.036,w-.1,1.114,entry?0x3e4c54:0x536461,Skin.glass,entry?2:4,1)
  m.detail(()=>{
    for(const h of [7.215,7.418,7.638,7.868])m.wall(x,h,.056,w-.108,.035,iron)
    if(entry){
      line(15,w-.079,u=>m.wall(x+u,6.924,.081,.019,1.152,iron))
      for(const s of sides)m.wall(x+s*.034,6.916,.067,.044,1.139,pale)
    }else line(short?3:5,w-.117,u=>m.wall(x+u,6.921,.061,.058,1.141,iron))
    for(const s of sides){
      const a=x+s*w*.51,b=a-s*.352
      m.tri([a,7.927,.107],[Math.max(a,b),8.145,.107],[Math.min(a,b),8.145,.107],lime,Skin.render)
      m.beam([a,7.922,.047],[b,8.088,.047],.044,0x766d5e,4)
      m.box(a,6.883,.034,.079,1.221,.158,lime,Skin.render)
    }
  })
}

function bays(m:Model,n:number,w:number,entry:'gate'|'side'|'none'='none'){
  const d=n===9?3.297:n===3?2.959:w/n
  line(n,d*(n-1),(x,i)=>{
    bay(m,x,entry!=='none'&&Math.abs(x)<.001,n===3&&i!==1)
    if(i>0)m.detail(()=>{
      const u=x-d/2
      m.wall(u,6.894,.021,.314,1.234,0xd4cdc1,Skin.render)
      m.box(u,7.672,.079,.119,.373,.165,stone)
      m.box(u,7.809,.135,.133,.134,.23,0xe4dbc6)
      for(const s of sides)m.box(u+s*.302,7.952,.049,.149,.154,.197,lime)
    })
  })
  if(entry==='gate'){
    for(const s of sides)m.box(s*(w+3.412)/4,1.805,.045,(w-3.332)/2,.107,.17,0xd6cdbd)
  }else m.box(0,1.805,.045,w+.045,.107,.17,0xd6cdbd)
  m.box(0,6.633,.018,w+.032,.243,.167,lime,Skin.render)
  for(const s of sides){
    for(let i=1;i<n/2-.5;i+=2)drain(m,d*(i+.5)*s,8.256,0x3c5947)
  }
}

function whiteBlock(m:Model,w:number,d:number,entrance=false) {
  const head=secondDoor.y+3.512
  // On the central block the opening also cuts the dado, base and
  // horizontal moulding. Keep the opposite face of the hall intact.
  function course(y:number,h:number,width:number,depth:number,c:number,ao=1){
    if(!entrance){
      m.box(0,y,0,width,h,depth,c,Skin.render,ao,true)
      return
    }
    const clear=2.038
    const span=(width-clear)/2
    for(const s of sides)m.box(s*(span+clear)/2,y,0,span,h,depth,c,Skin.render,ao,true)
    m.box(0,y,-2,clear,h,depth-4,c,Skin.render,ao,true)
    if(y+h>head)m.box(0,head,depth/2-2,clear,y+h-head,4,c,Skin.render,ao)
  }
  course(-1.2,9.398,w,d,lime,.919)
  course(-.94,2.754,w+.154,d+.157,0xd0c7b8,.792)
  course(.839,.081,w+.191,d+.19,0xa39988)
  m.box(0,8.143,0,w+.67,.209,d+.658,lime)
  m.box(0,8.345,0,w+1.22,.173,d+1.23,0xb7b2a5)
}

// Thirteen openings between the vertical bars. Each half of a diamond
// consists of *two* bowed strips, touching at the adjacent bars. The top
// is one continuous scalloped band. The two lower bands meet at every
// second bar. Only the upper section remains fixed when the doors open.
function ironwork(m:Model,open:boolean) {
  const c=open?0xd1cdc1:0x65635b
  m.box(0,2.406,.286,2.041,.066,.083,c)
  m.detail(()=>{
    const pitch=1.939/13
    line(14,pitch*13,(x,i)=>{
      const end=i===0||i===13
      m.box(x,open?2.469:.1,.316,end?.031:.023,open?.967:3.336,.032,c)
    })
    for(const h of open?[3.411]:[.167,1.377,3.411])m.box(0,h,.304,2.027,.038,.045,c)
    function strip(i:number,lo:number,hi:number) {
      const x=pitch*(i-6.5),dy=i%2?lo-hi:hi-lo
      for(const s of sides){
        const point=(k:number):[number,number,number]=>{
          const t=k/4,bow=s*.144*t*(1-t)*4
          return [x+t*pitch-dy*bow,(i%2?hi:lo)+t*dy+pitch*bow,.332]
        }
        for(let j=1;j<=4;j++)m.beam(point(j-1),point(j),.0067,c,4)
      }
    }
    for(let i=0;i<13;i++){
      strip(i,3.112,3.237)
      strip(i,2.764,2.909)
      strip(i,2.764,2.628)
      if(!open){
        strip(i,1.683,1.827)
        strip(i,1.683,1.548)
        strip(i,.413,.548)
      }
    }
    for(const s of sides){
      if(open)line(8,.218,(x,i)=>{
        const depth=i%2?.401:.357
        m.box(x+s*.879,.091,.345,.016,2.301,2*(depth-.345),c)
        if(i<7)m.quad([x+s*.879,.091,depth],[x+s*.879+.218/7,.091,.758-depth],
          [x+s*.879+.218/7,2.392,.758-depth],[x+s*.879,2.392,depth],i%2?0x837f74:0xbfb9ab)
      })
      m.box(s*(open?.777:.041),.958,.409,.038,.418,.064,pale)
    }
  })
}

function gate(m:Model){
  for(const s of sides){
    m.box(1.471*s,.031,.056,.921,4.359,.157,0xafa89e,Skin.render,.861)
    m.box(1.426*s,.063,.151,.834,4.232,.259,0xd0c9c1,Skin.render,.884)
    m.box(.997*s,.09,.046,.051,3.421,.479,0x827974,Skin.render,.744)
  }
  m.box(0,3.475,.056,2.028,.915,.157,0xafa89e,Skin.render,.911)
  m.box(0,3.489,.151,2.021,.806,.259,0xd0c9c1,Skin.render,.921)
  // Above the folding leaves the grille looks through to the same
  // vestibule. The little metal barrier stands back from the threshold.
  m.box(0,.041,.196,2.047,.124,.618,0xbcafa0,Skin.granite)
  m.box(0,-.227,-1.846,2.058,.384,3.836,0x746459,Skin.granite,.541)
  m.wall(0,.125,-3.491,2.058,3.411,0x201e1a)
  m.box(0,3.457,-1.826,2.069,.092,3.821,0x433c33,Skin.render)
  for(const s of sides){
    m.box(.981*s,.138,-1.718,.087,3.341,3.541,0x453934,Skin.render,.535)
    m.box(.949*s,.143,-.421,.151,3.232,.055,0x592e29,Skin.lacquer,.611)
  }
  m.box(-.362,.161,-1.083,.058,.971,.062,0xb8b4ae,Skin.metal)
  m.box(.679,.161,-1.083,.042,.971,.046,0xaba79c,Skin.metal)
  for(const h of [.286,1.107])m.box(.161,h,-1.083,1.042,.039,.047,0x99948b,Skin.metal)
  ironwork(m,true)
  m.detail(()=>{
    line(6,.763,u=>m.box(.158+u,.321,-1.081,.021,.788,.028,0x928e82,Skin.metal))
    m.box(0,.161,.081,1.716,.009,.398,0x65453e)
    // Small patch where the plaster has worn through on the left return.
    const foot:V3=[-1.101,.077,.283]
    const boundary:V3[]=[[-1.831,.079,.283],[-1.832,.284,.283],[-1.709,.322,.283],
      [-1.633,.497,.283],[-1.491,.623,.283],[-1.409,.581,.283],[-1.249,.747,.283],
      [-1.101,.821,.283],[-1.015,.818,.283],[-1.015,.077,.283]]
    for(let i=1;i<boundary.length;i++)m.tri(foot,boundary[i],boundary[i-1],0xbba49e,Skin.render)
    for(let i=2;i<boundary.length-1;i++)m.beam(boundary[i-1],boundary[i],.007,0x9d8b83,4)
    line(11,1.74,x=>m.wall(x,.178,-3.471,.028,3.298,0x3b3932))
    for(const h of [1.43,1.551,2.373,2.521,2.854])m.wall(0,h,-3.451,1.829,.027,0x3f3b38)
    for(const s of sides)m.box(.882*s,.177,-3.412,.092,3.267,.162,0x494641)
    m.box(-1.408,2.209,.367,.528,.354,.009,0x544d45,Skin.metal)
    m.wall(-1.413,2.398,.376,.407,.057,0x3f322d)
    for(const y of [2.264,2.303])m.wall(-1.371,y,.378,.369,.007,0xd8ccbb)
    for(const x of [-1.651,-1.17])for(const y of [2.231,2.531])
      m.beam([x,y,.371],[x,y,.387],.014,0xc8bc8e,6)
  })
  m.box(1.412,.968,.315,.406,2.485,.117,0xf4eee5)
  m.label(1.412,2.207,.388,.363,2.326,Array.from('武汉大学英语自主学习中心').join('\n'),'#343833','#f9f7ed')
  m.box(-1.408,2.207,.317,.576,.385,.083,0x6c5c45,Skin.metal)
  m.wall(-1.41,2.337,.372,.426,.041,0x67362b)
  classroomSigns(m,'二',5.279,.065,.822,.472)
}

function lantern(m:Model){
  const black=0x393937
  m.column(0,0,0,.071,2.722,black,8,.051)
  m.column(0,0,0,.154,.334,black,8,.115)
  m.column(0,2.199,0,.124,.192,black,8,.073)
  for(const [x,z] of [[0,0],[.356,0],[-.356,0],[0,.356],[0,-.356]]){
    const h=x||z?2.579:2.824
    m.beam([0,2.13,0],[x*.827,2.305,z*.827],.024,black,5)
    m.beam([x*.827,2.305,z*.827],[x,h-.126,z],.024,black,5)
    m.column(x,h-.161,z,.063,.103,black,6,.095)
    m.column(x,h-.097,z,.073,.214,0xf9edd0,6,.108)
    m.column(x,h+.116,z,.149,.093,black,6,.029)
    m.column(x,h+.205,z,.028,.09,black,5,.008)
    m.detail(()=>{
      for(const s of sides)m.beam([x+s*.065,h-.095,z+.047],[x+s*.096,h+.117,z+.063],.018,black,4)
    })
  }
}

function apron(m:Model){
  const {top,foot,base,y,width,ramp,count}=secondDoor
  m.box(0,-.673,(front+top)/2,width+.076,y+.673,top-front,0xcfc6b7,Skin.paving)
  m.box(0,y,front+.34,4.041,.083,.676,0xd7cbb8,Skin.granite)
  for(let i=0;i<count;i++){
    const dz=(foot-top)/count
    m.box(-ramp/2,-.84,foot-(i+.5)*dz,width-ramp,.84+base+(y-base)*(i+1)/count,dz,0xc8c3b6,Skin.granite,.738)
  }
  const r=width/2,l=r-ramp
  m.quad([l,base,foot],[r,base,foot],[r,y,top],[l,y,top],0xe2d8c5,Skin.paving,ramp,foot-top)
  m.box((l+r)/2,-.709,(foot+top)/2,r-l,.709+base-.002,foot-top,stone,Skin.granite)
  for(const x of [l,r])m.tri([x,y,top],[x,base,foot],[x,base-.006,top],stone,Skin.granite)
  for(const s of sides){
    const head=secondDoor.bedEnd,h=y-.042
    for(const [a,b,v] of [[r,middle,front],[middle,wing+wingHalf,center+wingEnd]]){
      m.box(s*(a+b)/2,-1,(v+head)/2,b-a,h+1,head-v,stone,Skin.granite,.785)
      m.slab(s*(a+b)/2,h+.008,(v+head)/2,b-a-.146,head-v-.173,0x657c45,Skin.lawn)
    }
    m.box(s*13.005,h-.079,head,22.51,.105,.221,0xd2caba,Skin.granite)
    m.box(s*1.77,h-.094,(head+front)/2,.148,.158,head-front,0xe2d7bf)
    m.box(s*2.344,h,9.646,1.099,.582,7.933,0x344d25,Skin.foliage)
    m.box(s*13.043,h,head-.602,20.719,.591,.916,0x475c31,Skin.foliage)
    for(let i=0;i<10;i++)m.ellipsoid(s*2.344,h+.603,6.106+.789*i,.649,.181,.626,i%3?0x425b2c:0x3d532d,7,3,true,Skin.foliage)
    for(let i=0;i<20;i++)m.ellipsoid(s*(3.287+1.022*i),h+.648,head-.613,.762,.224,.553,i%3?0x496232:0x567038,7,3,true,Skin.foliage)
    m.detail(()=>{
      const rand=random(s+3436)
      // Dark leaves cover the inside of the hedge and the ends of
      // the two return beds. Leave the central walk free of branches.
      for(let j=0;j<456;j++){
        const row=j<247
        const x=s*(row?1.765+rand()*.317:3.105+rand()*11)
        const z=row?5.973+7.538*rand():head-.33*rand()-.066
        const y=h+.122+rand()*.643
        spray(m,[x,y,z],.186,.181,shade(0x395326,.67+rand()*.974),rand)
      }
      // The dark, close-clipped hedge has a broken line of new leaves.
      for(let i=0;i<48;i++){
        const x=s*(1.816+(i%2)*.329),z=6.231+i*.144,a=.075+.026*Math.sin(i*4.932)
        m.ellipsoid(x,h+.676+.069*Math.sin(i*1.546),z,.171,a*.872,.21,i%3?0x3a4d2a:0x51602e,6,4,false,Skin.foliage)
      }
    })
    m.at(s*2.592,h,head-.788,0,()=>lantern(m))
  }
}

export function second(m:Model) {
  m.at(0,0,center,0,()=>{
    const d=front-center
    whiteBlock(m,2*middle,d*2,true)
    for(const s of sides)m.at(0,0,d*s,s<0?Math.PI:0,()=>{
      bays(m,9,middle*2,s>0?'gate':'none')
      if(s>0){
        m.at(0,secondDoor.y,0,0,()=>gate(m))
        condenser(m,-2.976,1.268,1,true,true)
        condenser(m,-2.286,5.431,1,false,true)
        for(const u of [2.954,4.177])condenser(m,u,1.211,2,true,true)
        m.detail(()=>{
          for(const [a,b,y] of [[-1.968,-2.227,5.429],[2.447,2.167,5.48]])
            m.beam([a,2.537,.127],[b,y,.124],.018,0x7f7b6a,6)
          m.box(-2.244,5.459,.053,.023,.828,.051,0x9b9186)
        })
      }
    })
    for(const s of sides)m.at(wing*s,0,0,0,()=>{
      whiteBlock(m,2*wingHalf,2*wingEnd)
      for(const t of sides)m.at(0,0,wingEnd*t,t<0?Math.PI:0,()=>{
        const sideDoor=s>0&&t>0
        bays(m,3,2*wingHalf,sideDoor?'side':'none')
        if(sideDoor){
          m.wall(0,.476,.107,1.921,4.509,0x382f29)
          m.at(0,1.393,-.161,0,()=>ironwork(m,false))
          line(13,1.827,u=>m.wall(u,.484,.147,.031,1.161,iron))
          m.box(0,.462,.129,.087,4.422,.163,pale)
          m.at(-1.257,0,.235,-Math.PI/2,()=>condenser(m,-.25,1.18,2,true))
        }
        for(const a of sides)drain(m,a*1.728,8.241,0x435645)
      })
      m.at(s*wingHalf,0,0,s*Math.PI/2,()=>bays(m,6,wingEnd*2))
      m.at(-s*wingHalf,0,0,-s*Math.PI/2,()=>{
        for(const t of sides)m.at(t*(wingEnd+d)/2,0,0,0,()=>bays(m,1,wingEnd-d))
      })
    })
    m.at(0,eaves,0,0,()=>secondRoof(m))
  })
  apron(m)
}
