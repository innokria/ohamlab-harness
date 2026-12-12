const { app, BrowserWindow, dialog, shell, systemPreferences } = require('electron');
const { spawn } = require('node:child_process');
const { mkdirSync, createWriteStream } = require('node:fs');
const path = require('node:path');
let audioChild;
let child, win, quitting = false, origin, log;
const delay = ms => new Promise(r => setTimeout(r, ms));
function stop() {
  if (audioChild && audioChild.exitCode === null) {
    audioChild.kill();
  }
 if (child && child.exitCode === null) child.kill(); }

async function startAudio() {
  try {
    const { prepareVoice } = require('./voice-setup.cjs');

    log.write('[AUDIO] Preparing VoiceStudio\n');

    const voice = await prepareVoice(app, log);

    if (quitting) return;

    const env = {
      ...voice.env,
      OHAMLAB_AUDIO_MODEL:
        process.env.OHAMLAB_AUDIO_MODEL ||
        'rahul7star/tts-nano-o-hi',
      OHAMLAB_AUDIO_DEVICE:
        process.env.OHAMLAB_AUDIO_DEVICE || 'cpu',
      OHAMLAB_AUDIO_HOST: '127.0.0.1',
      OHAMLAB_AUDIO_PORT: '8765',
      PYTHONUNBUFFERED: '1'
    };

    const code = `
import os
import uvicorn
from ohamlab_voicestudio.api import create_app

uvicorn.run(
    create_app(
        model=os.environ["OHAMLAB_AUDIO_MODEL"],
        device=os.environ["OHAMLAB_AUDIO_DEVICE"]
    ),
    host=os.environ["OHAMLAB_AUDIO_HOST"],
    port=int(os.environ["OHAMLAB_AUDIO_PORT"])
)
`;

    audioChild = spawn(
      voice.python,
      ['-u', '-c', code],
      {
        cwd: voice.home,
        env,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
      }
    );

    audioChild.stdout.on(
      'data', d => log.write(d)
    );

    audioChild.stderr.on(
      'data', d => log.write(d)
    );

    audioChild.on('error', error => {
      log.write('[AUDIO] ' + error.message + '\n');
    });

    audioChild.on('exit', code => {
      log.write('[AUDIO] Exited: ' + code + '\n');
      audioChild = undefined;
    });

  } catch (error) {
    log.write(
      '[AUDIO] Setup failed: ' + error.message + '\n'
    );
  }
}

async function boot() {

  const home = path.join(app.getPath('userData'), 'harness');
  mkdirSync(home, {recursive:true});
  const logPath = path.join(home,'desktop.log');
  log = createWriteStream(logPath,{flags:'a',mode:0o600});
  log.on('error', e => console.error(e));
  const root = path.resolve(__dirname,'..');
  const runtime = path.join(process.resourcesPath,'runtime');
  const node = app.isPackaged ? path.join(runtime,process.platform==='win32'?'node.exe':'node') : process.env.OHAMLAB_NODE;
  if (!node) throw Error('Start using the repository desktop launcher.');
  const entry = app.isPackaged ? path.join(runtime,'app','lib','bin.js') : path.join(root,'apps','cli','src','bin.ts');
  const args = [...(app.isPackaged?[]:['--import','tsx/esm']),entry,'web','--host','127.0.0.1','--port','0','--no-open'];
  const env = {...process.env,DSH_HOME:home,DSH_TELEMETRY_DISABLED:'1',OHAMLAB_ENABLE_AUDIO:'1',DSH_BUNDLED_SKILL_DIR:app.isPackaged?path.join(runtime,'skills'):path.join(root,'vendor','ohamlab','skills')};
  delete env.NODE_OPTIONS; delete env.ELECTRON_RUN_AS_NODE;
  env.OHAMLAB_ENABLE_AUDIO = '1';
  env.OHAMLAB_AUDIO_PORT = '8765';

  void startAudio();

  child = spawn(node,args,{cwd:app.isPackaged?app.getPath('documents'):root,env,stdio:['ignore','pipe','pipe'],windowsHide:true});
  let buffer='', failure;
  child.on('error',e=>{failure=e});
  child.on('exit',(code,signal)=>{failure=Error(`Harness exited (${code ?? signal}). See ${logPath}`); if(origin && !quitting){dialog.showErrorBox('OhamLab backend stopped',failure.message);app.quit();}});
  child.stdout.on('data',chunk=>{log.write(chunk);buffer=(buffer+chunk.toString()).slice(-16384);const match=buffer.match(/dsh web: http:\/\/127\.0\.0\.1:(\d+)/);if(match) origin=`http://127.0.0.1:${match[1]}`;});
  child.stderr.on('data',chunk=>log.write(chunk));
  win = new BrowserWindow({width:1400,height:900,minWidth:800,minHeight:600,title:'OhamLab',backgroundColor:'#171717',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:\/\//i.test(url)) void shell.openExternal(url);return {action:'deny'};});
  win.webContents.on('will-navigate',(event,url)=>{if(!origin || new URL(url).origin!==origin) event.preventDefault();});
  // Allow microphone access only for the local OhamLab frontend.
  const ses = win.webContents.session;

  const trustedOrigin = url => {
    try {
      return Boolean(origin && new URL(url).origin === origin);
    } catch {
      return false;
    }
  };

  ses.setPermissionCheckHandler((wc, permission, requestingOrigin, details) => {
    return wc === win.webContents &&
      permission === 'media' &&
      details.mediaType === 'audio' &&
      trustedOrigin(requestingOrigin);
  });

  ses.setPermissionRequestHandler(async (wc, permission, callback, details) => {
    const allowed =
      wc === win.webContents &&
      permission === 'media' &&
      trustedOrigin(details.requestingUrl) &&
      details.mediaTypes?.length > 0 &&
      details.mediaTypes.every(type => type === 'audio');

    if (!allowed) {
      callback(false);
      return;
    }

    try {
      if (process.platform === 'darwin') {
        const granted = await systemPreferences.askForMediaAccess('microphone');
        callback(granted);
      } else {
        callback(true);
      }
    } catch {
      callback(false);
    }
  });
  await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<body style="background:#171717;color:white;font:20px system-ui;display:grid;place-items:center;height:90vh"><div>OhamLab<br><small>Starting local harness…</small></div></body>'));
  for(let i=0;i<600;i++){if(failure)throw failure;if(origin){try{const r=await fetch(origin,{signal:AbortSignal.timeout(1000)});if(r.ok){await win.loadURL(origin);return;}}catch{}}await delay(500);}
  throw Error(`Harness startup timed out. See ${logPath}`);
}
if(!app.requestSingleInstanceLock()) app.quit(); else {
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
 app.whenReady().then(boot).catch(e=>{dialog.showErrorBox('OhamLab startup failed',String(e));app.quit();});
 app.on('window-all-closed',()=>app.quit());
 app.on('before-quit',()=>{quitting=true;stop();});
 process.on('exit',stop);
}
