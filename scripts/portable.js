import {build} from 'vite'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Keep the existing Express dev and production builds intact.
const result=await build({
  root:resolve('client'),
  resolve:{alias:[{find:'./api.js',replacement:resolve('client/src/portable.js')}]},
  define:{'process.env.NODE_ENV':JSON.stringify('production')},
  build:{
    write:false,
    lib:{entry:resolve('client/src/main.jsx'),formats:['iife'],name:'AegisAudit'},
    cssCodeSplit:false
  }
})
const files=[result].flat().flatMap(r=>r.output)
const js=files.find(f=>f.type==='chunk').code
const css=files.find(f=>f.fileName.endsWith('.css')).source
const read=path=>readFileSync(path,'utf8')
const notices=['LICENSE',...['react','react-dom','scheduler'].map(n=>'node_modules/'+n+'/LICENSE')]
  .map(path=>path+'\n'+read(path)).join('\n\n')
const html=read('client/index.html')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>
    '<!--\n'+notices.replaceAll('-->','-- >')+'\n-->\n<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync('portable',{recursive:true})
writeFileSync('portable/index.html',html)
