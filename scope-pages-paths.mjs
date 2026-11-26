import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
async function walk(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const file=resolve(dir,entry.name);
    if(entry.isDirectory())await walk(file);
    else if(['.html','.js','.css','.rsc','.json'].includes(extname(file))){
      const text=await readFile(file,'utf8');
      const scoped=text
        // Older exports accumulated repeated demo prefixes in Vite preload maps.
        .replace(/(?:demos\/lesno\/(?:kirill-portfolio-motion\/)?)+(?=_next\/)/g,'demos/lesno/')
        .replaceAll('https://perihk.github.io/kirill-portfolio-motion/demos/','https://kiriw.ru/demos/')
        .replaceAll('https://nival-residences.vercel.app/','https://kiriw.ru/demos/nival/')
        .replaceAll('kirill-portfolio-motion/demos/','demos/');
      if(process.argv.includes('--check')&&scoped!==text)throw new Error('Unscoped demo paths: '+file);
      if(scoped!==text)await writeFile(file,scoped);
    }
  }
}
await walk(resolve(import.meta.dirname,'dist/demos'));
