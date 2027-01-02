import { Model, Skin } from './mesh.ts'
import { monitoring } from './songyuanRows.ts'
import { goldLetters } from './songyuanLettering.ts'
import { turns } from './songyuanParts.ts'
import { base, depth, door, entry, half, landing, left, lip, outer, porch, post, postWidth, right,
  side, sideCount, sideFirst, sideRise, sideRun, step, top, upper } from './westLabsPlan.ts'

const granite=0x4b4f50,panel=0xe8ede6,trim=0xabb2b2,asphalt=0x605f5d
const lintel=3.316,cap=4.301,glass=0x233636,steel=0x444446

// The fascia projects farther west than the stone portal. Both the
// recessed glazing and the brown lintel are visible below it.
function vestibule(m:Model){
  const end=entry+4.006,start=entry-3.619,y=lintel-.285
  m.box((start+end)/2,lintel,(lip+depth-.026)/2,end-start,cap-lintel,lip-depth+.534,panel,Skin.panel)
  m.wall((start+end)/2,lintel,lip+.273,end-start,cap-lintel,panel,Skin.panel,9,1)
  m.box((start+end)/2,lintel-.047,lip+.171,end-start+.034,.048,.173,0xb6b7ad,Skin.metal)
  goldLetters(m,entry+1.161,3.832,lip+.336,.521,.548,'高电压绝缘监测实验室')
  for(const s of turns){
    m.box(entry+s*post,porch,lip-.106,postWidth,lintel-porch,.476,granite,Skin.granite)
    m.box(entry+s*post,porch,lip-.11,postWidth+.058,.139,.531,0x3f454b,Skin.granite)
  }
  m.box(entry,y,(lip+door)/2,2*post-postWidth,.285,lip-door+.126,0x524446,Skin.metal)
  m.box(entry,y-.021,lip+.065,2*post-postWidth,.035,.116,0x938580,Skin.metal)
  for(const x of [left-.175,right+.181])m.box(x,porch,(door+depth)/2,.361,lintel-porch,depth-door+.072,granite,Skin.granite)
  m.wall((left+right)/2,porch,door+.05,right-left,y-porch,0x262d2f,Skin.granite)
  const x=entry+.54
  m.wall(x,porch,door+.087,3.558,2.517,glass,Skin.curtain,4,1)
  m.box(x,1.971,door+.119,3.579,.107,.077,0x912526)
  for(let i=-2;i<=2;i++)
    m.box(x+i*.892,porch,door+.149,.057,2.512,.083,steel,Skin.metal)
  m.detail(()=>{
    for(const s of turns){
      m.box(x+s*.121,1.081,door+.242,.036,.682,.037,trim,Skin.metal)
      for(const k of [1.138,1.709])m.box(x+s*.121,k,door+.206,.032,.033,.086,trim)
    }
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.891
      m.wall(u,2.34,door+.125,.252,.051,0xc7e7d7)
      m.wall(u,2.661,door+.125,.219,.038,0x9cc8bc)
    }
    for(let i=0;i<5;i++){
      const u=entry+(i-2)*.736
      m.box(u,y-.114,lip-1.115,.178,.097,.172,steel)
      m.ellipsoid(u,y-.11,lip-1.115,.069,.032,.069,0xfff7d4,7,3)
    }
    m.box(entry-post,1.803,lip+.161,.312,.191,.043,0xf5f1e1)
    m.wall(entry-post,1.845,lip+.194,.268,.027,0x709063)
    m.column(entry+2.939,2.712,depth+.468,.08,.603,0xd0d0ca,8)
    m.ellipsoid(entry+2.939,2.748,depth+.468,.104,.117,.096,0xc6c4ae,9,4)
  })
}

