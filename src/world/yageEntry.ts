import { yageBoard } from './yageBoard.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { agStairs } from './heritageSites.ts'

// The municipal plaque carries its own date of completion, different
// from the date in the modern maintenance tender. Keep the inscription.
const account=[
  '优秀历史建筑','HERITAGE ARCHITECTURE','国立武汉大学农学院',
  '　　属混合式民族形式建筑，初建于1937年。建筑主体三层，中部四',
  '层，钢筋混凝土框架结构，平面呈工字型，轴线对称，主从分明。中部',
  '主楼及两翼楼为歇山式大屋顶，中以简洁的平顶三层楼连接。建筑外立',
  '面以麻石饰面，转角处有厚重的转角墙裙。主楼1937年开工，因抗战',
  '爆发停建，1946年复工建成。农学院为国立武汉大学时期“文、法、理、',
  '工、农、医”六大学院之一。',
  '武汉市人民政府','二〇一二年十一月二十三日 公布',
]

function heritagePlate(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/1024,c.canvas.height/688)
  c.textBaseline='middle'
  c.textAlign='center'
  c.strokeStyle='#c5af7e'
  c.lineWidth=4
  c.strokeRect(55,57,914,576)
  for(const x of [24,935])for(const y of [27,603])c.strokeRect(x,y,65,65)
  c.fillStyle='#f7d998'
  account.forEach((line,i)=>{
    const size=[55,29,41,25,25,25,25,25,25,22,21][i]
    const row=[128,194,258,324,360,396,432,468,504,562,601][i]
    c.font='bold '+size+(i===1?'px Arial,sans-serif':'px "KaiTi","STKaiti","Noto Serif CJK SC",serif')
    if(i===1){c.fillText(line,512,row);return}
    const text=[...line],body=i>2&&i<9
    const pitch=[88,0,49,28,28,28,28,28,28,26,23][i]
    const span=Math.min(829,pitch*(text.length-1))
    const left=body?92:512-span/2
    text.forEach((ch,k)=>c.fillText(ch,left+k*span/(text.length-1),row))
  })
}

const pale=0xe4d6bd,plain=0xd9c9ae,stone=0xc4b6a2,shade=0x53453d,frame=0x484847
const door=0x72282b,red=0x572023,iron=0x3b3c3c,glass=0x606870
const pitch=1.273,bar=.332,gate=pitch*2-bar*.5,opening=.953

// The long transoms have a single light over two casements. Some of the
// lower lights open outwards. The short fourth-floor ones lack a transom.
export function sash(m:Model,x:number,y:number,z:number,w:number,h:number,opened=0,
  lower=h<1.513?h-.06:h*.722){
  m.wall(x,y-.014,z+.012,w+.038,h+.035,0x554a40)
  m.wall(x,y,z+.022,w,h,frame)
  m.wall(x,y+.048,z+.038,w-.094,lower-.059,glass,Skin.glass,2,1)
  if(h>1.513)m.wall(x,y+lower+.057,z+.032,w-.094,h-lower-.101,glass,Skin.glass,1,1)
  m.detail(()=>{
    if(z>=0)m.box(x,y-.061,z+.061,w+.118,.054,.171,stone,Skin.granite)
    m.wall(x,y+.053,z+.049,.047,lower-.04,iron)
    if(h>1.513)m.box(x,y+lower,z+.051,w,.065,.047,iron)
    if(!opened)return
    const a=(w-.109)*.5
    m.wall(x-a*.5,y+.049,z+.06,a,lower-.049,0x383536)
    m.at(x-a,y+.052,z+.071,-opened,()=>{
      m.box(a*.5,0,0,a,lower-.054,.038,frame)
      for(const t of sides)m.at(a*.5,.029,t*.023,t===1?0:Math.PI,()=>{
        m.wall(0,0,0,a-.052,lower-.108,0x67737a,Skin.glass,1,1)
      })
    })
  })
}

function gateLeaf(m:Model,x:number,z:number,w:number){
  // A raised kick panel, then three columns with short panes at both ends.
  const a=w-.241
  m.box(x,.586,z,w,2.388,.091,red)
  for(const s of sides)m.box(x+s*(w-.094)/2,.59,z+.045,.094,2.38,.045,door)
  m.wall(x,1.283,z+.058,a,1.493,0x423c39,Skin.glass,1,1,.781)
  m.detail(()=>{
    m.box(x,.648,z+.051,w-.182,.602,.031,door)
    m.box(x,.719,z+.071,w-.218,.501,.018,0x571e1d)
    m.box(x,.746,z+.081,w-.272,.446,.025,0x782628)
    for(const y of [1.239,2.772])m.box(x,y,z+.063,a+.095,.046,.036,door)
    for(const y of [1.445,2.002,2.531])m.box(x,y,z+.071,a+.013,.034,.041,door)
    for(const s of sides)for(const k of [1,3])
      m.box(x+s*a*k/6,1.271,z+.062,.034,1.521,.056,door)
    const handle=x-Math.sign(x)*(w/2-.067)
    m.column(handle,1.141,z+.139,.018,.977,0xdeb273,8,.018,Skin.metal)
    for(const y of [1.213,2.046])m.beam([handle,y,z+.028],[handle,y,z+.139],.022,0xbe965f,8)
  })
}

