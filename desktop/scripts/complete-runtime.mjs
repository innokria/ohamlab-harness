import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  cpSync,
  mkdirSync,
  lstatSync,
  rmSync
} from 'node:fs';

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(
  new URL('../../', import.meta.url)
);

const source = join(
  root,
  'node_modules/.pnpm/node_modules/@ohamlab'
);

const target = join(
  root,
  'desktop/runtime/app/node_modules/@ohamlab'
);

if (!existsSync(source)) {
  throw new Error('Local workspace packages not found');
}

mkdirSync(target, { recursive: true });

let copied = 0;
let existing = 0;
let skipped = 0;

for (const name of readdirSync(source)) {

  // Exclude incompatible platform-specific packages.
  if (
    name.startsWith('node-addon-landlock-run') &&
    process.platform !== 'linux'
  ) {
    skipped++;
    continue;
  }

  const src = realpathSync(join(source, name));
  const dest = join(target, name);

  if (!existsSync(join(src, 'package.json'))) {
    skipped++;
    continue;
  }

  if (existsSync(join(dest, 'package.json'))) {
    if (!lstatSync(dest).isSymbolicLink()) {
      existing++;
      continue;
    }
  }

  const pkg = JSON.parse(
    readFileSync(join(src, 'package.json'), 'utf8')
  );

  if (pkg.os && (
    pkg.os.includes('!' + process.platform) ||
    (
      pkg.os.some(x => !x.startsWith('!')) &&
      !pkg.os.includes(process.platform)
    )
  )) {
    skipped++;
    continue;
  }

  if (pkg.cpu && (
    pkg.cpu.includes('!' + process.arch) ||
    (
      pkg.cpu.some(x => !x.startsWith('!')) &&
      !pkg.cpu.includes(process.arch)
    )
  )) {
    skipped++;
    continue;
  }

  rmSync(dest, { recursive: true, force: true });

  cpSync(src, dest, {
    recursive: true,
    dereference: true,
    filter: path => {
      const relative = path.slice(src.length);
      const parts = relative.split(/[\\/]/);

      return !parts.some(part =>
        [
          'node_modules',
          '.git',
          '.turbo',
          'coverage',
          'tests',
          '__tests__'
        ].includes(part)
      );
    }
  });

  copied++;

  console.log('[OHAMLAB] Added:', pkg.name);
}

console.log('----------------------------------------');
console.log('[OHAMLAB] Existing packages:', existing);
console.log('[OHAMLAB] Added packages:', copied);
console.log('[OHAMLAB] Skipped packages:', skipped);
console.log('[OHAMLAB] Runtime completion finished');
