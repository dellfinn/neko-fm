const privacyPrompt=document.getElementById('privacy')
const nekoStorage=(()=>{
 const read=()=>{
  try{return document.cookie.match(/(?:^|;\s*)neko_choice=(yes|no)(?:;|$)/)?.[1]}catch{return undefined}
 }
 let choice=read(), first=!choice
 const memory=Object.create(null)
 const status=document.getElementById('privacyState')
 const yes=document.getElementById('consent'),no=document.getElementById('decline')
 function announce(message){
  status.hidden=false
  status.textContent=message
 }
 function canSave(){return choice==='yes'&&read()==='yes'}
 function remember(next){
  document.cookie='neko_choice='+next+'; Path=/; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')
  if(read()!==next)throw Error('Cookie blocked')
  choice=next
 }
 function blocked(){
  choice='no'
  try{remember('no')}catch{}
  announce('O navegador bloqueou o armazenamento. Você pode continuar sem salvar.')
  yes.hidden=true;no.textContent='Continuar'
  no.onclick=()=>privacyPrompt.close()
 }
 const data=new Proxy(memory,{
  get(target,key){
   if(canSave())try{return localStorage.getItem(key)??target[key]}catch{}
   return target[key]
  },
  set(target,key,value){
   target[key]=String(value)
   if(canSave())try{localStorage.setItem(key,target[key])}catch{blocked()}
   return true
  },
  deleteProperty(target,key){
   delete target[key]
   if(canSave())try{localStorage.removeItem(key)}catch{}
   return true
  }
 })
 function decide(next){
  try{
   if(next==='yes'&&!canSave()){
    const previous=['todos','notes','city','station','times','pomodoro'].some(k=>localStorage.getItem(k)!==null)
    if(previous){
     // Never replace returning users' data with startup defaults.
     if(!first){
      announce('Há dados salvos de outra sessão. Restaurar recarrega o site e descarta as mudanças temporárias desta página.')
      yes.textContent='Restaurar'
      no.textContent='Cancelar'
      no.onclick=()=>privacyPrompt.close()
      yes.onclick=()=>{try{remember('yes');location.reload()}catch{blocked()}}
      return
     }
     remember('yes');location.reload();return
    }
    remember('yes')
    for(const [k,v] of Object.entries(memory))localStorage.setItem(k,v)
   }else remember(next)
   first=false
   privacyPrompt.close()
  }catch{blocked()}
 }
 function setup(){
  yes.hidden=false;yes.textContent='Aceitar';no.textContent='Recusar'
  yes.onclick=()=>decide('yes')
  no.onclick=()=>decide('no')
 }
 setup()
 document.getElementById('managePrivacy').onclick=()=>{
  setup()
  announce(canSave()?'Salvamento ativo. Recusar interrompe novos salvamentos e mantém os dados anteriores.':'Salvamento desativado.')
  privacyPrompt.showModal()
 }
 privacyPrompt.addEventListener('cancel',()=>{first=false})
 if(first)privacyPrompt.showModal()
 return data
})()
