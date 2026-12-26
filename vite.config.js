import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {defineConfig,normalizePath} from 'vite'

const source=normalizePath(fileURLToPath(new URL('./src/thumbnails.json',import.meta.url)))

// Keep data URLs in the authoring source and tests. The online gallery uses
// native lazy loading and immutable assets, even after the index is updated.
export default defineConfig({
  plugins:[{
    name:'lab-thumbnail-assets',
    apply:'build',
    enforce:'pre',
    transform(code,id){
      if(id!==source)return
      const entries=Object.entries(JSON.parse(code))
      const paths={}
      for(const [key,url] of entries){
        const body=Buffer.from(url.split(',')[1],'base64')
        const hash=createHash('sha256').update(body).digest('hex').slice(0,12)
        const fileName='assets/models/'+key+'-'+hash+'.webp'
        this.emitFile({type:'asset',fileName,source:body})
        paths[key]='/'+fileName
      }
      return {code:JSON.stringify(paths),map:null}
    }
  }]
})
