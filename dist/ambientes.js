// Decode one mono loop per active ambience. The mixer also works offline.
function ambience(file,frequency){
 let gain,node,loading,level=0,release
 function fallback(c){
  const b=c.createBuffer(1,8*24000,24000),a=b.getChannelData(0)
  for(let i=0;i<a.length;i++){
   const swell=(file==='mar'||frequency===410) ? .55+.4*Math.sin(2*Math.PI*i/a.length):1
   a[i]=(Math.random()-.5)*swell
   if(file==='fogo'&&Math.random()<.0004)a[i]*=6
  }
  return b
 }
 async function start(c){
  let buffer
  if(file)try{
   const response=await fetch(file+'.mp3',{signal:AbortSignal.timeout(12000)})
   if(response.ok)buffer=await c.decodeAudioData(await response.arrayBuffer())
  }catch{}
  if(!level||(!buffer&&file==='trem'))return
  node=c.createBufferSource()
  node.loop=true
  if(buffer){
   node.buffer=buffer
   node.connect(gain)
  }else{
   const filter=c.createBiquadFilter()
   filter.frequency.value=frequency
   node.buffer=fallback(c)
   node.connect(filter).connect(gain)
  }
  gain.gain.value=0
  node.start()
  gain.gain.setTargetAtTime(level,c.currentTime,.18)
 }
 let retry=0
 return value=>{
  level=value
  if(!level&&!gain)return
  const c=sound()
  if(!gain){gain=c.createGain();gain.gain.value=0;gain.connect(c.destination)}
  clearTimeout(release)
  if(!level){
   gain.gain.setTargetAtTime(0,c.currentTime,.08)
   release=setTimeout(()=>{node?.stop();node?.disconnect();node=null},600)
  }else if(node)gain.gain.setTargetAtTime(level,c.currentTime,.18)
  else if(!loading&&Date.now()>retry){
   loading=start(c).finally(()=>{loading=null;if(!node&&level)retry=Date.now()+30000})
  }
 }
}
const trainVolume=document.querySelector('#trainVolume')
const trainLoop=ambience('trem')
let trainGain=0
function trainAt(amount=0){
 const enabled=(active||mixing)&&!document.hidden&&motion.checked&&!lightMode
 const next=enabled?amount*trainVolume.value/100*(active&&index!==4?audio.volume:1):0
 if(Math.abs(trainGain-next)<.005&&!!next===!!trainGain)return
 trainGain=next
 trainLoop(next)
}
