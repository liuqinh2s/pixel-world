import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {roomAPI} from '../worker/index.js'
export function localDB(){
 const db=new DatabaseSync(':memory:')
 db.exec('PRAGMA foreign_keys=ON')
 db.exec(readFileSync(new URL('../drizzle/0000_campfires.sql',import.meta.url),'utf8'))
 return {
  prepare(sql){
   const st=db.prepare(sql)
   return {bind:(...args)=>({run:()=>st.columns().length?{results:st.all(...args)}:{meta:st.run(...args)}})}
  },
  batch(list){
   db.exec('BEGIN IMMEDIATE')
   try{const res=list.map(s=>s.run());db.exec('COMMIT');return res}
   catch(e){db.exec('ROLLBACK');throw e}
  },close:()=>db.close()
 }
}
if(import.meta.main){
 const env={DB:localDB()}
 const arg=k=>{const i=process.argv.indexOf(k);return i<0?'':process.argv[i+1]}
 const port=Number(arg('--port')||process.env.PORT||4173)
 createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://'+req.headers.host)
   if(url.pathname.startsWith('/camp/')){
    const data=[]
    for await(const bytes of req)data.push(bytes)
    const result=await roomAPI(new Request(url,{method:req.method,headers:req.headers,body:Buffer.concat(data)}),env)
    res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return
   }
   const path=url.pathname==='/'?'/index.html':url.pathname
   if(!/^\/(sounds\/)?[\w.-]+\.(js|css|html|mp3|png)$/.test(path))throw Error()
   const bytes=readFileSync('dist'+path),type=path.split('.').at(-1)
   res.writeHead(200,{'cache-control':'no-store','content-type':({js:'text/javascript',css:'text/css',html:'text/html',mp3:'audio/mpeg',png:'image/png'})[type]});res.end(bytes)
  }catch{res.writeHead(404);res.end()}
 }).listen(port,arg('--host')||'0.0.0.0',()=>console.log('Camp preview ready on port '+port))
}
