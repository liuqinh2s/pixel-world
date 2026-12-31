// Stamp each file independently. An unchanged module picks up new versions of
// its dependencies via the import map without evicting the entire island.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
const dir=new URL('../dist/',import.meta.url)
const paths=readdirSync(dir,{recursive:true}).filter(s=>!s.startsWith("server/")&&/\.(js|mp3|css)$/.test(s)).sort()
const digest=files=>{
 const hash=createHash('sha256')
 for(const path of files)hash.update(path).update(readFileSync(new URL(path,dir)))
 return hash.digest('hex').slice(0,12)
}
const banks=paths.filter(s=>s.endsWith('.mp3'))
const tagged=file=>'./'+file+'?v='+digest(file==='sound.js'?[file,...banks]:[file])
const imports=Object.fromEntries(paths.filter(s=>s.endsWith('.js')).map(s=>['./'+s,tagged(s)]))
const map='<script type="importmap">\n'+JSON.stringify({imports},null,1)+'\n</script>\n'
// Discover the whole graph up front instead of waiting for each depth of imports.
const preload=Object.values(imports).map(src=>'<link rel="modulepreload" href="'+src+'">').join('\n')
const filename=new URL('index.html',dir)
const html=readFileSync(filename,'utf8')
 .replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'')
 .replace(/<link rel="modulepreload"[^>]*>\s*/g,'')
 .replace(/(src|href)="\.\/([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g,(_,attr,file)=>attr+'="'+tagged(file)+'"')
 .replace('<script type="module"',map+preload+'\n<script type="module"')
writeFileSync(filename,html)
console.log(digest(paths))
