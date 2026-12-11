import {onRequestGet as quota} from './functions/api/quota.js';
import {onRequestPost} from './functions/api/generate.js';
import {onRequestGet} from './functions/api/references.js';
import {onRequestGet as previews} from './functions/api/style-previews.js';
import {onRequestPost as checkKey} from './functions/api/check-key.js';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/generate' && request.method==='POST')return onRequestPost({request,env});
 if(path==='/api/quota' && request.method==='GET')return quota({request,env});
 if(path==='/api/references' && request.method==='GET')return onRequestGet({request,env});
 if(path==='/api/style-previews' && request.method==='GET')return previews({request,env});
 if(path==='/api/check-key' && request.method==='POST')return checkKey({request,env});
 if(path.startsWith('/api/'))return Response.json({error:'Not found or method not allowed'},{status:404});
 return env.ASSETS.fetch(request);
}};