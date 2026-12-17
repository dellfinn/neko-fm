// System controls affect the full mix. The player on the page still controls music separately.
const systemMedia=navigator.mediaSession
let pausedSession=null,lastTrack=''
function syncMedia(){
 const music=active&&index!==4
 const audible=music||mixing
 if(audible)pausedSession=null
 try{
  if(navigator.audioSession){
   const type=audible?'playback':'auto'
   if(navigator.audioSession.type!==type)navigator.audioSession.type=type
  }
 }catch{}
 if(!systemMedia)return
 const names=mixing?sliders().filter(n=>+n.value).map(n=>n.dataset.name).join(' + '):''
 const title=music?(index===3?stations[3][1]:stations[index][0]):names
 const album=music?[stations[index][0],names].filter(Boolean).join(' · '):'Sons ambientes'
 try{
  if(audible&&lastTrack!==title+album){
   systemMedia.metadata=new MediaMetadata({title,artist:'Neko FM',album})
   lastTrack=title+album
  }
  systemMedia.playbackState=audible?'playing':lastTrack?'paused':'none'
 }catch{}
}
function pauseSession(){
 if(!active&&!mixing)return
 const snapshot={music:active&&index!==4,mix:mixing,station:index,offset:bossa?.position()||0}
 if(mixing)$('#mix').click()
 if(snapshot.music)tune(index,false)
 trainAt()
 pausedSession=snapshot
 syncMedia()
}
function resumeSession(){
 if(active||mixing)return
 const snapshot=pausedSession
 pausedSession=null
 if(snapshot?.mix&&!mixing)$('#mix').click()
 if(snapshot?.music)tune(snapshot.station,true,snapshot.offset)
 else if(!snapshot)$('#play').click()
}
function stepStation(delta){
 // Skip the mixer-only entry, which needs an explicit choice of sounds.
 const current=index===4?(delta>0?-1:0):index
 tune((current+delta+4)%4)
}
if(systemMedia){
 const actions={play:resumeSession,pause:pauseSession,stop:pauseSession,
  nexttrack:()=>stepStation(1),previoustrack:()=>stepStation(-1)}
 for(const [action,handler] of Object.entries(actions)){
  try{systemMedia.setActionHandler(action,handler)}catch{}
 }
}
function refreshPlayback(){
 if(document.hidden)return
 tickTimer()
 if((active||mixing)&&ctx&&['interrupted','suspended'].includes(ctx.state))ctx.resume().catch(()=>{})
}
document.addEventListener('visibilitychange',refreshPlayback)
window.addEventListener('pageshow',refreshPlayback)
syncMedia()
