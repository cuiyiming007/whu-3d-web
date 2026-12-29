import * as T from 'three'
import { CampusMap } from './map.ts'
import { type Navigation } from './navigation.ts'
import { icon, illustration } from './icons.ts'
import { streetAt } from './world/streets.ts'
import { terraceView } from './world/trails.ts'
import { place, places, findPlaces, groups, sunriseView, type Place, type PlaceGroup } from './places.ts'
import type { CampusData } from './world/terrain.ts'
import type { CampusRenderer } from './world/renderer.ts'

const seasons=['春日樱花','夏日浓荫','秋日霜叶','冬日初雪']
const symbols=['flower','leaf','leaf','snow']
const tours=[
  ['gate','校门到自强大道'],['dorm','老斋舍到老图书馆'],
  ['ziqiang','自强大道到教五'],['lake','鉴湖到万林馆'],
  ['quad','教五草坪到温室'],['wanlin','万林馆到总馆'],
  ['lingbo','沿栈桥看东湖'],['sunrise','在栈桥看日出'],
  ['kunpeng','鲲鹏广场到老斋舍'],['library','老图书馆到樱顶'],
]
const shortcuts=[['overview','全景'],['dorm','老斋舍'],['library','老图书馆'],['admin','行政楼'],['mountain','珞珈山'],['wanlin','万林馆'],['more','全部']]
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const button=(action:string,title:string,name:string,size=21,extra='')=>
  `<button data-action="${action}" id="${action}" class="circle ${extra}" title="${title}" aria-label="${title}">${icon(name,size)}</button>`

function compass() {
  const ticks=Array.from({length:32},(_,i)=>`<path transform="rotate(${i*11.25} 32 32)" d="M32 5v${i%4===0?4:2}" stroke="#4a695f" stroke-width="${i%4===0?1.4:.8}"/>`).join('')
  return `<button class="compass" data-action="north" id="north" title="朝向正北" aria-label="朝向正北">
    <svg viewBox="0 0 64 64" aria-hidden="true">${ticks}
    <g id="needle"><path fill="#b64d38" d="M32 15l6 18-6-3-6 3Z"/><path fill="#204c44" d="m32 49-6-16 6 2 6-2Z"/>
    <text x="32" y="13" text-anchor="middle" fill="#923a2a" font-size="9.5" font-weight="700" stroke="#fffdf5" stroke-width="3" paint-order="stroke">N</text></g></svg></button>`
}

function shell(){
  const nav=shortcuts.map(([id,title])=>`<button class="shortcut" data-place="${id}" aria-label="${id==='more'?'更多地标':title}">
    <span class="drawing">${illustration(id)}</span><span>${title}</span></button>`).join('')
  return `
  <div class="mist-top"></div><div class="bottom-shadow"></div>
  <button class="signature" data-place="overview" aria-label="珞珈漫游，返回全景">
    <span class="brush">珞珈漫游<span class="seal">武<br/>大</span></span>
    <span class="subline">武汉大学<span>·</span>校本部</span>
    <span class="credit">创作者 <b>cuiyiming</b></span>
  </button>
  <div id="pins"></div>
  <header class="top-tools" aria-label="场景选项">
    <button class="season glass" data-action="weather" id="weather" aria-expanded="false"></button>
    ${button('tags','隐藏地标','pin',20,'glass')}
    ${button('full','进入全屏','full',19,'glass')}
    ${button('help','使用指南','help',21,'glass')}
    <div class="settings glass" id="settings" hidden></div>
  </header>
  <section class="right-rail" aria-label="视角工具">
    ${compass()}
    <div class="glass scale-tools">
      ${button('plus','放大','plus',19)}
      ${button('minus','缩小','minus',19)}
    </div>
    ${button('reset','回到全景','sky',21,'glass')}
  </section>
  <button data-action="map" class="mini glass" aria-label="展开校园地图" title="展开校园地图">
    <canvas id="mini"></canvas><span class="mini-north">N</span><span class="mini-expand">${icon('expand',15)}</span>
  </button>
  <div class="dock-area"><nav class="dock glass" aria-label="地标快捷导航">${nav}</nav></div>
  <button class="walk" id="walk" data-action="walk"></button>
  <section id="card" class="card glass" hidden></section>
  <button id="reopen" data-action="reopen" class="reopen glass" hidden></button>
  <div id="walker" hidden>
    <button class="walk-guide glass" id="walk-guide" data-action="map" title="打开校园地图"></button>
    <button class="trail glass" id="trail" data-action="auto" hidden></button>
    <div id="stick" aria-label="拖动摇杆行走"><span></span></div>
    <span class="aim"></span>
  </div>
  <div id="toast" role="status" hidden></div>
  <dialog id="modal"></dialog>
  `
}

