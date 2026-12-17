const sheet=document.createElement('style')
sheet.textContent=`
#tools{display:grid;grid-template-columns:minmax(0,1.36fr) minmax(0,1fr);gap:9px;margin-top:11px}
#tools button.glass{width:100%;padding:12px 4px;margin:0;font-size:14px;gap:6px;min-height:44px}
#tools #task svg:last-child{display:none}
#tools small{margin:0;padding:2px 5px;font-size:11px}
#dates select{color:#fff;background:#352547;padding:7px;width:100%;font:inherit;margin:12px 0;border:1px solid #75558f}
#dates>div{grid-template-columns:22px 1fr minmax(70px,31%);font-size:13px}
#dates>div span:last-child{text-align:right}
#together p{line-height:1.45;color:#e7dbff}
#together button{background:#ffc192;color:#241132}
#together input{width:100%;font:14px monospace}
#together small{display:block;line-height:1.5;background:none}
#tools #sync[data-linked=true]{color:#ffce8b}
@media(max-width:380px){#tools button.glass{font-size:12px;gap:4px}#tools #count{display:none}}
`
document.head.append(sheet)
const toolsRow=document.createElement('div')
toolsRow.id='tools'
const syncBtn=document.createElement('button')
syncBtn.className='glass';syncBtn.id='sync'
syncBtn.innerHTML=icon('users')+'Sincronizar'
$('#task').before(toolsRow);toolsRow.append($('#task'),syncBtn)
const together=document.createElement('article')
together.id='together';together.hidden=true
together.innerHTML='<h2>Estudar junto</h2><p id="syncText"></p><button id="shareTime"></button><input readonly aria-label="Link do ciclo" id="joinLink" hidden><p id="syncResult" role="status"></p><small>O link sincroniza o fim deste ciclo pelo relógio dos aparelhos. Pausas e mudanças posteriores são individuais. Nenhuma tarefa ou localização é compartilhada.</small>'
box.append(together)
const agendaBtn=$('nav [data-panel="weather"]')
if(agendaBtn){
 agendaBtn.title='Agenda brasileira'
 agendaBtn.innerHTML=icon('calendar')
 agendaBtn.addEventListener('click',()=>{
  $('#agenda').open=true
  $('#agenda').scrollIntoView({block:'nearest'})
 })
}
draw()
const timeLabel=ms=>new Date(ms).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
function openSync(invite=0){
 all('article').forEach(a=>a.hidden=a!==together)
 if(!box.open)box.showModal()
 const action=$('#shareTime'),status=$('#syncResult'),url=$('#joinLink')
 status.textContent='';url.hidden=true;action.hidden=false
 const text=$('#syncText')
 if(invite){
  if(!Number.isSafeInteger(invite)||invite<=Date.now()||invite>Date.now()+10800000){
   text.textContent='Este convite expirou ou é inválido. Peça um novo link.'
   action.hidden=true;return
  }
  text.textContent='Entrar no foco até '+timeLabel(invite)+'? Isso substitui o timer atual.'
  action.textContent='Entrar no ciclo'
  action.onclick=()=>{
   if(invite<=Date.now())return openSync(invite)
   sound();mode=0;end=invite;left=Math.ceil((end-Date.now())/1000)
   store.sharedEnd=end;store.sharedMinutes=left/60
   render();box.close()
  }
  return
 }
 const running=end&&mode===0
 text.textContent=running?'Seu ciclo termina às '+timeLabel(end)+'. Envie o link para alguém estudar junto.':'Inicie um foco de '+times[0]+' minutos e envie o link. '+(mode||left!==times[0]*60?'O timer atual será reiniciado.':'')
 action.textContent=running?'Copiar link do ciclo':'Iniciar e copiar link'
 action.onclick=async()=>{
  if(!end||mode!==0||end<=Date.now()){
   sound();select(0);$('#start').click()
  }
  const link=new URL(location.href)
  link.search='';link.hash='foco='+end
  url.value=link.href;url.hidden=false
  action.textContent='Copiar novamente'
  text.textContent='Foco até '+timeLabel(end)+'. Compartilhe o link antes do fim do ciclo.'
  try{await navigator.clipboard.writeText(link.href);status.textContent='Link copiado!'}
  catch{url.select();status.textContent='Copie o link acima para convidar alguém.'}
 }
}
syncBtn.onclick=()=>openSync()
function acceptLink(){
 if(!location.hash.startsWith('#foco='))return
 const target=Number(location.hash.slice(6))
 history.replaceState(null,'',location.pathname+location.search)
 openSync(target||-1)
}
window.addEventListener('hashchange',acceptLink)
if(privacyPrompt.open)privacyPrompt.addEventListener("close",acceptLink,{once:true})
else acceptLink()
let cabinFrame=-1
function paintCabin(t,w,h){
 const width=Math.round(w/h*270)
 if(t&&t-cabinFrame<.055&&rio.width===width)return
 cabinFrame=t
 const W=rio.width=width
 rio.height=270
 const {sin,cos,floor,round}=Math
 const x=round(W*(W>320?.59:.5))
 const dark='#140f28',wood='#65314a',honey='#ffc15e'
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){
   const dx=round(w*Math.sqrt(1-(j/h)**2))
   rect(x-dx,y+j,dx*2+1,1,c)
  }
 }
 function glow(x,y,r,c){
  const gradient=g.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,c);gradient.addColorStop(1,'transparent')
  rect(x-r,y-r,r*2,r*2,gradient)
 }
 rect(0,0,W,270,dark)
 for(let j=0;j<16;j++)rect(0,j*12,W,11,j%3?'#492340':'#51283f')
 for(let i=0;i<2;i++){
  const a=i?x+89:x-187
  rect(a-5,20,103,149,dark)
  rect(a,25,93,139,'#241954')
  glow(a+35,96,80,'#ca72e480')
  if(i){oval(a+53,68,12,12,'#fff3b9');glow(a+53,68,33,'#ffbc7c60')}
  for(let n=0;n<11;n++){
   const u=a+n*9,v=84+sin(n)*16
   for(let j=0;j<46;j++)rect(u-j*.23,v+j,j*.46,1,'#291937')
  }
  for(let j=0;j<98;j++)rect(a+(j*53+sin(t+j)*3+92)%92,25+(j*23+t*(7+j%4))%123,1,1,'#ffe5ebac')
  rect(a+46,25,4,139,dark);rect(a,80,93,4,dark)
 }
 for(let i=0;i<6;i++){
  const v=i*13
  rect(x-77,v,154,13,'#2e172c')
  for(let j=0;j<5;j++){
   const a=x-76+j*31
   rect(a,v,30,12,(j+i)%2?wood:'#73394b')
   rect(a,v,30,1,'#9d5257')
  }
 }
 rect(x-81,74,162,112,'#22122b')
 for(let i=0;i<11;i++)for(let j=-1;j<=1;j+=2){
  const a=x+(j>0?57:-78),v=81+i*10
  rect(a,v,21,9,i%2?'#733545':'#88454a')
  rect(a+(j>0?0:19),v,2,9,'#f58245')
 }
 rect(x-57,80,114,106,'#200e20')
 for(let j=0;j<8;j++)for(let n=0;n<6;n++)rect(x-56+19*n,84+12*j,18,11,(n+j)%2?'#3d1722':'#361425')
 rect(x-88,68,176,13,'#54243b');rect(x-89,67,178,3,'#ff9861')
 rect(x-86,79,172,3,'#2b1323')
 for(let n=-4;n<=4;n++){
  const a=x+n*19,v=69+5*cos(n*2)
  rect(a,v,1,5,dark);oval(a,v+6,2,2,honey);glow(a,v+6,10+sin(t+n)*2,'#ff9612bc')
 }
 for(const dx of [-65,-44,40,59]){
  const y=dx%2===0?54:46
  rect(x+dx,y,7,67-y,'#ffc994');oval(x+dx+3,y-4,1,3,'#fffab6')
  glow(x+dx+3,y-4,17+sin(t*3+dx)*3,'#ffac3a9c')
 }
 rect(x-17,38,34,29,dark);rect(x-14,41,28,23,'#b45b5b')
 oval(x,52,10,10,'#ffcd93');rect(x-1,45,2,8,dark);rect(x,52,6,2,dark)
 rect(0,187,W,83,'#31172f')
 for(let j=0;j<9;j++)rect(0,188+j*10,W,9,j%2?wood:'#502338')
 rect(x-88,180,176,12,dark);rect(x-87,181,174,3,'#c96953')
 glow(x,169,126+5*sin(t*6),'#ff7824da')
 for(let i=0;i<17;i++){
  const a=x-40+i*5,b=17+(1-Math.abs(i-8)/9)*(28+sin(t*4+i)*12+cos(t*7+i*.5)*9)
  for(let j=0;j<b;j++){
   const z=j/b,r=round((1-z)*10)
   rect(a-r+sin(z*6+t*5+i)*z*7,171-j,2*r+1,1,z<.29?'#ffeb72':z<.62?'#ff9d20':'#fc5020')
  }
 }
 for(let i=0;i<50;i++){
  const a=(i*.47+t*.36)%1
  rect(x+sin(i*35)*38+sin(a*8+i)*4,170-a*80,1,2,i%3?honey:'#ff7848')
 }
 for(let i=0;i<2;i++)for(let j=-39;j<=39;j++){
  const y=166+(i?1:-1)*j*.23
  rect(x+j,y,1,8,'#4e2028');rect(x+j,y,1,2,'#ff8134')
 }
 oval(x,214,107,16,'#421936');oval(x,213,100,14,'#9b4251');oval(x,213,87,10,'#682442')
 const hour=Number($('#hour').textContent.slice(0,2))
 const phase=t%(hour>=22||hour<6?85:43)
 const waking=Math.max(0,Math.min(1,(phase-3)/2,(16-phase)/2))
 const cat=Math.min(W-33,x+43)-waking*6
 const lift=round(waking*(10+sin(t*2)))
 catSpot={x:cat-15,y:198-lift}

 oval(cat,205,36,12,'#481731')
 oval(cat+6,198,29,13+round(sin(t*2)),dark)
 g.save();g.translate(0,-lift)
 oval(cat-15,198,15,11,dark)
 for(let j=0;j<9;j++){
  rect(cat-28,181+j,j+1,1,dark);rect(cat-4-j,181+j,j+1,1,dark)
 }
 for(let i=0;i<30;i++)rect(cat-17+cos(i*.105)*15,196-sin(i*.105)*11,3,3,'#c093ff')
 oval(cat-3,198,5,6,'#916bd8')
 for(let j=0;j<2;j++){if(lift>4&&t%4<3.7){oval(cat-23+j*10,199,2,3,honey);rect(cat-23+j*10,198,1,3,dark);continue}rect(cat-25+j*10,199,5,1,'#e78d97');rect(cat-24+j*10,200,3,1,'#e78d97')}
 g.restore()
 for(let i=0;i<26;i++)oval(cat+26-i,206+sin(i*.12+t*1.8)*i*.13,3,3,'#291639')
}
let catSpot=null
const petButton=document.createElement('button')
petButton.id='pet'
petButton.title='Fazer carinho'
petButton.setAttribute('aria-label','Fazer carinho no gato')
document.body.append(petButton)
function followCat(w,h){
 petButton.hidden=!pixelMode()||!catSpot
 if(petButton.hidden)return
 petButton.style.left=catSpot.x*w/rio.width+'px'
 petButton.style.top=catSpot.y*h/270+'px'
}
petButton.onclick=()=>{
 if(!motion.checked)return
 const heart=document.createElement('span')
 heart.className='heart'
 heart.style.left=petButton.style.left
 heart.style.top=petButton.style.top
 document.body.append(heart)
 setTimeout(()=>heart.remove(),1500)
}
