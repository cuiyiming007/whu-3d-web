import { Model, Skin, unit } from './mesh.ts'
import { lerp, type V3 } from './math.ts'
import { casting, ridge } from './castMetal.ts'
import { sides } from './details.ts'

// Seated bronze in the west court. The datum for the casting is the
// polished top, with its centre joint running between the chair legs.
const light=0xad845e,bronze=0x88694f,deep=0x634630,shadow=0x3f2c21,metal=Skin.patina

function chair(m:Model){
  m.box(.019,.493,-.157,.752,.087,.691,deep,metal)
  m.box(.018,.57,-.163,.713,.056,.677,bronze,metal)
  m.box(0,.609,-.549,.701,.363,.088,deep,metal)
  for(const s of sides){
    const x=.017+s*.383,h=.024+s*.435
    ridge(m,[[x,0,.179],[x,.332,.161],[x,.597,.155],[h,.83,.192]],.038,deep)
    ridge(m,[[x,0,-.529],[x,.588,-.442],[x,.938,-.573]],.036,deep)
    m.beam([x,.915,-.573],[h,.831,.217],.055,bronze,8,.048,metal)
    m.beam([x,.322,-.523],[x,.323,.164],.021,bronze,6,.02,metal)
    m.beam([x,.182,-.501],[.034-x,.271,.171],.022,deep,6,.02,metal)
  }
  m.beam([-.367,.353,-.494],[.404,.35,-.494],.017,bronze,7,.017,metal)
}

function lower(m:Model,s:number){
  // The right shoe faces the stair. The other foot points towards
  // the west wall of the house and extends a little farther forward.
  const x=s<0?-.138:.303,k=s<0?-.183:.241,z=s<0?.394:.428
  m.at(x,0,z,s<0?-.118:.436,()=>{
    casting(m,[[.002,0,.063,.086,.179],[.021,0,.062,.091,.178],
      [.029,0,.064,.091,.172]],shadow)
    casting(m,[[.026,0,.064,.091,.172],[.061,0,.057,.089,.174],
      [.077,0,.041,.084,.154],[.112,0,-.002,.073,.108],
      [.158,0,-.01,.072,.082],[.206,0,-.018,.064,.074]],deep,14)
    m.detail(()=>{
      ridge(m,[[-.055,.139,.049],[-.052,.092,.118],[0,.085,.157],[.05,.092,.118],[.055,.134,.057]],.004,bronze)
    })
  })
  m.beam([s*.146,.679,-.264],[k,.636,.278],.144,bronze,12,.119,metal)
  casting(m,[[.137,x,z,.102,.112],[.165,x-.004,z-.003,.095,.112],
    [.187,x+.003,z-.012,.101,.112],[.212,x-.003,z-.011,.092,.114],
    [.297,x-.004,z-.025,.096,.115],[.46,k+.036,.338,.111,.116],
    [.623,k+.011,.307,.126,.113],[.68,k+.006,.293,.123,.121],
    [.726,k,.276,.107,.113],[.753,k,.259,.078,.084],[.766,k,.248,.036,.049]],bronze,15)
  m.detail(()=>{
    ridge(m,[[x+.015,.148,z+.11],[x+.011,.285,z+.092],[k+.034,.473,.457],
      [k+.033,.629,.422],[k+.014,.685,.413],[k,.747,.334]],.006,light)
    ridge(m,[[x-.075,.168,z+.068],[x,.159,z+.11],[x+.078,.177,z+.079]],.007,deep)
    for(let i=0;i<3;i++){
      const y=.697-i*.046
      ridge(m,[[s*.047,y,.115],[s*.094,y+.022,.223],[k-s*.061,y+.011,.345]],.009,i===2?deep:bronze)
    }
  })
}

