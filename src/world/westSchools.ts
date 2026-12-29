import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type Context, mapped, wing, hip, crown, entrance, portalFrame, windowWall, skylight,
  chalk, warm, trim, eave, jade, blue, dark, limestone } from './collegeParts.ts'
import { shade, type V3 } from './math.ts'

/** The two long bars enclose a rectangular court. The middle is recessed
 * between glazed bays, with deep vertical sun shades on the street side. */
export function leijun(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:8,pitch:5.21,bay:2.54,stone:limestone,plinth:1.21,glazing:Skin.curtain,material:0x55717a,fins:1})
  const offwhite=0xd4cec2
  for(const [a,b] of [[-66,-30],[-28,1],[7,67]]) {
    const w=b-a
    m.at((a+b)*.5,0,28.68,0,()=>{
      windowWall(m,0,1.26,.12,w-.71,y-2.4,Math.round(w/1.57),8,0x496573)
      line(Math.round(w/1.65),w-.44,x=>m.box(x,.97,.66,.23,y-1.36,1.21,offwhite))
      for(const level of [1,4,7.98])m.box(0,1.12+level*5.21,.63,w+.51,.41,1.51,trim)
    })
  }
  for(const s of sides)m.at(s>0?67.24:-66,0,0,s*Math.PI/2,()=>{
    line(25,49.81,x=>m.box(x,1.23,.45,.29,y-1.45,1.2,offwhite))
    for(let j=1;j<=8;j++)m.box(0,1.1+j*5.21,.48,50,.29,1.26,trim)
  })
  crown(m,-44,y,-7,27,18,4.12)
  crown(m,38,y,-12,37,17,4.87)
  // Two offset upper volumes step past the lower glass screen. A metal
  // soffit and a separate row of louvers continue around the corner.
  for(const [x,z,w,d] of [[48,15,41.55,36],[-47,-11,41.11,40]]){
    m.at(x,20.63,z,0,()=>{
      const h=y-20.46
      m.box(0,0,0,w,h,d,0x47565c)
      m.box(0,-.23,0,w+.24,.45,d+.24,0xaeaa9f)
      m.box(0,h,0,w+.57,.41,d+.46,0xb8b7ae)
      for(const side of sides){
        m.at(0,0,d*.5*side,side>0?0:Math.PI,()=>{
          m.wall(0,.25,.042,w,h-.25,0x466470,Skin.curtain,27,4)
          line(28,w,u=>m.box(u,.08,.53,.18,h+.4,1.15,0xc2c0b7))
        })
        m.at(w*.5*side,0,0,side*Math.PI/2,()=>{
          m.wall(0,.25,.04,d,h-.25,0x48717e,Skin.curtain,22,4)
          line(23,d,v=>m.box(v,.08,.51,.2,h+.29,1.11,0xb0afa9))
          for(let j=1;j<=3;j++)m.box(0,h*.25*j,.52,d,.15,1.2,trim)
        })
      }
    })
  }
  for(const s of sides)for(let i=0;i<4;i++)m.box(13.82*s,y+.05,-29.71+2.22*i,19,.82,1.84,0x819596,Skin.grille)
  entrance(m,'leijun','雷 军 科 技 楼',(w,h)=>{
    m.box(0,h,.83,w+5,11.77,2.1,dark)
    windowWall(m,0,h+4.68,2,w+4.5,7.05,11,2,0x54727b)
    portalFrame(m,0,h,1.47,w+6.8,12.58,1.13,4.43,limestone)
    for(const s of sides)m.column(s*(w/2+.8),0,3.14,.52,11.52,chalk,8)
  },{labelW:9.62,canopy:4.28,face:0x3e4851})
  m.at(21,0,29.7,0,()=>{
    m.box(0,0,.77,20,1.88,.81,0xb8b5a9,Skin.stone)
    m.label(0,1.14,1.19,17,.97,'数学与统计学院   ·   机器人学院','#334442','transparent')
  })
}

/** The undergraduate offices occupy two shallow, splayed wings. The north
 * and south entrances align with opposite ends of the narrow central link. */
