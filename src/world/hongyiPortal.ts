import { Model, Skin, normal } from './mesh.ts'
import type { V3 } from './math.ts'
import { officeName } from './hongyiSign.ts'
import { line, sides } from './details.ts'
import { canopyColumn, columnZ, officeDoor, officePitch, hoodTop as bottom,
  hoodBottom as underside, curtainTop as roof, officeBay as bay, curtainHalf, curtainFace,
  curtainZ as lo, hoodWidth as hood } from './hongyiPlan.ts'

const metal=0xb6afa1,glass=0x51769b,stone=0xccc0ae
const grey=0x3a4248,blue=0x234265,white=0xe7ddcd
const w=curtainHalf*2
const {glass:door,rise,width,apron,run}=officeDoor,level=.087+rise

// The thin metal rail is physical, so keep the UVs clear of the dark
// frame normally painted around each unit pane by the glass shader.
function pane(m:Model,w:number,y:number,h:number,offset:number,i:number,j:number){
  const a:V3=[-w/2,y,offset],b:V3=[w/2,y,offset],c:V3=[w/2,y+h,0],d:V3=[-w/2,y+h,0]
  const tint=offset?0x243646:j===18?0xbfcad4:j<4?0x365271:glass
  const n=normal(a,b,d),k=m.index()
  m.vertex(a,n,tint,Skin.glass,i+.085,j+.085)
  m.vertex(b,n,tint,Skin.glass,i+.915,j+.085)
  m.vertex(c,n,tint,Skin.glass,i+.915,j+.915)
  m.vertex(d,n,tint,Skin.glass,i+.085,j+.915)
  m.face(k,k+1,k+2)
  m.face(k,k+2,k+3)
}

// Nine panes across the stair tower. The tall lower light and two
// short awnings repeat up the face. A narrower row caps the roof.
function curtain(m:Model){
  const z=curtainFace
  m.box(0,bottom-.076,lo-1.227,w-.037,roof-bottom+.155,2.142,0x263747)
  const d=lo-door+.331
  m.box(0,roof+.021,lo-d/2,w+.08,.167,d+.122,0xc9cbc8)
  m.wall(0,20.909,lo-d,w,roof-20.886,0x2c444f,Skin.curtain,9,4,.808)
  const rows=Array.from({length:15},(_,i)=>officePitch*(i%3?.25:.5))
  rows[0]+=.778
  // Above the last group of two short awnings the rhythm changes.
  rows.push(1.092,1.027,1.083,roof-bottom-5*officePitch-.778-3.202)
  for(let i=0;i<9;i++){
    const a=w*(i/9-.5),b=a+w/9
    const yaw=Math.atan2(z(a)-z(b),b-a),span=Math.hypot(w/9,z(a)-z(b))
    m.at((a+b)/2,bottom,(z(a)+z(b))/2,yaw,()=>{
      let base=0
      for(const [j,d] of rows.entries()){
        const open=(j===8&&(i===3||i===5))||(j===11&&i===1)||(j===2&&i===5)
        const h=d,offset=open?.208:0
        const a=-span/2,b=span/2,top=base+h
        pane(m,span,base,h,offset,i,j)
        m.wall(0,base,.023,span,.047,grey)
        if(j===2||j===8||j===11)m.wall(0,base+.034,.028,span,.023,0x282e31)
        if(offset){
          const l:V3=[a,base,.004],r:V3=[b,base,.004]
          m.quad(l,r,[b,base,offset],[a,base,offset],0x1f252a)
          for(const u of [a,b])m.tri([u,base,0],[u,base,offset],[u,top,0],grey)
          m.box(0,base,offset+.015,span-.04,.046,.039,0x72828d)
          m.wall(0,base-.054,.017,span,.081,0x15262e)
        }
        base=top
      }
      for(const s of sides)m.box(s*span/2,0,.017,.038,roof-bottom,.094,0x495962)
      m.box(0,roof-bottom,.039,span+.031,.084,.257,0xc4c4bc)
    })
  }
  for(const s of sides){
    m.at(s*w/2,bottom,lo-d/2,s*Math.PI/2,()=>{
      m.wall(0,0,.012,d,roof-bottom,0x314452,Skin.curtain,2,19,.835)
      let h=0
      for(const dy of rows){h+=dy;m.wall(0,h-.023,.041,d,.047,metal)}
      for(const u of [-d/2,0,d/2])m.box(u,0,.039,.062,roof-bottom,.063,metal)
    })
  }
}

