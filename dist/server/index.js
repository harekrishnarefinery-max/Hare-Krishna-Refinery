const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {async fetch(req,env){
const url=new URL(req.url),path=url.pathname
if(!path.startsWith('/api/'))return env.ASSETS.fetch(req)
try{
 if(path==='/api/enquiries'&&req.method==='POST'){
  if(req.headers.get('origin')!==url.origin)return json({},403)
  const size=Number(req.headers.get('content-length'))
  if(!size||size>5400000)return json({error:'Please keep files under 5 MB.'},413)
  const form=await req.formData(),fields={}
  for(const key of ['First Name','Last Name','Company Name','Email Address','Phone Number','Country','City','Service','Material','Request','Monthly kg','Date','Time','Time zone','Requirements']){
   const v=String(form.get(key)||'').trim()
   if(v.length>3000||(!v&&!['Monthly kg','Date','Time','Time zone','Requirements'].includes(key)))return json({error:'Please check '+key+'.'},400)
   fields[key]=v
  }
  if(!/^\S+@\S+\.\S+$/.test(fields['Email Address'])||!(Number(fields['Monthly kg'])>=0))return json({error:'Please check email and quantity.'},400)
  const id='HKR-'+crypto.randomUUID(),created=new Date().toISOString(),file=form.get('Attachment')
  let attachment=null
  if(file?.size){
   const formats={'image/jpeg':[255,216,255],'image/png':[137,80,78,71,13,10,26,10],'application/pdf':[37,80,68,70,45]}
   const sig=formats[file.type],head=new Uint8Array(await file.slice(0,8).arrayBuffer())
   if(file.size>5242880||!Array.isArray(sig)||!sig.every((b,i)=>head[i]===b))return json({error:'Please upload a JPEG, PNG or PDF up to 5 MB.'},400)
   attachment=file.type.split('/')[1]
   await env.BUCKET.put('files/'+id,await file.arrayBuffer())
  }
  try{await env.BUCKET.put('requests/'+id,JSON.stringify({id,created,fields,attachment}),{customMetadata:{created}})}
  catch(e){if(attachment)await env.BUCKET.delete('files/'+id);throw e}
  return json({id},201)
 }
 const email=req.headers.get('oai-authenticated-user-email')?.toLowerCase()
 if(!email||email!==(env.INBOX_EMAIL||'info@harekrishnarefinery.com').toLowerCase())return json({error:'Restricted to the authorised refinery account.'},403)
 if(req.method!=='GET')return json({},405)
 if(path==='/api/inbox'){
 const page=await env.BUCKET.list({prefix:'requests/',limit:50,cursor:url.searchParams.get('cursor')||undefined,include:['customMetadata']})
 return json({items:page.objects.map(x=>({id:x.key.slice(9),date:x.customMetadata?.created})),next:page.truncated?page.cursor:null})
 }
 const id=url.searchParams.get('id')
 if(!/^HKR-[0-9a-f-]{36}$/.test(id))return json({},400)
 const record=await env.BUCKET.get('requests/'+id)
 if(!record)return json({},404)
 const data=await record.json()
 if(path==='/api/attachment'&&data.attachment){
 const f=await env.BUCKET.get('files/'+id)
 return new Response(f.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+id+'.'+data.attachment+'"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
 }
 return json(data)
}catch{return json({error:'Unable to complete request.'},500)}
}}
