import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { laundry } from './dormLaundry.ts'
import { shade } from './math.ts'
import type { Block } from './contextPlan.ts'

const stone=0xc2b7b2,pink=0xefe1d9,paint=0xf6ebe3,steel=0x88898a,iron=0x515961
const front=1.312,left=-9.494,bay=3.172,right=left+5*bay

function board(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/400,c.canvas.height/400)
  c.beginPath()
  c.arc(200,200,196,0,Math.PI*2)
  c.fillStyle='#155081'
  c.fill()
  c.fillStyle='#f9f7ed'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='600 40px "Noto Sans CJK SC",sans-serif'
  c.fillText('文理学部',200,101,188)
  c.fillText('学生宿舍',200,306,188)
  c.font='700 73px "Noto Sans CJK SC",sans-serif'
  c.fillText('枫园',117,206,149)
  c.fillText('舍',319,206)
  c.fillStyle='#bc3540'
  c.font='bold 113px sans-serif'
  c.fillText('3',233,207)
}

// Each precast unit has a long and short slot on each axis. A second
// row starts half a unit further over. Keep the reveals open so that
// the deep stair window moves behind them as the viewer passes.
function lattice(m:Model,y:number,p:number){
  const x=7.956,w=2.406,h=p-.413
  m.wall(x,y+.14,.047,w,h,0x554f50,Skin.glass,3,2)
  m.box(x,y-.272,.474,w,.409,.984,stone,Skin.render)
  m.detail(()=>{
    const z=.84,d=.143
    line(5,w,u=>m.box(x+u,y+.137,z,.044,h,d,0xd1bbb0))
    for(let i=0;i<4;i++){
      const a=x-w/2+i*w/4
      // Stagger the crosspieces in adjacent bays, turn alternate
      // dividers into the course above or below.
      for(let j=0;j<=8;j++){
        const v=y+.137+j*h/8
        const s=(i+j)%2
        const u=a+s*w/8
        m.box(a+w/8,v,z,w/4-.044,.027,d-.018,0xe2cdc1)
        if(j===8)break
        m.box(u+w/16,v+.011,z,.027,h/16,d-.023,0xe9d3c7)
        m.box(a+w/8,v+h/16,z,.026,h/16,d-.023,0xe0c8b9)
        m.box(u+w/16,v+h/16,z,w/8,.024,d-.019,0xe7d2c5)
        const r=a+w/8-s*w/8
        m.box(r+w/16,v+h/16,z,.027,h/16-.011,d-.023,0xe9d3c7)
        m.box(r+w/16,v+h/16,z,w/8,.024,d-.019,0xe7d2c5)
      }
    }
  })
}

function opening(m:Model,x:number,y:number,ground:boolean){
  const w=1.673
  m.wall(x,y+.725,.034,w+.221,1.912,paint,Skin.render)
  m.wall(x,y+.793,.049,w,1.743,0x3c4950,Skin.glass,2,1)
  m.detail(()=>{
    m.box(x,y+2.051,.087,w+.042,.072,.124,pink)
    m.box(x,y+.727,.11,w+.149,.065,.238,stone)
    for(const i of [-1,0,1])m.wall(x+i*w/2,y+.791,.083,.053,1.756,0xe1dbd3)
    if(ground){
      line(11,w,u=>m.wall(x+u,y+.767,.191,.023,1.793,0xada69b))
      for(const dy of [.791,1.519,2.078,2.509])m.wall(x,y+dy,.195,w+.039,.032,0xb3aea8)
    }
  })
}

