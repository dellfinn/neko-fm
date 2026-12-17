const networkNotice=document.createElement('div')
networkNotice.id='connection'
networkNotice.hidden=true
networkNotice.innerHTML='<span role="status"></span><button id="retryRadio">Tentar rádio</button><button id="dismissNet" aria-label="Fechar aviso">×</button>'
document.body.append(networkNotice)
const cacheStatus=document.createElement('p')
cacheStatus.className='info'
$('#settings').append(cacheStatus)
cacheStatus.textContent='O modo offline requer um navegador compatível e uma conexão segura na primeira visita.'
if('serviceWorker' in navigator&&window.isSecureContext){
 cacheStatus.textContent='Preparando arquivos para uso offline…'
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  cacheStatus.textContent='Pronto para uso offline neste navegador. As rádios ao vivo e o clima precisam de internet.'
 }).catch(()=>{cacheStatus.textContent='Não foi possível preparar a reabertura offline. Bossa e sons continuam disponíveis nesta página.'})
}
let lostStation=null
function connectionNote(message,retry){
 networkNotice.hidden=false
 networkNotice.firstChild.textContent=message
 $('#retryRadio').hidden=!retry
}
function fallbackRadio(failed){
 if(failed!==audio||!active||index>=3)return
 const old=index
 tune(3,true)
 lostStation=old
 store.station=old
 connectionNote('A transmissão parou. Tocando Bossa Lo-fi local.',true)
}
$('#retryRadio').onclick=()=>{
 const retry=lostStation
 if(retry!==null)tune(retry,true)
}
$('#dismissNet').onclick=()=>networkNotice.hidden=true
window.addEventListener('offline',()=>{
 if(active&&index<3)fallbackRadio(audio)
 else connectionNote('Sem conexão. Bossa Lo-fi, sons e timer continuam disponíveis.',lostStation!==null)
})
window.addEventListener('online',()=>{
 if(lostStation!==null)connectionNote('Conexão detectada. Quer voltar à rádio?',true)
 else networkNotice.hidden=true
 if(city)forecast()
})
if(!navigator.onLine)connectionNote('Modo offline. Escolha Bossa Lo-fi ou Só sons.',false)
