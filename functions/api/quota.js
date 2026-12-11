// Atomic daily reservations. No raw IP addresses stored.
export async function identity(request,env){
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip||!env.QUOTA_SECRET)throw Error('Missing quota identity configuration');
 const day=new Date().toISOString().slice(0,10);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.QUOTA_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const hash=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(day+'|'+ip));
 return {day,visitor:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')};
}
export const UNLIMITED_TEST_MODE=true;
export async function reserve(request,env){
 if(UNLIMITED_TEST_MODE)return true;
 const {day,visitor}=await identity(request,env);
 // Each accepted attempt reserves one slot, including failed upstream attempts.
 const row=await env.DB.prepare(`INSERT INTO free_attempts(day,visitor)
 SELECT ?,? WHERE (SELECT COUNT(*) FROM free_attempts WHERE day=?)<50
 AND (SELECT COUNT(*) FROM free_attempts WHERE day=? AND visitor=?)<
 CASE WHEN (SELECT COUNT(*) FROM free_attempts WHERE day=?)>=40 THEN 1 ELSE 3 END
 RETURNING id`).bind(day,visitor,day,day,visitor,day).first();
 return !!row;
}
export async function quotaStatus(request,env){
 if(UNLIMITED_TEST_MODE)return {unlimited:true,remaining:null,low:false,exhausted:false};
 const {day,visitor}=await identity(request,env);
 const row=await env.DB.prepare('SELECT COUNT(*) AS total,COALESCE(SUM(CASE WHEN visitor=? THEN 1 ELSE 0 END),0) AS used FROM free_attempts WHERE day=?').bind(visitor,day).first();
 const limit=row.total>=40?1:3;
 return {remaining:Math.max(0,Math.min(limit-row.used,50-row.total)),low:row.total>=40,exhausted:row.total>=50,resetAt:day+' UTC'};
}
export async function onRequestGet({request,env}){try{if(!env?.AI||(!UNLIMITED_TEST_MODE&&(!env?.DB||!env?.QUOTA_SECRET)))return Response.json({configured:false},{headers:{'Cache-Control':'no-store'}});return Response.json({configured:true,...await quotaStatus(request,env)},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({configured:false},{status:503,headers:{'Cache-Control':'no-store'}})}}
