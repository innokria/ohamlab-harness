import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {rmSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('../..',import.meta.url)));
const desktop=join(root,'desktop');
const [major,minor]=process.versions.node.split('.').map(Number);
if(!((major===22&&minor>=19)||major>=24)){console.error('Install Node.js 24 LTS from https://nodejs.org/ and retry.');process.exit(1);}
const npm=process.platform==='win32'?'npm.cmd':'npm';
function run(cmd,args,cwd=root,env=process.env){const r=spawnSync(cmd,args,{cwd,env,stdio:'inherit',shell:process.platform==='win32'&&cmd.endsWith('.cmd')});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status??1);}
const pnpm=(args)=>run(npm,['exec','--yes','--package=pnpm@11.7.0','--','pnpm',...args]);
pnpm(['install','--frozen-lockfile']);
const git = spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'});
if(git.status!==0 && !process.env.DSH_CLIENT_COMMIT_HASH){
 process.env.DSH_CLIENT_COMMIT_HASH=createHash('sha256').update(readFileSync(join(root,'pnpm-lock.yaml'))).digest('hex').slice(0,7);
 console.log('[OHAMLAB] Archive build identifier (lockfile fingerprint): '+process.env.DSH_CLIENT_COMMIT_HASH);
}
pnpm(['run','build']);
run(npm,['install','--no-audit','--no-fund'],desktop);
if(process.argv.includes('--package')){
 rmSync(join(desktop,'runtime'),{recursive:true,force:true});
 pnpm(['--filter','@ohamlab/dsh','deploy','--legacy','--prod','--config.node-linker=hoisted','--config.link-workspace-packages=true',join(desktop,'runtime','app')]);
 run(process.execPath,[join(desktop,'scripts','prepare.mjs')]);
 run(npm,['run','dist'],desktop);
}else run(npm,['start'],desktop,{...process.env,OHAMLAB_NODE:process.execPath});
