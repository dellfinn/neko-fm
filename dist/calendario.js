// Datas civis no fuso escolhido. UTC apenas para aritmética de dias.
function annual(year,cal,city){
 const rows=[]
 function add(date,title,region='Brasil'){
  if(date.startsWith(year+'-')&&!rows.some(r=>r.date===date&&r.title===title))rows.push({date,title,region})
 }
 const key=city?.[0]+'-'+city?.[1]
 for(const code of ['BR',city?.[1],key]){
  for(const [date,name] of Object.entries(cal[code]||{})){
   if(name!=='Carnaval'&&name!=='Corpo de Deus')add(date,name,code==='BR'?'Brasil':code===key?city[0]:code)
  }
 }
 const shift=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
 // Páscoa gregoriana (Meeus/Jones/Butcher)
 const f=Math.floor,a=year%19,b=f(year/100),c=year%100,d=f(b/4)
 const h=(19*a+b-d-f((b-f((b+8)/25)+1)/3)+15)%30
 const l=(32+2*(b%4)+2*f(c/4)-h-c%4)%7
 const q=h+l-7*f((a+11*h+22*l)/451)+114
 const easter=new Date(Date.UTC(year,f(q/31)-1,q%31+1)).toISOString().slice(0,10)
 const carnival=shift(easter,-47)
 add(shift(carnival,-1),'Carnaval');add(carnival,'Carnaval');add(shift(carnival,1),'Quarta-feira de Cinzas');add(shift(easter,-2),'Sexta-Feira Santa');add(easter,'Páscoa');add(shift(easter,60),'Corpus Christi')
 const mothers=secondSunday(5),fathers=secondSunday(8)
 function secondSunday(month){
  const first=year+'-0'+month+'-01'
  return shift(first,7+(7-new Date(first).getUTCDay())%7)
 }
 add(mothers,'Dia das Mães');add(fathers,'Dia dos Pais')
 const dates={'01-01':'Ano Novo','03-08':'Dia da Mulher','04-19':'Dia dos Povos Indígenas','04-21':'Dia de Tiradentes','05-01':'Dia do trabalhador','06-12':'Dia dos Namorados','06-13':'Santo Antônio','06-24':'São João','06-29':'São Pedro','07-20':'Dia do Amigo','08-11':'Dia do Estudante','09-07':'Dia da Independência','10-12':'Nossa Senhora Aparecida','10-15':'Dia dos Professores','10-31':'Halloween','11-02':'Dia de Finados','11-15':'Proclamação da República','11-20':'Dia da Consciência Negra','12-24':'Véspera de Natal','12-25':'Natal','12-31':'Réveillon'}
 for(const [md,label] of Object.entries(dates))add(year+'-'+md,label)
 add(year+'-10-12','Dia das Crianças')
 const federal=new Map([
  [shift(carnival,-1),'Facultativo'],[carnival,'Facultativo'],[shift(carnival,1),'Até 14h'],
  [shift(easter,60),'Facultativo'],[year+'-12-24','Após 13h'],[year+'-12-31','Após 13h']
 ])
 if(year===2026){
  for(const [md,title] of [['04-20','Ponto facultativo'],['06-05','Ponto facultativo'],['10-28','Dia do Servidor Público federal']]){
   add(year+'-'+md,title);federal.set(year+'-'+md,'Facultativo')
  }
 }
 const national=new Set(['Ano Novo','Sexta-Feira Santa','Dia de Tiradentes','Dia do trabalhador','Dia da Independência','Nossa Senhora Aparecida','Dia de Finados','Proclamação da República','Dia da Consciência Negra','Natal'])
 for(const row of rows){
  if(row.region!=='Brasil')row.kind=(['SP','RJ','PE','BA','RS','Recife','São Paulo','Rio de Janeiro'].includes(row.region)?'Feriado · ':'Regional · ')+row.region
  else if(national.has(row.title))row.kind='Nacional'
  else if(row.title==='Corpus Christi'&&cal[key]?.[row.date]==='Corpo de Deus')row.kind='Feriado · '+city[0]
  else if(row.date===carnival&&city?.[1]==='RJ')row.kind='Feriado · RJ'
  else if(federal.has(row.date)&&year===2026)row.kind=federal.get(row.date)
  else row.kind='Data especial'
 }
 rows.sort((a,b)=>a.date.localeCompare(b.date))
 function auto(date,season){
  const md=date.slice(5)
  if(md>='12-26'||md<='01-06')return 'Ano Novo'
  if(md>='12-01')return 'Natal'
  if(md.startsWith('10-'))return 'Halloween'
  if(md.startsWith('06-'))return 'Festa Junina'
  if(date>=shift(carnival,-20)&&date<=shift(carnival,1))return 'Carnaval'
  if(date>=shift(easter,-13)&&date<=easter)return 'Páscoa'
  if(date>=shift(mothers,-6)&&date<=mothers)return 'Dia das Mães'
  if(date>=shift(fathers,-6)&&date<=fathers)return 'Dia dos Pais'
  if(md>='09-01'&&md<='09-07')return 'Independência'
  if(md>='11-16'&&md<='11-20')return 'Consciência Negra'
  if(md>='11-01'&&md<='11-02')return 'Finados'
  const nearby=rows.find(r=>r.date>=date&&r.date<=shift(date,2)&&!r.title.includes('Eleição')&&r.title!=='Ponto facultativo')
  return nearby?.title||season
 }
 return {rows,auto}
}
let calendarKey='',yearPlan
function calendarTheme(date,cal,city,season){
 const key=[date.slice(0,7),city?.[0],city?.[1],!!cal.BR].join('/')
 if(calendarKey!==key){
  calendarKey=key
  yearPlan=annual(+date.slice(0,4),cal,city)
  const target=$('#dates')
  const selector=document.createElement('select')
  selector.setAttribute('aria-label','Mês da agenda')
  for(let m=1;m<=12;m++){
   const month=new Date(Date.UTC(+date.slice(0,4),m-1,1)).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})
   const option=new Option(month.charAt(0).toUpperCase()+month.slice(1),String(m).padStart(2,'0'))
   selector.add(option)
  }
  selector.value=date.slice(5,7)
  $('#month').textContent='Agenda · '+(city?city[0]+' '+city[1]:'Brasil')
  function showMonth(){
   target.replaceChildren(selector)
   for(const r of yearPlan.rows.filter(x=>x.date.slice(5,7)===selector.value)){
    const li=document.createElement('div')
    li.dataset.date=r.date
    li.classList.toggle('current',r.date===date)
    for(const s of [r.date.slice(-2),r.title,r.kind]){
     const el=document.createElement('span');el.textContent=s;li.append(el)
    }
    target.append(li)
   }
   const foot=document.createElement('p')
   foot.className='info'
   foot.innerHTML='Nacional = feriado nacional. Facultativos e horários parciais seguem o <a href="https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026" target="_blank" rel="noopener">calendário federal de 2026</a>. A folga pode variar conforme a cidade e o empregador.'
   target.append(foot)
  }
  selector.onchange=showMonth
  showMonth()
 }
 for(const item of $('#dates').children)item.classList.toggle('current',item.dataset.date===date)
 return yearPlan.auto(date,season)
}
function decorate(t,w,h){
 if(theme==='Sem eventos'||['Verão','Inverno','Outono','Primavera'].includes(theme))return
 const xmas=theme==='Natal',spooky=theme==='Halloween',newYear=theme==='Ano Novo'
 const {sin,cos,round}=Math,k=h/270,W=w/k
 p.save();p.scale(k,k)
 const block=(x,y,a,b,c)=>{p.fillStyle=c;p.fillRect(round(x),round(y),a,b)}
 function ellipse(x,y,rx,ry,c){
  for(let j=-ry;j<=ry;j++){
   const q=round(rx*Math.sqrt(1-j*j/ry/ry))
   block(x-q,y+j,2*q+1,1,c)
  }
 }
 function sparkle(x,y,r,color){
  block(x-r,y,2*r+1,1,color);block(x,y-r,1,2*r+1,color);block(x-1,y-1,3,3,color)
 }
 const cream='#fff2c0',red='#dd3f57',gold='#ffc44f',dark='#271334'
 if(xmas){
  const x=round(W*(W<350?.18:.87)),bottom=201
  block(x-4,bottom-20,9,20,'#683454')
  for(let layer=0;layer<4;layer++){
   const y=bottom-82+layer*15,r=12+layer*4
   for(let j=0;j<=26;j++){
    const q=round(j*r/26)
    block(x-q,y+j,2*q+1,1,j<19?'#144454':'#103449')
    block(x-q,y+j,q+1,1,j<19?'#227263':'#18535a')
    if(j%4===0)block(x-q,y+j,4,2,'#49a081')
   }
   for(let u=-r+4;u<=r-4;u++){
    const b=y+19-round(5*(u/r)**2)
    block(x+u,b,1,1,'#ffb461')
    if((u+r)%7===0){
     const color=[red,gold,'#fd9fd0','#79efff'][(layer+round((u+r)/7))%4]
     p.shadowBlur=5+4*sin(t*3+u);p.shadowColor=color
     ellipse(x+u,b+1,2,2,color);block(x+u-1,b,1,1,cream);p.shadowBlur=0
    }
   }
  }
  p.shadowBlur=14+6*sin(t*2);p.shadowColor=gold
  sparkle(x,bottom-83,6,gold);sparkle(x,bottom-83,3,cream);p.shadowBlur=0
  for(let j=0;j<3;j++){
   const a=x-18+j*14,b=190+j%2*4
   block(a,b,13,11,[red,'#8866cb','#ff9276'][j]);block(a-1,b,15,2,gold);block(a+5,b,3,11,cream);block(a+3,b-2,7,2,gold)
  }
 }
 if(spooky){
  for(let j=0;j<6;j++){
   const x=(W+40)-((t*12+j*83)%(W+80)),y=52+16*sin(j*5+t*.8)
   for(let d=-7;d<=7;d++)block(x+d,y+sin(t*5+j)*Math.abs(d)*.55,1,4-Math.abs(d)%3,dark)
  }
  for(let j=0;j<3;j++){
   const x=W*(W<350?.18:.85)+(j-1)*12,y=193-j%2*5
   block(x-1,y-11,2,5,'#78904d')
   ellipse(x,y,9,7,'#ce4d20');ellipse(x,y,6,7,'#ff872b')
   for(const d of [-1,1])block(x+d*4-1,y-3,3,2,cream)
   block(x-4,y+2,9,2,dark);block(x-1,y+2,2,1,'#ff872b')
  }
 }
 if(newYear&&fire){
  for(let i=0;i<32;i++){
   const a=t*.38%1
   p.globalAlpha=1-a;sparkle(W*.84+cos(i*2.4)*a*44,63+sin(i*2.4)*a*44,2,gold)
  }
 }
 if(!spooky&&!xmas&&!newYear&&theme!=='Carnaval'&&theme!=='Festa Junina'){
  const civic=/Independência|Tiradentes|República/.test(theme)
  const colors=civic?['#7cd799',gold,'#7dbafa']:theme==='Consciência Negra'?['#e15a44','#edb54e','#67b483']:theme==='Finados'?['#eedfff','#ffe9bb']:['#ffb5ce','#ffe59c','#bca1ec']
  for(let i=0;i<17;i++){
   let x=W*(i+.5)/17+4*sin(t+i),y=34+((i*41+t*4)%75)
   p.globalAlpha=.45+.25*sin(t+i)
   if(theme==='Páscoa'){
    ellipse(x,y,3,4,colors[i%3]);block(x-3,y,7,1,cream)
   }else if(/Mães|Pais|Amigo/.test(theme)){
    block(x-3,y,3,3,colors[i%3]);block(x+1,y,3,3,colors[i%3]);block(x-2,y+2,5,2,colors[i%3]);block(x,y+4,1,1,cream)
   }else sparkle(x,y,2,colors[i%colors.length])
  }
 }
 p.restore()
}
