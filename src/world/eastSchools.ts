import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type Context, mapped, wing, hip, crown, entrance, portalFrame, windowWall,
  chalk, warm, trim, eave, blue, dark, limestone } from './collegeParts.ts'
import { TAU, type V3 } from './math.ts'

export function marxism(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:4,bay:3.12,pitch:3.81,material:0xe5dfd1,cap:trim})
  hip(m,-1, y,16.51,76.1,14.97,3.13,0x706f67)
  hip(m,-31.45,y,0,14.9,44.08,3.15,0x79766b)
  hip(m,28.51,y,-4.36,16.71,52.82,3.21,0x757269)
  for(const i of [-1,0,1]){
    m.box(i*13.37,.14,27.36,3.45,y-.11,.8,chalk,Skin.stone)
    m.wall(i*13.37,1.22,27.79,2.16,y-2.58,blue,Skin.curtain,2,7)
  }
  entrance(m,'marxism','马克思主义学院',(w,h)=>{
    m.box(0,h+4.88,1.1,w+2.83,.35,4.2,trim)
    for(const s of sides)m.box(s*4.45,.07,2.54,.63,h+4.79,.84,chalk)
  },{face:0x7f3f32,canopy:3.21,labelW:7.81})
}

/** The light-coloured clock tower and projecting bookends of Renwen Hall
 * face the 9·12 field. A recessed horizontal gallery lies below the clock. */
export function humanities(ctx:Context) {
  const {m}=ctx
  mapped(ctx,{floors:4,bay:3.13,pitch:3.88,material:chalk,stone:0xd5d3cc})
  const white=0xf0eee8
  for(const s of sides) {
    const x=s<0?-30.26:26.86
    m.at(x,0,24.63,0,()=>{
      m.box(0,-.28,0,11.9,25.61,14.86,white,Skin.stone)
      m.box(0,24.94,0,12.33,.61,15.33,trim)
      for(const sign of sides)m.box(5.59*sign,0,7.46,.89,27.7,.82,white)
      m.wall(0,21.55,7.46,10.08,2.36,dark,Skin.glass,5,1)
      for(let j=0;j<4;j++){
        m.wall(-s*1.84,2.09+4.53*j,7.465,1.39,1.54,dark,Skin.glass,1,2)
        m.box(0,1.27+4.54*j,7.465,11.29,.133,.132,limestone)
      }
    })
    m.at(s*16.97,0,14,0,()=>{
      for(let j=0;j<4;j++){
        const y=5.7+j*4.13
        m.wall(0,y,1.53,14.34,3.57,0x3a4749,Skin.glass,6,1)
        m.box(0,y,2.14,14.88,.58,2.65,white)
        line(4,12.87,u=>m.box(u,y+.57,3,.48,3.86,.48,white))
      }
    })
  }
  // The white front gallery turns into the set-back central tower.
  m.box(-1.26,.04,31.21,47.88,13.67,1.31,white,Skin.stone)
  m.wall(-1.26,1.02,31.95,43.98,5.98,dark,Skin.glass,16,2)
  line(9,43.92,x=>m.box(x-1.26,.04,32.37,.83,7.63,.92,white))
  line(11,40.23,x=>m.wall(x-1.26,9.18,31.951,.89,2.78,0x415258,Skin.glass,1,2))
  m.box(-1.26,13.63,31.17,48.22,.51,2.27,trim)
  // The central panel closes the old window grid behind the upper gallery.
  m.box(-1.26,13.76,31.05,49.45,3.34,.19,0xd9d7cd)
  m.at(-1.58,0,10.75,0,()=>{
    m.box(0,14,0,17.2,18.46,16.54,white,Skin.stone)
    m.wall(0,17.44,8.3,14.55,2.84,dark,Skin.glass,6,1)
    m.wall(0,28.07,8.31,14.4,2.22,dark,Skin.glass,6,1)
    m.box(0,32.3,0,16.1,2.17,15.17,0x46595a)
    m.box(0,34.4,0,16.37,.38,15.39,0x737977)
    for(const s of sides)for(const q of sides)m.box(8.33*s,14,8.01*q,1.25,21.05,1.22,white)
    m.beam([0,24.32,8.34],[0,24.32,8.51],2.22,0x8c897f,32)
    m.beam([0,24.32,8.51],[0,24.32,8.58],2.03,0xf5efdc,32)
    for(let i=0;i<12;i++){
      const t=i*TAU/12
      m.beam([1.69*Math.sin(t),24.32+1.69*Math.cos(t),8.66],[1.93*Math.sin(t),24.32+1.93*Math.cos(t),8.66],.064,dark,4)
    }
    m.beam([0,24.32,8.73],[.97,25.16,8.73],.102,dark,4)
    m.beam([0,24.32,8.76],[-1.32,25.24,8.76],.075,dark,4)
  })
  entrance(m,'humanities','人 文 馆',(w,h)=>{
    m.box(0,h+4.7,1.74,w+2.17,.39,5,chalk)
    m.label(-14,8.03,1.97,7.98,.94,'艺术与文化学院','#684931','#ebe6d8')
    m.label(14,8.03,1.97,9.64,.94,'政治与公共管理学院','#684931','#ebe6d8')
  },{canopy:4.24,face:0x755544,labelW:6.3})
}

