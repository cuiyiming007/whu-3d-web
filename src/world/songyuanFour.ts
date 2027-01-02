import { Model,Skin } from './mesh.ts'
import { hedge,line,palm,sides } from './details.ts'
import { shade,type V3 } from './math.ts'
import { galleryLanding } from './songyuanGalleries.ts'
import { walk4,corner4,path4,song4,wing,outer,bar,arm,project,axis4,steps4,landing4,pier4,deck4,tread4,entry4,ramp4,run4 } from './songyuanRows.ts'

const ivory=0xe1d6c5,pale=0xefe6d8,base=0x918d87,zinc=0x5c6370,steel=0x44494f
const floor=3.762,height=12.219,roof=15.66,gallery=12.783
const port=bar+5.716,top=6.332,glass=0x394958

/** Dark metal screens sit in front of alternate spandrels. The top
 * lights are separate from the large lower pair of panes. */
function bay(m:Model,x:number,screen:boolean,w=2.116){
  for(let i=0;i<3;i++){
    const y=1.503+i*floor,h=2.117
    m.wall(x,y,.017,w,h,steel)
    m.wall(x,y+.069,.029,w-.114,h-.135,i===0?0x303940:glass,Skin.glass,2,1)
    m.box(x,y+1.441,.063,w,.096,.171,pale)
    m.detail(()=>{
      for(const s of sides)m.box(x+s*(w+.087)/2,y-.025,.048,.117,h+.051,.102,ivory,Skin.panel)
      m.box(x,y-.073,.067,w+.198,.089,.179,pale)
      m.wall(x,y+1.577,.074,w-.118,.464,0x3a4853,Skin.glass,1,1)
    })
    if(!i)continue
    if(!screen){
      m.wall(x,y-1.334,.017,w,1.211,0xd1c8b7,Skin.panel)
      continue
    }
    m.box(x,y-1.489,.31,w+.107,1.301,.616,0x66717b,Skin.louver,.77,true)
    m.detail(()=>{
      m.wall(x,y-1.422,.626,w+.064,1.213,0x757c81,Skin.louver,2,1.6)
      for(const s of [-1,0,1])m.box(x+s*w*.477,y-1.512,.642,.041,1.356,.046,steel)
      m.box(x,y-1.529,.301,w+.191,.06,.751,zinc)
    })
  }
}

function shell(m:Model,w:number,d:number){
  m.box(0,-1.987,0,w,3.378,d,base,Skin.panel)
  m.box(0,1.391,0,w,height-1.391,d,ivory,Skin.panel)
  for(const y of [1.262,4.816,8.598])m.box(0,y,0,w+.144,.078,d+.144,pale)
  m.box(0,height-.182,0,w+1.216,.327,d+1.216,pale,Skin.panel)
  m.box(0,height+.143,0,w+.757,.211,d+.757,zinc,Skin.membrane)
  // Dark short skirt around a flat roof.
  const l=w/2+.43,b=d/2+.43,a=l-1.635,t=b-1.635
  for(const s of sides){
    const low=height+.169,h=low+.563
    m.quad([-s*l,low,s*b],[s*l,low,s*b],[s*a,h,s*t],[-s*a,h,s*t],zinc,Skin.roof,w*.974,3)
    m.quad([s*l,low,s*b],[s*l,low,-s*b],[s*a,h,-s*t],[s*a,h,s*t],zinc,Skin.roof,d*.974,3)
    m.beam([s*a,h,s*t],[s*a,h,-s*t],.064,base)
    m.beam([-a,h,s*t],[a,h,s*t],.064,base)
  }
}

function vents(m:Model,x:number,back=false){
  const rows=back?[3,4,3]:[3,2,3]
  for(const [j,n] of rows.entries()){
    const a=back?[1.163,4.85,9.378][j]:[1.531,4.965,9.33][j]
    for(const s of sides)for(let i=0;i<n;i++){
      const z=x+s*.438,y=a+i*.851
      m.wall(z,y,.038,.661,.688,0x696967)
      m.wall(z,y,.058,.566,.573,i===1?0x52606e:0x3f454a,Skin.glass,1,1)
      m.detail(()=>m.box(z,y-.034,.056,.684,.045,.141,pale))
    }
  }
}

const bow=4.017,crown=.615
const radius=(bow*bow+crown*crown)/(2*crown)
function curve(x:number){return axis4+Math.sqrt(radius*radius-x*x)+crown-radius}

/** The blue glass follows a shallow circular arc. The short lights in
 * the middle row hinge outwards. The balcony rail shares the arc. */