export function hongyi(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:5,pitch:3.59,bay:3.25,material:0xe1d6c7,stone:0xc7bbae,
    cap:0xb2b6ae,fins:2,plinth:.72,parapet:.69})
  for(const z of [-9.2,-43.4])crown(m,0,y,z,8.1,8.16,2.88,0xd8cdba)
  for(const s of sides){
    m.at(s*5.89,0,-25.92,s*Math.PI*.5,()=>{
      windowWall(m,0,1.05,.48,13.39,y-2.16,8,5,0x59757a)
      for(let i=1;i<=5;i++)m.box(0,.71+i*3.59,.49,13.78,.36,.88,chalk)
    })
  }
  entrance(m,'hongyi','本 科 生 院',(w,h)=>{
    portalFrame(m,0,h,.34,w+1.63,y-h-.53,.69,1.26,chalk)
    windowWall(m,0,h+3.52,.28,7.83,y-h-5.08,5,4)
    for(let j=0;j<4;j++)m.box(0,h+5.89+j*3.57,.54,7.96,.51,.55,trim)
    for(const s of sides)m.column(3.59*s,h,1.92,.27,3.48,chalk,10)
    m.label(4.405,1.99,1,.68,.44,'北楼','#f6edd3','#3b666b')
  },{labelW:5.2,canopy:2.62})
  m.at(-.47,0,-53.83,Math.PI,()=>{
    windowWall(m,0,.19,.13,6.97,3.54,6,1)
    m.box(0,3.88,1.25,9.32,.42,2.93,trim)
    for(const s of sides)m.box(4.15*s,-.13,2.16,.43,4.1,.44,chalk)
    m.label(0,4.11,2.74,1.15,.42,'南楼','#363d3d','transparent')
  })
}

export function computer(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:5,pitch:3.98,bay:3.47,material:warm,stone:chalk,cap:0xb8b3a2,fins:1})
  // Four main wings around the two light wells, with a raised central hall.
  hip(m,-42,y,55,43,16,1.66,0x416b78)
  hip(m,47,y,55,41,16,1.66,0x416b78)
  hip(m,-37.87,y,5.8,65.64,15,1.92)
  hip(m,42,y,5.8,46,15,1.92)
  hip(m,63,y,29,11.67,34,1.3)
  // Lower roof belongs only to the projecting side bays of the tower.
  for(const s of sides)m.box(2.8+s*19,y,36,4.23,.41,17.51,0x46737b)
  m.at(2.8,0,40,0,()=>{
    const tower=wing(m,-17.3,17.3,-12.2,13.34,{floors:7,pitch:4,bay:3.44,material:0xdcc8ab,cap:chalk})
    hip(m,0,tower,0,34.88,26.27,7.13,0x396272)
    m.at(0,0,13.64,0,()=>{
      portalFrame(m,0,3.66,.51,31.1,24.5,1.7,1.41,trim)
      for(let j=1;j<6;j++){
        m.wall(0,1.6+j*4.05,.31,26.3,2.71,blue,Skin.glass,18,2)
        m.box(0,1.35+j*4.05,.68,26.83,.56,1.16,limestone)
      }
      line(6,26.55,x=>m.box(x,5.32,.96,.91,20.7,1.08,chalk,Skin.stone))
      m.box(0,26.09,.93,27,1.83,1.3,0xd9c8af)
      m.label(0,26.99,1.612,15.54,1.59,'武 汉 大 学   计 算 机 学 院','#5a4534','transparent')
    })
  })
  for(const [x,z,s] of [[-67,57,1],[72,54,-1],[-66,6,1],[68,28,-1]]){
    m.box(x,-.11,z,8.24,y+4.65,8.44,trim,Skin.stone)
    m.wall(x,2,z+4.24,2.38,y-.52,blue,Skin.curtain,2,5)
    m.box(x+3.42*s,y+1.2,z,1.42,3.6,8.61,chalk)
    hip(m,x,y+4.56,z,8.88,9.08,2.04,0x38606d)
  }
  skylight(m,3.61,1.42,-10,17.3,7.3)
  entrance(m,'computer','计算机学院   ·   人工智能学院',w=>{
    portalFrame(m,0,0,2.22,w+4.72,7.12,1.4,3.94,limestone)
    for(const s of sides)m.box((w*.5+1.26)*s,.01,3.24,1.11,5.94,2.17,chalk,Skin.stone)
  },{canopy:4.83,labelW:18.94,face:0x485a5a})
}

