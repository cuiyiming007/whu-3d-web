import type { Block } from './contextPlan.ts'
import type { Estate } from './estatePlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { highestGround } from './hillsideWalls.ts'

// Flat roofs west and east of 珞南六路. Each coordinate is measured
// along the block. The darker strips stop at the outer upstand.
type Room=(x:number,z:number,w:number,d:number,h:number,tone?:number)=>void
export function luonanDeck(m:Model,b:Block,s:Estate,room:Room,wall:number){
  const {id,w,d}=b
  const patch=(x:number,z:number,width:number,depth:number,cap=0x645f59)=>
    m.platform(x,.068,z,width,.068,depth,cap,Skin.render,cap,Skin.membrane)
  switch(s.kind){
    case 'southSlab':{
      const count=s.units!,width=id==='103639635'?64.031:w
      const cap=(x:number,width:number,color=0x65594d)=>patch(x,0,width,d-1.106,color)
      switch(id){
        case '103639635':
          patch(8.376,.093,7.588,9.891,0x58504b)
          patch(-18.812,-2.286,4.857,5.33,0x736356)
          break
        case '103639640':
          patch(11.691,-2.71,14.063,2.84)
          for(const x of [-22.763,.112,22.831])
            m.box(x,.074,0,.248,.349,8.979,0xbcae99,Skin.render)
          break
        case '103640990':
          patch(1.179,-2.715,16.731,3.85,0x6f665c)
          cap(18.569,15.841,0xb5a890)
          break
        case '103640988':
          cap(-18.248,18.609,0x837b72)
          break
        case '103640971':
          cap(6.372,2.755)
          cap(17.535,9.44,0xad937e)
          break
        case '103640958':
          cap(5.438,2.165)
          patch(19.944,-.387,5.011,3.221,0x6c5e57)
          break
        case '103640976':
          for(const side of [-1,1])cap(side*16.451,7.983,0xc0b6a4)
          cap(-.508,4.384,0x7b6b5a)
          break
        case '103640967':
          cap(3.834,1.916,0x756d5d)
          cap(22.547,7.499,0xc1ac90)
          break
        case '103640062':
          cap(15.138,9.074)
          cap(-9.917,4.775,0xa49179)
          break
        case '103640981':
          patch(-12.136,-2.285,12.263,2.019,0x665e55)
          break
        case '103640951':
          cap(14.92,6.789,0xc2ad92)
          break
        case '103640970':
          patch(-8.127,2.902,8.876,1.941,0x796e61)
          break
        case '103640977':
          cap(-2.243,14.449,0xc0ad94)
          break
        case '103640064':
          cap(1.381,19.382,0xb0a48d)
          break
        case '103640067':
          cap(-13.611,9.237,0xad9e87)
          break
        case '103640986':
          cap(5.148,9.526,0xb09c84)
          cap(13.526,2.461)
          break
        case '103640063':
          cap(-15.283,8.293,0xc5b69d)
          break
        case '103640066':
          cap(4.572,9.161,0x645a54)
          cap(13.419,6.42,0xbeb095)
      }
      const depth=d>9?3.011:2.467
      for(let j=0;j<count;j++){
        const x=((j+.5)/count-.5)*width,z=(depth-d)/2+.478
        room(x,z,3.085,depth,1.227)
        m.box(x+.77,1.26,z,.79,.536,.729,0x877f75,Skin.louver)
      }
      return
    }
    case 'streetSlab':
      for(const x of [-17.076,-1.734,13.934])room(x,-2.143,3.849,3.41,1.338)
      patch(16.85,.011,9.647,8.024,0x83776c)
      return
    case 'treeRow':
      for(const x of [-23.217,.355,24.209]){
        room(x,-4.344,4.4,3.385,1.673)
        m.box(x-3.02,.079,-4.447,.865,.675,1.275,0x918e86,Skin.louver)
      }
      return
    case 'treeEnd':
      if(id==='1383028685'){
        room(-6.637,-3.577,6.703,3.438,1.632,0xb2a698)
        patch(.286,.133,8.578,9.734)
      }else{
        room(-4.533,id==='103937237'?-4.393:-2.847,3.894,3.146,1.514)
        patch(7.862,1.727,5.977,5.765,0x9e8e7f)
      }
      return
    case 'shortWing':
      for(const x of [-4.06,4.148]){
        room(x,-3.426,2.443,2.124,1.144)
        m.box(x+.1,.885,-3.43,.741,.782,.665,0xb0a491,Skin.louver)
      }
      if(id==='103937232'||id==='1480961970')patch(-7.432,-.943,3.797,5.878,0x756956)
      return
    case 'joint':
      // The common fire wall divides the long terrace into unequal
      // lengths. The projecting balconies stop on both sides of it.
      patch(12.654,.024,22.47,10.937,0x8f7d6f)
      for(const x of [-23.815,-4.718,14.149,27.936])room(x,-3.659,3.711,3.599,1.431)
      m.box(.887,.068,0,.325,.741,12.016,0xcdbfaf,Skin.render)
      return
    case 'longReturns':
      if(id==='103639639'){
        for(const x of [-23.959,-8.462,7.73,23.411])room(x,-4.048,3.573,3.166,1.656)
        for(const x of [-16.43,16.181])patch(x,1.657,6.778,7.105,x<0?0x77695e:0xc1b5a4)
      }else{
        for(const x of [-24.027,-8.678,7.351,23.637]){
          room(x,-4.467,4.41,3.823,1.718,0x97846f)
          patch(x,-4.465,10.973,4.432)
        }
      }
      return
    case 'patched':{
      const height=d-1.123
      switch(id){
        case '103937238':
          patch(-22.468,0,7.186,height,0xccc9b9)
          patch(.023,0,6.413,height,0x605b55)
          break
        case '103937233':
          patch(-19.512,0,10.271,height,0xc9b699)
          patch(-.536,0,8.527,height,0xb4a28b)
          break
        case '103937242':
          patch(-15.351,-2.14,6.112,3.771)
          patch(23.646,.594,5.358,6.736,0x827d76)
          break
        case '103640969':
          for(const x of [-17.679,-4.124])patch(x,-2.514,6.171,4.248)
          break
        case '103640960':
          patch(19.48,3.088,10.441,2.874,0x605950)
          break
        case '1480961967':
          m.platform(-5.331,.068,.053,14.514,.479,height-.161,wall,Skin.render,s.patch!,Skin.sheet)
          patch(5.119,0,5.316,height,0x915a50)
          break
        case '1480961966':
          patch(-14.849,0,23.972,height)
          patch(22.87,0,8.51,height,0x6a635e)
          break
        case '103937235':
          patch(11.118,0,9.486,height,0xc8bca9)
          break
        case '103639641':
          patch(-11.071,0,17.053,height)
          patch(12.854,0,8.141,height,0x5c5852)
          break
        case '103937236':
          patch(-15.534,0,20.791,height)
          patch(22.206,0,8.391,height,0xc8b69a)
          break
        case '103937239':
          patch(-19.246,0,10.647,height)
          patch(4.246,0,5.655,height,0x6e655a)
          patch(17.567,0,13.736,height,0x625750)
          break
        case '103937241':
          for(const x of [-12.386,2.193,18.374])patch(x,0,9.724,height)
      }
      for(const x of [-w*.372,-w*.126,w*.122,w*.369]){
        if(s.patch&&x<0&&x>-13)continue
        room(x,-d*.249,3.079,3.028,1.148)
      }
      return
    }
    case 'southCourt':
      patch(-5.043,-1.652,9.527,10.874,0xbcb7a9)
      patch(5.042,-1.65,9.352,10.916,0x817d78)
      room(.411,-3.487,2.972,4.831,1.442)
      m.box(-.042,.075,-1.528,.171,.324,11.216,0x807c72)
      return
    case 'shallowPair':
      patch(-12.663,0,5.79,10.276,0xb7a995)
      patch(10.83,.008,9.35,10.157,0xa29580)
      for(const x of [-7.715,8.221])room(x,-3.853,3.744,3.044,1.462)
      return
    case 'officeEnd':
      patch(-.92,-1.387,13.783,3.665,0x79716b)
      room(-6.55,-1.39,3.419,3.878,1.204)
      return
    case 'deepWings':
      if(id==='103640952'){
        for(const x of [-15.526,-6.004,6.166,15.882])room(x,-4.705,3.577,4.013,1.478)
        m.box(.035,.078,1.273,42.781,.265,.219,shade(wall,.712),Skin.render)
      }else{
        for(const x of [-24.225,.128,24.555])room(x,-5.772,4.037,4.295,1.696)
        for(const x of [-17.798,.082,17.863])room(x,-.776,3.865,3.15,.896,0x7d7168)
        patch(-17.746,-5.27,7.532,5.681,0x615952)
      }
  }
}