export class Interface {
  private map:CampusMap
  private mapDownload:string
  private active?:Place
  private shown=true
  private hiddenInfo=false
  private season=0
  private time=0
  private entry?:'sunrise'|'terrace'
  private toastTimer?:number
  private modal=$<HTMLDialogElement>('modal')
  private pins=new Map<Place,HTMLButtonElement>()
  private lastFocus?:HTMLElement
  private view= new T.Vector3()
  private plain=false

  constructor(private nav:Navigation,private world:CampusRenderer,private data:CampusData) {
    const root=$('interface')
    root.innerHTML=shell()
    this.modal=$<HTMLDialogElement>('modal')
    this.map=new CampusMap(data,nav,$('mini') as HTMLCanvasElement)
    this.mapDownload=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    for(const p of places) {
      const pin=document.createElement('button')
      pin.className='marker'
      pin.dataset.place=p.id
      pin.setAttribute('aria-label','前往'+p.title)
      pin.innerHTML=`<span>${p.marker?icon(p.marker,17):''}${p.title}</span><i></i><b></b>`
      $('pins').append(pin)
      this.pins.set(p,pin)
    }
    this.options()
    this.controls(root)
    this.joystick()
    nav.changed=()=>this.selection()
    nav.panStarted=()=>{
      this.popover(false)
      if(this.active)this.showInfo(false)
    }
    this.loadHash(false)
  }