export function zhenhua(ctx:Context) {
  const {m}=ctx
  const style={floors:5,pitch:3.97,material:0xe6e1d3,stone:0xc2b8ab,bay:2.74,cap:0xa4ada3}
  const ha=mapped(ctx,style)
  const hb=mapped(ctx,{...style,floors:6},1)
  const hc=mapped(ctx,{...style,floors:4},2)
  // The south block has a glazed central atrium behind a full-height screen.
  skylight(m,-18,ha,35,21.65,24.83)
  for(const [x,z,w,d,y] of [[-35,36,5,42,ha],[-1.48,36,5,42,ha],[-18,17.83,30,5,ha],
    [-18,55.34,30,5,ha],[-21,1.2,23,13,hc],[9,-2,32,8,hc],
    [12,-35.3,54,12.1,hb],[38.45,-11,12,58,hb],[16,28.8,17,11.52,hb]])
    hip(m,x,y,z,w,d,Math.min(w,d)*.23,0x42776b)
  for(const [id,label,w] of [['zhenhua','文 学 院',39.84],['history','历 史 学 院',15.72],['philosophy','哲 学 学 院',52.36]] as const) {
    entrance(m,id,label,(_,h)=>{
      const y=id==='zhenhua'?ha:hb
      const offset=id==='zhenhua'?1.62:id==='history'?-2.3:1.52
      m.at(offset,0,.16,0,()=>{
        m.box(0,h,.32,w,.89,.72,trim)
        windowWall(m,0,h+3.64,.385,w-.48,y-h-4.8,Math.round(w/1.88),id==='zhenhua'?4:5,0x405b60)
        line(Math.round(w/2.06)+1,w,x=>{
          if(Math.abs(x)<5.7)return
          m.box(x,.07,.978,.502,y-.39,1.94,chalk)
        })
        m.box(0,y-1.17,.95,w+1.5,.74,2.88,0xc2bbae)
        m.box(0,y-.46,.95,w+2.35,.26,3.38,0x718076)
        for(const s of sides)m.box(s*6.34,h,.55,1.06,y-h-.98,1.39,chalk)
      })
    },{face:0x884e35,canopy:3.29,labelW:6.7})
  }
  // Enclosed bridge at the neck of the complex, between the courtyards.
  windowWall(m,-14.86,5.03,9.1,38.34,7.47,16,2)
  m.box(-14.86,12.45,9.44,39,.46,1.21,trim)
}

export function yugang(ctx:Context) {
  const {m}=ctx
  const y=mapped(ctx,{floors:7,pitch:3.95,bay:2.89,material:chalk,stone:limestone,cap:0xc7c6b8})
  for(const s of sides){
    m.at(s*45.59,0,23,0,()=>{
      m.wall(0,.24,10.19,17.13,y-.79,chalk,Skin.academic,6,7)
      m.box(0,y-.82,0,17.38,2.04,22.13,eave)
      m.box(0,y+1.24,0,17.8,.34,22.66,jade)
    })
    m.box(s*49.7,y,-1,7.65,1.63,47.4,eave)
    m.box(s*29.63,y,-8.7,30.2,1.65,11.4,eave)
    for(let i=0;i<3;i++)skylight(m,s*21+i*3.12,y,12,2.8,19)
  }
  m.box(0,y,28.8,76.33,1.92,8.09,eave)
  m.box(0,y+1.92,28.8,76.41,.18,8.91,jade)
  // On the Guiyuan Road side the upper storey folds around a recessed
  // drive. Dark rooftop panels flank the rectangular skylights.
  m.at(-1.54,0,-15.42,Math.PI,()=>{
    windowWall(m,-10.6,.45,.33,22.3,8.86,15,2,0x37586a)
    m.box(-9.3,5.07,2.21,29.57,.64,6.62,chalk)
    for(const x of [-22,3.1])m.box(x,.12,4.1,.71,4.98,.74,trim,Skin.stone)
    m.wall(-7.2,24.81,.48,45.62,3.88,0x3b626a,Skin.curtain,19,1)
    m.box(-7.2,28.57,1.04,46.51,.58,2.38,jade)
    m.box(-7.2,29.11,.63,46.55,1.31,2.5,eave)
    m.label(-9.3,5.39,5.55,6.87,.67,'于 刚 · 宋 晓 楼','#24454b','transparent')
  })
  for(const [x,z,w,d] of [[41.7,-15.5,16,37],[-43.72,7.86,13.1,34.3],[9,19.9,34.2,8]]){
    m.box(x,y,z,w+.41,2.45,d+.41,0xc9c6b9)
    m.slab(x,y+2.47,z,w,d,0x3d646d,Skin.grille)
    line(Math.ceil(w/2.46),w,u=>m.box(x+u,y+2.47,z,.08,.058,d,0x779390))
  }
  windowWall(m,0,4.9,33.28,15,22.3,9,6,0x567789)
  entrance(m,'yugang','于 刚 · 宋 晓 楼',(w,h)=>{
    m.box(0,h+5.09,1.36,w+7.21,.43,4.68,trim)
    for(const s of sides)m.box(10.53*s,0,2,1.13,h+5.12,2.93,chalk)
  },{canopy:4.14,labelW:9.67,face:0x2e5053})
  for(const s of sides) {
    m.box(23*s,.07,34.12,13.2,1.46,.61,0xbeb7a6)
    m.label(23*s,.86,34.45,s<0?8.71:11.38,1.1,s<0?'电子信息学院':'地球与空间科学技术学院','#344744','transparent')
  }
}

