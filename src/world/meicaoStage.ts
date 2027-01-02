import { meiBackdrop } from './meiBackdrop.ts'
import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { meiStage as s, stageRise, paving, stageFoot, stageWidthAt } from './meicaoPlan.ts'

const wall=0xe4dece,base=0x747b80,cap=0xe6e0d4
const apron=12.387,screen=s.curtain,soffit=10.746,front=s.edge-.071
const wingTop=13.532,back=-10.79,gable=6.526,wide=12.509

// Slots above and below a single narrow stair window. The suspended
// cabinets are angled away from each other under the front beam.
function wings(m:Model){
  const wing=s.shell-s.half,d=front-s.wing
  for(const sign of sides){
    const x=sign*(s.shell+s.half)/2
    m.box(x,-.86,front-d/2,wing,wingTop+.769,d,wall,Skin.render,.813,true)
    m.box(x,-.043,front-d/2,wing+.017,1.219,d+.034,base,Skin.render)
    m.box(x,wingTop-.12,front-d/2,wing+.157,.139,d+.115,cap)
    m.at(x,0,front,0,()=>{
      for(const y of [2.431,4.604,6.814,8.322,10.803,12.969])m.wall(0,y,.024,wing,.028,0xf2eedf)
      const u=sign*(15.108-Math.abs(x))
      for(const y of [3.486,10.88]){
        m.wall(u,y,.037,1.063,1.117,0x21282c)
        for(let j=0;j<6;j++)m.box(u,y+.034+.207*j,.097,1.238,.053,.326,0x7c7b78)
      }
      m.wall(u,6.799,.044,.896,1.713,0xe1e0d5)
      m.wall(u,6.926,.069,.67,1.481,0x394650,Skin.glass,1,1)
      m.box(u,6.677,.096,.961,.084,.347,0xaca696)
    })
    m.at(sign*12.296,0,9.823,sign*.356,()=>{
      m.box(0,4,0,2.381,6.874,1.428,0x93a2a9,Skin.render,.831)
      m.box(-sign*.731,3.70,.107,.398,.947,1.794,0x67737a,Skin.render)
    })
    // Each speaker hangs by a metal bracket. Below the large upper
    // cabinet are three slightly tilted line-array elements.
    m.at(sign*11.718,0,11.132,-sign*.259,()=>{
      m.box(0,8.842,0,.792,1.186,.773,0x22242a)
      m.wall(0,8.876,.393,.726,1.118,0x31343b,Skin.louver)
      for(const u of [-.211,.211])m.box(u,10.011,0,.051,.787,.074,0x242529)
      for(let j=0;j<3;j++){
        m.box(0,8.39-j*.432,-.018*j*j,.79,.412,.704,0x1f242b)
        m.wall(0,8.417-j*.432,.36-.018*j*j,.714,.363,0x34363a,Skin.louver)
      }
    })
    sideWing(m,sign)
  }
}

function sideWing(m:Model,sign:number){
  const a=(back+s.wing)/2,b=s.wing-back,e=(wide+s.shell)/2,f=s.shell-wide
  const x=sign*s.shell
  // Four recessed bays behind the taller returns. Deep fins stand in
  // front of both floors and the service doors face out from the wings.
  m.box(sign*(e-.651),-.287,a,f-1.297,10.211,b,wall,Skin.render)
  m.platform(sign*e,9.802,a,f,1.119,b,0xd2caba,Skin.render,0x938e7d,Skin.membrane)
  m.box(sign*e,9.541,a,f,.326,b,0xb3a998,Skin.render)
  m.box(sign*e,4.098,a,f,.765,b,0xd4c8af,Skin.render)
  m.at(x,0,a,sign*Math.PI/2,()=>{
    line(5,b-.192,u=>m.box(u,.073,-.763,.233,9.691,1.505,0xddd7c8,Skin.render))
    line(4,b*.75,(u,i)=>{
      const exit=i===1
      m.wall(u,exit?.131:1.288,-1.289,1.855,exit?3.077:2.039,0x3e4443,Skin.glass,2,2)
      m.wall(u,5.519,-1.289,1.709,2.761,0x435157,Skin.glass,2,2)
      if(!exit)m.box(u,1.213,-1.17,2.043,.082,.44,0x958978)
      m.box(u,5.431,-1.141,2.019,.103,.53,0x877e74)
      m.box(u,8.34,-.734,b/4,.167,1.139,cap)
    })
    const z=-sign*(b/2+(front-s.wing)/2)
    m.wall(z,2.319,.032,1.068,9.534,0x707678,Skin.louver)
    for(const u of [-.431,-.147,.146,.425])m.box(z+u,2.327,.091,.062,9.527,.091,0xbab8ae)
  })
}

