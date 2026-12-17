const rio=$('#rio'),g=rio.getContext('2d')
let lastPaint=-10
const rioRoutine={prev:0,time:0}
function paintRio(t,w,h){
 if(fire){paintCabin(t,w,h);return}
 if(t&&t-lastPaint<.05&&rio.width===Math.round(270*w/h))return
 lastPaint=t
 const W=Math.round(270*w/h),H=270
 if(rio.width!==W||rio.height!==H){rio.width=W;rio.height=H}
 const {sin,cos,floor,abs}=Math
 let seed=17
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
 function dot(x,y,r,c,ry=r){
 for(let j=-ry;j<=ry;j++){
 const dx=Math.round(r*Math.sqrt(1-j*j/ry/ry));rect(x-dx,y+j,2*dx+1,1,c)
 }}
 function line(x,y,X,Y,c,n=1){
 const steps=Math.max(abs(x-X),abs(y-Y),1)
 for(let i=0;i<=steps;i++)rect(x+(X-x)*i/steps,y+(Y-y)*i/steps,n,n,c)
 }
 function fade(y,end,...colors){
 const gradient=g.createLinearGradient(0,y,0,end)
 colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c))
 rect(0,y,W,end-y,gradient)
 }
 function glow(x,y,r,c){
 const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,l)
 }
 const night=nighttime
 const sky=wet||cloudy?['#242646','#625886','#a1a2c6']:bright?['#82b9dc','#b1e1e7','#ffe3c7']:night?['#100e36','#352677','#ac5a9d']:['#332166','#b04fa4','#ff9776']
 const ink='#15122e',shade='#302149',peach='#ffca87',pink='#ee82ac'
 fade(0,141,...sky)
 const cx=W*(placeNow==='sp'?.55:.65),sx=W*.53
 for(let i=0;i<115;i++){
 const x=rnd()*W,y=rnd()*100
 if(!bright&&!wet){
 g.globalAlpha=.58+.41*sin(t*2+i);rect(x,y,1,1,'#ffeaff')
 if(i%15===0){rect(x-1,y,3,1,'white');rect(x,y-1,1,3,'white')}
 }}
 g.globalAlpha=1
 if(!wet&&!cloudy){
 glow(sx,56,44,'#ffcb8777');dot(sx,56,night?10:14,'#fff0bd')
 if(night)dot(sx-4,53,9,'#332473')
 }
 for(let i=0;i<14;i++){
 const x=(rnd()*(W+110)+t*(1+i%3)*.52)%(W+110)-55,y=22+rnd()*77
 g.globalAlpha=.28
 for(let j=0;j<5;j++)dot(x+j*9,y,12,bright?'#ffffff':'#ce8ccb',2+floor(rnd()*6))
 rect(x-10,y+4,59,1,bright?'#eeeaff':peach)
 }
 g.globalAlpha=1
 for(let j=0;j<3;j++)for(let x=0;x<W;x++){
 const y=101+13*j+9*sin(x*.043+j*5)+6*sin(x*.079+j)+rnd()*2
 rect(x,y,1,149-y,[bright?'#8db0cc':'#8d639e',bright?'#6485af':'#62467f','#443969'][j])
 }
 if(placeNow!=='sp'){
 const peak=W*.82
 for(let x=-54;x<=54;x++){
 const y=139-63*Math.exp(-((x/25)**4))+(x>0?1:0)*5+sin(x*.32)*2
 rect(peak+x,y,1,146-y,'#382e59')
 rect(peak+x,y,1,rnd()*7+1,'#524269')
 }
 for(let j=0;j<2;j++){
 const y=76+j*2
 line(peak,y,peak-154,y+38,shade)
 const f=(.5+.47*sin(t*.10+j*3.14)),x=peak-f*154
 rect(x,y+38*f,1,5,ink);rect(x-4,y+38*f+4,9,6,'#ee7081');rect(x-3,y+38*f+5,7,3,ink)
 }
 }
 for(let i=0;i<2;i++)for(let x=-5;x<W;x+=10){
 const top=136+i*8-floor(rnd()*27)
 rect(x,top,10,150-top,i?shade:'#584373')
 rect(x,top,9,1,'#c57da2')
 for(let y=top+3;y<146;y+=4)for(let a=1;a<9;a+=3){
 const light=rnd()
 if(light>.47)rect(x+a,y,2,2,light>.94&&sin(t+i+x)<0?shade:bright?'#aacde4':light>.78?peach:'#ba7eb6')
 }}
 fade(146,202,bright?'#5197b3':'#724b89','#282653')
 for(let i=0;i<590;i++){
 const x=rnd()*W,y=146+rnd()*49
 rect(x+sin(t*2+i)*3,y,rnd()*7+1,1,abs(x-sx)<rnd()*24?peach:i%3?'#f3b5d342':'#77b9e266')
 }
 if(placeNow==='sp')paulista(t,W,rect,line,rnd)
 rect(0,183,W,6,ink)
 const nose=t*29%(W+510)
 if(t)trainAt(Math.max(0,Math.min(1,(nose-4)/95,(W+233-nose)/95)))
 for(let x=0;x<W;x+=49)rect(x,189,5,18,ink)
 for(let car=0;car<5;car++){
 const x=nose-car*46-49
 rect(x,171,45,12,'#a45576');rect(x+1,170,43,9,'#f79d88')
 for(let j=0;j<7;j++){rect(x+2+j*6,172,5,6,shade);rect(x+3+j*6,173,3,4,peach)}
 if(!car)glow(x+45,178,10,'#ffcf98aa')
 }
 for(let i=0;i<2;i++)for(let x=0;x<W;x++){
 const y=5+i*6+sin(x/W*Math.PI)*(22+i*8)
 rect(x,y,1,1,ink)
 if(i&&x%22===4){
 rect(x,y,1,4,ink);dot(x,y+5,2,theme==='Natal'?['#ff6565','#83ffbc','#ffcf6d'][Math.floor(x/22)%3]:theme==='Halloween'?'#ff8229':peach);glow(x,y+5,9+sin(t+x)*2,'#ff9b4c99')
 }}
 for(let i=0;i<24;i++){
 const x=W-rnd()*36,y=rnd()*209
 line(W,y-13,x,y,ink,2)
 for(let a=0;a<4;a++){
 const u=x+a*4+sin(t*.8+i)*1.7,v=y-a*3
 line(u,v,u-6,v-5,shade,3);line(u,v,u+1,v+6,ink,3)
 line(u-6,v-5,u-2,v-3,'#78517c')
 }
 }
 rect(0,200,W,70,ink);rect(0,199,W,2,pink)
 fade(201,224,'#904872','#392343')
 for(let i=0;i<95;i++)rect(rnd()*W,202+rnd()*21,rnd()*23,1,'#ffc49246')
 // Keep an uninterrupted strip of the desk between props, even in portrait.
 const small=W<250,festive=theme==='Natal'||theme==='Halloween'
 const leftTree=festive&&W<350
 const cup=small ? W-22 : Math.round(W*(W<350?.31:.365))
 const rightEdge=festive&&!leftTree?W*(theme==='Natal'?.87:.85)-28:small?cup-9:W-6
 const leftEdge=small?(leftTree?Math.round(.18*W)+24:2):Math.max(cup+15,leftTree?Math.round(.18*W)+24:0)
 const scale=Math.min(1,(rightEdge-leftEdge)/109)
 const limit=50*scale
 const home=Math.min(cx,rightEdge-limit)
 const away=Math.max(leftEdge+limit,home-80*scale)
 dot(cup-1,193,5,'#eca588');dot(cup-1,193,3,shade)
 if(W>310)for(let i=0;i<3;i++){
  const book=festive&&!leftTree?cup-46:W-43
  rect(book-i*3,195-i*6,38,6,[shade,'#95466a','#5b447a'][i])
  rect(book+1-i*3,196-i*6,35,3,'#d69394')
 }
 rect(cup,186,15,16,'#e09281');rect(cup,186,15,2,peach);rect(cup+3,190,2,9,'#ffdbad')
 for(let j=0;j<22;j++)rect(cup+6+sin(j*.33+t*3)*3,185-j,2,1,'#fff7df87')

 const hour=Number($('#hour').textContent.slice(0,2))
 const sleepy=hour>=22||hour<6,morning=hour>=6&&hour<11,evening=hour>=17&&hour<22
 const music=active&&index!==4&&+$('#volume').value>0
 const focus=end&&mode===0
 const state=rioRoutine
 const dt=t?Math.max(0,Math.min(.1,t-state.prev)):0
 state.prev=t
 if(t){
  state.time+=dt*(focus&&state.time>20?.45:1)
  if(state.time>(sleepy?88:morning?48:evening?67:56))state.time=0
 }
 const s=t?state.time:sleepy?36:0
 const ramp=(start,stop)=>{
  const u=Math.min(1,Math.max(0,(s-start)/(stop-start)))
  return u*u*(3-2*u)
 }
 const pose=(a,b,c,d)=>ramp(a,b)-ramp(c,d)
 // Walk, watch the birds, turn around, return and curl up.
 const trip=pose(3,7.6,14,18.6)
 const walk=pose(2.4,3.5,7.1,8.2)+pose(13.4,14.5,18.1,19.2)
 const stretch=morning?pose(.3,1.5,2.2,3.1):pose(8.4,9.6,10.4,11.6)
 const nap=sleepy?pose(20,22,83,86):evening?pose(40,42,54,56):0
 const watch=(sleepy?0:morning?pose(25,26,37,38):pose(21,22,34,35))
 const yawning=(sleepy?pose(.3,1,1.9,2.5):pose(11.8,12.3,12.7,13.2))
 const wave=!sleepy?pose(37,38,39,40):0
 const dir=s<12||s>20?-1:1
 const x=Math.round(home+(away-home)*trip),y=203
 const stride=trip*(home-away)/scale/22*2*Math.PI
 const breath=sin(t*(nap?1.7:2.4))
 const headBob=music?(1-nap)*sin(t*(index===3?8.378:7.8))*1.65:0
 const hipX=-12*walk-11*stretch-7*nap
 const hipY=-13-12*walk-15*stretch+1*nap
 const shoulderX=11*walk+11*stretch+7*nap
 const shoulderY=-30+4*walk+16*stretch+18*nap
 const headX=20*walk+19*stretch+13*nap+sin(t*1.5)*1.3*(1-nap)
 const headY=-53+17*walk+31*stretch+36*nap+breath+headBob-2*walk*abs(sin(stride))-3*yawning
 if(typeof catSpot!=='undefined')catSpot={x:x+dir*scale*headX,y:y+scale*headY}
 g.save();g.translate(x,y);g.scale(scale*dir,scale)
 const coat='#1c1839',highlight='#534074',ivory='#fff4ce'
 dot(0,0,24,shade,4)
 // Curved tail follows the hips as the hind legs push off.
 const lift=walk+stretch
 for(let i=0;i<32;i++){
  const a=i/31
  const tx=hipX-9-26*a+7*lift*a*a+4*sin(t*1.8+a*4)*a
  const ty=hipY+5+(1-lift)*8*sin(a*2.1)-lift*33*a+sin(a*4+t*1.6)*a*4
  dot(tx,ty,4,i>28?highlight:ink)
 }
 function leg(front,far){
  const a=stride+(front?Math.PI*.76:0)+(far?Math.PI:0)
  const rootX=front?shoulderX:hipX,rootY=front?shoulderY:hipY
  const pawX=rootX+(front?7:-1)+(far?-4:3)+walk*6*sin(a)+(front?stretch*15:0)+(front&&!far?wave*9:0)
  const pawY=-3-walk*Math.max(0,cos(a))*7-(front&&!far?wave*(18+3*sin(t*7)):0)
  const kneeX=(rootX+pawX)/2+(front?-3:4)*walk
  const kneeY=(rootY+pawY)/2-3
  const fur=far?'#110f26':coat
  line(rootX-4,rootY,kneeX-4,kneeY,fur,8)
  line(kneeX-4,kneeY,pawX-3,pawY-3,fur,7)
  dot(pawX+1,pawY,5,fur,3)
  rect(pawX+2,pawY+1,3,1,far?shade:highlight)
 }
 leg(false,true);leg(true,true)
 for(let j=0;j<=10;j++){
  const a=j/10
  dot(hipX+(shoulderX-hipX)*a,hipY+(shoulderY-hipY)*a,Math.round(17-4*a+3*nap),coat,12)
 }
 dot(hipX,hipY,16,coat,12)
 leg(false,false);leg(true,false)
 if(!watch&&!nap){
  line(shoulderX-9,shoulderY-2,shoulderX+9,shoulderY-2,'#d36385',3)
  dot(shoulderX+3,shoulderY+2,2,peach)
 }
 g.translate(Math.round(headX),Math.round(headY))
 for(const d of [-1,1]){
  const ear=d*(17+(sin(t*2.8+d)>.95?3:0))
  for(let j=0;j<18;j++)rect(ear-j*(d===1?1:0),-24+j,j+1,1,ink)
  line(ear,-24,ear-d*11,-13,pink)
  if(watch<.5)line(ear-2*d,-18,ear-2*d,-12,'#b96893',3)
 }
 dot(0,0,20,ink,16)
 dot(1,1,18,coat,14)
 for(let i=0;i<48;i++){
  const a=i*Math.PI/48
  rect(19*cos(a)-1,-17*sin(a)-1,3,3,'#c19afd')
 }
 const profile=walk+stretch
 const look=profile*6+2*sin(s*.9)*(1-nap)
 if(watch<.5){
  for(const d of [-1,1]){
   const eye=look+d*(8-2*profile)
   if(nap>.25||yawning>.3||stretch>.6||t%4.8>4.59){
    rect(eye-2,3,5,1,ivory);rect(eye-1,4,3,1,ivory)
   }else{
    dot(eye,2,3,peach,4);rect(eye-1,0,3,6,ink);rect(eye-1,0,2,2,ivory)
   }
   rect(eye-2+d*2,7,4,1,'#bc6a88')
  }
  rect(look-1,5,3,2,'#ffacc0')
  if(yawning>.2)dot(look,10,3,'#e494ab',Math.round(4*yawning))
  else{rect(look-2,8,2,1,ivory);rect(look+1,8,2,1,ivory)}
 }else for(let j=-1;j<=1;j++)rect(j*5,-9,2,5,shade)
 for(const d of [-1,1]){
  dot(18*d-profile*3,2,5,'#735294',8);dot(19*d-profile*3,2,4,'#bf89ea',6)
  rect(19*d-profile*3,0,2,4,music?ivory:'#edd8ff')
 }
 if(theme==='Natal'){
  for(let j=0;j<15;j++)rect(-10-Math.round(j*.45),-32+j,8+Math.round(j*1.67),1,j<10?'#dd3f57':'#b92b50')
  rect(-17,-17,35,4,'#fff1db');dot(-13,-30+sin(t*2),4,ivory)
 }
 g.scale(dir,1)
 if(music||nap>.5){
  for(let i=0;i<2;i++){
   const a=(t*(nap>.5?.26:.47)+i/2)%1
   g.globalAlpha=(1-a)*.9;g.font='bold 11px monospace';g.fillStyle=ivory
   g.fillText(nap>.5?'z':'♪',23+a*10+sin(a*8)*3,-9-a*30)
  }
 }
 g.restore()
}
