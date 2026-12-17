// Each seat keeps its own coat colour, even when a neighbour leaves.
const friendCoats = [
 ['#f7a35d','#b75746','#a7f1e5'],
 ['#e7d3fe','#967fc7','#ffb071'],
 ['#8ccad6','#49668f','#ffd797'],
 ['#ffddba','#cb8f76','#fb85a1'],
 ['#ec91af','#a5537b','#9ae5fd']
]

function paintFriends(t,w,h){
 if(!roomFriends.length)return
 const now=Date.now()
 const zen=document.body.classList.contains('zen')
 const panel=document.querySelector('main').getBoundingClientRect()
 const player=document.querySelector('footer').getBoundingClientRect()
 // The desk is slightly higher than the player. Leave its centre to Neko.
 const base=Math.round(Math.min(h*.835,zen?h:player.top-7))
 const beside=!zen&&panel.bottom>base-30*Math.max(1,Math.min(4,Math.floor(h/275)))
 let left=beside?panel.right+6:6
 let width=w-left-6
 if(width<128){
  // When the phone has a very short viewport, use the gap under the tools.
  left=6
  width=w-12
 }
 const narrow=width<920||beside
 const step=Math.max(1,Math.min(Math.floor(h/275),Math.floor(width/(narrow?165:300)),4))
 const pos=narrow?[.31,.70,.10,.906]:[.28,.773,.17,.936]
 let y=base
 if(!zen&&panel.right>=w-128&&panel.bottom>base-step*32){
  y=Math.min(player.top-4,panel.bottom+step*32+7)
 }
 // Seats alternate left and right so two readers face one another.
 roomFriends.slice(0,4).forEach((friend,i)=>{
  const x=Math.round(left+width*pos[i])
  const elapsed=now-friend.joined
  const waveAge=now-friend.wave
  const greeting=t&&elapsed>=0&&elapsed<1850
  const hello=t&&waveAge>=0&&waveAge<5600
  const rise=greeting?Math.round(Math.sin(Math.PI*Math.min(1,elapsed/650))*4):0
  p.save()
  p.translate(x,Math.round(y))
  p.scale(i%2?-step:step,step)
  drawReader(friend.slot,t,hello,greeting,rise)
  p.restore()
 })
}

function drawReader(slot,t,hello,greeting,rise){
 const [fur,shade,phones]=friendCoats[slot]||friendCoats[0]
 const ink='#221731',cream='#fff2da',pink='#ff809a'
 const phase=t*1.6+slot*1.91
 const bob=t?Math.round(.75*Math.sin(phase)):0
 const lift=hello||greeting
 function r(x,y,w,h,c){
  p.fillStyle=c
  p.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function rounded(x,y,w,h,c){
  r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c)
 }
 // Tail, rump and two front paws above an open book.
 rounded(-12,-3,24,4,'#160e32ad')
 p.translate(0,-rise)
 for(let j=0;j<11;j++){
  const x=-8-5*Math.sin(j*.22)+Math.sin(phase)*j*.14
  const y=-4-j
  rounded(x-2,y-1,5,4,ink)
  r(x-1,y,3,2,j>7?cream:j>5?shade:fur)
 }
 rounded(-8,-14,17,13,ink)
 rounded(-7,-14,15,12,shade)
 rounded(-4,-11,10,10,cream)
 // A small tilt towards the next reader as the music plays.
 p.save()
 p.translate(0,-16+bob)
 for(const d of [-1,1]){
  const tip=d*8
  for(let n=0;n<6;n++){
   r(tip-(d===1?n:0),n-11,1+n,1,ink)
   if(n>1)r(tip+d*-1-(d===1?n-2:0),n-10,n-1,1,n<4?fur:pink)
  }
 }
 rounded(-10,-6,21,13,ink)
 rounded(-9,-5,19,11,fur)
 r(-7,5,15,1,shade)
 rounded(-5,2,12,4,cream)
 for(let k=-1;k<=1;k++)r(k*3,-5,2,k===0?4:3,shade)
 r(-6,-8,13,2,ink);r(-6,-8,13,1,phones)
 for(const d of [-1,1]){
  const ear=d*10
  rounded(ear-2,-3,5,8,ink)
  rounded(ear-1,-2,3,6,phones)
  r(ear,-1,1,3,cream)
  const eye=d*4+1
  if(lift){
   r(eye-1,0,3,1,ink);r(eye,-1,1,1,ink)
  }else if(t&&(t+slot*1.07)%4.7<.19){
   r(eye-1,1,3,1,ink)
  }else{
   r(eye-1,-1,2,3,ink)
   r(eye-1,-1,1,1,cream)
  }
  r(eye-1,3,2,1,pink)
 }
 r(1,2,1,1,ink);r(0,3,1,1,ink);r(2,3,1,1,ink)
 p.restore()
 for(const d of [-1,1]){
  const x=d*5
  r(x-4,-5,9,5,ink);r(x-3,-5,7,4,cream)
  r(x-2,-4,5,1,shade);r(x-3,-1,7,1,phones)
  r(x-4,0,9,1,ink)
  const raised=lift&&d===1
  const pawX=raised?11+Math.round(Math.sin(t*9)):x*1.5
  const pawY=raised?-10:-6
  rounded(pawX-2,pawY-2,6,5,ink)
  rounded(pawX-1,pawY-1,4,3,cream)
  if(raised)r(pawX,pawY,2,1,pink)
 }
 if(lift){
  const v=-34+Math.round(Math.sin(t*3))
  r(-3,v,2,1,pink);r(1,v,2,1,pink)
  r(-4,v+1,8,2,pink);r(-3,v+3,6,1,pink)
  r(-2,v+4,4,1,pink);r(-1,v+5,2,1,pink)
  r(-2,v+1,1,1,cream)
 }
}