export function journalism(ctx:Context) {
  const {m}=ctx
  const top=mapped(ctx,{floors:3,pitch:4.37,bay:3.84,material:0xe5ddc7,stone:trim})
  const tile=0x657168
  hip(m,0,top,13.7,55.87,14.41,3.63,tile)
  hip(m,0,top,-20.8,58.2,17.56,3.65,tile)
  for(const s of sides)hip(m,22.57*s,top,1.02,14.8,57.94,3.83,tile)
  m.at(1,0,21.38,0,()=>{
    windowWall(m,0,6.48,0,28.87,7.3,16,2,0x657680)
    line(7,28.12,x=>{
      m.box(x,.7,1.14,.99,13.17,1.68,chalk,Skin.stone)
      m.box(x,13.01,1.18,1.37,.54,1.92,trim)
    })
    m.box(0,13.82,1.12,30.44,1.5,2.7,trim)
    m.label(0,14.52,2.54,6.63,1.15,'佩 松 楼','#58452d','transparent')
  })
  entrance(m,'journalism','新闻与传播学院',undefined,{face:0x765043,canopy:3.3,labelW:10.47})
}

export function sociology(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:4,pitch:3.82,bay:2.98,material:0xe5d4ba,stone:trim,cap:0x667e77})
  crown(m,10,y,2,11.1,13.26,2.67)
  m.at(7.97,0,18.95,0,()=>{
    windowWall(m,0,1.43,.41,15.75,13.72,8,4)
    line(5,15.94,x=>m.box(x,1.29,.68,.47,14.64,1.31,chalk))
    m.box(0,15.58,.83,17.77,.56,2.58,0x8a7d65)
  })
  entrance(m,'sociology','社 会 学 院',undefined,{face:0x4a6259,labelW:6.42})
}

/** Opposite wings of the Fengyuan courtyard share the broad stone frames,
 * alternating pilasters and railings below the overhanging top cornice. */
