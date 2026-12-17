import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';

mkdirSync('.work',{recursive:true});
// Everything needed for viewing is inline, including the library, HDRI, maps and irradiance volume.
const result=await build({
  entryPoints:['src/main.js'], bundle:true, write:false, format:'iife', target:'es2022',
  loader:{'.hdr':'binary','.jpg':'dataurl','.bin':'binary'}, minify:true, legalComments:'inline',
  charset:'utf8', sourcemap:false
});
const license=readFileSync('node_modules/three/LICENSE','utf8');
const markup=readFileSync('src/shell.html','utf8')
  .replace('/*STYLE*/',()=>readFileSync('src/style.css','utf8'))
  .replace('/*LIBRARY*/',()=>license)
  .replace('/*APP*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
writeFileSync('index.html',markup);
console.log('index.html · '+(Buffer.byteLength(markup)/1e6).toFixed(2)+' MB');