function boards(m:Model){
  const plaque=(u:number,words:string,h:number,top=2.817,seal=false)=>{
    const head=seal?.255:0
    m.box(u,top-h,.388,.369,h,.056,0xb0a78f)
    m.box(u,top-h+.021,.418,.339,h-.039,.016,0xf2eee4)
    m.label(u,top-(h+head)/2,.43,.339,h-head-.087,Array.from(words).join('\n'),'#242526','#f2eee4')
    if(seal)m.detail(()=>{
      m.beam([u,top-.166,.434],[u,top-.166,.447],.098,0x85765e,16)
      m.beam([u,top-.166,.447],[u,top-.166,.45],.084,0xebe4cf,16)
      m.wall(u,top-.208,.451,.105,.099,0x9d9079,Skin.screen,2,1)
    })
  }
  plaque(-bay/2,'武汉大学弘毅学堂',1.677,2.812,true)
  plaque(bay/2,'国家多媒体软件工程技术研究中心',1.707)
  plaque(bay*1.5,'武汉大学科技期刊中心',1.982,2.941)
  m.detail(()=>{
    // On the left jamb the four short brass plates are stacked.
    for(let j=0;j<4;j++){
      m.box(-1.5*bay,1.414+j*.326,.399,.457,.288,.057,0xbda173)
      line(2,.077,y=>m.wall(-1.5*bay,1.561+j*.326+y,.436,.282,.027,0x544236))
    }
  })
}

function vestibule(m:Model,front:boolean){
  m.box(0,-.231,-.347,10.011,4.302,.678,0x454846)
  line(4,3*bay,x=>m.box(x,-.093,.122,.498,3.56,.475,0xa39989,Skin.granite))
  line(3,2*bay,x=>{
    const clear=bay-.498
    m.wall(x,level,.018,clear,2.457,x>2?0x526671:0x213840,Skin.glass,x>2?1:2,1,.647)
    m.box(x,2.818,.208,clear,.469,.284,0xb59870)
    if(x>2)return
    // Blue safety bands are confined to the two pairs of doors.
    m.wall(x,1.476,.066,clear,.131,blue)
    m.label(x,1.543,.074,.734,.109,'武汉大学','#dbe2e8','transparent')
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*.012,level,.057,.025,2.437,.078,0x8e8e89)
        m.box(x+s*.085,.967,.136,.034,1.197,.071,0xddd3ba)
        for(const y of [1.023,2.095])m.box(x+s*.085,y,.104,.032,.023,.134,0xc4bca2)
      }
    })
  })
  for(const s of sides){
    m.box(s*5.56,-.354,.038,1.63,4.072,.412,0xcec9bd,Skin.slip)
    m.wall(s*5.177,.891,.263,.699,2.263,glass,Skin.glass,2,6)
    line(6,1.993,y=>m.wall(s*5.177,1.987+y,.31,.714,.034,metal))
  }
  if(front)boards(m)
}

export function officePortal(m:Model,front:boolean){
  curtain(m)
  m.at(0,0,door,0,()=>vestibule(m,front))
  const cap=front?0xdbd5c5:0xd0cabd
  const d=-door+.291,mid=.012-d/2
  m.box(0,underside,mid,hood,bottom-underside,d,cap,Skin.granite)
  for(const y of [underside,bottom-.125])m.box(0,y,mid,hood+.061,.131,d+.053,white)
  m.box(0,underside+.18,.096,hood+.034,.051,.067,white)
  line(21,hood,u=>m.wall(u,underside+.122,.021,.012,bottom-underside-.242,0x86867c))
  m.detail(()=>{
    for(const s of sides)m.at(s*(hood/2+.012),0,mid,Math.PI*s/2,()=>{
      line(10,d,u=>m.wall(u,underside+.122,.012,.019,bottom-underside-.242,0x82847d))
    })
  })
  for(const s of sides){
    m.column(canopyColumn*s,level-.048,columnZ,.392,underside-level+.083,stone,20,.392,Skin.granite)
    for(const h of [.593,1.493,2.409,3.228])m.column(canopyColumn*s,h,columnZ,.394,.014,0x8b7f70,18)
    m.column(canopyColumn*s,underside-.105,columnZ,.403,.111,metal,18)
    m.detail(()=>{
      for(const z of [-1.921,-4.931])m.box(s*2.087,underside-.041,z,.451,.044,.326,0xeae3d2)
    })
  }
  if(front){
    m.at(0,0,.026,0,()=>officeName(m))
    m.detail(()=>{
      line(17,hood-.281,u=>m.box(u,underside+.127,.057,.05,.082,.126,0xa8a190))
    })
  }
  m.box(0,-.311,door+apron*.5-.136,width,level+.311,apron+.283,0xc2b7a7,Skin.granite)
  for(let i=0;i<2;i++){
    const h=level-rise*i/2,z=door+apron+run*(i+.5)/2
    m.box(0,-.28,z,width,h+.28,run*.506,0xbdb3a0,Skin.granite)
    m.box(0,h-.037,z+.171,width,.045,.116,0xdacfc1)
  }
}