function loggia(m:Model,x:number,i:number,j:number,p:number){
  const y=j*p
  opening(m,x,y,false)
  m.box(x,y-.22,front/2,bay,.237,front+.08,stone,Skin.render)
  m.box(x,y+.017,front,bay,.675,.119,pink,Skin.render)
  m.box(x,y+.678,front,bay,.054,.172,paint,Skin.weathered)
  m.box(x,y+.976,front,bay,.046,.049,steel)
  for(const s of sides){
    if(s<0&&i%2===0&&i!==0||s>0&&i%2===1)continue
    const q=x+s*(bay/2-.402)
    m.wall(q,y+.018,front+.069,.614,.662,0x28303a)
    m.detail(()=>{
      for(let k=0;k<6;k++)m.box(q,y+.053+k*.108,front+.091,.611,.043,.105,0x6f7170)
    })
  }
  m.detail(()=>{
    for(const s of [-1,0,1])m.box(x+s*1.297,y+.712,front,.027,.264,.03,steel)
    m.column(x,y+p-.329,.718,.139,.082,0xf7ecdf,9,.193)
    m.box(x,y+2.216,front-.057,bay-.236,.031,.029,steel)
    for(const s of sides)m.box(x+s*(bay/2-.159),y+2.205,.683,.036,.047,1.213,steel)
    if(i===4&&j===2||i===0&&j===3||i===1&&j===1)
      laundry(m,x,y+2.273,front+.19,i+3*j,bay)
    if(i===1||i===3)
      m.box(x+bay/2,y-.344,front+.087,.181,.475,.215,0xb4aaa5,Skin.render)
  })
}

function upper(m:Model,p:number,n:number){
  const h=p*n
  for(let i=0;i<=5;i++){
    const x=left+bay*i
    const divide=i===2||i===4
    const d=divide?1.072:1.493
    m.box(x,p-.286,d/2-.019,divide?.135:.237,h-p+.38,d,divide?pink:stone,Skin.render)
    if(!divide)m.detail(()=>{
      for(let j=1;j<n;j++)m.wall(x,p*j+.581,d-.016,.236,.022,0x655953)
      if(i===1||i===3)m.column(x+.203,p,.244,.053,h-p,paint,7)
    })
    if(i<5)for(let j=1;j<n;j++)loggia(m,x+bay/2,i,j,p)
  }
  for(let j=1;j<n;j++)lattice(m,j*p,p)
  for(const s of sides){
    const x=7.956+s*1.534
    m.box(x,p-.216,.521,.667,h-p+.226,1.103,stone,Skin.render)
    m.detail(()=>{
      for(let k=1;k<n;k++)m.wall(x,p*k+1.686,1.076,.667,.031,0x655953)
    })
  }
  m.box(-1.55,h-.218,.735,right-left+.74,.213,1.709,paint,Skin.render)
  m.box(0,h-.01,.777,20.04,.567,1.836,stone,Skin.render)
  m.box(0,h+.551,.779,20.081,.067,1.861,0x9f9287)
  m.box(0,h-.004,1.617,20.078,.092,.189,0x9f948d)
  m.box(-5.736,h,-1.679,.362,1.447,1.301,0xcabbb3,Skin.render)
}