function tunic(m:Model){
  casting(m,[
    [.587,.008,-.142,.271,.241],[.704,.009,-.144,.303,.234],
    [.778,.005,-.159,.288,.207],[.811,.004,-.162,.29,.218],
    [.839,.009,-.163,.285,.212],[.853,.006,-.174,.281,.211],
    [.875,.004,-.186,.279,.2],[.897,.005,-.183,.276,.21],
    [.929,.001,-.19,.269,.192],[.952,-.006,-.191,.272,.206],
    [.976,-.007,-.205,.271,.195],[1.001,-.005,-.211,.276,.202],
    [1.081,-.007,-.24,.289,.204],[1.181,-.008,-.273,.298,.181],
    [1.226,-.012,-.282,.292,.163],[1.254,-.009,-.29,.265,.147],
    [1.272,-.012,-.296,.201,.138],[1.292,-.007,-.315,.115,.132],
  ],bronze,26,.65,([x,y,z],a)=>{
    // Folds change the section itself. Keep the overlapping shirt front flat.
    const dy=y>.798&&y<=1.001?.029*Math.sin(6*a+11*y)*Math.sin(3*a):0
    const ripple=.005*Math.cos(20*a-2*y)+.004*Math.sin(11*a+43*y)
    return [x+Math.sin(a)*ripple,y+dy,z+Math.cos(a)*ripple]
  })
  casting(m,[[1.247,0,-.311,.116,.137],[1.331,0,-.329,.096,.108],[1.387,0,-.352,.084,.095]],deep)
  m.detail(()=>{
    ridge(m,[[0,.828,.054],[-.006,.881,.024],[-.013,1.096,-.032],[-.01,1.179,-.093],[-.024,1.284,-.163]],.005,deep)
    for(const [y,z] of [[.86,.04],[.969,-.001],[1.07,-.029],[1.175,-.087]]){
      m.ellipsoid(.008,y,z,.013,.014,.009,light,7,4,false,metal)
    }
    for(const s of sides){
      const p=(x:number,y:number,z:number):V3=>[s*x-.011,y,z]
      const a=p(.004,1.33,-.199),b=p(.061,1.258,-.139),c=p(.126,1.288,-.219),d=p(.092,1.344,-.273)
      m.quad(a,b,c,d,bronze,metal)
      m.tri(c,d,p(.071,1.291,-.311),deep,metal)
      ridge(m,[a,b,c],.009,light)
      ridge(m,[a,d],.006,light)
      const flap=[p(.077,1.13,-.039),p(.213,1.117,-.069),p(.213,1.083,-.055),
        p(.137,1.067,-.03),p(.084,1.086,-.027)]
      for(let i=2;i<5;i++)m.tri(flap[0],flap[i-1],flap[i],bronze,metal)
      ridge(m,flap.slice(2),.006,light)
      ridge(m,[flap[4],p(.083,1.012,-.014),p(.177,.998,-.041),flap[2]],.004,bronze)
      m.ellipsoid(...p(.138,1.083,-.038),.011,.011,.01,light,7,3,false,metal)
    }
  })
}

function signature(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/422,c.canvas.height/336)
  c.translate(-64,-44)
  c.lineCap='round'
  c.lineJoin='round'
  for(const [w,path] of [
    [9,'M173 85Q201 75 183 234 M79 194Q116 193 204 131 M164 191L109 255 M177 205Q207 183 225 191 M144 280L182 262Q172 283 171 299L195 339Q155 368 123 352 M144 331L212 304'],
    [14,'M182 95L192 100L184 142 M103 191L151 166 M111 253L164 196 M195 197L223 190 M167 267L170 289 M169 321L210 304 M191 340L168 353'],
    [8,'M379 137Q399 137 422 118 M419 64Q445 86 416 150 M368 202L447 145 M403 181L403 204L436 190L410 233L426 237L419 252L434 263L405 307L424 311L432 268L432 326 M372 279Q377 378 412 356L468 330'],
    [13,'M425 68L425 140 M393 186L447 149 M417 224L424 232 M427 260L414 293 M432 299L428 323 M379 312L388 350L413 351'],
  ] as const){
    const p=new Path2D(path)
    c.lineWidth=w+3
    c.strokeStyle='#8d591f'
    c.stroke(p)
    c.lineWidth=w
    c.strokeStyle='#d9a045'
    c.stroke(p)
    c.lineWidth=w*.26
    c.strokeStyle='#f2cf85'
    c.stroke(p)
  }
}

export function readingMemorial(m:Model){
  const base=0x181d24,polish=Skin.lacquer
  m.box(0,-.051,0,3.104,.203,3.206,base,polish)
  m.box(0,.148,0,1.536,.485,1.927,base,polish)
  m.box(0,.63,0,1.561,.031,1.948,0x272a2e,polish)
  m.box(0,.661,0,.009,.002,1.946,0x55575a)
  for(const s of sides)m.slab(.463*s,.154,1.283,.005,.635,0x55575a)
  m.label(0,.477,.97,.282,.224,'李 达','#c49a52','transparent',undefined,signature)
  m.label(0,.304,.97,.598,.096,'（1890—1966）','#cd9e50','transparent')
  m.at(0,.662,0,0,()=>{
    chair(m)
    for(const s of sides)lower(m,s)
    tunic(m)
    bust(m)
    book(m)
    sleeves(m)
  })
}

