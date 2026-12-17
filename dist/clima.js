let nighttime=false,cloudy=false
let city=JSON.parse(store.city||'null'),weather=null,fire=false,wet=false,bright=false,theme='',serial=0,br,scene=store.scene||'Automático'
const data=fetch('br.json').then(r=>r.json()).then(d=>{br=d;syncScene();return d})
const msg=s=>$('#status').textContent=s
const sliders=()=>[...all('#sounds input[data-name]')]
let mixing=false, mixReady=false
function restoreMix(){
 if(mixing||store.mixPaused==='1')return
 mixReady=true
 sliders().forEach(n=>{if(+n.value)n.dispatchEvent(new Event('input'))})
}
function mixState(on){
 mixing=on
 if(index===4){
  playing(on)
  $('#source').textContent=on?sliders().filter(n=>+n.value).map(n=>n.dataset.name).join(' + '):'Escolha no mixer'
 }
 $('#mix').textContent=on?'Pausar mistura':'Ouvir mistura'
 for(const b of all('[data-sound]')){
  const n=sliders()[+b.dataset.sound],enabled=on&&+n.value>0
  b.setAttribute('aria-pressed',String(enabled))
  b.title=(enabled?'Pausar ':'Ouvir ')+n.dataset.name.toLowerCase()
 }
}
function changeLevel(n,value){
 n.value=value
 n.dispatchEvent(new Event('input'))
}
sliders().forEach(n=>n.addEventListener('input',()=>{
 if(+n.value)store['last'+n.dataset.name]=n.value
 if(!mixReady||store.mixPaused==='1'){
  mixReady=true
  store.mixPaused='0'
  for(const other of sliders())if(other!==n&&+other.value)changeLevel(other,other.value)
 }
 mixState(sliders().some(x=>+x.value))
}))
$('#mix').onclick=()=>{
 if(mixing){
 const saved=sliders().map(n=>n.value)
 sliders().forEach(n=>changeLevel(n,0))
 sliders().forEach((n,i)=>{store['vol'+n.dataset.name]=n.value=saved[i]})
 store.mixPaused='1'
 mixState(false)
 }else{
 store.mixPaused='0'
 if(!sliders().some(n=>+n.value)){
  $('#mix').textContent='Aumente um volume abaixo'
  sliders()[0].focus();return
 }
 restoreMix()
 }
}
for(const b of all('[data-sound]'))b.onclick=()=>{
 const n=sliders()[+b.dataset.sound],playing=b.getAttribute('aria-pressed')==='true'
 if(playing)store['last'+n.dataset.name]=n.value
 if(!mixing&&store.mixPaused==='1'){
  store.mixPaused='0'
  for(const other of sliders())if(other!==n&&+other.value){
   store['last'+other.dataset.name]=other.value
   store['vol'+other.dataset.name]=other.value=0
  }
 }
 changeLevel(n,playing?0:+n.value||store['last'+n.dataset.name]||48)
}
mixState(false)
$('#onlySounds').onclick=()=>{
 store.smart='0';$('#smart').checked=false
 tune(4,true)
}
function preset(name){
 scene=store.scene=name
 if(name==='Chuva'||name==='Lareira'){
 const n=sliders()[name==='Chuva'?0:1]
 changeLevel(n,+n.value||store['last'+n.dataset.name]||48)
 }
 syncScene()
}
for(const [i,s] of ['Automático','Sol','Entardecer','Noite','Chuva','Lareira'].entries()){
 const b=document.createElement('button')
 b.innerHTML=icon(['clock','sun','sunset','moon','cloud-rain','flame'][i])+s
 b.onclick=()=>{preset(s);box.close()}
 $('#scenes').append(b)
}
$('#party').value=store.party||''
$('#party').onchange=e=>{store.party=e.target.value;syncScene()}
if(store.mini==='1'||(store.mini==null&&innerWidth<550&&innerHeight<800))$('#compact').click()
if(store.motion!=null)motion.checked=store.motion==='1'
motion.addEventListener('change',()=>store.motion=+motion.checked)
$('#smart').checked=store.smart==='1'
$('#smart').onchange=e=>{store.smart=+e.target.checked;delete store.slot;syncScene()}
for(const b of all('#next,#prev,#radios button'))b.addEventListener('click',()=>{store.smart='0';$('#smart').checked=false})
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
$('#search').oninput=async e=>{
 await data
 const q=norm(e.target.value.trim()),out=$('#results')
 out.replaceChildren()
 if(!q)return
 for(const c of br.cities.filter(c=>norm(c[0]).startsWith(q)).sort((a,b)=>a[0].length-b[0].length).slice(0,5)){
 const b=document.createElement('button');b.textContent=c[0]+' · '+c[1];b.onclick=()=>choose(c);out.append(b)
 }
 if(!out.children.length)out.textContent='Cidade não encontrada'
}
function choose(c){
 city=c;store.city=JSON.stringify(c);weather=null
 $('#search').value='';$('#results').replaceChildren();preset('Automático')
 syncScene();forecast()
}
$('#gps').onclick=()=>{
 const request=++serial
 const fail=()=>msg('Localização indisponível. Digite sua cidade acima.')
 if(!navigator.geolocation)return fail()
 msg('Localizando…')
 navigator.geolocation.getCurrentPosition(async pos=>{
 await data;if(request!==serial)return
 const {latitude:a,longitude:b}=pos.coords
 const dist=c=>(c[2]-a)**2+((c[3]-b)*Math.cos(a*Math.PI/180))**2
 const near=br.cities.reduce((c,d)=>dist(c)<dist(d)?c:d)
 choose(dist(near)<.6?near:['Local atual','',+a.toFixed(2),+b.toFixed(2),Intl.DateTimeFormat().resolvedOptions().timeZone])
 },()=>{if(request===serial)fail()},{timeout:10000,maximumAge:300000})
}
$('#forget').onclick=()=>{serial++;delete store.city;city=weather=null;msg('');syncScene()}
async function forecast(){
 if(!city)return
 const id=++serial
 msg('Consultando o clima…')
 try{
 const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+city[2].toFixed(2)+'&longitude='+city[3].toFixed(2)+'&current=temperature_2m,weather_code,is_day&timezone=auto&daily=sunrise,sunset&forecast_days=1',{signal:AbortSignal.timeout(10000)})
 const v=await r.json()
 if(!v.current||!v.daily)throw Error()
 if(id!==serial)return
 weather=v;syncScene()
 msg(city[0]+' · '+condition()+' · '+v.current.time.slice(11))
 }catch{if(id===serial){weather=null;syncScene();msg('Clima indisponível. Usando o horário local.')}} 
}
function condition(){
 const code=weather.current.weather_code
 return Math.round(weather.current.temperature_2m)+' °C · '+(code>=95?'Trovoadas':code>=71&&code<=77||code===85||code===86?'Neve':code>=51?'Chuva':code>=45?'Neblina':code>=3?'Nublado':code?'Poucas nuvens':'Céu limpo')
}
function syncScene(now=new Date()){
 document.body.classList.toggle("pixel",pixelMode());
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:city?.[4],dateStyle:'short',timeStyle:'short'})
 const [date,time]=fmt.format(now).split(' '),md=date.slice(5),cal=br?.events||{}
 const season=md<'03-20'||md>='12-21'?'Verão':md<'06-21'?'Outono':md<'09-22'?'Inverno':'Primavera'
 const suggestion=calendarTheme(date,cal,city,season)
 const event=yearPlan.rows.filter(r=>r.date===date&&r.title!==(store.party||suggestion)).map(r=>r.title).join(" · ")
 theme=store.party||suggestion
 const badge=$('#festival')
 badge.hidden=theme==='Sem eventos'||theme===season
 badge.textContent=theme
 $('#party').options[0].textContent='Automático · '+suggestion
 document.body.dataset.fest=theme
 const rise=weather?.daily.sunrise[0]?.slice(11)||'06:00',set=weather?.daily.sunset[0]?.slice(11)||'18:00'
 const mins=s=>+s.slice(0,2)*60 + +s.slice(3,5)
 const dusk=Math.abs(mins(time)-mins(set))<40,dawn=Math.abs(mins(time)-mins(rise))<38
 const auto=scene==='Automático',code=weather?.current.weather_code||0
 fire=scene==='Lareira';wet=scene==='Chuva'||auto&&code>=51
 bright=scene==='Sol'||(auto||wet)&&!dusk&&time>=rise&&time<set
 const night=scene==='Noite'||(auto||wet)&&!bright&&!dusk
 nighttime=night;cloudy=auto&&code>=3&&code<51
 const image=fire?'fire':bright?'day':'room'
 $('#scene').style.backgroundImage='url('+image+'.png)'
 $('#scene').style.filter=fire?'none':wet?'saturate(.62) brightness(.69) hue-rotate(12deg)':auto&&code>=3?'saturate(.62) brightness(.83)':night?'brightness(.71) hue-rotate(-15deg)':bright&&auto&&(dawn||time<'09:00')?'sepia(.29) brightness(1.04)':'none'
 document.body.classList.toggle('stars',!bright&&!wet&&!fire)
 $('#hour').textContent=time
 $('#sky').innerHTML=icon(wet?'cloud-rain':fire?'flame':auto&&code>=3?'cloud':bright?'sun':night?'moon':'sunset')
 $('#place').textContent=city?city[0]+(weather?' · '+Math.round(weather.current.temperature_2m)+'°':''):'Ativar clima'
 $('#today').textContent=md.split('-').reverse().join('/')+' · '+time+' · '+season+(theme!==season&&theme!=='Sem eventos'?' · '+theme:'')+(city?' · '+city[0]:'')+(event&&event!==theme?' · Hoje: '+event:'')
 $('#forget').hidden=!city
 all('#scenes button').forEach(b=>b.classList.toggle('chosen',b.textContent===scene))
 const slot=wet||night?2:bright?1:0
 if($('#smart').checked&&!active&&store.slot!==String(slot)){tune(slot,false);store.slot=slot}
 draw()
 if(!motion.checked)requestAnimationFrame(animate)
}
$("#pixels").checked=store.pixel!=="0";$("#pixels").onchange=e=>{store.pixel=+e.target.checked;syncScene()}
syncScene();forecast()
setInterval(()=>syncScene(),15000)
setInterval(forecast,1800000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncScene()})
function atmosphere(t,w,h){
 p.save()
 const k=Math.max(w/1672,h/941)
 p.translate((w-1672*k)*(w<=550?.64:w<=850?.6:.5),(h-941*k)*(w<=550?0:.5))
 p.scale(k,k)
 const sin=Math.sin
 function glow(x,y,r,c){
 const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
 }
 if(fire){
 if(pixelMode()){p.restore();return}
 p.globalCompositeOperation='lighter'
 p.globalAlpha=.34+.07*sin(t*6)+.04*sin(t*11)
 glow(800,542,340,'#ff702a')
 for(let i=0;i<9;i++){
 const x=704+i*24,y=563,dy=96+32*sin(t*4+i)+41*sin(i*.5)
 p.beginPath();p.moveTo(x-18,y);p.quadraticCurveTo(x-20,y-60,x+16*sin(i+t*4),y-dy);p.quadraticCurveTo(x+3,y-62,x+18,y);p.fillStyle='#ff931eb0';p.fill()
 }
 for(const [x,y,z] of dust.slice(0,52)){
 const a=(t*.35*z+y)%1;p.globalAlpha=1-a;p.fillStyle='#ff9d35';p.fillRect(705+x*192+sin(a*12+x*9)*8,560-a*208,2,4)
 }
 p.restore();return
 }
 p.beginPath()
 for(const [a,b] of [[470,581],[598,748],[760,1200],[1217,1325],[1340,1430]]){
 p.rect(a,0,b-a,241);p.rect(a,256,b-a,366)
 }
 if(!pixelMode())p.clip()
 p.beginPath();p.rect(0,0,1672,941);p.moveTo(958,640);p.lineTo(973,471);p.lineTo(1004,400);p.lineTo(1043,435);p.lineTo(1083,405);p.lineTo(1115,512);p.lineTo(1162,640);p.closePath();if(!pixelMode())p.clip("evenodd")
 if(wet){
 p.strokeStyle='#d8eaff70'
 for(const [x,y,z] of dust){
 const a=(y*660+t*(390+z*520))%660
 const b=470+940*x-a*.1
 p.beginPath();p.moveTo(b,a);p.lineTo(b-2,a+z*26);p.stroke()
 if(z>.55){p.fillStyle='#d7efff85';p.beginPath();p.ellipse(470+x*950,(y*622+t*5*z)%622,z*1.7,z*3,0,0,7);p.fill()}
 }
 }else if(bright){
 p.globalCompositeOperation='screen';p.globalAlpha=.2+.08*sin(t*.65);glow(1190+65*sin(t*.18),115,410,'#ffdd86')
 p.globalAlpha=.6;p.strokeStyle='#252450';p.lineWidth=2
 for(let i=0;i<5;i++){
 let x=(t*48+i*29)%1450,y=126+sin(t*.8+i)*13+i*9
 p.beginPath();p.moveTo(x-9,y+sin(t*5+i)*6);p.lineTo(x,y);p.lineTo(x+9,y+sin(t*5+i)*6);p.globalCompositeOperation='source-over';p.stroke()
 }
 }
 p.globalAlpha=1;p.globalCompositeOperation='source-over'
 if(theme==='Ano Novo'){
 for(let j=0;j<3;j++){
 let a=(t*.26+j/3)%1
 p.globalAlpha=(1-a)**2
 for(let i=0;i<45;i++){
 const r=(80+i%5*15)*Math.sqrt(a)
 p.fillStyle=['#ffdc77','#ffa1f3','#aaeaff'][j];p.fillRect(800+j*160+r*sin(i*2.4),170+Math.cos(i*2.4)*r+a*a*80,4,4)
 }
 }
 }else if(theme==='Natal'||theme==='Festa Junina'){
 for(let i=0;i<33;i++){
 let x=450+i*31,y=70+84*sin(i*.098)+3*sin(t+i*.2)
 p.fillStyle=['#ffa08e','#87fada','#ffe075'][i%3]
 p.shadowColor=p.fillStyle;p.shadowBlur=13+8*sin(t*2+i)
 if(theme==='Natal'){p.beginPath();p.arc(x,y,6,0,7);p.fill()}
 else{p.beginPath();p.moveTo(x,y);p.lineTo(x+24,y);p.lineTo(x+10,y+26);p.fill()}
 }
 }else if(['Carnaval','Inverno','Primavera','Outono','Verão'].includes(theme)){
 const warm=theme==='Verão',cold=theme==='Inverno'
 for(const [x,y,z] of dust.slice(0,theme==='Carnaval'?85:28)){
 p.save();p.translate(480+x*930+sin(y+t*.73)*48,(620*y+t*(15+z*29))%622)
 p.rotate(t+y*25)
 p.fillStyle=warm?'#ffe890aa':cold?'#b9eaff8a':theme==='Outono'?'#ffa45ecc':theme==='Primavera'?'#ffc4e9de':['#ff8fce','#ffda78','#93ffde'][Math.floor(z*3)]
 p.beginPath();p.ellipse(0,0,warm||cold?2:4+z*5,2.5,0,0,7);p.fill();p.restore()
 }
 }
 p.restore()
}
