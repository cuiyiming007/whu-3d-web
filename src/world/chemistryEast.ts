import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { tileApron } from './campusEaves.ts'
import { doors } from './collegeSites.ts'
import { east, incline, portico, ramps } from './chemistryPlan.ts'

const face=0xe1ded4,sill=0xb9b3a8,metal=0x827960,steel=0xb9b9b2
const tile=Skin.slip,level=.087+east.rise
const {inner,ceiling,sill:beam,z:postFace}=portico

function access(m:Model){
  const {width,run,front,landing}=doors.chemistry
  m.box(0,-.462,landing/2-.162,width,level+.462,landing+.324,sill,Skin.granite)
  const half=width/2,d=run/3
  for(let i=0;i<3;i++){
    const h=.087+east.rise*(i+1)/3
    m.box(0,-.33,front-(i+.5)*d,width+.178*(2-i),h+.33,d+.004,0xc3bbac,Skin.granite)
    m.box(0,h-.024,front-i*d,width+.178*(2-i),.032,.05,0xe4dbca)
  }
  const {edge,n,level:flat,end}=ramps
  for(const s of sides){
    const a=s*half,b=s*edge
    for(const [l,r] of [[n,flat],[flat,end]]){
      const h=incline(l),y=incline(r)
      m.quad([a,h,l],[a,y,r],[b,y,r],[b,h,l],0xb9b4a7,Skin.granite,r-l,edge-half)
      for(const x of [a,b])m.quad([x,-.15,l],[x,h,l],[x,y,r],[x,-.15,r],sill)
      for(const t of [.316,.71,1.039])m.beam([b,h+t,l],[b,y+t,r],t>1?.041:.025,steel,7)
    }
    for(const v of [n,flat,5.583,7.102,8.633,end])
      m.column(b,incline(v),v,.037,1.042,steel,6)
    for(const y of [.312,.713,1.044])m.beam([a,level+y,n],[b,level+y,n],.031,steel,6)
    m.column(a,level,n,.041,1.044,steel,6)
  }
}

function plate(m:Model,s:number){
  const x=portico.x*s,z=postFace+.091
  const name=s<0?'化学国家级实验教学示范中心︵武汉大学︶':'武汉大学化学与分子科学学院'
  m.box(x,1.068,z-.044,.774,3.386,.102,0xf3f4f1)
  m.label(x,2.754,z+.014,.722,3.306,name,'#22272a','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.textAlign='center'
    c.textBaseline='middle'
    for(const [j,ch] of Array.from(name).entries()){
      // The university's calligraphic name occupies a shorter section
      // than the nine heavier characters naming the college below it.
      const script=s>0&&j<4
      const dy=s<0?1/name.length:script?.051:.796/9
      const t=s<0||script?(j+.5)*dy:.204+(j-3.5)*dy
      c.save()
      c.translate(w*.5,h*t)
      c.scale(s<0?1.18:1,.99)
      c.font='900 '+Math.round(h*dy*.978)+'px '+(script?'"KaiTi","STKaiti",serif':'"Microsoft YaHei",sans-serif')
      c.fillStyle='#9c9e99'
      c.fillText(ch,w*.018,h*.005)
      c.fillStyle='#1d2328'
      c.fillText(ch,0,0)
      c.restore()
    }
  })
  m.column(x,4.627,z,.099,.134,0x343638,8)
  m.ellipsoid(x,4.629,z,.089,.072,.089,0x414547,7,4)
}