function bust(m:Model){
  m.at(.004,0,-.356,.088,()=>{
    casting(m,[
      [1.351,.006,.026,.047,.058],[1.371,.008,.067,.054,.048],
      [1.397,.005,.027,.078,.093],[1.423,.003,.018,.086,.108],
      [1.457,.002,.005,.097,.114],[1.493,0,-.003,.104,.116],
      [1.506,-.001,-.003,.104,.104],[1.528,0,-.006,.106,.117],
      [1.565,.002,-.011,.104,.117],[1.602,.007,-.013,.094,.108],
      [1.635,.01,-.009,.069,.077],[1.653,.011,-.008,.029,.038],
    ],bronze,22,.79)
    m.detail(()=>{
      for(const s of sides){
        const p=(x:number,y:number,z:number):V3=>[s*x+.004,y-s*x*.069,z]
        m.ellipsoid(s*.102,1.47,-.002,.016,.041,.024,light,9,5,false,metal)
        m.ellipsoid(s*.108,1.475,.016,.009,.024,.009,deep,7,4)
        ridge(m,[p(.097,1.464,.017),p(.087,1.423,.035),p(.05,1.384,.091),p(.026,1.379,.104)],.009,bronze)
        ridge(m,[p(.004,1.526,.107),p(.034,1.535,.108),p(.057,1.534,.097),p(.082,1.52,.069)],.011,deep)
        ridge(m,[p(.013,1.534,.111),p(.039,1.544,.108),p(.072,1.531,.082)],.006,bronze)
        ridge(m,[p(.021,1.503,.111),p(.041,1.511,.105),p(.059,1.508,.093),p(.071,1.502,.082)],.006,shadow)
        ridge(m,[p(.018,1.502,.112),p(.04,1.498,.111),p(.07,1.494,.087)],.006,light)
        ridge(m,[p(.032,1.46,.118),p(.05,1.448,.104),p(.057,1.419,.099)],.005,bronze)
        m.ellipsoid(...p(.018,1.463,.128),.015,.012,.015,bronze,8,4,false,metal)
        m.ellipsoid(...p(.014,1.456,.136),.009,.005,.008,shadow,8,3)
      }
      casting(m,[[1.45,.009,.117,.009,.014],[1.467,.009,.127,.023,.032],
        [1.48,.008,.125,.016,.021],[1.532,.003,.106,.01,.012]],light)
      ridge(m,[[-.035,1.427,.115],[-.012,1.432,.126],[.013,1.433,.129],[.041,1.423,.113]],.006,bronze)
      ridge(m,[[-.033,1.423,.119],[.006,1.425,.134],[.032,1.423,.122],[.045,1.415,.111]],.004,shadow)
      ridge(m,[[-.018,1.417,.122],[.008,1.416,.129],[.027,1.414,.123]],.006,light)
      m.ellipsoid(.011,1.387,.107,.034,.02,.017,bronze,10,4,false,metal)
    })
  })
}

