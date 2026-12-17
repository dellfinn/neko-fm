// Only anonymous seat tokens and room identifiers travel to the presence API.
const presenceURL='https://neko-fm-salas.maroonsouffle64.chatgpt.site/room'
const roomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
let roomFriends=[],session=null,pulseTimer,roomBusy=false
const identity=roomId()
function roomRequest(id,action){
 const body=JSON.stringify({room:id,token:identity,action})
 return fetch(presenceURL,{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:action==='leave',signal:AbortSignal.timeout(9000)})
}
function showSeats(members=[],now=0){
 const old=roomFriends
 roomFriends=members.filter(m=>!m.mine).map(m=>{
  const prev=old.find(x=>x.slot===m.slot&&x.entered===m.joined)
  return {slot:m.slot,entered:m.joined,joined:prev?.joined||Date.now(),mark:m.wave,
   wave:m.wave&&m.wave!==prev?.mark&&now-m.wave<12000?Date.now():prev?.wave||0}
 })
 const label=!session?'Sincronizar':members.length?'Sala '+members.length+'/5':'Reconectando'
 if(syncBtn.textContent!==label)syncBtn.innerHTML=icon('users')+label
 syncBtn.dataset.linked=String(!!session)
 syncBtn.title=session?'Gerenciar sala de estudo':'Estudar junto'
 $('#seatCount').textContent=session?label:''
 if(!motion.checked)requestAnimationFrame(animate)
 draw()
}
function dropRoom(send=true){
 const old=session
 clearTimeout(pulseTimer);session=null
 if(send&&old)roomRequest(old.id,'leave').catch(()=>{})
 showSeats()
 $('#roomControls').hidden=true
 if(location.hash.startsWith('#sala='))history.replaceState(null,'',location.pathname+location.search)
}
async function pulse(action='pulse'){
 const current=session
 if(!current||roomBusy)return
 if(current.until<=Date.now()){dropRoom();if(box.open&&!together.hidden)openSync();return}
 roomBusy=true
 try{
  let r=await roomRequest(current.id,action)
  if(current!==session)return
  if(r.status===410)r=await roomRequest(current.id,'join')
  if(current!==session)return
  if(r.status===409){dropRoom(false);openSync();$('#syncResult').textContent='A sala ficou cheia durante a reconexão.';return}
  if(!r.ok)throw Error()
  const result=await r.json()
  if(current===session){showSeats(result.members,result.now);return true}
 }catch{if(current===session)showSeats()}
 finally{
  roomBusy=false
  if(current===session){
   clearTimeout(pulseTimer)
   pulseTimer=setTimeout(()=>pulse(),document.hidden?18000:5500)
  }
 }
}
function setupRoomUI(){
 together.insertAdjacentHTML('afterbegin','<div id="roomControls" hidden><strong id="seatCount"></strong><button id="wave">Acenar</button><button id="exitRoom">Sair da sala</button></div>')
 $('#wave').onclick=async()=>{
  if(!session||roomBusy)return
  $('#wave').disabled=true
  const sent=await pulse('wave')
  $('#syncResult').textContent=!sent?'Não foi possível acenar agora. Tente novamente.':roomFriends.length?'Aceno enviado.':'Convide alguém para estudar com você.'
  setTimeout(()=>$('#wave').disabled=false,5000)
 }
 $('#exitRoom').onclick=()=>{dropRoom();box.close()}
 together.querySelector('small').textContent='Até 5 pessoas, incluindo você. Cada aba conectada ocupa uma vaga. Só compartilhamos presença anônima e acenos. O fim do foco é sincronizado, mas as pausas são individuais.'
}
function showLink(){
 const url=new URL(location.href)
 url.search='';url.hash='sala='+session.id+'.'+session.until
 $('#joinLink').value=url.href;$('#joinLink').hidden=false
 $('#shareTime').textContent='Copiar convite'
 $('#roomControls').hidden=false
 $('#syncText').textContent='Sala até '+timeLabel(session.until)+'. Compartilhe o link com quem vai estudar com você.'
 history.replaceState(null,'',url.href)
}
async function copyInvite(){
 showLink()
 try{await navigator.clipboard.writeText($('#joinLink').value);$('#syncResult').textContent='Convite copiado!'}
 catch{$('#joinLink').select();$('#syncResult').textContent='Copie o link acima.'}
}
async function enterRoom(id,until,host){
 const action=$('#shareTime')
 if(action.disabled)return
 action.disabled=true
 $('#syncResult').textContent='Conectando…'
 try{
  const res=await roomRequest(id,'join')
  if(res.status===409){$('#syncResult').textContent='Sala cheia (5/5). Tente de novo quando alguém sair.';return}
  if(!res.ok)throw Error()
  const result=await res.json()
  if(!box.open||together.hidden||until<=Date.now()){
   roomRequest(id,'leave').catch(()=>{});$('#syncResult').textContent='Convite encerrado.';return
  }
  if(session&&session.id!==id)dropRoom()
  session={id,until}
  if(!host||!end||mode!==0){
   mode=0;end=until;left=Math.ceil((until-Date.now())/1000)
   store.sharedMinutes=left/60;render()
  }
  showSeats(result.members,result.now)
  clearTimeout(pulseTimer);pulseTimer=setTimeout(()=>pulse(),5000)
  showLink();action.onclick=copyInvite
  if(host)await copyInvite()
  else box.close()
 }catch{$('#syncResult').textContent='Sem conexão com a sala. Tente de novo. Seu timer continua disponível.'}
 finally{action.disabled=false}
}
function roomPanel(invite,id){
 const action=$('#shareTime')
 $('#roomControls').hidden=true
 if(session&&session.until<=Date.now())dropRoom()
 if(session&&(!invite||session.id===id)){showLink();action.onclick=copyInvite;return true}
 if(invite)return false
 const running=end&&mode===0
 $('#syncText').textContent=running?'Convide até quatro pessoas para o foco que termina às '+timeLabel(end)+'.':'Crie uma sala e inicie um novo foco de '+times[0]+' minutos. O timer atual será reiniciado.'
 action.textContent=running?'Criar sala e copiar link':'Iniciar sala e copiar link'
 action.onclick=()=>{sound();enterRoom(roomId(),mode===0&&end>Date.now()?end:Date.now()+times[0]*60000,true)}
 return true
}
window.addEventListener('pagehide',()=>{if(session)roomRequest(session.id,'leave').catch(()=>{})})
window.addEventListener('pageshow',e=>{if(e.persisted)pulse()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulse()})
window.addEventListener('online',()=>pulse())
window.addEventListener('offline',()=>{if(session)showSeats()})
