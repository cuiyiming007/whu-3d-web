const paths:Record<string,string>={
  plus:'M5 12h14M12 5v14',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  minus:'M5 12h14',
  down:'M6 9l6 6 6-6',
  right:'M9 5l7 7-7 7',
  left:'M15 5l-7 7 7 7',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  close:'M6 6l12 12M18 6 6 18',
  check:'M4 12l5 5L20 6',
  full:'M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m13-5v4a1 1 0 0 1-1 1h-4',
  leave:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',
  back:'M9 5l-7 7 7 7M2 12h12a7 7 0 0 1 7 7',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  expand:'M13 4h7v7m0-7-7 7M4 13v7h7m-7 0 7-7',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.35 9.2a2.7 2.7 0 1 1 4.14 2.26C12.6 12 12 12.5 12 13.8M12 17h.01',
  tags:'M4.1 4a1 1 0 0 1 1-1H12l9 9-9 9-9-9V5a1 1 0 0 1 1-1m5 4.5A1.1 1.1 0 1 1 7 8.5a1.1 1.1 0 1 1 2.2 0',
  pin:'M12 21.5C10.6 20 4.5 14.3 4.5 9.6a7.5 7.5 0 1 1 15 0C19.5 14.3 13.4 20 12 21.5Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  noPin:'M5.6 5.4a7.44 7.44 0 0 0-1 4.1C4.6 14.3 10 19.7 12 21.5c.7-.7 1.8-1.7 2.9-3.1m2.8-3.6c1.1-1.8 1.8-3.6 1.8-5.3A7.5 7.5 0 0 0 9.1 2.6M3 3l18 18',
  compass:'M5 19l4.5-9.5L19 5l-4.5 9.5L5 19Zm4.5-9.5 5 5',
  walk:'M15.7 4.5a1.86 1.86 0 1 1-3.72 0 1.86 1.86 0 0 1 3.72 0ZM5 13l1.8-3.6 4.3-1.6q1.1-.31 2 .8l2.43 3.65L19.4 13m-7.5-4.3-1.7 5.1 4.2 2.8L16 22m-6-8-1.52 4.38L4.4 21',
  eye:'M2 12s3.3-7 10-7 10 7 10 7-3.3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  sky:'M3 8.5v-4a1 1 0 0 1 1-1h4.5m7 0H20a1 1 0 0 1 1 1v4M3 15.5v4a1 1 0 0 0 1 1h4.5m7 0H20a1 1 0 0 0 1-1v-4M6 16l4-6 3 4 2-3 3 5H6Z',
  grid:'M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 14h6v6H4z',
  hill:'M2 19 10 5l4 7 2-3 6 10H2Zm5-9 3 2 2-2',
  bulb:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  dusk:'M3 16h18M6 20h12M12 2v3M4 7l2 2m14-2-2 2M6.5 16a5.5 5.5 0 1 1 11 0',
  leaf:'M20 4C17 6 7 2 4 10c-2 6 3 11 9 9C20 17 20 7 20 4ZM4 21 15 10',
  snow:'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3m-6 16 3-3 3 3M4 11l3-2-1-3m14 7-3 2 1 3M6 18l1-3-3-2m14-7-1 3 3 2',
  museum:'M3 8c4 .3 6-1 9-4 3 3 6 4.3 9 4M5 10h14M5 18V10m14 8V10M9 18v-5h6v5M3 19h18m-9-17v2',
  tour:'M6 3.5 20 12 6 20.5V3.5Z',
  pause:'M8 5v14m8-14v14',
  loc:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v5m0 12v5M1 12h5m12 0h5',
}

export function icon(name:string,size=20){
  if(name==='flower')return blossom(size)
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
}
function blossom(size:number){
  return `<svg aria-hidden="true" viewBox="0 0 32 32" width="${size}" height="${size}">${[0,72,144,216,288].map(a=>`<g transform="rotate(${a} 16 16)"><path d="M16 16C11 14 8 6 13.8 1.7L16 4l2.2-2.3C24 6 21 14 16 16Z" fill="#ed9eae" stroke="#cd677e" stroke-width=".75"/><path d="M16 15V8" stroke="#bf6373" stroke-width=".96"/></g>`).join('')}<circle cx="16" cy="16" r="3.3" fill="#ffd17f" stroke="#c98254" stroke-width="1"/></svg>`
}

