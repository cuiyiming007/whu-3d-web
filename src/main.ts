import './style.css'
import { hardwareAvailable } from './world/software.ts'
import { CampusRenderer } from './world/renderer.ts'
import { Relief, type CampusData } from './world/terrain.ts'
import { Interface } from './ui.ts'
import { Navigation } from './navigation.ts'

async function load(path:string){
  const embedded=document.getElementById('embedded-'+path)
  if(embedded){
    const bytes=Uint8Array.from(atob(embedded.textContent!),c=>c.charCodeAt(0))
    embedded.remove()
    return new Response(bytes)
  }
  const version=import.meta.env.CAMPUS_VERSIONS?.[path]
  const response=await fetch('./data/'+path+(version?'?v='+version:''))
  if(!response.ok) throw new Error('无法加载 '+path)
  return response
}

async function start(){
  // Let the opening view paint before building geometry on the main thread.
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
  const query=new URLSearchParams(location.search)
  const gpu=query.has('gpu')||(!query.has('cpu')&&hardwareAvailable())
  const [data,raw,wasm]=await Promise.all([
    load('campus.json').then(r=>r.json() as Promise<CampusData>),
    load('relief.bin').then(r=>r.arrayBuffer()),
    gpu?undefined:load('raster.wasm').then(r=>r.arrayBuffer()),
  ])
  const relief=new Relief(new Uint8Array(raw))
  const canvas=document.querySelector<HTMLCanvasElement>('#campus')!
  const world=new CampusRenderer(canvas,data,relief,wasm)
  const nav=new Navigation(world.camera,relief,world.surface)
  nav.bind(canvas,world.chunks)
  const ui=new Interface(nav,world,data)
  if(import.meta.env.DEV) Object.assign(window,{world,nav})
  let resized=false
  window.addEventListener('resize',()=>{resized=true})
  const paint=(t:number)=>{
    if(resized) {
      world.resize()
      nav.fit()
      resized=false
    }
    const stable=nav.advance(t)
    if(stable!==null){
      world.draw(nav.focused,nav.pose.range,t/1000,stable)
      ui.update()
    }
    requestAnimationFrame(paint)
  }
  paint(performance.now())
  document.getElementById('loading')?.remove()
}
start().catch(e=>{
  console.error(e)
  const loading=document.getElementById('loading')!
  loading.innerHTML='<div class="progress glass">校园未能载入，请重试。<br><button>重新加载</button></div>'
  loading.querySelector('button')!.onclick=()=>location.reload()
})