/** Curved lecture theatre on the stadium side of Juying Hall. */
function lectureTheatre(m:Model) {
  m.at(36.3,0,-47.1,0,()=>{
    const p=(r:number,y:number,t:number):V3=>[r*Math.sin(t),y,r*Math.cos(t)]
    const slices=30
    for(let i=0;i<slices;i++){
      const a=1.006+i*3.328/slices,b=a+3.328/slices
      const arc=(r:number,y:number,h:number,c:number,skin=0)=>{
        m.quad(p(r,y,a),p(r,y,b),p(r,y+h,b),p(r,y+h,a),c,skin,1,2)
      }
      arc(28.13,-.4,3.66,limestone,Skin.stone)
      arc(28.18,3.16,9.25,blue,Skin.curtain)
      arc(28.26,12.39,.95,chalk)
      const [x,,z]=p(28.43,0,a)
      m.at(x,2.67,z,a,()=>m.box(0,0,0,1.22,10.3,.81,warm,Skin.stone))
      m.quad(p(29.02,13.34,a),p(29.02,13.34,b),p(19.73,15.92,b),p(19.73,15.92,a),eave,Skin.roof,2.95,9.67)
      m.beam(p(29,13.34,a),p(29,13.34,b),.171,jade,4)
      m.tri(p(19.74,15.93,a),p(19.74,15.93,b),[0,15.93,0],0xaeb3a9)
    }
    m.column(0,0,0,19.79,15.91,trim,32)
    m.column(0,15.94,0,11.87,.38,0x6d8182,24)
    for(const s of sides)for(let i=0;i<3;i++)crown(m,s*6.5,16.29,-4+i*2.88,3.34,2.31,1.14,0xaeb5b1)
  })
}

export function chemistry({m}:Context) {
  // Two open courts are separated by a longitudinal laboratory spine.
  const style={floors:6,pitch:3.9,bay:3.33,material:0xe2c8a3,stone:0xece1cd,cap:0xaaa599}
  const n=wing(m,-66,-44.8,-35,42,style)
  const s=wing(m,30.1,51.9,-30.2,41,{...style,floors:5})
  wing(m,-28.1,13.9,4.73,41.4,{...style,floors:6})
  wing(m,-21.02,1.6,-34.5,4.85,style)
  const west=wing(m,-57.25,41,-53.12,-33.85,{...style,floors:5})
  const east=wing(m,-63.11,49.94,40.86,53.01,{...style,floors:5})
  wing(m,-13.4,-.87,51.98,58.01,{...style,floors:6})
  for(const [x,z,w,d,y] of [[-55.43,4,20,74,n],[41,8.2,20,61,s],[-8.15,-43,97,18,west],
    [-7.1,47.51,110,12.7,east],[-9.69,3,20.35,74,n]])hip(m,x,y,z,w,d,3.21,0x367278)
  // Banks of roof equipment follow the long laboratory wings.
  for(const [x,z,w,y,t] of [[-55.43,4,68,n,Math.PI/2],[-6.42,47.51,83,east,0]]){
    m.at(x,y+2.61,z,t,()=>{
      m.box(0,0,0,w,.56,6.73,0x435757)
      const n=Math.round(w/4.07)
      line(n,w-3.7,u=>{
        for(const k of sides)m.box(u,.55,1.36*k,2.85,.82,2.11,0x9caba6,Skin.grille)
      })
    })
  }
  lectureTheatre(m)
  m.at(36.3,0,-47.1,0,()=>{
    m.at(-24.55,0,-6.36,Math.PI,()=>{
      m.box(0,.03,.73,17,6.37,3.18,warm)
      windowWall(m,0,.13,2.35,15.14,5.04,9,1)
      m.box(0,6.39,6.61,22.91,.52,14.41,0x667476)
      for(const t of sides)m.column(t*9.26,0,11.37,.54,6.39,trim,12)
      m.box(0,5.56,13.64,12.27,1.13,.39,0x38545d)
      m.label(0,6.14,13.85,11.9,1.05,'化学与分子科学学院','#e9dbb8','#38545d')
      m.box(0,.02,16.22,19.5,.13,4.33,0xb6af9f,Skin.paving)
    })
  })
  entrance(m,'chemistry','化学与分子科学学院',(w,h)=>{
    windowWall(m,0,h+4.74,.34,11.3,15.48,7,4)
    portalFrame(m,0,h,1.1,w,21.09,1.09,2.76,chalk)
  },{canopy:4.6,labelW:12.43,face:0x445758})
  m.label(-7.77,east+1.91,58.51,7.15,1.37,'聚 英 楼','#81522b','#e5d4b5')
}

