import { mottoBed } from './world/mottoPlan.ts'
import { customFootprints, villaIds, TOWER, type CampusData } from './world/terrain.ts'
import { KUNPENG, extraBeds, landings, flights, groundPoint, squareBeds } from './world/kunpengPlan.ts'
import { mountainPath, villaPath } from './world/grounds.ts'
import { TAU, type V2 } from './world/math.ts'
import { type Navigation } from './navigation.ts'
import { places, namedView, type Place } from './places.ts'
import { exitA, shafts } from './world/xiaohongshanPlan.ts'
import { radius as tankRadius } from './world/towerPlan.ts'
import { villaOutlines, villaAnnexes } from './world/villaOutlines.ts'
import { buildingOutline } from './world/wingPlan.ts'
import { streetPlan } from './world/streetPlan.ts'
import { dormOutline } from './world/songDormPlan.ts'
import { formerEight, formerEleven, dorm14Plan } from './world/songFourteenPlan.ts'
import { buildingModel } from './world/contextPlan.ts'

const waterTower=Array.from({length:8},(_,i)=>{
  const a=TAU*(i+.5)/8
  return TOWER.world(tankRadius*Math.sin(a),tankRadius*Math.cos(a))
})
const s=Math.sin(.222),c=Math.cos(.222)
const northUp=(x:number,z:number):V2=>[x*c+z*s,z*c-x*s]
// North-up coordinates. A closer map keeps small adjoining courtyards
// distinguishable on a phone, especially the three wings of Zhenhua Hall.
const campusCenter:V2=[60,269]
const campusSize:V2=[1920,1580]
const regions:Record<NonNullable<Place['district']>,V2>={west:[-348,453],middle:[352,258],east:[685,128]}
const regionSize:V2=[1200,988]
const schools:Record<string,V2>={
  leijun:[18,69],hongyi:[21,85],computer:[19,15],yugang:[26,31],chemistry:[31,43],
  zhenhua:[34,71],history:[33,57],philosophy:[57,60],physics:[81,77],advanced:[40,90],biology:[62,85],
  journalism:[67,28],humanities:[68,43],marxism:[63,59],sociology:[69,13],
  specimen:[46,12],durham:[29,21],banshan:[32,75],aais:[69,76],guoxue:[76,91],languages:[43,36],
  lawschool:[45,59],economics:[76,47],information:[91,79],international:[65,68],socialresearch:[72,17],
}

// Searches can mix all four lists. Keep numbers separated while drawing
// a leader back to the original coordinates for each displaced point.
function freePosition(anchor:V2,used:V2[]):V2 {
  for(let ring=0;ring<=12;ring++){
    const n=1+ring*7
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      const x=anchor[0]+Math.cos(a)*ring*4.9,y=anchor[1]+Math.sin(a)*ring*5.92
      if(x<5||x>95||y<6||y>94||(x<12&&y<16)||(x>78&&y>86))continue
      if(used.every(([u,v])=>(x-u)**2+((y-v)*.823)**2>93))return [x,y]
    }
  }
  return anchor
}