// Two leaves turn up at different angles. The glasses lie diagonally
// on the open book under the raised hand.
function book(m:Model){
  for(const s of sides){
    const p=(u:number,v:number,h:number):V3=>[
      .095+u*(s<0?-.213:.178)-v*.072,
      .689+u*(s<0?.076:.097)+v*.052+h+.018*Math.sin(Math.PI*u),
      .366-v*.291-u*(s<0?.066:.099)]
    for(let i=0;i<4;i++){
      const a=i/4,b=(i+1)/4
      m.quad(p(a,0,0),p(b,0,0),p(b,1,0),p(a,1,0),light,metal)
      m.quad(p(a,0,-.046),p(b,0,-.046),p(b,0,0),p(a,0,0),bronze,metal)
      m.quad(p(a,0,-.05),p(b,0,-.05),p(b,1,-.05),p(a,1,-.05),deep,metal)
      ridge(m,[p(a,0,-.043),p(b,0,-.043)],.005,deep)
    }
    m.quad(p(1,0,-.05),p(1,1,-.05),p(1,1,0),p(1,0,0),bronze,metal)
    m.detail(()=>{
      for(const h of [-.014,-.027])for(let j=0;j<4;j++)
        m.beam(p(j/4,0,h),p((j+1)/4,0,h),.002,deep,4)
    })
  }
  m.detail(()=>{
    // Slightly foreshortened, connected metal frames.
    for(const [x,y] of [[-.04,.821],[.055,.776]]){
      const pt=(i:number):V3=>{
        const a=i*Math.PI/8
        return [x+.044*Math.cos(a),y+.036*Math.sin(a)-.018*Math.cos(a),.303+.017*Math.cos(a)+.018*Math.sin(a)]
      }
      for(let j=0;j<16;j++){
        m.tri(pt(j),pt(j+1),[x,y,.303],shadow,metal)
        m.beam(pt(j),pt(j+1),.0036,light,4)
      }
    }
    ridge(m,[[-.005,.808,.317],[.005,.807,.312],[.019,.797,.307]],.005,bronze)
    ridge(m,[[.099,.759,.32],[.135,.794,.257],[.184,.797,.213]],.005,deep)
  })
}

// Tapered sleeves with a shoulder, bent elbow and rolled cuff.
function cloth(m:Model,lo:V3,hi:V3,start:number,end:number){
  const k=unit(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),u=unit(k[2],0,-k[0])
  const v:V3=[-k[1]*u[2],u[2]*k[0]-u[0]*k[2],k[1]*u[0]]
  // The local section is in XZ, so u cross k gives its forward axis.
  const rows:[number,number,number,number,number][]=[]
  for(let i=0;i<=12;i++){
    const t=i/12,r=lerp(start,end,t)+Math.sin(i*2.5)*.006
    rows.push([t,0,0,r,r*.97])
  }
  casting(m,rows,bronze,13,.94,([x,t,z],a)=>{
    const h=t+.059*Math.sin(3*a-7*t)*Math.sin(Math.PI*t),r=1+.063*Math.cos(5*a-7*t)+.041*Math.sin(14*t+3*a)
    const axis=(j:number)=>lerp(lo[j],hi[j],h)+r*(x*u[j]+z*v[j])
    return [axis(0),axis(1),axis(2)]
  })
}

function sleeves(m:Model){
  for(const s of sides){
    const raised=s<0,arm:V3=raised?[-.408,.951,-.021]:[.356,.913,-.074]
    const cuff:V3=raised?[-.271,.89,.149]:[.31,.841,.161]
    const hand:V3=raised?[-.138,.879,.234]:[.242,.828,.234]
    const shoulder:V3=[s*.256,1.166,-.256]
    m.ellipsoid(...shoulder,.106,.095,.123,bronze,11,6,false,metal)
    cloth(m,arm,shoulder,.115,.103)
    m.ellipsoid(...arm,.117,.102,.109,bronze,11,6,false,metal)
    cloth(m,arm,cuff,.112,.096)
    const lip:V3=raised?[-.233,.889,.181]:[.302,.828,.194]
    m.beam(cuff,lip,.106,bronze,13,.099,metal)
    m.beam(lip,hand,.048,bronze,12,.056,metal)
    m.ellipsoid(...hand,.078,.047,.064,bronze,10,5,false,metal)
    m.detail(()=>{
      for(let j=0;j<4;j++){
        if(raised){
          const x=-.148+.031*j,y=.88+.004*j,z=.309-.008*j
          ridge(m,[[x-.042,y-.011,z-.075],[x-.018,y+.016,z-.036],[x+.016,y,z-.012],
            [x+.032,y-.008,z+.008],[x+.037,y-.043,z+.003],[x+.027,y-.061,z-.004]],.015,bronze)
        }else{
          const x=.226+.013*j,y=.838-.011*j,z=.235+.019*j
          ridge(m,[[x+.014,y-.009,z-.042],[x-.013,y,z],[x-.046,y-.016,z+.022],
            [x-.074,y-.042,z+.037]],.014,bronze)
          m.ellipsoid(x-.073,y-.042,z+.036,.013,.014,.014,bronze,6,3,false,metal)
        }
      }
      if(raised)ridge(m,[[-.083,.863,.206],[-.05,.845,.236],[-.033,.843,.261]],.018,light)
      else ridge(m,[[.262,.846,.203],[.211,.847,.171],[.174,.795,.191]],.018,light)
    })
  }
}
