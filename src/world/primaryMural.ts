// Two illustrated panels around the windows. These little figures suggest
// the scale and colours of the painted relief, using no external bitmaps.
export function games(side:number){
  return (c:CanvasRenderingContext2D)=>{
    c.scale(c.canvas.width/100,c.canvas.height/133)
    if(side===1){c.translate(100,0);c.scale(-1,1)}
    const path=(paint:string,d:string)=>{
      c.fillStyle=paint
      c.fill(new Path2D(d))
    }
    const spot=(x:number,y:number,r:number,col:string)=>{
      c.beginPath()
      c.arc(x,y,r,0,2*Math.PI)
      c.fillStyle=col
      c.fill()
    }
    const butter='#f0d699',milk='#fbedd1',blue='#385986',grass='#84a154'
    const plum='#743c4d',cinnabar='#c6493e',sky='#5c83ac'
    path('#b79072','M0 0H100V133H0Z')
    path(side<0?sky:grass,'M-1 6Q26 -3 50 4T104 8L103 49Q70 60 54 43T-1 28Z')
    path(side<0?grass:sky,'M-1 36Q32 66 52 52T101 51V86Q68 84 40 67T-1 78Z')
    path('#868f42','M-1 80Q19 56 55 84T103 83V115Q61 124 37 106T-1 110Z')
    path('#e3b46a','M5 133Q20 106 47 116T94 133Z')
    path(milk,'M19 20Q20 9 31 10Q42 11 45 19Q53 12 59 21Q32 19 19 20Z')
    path(milk,'M66 79Q76 67 82 77Q91 71 94 80Z')
    for(const [u,v] of [[58,23],[74,16],[85,29],[17,87]]){
      c.save();c.translate(u,v);c.rotate(-.36)
      path(milk,'M-6 -3Q-1 -3 0 0Q2 -5 6 -4Q0 0 0 3Q-1 0 -6 -3Z')
      c.restore()
    }
    // Children in motion, painted as a handful of flat shapes.
    function jumper(x:number,y:number,angle:number,size:number,coat:string,pants:string){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
      path(butter,'M-4 -2L-8 -4L-14 -15L-11 -16L-5 -8L2 -8L15 -15L17 -13L10 -5L4 -2Z')
      path(milk,'M-6 10L-3 10L-9 22L-12 21ZM0 9H4L7 17L14 22L12 24L3 20Z')
      path(pants,'M-4 2H4L7 11L1 13L-1 8L-3 13L-9 10Z')
      path(coat,'M-7 -3L-10 -6L-7 -10L-1 -7L10 -12L12 -7L4 -3L6 4L-6 4Z')
      path(plum,'M-12 20L-9 22Q-17 26 -17 22ZM13 20L16 26Q11 26 11 23Z')
      spot(-.5,-12,5.8,plum);spot(1.4,-11.3,4.8,butter)
      path('#533944','M-4 -9Q-9 -19 0 -19Q8 -18 7 -14L0 -15L-3 -10Z')
      spot(3,-12,.63,blue)
      c.restore()
    }
    jumper(18,22,-.65,.87,cinnabar,milk)
    jumper(50,43,.36,.91,butter,plum)
    jumper(78,60,.84,.97,milk,plum)
    jumper(29,67,-.37,1.14,milk,blue)
    jumper(62,97,.06,1.17,cinnabar,butter)
    jumper(25,108,-.6,.97,blue,milk)
    ;[[44,73],[61,36],[12,48],[87,106]].forEach(([u,v],i)=>{
      spot(u,v,4.7,side<0?plum:blue);spot(u-.5,v-.5,4.18,i%2?butter:milk)
      spot(u-.5,v-.99,1.854,i%2?cinnabar:blue)
    })
  }
}