// Stacked openwork panels over one entrance on each north return.
// The grade at the threshold can be a full storey above the lower side.
export function stairScreens(m:Model,b:Block,e:Block['edges'][number],wall:number){
  const {pitch:p,h,y}=b
  const ground=(x:number)=>b.relief.meshHeight(...e.frame.world(x,.421))
  const base=Math.max(ground(-1.187),ground(0),ground(1.187))+.068
  const edge=shade(wall,.731)
  m.box(0,b.low-.73,.057,2.94,h-b.low+1.057,.178,wall,Skin.render)
  m.box(0,base-.833,.242,2.41,.89,.586,0xa49b89,Skin.granite)
  m.wall(0,base,.152,2.165,2.452,0x534d43)
  m.wall(0,base+.103,.181,1.912,2.27,0x40554a,Skin.metal)
  m.box(0,base+2.412,.502,3.11,.168,1.083,edge)
  for(let i=1;i<b.floors;i++){
    const bottom=y+i*p+.173
    if(bottom<base+2.618)continue
    m.wall(0,bottom,.161,1.943,p-.443,edge)
    m.wall(0,bottom+.105,.185,1.76,p-.65,wall,Skin.screen,2.12,p-.597)
    m.box(0,bottom-.041,.215,2.216,.121,.211,shade(wall,.914))
  }
  m.detail(()=>{
    m.wall(0,base+.099,.192,.051,2.269,0x282c29)
    for(const side of [-1,1]){
      m.box(side*1.471,b.low,.194,.148,h-b.low,.247,shade(wall,.87),Skin.render)
      m.box(side*.494,base+1.584,.213,.771,.594,.088,0x363e36,Skin.grille)
      windowGuards(m,b,e,side)
    }
  })
}

