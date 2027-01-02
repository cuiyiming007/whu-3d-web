import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2, type V3, lerp, random } from './math.ts'
import { doors } from './collegeSites.ts'
import { simWest, stairHalf, stairWall, firstLanding, secondFlight, stairFoot, sideFoot, sideHalf,
  simLanding, sideDoor, porchHeight as top, stepDepth, stepRise, westRise, uphill, courtSide, simPlate, simLab } from './informationPlan.ts'
import { pave } from './pavement.ts'
import { bicycle } from './grounds.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

const trim=0xc7c5ba,stepStone=0xb3b1ab,pipe=0x9b9b93
const mid=top-13*stepRise

function stairs(m:Model,count:number,y:number,z:number,half:number,run:number,h:number,base:number){
  for(let i=0;i<count;i++){
    const b=y-i*h,v=z+i*run
    m.box(0,base,v+run*.5,2*half,b-base,run+.007,stepStone,Skin.granite,.742,true)
    m.box(0,b-.034,v+run-.017,2*half,.035,.049,trim)
    m.detail(()=>line(10,half*1.797,x=>m.wall(x+(i%2?.184:-.211),b-h,v+run+.008,.011,h,0x8e8b83)))
  }
}

function cheek(m:Model,s:number) {
  const x=s*(stairHalf+stairWall)*.5
  for(const [a,b,y,h,n] of [[simLanding,firstLanding,top,mid,3],[firstLanding,secondFlight,mid,mid,1],
    [secondFlight,stairFoot,mid,.087,3]]){
    const L=stairHalf*s,R=stairWall*s
    const low:[V3,V3]=[[R,-.187,b],[R,-.187,a]]
    const high:[V3,V3]=[[R,h+.258,b],[R,y+.258,a]]
    const lang=Math.hypot(b-a,y-h)
    const flip=s>0?0:1
    m.quad(low[flip],low[1-flip],high[1-flip],high[flip],0xbcb29f,Skin.rubble,b-a,(y+h)*.5+.295,.79)
    const crest:[V3,V3]=[[L,h+.258,b],[L,y+.258,a]]
    m.quad(crest[flip],high[flip],high[1-flip],crest[1-flip],trim,Skin.granite,stairWall-stairHalf,lang)
    m.quad([L,h-.244,b],[L,y-.244,a],crest[1],crest[0],stepStone,Skin.granite,b-a,.49)
    const pt=(t:number,q:number):V3=>[x,lerp(y,h,t)+q,lerp(a,b,t)]
    m.beam(pt(0,1.032),pt(1,1.032),.041,pipe,8)
    for(let j=0;j<n;j++)m.beam(pt(j/n,.23),pt(j/n,1.035),.033,pipe,7)
    m.detail(()=>m.beam([R,h+.177,b],[R,y+.177,a],.079,stepStone,4))
  }
  m.box(x,.013,stairFoot-.031,.235,.338,.127,stepStone,Skin.granite)
  m.column(x,.342,stairFoot,.033,.695,pipe,7)
  m.beam([x,top+1.032,simLanding],[x*.756,top+1.032,2.522],.034,pipe,7)
  for(let i=1;i<=3;i++)m.column(x*(1-i*.244/3),top,lerp(simLanding,2.522,i/3),.033,1.032,pipe,7)
  // The two garden lights have slender white posts and warm tapered lenses.
  m.at(x,.087,stairFoot-.795,0,()=>gardenLight(m,.412))
}

function gardenLight(m:Model,base:number){
  m.column(0,base,0,.058,2.772-base,0xe6e7df,9)
  m.column(0,2.655,0,.075,.367,0xebede6,9,.162)
  m.column(0,3.019,0,.146,.406,0xe2c989,7,.294)
  m.column(0,3.419,0,.329,.093,0xf1f0e8,10,.087)
  m.detail(()=>line(7,Math.PI*12/7,a=>m.beam([Math.sin(a)*.146,3.019,Math.cos(a)*.146],
    [Math.sin(a)*.294,3.426,Math.cos(a)*.294],.018,0xf1f5ef,4)))
}

