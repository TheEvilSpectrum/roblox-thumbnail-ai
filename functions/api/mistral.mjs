export async function mistralGenerate({key,model,prompt,images}){
 const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
 const inputs=[{role:'user',content:[{type:'text',text:'Generate exactly one image using the image generation tool. '+prompt},...images.map(image_url=>({type:'image_url',image_url}))]}];
 const r=await fetch('https://api.mistral.ai/v1/conversations',{method:'POST',headers,body:JSON.stringify({model:model||'mistral-medium-latest',inputs,tools:[{type:'image_generation'}],store:false})});
 if(!r.ok)return {error:'Mistral HTTP '+r.status+' · Image generation request rejected.',providerStatus:r.status};
 const d=await r.json();const chunk=(d.outputs||[]).flatMap(x=>Array.isArray(x.content)?x.content:[]).find(x=>x.type==='tool_file'&&x.tool==='image_generation'&&typeof x.file_id==='string');
 if(!chunk||!/^[-a-zA-Z0-9_]+$/.test(chunk.file_id))return {error:'Mistral did not return a generated image.'};
 const file=await fetch('https://api.mistral.ai/v1/files/'+encodeURIComponent(chunk.file_id)+'/content',{headers:{Authorization:'Bearer '+key},redirect:'error'});
 if(!file.ok)return {error:'Mistral image download HTTP '+file.status};
 const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.length>20000000||!bytes.length)return {error:'Invalid image size'};
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const mime=bytes[0]===137&&bytes[1]===80?'image/png':bytes[0]===255&&bytes[1]===216?'image/jpeg':null;
 if(!mime)return {error:'Unexpected Mistral image format.'};
 return {image:'data:'+mime+';base64,'+btoa(binary)};
}