function bowWindow(m:Model){
  const sill=8.348,h=3.121,step=bow/4,rim=gallery-.444
  const p=(x:number,y:number,d=0):V3=>[x,y,curve(x)+d]
  for(let i=-4;i<4;i++){
    const a=i*step,b=a+step
    m.quad(p(a,6.15,-.122),p(b,6.15,-.122),p(b,sill),p(a,sill),ivory,Skin.panel)
    m.quad(p(a,sill+h),p(b,sill+h),p(b,rim),p(a,rim),ivory,Skin.panel)
    m.quad([a,rim,axis4-.061],[b,rim,axis4-.061],p(b,rim),p(a,rim),base,Skin.stone)
    m.beam(p(a,rim,.071),p(b,rim,.071),.131,pale,4)
    for(let j=0;j<5;j++){
      const y=sill+h*j/5,t=y+h/5
      const d=j===2&&[1,3,4,6].includes(i+4)?.217:.016
      m.quad(p(a,y,d),p(b,y,d),p(b,t,.016),p(a,t,.016),d>.1?0x27415b:0x54779a,Skin.glass,1,1)
      m.beam(p(a,y,d),p(b,y,d),.065,steel,4)
      if(d>.1){
        for(const x of [a,b])m.tri(p(x,y),p(x,y,d),p(x,t,.016),steel)
        m.quad(p(a,y),p(b,y),p(b,y,d),p(a,y,d),0x292b2c)
      }
    }
    m.beam(p(a,sill+h,.035),p(b,sill+h,.035),.072,steel,4)
    m.beam(p(a,rim+.751,.02),p(b,rim+.751,.02),.068,0xadb3b9)
    m.detail(()=>{
      for(let i=0;i<3;i++){
        const y=rim+.181+i*.169
        m.beam(p(a,y,.019),p(b,y,.019),.032,0x898d8e)
      }
    })
  }
  for(let i=-4;i<=4;i++){
    const x=i*step
    m.beam(p(x,sill,.02),p(x,sill+h,.02),.067,steel,4)
    m.column(x,rim,curve(x)+.021,.031,.764,0xb3b2b0,6)
  }
}

function columns(m:Model,back:boolean){
  const w=back?7.286:7.411,l=back?4.902:bow
  for(const s of sides){
    const u=s*(l+w)/2
    m.box(u,-1.007,-.633,w-l,2.349,1.266,base,Skin.panel)
    m.box(u,1.342,-.633,w-l,gallery-1.342,1.266,ivory,Skin.panel)
    m.box(u,gallery-.217,-.569,w-l+.186,.236,1.266,pale)
    m.box(u,gallery,-.671,w-l-.154,roof-gallery,1.361,zinc,Skin.panel)
    m.wall(u,gallery+.093,.032,1.659,1.661,0x363f49)
    m.wall(u,gallery+.153,.052,1.448,1.521,0x435772,Skin.glass,2,1)
    vents(m,u,back)
  }
  m.box(0,11.933,-1.682,l*2,roof-11.933,1.263,zinc,Skin.panel)
  m.box(0,12.111,-.735,l*2,.236,1.48,ivory,Skin.panel)
  m.wall(0,12.297,-1.029,2*l-.164,2.618,0x33393c)
  m.wall(0,12.374,-1.013,2*l-.329,2.393,0x456381,Skin.glass,7,1)
}

function reverse(m:Model){
  columns(m,true)
  // Tall central blank framed by two stair lights with an oculus.
  m.at(0,0,-1.164,0,()=>{
    for(const s of sides){
      const x=s*3.794
      m.wall(x,9.775,.043,1.577,.867,glass,Skin.glass,2,1)
      m.wall(x,1.388,.091,1.624,7.467,steel)
      m.wall(x,1.445,.099,1.498,7.332,glass,Skin.glass,2,6)
      m.detail(()=>line(5,4.885,v=>m.wall(x,5.111+v,.118,1.578,.036,0x999488)))
      for(const y of [4.131,7.888])m.box(s*4.808,y,.375,.853,1.403,.798,zinc,Skin.louver)
    }
    m.box(0,1.241,.047,4.259,8.177,.094,ivory,Skin.panel)
    for(const [r,z,c] of [[.891,.119,base],[.831,.137,pale],[.76,.154,0x26282b]])
      m.ellipsoid(0,6.347,z,r,r,.026,c,28,6)
  })
}