function hedge(m:Model,left:number,right:number){
  const rand=random(3819+Math.round(left*11)),width=right-left,x=(left+right)/2
  m.box(x,-.465,simLanding*.5,width,top+.443,simLanding,0xc4bcae,Skin.rubble,.77,true)
  m.box(x,top-.086,simLanding*.5,width+.026,.122,simLanding+.084,0x948c7c,Skin.ashlar)
  m.slab(x,top+.048,simLanding*.473,width-.13,simLanding-.41,0x638241,Skin.lawn)
  for(const v of [simLanding-.162,simLanding+.598]){
    const h=v<simLanding?top:.074
    m.box(x,h,v,width-.711,.531,.799,0x4d672d,Skin.foliage,.749)
    m.detail(()=>line(Math.ceil(width*2),width-.813,u=>{
      m.ellipsoid(x+u,h+.448,v,.423,.153+rand()*.202,.474,rand()<.5?0x516b31:0x749443,7,4,true)
    }))
  }
  const trees=right<0?[left+2.174,x-.544,right-2.272]:[left+2.331,x+1.13,right-1.72]
  for(const u of trees){
    const a=1.676+rand()*.517,h=Math.abs(u)<8.1?1.472:2.453+rand()*.868,v=3.416+rand()*1.039
    m.column(u,top,v,.141,h,0x6d5b3c,7,.08)
    m.ellipsoid(u,top+h,v,a,h*.732,a*.955,0x597043,9,6,false,Skin.foliage)
    m.detail(()=>{
      for(let j=0;j<9;j++)m.ellipsoid(u+a*.691*Math.sin(j*2.74),top+h*(j*.1+.576),v+a*.631*Math.cos(j*2.74),
        a*.638,h*.436,a*.673,j%3?0x597546:0x51683b,7,6,false,Skin.foliage)
    })
  }
  m.detail(()=>{
    for(let j=0;j<Math.floor(width*1.4);j++){
      const u=left+.425+rand()*(width-.832),length=rand()**2.41*1.872
      for(let h=.033;h<length;h+=.167)m.ellipsoid(u+.119*Math.cos(h*5),top-h,simLanding+.033,.153,.177,.076,
        j%2?0x526e3b:0x61793a,6,4,false,Skin.foliage)
    }
  })
}

function terrace(m:Model){
  m.box(0,-.214,simLanding*.5,stairWall*2,top+.214,simLanding,0xaea9a0,Skin.granite)
  stairs(m,13,top,simLanding,stairHalf,stepDepth,stepRise,-.188)
  m.box(0,-.188,(firstLanding+secondFlight)*.5,stairHalf*2,mid+.188,secondFlight-firstLanding+.006,trim,Skin.paving)
  stairs(m,14,mid,secondFlight,stairHalf,stepDepth,stepRise,-.188)
  hedge(m,-19.087,-stairWall)
  hedge(m,stairWall,courtSide)
  for(const s of sides)cheek(m,s)
  m.detail(()=>{
    for(const s of sides){
      for(let i=0;i<5;i++)m.slab(s*(5.137+i*2.62),.096,10.061,.117,4.673,0xe9e7d6)
      m.slab(10.384*s,.096,12.39,10.611,.108,0xe9e7d6)
    }
  })
}

function westEntry(m:Model){
  m.box(0,uphill-.131,sideDoor/2,2*sideHalf,top-uphill+.131,sideDoor,trim,Skin.granite)
  stairs(m,4,top,sideDoor,sideHalf,(sideFoot-sideDoor)/4,westRise/4,uphill-.055)
  const {x,r,top:a,foot:b,high,low}=simPlate
  m.quad([x-r,low,b],[x+r,low,b],[x+r,high,a],[x-r,high,a],0x938980,Skin.panel,2*r,b-a)
  for(const u of [x-r,x+r])m.beam([u,low-.017,b],[u,high-.021,a],.025,0x766960,5)
  m.box(x,low-.034,b,2*r,.032,.052,0x776962)
  m.detail(()=>{
    for(let i=1;i<13;i++){
      const t=i/13,y=lerp(high,low,t)+.004,z=lerp(a,b,t)
      m.beam([x-r+.047,y,z],[x+r-.047,y,z],.006,0xaaa098,5)
    }
  })
  for(const s of sides){
    m.box(6.089*s,uphill+.057,1.504,2.785,.537,2.741,stepStone,Skin.ashlar)
    m.box(6.089*s,uphill+.522,1.504,2.464,.617,2.553,0x567338,Skin.foliage)
    m.detail(()=>m.at(s*5.586,uphill+.087,4.01,s*.346,()=>bicycle(m,0x53707c)))
  }
}