export class CampusMap {
  private base=document.createElement('canvas')
  private mini:CanvasRenderingContext2D
  constructor(data:CampusData,private nav:Navigation,mini:HTMLCanvasElement) {
    const sheet=this.base
    sheet.width=2496
    sheet.height=2200
    const pen=sheet.getContext('2d',{alpha:false,willReadFrequently:true})!
    pen.fillStyle='#ebe6d8'
    pen.fillRect(0,0,sheet.width,sheet.height)
    pen.translate(1210,893)
    pen.rotate(-.222)
    pen.lineCap=pen.lineJoin='round'
    function outline(pts:V2[]) {
      pen.beginPath()
      for(const [x,z] of pts)pen.lineTo(x,z)
    }
    outline(data.campus)
    pen.fillStyle='#c8d9b4'
    pen.fill()
    pen.strokeStyle='#9db18c'
    pen.setLineDash([8,6])
    pen.lineWidth=2
    pen.stroke()
    pen.setLineDash([])
    for(const pts of [...data.lake,data.lingbo.beach,data.moon.bank]) {
      pen.fillStyle='#91c6c4'
      outline(pts)
      pen.fill()
    }
    outline(data.moon.island)
    pen.fillStyle='#7fa260'
    pen.fill()
    for(const area of [[465,725,1,.59],[657,722,.52,.63],[61,37,.59,.28]]){
      for(let j=4;j>=0;j--){
        pen.beginPath()
        pen.ellipse(area[0],area[1],(154+55*j)*area[2],(145+55*j)*area[3],-.17,0,TAU)
        pen.fillStyle='rgba(65,119,77,.095)'
        pen.strokeStyle='rgba(70,120,70,.18)'
        pen.lineWidth=1.55
        pen.fill()
        pen.stroke()
      }
    }
    const garden=data.garden
    for(const [p,tint] of [[garden.lawn,'#aaca8d'],[garden.forecourt,'#fffbee'],[garden.yard,'#a3b884']] as const){
      outline(p)
      pen.fillStyle=tint
      pen.fill()
    }
    for (const [name,p] of data.grounds) {
      outline(p)
      pen.fillStyle=name==='落英湖'?'#83bbb7':name==='九一二操场'?'#abc283':name==='plaza'?'#e3dbc4':'#cfc29f'
      pen.fill()
      if(name==='九一二操场'){
        pen.lineWidth=8
        pen.strokeStyle='#c19072'
        pen.stroke()
      }
    }
    outline(data.kunpeng.paving)
    pen.fillStyle='#f6efda'
    pen.fill()
    for(const [w,p] of data.roads) {
      if(w<2)continue
      outline(streetPlan(p))
      pen.lineWidth=w*1.31
      pen.strokeStyle=w<5?'#eef0dd':'#fffcf2'
      pen.stroke()
    }
    // Three access arms, two open pools and the short lookout, visible
    // even on the reduced walking map. Keep the centre of each pool clear.
    pen.beginPath()
    for(const ring of data.lingbo.deck){
      pen.moveTo(...ring[0])
      for(const p of ring.slice(1))pen.lineTo(...p)
      pen.closePath()
    }
    pen.strokeStyle='#5e9897'
    pen.lineWidth=6.5
    pen.stroke()
    pen.fillStyle=pen.strokeStyle='#fff5d9'
    pen.lineWidth=2.35
    pen.stroke()
    pen.fill('evenodd')
    for(const deck of landings){
      outline(deck.outline.map(p=>groundPoint(...p)))
      pen.fillStyle='#ebdfc9'
      pen.fill()
    }
    for(const f of flights) {
      outline([[f.left,f.foot],[f.right,f.foot],[f.right,f.head],[f.left,f.head]].map(([x,z])=>groundPoint(x,z)))
      pen.fillStyle='#c9b99f'
      pen.fill()
    }
    for(const bed of [...squareBeds(data.kunpeng.beds),...extraBeds.map(p=>p.map(v=>groundPoint(...v))),mottoBed,...garden.beds,garden.traffic_island,...garden.islands.map(([p])=>p)]){
      outline(bed)
      pen.fillStyle='#809f6a'
      pen.fill()
    }
    pen.fillStyle='#447473'
    pen.beginPath()
    pen.arc(KUNPENG.x,KUNPENG.z,3.32,0,TAU)
    pen.fill()
    for(const path of [mountainPath,villaPath]){
      outline(path)
      pen.lineWidth=5
      pen.strokeStyle='#fff6db'
      pen.stroke()
    }
    for(const [id,,p] of data.buildings){
      if(id===formerEleven)continue
      const footprint=id===formerEight?dorm14Plan:dormOutline(id,buildingOutline(id,p))
      outline(id==='1383210125'?waterTower:villaOutlines.get(id)??footprint)
      // Detached annexes and station shafts share the main building's fill.
      for(const hole of id===exitA?shafts:villaAnnexes.get(id)??data.courts[id]??[]){
        pen.closePath()
        pen.moveTo(...hole[0])
        for(const [x,z] of hole)pen.lineTo(x,z)
        pen.closePath()
      }
      // Share the historic models' footprints, including the two halls flanking the library.
      const historic=customFootprints.has(id)
      const name=data.buildingInfo[id]?.name??''
      const refined=buildingModel(id,name)!=='context'
      pen.fillStyle=historic?'#447473':villaIds.has(id)?'#a46b50':refined?'#5a867a':'#acac92'
      pen.fill('evenodd')
      pen.strokeStyle=historic?'#345f56':'#93977f'
      pen.lineWidth=1.07
      pen.stroke()
    }
    outline([[-119,92],[-54,82],[4,79],[117,79],[296,96]])
    pen.lineWidth=10
    pen.strokeStyle='#e49a93'
    pen.stroke()
    mini.width=366
    mini.height=236
    this.mini=mini.getContext('2d')!
  }
  update() {
    const focus=this.nav.focused
    const ctx=this.mini
    const [u,v]=northUp(focus.x,focus.z)
    const span=this.nav.walking?348:Math.min(1130,Math.max(550,this.nav.pose.range*2.57))
    ctx.fillStyle='#e8e3d2'
    ctx.fillRect(0,0,366,236)
    ctx.drawImage(this.base,1210+u-span/2,893+v-span*.3224,span,span*.6448,0,0,366,236)
    ctx.save()
    ctx.translate(183,118)
    ctx.rotate(-this.nav.compass*Math.PI/180)
    const grad=ctx.createRadialGradient(0,0,0,0,0,74)
    grad.addColorStop(0,'rgba(14,99,87,.66)')
    grad.addColorStop(1,'rgba(14,99,87,.0)')
    ctx.fillStyle=grad
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.arc(0,0,74,-2.27,-.87)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle='white'
    ctx.lineWidth=4.5
    ctx.fillStyle='#0b5d51'
    ctx.beginPath()
    ctx.moveTo(0,-20)
    ctx.lineTo(13,13)
    ctx.lineTo(0,8)
    ctx.lineTo(-13,13)
    ctx.closePath()
    ctx.stroke()
    ctx.fill()
    ctx.restore()
  }
  full(container:HTMLElement,results:Place[],onPoint:(x:number,z:number)=>void,district?:Place['district'],query='') {
    container.replaceChildren(document.createElement('canvas'))
    const region=district??(results.length&&results.every(p=>p.district===results[0].district)?results[0].district:undefined)
    const mixed=!region&&results.some(p=>p.group==='schools')
    const mapCenter:V2=region?regions[region]:mixed?[165,269]:campusCenter
    const extent=region?regionSize:campusSize
    const canvas=container.querySelector('canvas')!
    canvas.setAttribute('aria-label','武汉大学校本部地标分布图')
    canvas.width=extent[0]
    canvas.height=extent[1]
    const ctx=canvas.getContext('2d')!
    ctx.drawImage(this.base,1210+mapCenter[0]-extent[0]/2,893+mapCenter[1]-extent[1]/2,...extent,0,0,...extent)
    const percent=(x:number,z:number):V2=>{
      const [a,b]=northUp(x,z)
      return [50+(a-mapCenter[0])*100/extent[0],50+(b-mapCenter[1])*100/extent[1]]
    }
    const style=([x,y]:V2)=>'left:'+x+'%;top:'+y+'%'
    // Offset only the badges, retaining an accurate point on the ground plan.
    const callouts:Record<string,V2>={
      dorm:[43,42],library:[45,19],admin:[61,57],sakura:[52,46],science:[65,31],
      gym:[31,48],arts:[56,23],law:[35,29],club:[24,27],butterfly:[76,19],field:[63,44],
      lida:[48,86],hydraulics:[68,68],yage:[32,10],meicao:[47,58],gengzi:[37,86],
      tower:[90,64],villas:[88,82],pavilion:[34,60],lingbo:[92,13],kunpeng:[32,38],
      wanlin:[51,58],lake:[42,41],central:[49,76],zall:[12,48],ziqiang:[18,68],
      quad:[36,78],greenhouse:[32,61],guiyuan:[21,38],meiyuan:[64,68],
      teaching1:[59,57],teaching2:[40,34],teaching3:[23,28],teaching4:[47,54],
      teaching5:[34,67],teaching6:[24,47],urban:[58,19],
    }
    const groundPoint=(u:V2,v:V2)=>{
      const x=u[0]*canvas.width/100,y=u[1]*canvas.height/100
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(v[0]*canvas.width/100,v[1]*canvas.height/100)
      ctx.strokeStyle='#fffdee'
      ctx.lineWidth=9
      ctx.stroke()
      ctx.strokeStyle='#206353'
      ctx.lineWidth=4
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x,y,11,0,TAU)
      ctx.fillStyle='#105b4b'
      ctx.fill()
      ctx.strokeStyle='#fffdee'
      ctx.stroke()
    }
    ctx.save()
    ctx.scale(extent[0]/campusSize[0],extent[1]/campusSize[1])
    ctx.fillStyle='#28574c'
    ctx.beginPath()
    for(const [x,y] of [[115,116],[145,190],[115,167],[85,190]])ctx.lineTo(x,y)
    ctx.fill()
    ctx.font='bold 53px Georgia'
    ctx.textAlign='center'
    ctx.fillText('N',115,96)
    ctx.lineWidth=6
    ctx.strokeStyle='#28574c'
    // The two villa callouts occupy the southeast corner of the hill map.
    const scaleX=region==='middle'?196:1544
    ctx.beginPath()
    ctx.moveTo(scaleX,1465)
    ctx.lineTo(scaleX,1480)
    const scaleWidth=region?160:250
    ctx.lineTo(scaleX+scaleWidth,1480)
    ctx.lineTo(scaleX+scaleWidth,1465)
    ctx.stroke()
    ctx.font='bold 46px sans-serif'
    ctx.fillText(region?'100 m':'250 m',scaleX+scaleWidth*.5,1442)
    ctx.restore()
    const title=['东 湖','珞 珈 山','桂 园','梅 园','狮子山']
    const textAt:V2[]=[[609,-324],[540,822],[-566,12],[85,505],[-229,-167]]
    textAt.forEach((p,i)=>{
      const name=document.createElement('span')
      name.className='map-name'
      name.setAttribute('style',style(percent(...p)))
      name.textContent=title[i]
      container.append(name)
    })
    const streets:[string,number,number,number][]=[
      ['自强大道',-500,490,-1.05],['环山南路',244,735,-.38],['湖滨路',496,63,-.34],
      ['枫园路',546,420,-.13],['科技路',-316,557,-1.31],['文体路',-41,187,-.48],
    ]
    for(const [name,x,z,angle] of streets) {
      const tag=document.createElement('span')
      tag.className='map-road'
      tag.textContent=name
      tag.setAttribute('style',style(percent(x,z))+';rotate:'+angle+'rad')
      container.append(tag)
    }
    const used:V2[]=[]
    results.forEach(p=>{
      const i=places.indexOf(p)
      const pin=document.createElement('button')
      const part=namedView(p,query),title=part?.venue?.title??p.title
      const point=part?.venue?.pin??part?.target??p.pin
      const anchor=percent(point[0],point[2])
      const target=part?freePosition(anchor,used):region?schools[p.id]:freePosition(mixed?anchor:callouts[p.id]??anchor,used)
      used.push(target)
      if(Math.hypot(target[0]-anchor[0],target[1]-anchor[1])>.5)groundPoint(anchor,target)
      pin.setAttribute('style',style(target))
      pin.className='map-pin'+(this.nav.selected?.id===p.id?' selected':'')
      pin.dataset.place=p.id
      if(part)pin.dataset.part=part.slug
      pin.setAttribute('aria-label','地图上的'+title)
      pin.title=title
      pin.textContent=String(i+1)
      container.append(pin)
    })
    const position=percent(this.nav.focused.x,this.nav.focused.z)
    if(position.every(k=>k>=0&&k<=100)){
      const current=document.createElement('span')
      current.setAttribute('style',style(position))
      current.className='map-current'
      container.append(current)
    }
    canvas.onclick=e=>{
      const r=canvas.getBoundingClientRect()
      const a=((e.clientX-r.left)/r.width-.5)*extent[0]+mapCenter[0]
      const b=((e.clientY-r.top)/r.height-.5)*extent[1]+mapCenter[1]
      onPoint(a*c-b*s,a*s+b*c)
    }
  }
}
