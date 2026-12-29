// Refresh all static URLs before publishing, without rewriting source imports.
// The content tag is shared by the module graph, including bank lookups.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
const dir=new URL('../dist/',import.meta.url)
const paths=readdirSync(dir,{recursive:true}).filter(s=>/\.(js|mp3|css)$/.test(s)).sort()
const hash=createHash('sha256')
for(const path of paths)hash.update(path).update(readFileSync(new URL(path,dir)))
const version=hash.digest('hex').slice(0,12)
const imports=Object.fromEntries(paths.filter(s=>s.endsWith('.js')).map(s=>['./'+s,'./'+s+'?v='+version]))
const filename=new URL('index.html',dir)
const html=readFileSync(filename,'utf8')
 .replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'')
 .replace(/((?:src|href)="\.\/[\w-]+\.(?:js|css))(?:\?v=\w+)?"/g,'$1?v='+version+'"')
 .replace('<script type="module"', '<script type="importmap">\n'+JSON.stringify({imports},null,1)+'\n</script>\n<script type="module"')
writeFileSync(filename,html)
console.log(version)
