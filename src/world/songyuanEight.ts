import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { song8 } from './songyuanRows.ts'
import { eightRoof } from './songyuanEightRoof.ts'
import { eightGarden } from './songyuanEightGarden.ts'
import { left8,right8,depth8,arms8,edge8,north8,south8,hall8,pier8,height8,
  steps8,going8 } from './songyuanEightPlan.ts'

const ivory=0xeee0bd,cream=0xead9b7,base=0x858488,trim=0xece4d3,steel=0x343d40
const granite=0xb7aba3,edge=0x78746b,slate=0x4c5567
const sill=[1.563,5.985,9.999],bay=4.999,pitch=3.701

function body(m:Model,w:number,d:number){
  m.box(0,-4.466,0,w,5.755,d,base,Skin.washed,.83)
  m.box(0,1.289,0,w,edge8-1.276,d,ivory,Skin.render,.946)
  m.box(0,1.244,0,w+.139,.076,d+.139,edge)
  for(const y of [...sill,4.338,8.318,12.284])m.box(0,y,0,w+.03,.025,d+.03,0xb6a989)
}

function opening(m:Model,x:number,y:number,wide=false){
  const w=wide?2.707:1.727,h=2.307
  m.wall(x,y,.019,w,h,steel)
  m.wall(x,y+.073,.031,w-.122,h-.14,0x3e535b,Skin.glass,1,1)
  m.box(x,y+1.599,.057,w,.079,.086,steel)
  m.wall(x,y+1.683,.062,w-.106,.576,0x536774,Skin.glass,1,1)
  m.wall(x,y+1.656,.071,.057,.646,steel)
  m.box(x,y-.077,.097,w+.126,.089,.247,trim)
  m.detail(()=>{
    m.box(x,y+h-.073,.092,w,.078,.153,0x625746)
    for(const s of sides)m.box(x+s*(w/2-.026),y,.092,.053,h,.156,0x9f937d)
    if(wide)for(const s of sides)m.box(x+s*.686,y,.076,.066,1.611,.074,steel)
    else m.box(x-.227,y,.076,.065,1.611,.074,steel)
  })
}

function drain(m:Model,x:number){
  m.detail(()=>{
    m.column(x,-.152,.121,.073,13.415,0xd3c9b2,6)
    m.beam([x,edge8-.771,.116],[x,edge8-.083,1.013],.072,cream,6)
    for(let i=0;i<4;i++)m.column(x,.467+i*3.116,.113,.107,.061,0xccc1b1,6)
  })
}

/** Blue-grey slatted screens on the recently refurbished facade.
 * Separate condenser and front rails keep sunlight between the blades. */
function grille(m:Model,x:number,y:number){
  const w=1.633,h=1.192
  m.box(x,y,.382,w,h,.764,0x4c5561,Skin.louver,.795)
  m.detail(()=>{
    m.wall(x,y+.087,.774,1.379,.986,0x565c61,Skin.compressor)
    for(let i=0;i<10;i++)m.box(x,y+i*.128,.794,w+.043,.063,.135,0x626f85)
    for(const s of sides)m.box(x+s*.796,y-.061,.816,.057,h+.118,.095,0x39475b)
    m.box(x,y-.123,.341,w+.069,.136,.717,sand)
  })
}

function front(m:Model){
  for(const s of sides){
    for(let i=0;i<5;i++){
      const x=s*(bay+i*pitch)
      for(const y of sill)opening(m,x,y)
      if(i%2===0){
        grille(m,x,4.514)
        grille(m,x,8.493)
      }
      if(i%2===1)grille(m,x,-.013)
    }
    drain(m,s>0?2.713:-3.93)
    drain(m,s*11.078)
  }
  opening(m,0,sill[1],true)
  opening(m,0,sill[2],true)
  grille(m,0,8.493)
  grille(m,-2.674,6.188)
  m.box(0,4.274,.059,right8-left8-1.684,.046,.094,0x666258)
}

