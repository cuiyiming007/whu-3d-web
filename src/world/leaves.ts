import { random, TAU } from './math.ts'

/**
 * Cutout atlas, drawn once. The red channel varies leaf brightness, green
 * controls pale highlights. Both render paths sample the same shapes.
 * Broadleaf | cherry blossom
 * Cedar     | scattered petals
 */
export function leafAtlas() {
  const cv=document.createElement('canvas')
  cv.width=cv.height=512
  const ctx=cv.getContext('2d',{willReadFrequently:true})!
  const rand=random(528151)
  const mark=(x:number,y:number,w:number,h:number,r:number,value:number,light=0)=>{
    ctx.fillStyle='rgb('+Math.floor(value)+','+Math.floor(light)+',0)'
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,r,0,TAU)
    ctx.fill()
  }
  for(let pass=0;pass<2;pass++) {
    const flower=pass===1
    ctx.save()
    ctx.translate(128+256*pass,128)
    for(let i=0;i<23;i++){
      const theta=i*2.39996,length=22+86*i/23
      const x=Math.cos(theta)*length,y=Math.sin(theta)*length*.94
      if(!flower){
        ctx.strokeStyle='#722300'
        ctx.lineWidth=2.4
        ctx.beginPath()
        ctx.moveTo(0,0)
        ctx.quadraticCurveTo(x*.9,y*.21,x,y)
        ctx.stroke()
      }
      const shade=76+rand()*91
      for(let j=0;j<12;j++){
        const phi=rand()*TAU,d=rand()*22
        const a=x*.83+Math.sin(phi)*d,b=y*.83+Math.cos(phi)*d
        mark(a,b,6+rand()*9,3+rand()*5,rand()*TAU,shade+rand()*64,rand()*47)
      }
      if(flower)for(let j=0;j<10;j++) {
        const angle=rand()*TAU,d=rand()*23
        const a=x*.91+Math.sin(angle)*d,b=y*.91+Math.cos(angle)*d
        const size=2.6+rand()*4.6,col=118+rand()*127,tip=rand()*230
        for(let k=0;k<5;k++) {
          const t=angle+k*TAU/5
          mark(a+Math.cos(t)*size*.76,b+Math.sin(t)*size*.76,size*.81,size*.53,t,col,tip)
        }
        mark(a,b,size*.41,size*.41,0,col*.64)
      }
    }
    ctx.restore()
  }
  ctx.save()
  ctx.translate(128,384)
  for(let i=0;i<19;i++) {
    const a=i*2.39996, len=71+rand()*43
    for(let j=0;j<22;j++) {
      const u=(j+1)/22,d=len*u,angle=a+(j%2?1:-1)*(.38+rand()*.7)
      mark(d*Math.cos(a),d*Math.sin(a),6+rand()*15*(1-u),2.3+rand()*3,angle,98+u*87+rand()*69)
    }
  }
  ctx.restore()
  for(let i=0;i<520;i++) {
    const x=260+rand()*248,y=260+rand()*248,w=.62+rand()*1.44
    mark(x,y,w,w*.64,rand()*TAU,136+rand()*115,rand()*223)
  }
  return cv
}
