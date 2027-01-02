// The five gilt characters are neither square nor uniformly spaced.
// Coordinates are on the rectified face of the dark wooden board.
const strokes=[
  [12,'M86 78L94 92 M79 116L87 122 M84 153Q98 153 111 135L145 108M115 103L127 109L151 94 M127 78L138 81L128 123 M118 129L122 149Q150 149 148 126Q141 121 118 131 M165 81Q186 70 202 77Q191 105 195 153Q195 170 182 163 M165 85C180 132 149 171 141 173 M173 113L192 110 M168 133L194 128'],
  [14,'M247 115Q263 121 277 106 M268 94L278 98L269 143 M248 142Q257 157 281 137 M300 83L307 87Q302 119 304 143Q316 151 336 130 M309 114L326 108'],
  [13,'M381 71Q447 62 468 62L465 163Q435 168 395 169 M380 76Q390 102 383 157Q383 170 394 169 M390 102L443 94 M438 75Q427 89 440 147 M410 106Q413 118 402 132 M405 145Q427 152 448 116 M450 79L455 96 M431 148L438 158L450 145'],
  [10,'M397 80L425 74 M425 107Q414 119 424 131 M121 126Q138 120 146 129 M86 79L97 82L96 93 M126 79L139 78 M198 82L190 105 M273 101L269 129 M305 88L302 138 M533 69L551 59 M531 65L535 99 M539 82L550 76 M545 97L554 93 M588 57L611 54L594 94 M587 74L603 69 M586 88L597 91 M562 52L580 69 M579 55L560 79 M560 79L578 93 M580 74L560 95 M519 113Q506 124 513 131 M519 118Q557 106 619 103Q618 115 600 121 M553 132Q583 116 580 128L563 138 M529 154Q533 158 562 152L605 147L612 138 M566 140C582 160 547 207 519 196'],
  [10,'M688 56Q683 80 661 90 M688 61L712 77 M688 89L696 89 M674 103L681 167L702 152 M677 109Q695 100 709 106L691 128L681 129 M747 71L743 88 M729 96L719 109 M727 101Q756 94 778 89L769 102 M732 111L733 172 M734 121Q747 110 754 117L750 132L734 136 M735 150Q754 141 763 146L754 162L737 167'],
  [7,'M532 57L536 95 M565 50L582 56 M531 108L535 115 M605 108L598 116 M553 135L579 125 M695 58L715 75 M745 69L751 78 M684 130L698 122'],
] as const

export function inscription(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/851,c.canvas.height/246)
  c.lineJoin=c.lineCap='round'
  const beam=c.createLinearGradient(0,0,846,0)
  beam.addColorStop(0,'#101018')
  beam.addColorStop(.48,'#27252e')
  beam.addColorStop(1,'#17171b')
  c.fillStyle=beam
  c.fillRect(0,0,851,246)
  for(const [dy,extra,color] of [[4,6,'#0b090a'],[2,5,'#957038'],[0,2,'#ddbc75'],[-2,-4,'#ffe69e']] as const){
    c.save()
    c.translate(0,dy)
    c.strokeStyle=color
    for(const [w,d] of strokes){
      c.lineWidth=w+extra
      c.stroke(new Path2D(d))
    }
    c.restore()
  }
}

// Project the visible title, roundel and five lines on the same slope
// as the display. Keep the illegible body copy as short strokes.
export function guide(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/860,c.canvas.height/525)
  c.fillStyle='#f6efdd'
  c.beginPath()
  c.arc(727,67,31,0,2*Math.PI)
  c.fill()
  c.fillStyle='#78383b'
  c.fillRect(716,58,5,20)
  c.fillRect(731,58,5,20)
  for(const [x,y,count,w,h] of [[89,48,14,31,24],[123,127,7,29,21],[111,166,28,17,15],
    [75,222,30,16,14],[75,277,20,17,15]]){
    for(let i=0;i<count;i++){
      const a=x+i*(w+6)
      c.fillStyle='#f6efdd'
      c.fillRect(a,y,w,h-3)
      c.fillStyle='#c27572'
      c.fillRect(a+2,y+5,w-7,3)
      c.fillRect(a+w*.5,y+2,3,h-8)
    }
  }
}
