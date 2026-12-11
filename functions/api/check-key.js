const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function onRequestPost({request}){
 if(request.headers.get('origin')!==new URL(request.url).origin)return reply({ok:false,error:'Invalid origin'},403);
 let input;
 try{const raw=await request.text();if(raw.length>2048)throw Error();input=JSON.parse(raw)}catch{return reply({ok:false,error:'Invalid JSON request'},400)}
 const provider=input?.provider;const key=typeof input?.key==='string'?input.key.trim():'';
 if(!['openai','gemini','mistral'].includes(provider)||!key||key.length>500||/[^\x21-\x7e]/.test(key))return reply({ok:false,error:'Invalid provider or key format. Remove whitespace and non-ASCII characters.'},400);
 const openai=provider==='openai',mistral=provider==='mistral',name=openai?'OpenAI':mistral?'Mistral':'Gemini';
 if(openai&&!key.startsWith('sk-'))return reply({ok:false,error:'Enter the complete secret API key, not the key ID.'},400);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
 let response,data;
 try{
 response=await fetch(openai?'https://api.openai.com/v1/models':mistral?'https://api.mistral.ai/v1/models':'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',{method:'GET',headers:(openai||mistral)?{Authorization:'Bearer '+key,Accept:'application/json'}:{'x-goog-api-key':key,Accept:'application/json'},redirect:'manual',signal:controller.signal});
 try{data=await response.json()}catch{if(response.ok)return reply({ok:false,error:name+' returned an unreadable model-list response (HTTP '+response.status+').',stage:'response'},502)}
 }catch(e){const type=controller.signal.aborted?'Timeout after 30 seconds':e?.name==='TypeError'?'Network request failed':e?.name==='AbortError'?'Request aborted':'Unexpected runtime error';return reply({ok:false,error:name+' connection: '+type+'. No provider HTTP status received.',stage:'connection'},502)}finally{clearTimeout(timer)}
 if(!response.ok){const status=response.status;const code=data?.error?.code||data?.error?.status;const detail=typeof code==='string'&&/^[a-zA-Z0-9_]{1,80}$/.test(code)&&!code.includes(key)?' ('+code+')':'';const reason=status===401?'Authentication rejected.':status===403?'Access or permissions denied.':status===429?'Rate or quota limit reached.':status>=300&&status<400?'Unexpected redirect.':status>=500?'Provider server error.':'Provider rejected the request.';return reply({ok:false,error:name+' HTTP '+status+detail+' · '+reason,stage:'provider',providerStatus:status},502)}
 const entries=(openai||mistral)?data?.data:data?.models;
 if(!Array.isArray(entries))return reply({ok:false,error:name+' authenticated but returned an unexpected model-list format.',stage:'models'},502);
 const ids=mistral?['mistral-medium-latest']:openai?entries.map(x=>x?.id).filter(id=>typeof id==='string'&&/^(gpt-image-|chatgpt-image-latest$)/.test(id)):entries.filter(x=>Array.isArray(x?.supportedGenerationMethods)&&x.supportedGenerationMethods.includes('generateContent')).map(x=>typeof x.name==='string'?x.name.replace(/^models\//,''):'').filter(id=>/^gemini-.*image/.test(id));
 return reply({ok:true,models:[...new Set(ids)]});
}