function squarePortal(m:Model,width:number,h:number,law:boolean) {
  const span=law?50.26:49.12,shift=law?1.41:5.43
  m.at(shift,0,0,0,()=>{
    m.box(0,.15,.33,span,3.88,.82,0x9e9c92,Skin.stone)
    for(const side of sides)windowWall(m,side*(span*.5-5.14),.52,.83,8.9,3.47,6,1)
    line(10,span-1.17,(u,i)=>{
      m.box(u,.04,.49,i%3===0?1.18:.74,20.95,1.27,chalk,Skin.stone)
      m.box(u,16.76,.64,1.31,.34,1.47,trim)
    })
    for(const y of [4.33,13.38,17.29]){
      m.box(0,y,.38,span+.72,.31,1.67,trim)
      m.box(0,y+.32,.64,span+.88,.12,1.48,chalk)
    }
    m.box(0,21.25,-.12,span+2.76,.49,4.84,limestone)
    m.box(0,21.74,.17,span+3,.22,4.61,0xeee6d3)
    m.detail(()=>{
      for(const h of [5.43,18.21])m.beam([-span/2,h,1.29],[span/2,h,1.29],.063,dark,4)
      line(71,span,u=>m.box(u,17.56,1.27,.041,.66,.051,0x586164))
    })
  })
  const name=law?'武 汉 大 学 法 学 院':'外 国 语 言 文 学 学 院'
  m.box(0,h+3.1,1.32,width+8.15,10.37,2.74,0xd7d4c9)
  windowWall(m,0,h+4.93,2.98,width,1.17,12,1)
  windowWall(m,0,h+6.11,2.98,width,4.65,10,2)
  portalFrame(m,0,.07,2.4,width+9.01,h+14.2,1.68,4.78,chalk)
  portalFrame(m,0,.07,3.31,width+4.11,h+11.24,1.58,2.32,trim)
  m.box(0,h+12.34,4.21,width+7.23,1.45,1.25,chalk)
  m.label(.12,h+13,4.86,law?13.5:16,1.34,name,'#805d32','transparent')
  m.label(0,h+10.4,4.5,law?8.38:15.92,.81,law?'SCHOOL OF LAW':'SCHOOL OF FOREIGN LANGUAGES AND LITERATURE','#694f33','transparent')
  if(law){
    m.beam([-8.1,h+13,4.87],[-8.1,h+13,5],.61,0xae915d,24)
    m.beam([-8.1,h+13,5],[-8.1,h+13,5.01],.47,0xf4ebd9,24)
    m.label(-8.1,h+13,5.04,.87,.81,'法','#86672d','transparent')
  }
}

export function lawschool(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:5,pitch:4.09,bay:3.6,material:chalk,stone:0xcec9bf,cap:0xaaa894,fins:2},
    0,([u,v])=>u< -20||u>15||v<14)
  for(const [x,z,w,d] of [[-3,-.9,52.3,28.11],[-44.9,-22,36.4,17.5],[41.12,-23.37,38.39,15.12],
    [-63.3,-1.71,11.35,43],[54.77,15.6,27,30],[-34.5,7.46,40,12.42],[23,7,42,13.4]])
    hip(m,x,y,z,w,d,Math.min(w,d)*.214,0x456f7a)
  // Opposite the court is a curved projecting hall.
  m.at(-2.73,0,15.24,0,()=>{
    m.column(0,.02,0,16.58,12.98,0xdedcd3,30)
    m.column(0,12.97,0,16.98,.48,trim,30)
    m.column(0,13.4,0,17.3,2.57,eave,30,10.27,Skin.roof)
    for(let i=-8;i<=8;i++){
      const t=i*.18
      m.at(16.6*Math.sin(t),0,16.6*Math.cos(t),t,()=>m.wall(0,2,.035,1.83,9.66,blue,Skin.glass,2,4))
    }
  })
  entrance(m,'lawschool','法 学 院',(w,h)=>squarePortal(m,w,h,true),
    {canopy:4.88,face:0x844438,labelW:6.8})
}