// One open pair in the middle, one fixed red leaf either side. The
// passage ends behind the inside jambs. The walk stops at the threshold.
function doorway(m:Model){
  const y=agStairs.rise
  m.box(0,0,-1.747,2.012,y,3.506,0xb6afa6,Skin.granite)
  m.box(0,y+.005,-3.247,2.044,2.652,.192,0x786f63,Skin.render)
  m.wall(0,y+.071,-3.141,1.727,1.939,0x58504b)
  m.box(0,2.986,-1.641,2.034,.23,3.223,0xaca291)
  m.box(0,3.077,-.069,2*gate+.085,.17,.551,0xdfd7c6,Skin.granite)
  m.box(0,2.959,-.147,2*gate,.119,.137,red)
  m.box(0,3.015,-.157,2*gate,.058,.197,shade)
  for(const s of sides){
    const x=s*(opening+.187)
    m.box(x,y,-.078,.374,2.507,.351,0xf1e7cf,Skin.render)
    m.box(x,y,-.044,.397,.049,.352,0x544438)
    m.box(s*1.534,.592,-.274,1.495,2.462,.122,0x42312b)
    m.box(s*2.323,y,-.128,.141,2.462,.171,red)
    gateLeaf(m,s*1.799,-.169,.944)
    m.box(s*.897,y,-.091,.084,2.49,.166,shade)
    m.at(s*.874,0,-.087,-s*1.514,()=>gateLeaf(m,-s*.439,0,.871))
    m.detail(()=>{
      m.box(x,2.182,.112,.361,.644,.041,s<0?0x496264:0x9e1d20)
      m.wall(x,2.235,.138,.331,.444,0xebe6d7)
      for(let j=0;j<7;j++)m.wall(x,2.28+j*.056,.145,j===0?.163:.275,.011,0x8e8b7d)
      for(const t of sides)m.box(x+t*.18,y+.06,.094,.009,2.425,.038,0xc6b798)
      m.box(s*.896,2.938,-1.594,.044,.048,2.718,0x726b62)
      m.box(s*.869,y,-1.887,.214,.107,2.284,0x564c42)
      m.box(s*.915,y,-1.961,.099,2.414,2.408,0x928373,Skin.render)
      m.box(0,2.962,-1.571+s*.745,1.961,.036,.042,0x77695c)
    })
  }
  m.box(0,2.931,-1.656,.354,.055,.189,0xe9d7b8)
  m.wall(0,1.824,-3.136,.329,.326,0x4f4b43)
  m.wall(0,1.861,-3.125,.263,.259,0xa59a85)
}

function inscription(m:Model){
  // Thin returns at either end of the projecting stone, and five corbels.
  m.box(0,3.236,-.082,gate*2,.936,.353,0xafa38e,Skin.granite,.763)
  m.box(0,4.146,-.016,gate*2,1.303,.539,plain,Skin.granite)
  m.box(0,4.153,.265,3.949,1.291,.112,0xbeb299,Skin.granite)
  m.box(0,4.161,.326,3.713,1.287,.129,plain,Skin.granite)
  line(5,3.059,x=>{
    m.box(x,3.838,.204,.342,.313,.326,0xd9caaf,Skin.granite,.814)
    m.detail(()=>{
      m.box(x,3.82,.206,.323,.042,.304,0xc3b69f,Skin.granite,.743)
      m.box(x,3.795,.103,.391,.356,.012,0x847864,Skin.granite,.688)
    })
  })
  yageBoard(m)
  m.box(3.184,1.305,1.01,.882,.577,.063,0x2b2926,Skin.granite)
  m.label(3.184,1.594,1.051,.875,.572,account.join('\n'),'#ffe39c','transparent',undefined,heritagePlate)
  m.ellipsoid(4.357,1.653,1,.291,.221,.044,stone,16,6)
  m.detail(()=>{
    m.ellipsoid(4.357,1.653,1.037,.253,.188,.015,0xada18d,18,6)
    for(const s of sides)m.ellipsoid(4.356+.141*s,1.654,1.055,.018,.021,.013,shade,7,5)
  })
}