  private loadHash(animate=true) {
    const [id,mode]=location.hash.slice(1).split('/')
    if(id==='schools')return this.showModal('map',mode==='east'||mode==='middle'?mode:'west')
    this.closeModal()
    const p=place(id)
    if(p?.id==='lingbo'&&mode==='sunrise'||p?.id==='dorm'&&mode==='terrace')return this.walk(p,animate,mode)
    if(p&&mode==='walk')this.walk(p,animate)
    else this.nav.visit(p,animate)
  }
  private link() {
    const id=this.nav.selected?.id
    const walk=id==='lingbo'&&this.entry==='sunrise'&&this.time===2?'/sunrise':
      id==='dorm'&&this.entry==='terrace'?'/terrace':'/walk'
    const url=id ? '#'+id+(this.nav.walking?walk:'') : location.href.split('#')[0]
    try {history.replaceState(null,'',url)} catch { /* standalone local file */ }
  }
  private tell(message:string) {
    const t=$('toast')
    t.textContent=message
    t.hidden=false
    window.clearTimeout(this.toastTimer)
    this.toastTimer=window.setTimeout(()=>t.hidden=true,2900)
  }
  private options(){
    const season=this.season
    $('weather').innerHTML=icon(symbols[season],22)+`<span>${seasons[season]}</span>`+icon('down',15)
    $('weather').className='season glass season-'+season
    $('settings').innerHTML=`
      <div class="option-title">季节</div>
      ${seasons.map((s,i)=>`<button class="season-${i}" data-season="${i}" aria-pressed="${season===i}">${icon(symbols[i],19)}${s}${season===i?icon('check',17):''}</button>`).join('')}
      <div class="option-title time">光线</div><div class="time-row">
        <button data-time="2" aria-pressed="${this.time===2}">${icon('dusk',15)}日出</button>
        <button data-time="0" aria-pressed="${this.time===0}">${icon('bulb',15)}日间</button>
        <button data-time="1" aria-pressed="${this.time===1}">${icon('dusk',15)}黄昏</button>
      </div>`
  }
  private light(time:number) {
    this.time=time
    this.options()
    this.world.lighting(this.season,time===1,time===2)
    this.nav.dirty=true
  }
  private popover(open:boolean) {
    $('settings').hidden=!open
    $('weather').setAttribute('aria-expanded',String(open))
  }
  private showInfo(show:boolean){
    this.hiddenInfo=!show
    $('card').hidden=!show||this.nav.walking||!this.active
    $('reopen').hidden=show||this.nav.walking||!this.active
  }
  private selection() {
    const nav=this.nav,p=nav.selected
    document.body.classList.toggle('walking',nav.walking)
    document.body.classList.toggle('flying',nav.flying)
    $('walker').hidden=!nav.walking
    $('walk').innerHTML=nav.walking?icon('back')+'返回俯瞰':icon('walk',22)+'步行漫游'
    $('walk').setAttribute('aria-label',nav.walking?'返回俯瞰':'步行漫游')
    document.querySelectorAll('.shortcut').forEach(el=>{
      const id=el.getAttribute('data-place')
      const current=p?shortcuts.some(([i])=>i===p.id)?p.id:'more':'overview'
      el.setAttribute('aria-pressed',String(id===current))
    })
    const changed=this.active!==p
    this.active=p
    if(p&&(changed || nav.flying)) {
      $('card').innerHTML=`<div class="card-header"><span>${icon('museum',16)}${p.era}</span>${button('collapse','收起介绍','close',17)}</div>
        <div class="place-title">
          <h2 class="${p.title.length>=8?'long-name':''}">${p.title}</h2>
          <div class="place-detail">
            <h3>${p.subtitle}</h3>
            ${p.id==='lingbo'?`<button class="vantage sunrise" data-action="sunrise">${icon('dusk',15)}看日出</button>`:''}
            ${p.id==='dorm'?`<button class="vantage" data-action="terrace">${icon('flower',15)}樱顶观景</button>`:''}
          </div>
          <span class="compact-era">${p.era.endsWith("年")?p.era:""}</span>
        </div>
        <p>${p.text}</p>
        <div class="card-actions">
          <button data-action="prev" aria-label="上一地标">${icon('left',15)}</button>
          <span>${String(places.indexOf(p)+1).padStart(2,'0')} / ${places.length}</span>
          <button data-action="next" aria-label="下一地标">${icon('right',15)}</button>
          <button data-action="walk">从这里漫游${icon('arrow',16)}</button>
        </div>`
      $('reopen').innerHTML=icon('museum',17)+p.title+icon('right',14)
    }
    if(changed || nav.flying)this.hiddenInfo=false
    this.showInfo(!this.hiddenInfo)
    this.link()
  }