function nameboard(m:Model){
  m.label(0,5.208,hall8+.154,6.127,1.008,'水利水电学院','#f0d58b','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='bold '+Math.round(h*.655)+'px "Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC",serif'
    const text='水利水电学院'
    c.shadowColor='#433525'
    c.shadowBlur=1.9
    c.shadowOffsetY=Math.max(1,h*.047)
    const gold=c.createLinearGradient(0,h*.12,0,h*.737)
    gold.addColorStop(0,'#fff3c0')
    gold.addColorStop(.73,'#e9c577')
    gold.addColorStop(1,'#fce99e')
    c.fillStyle=gold
    for(let i=0;i<6;i++)c.fillText(text[i],w*(i+.5)/6,h*.397,w*.156)
    c.font='bold '+Math.round(h*.206)+'px Georgia,serif'
    c.fillText('School of Water Resources and Hydropower Engineering',w/2,.881*h,w*.985)
  })
}

const sand=0xc5b4a5
function portico(m:Model){
  const head=4.348,w=3.701,t=6.114
  m.box(0,height8-.912,hall8/2,2*w,.912,hall8,granite,Skin.granite)
  for(let i=0;i<steps8;i++){
    const h=height8*(steps8-i)/steps8,z=hall8+(i+.5)*going8
    m.platform(0,-.315,z,5.993,h+.315,going8+.002,0xa69689,Skin.granite,sand,Skin.granite)
    m.detail(()=>m.box(0,h-.041,z+going8/2,6.019,.034,.069,0xddcfbd))
  }
  m.box(0,height8,.093,6.767,head-height8,.161,0x887d71,Skin.panel)
  for(const s of sides){
    m.box(s*pier8,height8,hall8-.337,.713,head-height8,.674,granite,Skin.panel)
    m.box(s*3.348,-.112,hall8+.725,.697,1.003,1.449,granite,Skin.granite)
    m.box(s*3.348,.868,hall8+.725,.751,.079,1.526,sand)
    for(let i=0;i<6;i++)
      m.box(s*pier8,height8+.564+i*.617,hall8-.337,.731,.017,.692,edge)
    m.box(s*2.652,height8,.128,1.013,head-height8,.195,0xa79987,Skin.panel)
  }
  m.wall(0,height8,.201,4.276,2.829,steel)
  m.wall(0,height8+.033,.212,4.148,2.699,0x28373c,Skin.glass,1,1)
  for(const x of [-1.027,0,1.027])m.box(x,height8,.259,.067,2.697,.09,steel)
  m.box(0,height8+2.216,.259,4.198,.073,.09,steel)
  for(const s of sides){
    m.box(s*.098,height8+.615,.325,.034,1.268,.057,0xb7ac94)
    m.box(s*1.016,height8+.585,.322,.042,1.307,.057,0xbdaf94)
    m.detail(()=>{
      for(let i=0;i<12;i++){
        const x=(j:number)=>s*(1.071+j*.0824)
        const amp=(j:number)=>height8+1.196-.053*Math.sin((j+1)*.361)
        const a=s>0?i:i+1,b=s>0?i+1:i
        const z=.291
        m.quad([x(a),amp(a),z],[x(b),amp(b),z],[x(b),amp(b)+.116,z],[x(a),amp(a)+.116,z],0x30759b)
        m.beam([x(a),amp(a),z],[x(b),amp(b),z],.016,trim,4)
      }
    })
  }
  m.box(0,head,hall8/2,2*w,t-head,hall8,granite,Skin.panel)
  m.box(0,head-.051,hall8/2,7.556,.112,hall8+.199,sand)
  m.box(0,t-.19,hall8/2,7.732,.194,hall8+.461,0x696868)
  m.box(0,t,hall8/2,8.078,.119,hall8+.637,slate)
  m.detail(()=>{
    line(11,6.777,x=>m.box(x,head+.093,hall8+.013,.017,1.473,.012,0x857f76))
    line(7,6.13,x=>m.box(x,head-.144,hall8/2,.062,.095,hall8,steel))
    line(5,2.752,z=>m.box(0,head-.144,z+hall8/2,6.212,.095,.062,steel))
  })
  nameboard(m)
}

function rows(m:Model,count:number,w:number,skip=-1){
  line(count,w,(x,i)=>{
    for(let j=0;j<3;j++)if(i!==skip||j>0)opening(m,x,sill[j],i===skip)
  })
}