// The square grille of a room is carried by a short projecting angle
// frame. Vary the overhangs independently of the common stair screen.
function windowGuards(m:Model,b:Block,e:Block['edges'][number],side:number){
  const x=side*e.width/3,w=.512*e.width/3+.167
  const {pitch:p,h,y}=b,col=0x5b584e
  const ground=highestGround(b,e,x,w*.522)
  const offset=Math.round(Math.abs(e.frame.x*.5+e.frame.z))+side
  if(side===1){
    const u=e.width/2-.182
    m.beam([u,ground-.749,.112],[u,h-.089,.112],.05,0x928474)
  }
  for(let i=0;i<b.floors;i++){
    const sill=y+(i+.278)*p,top=sill+p*.526
    if(sill<ground+.245)continue
    const turn=Math.abs(offset+3*i)%7
    if(turn<5){
      const z=.309+.067*(turn%2)
      m.box(x,sill-.089,z*.489,w+.179,.096,z+.137,col)
      m.box(x,top+.069,z*.555,w+.262,.085,z+.158,turn===4?0x74858b:0x837363,Skin.sheet)
      for(const k of [-1,1]){
        m.box(x+k*w*.5,sill-.014,z,.039,top-sill+.123,.052,col)
        m.wall(x,sill+(top-sill)*(.5+k*.219),z+.022,w,.034,col)
      }
      for(let j=-5;j<=5;j++)m.wall(x+w*j/12,sill,z,.027,top+.072-sill,0x716b5e)
    }
    if((turn===4||turn===0||turn===6)&&sill>ground+.939){
      const z=turn===6?.194:.24,u=x+side*.238
      m.box(u,sill-.745,z,.824,.537,z*2+.012,0xb0a99b)
      m.wall(u,sill-.741,z*2+.023,.807,.517,0xd0c7b6,Skin.compressor,1,1)
    }
  }
}
