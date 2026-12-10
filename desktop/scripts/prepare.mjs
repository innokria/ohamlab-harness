import {cpSync,copyFileSync,chmodSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const runtime=fileURLToPath(new URL('../runtime/',import.meta.url));
const app=join(runtime,'app');
cpSync(fileURLToPath(new URL('../../vendor/ohamlab/skills/',import.meta.url)),join(runtime,'skills'),{recursive:true});
for(const p of ['@ohamlab/dsh/lib/bin.js','@ohamlab/dsh-web-frontend/dist/index.html','@ohamlab/dsh-client-ui-llm/lib'])if(!existsSync(join(app,'node_modules',p)))throw Error('Missing packaged runtime: '+p);
mkdirSync(runtime,{recursive:true});const node=join(runtime,process.platform==='win32'?'node.exe':'node');copyFileSync(process.execPath,node);if(process.platform!=='win32')chmodSync(node,0o755);