export function languages(ctx:Context) {
  const {m}=ctx
  const top=mapped(ctx,{floors:5,pitch:4.04,bay:3.56,material:0xe8e6dc,stone:0xcfcfc2})
  for(const [x,z,w,d] of [[18,8.84,59.41,17.28],[-32,29.22,42,18.47],
    [-45.86,4.4,14.2,54.44],[-23.67,-13.2,38,16.44],[26,-17.47,34.5,39.22]])
    hip(m,x,top,z,w,d,Math.min(w,d)*.218,0x416b78)
  // Narrow glass stair tower at the east end of the facade.
  m.at(49.2,0,5.42,0,()=>{
    m.box(0,0,0,8.78,29.38,9.88,chalk,Skin.stone)
    windowWall(m,0,1.1,4.97,4.42,24.84,3,7)
    m.box(0,29.32,0,9.15,.67,10.33,trim)
    for(const s of sides)m.wall(s*3.24,26.28,4.96,1.04,1.94,dark,Skin.glass)
  })
  entrance(m,'languages','外国语言文学学院',(w,h)=>squarePortal(m,w,h,false),
    {canopy:4.92,face:0x476469,labelW:11.09})
}

export function economics(ctx:Context) {
  const {m}=ctx
  // The low curved lecture hall meets the long office block at its west end.
  const base=mapped(ctx,{floors:3,pitch:3.9,material:chalk,stone:trim})
  const style={floors:6,pitch:4.07,bay:3.57,stone:trim,material:0xf1e9da}
  const h=wing(m,-34.74,55.3,-18,8.28,style)
  const side=wing(m,27.33,75.25,-32,43.62,{...style,floors:5})
  wing(m,-34.9,52.25,-39.1,-21.75,{...style,floors:5})
  for(const [x,z,w,d,y] of [[10,-4.8,91.4,27.4,h],[50.6,6,47.82,76.12,side],[8.5,-30.5,86.88,18.17,side]]){
    m.box(x,y,z,w+1.2,.31,d+1.2,0xd2cfc3)
    m.box(x,y+.3,z,w-1.5,.14,d-1.5,0x989c8f)
  }
  m.at(33.38,0,4.52,0,()=>{
    const y=wing(m,-10.48,10.48,-17,17,{floors:7,pitch:4.05,bay:3.93})
    m.box(0,y,0,25.11,.69,37.6,trim)
    crown(m,1,y+.69,0,11,17,2.17)
  })
  // Upper colonnade overlooking the entrance driveway.
  m.at(-3.36,0,8.48,0,()=>{
    windowWall(m,0,21.29,.09,62.37,3.72,34,1)
    line(14,62.06,x=>{
      m.box(x,.12,.55,1.05,h-.22,1.17,0xedeae1,Skin.stone)
      m.box(x,20.58,.69,1.3,.51,1.63,trim)
    })
    m.box(0,h-.89,.11,65.76,.42,4.09,chalk)
    for(const y of [12.68,20.91,22.33])m.box(0,y,.74,63.68,y===22.33?.12:.32,1.74,limestone)
  })
  m.at(-54.63,0,-11.1,0,()=>{
    const pos=(a:number,y:number,r:number):V3=>[r*Math.sin(a),y,r*Math.cos(a)]
    for(let i=0;i<20;i++){
      const a=i*.088,b=a+.088
      const u=-a-.044
      m.quad(pos(-a,0,29.14),pos(-b,0,29.14),pos(-b,base+.24,29.14),pos(-a,base+.24,29.14),chalk,Skin.stone,2.56,base)
      m.at(29.22*Math.sin(u),0,29.22*Math.cos(u),u,()=>{
        m.wall(0,1.71,.063,1.59,8.3,blue,Skin.curtain,2,4)
        m.box(0,10.42,0,2.68,.26,.64,trim)
        m.box(0,10.55,.048,2.66,2.29,.36,0xe3e0d4)
        m.box(0,base+.23,0,2.69,.37,1.18,limestone)
      })
      m.tri(pos(-a,base+.24,29.2),pos(-b,base+.24,29.2),[0,base+.24,0],0xb1b4a8)
    }
    // Each letter follows the curved spandrel. A flat sign here would
    // project several metres into space at its ends.
    const name='武汉大学经济与管理学院'
    for(let i=0;i<name.length;i++){
      const a=-.627+.0475*i
      m.at(29.51*Math.sin(a),11.65,29.51*Math.cos(a),a,()=>{
        m.label(0,0,0,1.28,1.39,name[i],'#334948','transparent')
      })
    }
  })
  entrance(m,'economics','武汉大学经济与管理学院',(w,h)=>{
    m.box(0,h+4.35,2.75,w+3.1,.66,7.76,chalk)
    for(const s of sides)m.column(s*(w*.5+.32),0,5.26,.61,h+4.36,trim,12)
    windowWall(m,0,h+5.11,.12,w+3.48,6.93,11,2)
    m.box(0,h+3.13,6.52,9.68,.55,.38,0x334c50)
    m.label(0,h+3.41,6.74,9.54,.52,'ECONOMICS AND MANAGEMENT SCHOOL','#ededdf','transparent')
    m.beam([-6.63,h+4.15,6.74],[-6.63,h+4.15,6.86],.51,0x26709d,24)
    m.beam([-6.63,h+4.15,6.86],[-6.63,h+4.15,6.89],.4,0xf2efe0,24)
    m.label(-6.63,h+4.15,6.92,.72,.68,'武','#2c7093','transparent')
  },{face:0xdeddd2,ink:'#233740',labelW:11.39,canopy:6.45})
}