function portal(m:Model){
  m.box(0,-.17,.053,10.844,4.971,.547,0x868177,tile)
  for(const s of sides){
    const {x,w,d,z,back}=portico
    m.box(x*s,level,z-d/2,w,beam-level+.026,d,face,tile)
    m.box(5.686*s,level,back/2,1.298,ceiling-level,back,0xccc9ba,tile)
    plate(m,s)
    m.box(inner*s,level,.608,.502,ceiling-level,.623,0xc8c3b5,tile)
    m.detail(()=>{
      for(let i=0;i<4;i++){
        const x=s*5.676,t=1.933+i*.554
        m.box(x,t-.237,back+.034,.753,.494,.074,0x80612e)
        m.box(x,t-.216,back+.073,.715,.447,.017,0xb59351)
        for(const [y,w] of [[.109,.441],[.023,.584],[-.116,.35]])
          m.wall(x,t+y,back+.091,w,.022,0x7f632e)
      }
      m.box(s*inner,2.647,.934,.503,.318,.052,0x255080)
      m.label(s*inner,2.807,.968,.465,.28,s<0?'您已进入\n监控区域':'闲杂人员\n严禁入内','#dbe7e7','transparent')
    })
  }
  const g=doors.chemistry.glass
  m.at(0,0,g,0,()=>{
    const bar=0xa99c7a,t=3.116
    for(const x of [-3.553,0,3.553]){
      const w=x===0?3.146:2.948
      m.wall(x,level,.014,w,3.477,0x273635,Skin.curtain,1,1)
      m.wall(x,t+.048,.091,w,.615,0x586361,Skin.curtain,4,1)
      for(const y of [t,3.791])m.box(x,y,.128,w,.093,.113,metal)
      for(const s of sides){
        m.wall(x+s*(w*.25+.371),level+.094,.07,w/2-.742,2.389,0x505e56,Skin.curtain,1,1)
        m.box(x+s*.751,level,.142,.084,t-level,.122,bar)
        m.box(x+s*(w/2-.035),level,.124,.066,t-level,.097,metal)
        for(const y of [level+.092,1.555,3.678])
          m.box(x+s*(w*.25+.376),y,.136,w/2-.75,.061,.086,metal)
        m.box(x+s*.136,1.307,.238,.038,.81,.059,0xb5a875)
        for(const y of [1.348,2.072])m.box(x+s*.136,y,.195,.037,.043,.133,metal)
      }
      m.box(x,level,.145,.069,t-level,.127,bar)
    }
    // Continuous unlit message board above three pairs of glazed doors.
    m.box(0,3.903,.298,10.114,.691,.314,0x252528)
    m.wall(0,3.949,.461,10.034,.598,0x434344,Skin.grille,96,1)
  })
  m.detail(()=>{
    for(const x of [-2.638,-1.892])m.at(x,level,3.39,-.069,()=>{
      for(const s of sides){
        m.beam([s*.356,.056,.18],[s*.356,1.117,-.02],.022,steel,5)
        m.column(s*.355,.017,-.279,.023,1.033,steel,5)
        for(const z of [-.276,.184])m.ellipsoid(s*.336,.034,z,.064,.066,.046,0x3f4043,5,3)
      }
      m.quad([-.341,.207,.139],[.341,.207,.139],[.341,1.062,-.022],[-.341,1.062,-.022],0x356294)
      for(let j=0;j<8;j++)m.wall(0,.933-j*.081,.008+j*.015,.448,.019,0xc4cbd1)
      for(const y of [.184,1.092])m.box(0,y,y===.184?.152:-.021,.746,.041,.044,steel)
    })
  })
}

function awning(m:Model){
  m.box(0,beam,3.487,14.538,.684,7.183,face,tile)
  m.box(0,5.731,3.521,14.639,.113,7.226,0xddd6c9)
  m.box(0,ceiling,2.961,10.909,beam-ceiling,6.279,0xe4dfd3,Skin.panel)
  m.at(0,5.883,6.13,0,()=>tileApron(m,11.225,1.266,.483,0x457674,face,1.58,1.58))
  for(const x of [-3.773,0,3.773]){
    m.column(x,ceiling-.051,3.595,.211,.072,0x9d9b8e,12)
    m.column(x,ceiling-.062,3.595,.18,.022,0xf3eee2,12)
  }
  m.detail(()=>{
    for(const s of sides){
      const x=s*inner
      m.box(x,ceiling-.114,2.928,.271,.131,5.842,face,Skin.panel)
      m.box(s*5.058,ceiling-.043,3.898,.157,.113,2.93,face)
    }
    m.box(0,ceiling-.076,5.751,10.46,.106,.487,0x43433f)
    m.box(0,ceiling-.109,5.786,10.45,.038,.181,0x855929)
  })
}

export function eastEntry(m:Model){
  m.at(east.x,0,east.z,0,()=>{
    access(m)
    portal(m)
    awning(m)
  })
}
