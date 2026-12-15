import {
  cpSync,
  copyFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync
} from 'node:fs';

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const runtime = fileURLToPath(
  new URL('../runtime/', import.meta.url)
);

const app = join(runtime, 'app');

mkdirSync(runtime, { recursive: true });

// --------------------------------------------------
// 1. Copy OhamLab skills
// --------------------------------------------------

cpSync(
  fileURLToPath(
    new URL('../../vendor/ohamlab/skills/', import.meta.url)
  ),
  join(runtime, 'skills'),
  { recursive: true }
);

// --------------------------------------------------
// 2. Validate packaged harness
// --------------------------------------------------

for (const p of [
  'lib/bin.js',
  'node_modules/@ohamlab/dsh-web-frontend/dist/index.html',
  'node_modules/@ohamlab/dsh-client-ui-llm/lib'
]) {
  if (!existsSync(join(app, p))) {
    throw new Error('Missing packaged runtime: ' + p);
  }
}

// --------------------------------------------------
// 3. Download official standalone Node.js
// --------------------------------------------------

const version = process.version;
const platform = process.platform;
const arch = process.arch;

const isWindows = platform === 'win32';
const nodeName = isWindows ? 'node.exe' : 'node';

const distribution = `node-${version}-${platform}-${arch}`;
const filename = isWindows
  ? `${distribution}.zip`
  : `${distribution}.tar.gz`;

const baseUrl = `https://nodejs.org/dist/${version}`;
const temp = mkdtempSync(join(tmpdir(), 'ohamlab-node-'));

console.log('[OHAMLAB] Preparing standalone Node.js');
console.log('[OHAMLAB] Version:', version);
console.log('[OHAMLAB] Platform:', platform);
console.log('[OHAMLAB] Architecture:', arch);

async function download(url) {
  console.log('[OHAMLAB] Downloading:', url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Download failed: ${response.status} ${url}`
    );
  }

  return Buffer.from(await response.arrayBuffer());
}

try {
  const archive = await download(`${baseUrl}/${filename}`);

  // Verify official SHA256 checksum.
  const checksums = (
    await download(`${baseUrl}/SHASUMS256.txt`)
  ).toString('utf8');

  const expected = checksums
    .split(/\r?\n/)
    .map(line => line.trim().split(/\s+/))
    .find(parts => parts[1] === filename)?.[0];

  const actual = createHash('sha256')
    .update(archive)
    .digest('hex');

  if (!expected || expected !== actual) {
    throw new Error('Node.js checksum verification failed');
  }

  console.log('[OHAMLAB] SHA256 checksum verified');

  const archivePath = join(temp, filename);

  writeFileSync(archivePath, archive);

  // Extract official distribution.
  execFileSync(
    'tar',
    ['-xf', archivePath, '-C', temp],
    { stdio: 'inherit' }
  );

  const source = isWindows
    ? join(temp, distribution, nodeName)
    : join(temp, distribution, 'bin', nodeName);

  const destination = join(runtime, nodeName);

  if (!existsSync(source)) {
    throw new Error('Standalone Node.js binary not found');
  }

  copyFileSync(source, destination);

  if (!isWindows) {
    chmodSync(destination, 0o755);
  }

  // Verify bundled runtime before packaging.
  execFileSync(destination, ['--version'], {
    stdio: 'inherit'
  });

  console.log('[OHAMLAB] Standalone Node.js bundled successfully');
  console.log('[OHAMLAB] Runtime:', destination);

} finally {
  rmSync(temp, { recursive: true, force: true });
}
