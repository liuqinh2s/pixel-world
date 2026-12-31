// Keep the original static game tree as the canonical source. The deployable
// Worker serves an exact copy, plus the same-origin room endpoint.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const assets={}
for(const file of readdirSync('dist',{recursive:true}).sort()){
 if(!/^(sounds\/)?[\w.-]+\.(html|css|js|mp3)$/.test(file))continue
 const bytes=readFileSync('dist/'+file)
 const type={js:'text/javascript',css:'text/css',html:'text/html',mp3:'audio/mpeg'}[file.split('.').at(-1)]
 assets['/'+file]=[type,bytes.toString('base64'),createHash('sha256').update(bytes).digest('hex').slice(0,16)]
}
if(!assets['/index.html']||!assets['/main.js'])throw Error('Missing browser files')
const server=readFileSync('worker/index.js','utf8')+'\nconst files='+JSON.stringify(assets)+'\n'+String.raw`
function asset(url,head){
 const entry=files[url.pathname==='/'?'/index.html':url.pathname]
 if(!entry)return new Response('Not found',{status:404})
 const [type,bytes,etag]=entry
 let data=null
 if(!head){
  if(Uint8Array.fromBase64)data=Uint8Array.fromBase64(bytes)
  else{
   const raw=atob(bytes);data=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
  }
 }
 return new Response(data,{headers:{
  'content-type':type+(type.startsWith('text/')?'; charset=utf-8':''),
  'cache-control':url.searchParams.has('v')&&type!=='text/html'?'public,max-age=86400':'no-cache',
  'etag':'"'+etag+'"','referrer-policy':'no-referrer','x-content-type-options':'nosniff'
 }})
}
`
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',server)
const {default:worker}=await import('../dist/server/index.js')
for(const k of Object.keys(assets)){
 const res=await worker.fetch(new Request('https://check.invalid'+k),{})
 const data=Buffer.from(await res.arrayBuffer())
 if(!res.ok||!data.equals(readFileSync('dist'+k)))throw Error('Mismatched '+k)
}
console.log('Verified '+Object.keys(assets).length+' client files inside Worker')
