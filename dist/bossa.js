// Varanda de domingo · 80 bpm, piano elétrico, baixo e vassourinhas.
// Render one seamless phrase per context. The audio engine owns the clock,
// so background tabs need no JS timers to keep the rhythm.
function startBossa(ctx,offset=0){
 const out=ctx.createGain(),player=ctx.createBufferSource()
 out.gain.value=0
 player.buffer=startBossa.loops.get(ctx)||compose()
 player.loop=true
 player.connect(out);out.connect(ctx.destination);player.start(0,offset)
 const started=ctx.currentTime
 let stopped=false
 return {
  position(){return (offset+ctx.currentTime-started)%player.buffer.duration},
  setVolume(v){if(!stopped)out.gain.setTargetAtTime(Math.max(0,Math.min(1,Number(v)||0)),ctx.currentTime,.035)},
  stop(){
   if(stopped)return
   stopped=true
   out.gain.setTargetAtTime(0,ctx.currentTime,.022)
   player.onended=()=>{player.disconnect();out.disconnect()}
   player.stop(ctx.currentTime+.18)
  }
 }

 function compose(){
  const rate=24000,step=4500,bars=24,N=bars*16*step
  const buffer=ctx.createBuffer(2,N,rate)
  const L=buffer.getChannelData(0),R=buffer.getChannelData(1)
  let seed=581
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const {sin,exp,PI,min,abs}=Math
  const cache=new Map()
  function sample(kind,n){
   const key=kind+n
   if(cache.has(key))return cache.get(key)
   const dur={keys:1.45,lead:1.9,bass:1.2,kick:.25,rim:.11,brush:.31,hat:.09}[kind]
   const pcm=new Float32Array(rate*dur)
   const w=2*PI*440*2**((n-69)/12)
   let slow=0,fast=0
   for(let i=0;i<pcm.length;i++){
    const t=i/rate,x=w*t
    const noise=2*random()-1
    slow+=.08*(noise-slow);fast+=.65*(noise-fast)
    let y
    if(kind==='keys'||kind==='lead'){
     const a=kind==='keys'?3.7:2.45
     const phase=x+.35*exp(-10*t)*sin(2.01*x)
     y=(sin(phase)+.18*sin(phase*2.003)+.08*sin(x*3.99)*exp(-8*t))*exp(-a*t)*(1-exp(-185*t))
    }else if(kind==='bass'){
     y=(sin(x)+.35*sin(2*x)+.1*sin(3*x))*exp(-2.8*t)*(1-exp(-160*t))
    }else if(kind==='kick'){
     y=sin(2*PI*51*t+7*(1-exp(-42*t)))*exp(-19*t)
    }else if(kind==='rim'){
     y=(.6*sin(2*PI*516*t)+.22*sin(2*PI*1331*t)+fast)*exp(-58*t)
    }else if(kind==='brush'){
     y=(fast-slow)*(1-exp(-42*t))*exp(-13*t)
    }else y=(noise-fast)*exp(-52*t)
    pcm[i]=y*min(1,i/32,(pcm.length-1-i)/550)
   }
   cache.set(key,pcm)
   return pcm
  }
  function play(kind,n,when,level,pan=0,length=12){
   const pcm=sample(kind,n),len=Math.min(pcm.length,Math.round(step*length))
   let pos=(N+Math.round(when*step+random()*160-55))%N
   const gain=level*(.93+.12*random())
   for(let i=0;i<len;i++){
    const value=pcm[i]*gain*min(1,(len-1-i)/1400)
    L[pos]+=value*(1-pan);R[pos]+=value*(1+pan)
    if(++pos===N)pos=0
   }
  }
  // Root, alternate bass, then four upper voices.
  const D=[38,33,54,61,64,69],B=[35,42,57,62,66,73],E=[40,35,55,62,66,71],A=[33,40,55,61,66,71]
  const F=[42,37,57,64,68,73],B7=[35,42,57,63,67,72],G=[31,38,54,59,62,69],Gm=[31,38,52,58,62,69]
  const changes=[D,B,E,A,F,B7,E,A,G,Gm,F,B7,E,A,D,D,D,B,E,A,F,B7,E,A]
  const phrases=[
   [[2,76],[5,78],[8,81],[14,76]],[[3,73],[6,74],[10,78]],
   [[0,79],[6,78],[9,76],[12,71]],[[2,73],[7,76]],
   [[3,73],[6,76],[12,80]],[[2,79],[5,78],[10,75]],
   [[0,76],[7,71],[10,74],[14,76]],[[6,73]]
  ]
  for(let bar=0;bar<bars;bar++){
   const pos=bar*16,[root,fifth,...voicing]=changes[bar]
   const hits=bar%2?[0,3,6,10,14]:[0,3,6,8,11,14]
   for(const beat of hits){
    if(beat===14&&bar%4===3)continue
    voicing.forEach((note,j)=>play('keys',note,pos+beat+.045*j,beat===0?.055:.037,(j-1.5)*.2,beat===0?3.1:2.2))
   }
   play('bass',root,pos,.21,0,6.4)
   play('bass',fifth,pos+8,.175,0,6)
   if(bar%2)play('bass',changes[(bar+1)%bars][0]-1,pos+14,.11,0,1.8)
   for(const i of [0,6,8,14])play('kick',0,pos+i,i%8?.075:.16)
   for(const i of [0,2,4,6,8,10,12,14])play('hat',0,pos+i+.06,i%4?.067:.034,.24)
   for(const i of bar%2?[2,6,12]:[0,6,10])play('rim',0,pos+i+.04,.064,-.19)
   for(const i of [4,12])play('brush',0,pos+i-.13,.105,-.14)
   if(bar>=4&&bar<20){
    const phrase=phrases[bar%8]
    for(const [i,n] of phrase){
     if(bar>=12&&i===phrase[0][0])continue
     play('lead',n,pos+i+.08,.092,.08,4.8)
     play('lead',n,pos+i+3.08,.016,-.43,4)
    }
   }
  }
  let left=0,right=0
  for(let i=0;i<N;i++){
   left+=.62*(L[i]-left);right+=.62*(R[i]-right)
   L[i]=1.64*left/(1+.6*abs(left))
   R[i]=1.64*right/(1+.6*abs(right))
  }
  startBossa.loops.set(ctx,buffer)
  return buffer
 }
}
startBossa.loops=new WeakMap()
