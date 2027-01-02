import test from 'node:test'
import assert from 'node:assert/strict'
import { close, probe } from './measure.mjs'
import { frontParapet, brow, wingParapet } from '../src/world/libraryParapet.ts'
import { northWall } from '../src/world/libraryNorth.ts'
import { redDoors } from '../src/world/libraryDoor.ts'
import { libraryRidge } from '../src/world/libraryRidge.ts'
import { libraryGable } from '../src/world/libraryGable.ts'
import { libraryLantern } from '../src/world/libraryLantern.ts'
import { libraryPlan } from '../src/world/lionPlan.ts'
import { place } from '../src/places.ts'

const ridge=probe(m=>libraryRidge(m,libraryPlan.ridge))

test('七环宝顶中段最宽，环间向内收，金属顶盖下留孔，细杆偏在一侧',()=>{
  const lips=[.427,.503,.559,.583,.579,.562,.537]
  for(const [i,r] of lips.entries()){
    const h=1.069+.2765*i
    close(ridge.z(0,h-.022),r,.007)
    // Pass between webs rather than through the front strut.
    const p=ridge.z(.122,h+.128)
    assert.ok(p>0&&Math.hypot(.122,p)<r-.042)
  }
  close(ridge.y(0,0),3.612)
  close(ridge.z(0,3.283),.504,.017)
  assert.ok(ridge.z(.143,3.283)<.386)
  assert.ok(ridge.z(0,3.469)>.529)
  assert.ok(ridge.y(.845,.121)>3.56)
  assert.ok(ridge.y(-.845,.121)<1)
})

test('方座两侧有素面、回纹和阶梯形脊端，金属线从上方经过',()=>{
  for(const s of [-1,1]){
    assert.ok(ridge.z(.437*s,.169)>.374)
    assert.ok(ridge.z(1.53*s,.31)<.24)
    assert.ok(ridge.z(2.94*s,.316)>.312)
    assert.ok(ridge.y(3.89*s,0)>1.472)
    assert.ok(ridge.y(4.12*s,0)>1.3)
    assert.ok(ridge.y(4.58*s,0)<1.22)
  }
})

test('山花两边开四排方格，中柱和窗边凸出玻璃，斜边下仍有三角窗',()=>{
  const half=libraryPlan.ridge
  const h=3.42
  const wall=probe(m=>libraryGable(m,half,0,x=>h*(1-x/half)))
  for(let j=0;j<5;j++){
    const y=.318+h*.145*(j+.5)
    const centre=wall.z(0,y)
    for(const s of [-1,1]){
      for(let i=0;i<4-j;i++){
        const light=wall.z(s*(i+.5)*.501,y)
        assert.ok(light>half-.471&&light<centre-.099)
        assert.ok(wall.z(s*i*.501,y)>light+.084)
      }
      const small=wall.z(s*((4-j)*.501+.122),y-.123)
      assert.ok(small>half-.491&&small<centre-.054)
    }
  }
})

test('五个开间对应五扇高窗，四根圆柱托起窗上横枋，斗拱居柱上',()=>{
  const tower=probe(libraryLantern)
  const pitch=12.368/5
  for(let i=-2;i<=2;i++){
    const x=i*pitch
    const glass=tower.z(x,3.937,15)
    const sill=tower.z(x,3.201,15)
    assert.ok(sill-glass>.245)
    assert.ok(tower.z(x,5.486,15)<10.28)
    if(i===2)continue
    const column=x+pitch/2
    assert.ok(tower.z(column,3.973,15)>glass+.29)
    assert.ok(tower.z(column,5.632,15)>11)
  }
  for(const slug of ['crown','ridge','gable','lantern']){
    const v=place('library').detail.parts.find(p=>p.slug===slug)
    assert.ok(v?.start&&v.portrait)
  }
})

test('前坡素面两边的回纹互为镜像，长槽两端折下，侧翼接着另一道石脊',()=>{
  const wall=probe(frontParapet)
  const wing=probe(m=>wingParapet(m,4.761,0))
  const depth=(x,y)=>wall.z(x,brow.y+y)-brow.z
  for(const s of [-1,1]){
    close(depth(s*1.45,.651),.12)
    close(depth(s*2.111,.655),.031,.006)
    close(depth(s*2.111,.534),.104,.006)
    close(depth(s*2.302,.655),.104,.006)
    assert.ok(depth(s*2.529,.474)>depth(s*3.162,.474)+.032)
    close(depth(s*8.483,.367),.033,.004)
    for(const x of [14.054,14.912])close(depth(s*x,.654),.031,.006)
    assert.ok(wing.y(s*4.76,0)>wing.y(0,0))
    assert.ok(wing.z(s*4.541,.364)>wing.z(s*2.947,.364)+.045)
  }
  close(wall.y(0,brow.z),13.984)
})

test('北面五扇小窗露在瓦篷与低屋面之间，靠书库的短坡高于低檐',()=>{
  const rear=probe(northWall)
  for(let n=-2;n<=2;n++){
    const x=n*5.317/4
    close(rear.z(x,9.276),.466)
    assert.ok(rear.y(x,.953,9.276)<7.82)
    assert.ok(rear.y(x,.953,9.276,1)>9.832)
  }
  for(const s of [-1,1])assert.ok(rear.y(s*10.93,3.539)>rear.y(s*8.71,3.539)+2.74)
})

test('铜牌安在石框上，人物和两扇透花格在石框之后',()=>{
  const door=probe(redDoors)
  const z=(x,y)=>door.z(x,libraryPlan.step+y)-libraryPlan.mainDoor
  close(z(0,3.434),.111)
  for(const s of [-1,1]){
    close(z(s*1.328,2.207),.059)
    close(z(s*.709,2.567),-.176)
    assert.ok(z(s*1.231,2.544)<-.112)
  }
  close(z(0,2.592),-.131)
  const parts=place('library').detail.parts
  for(const slug of ['return','brow','north','filigree']) {
    const v=parts.find(p=>p.slug===slug)
    assert.ok(v.lookout&&v.start&&v.portrait)
  }
})
