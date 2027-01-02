import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { STADIUM } from '../src/world/sites.ts'
import { doors } from '../src/world/collegeSites.ts'
import { lida } from '../src/world/lidaPlan.ts'
import { maple, court, study, shop, store } from '../src/world/mapleDiningPlan.ts'
import { Navigation } from '../src/navigation.ts'
import { place, places } from '../src/places.ts'
import { LIBRARY, Relief } from '../src/world/terrain.ts'
import { artsPlan, lawPlan } from '../src/world/lionPlan.ts'
import { WalkingSurface } from '../src/world/walking.ts'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const relief=new Relief(read('relief.bin'))
const surface=new WalkingSurface(relief,JSON.parse(read('campus.json')))

test('所有地标和局部特写在底部卡片、侧栏和横竖屏切换临界尺寸下都高于地表',()=>{
  try {
    for(const [w,h] of [[320,568],[331,920],[375,667],[390,844],[430,932],[458,470],
      [460,550],[480,796],[600,760],[760,550],[760,551],[760,1000],[761,551],[768,768],
      [820,1180],[731,342],[667,375],[854,480],[884,411],[1024,768],[1194,832],
      [1280,800],[1366,768],[1536,864],[1920,1200],[2560,1080]]){
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400)
      const nav=new Navigation(cam,relief,surface)
      for(const p of places){
        const views=p.detail?[null,p.detail,...p.detail.parts??[]]:[null]
        for(const v of views){
          nav.visit(p,false,v?.slug)
          nav.advance(performance.now())
          const {x,y,z}=cam.position
          const key=`${w}×${h} ${p.id}/${v?.slug??''}`
          assert.ok(y-relief.meshHeight(x,z)>1.21,key)
          assert.ok(cam.fov>8&&cam.fov<=84&&cam.projectionMatrix.elements.every(Number.isFinite),key)
          if(v?.maxRange)assert.ok(nav.pose.range<=v.maxRange+.05||cam.fov>=83.99,key)
          if(v){
            const lower=w<=760&&h>550||w<460
            const frame=lower||w/h<1.17?v.portrait:undefined
            const c=new Vector3(...(frame?.target??v.target)).project(cam)
            const u=(c.x+1)*w/2,t=(1-c.y)*h/2
            const panel=lower?0:h<=550?224:w<=850?246:w<=1080?267:309
            const base=lower?h-Math.min(h*.64,h<=700?268:326):h-Math.min(h*.27,114)
            assert.ok(c.z<1&&c.z> -1&&u>=panel&&u<w-42&&t>39&&t<base,key+' 取景中心 '+[u,t])
          }
        }
      }
    }
  } finally {
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('竖屏从卓尔北门起步，左侧花带和右侧踏步同时可见',()=>{
  const point=place('zall')
  const {start}=point.detail.parts.find(v=>v.slug==='north')
  for(const [w,h] of [[360,800],[375,844],[390,844],[430,932],[1440,900]]){
    const cam=new PerspectiveCamera(35,w/h,.45,6400),nav=new Navigation(cam,relief,surface)
    nav.toggleWalk(point,false,start)
    nav.advance(performance.now())
    assert.ok(nav.walking&&cam.fov<=93)
    for(const p of [[35.416,.869,-86.411],[35.419,2.126,-83.88],[35.714,5.621,-71.289],[29.812,.261,-87.129]]){
      const v=new Vector3(...STADIUM.point(...p)).project(cam)
      assert.ok(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<.71,[w,h,p,v.toArray()].join(' '))
    }
    nav.zoom(1.74)
    nav.advance(performance.now())
    assert.ok(cam.fov<=(w<h?93:83))
  }
})

test('说明卡换行后，鲲鹏侧影和头尾、礼堂门匾和檐角等近景均避开遮挡',()=>{
  try {
    for(const [w,h,card] of [[320,568,297],[375,667,278],[390,844,349],[430,932,329],[460,550,0],
      [768,768,0],[818,392,0],[1366,768,0]]){
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400)
      const nav=new Navigation(cam,relief,surface)
      for(const [id,slugs] of [['kunpeng',['profile','head','crest','wings','plumes','scales','tail','fin','wave']],['club',['tablet','window','finial','name','beasts','dining',
          'approach','fan','steps','sashes','north','stair','gold','lattice','vents','west','under','kitchen','roof']],
        ['teaching1',['plates','panels','bars']],['teaching2',['plates','petals']],['teaching6',['plate','glass','lobby']],
        ['teaching3',['plate','doors','light','steps','screen','wing']],
        ['teaching4',['tablet','drips','corner','octagon','steps','ramps']],
        ['teaching5',['sign','gilt','doors','gallery','deck','shaft','bridge']],
        ['wanlin',['folds','mark','east','glass','entry','doors','wing','steps','south']],['dorm',['tiles','beasts']],['pavilion',['leaf','ridge','tiles','rafters']],['tower',['eaves','lantern']]]){
        for(const slug of slugs){
          let inset=card?card-41:0
          nav.cardInset=()=>inset
          nav.visit(place(id),false,slug)
          inset=card
          nav.fit()
          nav.advance(performance.now())
          const v=nav.detail
          for(const point of v.portrait?.frame??v.frame){
            const p=new Vector3(...point).project(cam),x=(p.x+1)*w/2,y=(1-p.y)*h/2
            const edge=card?0:h<=550?224:w<850?246:308
            const bottom=card?h-card:h-(h<=550?74:w<850?100:124)
            assert.ok(x>edge&&x<w-42&&y>48&&y<bottom,
              `${w}×${h} ${id}/${slug} (${x},${y})`)
          }
        }
      }
    }
  } finally {
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('各地标和所有可直接进入步行的近景都有站立面，起点不在座椅或栏杆内',()=>{
  const blocked=[]
  for(const p of places){
    const views=p.detail?[p.detail,...p.detail.parts??[]]:[]
    for(const v of [null,...views]){
      const entry=v?v.start:p
      if(!entry)continue
      if(!Number.isFinite(surface.floor(...entry.walk)))blocked.push(p.id+'/'+(v?.slug??'walk'))
    }
  }
  assert.deepEqual(blocked,[])
})

test('手机竖屏下门额、竖牌和展厅入口都能看到题字的首尾',()=>{
  const atMaple=(u,y,v)=>{
    const [x,z]=maple.world(u,v)
    return [x,y+court,z]
  }
  // Independent endpoints of the lettering, not the centre of the camera's framing box.
  const labels=[
    ['lida','entrance',[-4.528,-3.97].map(u=>lida.point(u,2.212,5.305))],
    ['fengyuan','plaque',[-7.447,-2.772].map(v=>atMaple(-43.814,study+3.109,v))],
    ['fengyuan','shops',[-2.556,2.556].map(u=>atMaple(store.x+u,shop+3.132,store.z+.243))],
    ['economics','canopy',[-51.436,-36.775].map(x=>doors.economics.site.point(x,7.451,14.204))],
    ['hongyi','glass',[-4.076,4.076].map(x=>doors.hongyi.point(x,4.239,.17))],
    ['information','plaque',[-16.469,-9.483].map(z=>doors.information.site.point(-32.91,13.121,z))
      .concat([4.968,8.919].map(y=>doors.information.site.point(-32.949,y,-8.849)))],
  ]
  try{
    for(const [w,h,card] of [[320,568,293],[375,667,279],[390,844,351],[430,932,331]]){
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400)
      const nav=new Navigation(cam,relief,surface)
      nav.cardInset=()=>card
      for(const [id,slug,points] of labels){
        nav.visit(place(id),false,slug)
        nav.advance(performance.now())
        for(const v of points){
          const p=new Vector3(...v).project(cam)
          const x=(p.x+1)*w/2,y=(1-p.y)*h/2
          assert.ok(Math.abs(p.z)<1&&x>7&&x<w-52&&y>57&&y<h-card,
            `${w}×${h} ${id}/${slug} 题字端点 ${x},${y}`)
        }
      }
    }
  }finally{
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('窄屏取景保留原观察点，换向或步行时清除偏移，返回时恢复近景',()=>{
  const camera=new PerspectiveCamera(35,1,.45,6400)
  const nav=new Navigation(camera,relief,surface)
  try {
    for(const [w,h,l,r,t,b,views] of [
      [320,568,0,267,55,294,['computer/tower','library/door']],
      [390,844,0,337,55,502,['songyuan/south']],
      [460,550,224,411,46,476,['admin/entry','advanced/court','meicao/stage','songyuan/south']],
      [767,568,246,706,62,469,['admin/entry']],
    ])for(const key of views){
      const [id,slug]=key.split('/'),p=place(id)
      const resize=(x,y,card=0)=>{
        Object.assign(globalThis,{innerWidth:x,innerHeight:y})
        camera.aspect=x/y
        nav.cardInset=()=>card
        nav.clearFrame=()=>[(l+5)/w,(w-r+5)/w,(t+5)/h,(h-b+5)/h]
      }
      resize(w,h,h-b)
      nav.visit(p,false,slug)
      nav.advance(performance.now())
      const v=nav.detail,view=w/h<1.17&&v.portrait||v
      const check=()=>{
        assert.ok(camera.view?.enabled,key)
        assert.ok(camera.position.distanceTo(new Vector3(...view.eye))<1e-6,key)
        assert.ok(camera.fov<=108.001&&camera.fov>8,key)
        for(const a of view.frame??v.frame){
          const pt=new Vector3(...a).project(camera),x=(pt.x+1)*w/2,y=(1-pt.y)*h/2
          assert.ok(x>=l+4&&x<=r-4&&y>=t+4&&y<=b-4,key+' '+[x,y])
          assert.ok(pt.unproject(camera).distanceTo(new Vector3(...a))<1e-5,key)
        }
      }
      check()
      nav.toggleWalk(p,false,v.start)
      nav.advance(performance.now())
      assert.ok(nav.walking&&!camera.view?.enabled,key)
      nav.toggleWalk(undefined,false)
      nav.advance(performance.now())
      check()
      resize(1344,837)
      nav.clearFrame=undefined
      nav.fit()
      nav.advance(performance.now())
      assert.ok(!camera.view?.enabled,key)
    }
  } finally {
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('券拱、红窗、巷内院楼与临街立面固定观察点，转屏后相机不退进台阶或对面的楼里',()=>{
  const constrained=[
    'dorm/alley','dorm/arch','dorm/window','dorm/avenue','dorm/fret','law/door','law/corner','law/foot','law/brick','law/cypress',
    'arts/cypress','arts/tiles','teaching3/entry','teaching3/east',
    'yugang/entry','yugang/passage','chemistry/sign','chemistry/balcony','chemistry/hall','chemistry/lights','languages/entry','marxism/court',
    'lingbo/gate','songyuan/tianyuan','arts/pier','law/marker',
    'chemistry/west','zhenhua/corner','journalism/slats','languages/casement','lawschool/landing',
    'economics/rows','economics/shade','information/insignia','information/course','mountain/station',
    'zall/north','gym/gable','socialresearch/plots','guiyuan/ridge','guiyuan/seven','teaching4/octagon','butterfly/scroll',
  ]
  try{
    for(const [w,h,left,right,top,bottom] of [
      [320,568,0,267,55,268],[331,920,0,278,55,574],[390,844,0,337,55,491],
      [460,550,224,411,46,476],[760,551,0,707,55,281],[1344,837,308,1267,71,710],
    ]){
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400),nav=new Navigation(cam,relief,surface)
      const lower=w<=760&&h>550||w<460
      nav.cardInset=()=>lower?h-bottom:0
      nav.clearFrame=()=>[(left+5)/w,(w-right+5)/w,(top+5)/h,(h-bottom+5)/h]
      for(const key of constrained){
        const [id,slug]=key.split('/')
        nav.visit(place(id),false,slug)
        nav.advance(performance.now())
        const v=nav.detail,view=(lower||w/h<1.17)&&v.portrait||v
        assert.ok(cam.position.distanceTo(new Vector3(...view.eye))<1e-6,key)
        for(const a of view.frame??v.frame){
          const q=new Vector3(...a).project(cam),x=(q.x+1)*w/2,y=(1-q.y)*h/2
          assert.ok(x>=left&&x<=right&&y>=top&&y<=bottom,`${w}×${h} ${key} (${x},${y})`)
        }
      }
    }
  }finally{
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})

test('从题字、院史碑和脊心进入步行，窄屏下仍能读到碑面两端及回钩',()=>{
  const labels=[
    [artsPlan,'arts','door',-1.54,1.54,2.243,20.556],
    [artsPlan,'arts','marker',10.366,11.911,1.02,24.23],
    [artsPlan,'arts','sign',-1.337,1.264,3.716,20.556],
    [lawPlan,'law','marker',-7.506,-5.836,1.03,23.77],
    [lawPlan,'law','hook',-2.464,2.464,18.096,14.582],
    [lawPlan,'law','door',-1.93,1.93,1.94,20.276],
  ]
  try{
    for(const [w,h] of [[320,568],[331,920],[390,844],[430,932],[1280,720]]){
      Object.assign(globalThis,{innerWidth:w,innerHeight:h})
      const cam=new PerspectiveCamera(35,w/h,.45,6400),nav=new Navigation(cam,relief,surface)
      for(const [plan,id,slug,left,right,y,z] of labels){
        const p=place(id)
        nav.visit(p,false,slug)
        nav.advance(performance.now())
        nav.toggleWalk(p,false,nav.detail.start)
        nav.advance(performance.now())
        assert.ok(nav.walking&&cam.fov<=93)
        for(const u of [left,right]){
          const [x,v]=plan.frame.world(u,z)
          const q=new Vector3(x,y+LIBRARY,v).project(cam)
          assert.ok(Math.abs(q.x)<.969&&Math.abs(q.y)<.73&&Math.abs(q.z)<1,
            `${w}×${h} ${id}/${slug} ${q.toArray()}`)
        }
      }
    }
  }finally{
    delete globalThis.innerWidth
    delete globalThis.innerHeight
  }
})