export function physics(ctx:Context) {
  const {m}=ctx
  const style={floors:6,pitch:3.95,bay:2.94,material:0xe4e4db,stone:0xd1d6ca}
  const top=mapped(ctx,style,1),old=mapped(ctx,{...style,floors:4,material:0xd7d4c9})
  for(const [x,z,w,d,h] of [[28.42,-9.12,53.42,15.28,top],[51.02,20.51,19.27,45.21,top],
    [-29.7,31.06,53,15.97,old],[-56.28,-4.1,12.33,79,old],[-36.43,-34.56,51.84,16.69,old]])
    m.box(x,h+.004,z,w+1.62,.68,d+.61,0x53746e)
  crown(m,49,top+.08,5,13.6,9.24)
  m.box(16.79,-.17,29.38,34.92,5.26,26.31,0xcaccc0)
  m.box(16.79,5.07,29.38,35.35,.82,27.64,jade)
  m.wall(16.79,1.29,42.57,34.58,3.68,blue,Skin.curtain,22,1)
  m.label(17,5.51,43.24,8.51,1.02,'物 理 学 院','#f6d898','#2f6260')
  line(8,33.1,x=>m.box(x+16.79,.08,42.79,.624,4.99,.712,chalk))
  for(const [x,z,w] of [[47.32,43,23.79],[-27,39.33,50.44]]){
    const h=x<0?old:top
    m.box(x,-.1,z+.16,w,h-.01,.36,0xedede1,Skin.stone)
    line(Math.round(w/6),w-3,u=>{
      m.wall(x+u,.53,z+.41,2.32,h-1.59,blue,Skin.curtain,2,x<0?4:6)
      for(const s of sides)m.box(x+u+s*.981,.3,z+.43,.39,h-.72,.83,chalk)
      m.box(x+u,.32,z+.54,.26,h-.47,.42,chalk)
    })
    for(let j=1;j<(x<0?4:6);j++)m.box(x,j*3.95+.47,z+.47,w,.53,.4,0xe0e1d9)
    m.box(x,h-.17,z+.14,w+1.71,.56,2.27,0x2e6067)
  }
  entrance(m,'physics','物 理 学 院',undefined,{labelW:7.75})
}

export function advanced(ctx:Context) {
  const {m}=ctx
  for(let i=0;i<3;i++){
    const y=mapped(ctx,{floors:[4,5,6][i],material:i===0?warm:chalk,cap:0xa5b2a8,stone:trim},i)
    if(i===0)crown(m,29,y,-11,8,12)
    if(i===1)crown(m,1,y,-56,19.4,9)
    if(i===2){
      m.at(8,y,62,.13,()=>{
        skylight(m,0,.02,0,20,11)
        for(const s of sides)crown(m,s*13,.05,0,4.88,14.5,2.06,shade(limestone,1.02))
      })
    }
  }
  entrance(m,'advanced','高等研究院  ·  喻鹏楼',(w,h)=>{
    portalFrame(m,0,h,.73,w+3.04,20.19,1.07,2.33,trim)
    windowWall(m,0,h+4.7,.86,w*.94,13.99,8,4)
  },{labelW:10.3})
}