export function informationCourt(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.information,s=d.site
  m.at(d.x,d.base,d.z,d.yaw,()=>terrace(m))
  const l=simLab
  m.at(...d.point(l.wall,0,l.z),d.yaw+Math.PI/2,()=>{
    const h=l.level+3*l.rise
    m.box(0,-.122,l.landing*.5,l.half*2,h+.122,l.landing,trim,Skin.granite)
    stairs(m,3,h,l.landing,l.half,l.step,l.rise,-.087)
    for(const s of sides){
      m.at(s*l.lamp,l.level,1.634,0,()=>gardenLight(m,0))
      surface.obstacle(...d.world(l.wall+1.634,l.z-s*l.lamp),.118)
    }
  })
  // The asphalt ends obliquely at the diagonal paving outside the car park.
  pave(m,r,[d.world(-19.19,0),d.world(22.941,0),d.world(22.941,25.175),
    d.world(6.811,41.309),d.world(-19.19,41.309)],.087,0x949390,Skin.road)
  // A narrow course of grey slabs runs the length of the return wing.
  pave(m,r,[d.world(-19.185,7.553),d.world(-17.124,7.553),d.world(-17.124,33.54),
    d.world(-19.185,33.54)],.114,0xa5a296,Skin.paving)
  pave(m,r,[d.world(-17.124,31.611),d.world(-6.831,31.611),d.world(-6.831,33.54),
    d.world(-17.124,33.54)],.114,0xa5a296,Skin.paving)
  const stripe=(x:number,z:number,w:number,depth:number)=>{
    pave(m,r,[d.world(x,z),d.world(x+w,z),d.world(x+w,z+depth),d.world(x,z+depth)],.118,0xe0dfd1,Skin.road)
  }
  for(let i=0;i<6;i++)stripe(-16.986+i*2.627,26.686,.109,4.789)
  stripe(-16.986,26.686,13.242,.086)
  for(let i=0;i<4;i++)stripe(16.857,14.523+2.646*i,4.833,.107)
  stripe(16.857,14.523,.102,8.047)
  pave(m,r,[d.world(22.941,25.175),d.world(27.977,30.172),d.world(12.02,46.545),
    d.world(6.811,41.309)],.094,0xbfb9aa,Skin.grassPaver)
  for(const sign of sides){
    for(let i=0;i<14;i++)surface.obstacle(...d.world((stairWall+.527+i*.944)*sign,simLanding+.521),.446)
  }
  const w=(x:number,z:number)=>s.world(...simWest.world(x,z))
  m.at(...s.point(simWest.x,0,simWest.z),s.yaw+simWest.yaw,()=>westEntry(m))
  pave(m,r,[w(-21,0),w(18,0),w(18,14.091),w(-21,19.221)],.087,0xb1ada1,Skin.paving)
  westRoad(m,w,r,surface)
  for(const k of sides){
    surface.obstacle(...w(5.586*k,4.01),.77)
    for(let i=0;i<3;i++)surface.obstacle(...w((5.26+i*.785)*k,2.061),.713)
  }
}

/** The bend on Yangbo Road climbs past the upper entrance. The rail
 * stops on both sides of the crossing and leaves the footpath open. */
function westRoad(m:Model,point:(u:number,v:number)=>V2,r:Relief,surface:WalkingSurface){
  const road:V2[]=[[-24.56,24.62],[-19.66,21.72],[-12.64,19.437],
    [5.26,16.233],[18.36,14.13],[28.16,11.33]]
  const along=(u:number)=>{
    let i=0
    while(i<road.length-2&&u>road[i+1][0])i++
    const [a,b]=road[i],[e,f]=road[i+1]
    return lerp(b,f,(u-a)/(e-a))
  }
  const area=(a:number,b:number,l:number,t:number,dy:number,color:number)=>{
    const at=(u:number,x:number)=>point(u,along(u)+x)
    pave(m,r,[at(a,l),at(b,l),at(b,t),at(a,t)],dy,color,Skin.road)
  }
  for(let i=1;i<road.length;i++) {
    const a=road[i-1][0],b=road[i][0]
    area(a,b,-4.023,4.018,.114,0x8c8a81)
    area(a,b,-4.013,-3.874,.121,0xe6e1ca)
  }
  for(let i=-4;i<=4;i++)area(.82*i-.202,.82*i+.202,-3.844,3.861,.127,0xe9e2d5)
  const at=(u:number,h:number):V3=>{
    const [x,z]=point(u,along(u)-4.35)
    return [x,r.meshHeight(x,z)+h,z]
  }
  for(const [a,b,n] of [[-19.55,-4.539,9],[4.144,18.32,9]]){
    for(let i=0;i<=n;i++) {
      const u=lerp(a,b,i/n),[x,y,z]=at(u,.049)
      m.column(x,y,z,.043,1.086,pipe,6)
      surface.obstacle(x,z,.091)
      if(i) {
        const p=lerp(a,b,(i-1)/n)
        for(const h of [.344,.726,1.116])m.beam(at(p,h),at(u,h),h<1?.022:.039,pipe,6)
        for(let j=1;j<4;j++)surface.obstacle(...point(lerp(p,u,j/4),along(lerp(p,u,j/4))-4.35),.082)
      }
    }
  }
}
