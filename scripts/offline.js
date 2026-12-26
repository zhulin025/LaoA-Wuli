import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// The offline handout is made from the same Vite output as the local preview.
const read=name=>readFileSync(name,'utf8')
const logo='data:image/svg+xml;base64,'+readFileSync('dist/atom.svg').toString('base64')
const licenses=['three','lucide'].map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE')).join('\n\n')
// Re-embed the hashed WebPs so a copied handout works without dist/assets.
const thumbnails=JSON.parse(read('src/thumbnails.json'))
const embedded=new Set()
function inlineThumbnail(path,id){
  const data=thumbnails[id]
  assert.ok(data&&data.endsWith(readFileSync('dist'+path).toString('base64')),id)
  embedded.add(id)
  return data
}
const offline=read('dist/index.html')
  .replace(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/,(_,path)=>{
    const code=read('dist'+path)
      .replace(/\/assets\/models\/([A-Za-z0-9.]+)-[0-9a-f]{12}\.webp/g,inlineThumbnail)
      .replace(/<\/script/gi,'<\\/script')
    return '<script type="module">'+code+'</script>'
  })
  .replace(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/,(_,path)=>'<style>'+read('dist'+path)+'</style>')
  .replaceAll('/atom.svg',logo)
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script></body>')
assert.equal(embedded.size,Object.keys(thumbnails).length,'离线模型缩略图不完整')
assert.ok(!offline.includes('"/assets/') && offline.includes('<style>') && offline.includes('<script type="module">'))
writeFileSync('dist/物理实验室.html',offline)
writeFileSync('dist/电磁打点计时器.html',offline.replace('<body>', '<body data-instrument="M01">'))
writeFileSync('dist/THIRD-PARTY.txt',licenses)
console.log('已生成单文件课件 dist/物理实验室.html')
