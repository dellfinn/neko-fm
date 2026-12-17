const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s), store=nekoStorage
const icon=name=>'<i data-lucide="'+name+'"></i>', draw=paintIcons
const box=$('dialog')
all('[data-panel]').forEach(b=>b.onclick=()=>{
 all('article').forEach(a=>a.hidden=a.id!==b.dataset.panel)
 $('#report').textContent=(store[day()]||0)+' min de foco concluídos'
 box.showModal()
})
$('#closeBox').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#hide').onclick=()=>{
 const zen=document.body.classList.toggle('zen')
 $('#hide').innerHTML=icon(zen?'eye-off':'eye');draw()
}
document.onkeydown=e=>{if(e.key==='Escape')document.body.classList.contains('zen')&&$('#hide').click()}
const stations=[
 ['Lo-fi Hip Hop','Lofi Hip Hop Radio','https://stream.zeno.fm/0r0xa792kwzuv'],
 ['Chillhop','I ♥ CHILLHOP','https://streams.ilovemusic.de/iloveradio17.mp3'],
 ['Lo-fi Beats','Lofi Radio','https://play.streamafrica.net/lofiradio'],
 ['Bossa Lo-fi','Varanda de domingo',null],
 ['Só sons','Sons ambientes',null]]
let bossa=null
let index=0, audio=new Audio(), active=false
function playing(state){
 active=state
 document.body.classList.toggle('playing',state)
 $('#play').innerHTML=icon(state?'pause':'play')
 $('#play').title=state?'Pausar':index===4?'Ouvir sons':index===3?'Tocar bossa lo-fi':'Tocar rádio';draw()
}
function tune(i,on=true){
 if(document.getElementById('connection')){
  networkNotice.hidden=true;lostStation=null
 }
 index=(i+stations.length)%stations.length
 const [title,name,url]=stations[index]
 bossa?.stop();bossa=null
 $('#station em').textContent=index===3?'ORIGINAL':index===4?'':'● AO VIVO'
 $('#station em').hidden=index===4
 $('#radioLabel').hidden=index===4
 $('#mute').hidden=$('#volume').hidden=index===4
 $('#song').textContent=title
 $('#source').textContent=name
 audio.pause();audio.removeAttribute('src');audio.load()
 const a=audio=new Audio()
 store.station=index;playing(on&&index!==4)
 if(index===4){
  if(on){
   if(!mixing&&sliders().some(n=>+n.value))$('#mix').click()
   else mixState(mixing)
   if(!mixing&&!box.open)$('[data-panel="sounds"]').click()
  }
  return
 }
 if(!on)return
 if(typeof restoreMix==='function')restoreMix();a.volume=$('#volume').value/100
 if(index===3){
  bossa=startBossa(sound());bossa.setVolume(a.volume)
  return
 }
 $('#source').textContent='Conectando…'
 let watchdog
 function fail(){
  clearTimeout(watchdog)
  if(a===audio&&active)fallbackRadio(a)
 }
 function watch(){
  if(a!==audio||!active||watchdog)return
  watchdog=setTimeout(fail,12000)
 }
 a.onplaying=()=>{
  clearTimeout(watchdog);watchdog=null
  if(audio===a)$('#source').textContent=name
 }
 a.onwaiting=watch
 a.onended=a.onerror=fail
 watch()
 a.src=url;a.play().catch(fail)
}
stations.forEach(([title,name],i)=>{
 const b=document.createElement('button');b.textContent=i===3?'Bossa Lo-fi · Original brasileira':i===4?'Só sons ambientes':title+' · '+name
 b.onclick=()=>{box.close();tune(i)}
 $('#radios').append(b)
})
$('#play').onclick=()=>{
 if(index===4){
  if(mixing||sliders().some(n=>+n.value))$('#mix').click()
  else $('[data-panel="sounds"]').click()
 }else tune(index,!active)
}
$('#next').onclick=()=>tune(index+1)
$('#prev').onclick=()=>tune(index-1)
let previous=65
$('#volume').oninput=e=>{
 store.volume=e.target.value;audio.volume=e.target.value/100;bossa?.setVolume(audio.volume)
 $('#mute').innerHTML=icon(audio.volume?'volume-2':'volume-x');draw()
}
$('#mute').onclick=()=>{
 const v=$('#volume')
 if(+v.value){previous=v.value;v.value=0}else v.value=previous
 v.oninput({target:v})
}
const radioLevel=document.createElement('label')
radioLevel.id='radioLabel'
radioLevel.innerHTML='Música<input type="range" id="radioLevel" aria-label="Volume da rádio">'
$('#sounds h2').after(radioLevel)
radioLevel.lastChild.oninput=e=>{
 $('#volume').value=e.target.value
 $('#volume').dispatchEvent(new Event('input'))
}
$('#volume').addEventListener('input',e=>radioLevel.lastChild.value=e.target.value)
$('#volume').value=store.volume??65;$('#volume').dispatchEvent(new Event('input'));tune(Number(store.station||0),false)
let ctx
function sound(){
 ctx??=new AudioContext()
 ctx.resume();return ctx
}
;[['Chuva',1450],['Lareira',630],['Ondas do mar',980],['Vento',410],['Ruído branco',12000]].forEach(([name,freq])=>{
 const label=document.createElement('label')
 label.innerHTML=name+'<input type="range" value="0">'
 $('#sounds').append(label)
 label.lastChild.value=store['vol'+name]||0;label.lastChild.dataset.name=name;let gain
 label.lastChild.oninput=e=>{
 store['vol'+name]=e.target.value
 if(!gain&&!+e.target.value)return
 const c=sound()
 if(!gain){
 const buffer=c.createBuffer(1,c.sampleRate*14,c.sampleRate),data=buffer.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 if(name==='Lareira'){
 for(let j=0;j<data.length;j++)data[j]*=.32
 for(let n=0;n<95;n++){
 const at=Math.floor(Math.random()*(data.length-3000)),amp=Math.random()**3*5
 for(let k=0;k<3000;k++)data[at+k]+=(Math.random()-.5)*amp*Math.exp(-k/450)
 }
 }
 if(name==='Ondas do mar'||name==='Vento')for(let j=0;j<data.length;j++)data[j]*=.08+.9*(.5+.5*Math.sin(j*4*Math.PI/data.length))**2
 const src=c.createBufferSource(),filter=c.createBiquadFilter()
 gain=c.createGain();gain.gain.value=0;filter.frequency.value=freq
 src.buffer=buffer;src.loop=true;src.connect(filter).connect(gain).connect(c.destination);src.start()
 }
 gain.gain.setTargetAtTime(e.target.value/100*Math.sqrt(100/freq),c.currentTime,.06)
 }
})
const day=()=>new Date().toLocaleDateString('pt-BR')
let times=JSON.parse(store.times||'[25,5,15]'), mode=0,cycle=1,left,end
function showTime(){
 const t=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
 const display=$('#clock')
 if(display.textContent!==t){
  display.innerHTML=[...t].map(x=>x===':'?x:'<span>'+x+'</span>').join('')
  document.title=t+' • Neko FM'
 }
}
function render(){
 store.pomodoro=JSON.stringify({mode,cycle,left,end})
 showTime()
 $('#start').innerHTML=icon(end?'pause':'play')+(end?'Pausar':left===times[mode]*60?'Iniciar':'Continuar')
 all('#tabs button').forEach((b,i)=>b.classList.toggle('on',mode===i))
 $('#cycle').innerHTML=[1,2,3,4].map(i=>'<i class="'+(i<=cycle?'lit':'')+'"></i>').join('')+'<span>Ciclo '+cycle+' de 4</span>'
 draw()
}
function select(i){delete store.sharedMinutes;mode=i;end=0;left=times[i]*60;render()}
function advance(){
 if(!mode)select(cycle===4?2:1)
 else{cycle=mode===2?1:cycle%4+1;select(0)}
}
all('#tabs button').forEach((b,i)=>b.onclick=()=>select(i))
$('#reset').onclick=()=>select(mode)
$('#skip').onclick=advance
$('#start').onclick=()=>{sound();end=end?0:Date.now()+left*1000;render()}
setInterval(()=>{
 if(!end)return
 left=Math.max(0,Math.ceil((end-Date.now())/1000));showTime()
 if(!left){
 if(!mode)store[day()]=Number(store[day()]||0)+(store.sharedMinutes?Math.round(+store.sharedMinutes):times[0])
 advance()
 if(!ctx)return;const c=sound(),o=c.createOscillator(),g=c.createGain()
 o.frequency.value=660;g.gain.value=.18;g.gain.exponentialRampToValueAtTime(.001,c.currentTime+2)
 o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+2)
 }
},250)
const inputs=[...all('#config input')]
inputs.forEach((n,i)=>Object.assign(n,{min:1,max:180,required:true,value:times[i]}))
$('#config').onsubmit=e=>{
 e.preventDefault();times=inputs.map(n=>+n.value);store.times=JSON.stringify(times);select(mode);box.close()
}
if(store.pomodoro){
 const saved=JSON.parse(store.pomodoro)
 ;({mode,cycle,left,end}=saved)
 if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000))
 render()
}else select(0)
let tasks=JSON.parse(store.todos||'[]')
function update(){
 store.todos=JSON.stringify(tasks)
 $('#count').textContent=tasks.filter(t=>t.done).length+'/'+tasks.length
 $('#list').replaceChildren()
 tasks.forEach((t,i)=>{
 const row=document.createElement('div')
 row.innerHTML='<input type="checkbox" aria-label="Concluída"><span></span><button title="Excluir">'+icon('trash-2')+'</button>'
 row.children[1].textContent=t.name;row.firstChild.checked=t.done
 row.firstChild.onchange=()=>{t.done=!t.done;update()}
 row.lastChild.onclick=()=>{tasks.splice(i,1);update()}
 $('#list').append(row)
 });draw()
}
$('#add').onsubmit=e=>{
 e.preventDefault();const n=$('#add input')
 if(n.value.trim())tasks.push({name:n.value.trim(),done:false})
 n.value='';update();n.focus()
}
update()
$('textarea').value=store.notes||''
$('textarea').oninput=e=>store.notes=e.target.value
const canvas=$('canvas'),p=canvas.getContext('2d'),motion=$('#move')
motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
const dust=Array.from({length:220},()=>[Math.random(),Math.random(),Math.random()])
function animate(ms){
 const w=innerWidth,h=innerHeight,t=ms/1000
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 p.clearRect(0,0,w,h)
 if(pixelMode())paintRio(motion.checked?t:0,w,h)
 followCat(w,h)
 decorate(motion.checked?t:0,w,h)
 paintFriends(motion.checked?t:0,w,h)
 if(!motion.checked)return
 const rain=false;atmosphere(t,w,h)
 if(!fire&&!pixelMode())cityLights(t,w,h)
 for(const [x,y,z] of dust){
 const depth=1+z*4
 if(rain){
 p.strokeStyle='rgba(205,211,255,'+(.05+.16*z)+')'
 let Y=(y*h+t*depth*100)%h
 p.beginPath();p.moveTo(x*w,Y);p.lineTo(x*w-3,Y+depth*5);p.stroke()
 }
 if(z<.68)continue
 p.globalAlpha=.4+.36*Math.sin(t*1.6+x*120)
 p.fillStyle='#ffe6bf';p.shadowColor='#ffc87a';p.shadowBlur=8
 p.beginPath();p.arc(x*w+12*Math.sin(t*.45+y*30),(y*h+h-t*depth%h)%h,z*1.65,0,Math.PI*2);p.fill()
 p.globalAlpha=1;p.shadowBlur=0
 }
 requestAnimationFrame(animate)
}
motion.onchange=()=>{if(motion.checked)requestAnimationFrame(animate)}
document.addEventListener("DOMContentLoaded",()=>requestAnimationFrame(animate))
$('#compact').onclick=()=>{
 const mini=$('main').classList.toggle('mini');store.mini=+mini
 $('#compact').title=mini?'Expandir timer':'Recolher timer'
 $('#compact').innerHTML=icon(mini?'expand':'minus');draw()
}
$('#bars').innerHTML=Array.from({length:9},(_,i)=>'<i style="animation-delay:-'+(i*1.31%2)+'s;animation-duration:'+(.32+i*.043)+'s"></i>').join('')
function cityLights(t,w,h){
 if(w<=550)return
 const scale=Math.max(w/1672,h/941)
 p.save()
 p.translate((w-1672*scale)/2,(h-941*scale)/2)
 p.scale(scale,scale)
 for(const [x,y,r,color] of [[826,278,12,'255,45,90'],[1430,400,135,'255,151,52'],[938,79,82,'255,220,162'],[1270,339,8,'255,30,70']]){
 let g=p.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+color+','+(.32+.21*Math.sin(t*(r<20?3:1.2)))+')')
 g.addColorStop(1,'rgba('+color+',0)')
 p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let j=0;j<3;j++){
 p.beginPath()
 for(let i=0;i<110;i++){
 const a=i/110
 p.lineTo(706+(6+a*13)*Math.sin(t*1.8-a*7+j*.65)-18*a,665-i)
 }
 p.strokeStyle='rgba(255,215,230,'+(.075+.045*Math.sin(t+j))+')';p.lineWidth=5;p.stroke()
 }
 p.restore()
}