  private closeModal() {
    if(this.modal.open)this.modal.close()
  }
  private showModal(kind:'map'|'help',district?:Place['district']) {
    this.popover(false)
    this.nav.stopControls()
    this.nav.enabled=false
    this.lastFocus=document.activeElement as HTMLElement
    const mapMode=kind==='map'
    this.modal.className=mapMode?'map-dialog':'help-dialog'
    this.modal.setAttribute('aria-labelledby','modal-title')
    const filters=groups.map(([key,title])=>`<button data-group="${key}">${title}<small>${findPlaces(key,'').length}</small></button>`).join('')
    this.modal.innerHTML=`
      <div class="dialog-title"><h2 id="modal-title">${mapMode?'校园地图':'漫游指南'}</h2>${button('close','关闭','close')}</div>
      ${mapMode?`<div class="map-filter">
        <div class="categories" role="group" aria-label="地标分类">${filters}</div>
        <label class="map-search">${icon('search',17)}<input type="search" id="landmark" aria-label="搜索全部地标" placeholder="搜院名、楼名或地标" autocomplete="off" maxlength="32"></label>
        </div>
        <div class="map-layout"><div class="sheet-wrap"><div class="sheet" id="sheet"></div></div><div class="sites" id="sites" aria-live="polite"></div></div>
        <div class="map-tip"><span>点选地标或地图上的任意位置。</span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap 贡献者</a></div>`:
      `<div class="guide-row"><i>${icon('sky')}</i><div><h3>俯瞰校园</h3>
        <p>拖动旋转，滚轮缩放，右键拖动平移。触屏上用双指缩放或平移，双击地面拉近视角。</p></div></div>
      <div class="guide-row"><i>${icon('walk')}</i><div><h3>步行漫游</h3>
        <p>拖动转头，用 W、A、S、D 或屏幕摇杆移动，按住 Shift 加速。双击地面可以往前走，遇到障碍会停下。</p></div></div>
      <div class="guide-row"><i>${icon('map')}</i><div><h3>推荐路线</h3>
        <p>从鲲鹏广场经老斋舍登上樱顶，或从校门沿自强大道走到教五和温室。选一段开始步行，到站后可以继续下一段，也能随时停下自己走。</p>
        <div class="guide-routes">
          ${tours.map(([id,label])=>`<button class="guide-link" data-tour="${id}">${icon('tour',14)}${label}</button>`).join('')}
        </div></div></div>
      <div class="guide-keys"><span><kbd>M</kbd>地图</span><span><kbd>H</kbd>隐藏界面</span><span><kbd>Esc</kbd>返回</span></div>
      <details><summary>关于模型与资料来源</summary>
      <p><strong>创作者　cuiyiming</strong></p>
      <p>这座微缩校园依据当代校本部公开地图及照片制作，呈现早期建筑和今天的校园生活。部分楼层、立面、湖岸、植被与通道为艺术化推演，请勿用于实地导航。</p>
      <p>现当代建筑参考 <a href="https://wlmuseum.whu.edu.cn/vr/tour.html" target="_blank" rel="noopener">万林艺术博物馆全景</a>、<a href="https://www.whu.edu.cn/jgsz/yxsz.htm" target="_blank" rel="noopener">武汉大学院系设置</a> 及院系网站和教学楼公开影像。共用楼宇可按院名搜索，院名标牌为辨识而添加，入口位置为近似值。</p>
      <p>早期建筑资料参考 <a href="https://www.whu.edu.cn/whsh.htm#md31" target="_blank" rel="noopener">武汉大学 · 早期建筑群</a>、<a href="https://news.whu.edu.cn/info/1003/44842.htm" target="_blank" rel="noopener">武汉大学新闻网</a>、<a href="https://zh.wikipedia.org/wiki/武汉大学早期建筑" target="_blank" rel="noopener">武汉大学早期建筑</a> 及 <a href="https://commons.wikimedia.org/wiki/Category:Early_architecture_of_Wuhan_University" target="_blank" rel="noopener">Wikimedia Commons</a> 的公开照片。</p>
      <p>地图数据 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 贡献者</a>。<a download="campus.json" href="${this.mapDownload}">下载处理后的地图数据</a>，遵循 <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a>。题字使用 Ma Shan Zheng 字体，SIL OFL 1.1。</p>
      <p>地形改编自 <a href="https://doi.org/10.5270/ESA-c5d3d65" target="_blank" rel="noopener">Copernicus DEM GLO-30</a>。</p>
      <p lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA&#59; all rights reserved.</p>
      </details>`}
    `
    if(mapMode)this.setupMap(district)
    this.modal.showModal()
  }