function portal(m:Model){
  const x=5.39,z=2.788,w=3.316
  m.box(6.316,-.56,1.316,7.268,3.77,2.683,stone,Skin.render)
  m.box(6.316,3.113,1.615,7.293,.457,3.282,0xb5aaa2,Skin.render)
  m.box(6.316,3.531,1.65,7.433,.092,3.433,stone,Skin.weathered)
  m.wall(6.316,-.23,2.668,7.265,.393,0x948783,Skin.granite)
  m.wall(6.316,.163,2.67,7.265,.028,0x534949)
  m.wall(8.707,-.199,2.675,1.536,2.931,0x3c3637)
  m.box(x,-.192,2.705,w,.097,.361,0x98928f,Skin.granite)
  m.wall(x,-.099,2.683,w,2.834,0x232120)
  m.box(x,2.671,z,w+.098,.112,.237,steel,Skin.metal)
  m.box(x,2.913,z+.381,4.918,.057,1.104,0x90a2a0,Skin.ridgeGlass)
  m.label(3.215,2.439,2.703,.462,.462,'枫园三舍','#fff9e8','transparent',undefined,board)
  m.detail(()=>{
    for(const s of sides){
      const u=x+s*1.23
      m.wall(u,-.082,z-.049,.823,2.757,0x4e5452,Skin.glass,1,1)
      m.box(u,-.095,z,.863,.095,.137,steel,Skin.metal)
      for(const a of sides)m.box(u+a*.412,-.089,z,.079,2.762,.147,steel,Skin.metal)
      m.box(x+s*.654,-.096,z-.087,.066,1.169,.12,steel)
      m.box(x+s*.501,.876,z-.095,.361,.063,.081,steel)
      // The central leaves swing forward, exposing the turnstile.
      m.at(x+s*.827,0,z,s*1.314,()=>{
        const u=-s*.398
        m.wall(u,.025,.01,.784,2.536,0x5a6061,Skin.glass,1,1)
        for(const j of [0,2.549])m.box(u,j,0,.805,.104,.083,steel,Skin.metal)
        for(const j of [0,1])m.box(u*j*1.954,0,0,.056,2.601,.09,steel,Skin.metal)
        m.column(1.713*u,.535,.086,.024,1.243,0xbeb6ac,7)
        for(const y of [.611,1.657])m.box(1.713*u,y,.061,.052,.053,.129,steel)
      })
    }
    m.wall(x,.011,z-.073,1.268,.83,0x49403b)
    line(8,1.191,u=>m.wall(x+u,.073,z-.057,.027,.782,0x9e9b8e))
    m.box(x,.804,z-.058,1.322,.062,.073,steel)
    m.wall(6.639,1.717,z+.037,.642,.331,0xe5cb50)
    m.wall(4.116,1.271,z+.04,.267,.175,0x2d91ac)
    for(const y of [1.826,1.944])m.wall(6.639,y,z+.045,.529,.024,0xa74e30)
    line(4,4.197,u=>m.box(x+u,2.802,z+.333,.072,.107,1.019,iron))
    m.box(x,2.918,z+.937,4.925,.039,.033,steel)
    m.beam([3.125,2.783,2.711],[3.093,2.656,2.944],.067,0x464748,8)
    m.column(x,2.561,z-.007,.178,.058,0xffefbc,12)
  })
}

function court(m:Model){
  m.platform(-.26,-.641,5.198,20.34,.503,10.661,stone,Skin.granite,0xc1b5a7,Skin.paving)
  m.detail(()=>{
    // Pale pavers and the darker tiles scattered across the drying court.
    for(let k=0;k<24;k++){
      const u=(k*29%45-25)*.366,v=1.323+Math.floor(k/3)*1.104
      if(v<3&&u>2)continue
      m.slab(u,-.131,v,.355,.274,k%5===1?0x997669:0x998d82,Skin.paving)
    }
    line(5,10.87,(u,i)=>{
      const x=u-3.989
      for(const s of sides){
        const z=2.236+s*.209
        m.column(x,-.14,z,.026,1.858,steel,6)
        if(i===4)continue
        const mid=x+1.359
        if(s===1&&i!==1)laundry(m,mid,1.714,z,9+i,2.716)
        else m.box(mid,1.701,z,2.723,.031,.027,steel)
      }
      m.box(x,1.703,2.236,.052,.034,.473,steel)
    })
  })
  m.box(-4.92,-.155,8.732,8.581,.232,1.436,0x92867a,Skin.granite)
  line(15,7.86,(u,i)=>{
    const x=u-4.92
    m.ellipsoid(x,.284,8.72,.632,.413,.696,0x496038,7,4,false,Skin.foliage)
    m.ellipsoid(x,.55+.043*Math.sin(i),8.72,.624,.227,.675,shade(0x9d503a,.917+i%4*.07),7,4,false,Skin.foliage)
  })
}

export function mapleThreeWall(m:Model,b:Block,w:number){
  m.at(0,b.y,0,0,()=>{
    const bottom=b.low-b.y-1.431
    m.wall(0,bottom,0,w,-bottom,0x938981,Skin.granite)
    m.wall(0,0,0,w,b.pitch*b.floors+.51,0xd1c1b7,Skin.render)
    for(let i=0;i<4;i++)opening(m,Math.min(left+(i+.5)*bay,1.582),0,true)
    upper(m,b.pitch,b.floors)
    portal(m)
    court(m)
  })
}