function lobby(m:Model){
  m.at(0,0,axis4,0,()=>columns(m,false))
  bowWindow(m)
  const z=axis4-.469,w=6.444,y=landing4
  m.box(0,-1.12,z-.318,w,5.11,.636,0x2a2928)
  m.wall(0,y+.044,z+.041,w-.089,2.918,0x233037,Skin.glass,6,1)
  m.box(0,y+2.126,z+.068,w,.09,.081,steel)
  line(7,w,x=>m.box(x,y,z+.069,.054,3.053,.094,steel))
  for(const s of sides){
    for(const h of [y+.754,y+1.092])m.box(s*.113,h,z+.194,.03,.334,.057,0xc6bb99)
    const x=s*pier4
    m.box(x,-.677,deck4-.58,.606,top+.579,1.162,ivory,Skin.panel)
    m.box(x,top-1.669,deck4+.139,.313,1.368,.316,ivory)
    m.box(s*3.443,y,z+.41,.423,3.846,.84,ivory,Skin.panel)
    m.box(s*3.741,3.86,z+2.038,.732,2.047,4.339,ivory)
    m.box(s*3.441,3.742,z+1.525,.187,.176,3.041,pale)
    m.column(s*3.582,y,deck4-1.314,.166,.456,pale,8,.233)
    m.ellipsoid(s*3.582,y+.893,deck4-1.314,.274,.592,.287,0x505e39,6,4,true,Skin.foliage)
  }
  m.box(0,3.844,z+.445,7.77,2.664,.994,ivory,Skin.panel)
  m.box(0,4.251,deck4-.515,7.412,1.911,1.211,ivory,Skin.panel)
  m.wall(0,4.752,deck4+.099,6.826,.879,ivory,Skin.render)
  m.label(0,5.092,deck4+.121,3.864,.425,'工学部第四教学楼','#70282a','transparent')
  m.box(0,top-.542,port-2.755,11.332,.542,5.51,pale,Skin.panel)
  m.box(0,top-.545,port-2.768,11.156,.074,5.319,ivory)
  for(const s of sides){
    m.quad([s*5.495,top,port-.046],[s*5.495,top,bar],[s*3.561,top+1.087,bar],[s*3.561,top+1.087,port-1.972],zinc,Skin.roof)
  }
  m.quad([-5.495,top,port-.046],[5.495,top,port-.046],[3.561,top+1.087,port-1.972],[-3.561,top+1.087,port-1.972],zinc,Skin.roof,13,3)
  m.slab(0,top+1.087,(bar+port-1.972)/2,7.122,port-1.972-bar,zinc,Skin.membrane)
  m.box(0,4.189,z+1.846,7.159,.456,3.692,0xefe9e2)
  line(3,4.247,x=>m.box(x,4.145,z+1.816,.552,.046,.548,0xffffed))
}

function ramps(m:Model){
  const a=ramp4-run4,y=landing4
  m.box(0,-.468,(deck4+bar)/2,2*a,.468+y,deck4-bar,base,Skin.granite)
  for(let j=0;j<steps4;j++){
    const h=y*(steps4-j)/steps4
    m.box(0,-.131,deck4+tread4*(j+.5),6.55,h+.131,tread4,0xc1bcb3,Skin.granite)
    m.wall(0,h-.041,deck4+tread4*(j+1)+.004,6.56,.042,pale)
  }
  // The last fifteen metres descend gently into the plaza.
  for(const [u,v] of [[entry4,corner4],[corner4,path4]]){
    const a=3.082,b=3.346,l=walk4(u),r=walk4(v)
    m.quad([-a,l,u],[-a,r,v],[a,r,v],[a,l,u],0xc4bfb4,Skin.paving)
    for(const s of sides){
      m.quad([s*a,l,u],[s*a,r,v],[s*a,r+.072,v],[s*a,l+.072,u],base,Skin.granite)
      m.quad([s*b,l+.072,u],[s*b,r+.072,v],[s*a,r+.072,v],[s*a,l+.072,u],base,Skin.granite)
      m.quad([s*b,l-.431,u],[s*b,r-.431,v],[s*b,r+.072,v],[s*b,l+.072,u],base,Skin.granite)
    }
  }
  for(const s of sides){
    const l=s*a,r=s*ramp4
    m.quad([l,y,deck4],[r,0,deck4],[r,0,axis4],[l,y,axis4],base,Skin.paving)
    for(const v of [axis4,deck4]){
      m.quad([l,-.431,v],[r,-.431,v],[r,0,v],[l,y,v],base,Skin.stone)
      const u=v+(v===axis4?.281:-.219)
      for(const h of [.639,.921]){
        m.beam([l,y+h,u],[r,h,u],.061,0xa7a6a2,6)
      }
      line(6,1,k=>{
        const f=k+.5
        m.column(l+(r-l)*f,y*(1-f),u,.034,.921,0x8b8f8c,5)
      })
    }
    m.box(s*3.448,-.218,(deck4+entry4)/2,.344,.793,entry4-deck4,base,Skin.granite)
    hedge(m,s*6.387,deck4+.565,5.433,1.013,.973,0)
    hedge(m,s*8.942,deck4+2.268,8.128,1.018,.851,0)
    hedge(m,s*4.221,deck4+3.311,1.438,3.884,.924,0)
    palm(m,s*9.895,deck4+.679,s<0?5.831:4.812,-.098)
    palm(m,s*11.261,deck4+1.798,1.136,-.116)
    m.detail(()=>{
      for(let i=0;i<9;i++)m.ellipsoid(s*(4.662+i*.982),.427,deck4+1.389,
        .79,.628,.661,shade(0x543129,.763+(i*17%5)*.134),7,4,true,Skin.foliage)
    })
  }
}

