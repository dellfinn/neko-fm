const pick=$('#locationPick'),postcard=$('#postcard')
let lightMode=store.view==='light',placeNow,hasPhoto=false,photoKey=''
pick.value=store.locationPick||(store.scene==='Lareira'?'cabin':'auto')
if(!pick.value)pick.value='auto'
function resolveLocation(hour){
 placeNow=pick.value==='auto'?(hour<5||hour>=21?'cabin':hour<14?'rio':'sp'):pick.value
 pick.options[0].textContent='Auto · '+({rio:'Rio',sp:'Paulista',cabin:'Lareira'})[placeNow]
 return placeNow
}
pick.onchange=()=>{store.locationPick=pick.value;syncScene()}
function changeView(light){
 lightMode=light
 store.view=light?'light':'anim'
 if(!light&&!motion.checked){
  motion.checked=true
  motion.dispatchEvent(new Event('change'))
 }
 updateView()
}
$('#lite').onclick=()=>changeView(true)
$('#animated').onclick=()=>changeView(false)
function updateView(){
 document.body.classList.toggle('still',!motion.checked)
 document.body.classList.toggle('light',lightMode)
 $('#lite').setAttribute('aria-pressed',lightMode)
 $('#animated').setAttribute('aria-pressed',!lightMode)
 postcard.style.filter=fire?'none':wet?'saturate(.63) brightness(.79)':nighttime?'brightness(.74)':cloudy?'saturate(.74)':'none'
 const next=!lightMode?'':placeNow==='rio'?'guanabara.webp':fire?'fire.webp':bright?'paulista-dia.webp':'paulista.webp'
 if(next!==photoKey){
  photoKey=next
  hasPhoto=false
  postcard.hidden=true
  postcard.style.backgroundImage=''
  rio.style.display=''
  if(next){
   const img=new Image()
   img.onload=()=>{
    if(photoKey!==next)return
    hasPhoto=true
    postcard.style.backgroundImage='url('+next+')'
    postcard.className=fire?'hearth':placeNow==='rio'?'coffee bay':'coffee'
    postcard.hidden=false
    rio.style.display='none'
    redraw()
   }
   img.onerror=()=>{if(photoKey===next)photoKey=''}
   img.src=next
  }
 }
 redraw()
}
function paulista(t,W,rect,line,rnd){
 const glass=bright?'#6d8dab':'#49386b'
 const sun=bright?'#ffe5bd':'#ffc288'
 for(let x=0;x<W;x+=20){
  const y=70+Math.floor(rnd()*53)
  rect(x,y,21,80,glass)
  rect(x+14,y,6,80,'#352d53')
  if(y<90){rect(x+9,y-27,1,27,'#47395e');rect(x+9,y-28,1,2,'#ff6679')}
  for(let j=y+4;j<146;j+=5)for(let k=1;k<14;k+=4)
   rect(x+k,j,3,2,rnd()<.3?sun:'#423956')
 }
 rect(0,144,W,40,'#342c55')
 const m=Math.floor(W*.71)
 for(let x=0;x<W;x+=8){
  const y=133+rnd()*8
  rect(x,y,10,13,'#225056');rect(x,y,6,4,'#5c9275')
 }
 for(let j=0;j<6;j++){
  line(m,145,(j-1)*W/3,180,j%2?'#8a6b8a':'#d39991')
  for(let i=0;i<9;i++){
   const f=((i+t*.85)/9)%1
   rect(m+((j-1)*W/3-m)*f*f,145+35*f*f,1+4*f,1+f,j<3?'#ff837e':sun)
  }
 }
 // MASP: free span, suspended exhibition hall and two red portal frames.
 const x=m-99
 rect(x,113,85,27,'#2b2347')
 rect(x,117,85,17,glass)
 for(let i=1;i<84;i+=4)rect(x+i,119,3,13,i%3?sun:'#976f84')
 for(const a of [x+3,x+76]){
  rect(a,102,5,52,'#b32b4b');rect(a,102,2,52,'#ff6452')
 }
 rect(x+3,102,78,5,'#df3848');rect(x+3,102,78,1,'#ff886a')
}