export function international(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:3,pitch:3.73,bay:3.13,material:warm,stone:trim})
  hip(m,-6.44,y,.11,17.34,16.98,2.74,0x657467)
  hip(m,8.57,y,0,12.42,13.56,2.56,0x5d776b)
  entrance(m,'international','留学生教育学院',(_,h)=>{
    portalFrame(m,0,h,.44,7.46,9.63,.72,2.73,chalk)
    windowWall(m,0,h+4.71,.17,5.88,4.09,4,2)
  },{face:0x644338,labelW:7.16,canopy:2.49})
}

export function information(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:5,pitch:4.17,bay:3.46,material:0xe8e3d8,stone:limestone})
  for(const [x,z,w,d] of [[-21.47,-13,20.42,57.43],[3.71,14.11,36.1,16.83],[29.9,12,17.5,40.63]]){
    m.box(x,y,z,w+1.23,.59,d+.71,0xa79f8f)
    m.box(x,y+.58,z,w+.5,.35,d+.28,trim)
    m.box(x,y+.94,z,w-.97,.04,d-1.16,0x909c98)
  }
  crown(m,-19,y+.98,-7,13,18)
  entrance(m,'information','信 息 管 理 学 院',(w,h)=>{
    portalFrame(m,0,0,.57,w+5.79,y-2.13,1.31,3.16,0xc2bdb1)
    portalFrame(m,0,0,1.44,w+2.69,y-6.11,1.04,3.91,chalk)
    windowWall(m,0,h+4.46,.57,w,8.41,8,4)
    m.box(0,h+12.88,1.64,19.78,.62,5.73,trim)
    m.box(0,y-2.52,1.03,26.52,.71,4.34,limestone)
  },{canopy:4.6,labelW:10.99,face:0xb8b19f,ink:'#253e41'})
}

export function socialresearch(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:5,pitch:3.97,bay:3.32,material:warm,stone:chalk,cap:0x9aa7a1})
  crown(m,-43,y,-9,20,12)
  crown(m,26,y,-21,19,13)
  hip(m,47,y,8,45.97,39.43,4.48,0x486e74)
  m.at(46.9,0,30.17,0,()=>{
    windowWall(m,0,1.04,.52,40.3,17.88,19,2)
    line(9,41.81,x=>m.box(x,0,1.27,.82,19.89,2.1,chalk))
    m.box(0,19.77,1.19,44,1.08,3.87,trim)
    m.label(0,20.28,3.16,9.34,1.12,'爱 乐 音 乐 厅','#734831','transparent')
  })
  entrance(m,'socialresearch','人 文 社 科 楼',(w,h)=>{
    portalFrame(m,0,h,1.21,w+4.2,17.1,1.17,2.86,chalk)
    windowWall(m,0,h+4.6,.24,w+.22,11.17,10,3)
  })
}