function roofCap(m:Model,x:number,y:number,z:number,w:number,d:number,border:number,h:number){
  const a=w/2,b=d/2,k=a-border,l=b-border
  m.at(x,y,z,0,()=>{
    for(const s of sides){
      m.quad([-s*a,0,s*b],[s*a,0,s*b],[s*k,h,s*l],[-s*k,h,s*l],0x687782,Skin.roof,w,3*border)
      m.quad([s*a,0,s*b],[s*a,0,-s*b],[s*k,h,-s*l],[s*k,h,s*l],0x687782,Skin.roof,d,3*border)
      m.beam([-k,h,s*l],[k,h,s*l],.096,base)
      m.beam([s*k,h,-l],[s*k,h,l],.096,base)
      for(const t of sides)m.beam([s*a,0,t*b],[s*k,h,t*l],.064,zinc)
    }
    m.slab(0,h,0,2*k,2*l,0x898681,Skin.membrane)
  })
}

function wingEnd(m:Model,u:number,z:number,sign:number){
  const d=z-arm
  m.at(u,0,(arm+d*.5)*sign,sign>0?0:Math.PI,()=>{
    m.box(0,-2.482,0,10.738,3.846,d,base,Skin.panel)
    m.box(0,1.364,0,10.738,height-1.364,d,ivory,Skin.panel)
    m.box(0,height-.188,0,12.023,.316,d+1.21,pale)
    m.box(0,height+.123,0,11.682,.529,d+.765,zinc,Skin.roof)
    m.at(0,0,d/2,0,()=>line(3,6.742,(x,i)=>bay(m,x,i!==1)))
  })
}

export function songFour(m:Model){
  m.at(song4.x,song4.level,song4.z,song4.yaw,()=>{
    shell(m,wing*2,bar*2)
    // The sides of the raised storey stop a little short of the eaves.
    m.box(0,gallery-.637,0,14.546,roof-gallery+.506,2*bar-.013,zinc,Skin.panel)
    m.box(0,roof-.313,-.095,17.474,.313,2*(bar+2.472),pale,Skin.panel)
    m.box(0,roof,-.084,17.087,.067,2*(bar+2.183),0x818181,Skin.membrane)
    roofCap(m,0,roof+.067,-.086,15.438,19.617,4.276,1.061)
    for(const s of sides){
      const x=s*(wing+outer)/2
      m.at(x,0,0,0,()=>shell(m,outer-wing,arm*2))
      wingEnd(m,x,arm+project,1)
      wingEnd(m,x,arm+3.656,-1)
      for(const z of [-21.409,20.841])roofCap(m,x,height+.416,z,9.386,8.788,2.331,1.03)
      for(const t of sides){
        m.at(0,0,t*bar,t<0?Math.PI:0,()=>{
          for(let i=0;i<3;i++)bay(m,s*(8.612+3.117*i),i!==1)
        })
        const mid=t*(bar+arm)/2
        m.at(s*wing,0,mid,-s*Math.PI/2,()=>line(4,10.536,(u,i)=>bay(m,u,i%2===0)))
        m.at(x,0,t*arm,t<0?Math.PI:0,()=>line(2,16.139,u=>bay(m,u,false)))
      }
      m.at(s*outer,0,0,s*Math.PI/2,()=>line(13,42.021,(u,i)=>{
        if(i!==6)return bay(m,u,i%2===1)
        galleryLanding(m,landing4+floor,floor)
        m.wall(0,1.377,.016,2.012,1.618,glass,Skin.glass,2,1)
      }))
      m.at(s*7.273,0,0,s*Math.PI/2,()=>line(5,13.514,u=>m.wall(u,gallery+.287,.021,1.543,1.952,glass,Skin.glass,2,1)))
    }
    m.at(0,0,-bar-1.164,Math.PI,()=>reverse(m))
    lobby(m)
    ramps(m)
  })
}