// The eight stacks of casements sit in reveals. Spandrels are separate
// from the projecting piers so the reveals return all the way to the frame.
const bays=4*pitch+bar*.5
export function centralWall(m:Model,half:number,eave:number){
  m.box(0,3.096,-1.912,gate*2+.018,eave-3.389,3.407,plain,Skin.granite)
  for(const s of sides){
    const outer=half-bays
    m.box(s*(half-outer/2),-.166,-1.812,outer,eave-.136,3.624,plain,Skin.granite,.805,true)
    m.box(s*(gate+bays)*.5,-.166,-1.912,bays-gate,eave-.136,3.407,plain,Skin.granite,.808,true)
    for(const [base,top] of [[-.06,1.926],[3.856,5.445]])
      m.box(s*(gate+bays)*.5,base,-.077,bays-gate,top-base,.341,plain,Skin.granite,.86)
  }
  for(const [base,top] of [[7.632,9.041],[10.89,12.22],[13.475,13.749]])
    m.box(0,base,-.077,2*bays,top-base,.341,plain,Skin.granite,.911)
  m.box(0,13.749,-.119,2*bays,eave-14.059,.274,0xd0bfa5,Skin.granite,.724)
  m.box(0,14.059,-.002,2*bays,.053,.302,0x9d8f7c,Skin.granite)
}

function frontWindow(m:Model,x:number,y:number,h:number,angle=0,low=false){
  const w=pitch-bar,a=w/2,b=h<1.513?h-.034:h*(low?.765:.716)
  sash(m,x,y,-.044,w,h,angle,b)
  m.detail(()=>{
    for(const s of sides){
      const u=x+s*(a-.022)
      m.box(u,y,-.014,.036,h,.112,frame)
      m.box(u-s*.022,y+.042,.024,.019,b-.043,.033,0x686665)
      m.box(u,y+h-.037,.065,.033,.04,.068,shade)
    }
    m.box(x,y+h-.036,.002,w,.036,.123,iron)
    m.box(x,y+h,.027,w,.038,.154,0x6a6053)
    m.box(x,y-.046,.044,w,.047,.241,0xb5a896,Skin.granite)
    if(h>1.513){
      m.box(x,y+b+.005,.024,w,.061,.091,iron)
      m.box(x,y+b+.064,.057,w,.019,.032,0x77756d)
      if(low)for(const s of sides)m.wall(x+s*.17,y+b+.079,.009,.016,h-b-.137,iron)
    }
    if(angle){
      for(const dh of [.156,b-.179])m.column(x-a+.051,y+dh,.041,.015,.083,0x75736f,6)
      return
    }
    // Narrow metal stops and the lighter folds visible behind several panes.
    for(const s of sides){
      m.box(x+s*.022,y+.051,.023,.016,b-.056,.029,0x646360)
      const d=(x+7.1)*3.72+y*1.4+s
      if(low||Math.sin(d)<.03)continue
      for(let j=0;j<3;j++)m.wall(x+s*(a-.092-j*.077),y+.074,.001,.021,b-.098,0x71777a,Skin.glass,1,1)
    }
  })
}

export function entry(m:Model){
  const x0=bays
  for(const s of sides){
    const x=s*((x0+agStairs.half)/2)
    m.box(x,-.052,.415,x0-agStairs.half,1.957,1.118,stone,Skin.washed)
    m.box(x,1.863,.422,x0-agStairs.half+.028,.057,1.157,0xcabeac,Skin.granite)
    m.box(s*(gate+.068),.013,.537,.149,1.9,1.227,0xcbbca7,Skin.granite)
    m.box(s*(gate+.071),.45,.101,.202,3.467,.375,stone,Skin.granite)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pitch
    if(i<2||i>=6)frontWindow(m,x,1.924,1.934,0,true)
    frontWindow(m,x,5.442,2.192,[1.074,.863,.831,0,1.018,0,0,.86][i])
    frontWindow(m,x,9.037,1.857,[.881,1.028,.971,0,0,.784,.935,.913][i])
    frontWindow(m,x,12.216,1.261,i===0||i===6?.872:0)
  }
  line(9,pitch*8,x=>{
    const foot=Math.abs(x)<pitch*1.91?5.422:1.892
    m.box(x,foot,.003,bar,13.72-foot,.495,pale,Skin.granite,.829)
    m.detail(()=>{
      for(const y of [3.858,5.518,7.271,9.081,10.839,12.332])if(y>foot)
        m.wall(x,y,.253,bar,.016,0x9f9582)
    })
  })
  m.box(0,13.644,.021,10.643,.375,.741,0xb3a792,Skin.granite)
  m.box(0,13.893,.098,10.68,.172,.654,pale,Skin.granite)
  doorway(m)
  inscription(m)
  for(const s of sides){
    const x=s*5.326
    m.column(x,.312,.323,.079,15.21,iron,9)
    m.beam([x,15.487,.318],[x,15.712,1.489],.077,iron,8)
    m.detail(()=>{
      for(const y of [2.245,4.69,6.861,9.066,11.317,13.796])
        m.column(x,y,.324,.109,.073,0x3d3a32,8)
    })
  }
}
