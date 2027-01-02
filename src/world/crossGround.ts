import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { line, palm } from './details.ts'
import { type V3, random, shade } from './math.ts'
import { type Cross, path, walkway, run } from './crossPlan.ts'

function sign(m:Model,p:Cross){
  const {board,enclosed}=p
  m.at(board.x,path,board.z,enclosed?.136:-.161,()=>{
    const {label}=readingBoard(m,.878,.452,.768,1.039,.121,.137,0x673c26,0xa23c3d)
    const no=enclosed?'1':'3',names=enclosed?'杨端六、袁昌英伉俪':'查谦、桂质廷等'
    label(.339,.756,.079,'武汉大学早期建筑教授别墅群简介　'+no+'栋','#fff4ec')
    label(.131,.567,.056,names+'曾在此居住','#fcefd8',-.067)
    m.detail(()=>line(5,.196,u=>{
      m.beam([-.391,.884-u*.59,.055+u],[.379,.884-u*.59,.055+u],.004,0xdca38f,4)
    }))
  })
}

/** The separate paths on the west and east are joined by the timber
 * walk along the front. Keep its top at precisely the approach level. */
export function crossGarden(m:Model,p:Cross){
  const {l,side,front,half,east,level,inner,stairs,outer,enclosed}=p
  const lo=l-1.312,hi=half+east+2.331
  const rim=6.657
  m.box((lo+hi)/2,-.629,(rim+side-.03)/2,hi-lo,.629+path,rim-side+.03,0xa49681,Skin.paving)
  const n=7,w=(hi-lo)/n
  for(let i=0;i<n;i++){
    m.box(lo+w*(i+.5)-.107,-.487,(rim+walkway)/2,w-.214,path+.487,walkway-rim,0x947661,Skin.decking)
    m.box(lo+w*(i+1)-.107,-.399,(rim+walkway)/2,.214,path+.399,walkway-rim,0x88755c,Skin.washed)
  }
  const c=enclosed?0xbcb6a8:0x9b9b99
  for(const {l,r,z,d} of stairs)for(let i=0;i<3;i++){
    const y=level-(level-path)*i/3,v=z+(i+.5)*d/3,x=(l+r)*.5
    m.box(x,-.013,v,r-l,.001+y,d/3,0x84796b,Skin.ashlar)
    m.box(x,y-.064,v,r-l+.001,.064,d/3+.011,c,Skin.stone)
  }
  if(!enclosed){
    for(const [a,b] of [[inner-.061,stairs[0].l],[stairs[0].r,outer+.028]]){
      m.box((a+b)/2,-.231,front+run/2,b-a,.231+level,run,c,Skin.stone)
    }
    m.box(half+1.317,path,front-1.024,2.579,.041,3.657,0x735c45,Skin.lawn)
    palm(m,8.682,-.817,5.283,.024)
    for(let i=0;i<5;i++)m.box(-5.372+.484*i,path+.002,side+1.32,.318,.018,.861,0xa19886,Skin.ashlar)
  }
  sign(m,p)
  m.detail(()=>{
    const rng=random(enclosed?528:273)
    const foliage=(x:number,y:number,z:number,w:number,col:number)=>{
      m.ellipsoid(x,y,z,w,.7*w,w*.848,shade(col,.858+rng()*.324),6,4,false,Skin.foliage)
    }
    if(!enclosed){
      for(let i=0;i<23;i++){
        const x=half+.218+2.286*rng(),z=front-.14-2.235*rng()
        foliage(x,.201,z,.177+.179*rng(),0x4b7528)
        m.ellipsoid(x+.017,.361,z,.047,.066,.062,0xbdac74,4,3)
      }
      return
    }
    for(const [x,z,h,col] of [[-3.673,6.171,1.536,0x714d39],[-2.677,6.251,2.034,0x624336],[-.481,6.171,2.477,0x562e31],
      [.443,5.947,1.724,0x703941],[5.859,4.921,2.461,0x5d7134],[5.173,4.286,1.637,0x49632d]]){
      m.column(x,path,z,.041,h*.616,0x483228,5,.022)
      for(let j=0;j<8;j++){
        const a=j*2.439,r=.449+.574*rng(),u=x+Math.cos(a)*r,v=z+Math.sin(a)*.451
        const y=h*(.397+.612*rng())
        const fork:V3=[x+(u-x)*.564,y*.799,(z+v)/2]
        m.beam([x,.25,z],fork,.017,0x53372b,4)
        m.beam(fork,[u,y,v],.012,0x624335,4)
        foliage(u,y,v,.116+rng()*.198,col)
        const w=.111+rng()*.139
        const tip:V3=[u+.21*Math.cos(a),y+.139+(.256*rng()),v+.139*Math.sin(a)]
        m.beam(fork,tip,.009,0x553329,4)
        foliage(...tip,w,col)
        foliage(fork[0],fork[1],fork[2],w*1.07,col)
      }
    }
    for(let j=0;j<26;j++)foliage(-3.812+4.343*rng(),.243,front+.264+rng(),.273+rng()*.311,j%2?0x71434a:0x556b32)
    m.box(-1.684,path,front+.64,5.026,.023,1.191,0x665238,Skin.lawn)
  })
}
