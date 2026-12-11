import {onRequestPost} from './functions/api/generate.js';
import {onRequestGet} from './functions/api/references.js';
import {onRequestGet as previews} from './functions/api/style-previews.js';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/generate' && request.method==='POST')return onRequestPost({request,env});
 if(path==='/api/references' && request.method==='GET')return onRequestGet({request,env});
 if(path==='/api/style-previews' && request.method==='GET')return previews({request,env});
 if(path.startsWith('/api/'))return Response.json({error:'Not found or method not allowed'},{status:404});
 return env.ASSETS.fetch(request);
}};