// Memorial pavilion above, Sakura Dormitory below. Work in the plane
// of the ceramic, in hundredths of a radius. Each stamp is drawn once
// for both renderers. The silhouette and the rolled edge are in the mesh.
export function tileMotifs(){
  const cv=document.createElement('canvas')
  cv.width=384
  cv.height=384
  const g=cv.getContext('2d',{alpha:false})!
  g.scale(.96,.96)
  g.translate(100,100)
  g.lineJoin=g.lineCap='round'
  const grey=(x:number)=>'rgb('+x+' '+x+' '+x+')'
  g.fillStyle=grey(136)
  g.fillRect(-100,-100,400,400)

  function relief(path:Path2D,width:number,deep=61,light=219){
    for(const [offset,w,intensity] of [[1.48,1.57,deep],[0,1,165],[-1,.49,light]]){
      g.save()
      g.translate(0,offset)
      g.strokeStyle=grey(intensity)
      g.lineWidth=width*w
      g.stroke(path)
      g.restore()
    }
  }
  function ring(r:number,w:number,x=0,y=0,deep=61){
    const p=new Path2D()
    p.arc(x,y,r,0,Math.PI*2)
    relief(p,w,deep)
  }
  g.beginPath()
  g.arc(0,0,82,0,Math.PI*2)
  g.fillStyle=grey(84)
  g.fill()
  ring(93,3.5)
  ring(81,5)
  // Paired tendrils start at the foot of the flower and curve inwards
  // above the central bud. The tips turn back towards the border.
  const branch=new Path2D(
    'M0 42C23 49 51 20 48 -11Q47 -39 20 -60 '+
    'M9 42Q4 57 14 68 M21 42Q24 59 42 58 M28 36Q44 37 51 47 '+
    'M38 29Q54 21 65 34 M45 17Q51 3 70 9 M48 1Q55 -15 71 -12 '+
    'M47 -14Q49 -35 62 -35 M41 -32Q36 -47 48 -51 M32 -46Q24 -67 35 -67 '+
    'M23 38Q34 24 22 14 M39 25Q43 11 29 6 M46 9Q43 -6 28 -4 '+
    'M46 -8Q41 -25 27 -18 M41 -26Q31 -42 19 -32 '+
    'M0 43C-1 39 2 36 4 31 M4 38Q18 15 5 4 M0 40Q24 37 22 16Q19 -4 10 -12Q21 -16 20 -26Q20 -35 4 -34 '+
    'M0 -1Q13 -15 2 -24 M0 -29Q3 -52 22 -46Q10 -61 17 -70 M3 -51L0 -71'
  )
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1)
    relief(branch,5.9,42,250)
    g.restore()
  }
  g.translate(200,0)
  // Round central seal with two opposing curls, between the edge folds.
  g.fillStyle=grey(156)
  g.fillRect(-100,-100,200,200)
  ring(31,4,0,28,95)
  ring(38,3,0,28,106)
  const curl=new Path2D('M-25 23H19V14H7V22 M-9 7V21 M-24 31H24')
  g.save()
  for(let i=0;i<2;i++){
    relief(curl,3.4,98)
    g.translate(0,56)
    g.rotate(Math.PI)
  }
  g.restore()
  for(const s of [-1,1]){
    g.save()
    g.scale(s,1)
    relief(new Path2D('M0 -35Q57 -35 98 -74 M0 -20Q51 -20 93 -55 M0 -9Q42 -9 88 -37'),4,103)
    relief(new Path2D('M82 -19Q53 -21 37 13Q62 14 71 5Q77 -4 61 -1Q53 3 63 6'),3.6,86)
    relief(new Path2D('M0 86Q15 77 25 77L30 69Q47 68 60 49L68 48Q75 43 76 30L87 26Q94 20 93 1'),4.4,105)
    g.restore()
  }
  // Yingding. On the round face the paired leaves curl out over a
  // square-holed coin. Keep the little links on *both* sides of the hole.
  g.translate(-200,200)
  g.beginPath()
  g.arc(0,0,86,0,Math.PI*2)
  g.fillStyle=grey(99)
  g.fill()
  ring(94,4)
  ring(86,4.5,0,0,38)
  ring(33,5,0,46,38)
  const hole=new Path2D()
  hole.rect(-9,37,18,18)
  relief(hole,5,39,236)
  relief(new Path2D('M0 -19C-14 -22 -14 -61 0 -62C14 -61 14 -22 0 -19Z'),4,45)
  for(let i=0;i<4;i++){
    const y=-50+i*7
    relief(new Path2D('M-9 '+y+'q9 -9 18 0'),4,32,233)
  }
  ring(7,6,0,-12)
  ring(3,4,0,-2)
  for(const s of [-1,1]){
    g.save()
    g.scale(s,1)
    relief(new Path2D(
      'M0 -78Q10 -71 24 -75Q29 -62 52 -61C35 -44 13 -19 26 -11'+
      'C40 -3 65 -11 66 -33C67 -46 54 -44 57 -34'
    ),7.6,30,246)
    relief(new Path2D('M30 -63C9 -59 26 -32 33 -48Q35 -54 29 -52'),5,29,242)
    relief(new Path2D('M10 -4C24 22 66 28 63 10C62 0 47 3 52 11M40 17C71 30 38 50 43 32'),5.2,33,242)
    relief(new Path2D('M22 76Q43 73 40 58C39 40 62 46 57 59Q53 64 51 57'),4.7,39)
    relief(new Path2D('M18 45C10 39 19 22 23 37Q29 47 18 45C9 51 20 71 24 55Q29 45 18 45Z'),4,32)
    g.restore()
  }

  // The pendent tile has a second seal with a pair of parallel strokes
  // across the centre. A double scalloped line follows the clay outline.
  g.translate(200,0)
  ring(38,4)
  ring(45,3.5)
  const bar=new Path2D('M-29 -6H29 M0 -34V-15H23Q0 -49 -24 -15H-9V-28')
  const stem=new Path2D('M0 -61Q54 -57 88 -72 M0 -49Q30 -49 51 -43Q81 -44 92 -60')
  const lip=new Path2D('M0 88L19 80Q43 80 55 61L65 59L77 42L84 34Q98 5 91 -22')
  const scroll=new Path2D('M49 27C48 5 80 16 78 -7Q75 -17 68 -10Q64 -7 70 -5M77 -10Q76 -34 57 -30Q48 -27 56 -20Q64 -17 63 -24')
  for(const s of [-1,1]){
    g.save()
    g.scale(s,s)
    relief(bar,5,39,240)
    g.scale(1,s)
    relief(stem,4.5,72)
    relief(lip,5,60)
    relief(scroll,4.6,55)
    g.restore()
  }
  return cv
}