function stairs(m:Model){
  const w=right-left,x=(right+left)/2
  m.platform((outer-half)/2,-.782,(13.178+sideFirst)/2,outer+half,.782,13.178-sideFirst,
    asphalt,Skin.granite,asphalt,Skin.washed)
  m.platform(x,-.084,(base+door)/2,w,porch+.084,base-door,0xa1998c,Skin.granite,0xbebcad,Skin.granite)
  for(let i=0;i<3;i++)m.platform(x,0,base+step*(i+.5),w,(3-i)*porch/4,step,
    0x9f9f98,Skin.granite,0xd0cfc6,Skin.granite)
  const u=(side+outer)/2,d=outer-side
  for(let i=0;i<sideCount;i++){
    const h=sideRise*(i+1),z=sideFirst-sideRun*(i+.5)
    m.platform(u,-.19,z,d,h+.19,sideRun,0xa39784,Skin.stone,0xc7bdab,Skin.granite)
  }
  m.platform(u,.675,(top+landing)/2,d,upper-.675,top-landing,0x908674,Skin.stone,0xb8ad9a,Skin.paving)
  for(const a of [side-.089,outer+.033]){
    const t=upper+.25
    m.quad([a-.115,.219,sideFirst],[a+.115,.219,sideFirst],[a+.115,t,top],[a-.115,t,top],0xbab5a6,Skin.granite)
    for(const s of turns){
      const v=a+.115*s
      if(s>0)m.quad([v,-.191,sideFirst],[v,-.191,top],[v,t,top],[v,.219,sideFirst],0x999583,Skin.stone)
      else m.quad([v,-.191,top],[v,-.191,sideFirst],[v,.219,sideFirst],[v,t,top],0x999583,Skin.stone)
    }
    m.beam([a,.218,sideFirst],[a,t,top],.139,0xa69a82,5)
  }
}

function range(m:Model){
  const H=12.492,d=2*depth,lower=3.987
  m.box(0,-.944,(door-depth)/2,2*half,H+.944,depth+door,panel,Skin.panel)
  m.box(0,lower,(depth+door)/2,2*half,H-lower,depth-door,panel,Skin.panel)
  for(const [a,b] of [[-half,left],[right,half]])
    m.box((a+b)/2,-.729,(depth+door)/2,b-a,lower+.729,depth-door,panel,Skin.panel)
  for(const s of turns){
    m.at(0,0,s*depth,s>0?0:Math.PI,()=>{
      for(let j=s>0?0:1;j<3;j++){
        const y=j*lower
        for(let i=0;i<10;i++){
          const x=(i-4.5)*2.894
          if(!j&&x>left-1)continue
          m.wall(x,y+.734,.056,1.92,2.311,0x466069,Skin.glass,2,1)
          m.box(x,y+.645,.081,2.111,.132,.287,trim)
          m.detail(()=>{
            m.box(x,y+.776,.078,.066,2.256,.146,steel)
            m.box(x,y+2.716,.075,1.936,.067,.132,steel)
          })
        }
        m.box(0,y+3.387,.059,2*half,.525,.227,0xd2d9d5,Skin.panel)
      }
      for(let i=-5;i<=5;i++){
        const x=i*2.894
        m.box(x,lower,.147,.324,H-lower,.348,panel,Skin.panel)
      }
    })
    m.at(s*half,0,0,s*Math.PI/2,()=>{
      for(const x of [-2.744,2.744])for(const y of [4.927,8.936])m.wall(x,y,.042,1.285,2.273,glass,Skin.glass,2,1)
      m.box(0,11.53,.037,d,.403,.115,trim,Skin.panel)
    })
  }
  m.box(0,H-.153,0,half*2+.64,.271,d+.666,0xd6d6ca,Skin.panel)
  m.box(0,H+.119,0,2*half,.058,d,0x706e69,Skin.membrane)
  for(const s of turns){
    m.box(0,H+.171,s*(depth-.126),2*half,.412,.257,0xa9aaa3,Skin.panel)
    m.box(s*(half-.104),H+.171,0,.215,.412,d,0xa9aaa3,Skin.panel)
  }
  m.box(12.642,H+.168,.172,3.891,1.334,d-.814,panel,Skin.panel)
  m.box(12.642,H+1.497,.172,4.122,.144,d-.483,trim,Skin.membrane)
  for(let i=0;i<3;i++){
    const z=1.792-i*2.611
    for(const x of [-10.712,-6.456]){
      m.box(x,H+.176,z,3.843,.236,2.332,0x6b7177)
      m.slab(x,H+.429,z,3.716,2.264,0x6d8393,Skin.skylight)
    }
    m.box(.962,H+.187,z,1.876,.836,1.562,0xa6a299,Skin.compressor)
  }
}
export function insulationLab(m:Model){
  m.at(monitoring.x,monitoring.level,monitoring.z,monitoring.yaw,()=>{
    range(m)
    stairs(m)
    vestibule(m)
  })
}