/** The end bays facing the two paths have pale frames, narrower
 * outside lights and a short stair window in the middle. */
function endBays(m:Model){
  const frame=0xb9bcba
  for(let i=-2;i<=2;i++){
    const x=i===0?0:Math.sign(i)*(Math.abs(i)===2?5.706:2.779)
    for(let j=i===0?1:0;j<3;j++){
      const h=i===0?1.529:2.085,w=i===0?(j===2?1.064:1.927):(Math.abs(i)===2?1.312:1.643)
      const y=sill[j]+(i===0?.233:.041)
      m.wall(x,y,.031,w,h,frame)
      m.wall(x,y+.067,.052,w-.131,h-.129,0x40545f,Skin.glass,2,1)
      m.box(x,y-.084,.109,w+.116,.096,.269,trim)
      m.detail(()=>{
        m.wall(x,y,.072,.059,h,frame)
        if(i!==0)m.wall(x,y+h-.583,.077,w,.067,frame)
        if(j===2)return
        // Open mesh around the sill, with short returns to the wall.
        line(1+Math.round(w/.138),w+.034,u=>m.wall(x+u,y,.394,.026,h,0x949794))
        for(const k of [0,.327,.674,1])m.box(x,y+h*k,.395,w+.07,.036,.044,frame)
        for(const s of sides)for(const k of [0,1])m.box(x+s*w/2,y+k*h,.232,.036,.036,.365,frame)
      })
    }
  }
}

function sideWing(m:Model,x:number,w:number){
  const d=north8-south8,center=(south8+north8)/2,s=Math.sign(x)
  m.at(x,0,center,0,()=>body(m,w,d))
  m.at(x,0,north8,0,()=>{
    endBays(m)
    m.box(0,-2.657,.119,4.041,3.565,.246,0xa69e92,Skin.granite)
    m.wall(0,-2.544,.268,2.989,2.803,0x334044,Skin.glass,3,3)
    m.box(0,.301,.492,4.601,.263,1.038,trim)
    for(const u of sides){
      drain(m,u*(w/2-1.436))
      m.box(u*1.568,-2.641,.304,.162,2.987,.312,sand)
    }
  })
  m.box(x,4.464,north8+.094,w,.108,.194,edge)
  m.at(x+s*w/2,0,center,s*Math.PI/2,()=>{
    rows(m,14,d-4.222)
    for(const u of sides)drain(m,u*13.668)
  })
  m.at(x-s*w/2,0,north8/2,-s*Math.PI/2,()=>rows(m,4,10.672))
  m.at(x-s*w/2,0,(south8-depth8)/2,-s*Math.PI/2,()=>rows(m,5,15.719))
}

// The high covered connection to No. 7 crosses the route into the
// long, lower shelter. The opening below stays free of piers.
function eastLink(m:Model){
  const east=arms8[0],l=-50.005,r=east.x-east.w/2+.182,w=r-l
  m.at((l+r)/2,5.734,-11.24,0,()=>{
    m.box(0,-.327,0,w,.596,3.141,0x969187,Skin.washed)
    m.box(0,2.696,0,w,.406,3.269,0x908c80,Skin.render)
    m.slab(0,3.112,0,w+.091,3.431,slate,Skin.membrane)
    for(const s of sides)m.at(0,0,0,s>0?0:Math.PI,()=>{
      m.box(0,.191,1.462,w,.726,.153,base,Skin.render)
      line(4,w-.463,u=>m.box(u,0,1.369,.243,2.757,.317,cream,Skin.render))
      m.box(0,.908,1.435,w,.076,.277,granite)
    })
  })
}

export function songEight(m:Model){
  const f=song8
  m.at(f.x,f.level,f.z,f.yaw,()=>{
    m.at((left8+right8)/2,0,-depth8/2,0,()=>body(m,right8-left8,depth8))
    for(const a of arms8)sideWing(m,a.x,a.w)
    m.at((left8+right8)/2,0,-depth8,Math.PI,()=>rows(m,11,39.211))
    front(m)
    eightRoof(m)
    portico(m)
    eightGarden(m)
    eastLink(m)
  })
}