function proscenium(m:Model){
  // The curtain hangs at the front of the stage. The printed daytime
  // backdrop is set back, with a separate doorway at the left.
  const rear=s.back
  m.box(0,-.86,(back+rear)/2,2*wide,soffit+.861,rear-back,0x8f8375,Skin.render,.71,true)
  m.box(0,.023,back,2*wide,1.074,.126,base)
  for(const side of sides){
    m.box(side*(wide+9.376)*.5,0,(screen+rear)/2,wide-9.376,soffit,screen-rear,0x948677,Skin.render)
    m.box(side*9.165,s.top,(rear+screen)/2,.337,7.017,screen-rear,0x282326)
  }
  m.box(0,-.457,(s.edge+rear)/2,2*s.half,s.top+.298,s.edge-rear,base)
  m.box(0,s.top-.177,(s.edge+rear)/2,2*s.half,.177,s.edge-rear,0x8c7161,Skin.decking)
  m.box(0,s.top+6.721,(screen+rear)/2,18.758,soffit-s.top-6.721,screen-rear,0x282226)
  m.wall(-8.022,s.top,rear+.033,1.571,2.516,0x2d2523,Skin.panel)
  m.wall(.7,s.top+.059,rear+.378,16.129,6.616,0xb3aba3)
  m.label(.7,s.top+3.371,rear+.415,16.129,6.616,'武汉大学 · 自强 弘毅 求是 拓新','#762b32','#d7d3cc',undefined,meiBackdrop)
  m.box(-.028,s.top,rear+1.162,3.049,.917,1.132,0x674335,Skin.decking)
  // A narrow tied waist on each curtain and full-height pleats above.
  const rows=[[0,.689],[1.346,.487],[2.021,.794],[5.871,1.452],[8.157,1.71]]
  for(const sign of sides){
    const point=(i:number,j:number):V3=>[
      sign*(9.356-rows[i][1]*(.5-sign*(j/14-.5))),s.top+rows[i][0],screen+.151+.095*(j%2)]
    for(let i=1;i<rows.length;i++)for(let j=0;j<14;j++){
      m.quad(point(i-1,j),point(i-1,j+1),point(i,j+1),point(i,j),j%2?0x84202a:0xa32f39)
    }
    m.wall(sign*9.091,s.top+1.325,screen+.271,.517,.047,0xd3ad59)
  }
  m.box(0,s.top+6.812,screen+.114,18.767,1.936,.174,0x272425)
  m.box(0,s.top+8.078,screen+.169,18.761,.564,.197,0x992e35,Skin.louver)
}

// In profile the high gable starts several metres behind the flat apron.
// Stand the raised coping above both the roof and its horizontal stripe.
function roof(m:Model){
  const top=17.664,ridge=18.743,half=13.684,low=13.559
  m.platform(0,soffit,(apron+s.wing)/2,2*half,low-.15-soffit,apron-s.wing,
    wall,Skin.render,0x77736d,Skin.membrane)
  m.quad([-half,soffit,s.wing],[half,soffit,s.wing],[half,soffit,apron],[-half,soffit,apron],0xaea390)
  m.box(0,11.693,apron+.027,2*half+.063,.31,.122,0x434649)
  m.box(0,low-.173,apron-.071,2*half+.091,.178,.232,cap)
  m.box(0,soffit,(gable+back)/2,2*wide,top-soffit,gable-back,wall,Skin.render)
  m.tri([-wide,top,gable],[wide,top,gable],[0,ridge,gable],wall,Skin.render)
  m.tri([wide,top,back],[-wide,top,back],[0,ridge,back],wall)
  for(const sign of sides){
    const l=sign<0?-wide:0,r=sign<0?0:wide,a=sign<0?top:ridge,b=sign<0?ridge:top
    m.quad([l,a,gable],[r,b,gable],[r,b,back],[l,a,back],0x555251,Skin.membrane,wide,gable-back)
    m.beam([l,a,gable],[r,b,gable],.111,0xdcd8cd,5)
    m.beam([l,a,back],[r,b,back],.126,0xa19f93,5)
    m.box(sign*half,low-.161,(apron+s.wing)/2,.173,.162,apron-s.wing,cap)
    m.box(sign*12.348,soffit-.579,10.718,.529,.658,3.215,cap)
    m.box(sign*13.953,soffit-.109,10.279,.77,.173,2.51,0xded9cb)
  }
  m.detail(()=>{
    line(6,18.023,x=>{
      m.quad([x-.725,soffit-.006,8.678],[x+.725,soffit-.006,8.678],[x+.725,soffit-.006,10.486],[x-.725,soffit-.006,10.486],0x8e8275)
      m.box(x-.679,soffit-.092,9.598,.099,.105,1.863,0x897d71)
    })
  })
}

function stair(m:Model) {
  for(let i=0;i<s.steps;i++){
    const a=s.edge+i*s.run,b=s.edge+(i+1)*s.run
    const y=s.top-i*stageRise,u=stageWidthAt(a),v=stageWidthAt(b)
    m.quad([-v,y,b],[v,y,b],[u,y,a],[-u,y,a],0x9b9e9f,Skin.granite,u+v,s.run)
    m.wall(0,y-stageRise,b,2*v,stageRise,base,Skin.granite,2*v,stageRise,.724)
    m.wall(0,y-.016,b+.002,2*v,.016,0xa1afbc)
  }
  for(const sign of sides){
    const a=front+.015,b=stageFoot,l=sign*s.half,r=sign*s.outer
    const out=sign*s.cheek,h=s.top+.599,k=.779
    const face=(a:V3,b:V3,c:V3,d:V3,color:number)=>{
      if(sign>0)m.quad(a,b,c,d,color)
      else m.quad(d,c,b,a,color)
    }
    face([r,h,b],[out,k,b],[out,k,a],[l,h,a],cap)
    face([r,paving,b],[out,paving,b],[out,k,b],[r,h,b],wall)
    face([out,paving,b],[out,paving,a],[out,k,a],[out,k,b],wall)
    face([l,paving,a],[r,paving,b],[r,h,b],[l,h,a],0xd3caba)
  }
}

export function stage(m:Model) {
  wings(m)
  proscenium(m)
  roof(m)
  stair(m)
}
