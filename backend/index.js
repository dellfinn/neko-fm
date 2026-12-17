const origins=['https://neko-fm.vercel.app','https://neko-fm-estudos.maroonsouffle64.chatgpt.site','http://localhost:3000']
export default {
 async fetch(request,env){
  const origin=request.headers.get('origin')
  const headers={'Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}
  if(origins.includes(origin))headers['Access-Control-Allow-Origin']=origin
  const reply=(obj,status=200)=>Response.json(obj,{status,headers})
  if(request.method==='OPTIONS')return new Response(null,{headers})
  if(request.method!=='POST')return reply({app:'Neko FM',capacity:5})
  if(origin&&!origins.includes(origin))return reply({},403)
  if(+request.headers.get('content-length')>512)return reply({},413)
  const data=await request.json().catch(()=>null)
  const {room,token,action}=data||{}
  const ok=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
  if(!ok(room)||!ok(token)||!['join','pulse','wave','leave'].includes(action))return reply({},400)
  const now=Date.now()
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args)
  if(action==='leave'){
   await sql('DELETE FROM presence WHERE room=? AND token=?',room,token).run()
   return reply({left:true})
  }
  const rows=await env.DB.batch([
   sql('DELETE FROM presence WHERE seen<?',now-60000),
   sql('UPDATE presence SET seen=?,wave=CASE WHEN ?=1 AND wave<? THEN ? ELSE wave END WHERE room=? AND token=?',now,action==='wave'?1:0,now-4500,now,room,token),
   sql(`INSERT OR IGNORE INTO presence(room,token,slot,joined,seen)
    SELECT ?,?,candidate,?,? FROM (SELECT 0 AS candidate UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4)
    WHERE ?='join' AND candidate NOT IN (SELECT slot FROM presence WHERE room=?) ORDER BY candidate LIMIT 1`,room,token,now,now,action,room),
   sql('SELECT slot,joined,wave,token=? AS mine FROM presence WHERE room=? ORDER BY slot',token,room)
  ])
  const members=rows[3].results
  return members.some(m=>m.mine)?reply({members,now}):action==='join'?reply({full:true},409):reply({expired:true},410)
 }
}
