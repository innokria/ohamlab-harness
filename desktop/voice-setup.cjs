const { spawn } = require('node:child_process');
const {
  mkdirSync,
  existsSync,
  writeFileSync
} = require('node:fs');
const path = require('node:path');

function run(command, args, env, log) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    child.stdout.on('data', d => log.write(d));
    child.stderr.on('data', d => log.write(d));
    child.on('error', reject);

    child.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(
        `${command} exited with code ${code}`
      ));
    });
  });
}

async function prepareVoice(app, log) {
  const home = path.join(
    app.getPath('userData'), 'voice'
  );

  const bin = path.join(home, 'bin');
  const venv = path.join(home, 'venv');

  mkdirSync(bin, { recursive: true });

  const windows = process.platform === 'win32';

  const uv = path.join(
    bin, windows ? 'uv.exe' : 'uv'
  );

  const python = windows
    ? path.join(venv, 'Scripts', 'python.exe')
    : path.join(venv, 'bin', 'python');

  const env = {
    ...process.env,
    UV_INSTALL_DIR: bin,
    UV_NO_MODIFY_PATH: '1',
    UV_PYTHON_INSTALL_DIR: path.join(home, 'python'),
    UV_CACHE_DIR: path.join(home, 'cache'),
    HF_HOME: path.join(home, 'models')
  };

  if (!existsSync(uv)) {
    log.write('[AUDIO] Installing uv\n');

    if (windows) {
      await run('powershell.exe', [
        '-NoProfile',
        '-ExecutionPolicy', 'Bypass',
        '-Command',
        'irm https://astral.sh/uv/install.ps1 | iex'
      ], env, log);
    } else {
      const response = await fetch(
        'https://astral.sh/uv/install.sh'
      );

      if (!response.ok) {
        throw new Error('uv download failed');
      }

      const installer = path.join(home, 'install-uv.sh');

      writeFileSync(installer, await response.text());

      await run('/bin/sh', [installer], env, log);
    }
  }

  const ready = path.join(home, '.voice-ready-v2');

  if (!existsSync(ready) || !existsSync(python)) {
    log.write('[AUDIO] Installing Python 3.11\n');

    await run(uv, [
      'python', 'install', '3.11'
    ], env, log);

    if (!existsSync(python)) {
      await run(uv, [
        'venv', '--clear', '--python', '3.11', venv
      ], env, log);
    } else {
      log.write('[AUDIO] Reusing existing Python environment\n');
    }

    log.write('[AUDIO] Installing VoiceStudio\n');

    await run(uv, [
      'pip', 'install',
      '--python', python,
      'ohamlab-voicestudio[tts,asr,studio] @ https://github.com/innokria/ohamlab-voicestudio/archive/refs/heads/main.zip',
      'uvicorn',
      'fastapi',
      'python-multipart'
    ], env, log);

    await run(python, [
      '-c',
      'from ohamlab_voicestudio.api import create_app'
    ], env, log);

    writeFileSync(ready, 'ready');
  }

  return { python, home, env };
}

module.exports = { prepareVoice };