/** Hand-drawn elevations used as the index of the miniature campus. */
export function illustration(id:string) {
  const green='#246c65',dark='#1d514b',cream='#ead8b4'
  const roof=(x:number,y:number,s:number)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-16 0Q-10 1-8-6L-9-7Q0-6 9-7L8-6Q10 1 16 0L14 2H-14Z" fill="${green}" stroke="${dark}" stroke-width=".9"/>
  <path d="M-8-5L-11 0M-6-5-7 0M-3-5-3.5 0M0-5V0M3-5 3.5 0M6-5 7 0M8-5 11 0" stroke="#70a493" stroke-width=".82"/>
  <path d="M-10-7Q0-6 10-7M-15 1H15" stroke="#b3824b" stroke-width="1.18"/></g>`
  const building=(x:number,y:number,w:number,h:number,n:number,rows=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cream}" stroke="#987855" stroke-width=".8"/>${Array.from({length:n*rows},(_,i)=>`<rect x="${x+1.4+(w-2.8)/n*(i%n+.20)}" y="${y+1.3+(h-2.6)*Math.floor(i/n)/rows}" width="${(w-2.8)/n*.61}" height="${(h-2.6)/rows*.81}" fill="#435c5a"/>`).join('')}`
  const trees=(x:number,y:number,r:number)=>`<g transform="translate(${x} ${y}) scale(${r})"><path fill="#608962" d="M-4 0C-9-1-5-8-3-8Q-3-16 1-17T4-8Q9-1 4 0Z"/><ellipse fill="#90a865" cx="4.5" cy="-4.5" rx="4" ry="5.5"/><ellipse fill="#365f4a" cx="-4" cy="-4" rx="4" ry="5"/></g>`
  const scenes:Record<string,string>={
    wanlin:`<path d="M8 35H64L60 31H13Z" fill="#967550"/>
      <path d="M19 19H53V31H19Z" fill="#396763"/><path d="M23 22V31M27 22V31M32 22V31M37 22V31" stroke="#b4cac1"/>
      <path d="M4 10 23 7 68 13 52 27 18 22Z" fill="#8f9f98" stroke="#42625e"/>
      <path d="M4 10 24 12 61 12 36 5Z" fill="#e9dabc" stroke="#8f886f"/>
      <path d="M4 10 24 12 28 25 13 21Z" fill="#396862" stroke="#254a49"/>
      <path d="M24 12 68 13 53 28 28 25Z" fill="#e4d8bd" stroke="#846b4a"/>
      <path d="M32 15l2 3 2-3 2 3 2-3" stroke="#584d38" stroke-width="1.4" fill="none"/>
      <path d="M10 11l6 10M15 11l5 11M20 11l4 12" stroke="#b0c4b6"/>
      ${trees(9,34,.63)}${trees(62,34,.76)}<path d="M3 36h64M14 39h38" stroke="#538581" stroke-width="1.4"/>`,
    overview:`<circle cx="48" cy="10.8" r="6.9" fill="#e4ae65"/>
      <path d="M1 33Q12 6 19 18Q26 13 31 9Q38 1 52 22L57 18L70 32Z" fill="#86aba0"/>
      <path d="M2 33Q20 8 29 22L36 29Q46 18 50 19T70 32Z" fill="#428474"/>
      <path d="M1 33Q18 18 27 27T49 25Q57 24 70 33Z" fill="#244f49"/><path d="M6 35H66M26 38H48" stroke="#86ab9b" stroke-width="1.4"/>
      ${building(29,23,15,10,3)}${roof(36.5,22,.68)}${trees(17,33,.7)}${trees(53,33,.65)}`,
    dorm:`${building(6,19,60,16,13,2)}<path d="M4 18H68" stroke="${green}" stroke-width="3"/>
      ${[14,36,58].map(x=>`${building(x-6,13,12,22,3,3)}<rect x="${x-5}" y="19" width="10" height="16" fill="${cream}"/><path d="M${x-3.6} 35V26a3.6 3.6 0 0 1 7.2 0V35Z" fill="#344d47"/>${roof(x,13,.565)}`).join('')}
      ${trees(5,36,.53)}${trees(67,36,.65)}`,
    library:`${building(10,21,52,14,9)}
      ${building(25,8,22,18,5,2)}${roof(36,9,1)}<path d="M36 4V.3" stroke="#946934" stroke-width="1.7"/>
      ${roof(36,20,1.76)}${building(23,21,26,14,5)}
      ${[17,55].map(x=>building(x-7,21,14,14,3)+roof(x,21,.63)).join('')}
      <path d="M25 35h22l4 3H21Z" fill="#b8906a"/>${trees(8,36,.71)}${trees(64,36,.66)}`,
    admin:`${building(6,24,60,10,11)}${roof(13,23,.53)}${roof(59,23,.53)}
      ${building(20,14,32,20,5)}<path d="M16 15L24 10L36 4L48 10L56 15Z" fill="#619697" stroke="#254c53" stroke-width="1"/><path d="M21 10H51M14 15H58M36 4V15M36 4L24 15M36 4L48 15M36 4V1" stroke="#294e4e" stroke-width="1.3"/>
      ${[18,54].map(x=>building(x-4,25,8,10,1)+`<path d="M${x-4} 25a4 4 0 1 1 8 0Z" fill="#7f7868"/>`).join('')}
      <path d="M27 37l4-5h10l4 5" fill="#cdad7f"/>${trees(5,36,.52)}${trees(67,36,.54)}`,
    mountain:`<circle cx="25" cy="12" r="7.8" fill="#e3b767"/><path d="M2 33L13 21 18 23Q32 5 41 14L54 11 68 33Z" fill="#8db4a8"/>
      <path d="M1 34Q12 16 24 22Q30 26 43 12Q47 5 70 33Z" fill="#508674"/>
      ${building(41,9,7,9,2)}${roof(44.5,8,.32)}${roof(44.5,13,.44)}
      <path d="M1 35Q15 28 30 25Q44 10 50 21L68 34Z" fill="#27645a"/>${trees(57,35,1.13)}${trees(16,35,.91)}${trees(26,36,.66)}<path d="M5 36H68" stroke="#a5ac7b" stroke-width="1.5"/>`,
    gate:`${[10,24,48,62].map(x=>`<rect x="${x-1.6}" y="${x===24||x===48?3:9}" width="3.2" height="${x===24||x===48?33:27}" fill="${cream}" stroke="#70563b" stroke-width=".65"/>`).join('')}
      ${building(24,11,24,7,6)}${roof(36,11,.69)}${roof(17,15,.4)}${roof(55,15,.4)}`,
  }
  if(!scenes[id])return icon(id==='sakura'?'flower':id==='more'?'grid':'museum',26)
  return `<svg width="72" height="40" viewBox="0 0 72 40" class="elevation" aria-hidden="true"><ellipse cx="36" cy="35.5" rx="34" ry="2.4" fill="#28503d" opacity=".16"/>${scenes[id]}</svg>`
}