  private setupMap(initial?:Place['district']) {
    const input=$<HTMLInputElement>('landmark')
    const tabs=this.modal.querySelectorAll<HTMLButtonElement>('[data-group]')
    const list=$('sites')
    let group:PlaceGroup=initial?'schools':this.active?.group??'classic'
    let district=initial??this.active?.district??'west'
    const render=()=>{
      const filtered=!!input.value.trim()
      const regions=group==='schools'&&!filtered
      const results=findPlaces(group,input.value).filter(p=>!regions||p.district===district)
      tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(!filtered&&group===tab.dataset.group)))
      list.classList.toggle('spacious',results.length<=8&&!regions)
      list.classList.toggle('long',results.length>6)
      list.classList.toggle('district',regions)
      list.classList.toggle('short',regions&&results.length<=6)
      if(regions)list.style.setProperty('--site-count',String(results.length))
      else list.style.removeProperty('--site-count')
      list.classList.toggle('many',results.length>14)
      const switcher=regions?`<div class="district-tabs" role="group" aria-label="文理学部区域">
        <button data-district="west" aria-label="校门与桂园周边" aria-pressed="${district==='west'}">桂园</button>
        <button data-district="middle" aria-label="九一二与珞珈山周边" aria-pressed="${district==='middle'}">九一二</button>
        <button data-district="east" aria-label="枫园与湖滨周边" aria-pressed="${district==='east'}">枫园</button></div>`:''
      list.innerHTML=switcher+(results.length?results.map(p=>{
        const no=String(places.indexOf(p)+1).padStart(2,'0')
        return `<button class="map-site" data-place="${p.id}" aria-pressed="${this.active===p}">
          <span>${no}</span><strong>${p.title}<small>${p.subtitle}</small></strong>${icon('right',15)}</button>`
      }).join(''):'<p class="empty">没找到这个地标。<br>试试“计院”“万林馆”或“教五”。</p>')
      list.scrollTop=0
      list.querySelectorAll<HTMLButtonElement>('[data-district]').forEach(button=>button.onclick=()=>{
        const target=button.dataset.district
        district=target==='east'||target==='middle'?target:'west'
        render()
        list.querySelector<HTMLButtonElement>('[data-district="'+district+'"]')?.focus({preventScroll:true})
      })
      if(regions){
        try { history.replaceState(null,'','#schools/'+district) } catch { /* local file */ }
      }else if(location.hash.startsWith('#schools'))this.link()
      this.map.full($('sheet'),results,(x,z)=>{
        this.closeModal()
        this.nav.locate(x,z)
      },regions?district:undefined)
    }
    tabs.forEach(tab=>tab.onclick=()=>{
      group=tab.dataset.group as PlaceGroup
      input.value=''
      render()
    })
    input.oninput=render
    input.onkeydown=e=>{
      if(e.code==='Enter'&&!e.isComposing)list.querySelector<HTMLButtonElement>('.map-site')?.click()
    }
    render()
  }

  private walk(p?:Place,animate=true,entry?:'sunrise'|'terrace') {
    this.closeModal()
    this.entry=entry
    if(p) {
      this.nav.visit(p,false)
      this.nav.advance(performance.now())
    }
    if(entry==='sunrise')this.light(2)
    this.nav.toggleWalk(p||this.active,animate,entry==='sunrise'?sunriseView:entry==='terrace'?terraceView:undefined)
  }
  private choose(id:string) {
    if(id==='more')return this.showModal('map')
    this.closeModal()
    this.nav.visit(place(id))
  }
  private setPlain(plain:boolean) {
    this.plain=plain
    document.body.classList.toggle('plain',plain)
    if(plain)this.tell('按 H 或轻点画面恢复界面')
  }
  private async screen() {
    try {
      if(document.fullscreenElement)await document.exitFullscreen()
      else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()
      else this.setPlain(true)
    } catch { this.setPlain(true) }
  }
  private controls(root:HTMLElement) {
    this.modal.addEventListener('close',()=>{
      this.nav.enabled=true
      if(location.hash.startsWith('#schools'))this.link()
      this.lastFocus?.focus({preventScroll:true})
    })
    this.modal.addEventListener('click',e=>{
      if(e.target!==this.modal)return
      const r=this.modal.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.closeModal()
    })
    root.addEventListener('click',e=>{
      const b=(e.target as Element).closest('button')
      if (!b)return
      const {place:id,action,season,time,tour}=b.dataset
      if(season!==undefined||time!==undefined) {
        if(season!==undefined)this.season=Number(season)
        this.light(time===undefined?this.time:Number(time))
        this.link()
        this.popover(false)
        return
      }
      if(action!=='weather')this.popover(false)
      if(id)return this.choose(id)
      if(tour==='sunrise'||action==='sunrise')return this.walk(place('lingbo'),true,'sunrise')
      if(action==='terrace')return this.walk(place('dorm'),true,'terrace')
      if(tour) {
        this.walk(place(tour))
        return this.nav.toggleTrail()
      }
      switch(action) {
        case 'walk': return this.walk()
        case 'auto': return this.nav.toggleTrail()
        case 'map': return this.showModal('map')
        case 'help': return this.showModal('help')
        case 'close': return this.closeModal()
        case 'collapse': return this.showInfo(false)
        case 'reopen': return this.showInfo(true)
        case 'weather': return this.popover($('settings').hidden)
        case 'tags':
          this.shown=!this.shown
          b.innerHTML=icon(this.shown?'pin':'noPin')
          b.title=this.shown?'隐藏地标':'显示地标'
          b.setAttribute('aria-label',b.title)
          b.setAttribute('aria-pressed',String(!this.shown))
          this.update()
          return
        case 'full': void this.screen();return
        case 'north': return this.nav.north()
        case 'plus': return this.nav.zoom(.785)
        case 'minus': return this.nav.zoom(1.2739)
        case 'reset': return this.nav.visit()
        case 'prev': case 'next': {
          const index=places.indexOf(this.active!)
          this.nav.visit(places[(index+(action==='prev'?-1:1)+places.length)%places.length])
          return
        }
      }
    })
    window.addEventListener('hashchange',()=>this.loadHash())
    window.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||this.modal.open)return
      switch(e.code) {
        case 'Escape':
          if(this.plain)this.setPlain(false)
          else if(!$('settings').hidden)this.popover(false)
          else if(this.nav.walking)this.walk()
          else if(!$('card').hidden)this.showInfo(false)
          else this.nav.visit()
          return
        case 'KeyM':return this.showModal('map')
        case 'KeyH':return this.setPlain(!this.plain)
        case 'Equal':case 'NumpadAdd':return this.nav.zoom(.84)
        case 'Minus':case 'NumpadSubtract':return this.nav.zoom(1.19)
        case 'Digit0':return this.nav.visit()
      }
    })
    document.addEventListener('fullscreenchange',()=>{
      const full=$('full'),max=!!document.fullscreenElement
      full.title=max?'退出全屏':'进入全屏'
      full.setAttribute('aria-label',full.title)
      full.innerHTML=icon(max?'leave':'full',19)
    })
    const canvas=$('campus')
    let touch: [number,number]|undefined
    canvas.addEventListener('pointerdown',e=>{touch=[e.clientX,e.clientY]})
    canvas.addEventListener('click',e=>{
      if(this.plain&&touch&&Math.hypot(touch[0]-e.clientX,touch[1]-e.clientY)<5)this.setPlain(false)
    })
  }
  private joystick() {
    const stick=$('stick')
    const knob=stick.querySelector('span')!
    const update=(e:PointerEvent)=>{
      if(!stick.hasPointerCapture(e.pointerId))return
      const r=stick.getBoundingClientRect()
      const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
      const d=Math.max(29,Math.hypot(x,y))
      this.nav.joystick=[x/d,y/d]
      knob.style.transform=`translate(${x*28/d}px,${y*28/d}px)`
    }
    stick.onpointerdown=e=>{
      stick.setPointerCapture(e.pointerId)
      update(e)
    }
    stick.onpointermove=update
    stick.onlostpointercapture=()=>{
      this.nav.joystick=[0,0]
      knob.style.transform=''
    }
  }

  update() {
    this.map.update()
    $('needle').setAttribute('transform',`rotate(${this.nav.compass} 32 32)`)
    if(this.nav.walking) {
      const {x,z}=this.nav.pose.eye
      let current:Place|undefined
      let minDist=116
      for(const p of places){
        const dist=Math.min(Math.hypot(p.pin[0]-x,p.pin[2]-z),Math.hypot(p.walk[0]-x,p.walk[1]-z)+4)
        if(dist<minDist){current=p;minDist=dist}
      }
      const hint=innerWidth>760?'W A S D 移动　·　拖动转头':'摇杆移动　·　拖动转头'
      const street=streetAt(this.data,x,z)
      const arrival=this.nav.arrival
      const roof=Math.abs(x)<105&&z>30.6&&z<66&&this.nav.pose.eye.y>40
      const name=roof?'樱顶':arrival?.name??current?.title??(street||'校本部')
      const detail=street&&street!==name?street:hint
      const key=name+detail
      const trail=$('trail')
      trail.hidden=!this.nav.onTrail&&!arrival?.next
      const playing=this.nav.autoWalk
      const routeName=this.nav.trailName
      if(trail.getAttribute('aria-pressed')!==String(playing)||trail.dataset.route!==routeName){
        trail.dataset.route=routeName
        trail.setAttribute('aria-pressed',String(playing))
        trail.innerHTML=icon(playing?'pause':'tour',15)+(playing?'暂停自动步行':routeName)
      }
      if($('walk-guide').dataset.key!==key){
        $('walk-guide').innerHTML=`<b>${icon('pin',16)}${name}</b><span>${detail}</span>${icon('map',15)}`
        $('walk-guide').dataset.key=key
      }
    }
    const seen:number[][]=[]
    const camera=this.world.camera
    const small=innerWidth<=760||innerHeight<=550
    for(const [p,el] of this.pins) {
      el.hidden=true
      if(!this.shown||this.nav.flying||this.nav.walking||this.active===p)continue
      if(this.active && this.nav.pose.range<132)continue
      const [a,h,b]=p.pin
      const dist=Math.hypot(a-this.nav.focused.x,b-this.nav.focused.z)
      if(dist>Math.max(85,this.nav.pose.range*.84))continue
      this.view.set(a,h,b).project(camera)
      if(this.view.z< -1||this.view.z>1)continue
      const x=(this.view.x+1)*innerWidth/2,y=(1-this.view.y)*innerHeight/2
      const nearTitle=x<(small?193:292)
      const nearTools=x>innerWidth-(small?181:379)
      const minBottom=nearTitle?(small?95:134):nearTools?(small?95:115):48
      const lift=Math.min(p.id==='sakura'?24:p.id==='dorm'?35:small?30:44,Math.max(14,y-Math.max(82,minBottom)))
      if(x<(small?49:70)||x>innerWidth-(small?47:78)||y-lift<minBottom-.5||y>innerHeight-(small?141:115))continue
      if(!small && x>innerWidth-149 && Math.abs(y-innerHeight/2)<184)continue
      if(small && x>innerWidth-102 && Math.abs(y-innerHeight*.43)<147)continue
      if(this.active&&!this.hiddenInfo&&!small&&x<336&&y<innerHeight*.17+381)continue
      if(small&&this.active&&!this.hiddenInfo&&y>innerHeight-280)continue
      if(small && seen.length>=3)continue
      if (seen.some(([u,v])=>Math.abs(x-u)<(small?107:145)&&Math.abs(y-v)<(small?76:91)))continue
      seen.push([x,y])
      el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`
      el.style.setProperty('--lift',lift+'px')
      el.hidden=false
    }
  }
}
